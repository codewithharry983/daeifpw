import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { categorizeRuleId, generateContextualImprovements, mapSeverity } from './recommender.mjs';

const require = createRequire(import.meta.url);
const AXE_MIN_PATH = require.resolve('axe-core/axe.min.js');
const AXE_SOURCE = fs.readFileSync(AXE_MIN_PATH, 'utf8');

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

function resolveChromeBinary() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Headless Chrome binary not found on server.');
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 9299;
      srv.close(() => resolve(port));
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function mapTagsToWcag(tags = []) {
  const scTag = tags.find((t) => /^wcag\d{3,4}$/i.test(t));
  if (scTag) {
    const d = scTag.replace(/[^0-9]/g, '');
    if (d.length === 3) return `WCAG 2.2 SC ${d[0]}.${d[1]}.${d[2]}`;
    if (d.length === 4) return `WCAG 2.2 SC ${d[0]}.${d[1]}.${d.slice(2)}`;
  }
  if (tags.includes('wcag22aa')) return 'WCAG 2.2 Level AA';
  if (tags.includes('wcag21aa')) return 'WCAG 2.1 Level AA';
  if (tags.includes('wcag2aa')) return 'WCAG 2.0 Level AA';
  return 'WCAG 2.2 Best Practice';
}

function computeHonestScore(issues, passedCount) {
  if (issues.length === 0 && passedCount === 0) return 0;

  let penalty = 0;
  for (const issue of issues) {
    if (issue.severity === 'Critical') penalty += 14;
    else if (issue.severity === 'Serious') penalty += 8;
    else if (issue.severity === 'Moderate') penalty += 4;
    else penalty += 2;
  }

  // Soft diminishing curve so numerous minor/repeated checks don't collapse every site immediately to zero
  const rawScore = 100 - Math.min(92, penalty * 0.85);
  const passRatio = passedCount / Math.max(1, passedCount + issues.length);
  const blended = Math.round(rawScore * 0.7 + passRatio * 100 * 0.3);
  return Math.max(0, Math.min(100, blended));
}

/**
 * Executes a real headless Chrome + axe-core + custom structural/keyboard/focus DOM audit.
 */
