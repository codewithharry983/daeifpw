import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const STORE_PATH = path.join(DATA_DIR, 'scans.json');
const MAX_STORED = 20;

function ensureStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, '[]', 'utf8');
  }
}

export function listRecentScans() {
  try {
    ensureStore();
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const items = JSON.parse(raw);
    if (!Array.isArray(items)) return [];
    return items.map((item) => ({
      id: item.id,
      url: item.url,
      title: item.title,
      scannedAt: item.scannedAt,
      overallScore: item.overallScore,
      totalIssues: item.totalIssues,
      severityCounts: item.severityCounts,
      passedChecksCount: item.passedChecksCount,
      failedChecksCount: item.failedChecksCount,
    }));
  } catch {
    return [];
  }
}

export function getScanById(id) {
  try {
    ensureStore();
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const items = JSON.parse(raw);
    if (!Array.isArray(items)) return null;
    return items.find((item) => item.id === id) || null;
  } catch {
    return null;
  }
}

export function saveScanReport(report) {
  try {
    ensureStore();
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const items = JSON.parse(raw);
    const list = Array.isArray(items) ? items : [];
    const filtered = list.filter((x) => x.id !== report.id);
    filtered.unshift(report);
    const trimmed = filtered.slice(0, MAX_STORED);
    fs.writeFileSync(STORE_PATH, JSON.stringify(trimmed, null, 2), 'utf8');
  } catch {
    // non-fatal persistence failure
  }
}
