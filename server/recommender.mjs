const RULE_META = {
  'color-contrast': {
    category: 'Visual Accessibility',
    wcag: 'WCAG 2.2 SC 1.4.3 Contrast (Minimum)',
    why: 'Low-contrast text washes out in bright daylight and makes civic notices unreadable for people with low vision or color vision deficiency.',
    suggestion: 'Darken the foreground text or adjust the background color so normal text reaches at least a 4.5:1 contrast ratio.',
    afterCode: '<p style="color: #1e293b; background-color: #ffffff;">Accessible text with >= 12:1 contrast ratio</p>',
  },
  'image-alt': {
    category: 'Visual Accessibility',
    wcag: 'WCAG 2.2 SC 1.1.1 Non-text Content',
    why: 'Screen readers announce raw filenames or skip unlabeled informative images altogether, hiding key instructions or maps.',
    suggestion: 'Add a concise alt attribute describing the purpose of the image, or alt="" for purely decorative graphics.',
    afterCode: '<img src="/banner.jpg" alt="Campus main building entrance with accessible ramp" />',
  },
  'focus-visible-suppressed': {
    category: 'Keyboard Accessibility',
    wcag: 'WCAG 2.2 SC 2.4.7 Focus Visible (Level AA)',
    why: 'Removing outline on :focus hides where the keyboard cursor sits when pressing Tab, stranding keyboard-only citizens.',
    suggestion: 'Restore a thick high-contrast :focus-visible outline (>= 3px) instead of disabling outlines globally.',
    afterCode: ':focus-visible {\n  outline: 3px solid #f5b942;\n  outline-offset: 3px;\n}',
  },
  'clickable-non-semantic': {
    category: 'Keyboard Accessibility',
    wcag: 'WCAG 2.2 SC 2.1.1 Keyboard & 4.1.2 Name, Role, Value',
    why: 'Clickable <div> or <span> elements cannot receive Tab focus or activate with Enter/Space and announce no button role to screen readers.',
    suggestion: 'Replace clickable <div>/<span> wrappers with native <button type="button"> or <a href="..."> controls.',
    afterCode: '<button type="button" class="primary-btn">Submit Application</button>',
  },
  tabindex: {
    category: 'Keyboard Accessibility',
    wcag: 'WCAG 2.2 SC 2.4.3 Focus Order',
    why: 'Positive tabindex values (> 0) scramble keyboard Tab order and cause focus to jump unexpectedly across forms.',
    suggestion: 'Remove positive tabindex numbers and arrange elements in logical reading order inside the HTML DOM.',
    afterCode: '<input id="parcel-id" type="text" placeholder="Parcel ID" />',
  },
  label: {
    category: 'Screen Reader Accessibility',
    wcag: 'WCAG 2.2 SC 3.3.2 Labels or Instructions & 1.3.1 Info and Relationships',
    why: 'Placeholder text disappears as soon as typing begins and is inconsistently read by screen readers without an associated <label>.',
    suggestion: 'Connect a visible <label for="..."> directly to each input matching id, or provide aria-label for single-purpose controls.',
    afterCode: '<label for="applicant-name">Applicant Full Legal Name</label>\n<input id="applicant-name" type="text" />',
  },
  'button-name': {
    category: 'Screen Reader Accessibility',
    wcag: 'WCAG 2.2 SC 4.1.2 Name, Role, Value',
    why: 'Icon-only or empty buttons leave screen-reader users hearing only "button" with no clue what clicking it will submit or delete.',
    suggestion: 'Add visible button text or a descriptive non-empty aria-label attribute describing the action.',
    afterCode: '<button type="button" aria-label="Open help guide">?</button>',
  },
  'link-name': {
    category: 'Screen Reader Accessibility',
    wcag: 'WCAG 2.2 SC 2.4.4 Link Purpose & 4.1.2 Name, Role, Value',
    why: 'Empty links or links without discernible names provide zero destination context to assistive technology.',
    suggestion: 'Ensure every <a> element contains meaningful link text or an aria-label naming its destination.',
    afterCode: '<a href="/routes" aria-label="View regional transit routes">Routes</a>',
  },
  'landmark-one-main': {
    category: 'Screen Reader Accessibility',
    wcag: 'WCAG 2.2 SC 1.3.1 Info and Relationships & Bypass Blocks',
    why: 'Without a single <main> landmark, screen-reader users cannot jump straight past repeated site headers to the primary service content.',
    suggestion: 'Wrap the primary page body inside one semantic <main id="main-content"> element.',
    afterCode: '<main id="main-content">\n  <!-- Primary portal content -->\n</main>',
  },
  region: {
    category: 'Screen Reader Accessibility',
    wcag: 'WCAG 2.2 SC 1.3.1 Info and Relationships',
    why: 'Orphaned content outside landmarks makes landmark-based screen reader navigation miss important instructions.',
    suggestion: 'Group top bars inside <header>, navigation links inside <nav>, and core content inside <main>.',
    afterCode: '<header>...</header>\n<main>...</main>\n<footer>...</footer>',
  },
  'html-has-lang': {
    category: 'Structural Accessibility',
    wcag: 'WCAG 2.2 SC 3.1.1 Language of Page',
    why: 'Without a lang attribute on <html>, screen readers guess pronunciation dictionaries incorrectly and distort spoken words.',
    suggestion: 'Declare the primary document language on the opening <html> tag (e.g. lang="en").',
    afterCode: '<html lang="en">',
  },
  'page-has-heading-one': {
    category: 'Structural Accessibility',
    wcag: 'WCAG 2.2 SC 1.3.1 Info and Relationships & 2.4.6 Headings and Labels',
    why: 'Over 65% of screen-reader users navigate first by pressing heading shortcuts; lacking an <h1> hides the page topic.',
    suggestion: 'Use a single descriptive <h1> heading for the primary title of the page.',
    afterCode: '<h1>Online Building &amp; Street Permit Application</h1>',
  },
  'heading-order': {
    category: 'Structural Accessibility',
    wcag: 'WCAG 2.2 SC 1.3.1 Info and Relationships',
    why: 'Jumping heading levels (such as <h1> straight to <h3> or <h4>) suggests missing sections to assistive-tech outlines.',
    suggestion: 'Nest headings sequentially (<h1> -> <h2> -> <h3>) and style visual scale using CSS classes rather than mismatched tags.',
    afterCode: '<h2>Station Accessibility Updates</h2>',
  },
  'bypass': {
    category: 'Keyboard Accessibility',
    wcag: 'WCAG 2.2 SC 2.4.1 Bypass Blocks',
    why: 'Keyboard users must Tab through every top header link on each visit unless a Skip to Main Content link exists.',
    suggestion: 'Place a focus-visible "Skip to main content" anchor as the very first element inside <body>.',
    afterCode: '<a href="#main-content" class="skip-link">Skip to main content</a>',
  },
};

