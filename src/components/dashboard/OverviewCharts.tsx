import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { FullScanReport, ScanHistoryItem } from '../../utils/reportExport';
import type { CategoryFilter, DashboardNavTab, SeverityFilter } from './DashboardTypes';

interface OverviewChartsProps {
  report: FullScanReport | null;
  recentScans: ScanHistoryItem[];
  isLight: boolean;
  isMotionDisabled: boolean;
  glassCardClass: string;
  onInspectSeverity: (sev: SeverityFilter) => void;
  onInspectCategory: (cat: CategoryFilter) => void;
  onNavigateTab: (tab: DashboardNavTab) => void;
}

export function OverviewCharts({
  report,
  recentScans,
  isLight,
  isMotionDisabled,
  glassCardClass,
  onInspectSeverity,
  onInspectCategory,
  onNavigateTab,
}: OverviewChartsProps) {
  const severityChartData = useMemo(() => {
    if (!report) return [];
    return [
      { name: 'Critical', count: report.severityCounts.Critical, fill: '#dc2626' },
      { name: 'Serious', count: report.severityCounts.Serious, fill: '#ea580c' },
      { name: 'Moderate', count: report.severityCounts.Moderate, fill: '#d97706' },
      { name: 'Minor', count: report.severityCounts.Minor, fill: '#2563eb' },
    ];
  }, [report]);

  const timelineData = useMemo(() => {
    if (recentScans.length === 0) return [];
    return [...recentScans]
      .slice(0, 10)
      .reverse()
      .map((item, idx) => {
        const dt = new Date(item.scannedAt);
        const label = Number.isNaN(dt.getTime())
          ? `#${idx + 1}`
          : dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        let host = item.url;
        try {
          host = new URL(item.url).pathname.split('/').pop() || new URL(item.url).hostname;
        } catch {
          // keep short url fallback
        }
        return {
          label,
          target: host,
          score: item.overallScore,
          issues: item.totalIssues,
        };
      });
  }, [recentScans]);

  const pictograph = useMemo(() => {
    if (!report) {
      return {
        passPct: 0,
        totalUnits: 0,
        cells: [] as {
          kind: 'Passed' | 'Critical' | 'Serious' | 'Moderate' | 'Minor';
          bg: string;
        }[],
      };
    }
    const totalEval = Math.max(1, report.passedChecksCount + report.totalIssues);
    const totalCells = 50;
    const crit = Math.round((report.severityCounts.Critical / totalEval) * totalCells);
    const ser = Math.round((report.severityCounts.Serious / totalEval) * totalCells);
    const mod = Math.round((report.severityCounts.Moderate / totalEval) * totalCells);
    const min = Math.round((report.severityCounts.Minor / totalEval) * totalCells);
    const usedIssues = Math.min(totalCells, crit + ser + mod + min);
    const pass = Math.max(0, totalCells - usedIssues);

    const cells = [
      ...Array.from({ length: pass }, () => ({
        kind: 'Passed' as const,
        bg: isLight
          ? 'border-emerald-200/90 bg-emerald-50/90 text-emerald-700 hover:bg-emerald-100'
          : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
      })),
      ...Array.from({ length: crit }, () => ({
        kind: 'Critical' as const,
        bg: isLight
          ? 'border-rose-200/90 bg-rose-50/90 text-rose-700 hover:bg-rose-100'
          : 'border-rose-500/40 bg-rose-500/15 text-rose-300',
      })),
      ...Array.from({ length: ser }, () => ({
        kind: 'Serious' as const,
        bg: isLight
          ? 'border-orange-200/90 bg-orange-50/90 text-orange-700 hover:bg-orange-100'
          : 'border-orange-500/40 bg-orange-500/15 text-orange-300',
      })),
      ...Array.from({ length: mod }, () => ({
        kind: 'Moderate' as const,
        bg: isLight
          ? 'border-amber-200/90 bg-amber-50/90 text-amber-700 hover:bg-amber-100'
          : 'border-amber-500/40 bg-amber-500/15 text-amber-300',
      })),
      ...Array.from({ length: min }, () => ({
        kind: 'Minor' as const,
        bg: isLight
          ? 'border-blue-200/90 bg-blue-50/90 text-blue-700 hover:bg-blue-100'
          : 'border-sky-500/40 bg-sky-500/15 text-sky-300',
      })),
    ].slice(0, 50);

    return {
      passPct: Math.round((report.passedChecksCount / totalEval) * 100),
      totalUnits: totalEval,
      cells,
    };
  }, [report, isLight]);

  const axisColor = isLight ? '#475569' : '#94a3b8';
  const gridColor = isLight ? 'rgba(148, 163, 184, 0.25)' : 'rgba(148, 163, 184, 0.16)';
  const tooltipStyle = {
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(15, 23, 42, 0.96)',
    borderColor: isLight ? '#cbd5e1' : '#334155',
    borderRadius: '12px',
    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12)',
    color: isLight ? '#0f172a' : '#f8fafc',
    fontSize: '12px',
  };

  return (
    <div className="space-y-5">
      {/* Row 1: Category Breakdown & Severity Distribution */}
      {!report ? (
        <div className={`rounded-2xl p-8 text-center ${glassCardClass}`}>
          <h3 className="font-display text-lg font-bold">Analytics Awaiting Live Scan</h3>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
            Run an accessibility evaluation above or load any saved website from Scan History to populate live WCAG category charts, severity graphs, and the 50-unit compliance pictograph.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className={`rounded-2xl p-5 transition-all duration-300 ${glassCardClass}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">
                  WCAG Category Breakdown (Failed vs Passed)
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Click any dimension chip to filter live issues
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {report.categoryBreakdown.map((cat) => (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => onInspectCategory(cat.category as CategoryFilter)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    isLight
                      ? 'border-slate-200/90 bg-white/80 text-slate-700 hover:border-blue-400 hover:text-blue-700'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
                  }`}
                >
                  {cat.shortName}: {cat.failed} fail
                </button>
              ))}
            </div>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.categoryBreakdown} barGap={6}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="shortName"
                    stroke={axisColor}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke={axisColor}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="failed"
                    name="Failed Checks"
                    fill="#dc2626"
                    isAnimationActive={!isMotionDisabled}
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="passed"
                    name="Passed Rules"
                    fill="#0d9488"
                    isAnimationActive={!isMotionDisabled}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`rounded-2xl p-5 transition-all duration-300 ${glassCardClass}`}>
            <div>
              <h3 className="font-display text-base font-bold">
                Issue Severity Distribution
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Total detected barriers: {report.totalIssues} · Click any badge to inspect
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {severityChartData.map((sev) => (
                <button
                  key={sev.name}
                  type="button"
                  onClick={() => onInspectSeverity(sev.name as SeverityFilter)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    isLight
                      ? 'border-slate-200/90 bg-white/80 text-slate-700 hover:border-blue-400 hover:text-blue-700'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
                  }`}
                >
                  {sev.name}: {sev.count}
                </button>
              ))}
            </div>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityChartData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="name"
                    stroke={axisColor}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke={axisColor}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="count"
                    name="Issues"
                    isAnimationActive={!isMotionDisabled}
                    radius={[6, 6, 0, 0]}
                  >
                    {severityChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Row 2: Scan Activity & Score Trend Over Time + 50-Unit Compliance Pictograph */}
      <div className="grid gap-5 xl:grid-cols-2">
        <div className={`rounded-2xl p-5 transition-all duration-300 ${glassCardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold">
                Scan Activity &amp; Score Trend Over Time
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Chronological scores &amp; issue counts from recorded backend audits
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('history')}
              className="text-xs font-semibold text-[#1d4ed8] hover:underline dark:text-cyan-400"
            >
              Archive ({recentScans.length}) →
            </button>
          </div>

          {timelineData.length < 2 ? (
            <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] p-8 text-center text-xs text-[var(--text-secondary)]">
              At least 2 completed scans are required to render a historical score trend. Run additional scans to build timeline analytics.
            </div>
          ) : (
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="issueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="label"
                    stroke={axisColor}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke={axisColor}
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Score (0–100)"
                    stroke="#1d4ed8"
                    strokeWidth={2.2}
                    fill="url(#scoreAreaGrad)"
                    isAnimationActive={!isMotionDisabled}
                  />
                  <Area
                    type="monotone"
                    dataKey="issues"
                    name="Detected Issues"
                    stroke="#0d9488"
                    strokeWidth={2}
                    fill="url(#issueAreaGrad)"
                    isAnimationActive={!isMotionDisabled}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 50-Unit Compliance Pictograph */}
        {report && (
          <div
            id="compliance-pictograph"
            className={`rounded-2xl p-5 transition-all duration-300 ${glassCardClass}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">
                  WCAG 2.2 AA Rule Compliance Pictograph
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {pictograph.passPct}% pass share across {pictograph.totalUnits} evaluated checks · Click any unit to filter
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('reports')}
                className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                  isLight
                    ? 'border-blue-200 bg-blue-50/90 text-blue-700 hover:bg-blue-100'
                    : 'border-cyan-500/40 bg-slate-800 text-cyan-300'
                }`}
              >
                Included in PDF Report
              </button>
            </div>

            <div
              className="mt-4 grid grid-cols-10 gap-1.5"
              role="img"
              aria-label={`Accessibility compliance pictograph showing ${pictograph.passPct}% passed checks out of ${pictograph.totalUnits} evaluated items`}
            >
              {pictograph.cells.map((cell, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (cell.kind === 'Passed') {
                      onNavigateTab('wcag');
                    } else {
                      onInspectSeverity(cell.kind);
                    }
                  }}
                  title={`Unit ${idx + 1}: ${cell.kind}`}
                  aria-label={`Pictograph unit ${idx + 1}: ${cell.kind}`}
                  className={`flex aspect-square items-center justify-center rounded-lg border transition-transform duration-150 hover:scale-110 ${cell.bg}`}
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <circle cx="8" cy="4" r="2.2" />
                    <rect x="4" y="7.2" width="8" height="6.2" rx="2.4" />
                  </svg>
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Passed ({report.passedChecksCount})
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Critical ({report.severityCounts.Critical})
              </span>
              <span className="inline-flex items-center gap-1.5 text-orange-600 dark:text-orange-400">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-600" /> Serious ({report.severityCounts.Serious})
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Moderate ({report.severityCounts.Moderate})
              </span>
              <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-sky-400">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Minor ({report.severityCounts.Minor})
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Screen-reader data table alternative for charts */}
      {report && (
        <div className="sr-only">
          <table>
            <caption>Category accessibility check counts</caption>
            <thead>
              <tr>
                <th>Category</th>
                <th>Failed</th>
                <th>Passed</th>
              </tr>
            </thead>
            <tbody>
              {report.categoryBreakdown.map((c) => (
                <tr key={c.category}>
                  <td>{c.category}</td>
                  <td>{c.failed}</td>
                  <td>{c.passed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
