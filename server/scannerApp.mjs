import express from 'express';
import { validateTargetUrl, checkRateLimit } from './security.mjs';
import { runLiveAccessibilityAudit } from './analyzer.mjs';
import { getScanById, listRecentScans, saveScanReport } from './scanStore.mjs';

export function createScannerRouter() {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));

  router.get('/health', (_req, res) => {
    res.json({ ok: true, engine: 'axe-core + headless-chrome', wcagTarget: 'WCAG 2.2 AA' });
  });

  router.get('/scans', (_req, res) => {
    res.json({ scans: listRecentScans() });
  });

  router.get('/scans/:id', (req, res) => {
    const found = getScanById(req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Scan report not found.' });
      return;
    }
    res.json({ report: found });
  });

  // Streaming NDJSON scan endpoint emitting each stage ONLY upon actual completion
  router.post('/scan', async (req, res) => {
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Rate limit exceeded. Please wait a minute before starting another website audit.',
      });
      return;
    }

    const hostHeader = req.get('host');
    const proto = req.protocol || 'http';
    const localOrigin = hostHeader ? `${proto}://${hostHeader}` : undefined;

    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const writeEvent = (payload) => {
      if (!res.writableEnded) {
        res.write(`${JSON.stringify(payload)}\n`);
      }
    };

    try {
      const validated = await validateTargetUrl(req.body?.url, localOrigin);
      writeEvent({
        type: 'progress',
        stageIndex: 1,
        label: 'Validating URL',
        detail: `Verified target: ${validated.url}`,
      });

      const report = await Promise.race([
        runLiveAccessibilityAudit(validated.url, (progress) => {
          writeEvent({ type: 'progress', ...progress });
        }),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error('Website audit timed out after 25 seconds.')),
            25_000
          )
        ),
      ]);

      saveScanReport(report);
      writeEvent({ type: 'result', report });
      res.end();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete website accessibility scan.';
      writeEvent({ type: 'error', error: message });
      res.end();
    }
  });

  return router;
}