const VALID_CATEGORIES = [
  'Visual Accessibility',
  'Keyboard Accessibility',
  'Screen Reader Accessibility',
  'Structural Accessibility',
];

export function mapSeverity(impact) {
  switch ((impact || '').toLowerCase()) {
    case 'critical':
      return 'Critical';
    case 'serious':
      return 'Serious';
    case 'moderate':
      return 'Moderate';
    default:
      return 'Minor';
  }
}

export function categorizeRuleId(ruleId, tags = []) {
  if (RULE_META[ruleId]?.category) return RULE_META[ruleId].category;
  const id = (ruleId || '').toLowerCase();
  const t = tags.join(' ').toLowerCase();
  if (id.includes('contrast') || id.includes('image') || id.includes('alt') || id.includes('color') || t.includes('sensory')) {
    return 'Visual Accessibility';
  }
  if (id.includes('focus') || id.includes('tabindex') || id.includes('keyboard') || id.includes('bypass') || id.includes('scrollable')) {
    return 'Keyboard Accessibility';
  }
  if (id.includes('aria') || id.includes('label') || id.includes('name') || id.includes('landmark') || id.includes('region')) {
    return 'Screen Reader Accessibility';
  }
  return 'Structural Accessibility';
}

function buildContextAwareSnippetFix(issue) {
  const snippet = issue.snippet || '';
  const id = issue.ruleId;

  if (id === 'html-has-lang') {
    return `<html lang="en">`;
  }
  if (id === 'image-alt' && snippet) {
    const srcMatch = snippet.match(/src=["']([^"']+)["']/i);
    const rawName = srcMatch ? srcMatch[1].split('/').pop()?.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ') : 'service graphic';
    if (/\balt=/.test(snippet)) {
      return snippet.replace(/\balt=["'][^"']*["']/i, `alt="${rawName || 'Descriptive image content'}"`);
    }
    return snippet.replace(/<img/i, `<img alt="${rawName || 'Public website banner illustrating the civic service'}"`);
  }
  if (id === 'label' && snippet) {
    const phMatch = snippet.match(/placeholder=["']([^"']+)["']/i);
    const nameMatch = snippet.match(/name=["']([^"']+)["']/i);
    const fieldLabel = phMatch?.[1] || nameMatch?.[1] || 'Form Field Input';
    const safeId = fieldLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'accessible-field';
    const fixedInput = /\bid=/i.test(snippet) ? snippet : snippet.replace(/<input/i, `<input id="${safeId}"`);
    return `<label for="${safeId}">${fieldLabel}</label>\n${fixedInput}`;
  }
  if (id === 'button-name' && snippet) {
    const clean = snippet.replace(/\saria-label=["'][^"']*["']/i, '');
    return clean.replace(/<button/i, `<button aria-label="Activate control"`);
  }
  if (id === 'clickable-non-semantic' && snippet) {
    const text = snippet.replace(/<[^>]+>/g, '').trim() || 'Submit Action';
    return `<button type="button" class="accessible-action-btn">\n  ${text}\n</button>`;
  }
  if (id === 'tabindex' && snippet) {
    return snippet.replace(/\s*tabindex=["']?\d+["']?/i, '');
  }
  if (id === 'color-contrast') {
    return `/* Maintain >= 4.5:1 ratio for body copy and >= 3:1 for large text */\n.text-accessible {\n  color: #0f172a;\n  background-color: #ffffff;\n}`;
  }
  return RULE_META[id]?.afterCode || `<!-- Apply WCAG 2.2 AA fix for ${id} -->\n${snippet}`;
}

export async function generateContextualImprovements(rawIssues, pageHtml, rawUrl) {
  const enriched = rawIssues.map((issue, idx) => {
    const meta = RULE_META[issue.ruleId];
    const category = VALID_CATEGORIES.includes(issue.category)
      ? issue.category
      : categorizeRuleId(issue.ruleId, issue.tags);

    return {
      id: `${issue.ruleId}-${idx + 1}`,
      ruleId: issue.ruleId,
      title: issue.title,
      description: issue.description,
      severity: issue.severity,
      category,
      element: issue.target || 'document',
      snippet: issue.snippet || '',
      wcag: meta?.wcag || issue.wcag || 'WCAG 2.2 Level AA',
      why: meta?.why || issue.failureSummary || 'Prevents equal navigation or perception for people using assistive technologies.',
      recommendation: meta?.suggestion || issue.recommendation || 'Fix the element semantics, contrast, or accessible label to satisfy WCAG 2.2 AA.',
      afterCode: buildContextAwareSnippetFix(issue),
      source: issue.source || 'axe-core',
    };
  });

  // Optional live AI enhancement if GEMINI_API_KEY is configured in environment
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && enriched.length > 0) {
    try {
      const topSample = enriched.slice(0, 6).map((item) => ({
        id: item.id,
        title: item.title,
        wcag: item.wcag,
        snippet: item.snippet.slice(0, 240),
      }));

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are a WCAG 2.2 AA engineer. Given these REAL detected accessibility issues from ${rawUrl}, return strictly a JSON array of objects { "id": string, "recommendation": string, "afterCode": string } improving the fix guidance without inventing new issues. Issues: ${JSON.stringify(topSample)}`,
                  },
                ],
              },
            ],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      clearTimeout(timeout);
      if (res.ok) {
        const json = await res.json();
        const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          if (Array.isArray(parsed)) {
            for (const aiFix of parsed) {
              const match = enriched.find((e) => e.id === aiFix.id);
              if (match && typeof aiFix.recommendation === 'string' && typeof aiFix.afterCode === 'string') {
                match.recommendation = aiFix.recommendation;
                match.afterCode = aiFix.afterCode;
                match.aiEnhanced = true;
              }
            }
          }
        }
      }
    } catch {
      // Fallback gracefully to deterministic contextual synthesis above
    }
  }

  // Synthesize an improved, non-destructive HTML copy for user download & preview
  let remediatedHtml = typeof pageHtml === 'string' ? pageHtml : '';
  if (remediatedHtml) {
    const hasLangIssue = enriched.some((i) => i.ruleId === 'html-has-lang');
    const hasFocusIssue = enriched.some((i) => i.ruleId === 'focus-visible-suppressed');
    const hasSkipIssue = enriched.some((i) => i.ruleId === 'bypass');

    if (hasLangIssue && /<html(?![^>]*\blang=)/i.test(remediatedHtml)) {
      remediatedHtml = remediatedHtml.replace(
        /<html/i,
        '<!-- ACCESSIBILITY FIX: Declare page language (WCAG 3.1.1) -->\n<html lang="en"'
      );
    }

    if (hasFocusIssue && /<\/head>/i.test(remediatedHtml)) {
      remediatedHtml = remediatedHtml.replace(
        /<\/head>/i,
        `  <!-- ACCESSIBILITY FIX: Restore high-contrast keyboard focus outline (WCAG 2.4.7) -->\n  <style>\n    :focus-visible { outline: 3px solid #f5b942 !important; outline-offset: 3px !important; }\n  </style>\n</head>`
      );
    }

    if (hasSkipIssue && /<body[^>]*>/i.test(remediatedHtml)) {
      remediatedHtml = remediatedHtml.replace(
        /<body([^>]*)>/i,
        `<body$1>\n  <!-- ACCESSIBILITY FIX: Keyboard Skip Link (WCAG 2.4.1) -->\n  <a href="#main-content" style="position:absolute;left:-9999px" onfocus="this.style.left='16px';this.style.top='16px';this.style.background='#f5b942';this.style.color='#000';this.style.padding='10px 14px';this.style.zIndex='9999'">Skip to main content</a>`
      );
    }
  }

  return {
    issues: enriched,
    remediatedHtml,
    aiConfigured: Boolean(apiKey),
  };
}
