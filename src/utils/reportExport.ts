import type { jsPDF } from 'jspdf';

export interface AuditIssue {
  id: string;
  ruleId: string;
  title: string;
  description: string;
  severity: 'Critical' | 'Serious' | 'Moderate' | 'Minor';
  category:
    | 'Visual Accessibility'
    | 'Keyboard Accessibility'
    | 'Screen Reader Accessibility'
    | 'Structural Accessibility';
  element: string;
  snippet: string;
  wcag: string;
  why: string;
  recommendation: string;
  afterCode: string;
  source: string;
  aiEnhanced?: boolean;
}

export interface PassedCheck {
  ruleId: string;
  title: string;
  category: string;
  wcag: string;
  elementsChecked: number;
}

export interface CategoryBreakdownItem {
  category: string;
  shortName: string;
  failed: number;
  passed: number;
}

export interface FullScanReport {
  id: string;
  url: string;
  title: string;
  scannedAt: string;
  overallScore: number;
  totalIssues: number;
  severityCounts: {
    Critical: number;
    Serious: number;
    Moderate: number;
    Minor: number;
  };
  passedChecksCount: number;
  failedChecksCount: number;
  inapplicableCount: number;
  categoryBreakdown: CategoryBreakdownItem[];
  issues: AuditIssue[];
  passedChecks: PassedCheck[];
  remediatedHtml: string;
  aiEnhanced: boolean;
  disclaimer: string;
  structureSummary: {
    lang: string;
    headingCount: number;
    landmarkCount: number;
    imageCount: number;
    controlCount: number;
  };
}

export interface ScanHistoryItem {
  id: string;
  url: string;
  title: string;
  scannedAt: string;
  overallScore: number;
  totalIssues: number;
  severityCounts: FullScanReport['severityCounts'];
  passedChecksCount: number;
  failedChecksCount: number;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function safeSlug(url: string) {
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42) || 'website';
}

export function downloadReportCsv(report: FullScanReport) {
  const esc = (val: unknown) => {
    const s = String(val ?? '').replace(/\r?\n/g, ' ');
    return `"${s.replace(/"/g, '""')}"`;
  };

  const headers = [
    'Scanned URL',
    'Scan Timestamp',
    'Overall Score',
    'Issue Title',
    'Severity',
    'Category',
    'WCAG Reference',
    'Affected Element',
    'Why It Affects Accessibility',
    'Recommended Solution',
    'Corrected Code Example',
  ];

  const rows = report.issues.map((issue) =>
    [
      report.url,
      report.scannedAt,
      `${report.overallScore}/100`,
      issue.title,
      issue.severity,
      issue.category,
      issue.wcag,
      issue.element,
      issue.why,
      issue.recommendation,
      issue.afterCode,
    ]
      .map(esc)
      .join(',')
  );

  const csvContent = [headers.map(esc).join(','), ...rows].join('\r\n');
  triggerDownload(
    new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }),
    `accessibility-audit-${safeSlug(report.url)}.csv`
  );
}

export function downloadImprovementsGuide(report: FullScanReport) {
  const lines: string[] = [
    `# Public Website Accessibility Improvement Recommendations`,
    ``,
    `- **Target Website:** ${report.url}`,
    `- **Scan Date:** ${new Date(report.scannedAt).toLocaleString()}`,
    `- **Automated Score:** ${report.overallScore} / 100`,
    `- **Issues Found:** ${report.totalIssues} (Passed rule groups: ${report.passedChecksCount})`,
    ``,
    `> ${report.disclaimer}`,
    ``,
  ];

  report.issues.forEach((issue, idx) => {
    lines.push(`## ${idx + 1}. ${issue.title} [${issue.severity}]`);
    lines.push(`- **Category:** ${issue.category}`);
    lines.push(`- **WCAG Criterion:** ${issue.wcag}`);
    lines.push(`- **Affected Selector:** \`${issue.element}\``);
    lines.push(`- **Why It Matters:** ${issue.why}`);
    lines.push(`- **Recommended Improvement:** ${issue.recommendation}`);
    if (issue.snippet) {
      lines.push(``, `### Detected Code`, '```html', issue.snippet, '```');
    }
    lines.push(``, `### Recommended Fix`, '```html', issue.afterCode, '```', ``);
  });

  triggerDownload(
    new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' }),
    `accessibility-improvements-${safeSlug(report.url)}.md`
  );
}