export async function runLiveAccessibilityAudit(targetUrl, onProgress) {
  const emit = (stageIndex, label, detail) => {
    if (typeof onProgress === 'function') {
      onProgress({ stageIndex, label, detail });
    }
  };

  const chromePath = resolveChromeBinary();
  const debugPort = await getFreePort();
  const tempUserDir = fs.mkdtempSync(path.join(os.tmpdir(), 'public-a11y-'));

  let chromeProc = null;
  let ws = null;

  try {
    chromeProc = spawn(
      chromePath,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--disable-extensions',
        '--disable-background-networking',
        `--remote-debugging-port=${debugPort}`,
        `--user-data-dir=${tempUserDir}`,
        'about:blank',
      ],
      { stdio: 'ignore' }
    );

    let targets = [];
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${debugPort}/json`);
        targets = await res.json();
        if (targets.length > 0) break;
      } catch {
        // wait for Chrome CDP socket
      }
      await sleep(200);
    }

    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error('Could not connect to Chrome DevTools scanner session.');
    }

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('Chrome WebSocket handshake timed out.')), 5000);
      ws.addEventListener('open', () => {
        clearTimeout(t);
        resolve();
      });
      ws.addEventListener('error', reject);
    });

    let msgId = 1;
    const pending = new Map();
    let mainFrameHttpStatus = 200;
    let loadFiredResolve = null;

    ws.addEventListener('message', (ev) => {
      const data = JSON.parse(ev.data);
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      } else if (
        data.method === 'Network.responseReceived' &&
        data.params?.type === 'Document' &&
        data.params?.response?.status
      ) {
        mainFrameHttpStatus = data.params.response.status;
      } else if (data.method === 'Page.loadEventFired' && loadFiredResolve) {
        loadFiredResolve();
        loadFiredResolve = null;
      }
    });

    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = msgId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send('Page.enable');
    await send('Network.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const loadedPromise = new Promise((resolve) => {
      loadFiredResolve = resolve;
    });

    const navResult = await send('Page.navigate', { url: targetUrl });
    if (navResult?.errorText) {
      throw new Error(
        `Unable to load website (${navResult.errorText}). Ensure the domain is reachable online or test one of the built-in public sample URLs.`
      );
    }

    await Promise.race([loadedPromise, sleep(10_000)]);
    await sleep(650); // allow deferred client rendering

    if (mainFrameHttpStatus === 401 || mainFrameHttpStatus === 403) {
      throw new Error(
        `Target returned HTTP ${mainFrameHttpStatus} and blocked automated scanning or requires authentication.`
      );
    }
    if (mainFrameHttpStatus >= 400) {
      throw new Error(`Target website returned HTTP status ${mainFrameHttpStatus}.`);
    }

    // Stage 2 finished: Loading website
    emit(2, 'Loading website', `Loaded ${targetUrl} (HTTP ${mainFrameHttpStatus})`);

    // Inspect HTML & DOM structure + anti-bot CAPTCHA check
    const domMetaRes = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const text = (document.body?.innerText || '').toLowerCase();
        const title = document.title || '';
        const hasCaptcha = Boolean(
          document.querySelector('iframe[src*="recaptcha"], iframe[src*="turnstile"], iframe[src*="hcaptcha"], #cf-challenge-running')
        ) || (title.toLowerCase().includes('just a moment') && text.includes('cloudflare'));
        const html = document.documentElement?.outerHTML || '';
        return {
          title,
          hasCaptcha,
          finalUrl: location.href,
          lang: document.documentElement?.getAttribute('lang') || '',
          headingCount: document.querySelectorAll('h1,h2,h3,h4,h5,h6').length,
          landmarkCount: document.querySelectorAll('header,nav,main,footer,aside,[role="main"]').length,
          imageCount: document.querySelectorAll('img').length,
          controlCount: document.querySelectorAll('a,button,input,select,textarea').length,
          htmlSample: html.slice(0, 60000),
        };
      })()`,
    });
    const domMeta = domMetaRes?.result?.value;
    if (domMeta?.hasCaptcha) {
      throw new Error(
        'Target site presented an anti-bot or CAPTCHA challenge (such as Cloudflare/reCAPTCHA), which cannot be bypassed automatically.'
      );
    }

    // Stage 3 finished: Analyzing HTML structure
    emit(
      3,
      'Analyzing HTML structure',
      `Inspected ${domMeta?.headingCount || 0} headings, ${domMeta?.imageCount || 0} images, and ${domMeta?.controlCount || 0} interactive elements`
    );

    // Inject axe-core into live page DOM & run full WCAG 2.2 AA audit + custom focus/keyboard heuristics
    await send('Runtime.evaluate', {
      expression: AXE_SOURCE,
    });

    const auditEval = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const axeResults = await window.axe.run(document, {
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
          }
        });

        // Custom check 1: Focus indicator suppression in stylesheets (*:focus / button:focus { outline: none })
        const suppressedFocusRules = [];
        for (const sheet of document.styleSheets) {
          try {
            for (const rule of sheet.cssRules || []) {
              const sel = rule.selectorText || '';
              if (/:focus\\b/.test(sel) && !/:focus-visible/.test(sel)) {
                const outlineStyle = rule.style?.outlineStyle;
                const outline = rule.style?.outline;
                if (outlineStyle === 'none' || outline === 'none' || outline === '0' || outline === '0px') {
                  suppressedFocusRules.push({ selector: sel, cssText: rule.cssText });
                }
              }
            }
          } catch {
            // cross-origin stylesheet cannot be read cleanly; ignore
          }
        }

        // Custom check 2: Clickable non-semantic div/span elements lacking button role/tabindex
        const clickableDivs = [];
        document.querySelectorAll('div[onclick], span[onclick], div[role="none"][onclick]').forEach((el) => {
          const role = el.getAttribute('role');
          const tab = el.getAttribute('tabindex');
          if (role !== 'button' && role !== 'link' && tab === null) {
            clickableDivs.push({
              target: el.className ? el.tagName.toLowerCase() + '.' + String(el.className).trim().split(/\\s+/)[0] : el.tagName.toLowerCase(),
              html: el.outerHTML.slice(0, 220),
            });
          }
        });

        return {
          violations: (axeResults.violations || []).map((v) => ({
            id: v.id,
            impact: v.impact,
            description: v.description,
            help: v.help,
            helpUrl: v.helpUrl,
            tags: v.tags,
            nodes: (v.nodes || []).slice(0, 4).map((n) => ({
              target: (n.target || []).join(' '),
              html: (n.html || '').slice(0, 260),
              failureSummary: n.failureSummary || '',
            })),
          })),
          passes: (axeResults.passes || []).map((p) => ({
            id: p.id,
            help: p.help,
            tags: p.tags,
            nodeCount: (p.nodes || []).length,
          })),
          inapplicableCount: (axeResults.inapplicable || []).length,
          suppressedFocusRules,
          clickableDivs,
        };
      })()`,
    });

    const auditData = auditEval?.result?.value;
    if (!auditData) {
      throw new Error('Accessibility engine failed to inspect the loaded page DOM.');
    }

    // Stage 4 finished: Checking accessibility standards
    emit(
      4,
      'Checking accessibility standards',
      `Evaluated WCAG 2.2 AA rules via axe-core (${auditData.passes?.length || 0} rule groups passed)`
    );

    // Flatten and categorize all detected issues cleanly
    const rawIssues = [];

    for (const v of auditData.violations || []) {
      const nodeList = v.nodes?.length ? v.nodes : [{ target: 'document', html: '', failureSummary: v.description }];
      const primaryNode = nodeList[0];
      rawIssues.push({
        ruleId: v.id,
        title: v.help,
        description: v.description,
        severity: mapSeverity(v.impact),
        category: categorizeRuleId(v.id, v.tags),
        target: primaryNode.target || 'document',
        snippet: primaryNode.html || '',
        failureSummary: primaryNode.failureSummary,
        wcag: mapTagsToWcag(v.tags),
        tags: v.tags,
        affectedCount: nodeList.length,
        source: 'axe-core',
      });
    }

    if ((auditData.suppressedFocusRules || []).length > 0) {
      const firstRule = auditData.suppressedFocusRules[0];
      rawIssues.push({
        ruleId: 'focus-visible-suppressed',
        title: 'Visible keyboard focus outline removed in CSS',
        description: 'Stylesheet disables default focus outline without providing an accessible high-contrast focus indicator.',
        severity: 'Critical',
        category: 'Keyboard Accessibility',
        target: firstRule.selector,
        snippet: firstRule.cssText,
        wcag: 'WCAG 2.2 SC 2.4.7 Focus Visible (Level AA)',
        tags: ['wcag2aa', 'wcag247'],
        source: 'css-focus-audit',
      });
    }

    if ((auditData.clickableDivs || []).length > 0) {
      const firstDiv = auditData.clickableDivs[0];
      rawIssues.push({
        ruleId: 'clickable-non-semantic',
        title: 'Interactive action implemented on non-semantic element',
        description: 'Clickable div/span lacks native keyboard Tab focus, Enter/Space activation, and button semantics.',
        severity: 'Serious',
        category: 'Keyboard Accessibility',
        target: firstDiv.target,
        snippet: firstDiv.html,
        wcag: 'WCAG 2.2 SC 2.1.1 Keyboard & 4.1.2 Name, Role, Value',
        tags: ['wcag2a', 'wcag211', 'wcag412'],
        source: 'keyboard-dom-audit',
      });
    }

    // Stage 5 finished: Identifying accessibility issues
    emit(
      5,
      'Identifying accessibility issues',
      `Classified ${rawIssues.length} accessibility issue(s) across 4 WCAG dimensions`
    );

    const { issues, remediatedHtml, aiConfigured } = await generateContextualImprovements(
      rawIssues,
      domMeta?.htmlSample || '',
      domMeta?.finalUrl || targetUrl
    );

    // Stage 6 finished: Generating recommendations
    emit(
      6,
      'Generating recommendations',
      `Generated contextual code improvements and remediated HTML copy`
    );

    const passedChecks = (auditData.passes || []).map((p) => ({
      ruleId: p.id,
      title: p.help,
      category: categorizeRuleId(p.id, p.tags),
      wcag: mapTagsToWcag(p.tags),
      elementsChecked: p.nodeCount,
    }));

    const severityCounts = {
      Critical: issues.filter((i) => i.severity === 'Critical').length,
      Serious: issues.filter((i) => i.severity === 'Serious').length,
      Moderate: issues.filter((i) => i.severity === 'Moderate').length,
      Minor: issues.filter((i) => i.severity === 'Minor').length,
    };

    const categories = [
      'Visual Accessibility',
      'Keyboard Accessibility',
      'Screen Reader Accessibility',
      'Structural Accessibility',
    ];
    const categoryBreakdown = categories.map((cat) => ({
      category: cat,
      shortName: cat.replace(' Accessibility', ''),
      failed: issues.filter((i) => i.category === cat).length,
      passed: passedChecks.filter((p) => p.category === cat).length,
    }));

    const overallScore = computeHonestScore(issues, passedChecks.length);

    const finalReport = {
      id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: domMeta?.finalUrl || targetUrl,
      title: domMeta?.title || targetUrl,
      scannedAt: new Date().toISOString(),
      overallScore,
      totalIssues: issues.length,
      severityCounts,
      passedChecksCount: passedChecks.length,
      failedChecksCount: issues.length,
      inapplicableCount: auditData.inapplicableCount || 0,
      categoryBreakdown,
      issues,
      passedChecks,
      remediatedHtml,
      aiEnhanced: aiConfigured,
      disclaimer:
        'Automated audit score combines axe-core WCAG 2.2 AA rules and live DOM/CSS heuristics. Automated checks catch ~30–40% of barriers; manual keyboard, screen-reader, and citizen usability reviews remain required for full WCAG 2.2 AA conformance.',
      structureSummary: {
        lang: domMeta?.lang || 'Missing',
        headingCount: domMeta?.headingCount || 0,
        landmarkCount: domMeta?.landmarkCount || 0,
        imageCount: domMeta?.imageCount || 0,
        controlCount: domMeta?.controlCount || 0,
      },
    };

    emit(7, 'Preparing final report', 'Report assembled and saved');
    return finalReport;
  } finally {
    if (ws) {
      try {
        ws.close();
      } catch {
        // ignore close errors
      }
    }
    if (chromeProc) {
      try {
        chromeProc.kill();
      } catch {
        // ignore kill errors
      }
    }
    try {
      fs.rmSync(tempUserDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup errors on locked handle
    }
  }
}