export function downloadImprovedHtmlCopy(report: FullScanReport) {
  const content =
    report.remediatedHtml ||
    `<!-- Remediated accessibility summary copy for ${report.url} -->\n<!-- Review fixes in markdown export -->`;
  triggerDownload(
    new Blob([content], { type: 'text/html;charset=utf-8;' }),
    `improved-${safeSlug(report.url)}.html`
  );
}

export async function downloadReportPdf(report: FullScanReport) {
  const { jsPDF: JsPDF } = await import('jspdf');
  const doc: jsPDF = new JsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 38;
  const maxWidth = pageWidth - margin * 2;
  let y = 36;

  const ensureSpace = (needed = 65) => {
    if (y + needed > pageHeight - 40) {
      doc.addPage();
      y = 42;
    }
  };

  // Executive Banner Header
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(margin, y, maxWidth, 74, 8, 8, 'F');
  doc.setFillColor(29, 78, 216);
  doc.rect(margin, y, 6, 74, 'F');

  doc.setTextColor(147, 197, 253);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('DIGITAL ACCESSIBILITY EVALUATION & IMPROVEMENT REPORT', margin + 16, y + 18);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13.5);
  const urlLine = doc.splitTextToSize(report.url, maxWidth - 32)[0] || report.url;
  doc.text(urlLine, margin + 16, y + 38);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Scanned: ${new Date(report.scannedAt).toLocaleString()}   |   Lang: ${report.structureSummary.lang}   |   Headings: ${report.structureSummary.headingCount}   |   Controls: ${report.structureSummary.controlCount}`,
    margin + 16,
    y + 58
  );
  y += 90;

  // 4 Executive KPI Summary Boxes
  const kpiGap = 10;
  const kpiW = (maxWidth - kpiGap * 3) / 4;
  const kpis = [
    {
      label: 'AUTOMATED SCORE',
      val: `${report.overallScore} / 100`,
      rgb: [29, 78, 216] as const,
    },
    {
      label: 'PASSED VS FAILED',
      val: `${report.passedChecksCount} Pass / ${report.failedChecksCount} Fail`,
      rgb: [5, 150, 105] as const,
    },
    {
      label: 'CRITICAL & SERIOUS',
      val: `${report.severityCounts.Critical} Crit / ${report.severityCounts.Serious} Ser`,
      rgb: [225, 29, 72] as const,
    },
    {
      label: 'MODERATE & MINOR',
      val: `${report.severityCounts.Moderate} Mod / ${report.severityCounts.Minor} Min`,
      rgb: [180, 83, 9] as const,
    },
  ];

  kpis.forEach((k, idx) => {
    const kx = margin + idx * (kpiW + kpiGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(kx, y, kpiW, 50, 6, 6, 'FD');
    doc.setFillColor(k.rgb[0], k.rgb[1], k.rgb[2]);
    doc.rect(kx, y + 6, 3, 38, 'F');
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(k.label, kx + 10, y + 17);
    doc.setTextColor(k.rgb[0], k.rgb[1], k.rgb[2]);
    doc.setFontSize(11);
    doc.text(k.val, kx + 10, y + 36);
  });
  y += 66;

  // VECTOR CHARTS ROW: (Left) Category Bar Graph + (Right) Severity Bar Graph
  const chartGap = 14;
  const halfW = (maxWidth - chartGap) / 2;
  const chartH = 165;

  // Left Chart Container: Category-Wise Failed vs Passed Bar Graph
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, halfW, chartH, 6, 6, 'FD');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Category Breakdown (Failed vs Passed)', margin + 12, y + 18);

  const catPlotX = margin + 28;
  const catPlotY = y + 34;
  const catPlotW = halfW - 42;
  const catPlotH = 92;
  const maxCatVal = Math.max(
    4,
    ...report.categoryBreakdown.flatMap((c) => [c.failed, c.passed])
  );

  for (let step = 0; step <= 4; step++) {
    const gy = catPlotY + catPlotH - (step / 4) * catPlotH;
    doc.setDrawColor(226, 232, 240);
    doc.line(catPlotX, gy, catPlotX + catPlotW, gy);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(String(Math.round((step / 4) * maxCatVal)), margin + 10, gy + 2);
  }

  const groupW = catPlotW / Math.max(report.categoryBreakdown.length, 1);
  report.categoryBreakdown.forEach((cat, idx) => {
    const gx = catPlotX + idx * groupW + groupW * 0.16;
    const bw = Math.min(14, groupW * 0.28);
    const failH = (cat.failed / maxCatVal) * catPlotH;
    const passH = (cat.passed / maxCatVal) * catPlotH;

    // Failed bar (Crimson)
    doc.setFillColor(225, 29, 72);
    if (failH > 0) doc.rect(gx, catPlotY + catPlotH - failH, bw, failH, 'F');
    doc.setTextColor(225, 29, 72);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.text(String(cat.failed), gx + bw / 2, catPlotY + catPlotH - failH - 3, { align: 'center' });

    // Passed bar (Emerald)
    doc.setFillColor(5, 150, 105);
    if (passH > 0) doc.rect(gx + bw + 3, catPlotY + catPlotH - passH, bw, passH, 'F');
    doc.setTextColor(5, 150, 105);
    doc.text(String(cat.passed), gx + bw + 3 + bw / 2, catPlotY + catPlotH - passH - 3, {
      align: 'center',
    });

    // Category label
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(cat.shortName, gx + bw, catPlotY + catPlotH + 12, { align: 'center' });
  });

  // Left Chart Legend
  doc.setFillColor(225, 29, 72);
  doc.rect(margin + 14, y + chartH - 16, 7, 7, 'F');
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(7.5);
  doc.text('Failed Checks', margin + 25, y + chartH - 10);
  doc.setFillColor(5, 150, 105);
  doc.rect(margin + 96, y + chartH - 16, 7, 7, 'F');
  doc.text('Passed Rules', margin + 107, y + chartH - 10);

  // Right Chart Container: Severity Distribution Bar Graph
  const rightX = margin + halfW + chartGap;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(rightX, y, halfW, chartH, 6, 6, 'FD');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Issue Severity Distribution', rightX + 12, y + 18);

  const sevItems = [
    { label: 'Critical', val: report.severityCounts.Critical, rgb: [225, 29, 72] as const },
    { label: 'Serious', val: report.severityCounts.Serious, rgb: [217, 119, 6] as const },
    { label: 'Moderate', val: report.severityCounts.Moderate, rgb: [37, 99, 235] as const },
    { label: 'Minor', val: report.severityCounts.Minor, rgb: [100, 116, 139] as const },
  ];
  const sevPlotX = rightX + 28;
  const sevPlotW = halfW - 42;
  const maxSevVal = Math.max(4, ...sevItems.map((s) => s.val));

  for (let step = 0; step <= 4; step++) {
    const gy = catPlotY + catPlotH - (step / 4) * catPlotH;
    doc.setDrawColor(226, 232, 240);
    doc.line(sevPlotX, gy, sevPlotX + sevPlotW, gy);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(String(Math.round((step / 4) * maxSevVal)), rightX + 10, gy + 2);
  }

  const sevColW = sevPlotW / sevItems.length;
  sevItems.forEach((s, idx) => {
    const sx = sevPlotX + idx * sevColW + sevColW * 0.25;
    const sw = Math.min(26, sevColW * 0.5);
    const sh = (s.val / maxSevVal) * catPlotH;
    doc.setFillColor(s.rgb[0], s.rgb[1], s.rgb[2]);
    if (sh > 0) doc.roundedRect(sx, catPlotY + catPlotH - sh, sw, sh, 2, 2, 'F');
    doc.setTextColor(s.rgb[0], s.rgb[1], s.rgb[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(String(s.val), sx + sw / 2, catPlotY + catPlotH - sh - 4, { align: 'center' });

    doc.setTextColor(51, 65, 85);
    doc.setFontSize(7);
    doc.text(s.label, sx + sw / 2, catPlotY + catPlotH + 12, { align: 'center' });
  });

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(`Total Issues Flagged: ${report.totalIssues}`, rightX + 12, y + chartH - 10);

  y += chartH + 14;

  // CHART #3 (Full Width): Visual Accessibility Compliance Pictograph (50-Glyph Matrix)
  const picH = 112;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, maxWidth, picH, 6, 6, 'FD');

  const totalEvalUnits = Math.max(1, report.passedChecksCount + report.totalIssues);
  const passPct = Math.round((report.passedChecksCount / totalEvalUnits) * 100);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    `WCAG 2.2 AA Rule Compliance Pictograph (50-Unit Visual Matrix · ${passPct}% Passed Rules)`,
    margin + 12,
    y + 18
  );

  // Compute exact cell breakdown out of 50 units
  const totalCells = 50;
  const critCells = Math.round((report.severityCounts.Critical / totalEvalUnits) * totalCells);
  const serCells = Math.round((report.severityCounts.Serious / totalEvalUnits) * totalCells);
  const modCells = Math.round((report.severityCounts.Moderate / totalEvalUnits) * totalCells);
  const minCells = Math.round((report.severityCounts.Minor / totalEvalUnits) * totalCells);
  const usedIssueCells = Math.min(totalCells, critCells + serCells + modCells + minCells);
  const passCells = Math.max(0, totalCells - usedIssueCells);

  const glyphColors: [number, number, number][] = [
    ...Array.from({ length: passCells }, (): [number, number, number] => [5, 150, 105]),
    ...Array.from({ length: critCells }, (): [number, number, number] => [225, 29, 72]),
    ...Array.from({ length: serCells }, (): [number, number, number] => [217, 119, 6]),
    ...Array.from({ length: modCells }, (): [number, number, number] => [37, 99, 235]),
    ...Array.from({ length: minCells }, (): [number, number, number] => [100, 116, 139]),
  ].slice(0, 50);

  // Draw 25 columns x 2 rows of crisp mini citizen/check glyph badges (circle + rounded pill bar)
  const cols = 25;
  const picStartX = margin + 16;
  const picStartY = y + 32;
  const cellStepX = (maxWidth - 32) / cols;
  const cellStepY = 26;

  glyphColors.forEach((rgb, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = picStartX + col * cellStepX + cellStepX / 2;
    const cy = picStartY + row * cellStepY;
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
    // Stylized accessible glyph icon (head dot + body capsule)
    doc.circle(cx, cy + 3, 2.3, 'F');
    doc.roundedRect(cx - 4.2, cy + 7, 8.4, 8, 2, 2, 'F');
  });

  // Pictograph Legend
  const picLegY = y + picH - 13;
  const picLegends = [
    { label: `Passed (${report.passedChecksCount})`, rgb: [5, 150, 105] as const },
    { label: `Critical (${report.severityCounts.Critical})`, rgb: [225, 29, 72] as const },
    { label: `Serious (${report.severityCounts.Serious})`, rgb: [217, 119, 6] as const },
    { label: `Moderate (${report.severityCounts.Moderate})`, rgb: [37, 99, 235] as const },
    { label: `Minor (${report.severityCounts.Minor})`, rgb: [100, 116, 139] as const },
  ];
  let lx = margin + 14;
  picLegends.forEach((leg) => {
    doc.setFillColor(leg.rgb[0], leg.rgb[1], leg.rgb[2]);
    doc.circle(lx + 3, picLegY - 2.5, 3, 'F');
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(leg.label, lx + 9, picLegY);
    lx += 98;
  });

  y += picH + 14;

  // Disclaimer box
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  const discLines = doc.splitTextToSize(`Note: ${report.disclaimer}`, maxWidth);
  doc.text(discLines, margin, y);
  y += discLines.length * 11 + 14;

  // Page 2+ Detected Issues & Recommended Remediation Details
  ensureSpace(40);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Detected Accessibility Issues & Recommended Improvements', margin, y);
  y += 18;

  if (report.issues.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('No automated WCAG 2.2 AA failures detected in this scan.', margin, y);
  } else {
    report.issues.forEach((issue, idx) => {
      ensureSpace(105);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y - 10, maxWidth, 18, 4, 4, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const header = doc.splitTextToSize(
        `${idx + 1}. [${issue.severity.toUpperCase()}] ${issue.title} (${issue.wcag})`,
        maxWidth - 12
      );
      doc.text(header[0] || '', margin + 6, y + 2);
      y += 18;

      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      const bodyLines = doc.splitTextToSize(
        `Category: ${issue.category} | Selector: ${issue.element}\nWhy it affects users: ${issue.why}\nRecommended fix: ${issue.recommendation}`,
        maxWidth - 8
      );
      doc.text(bodyLines, margin + 4, y);
      y += bodyLines.length * 11 + 10;
    });
  }

  doc.save(`accessibility-audit-report-${safeSlug(report.url)}.pdf`);
}
