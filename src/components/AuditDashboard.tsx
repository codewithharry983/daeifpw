import { useMemo, useState } from 'react';
import {
  AUDIT_DASHBOARD_ROWS,
  AuditTableRow,
  TOP_THREE_PLAIN_SUMMARY,
} from '../data/auditDashboardData';
import { SEVERITY_ORDER, WCAG_PRINCIPLES } from '../data/evaluateDemoData';

type SortKey = 'issue' | 'criterion' | 'principle' | 'severityRank' | 'affectedPages' | 'status';
type SortDirection = 'asc' | 'desc';
type ChartView = 'principle' | 'severity';

export function AuditDashboard() {
  const [chartView, setChartView] = useState<ChartView>('principle');
  const [sortKey, setSortKey] = useState<SortKey>('affectedPages');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [sortAnnouncement, setSortAnnouncement] = useState('');

  const handleSort = (nextKey: SortKey, label: string) => {
    const nextDir: SortDirection =
      sortKey === nextKey ? (sortDir === 'asc' ? 'desc' : 'asc') : 'desc';
    setSortKey(nextKey);
    setSortDir(nextDir);
    setSortAnnouncement(
      `Table sorted by ${label}, ${nextDir === 'asc' ? 'ascending' : 'descending'}.`
    );
  };

  const sortedRows = useMemo(() => {
    const copy = [...AUDIT_DASHBOARD_ROWS];
    copy.sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      let cmp = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB;
      } else {
        cmp = String(valA).localeCompare(String(valB));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [sortKey, sortDir]);

  const chartBars = useMemo(() => {
    if (chartView === 'principle') {
      return WCAG_PRINCIPLES.map((principle) => {
        const rows = AUDIT_DASHBOARD_ROWS.filter((r) => r.principle === principle);
        const totalAffected = rows.reduce((sum, r) => sum + r.affectedPages, 0);
        return {
          label: principle,
          count: rows.length,
          value: totalAffected,
          unit: 'occurrences',
        };
      });
    }

    return SEVERITY_ORDER.map((severity) => {
      const rows = AUDIT_DASHBOARD_ROWS.filter((r) => r.severity === severity);
      const totalAffected = rows.reduce((sum, r) => sum + r.affectedPages, 0);
      return {
        label: severity,
        count: rows.length,
        value: totalAffected,
        unit: 'occurrences',
      };
    });
  }, [chartView]);

  const maxChartValue = Math.max(1, ...chartBars.map((b) => b.value));

  const totalFindings = AUDIT_DASHBOARD_ROWS.length;
  const criticalAndSerious = AUDIT_DASHBOARD_ROWS.filter(
    (r) => r.severity === 'Critical' || r.severity === 'Serious'
  ).length;
  const fixedCount = AUDIT_DASHBOARD_ROWS.filter((r) => r.status === 'Fixed').length;
  const totalOccurrences = AUDIT_DASHBOARD_ROWS.reduce((sum, r) => sum + r.affectedPages, 0);

  return (
    <section
      id="audit-dashboard"
      aria-labelledby="audit-dashboard-heading"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-[var(--accent-light)] bg-[var(--accent-glow)] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
              Audit Overview Dashboard · Sample Audit Table
            </span>
            <h2
              id="audit-dashboard-heading"
              className="mt-4 font-display text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl"
            >
              Public website audit dashboard
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-[var(--text-secondary)]">
              Inspect audit totals by WCAG principle or severity, sort every recorded check in the
              table below, and read a plain-language summary of the top three barriers.
            </p>
          </div>
        </div>

        {/* Frame 5 Style Open 4-Column Hairline KPI Strip */}
        <dl className="mt-10 grid divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {[
            { num: '01', label: 'Checks Tracked', value: totalFindings, note: 'WCAG 2.2 AA rules audited' },
            {
              num: '02',
              label: 'Critical & Serious',
              value: criticalAndSerious,
              note: 'Highest-priority blockers',
            },
            {
              num: '03',
              label: 'Total Occurrences',
              value: totalOccurrences,
              note: 'Across 60 sample public sites',
            },
            {
              num: '04',
              label: 'Verified Fixed',
              value: fixedCount,
              note: 'Confirmed closed in re-tests',
            },
          ].map((kpi) => (
            <div key={kpi.label} className="p-5 sm:p-6">
              <dt className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <span>{kpi.label}</span>
                <span className="font-mono text-[var(--accent-light)]">{kpi.num}</span>
              </dt>
              <dd className="mt-2 font-display text-4xl font-bold text-[var(--text-primary)]">
                {kpi.value}
              </dd>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{kpi.note}</p>
            </div>
          ))}
        </dl>

        {/* Accessible Bar Chart */}
        <div className="mt-10 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Issues by {chartView === 'principle' ? 'WCAG Principle' : 'Severity Level'}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Total barrier occurrences recorded across audited public pages.
              </p>
            </div>

            <div role="group" aria-label="Bar chart grouping" className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={chartView === 'principle'}
                onClick={() => setChartView('principle')}
                className={`touch-target rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                  chartView === 'principle'
                    ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-light)]'
                }`}
              >
                By WCAG Principle
              </button>
              <button
                type="button"
                aria-pressed={chartView === 'severity'}
                onClick={() => setChartView('severity')}
                className={`touch-target rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                  chartView === 'severity'
                    ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-light)]'
                }`}
              >
                By Severity
              </button>
            </div>
          </div>

          <div
            className="mt-6 space-y-4"
            role="region"
            aria-label={`Accessible bar chart grouped by ${chartView}`}
          >
            {chartBars.map((bar) => {
              const widthPercent = Math.round((bar.value / maxChartValue) * 100);
              return (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="font-bold text-[var(--text-primary)]">
                      {bar.label}{' '}
                      <span className="font-normal text-[var(--text-muted)]">
                        ({bar.count} {bar.count === 1 ? 'check' : 'checks'})
                      </span>
                    </span>
                    <span className="font-mono font-bold text-[var(--accent-light)]">
                      {bar.value} {bar.unit}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-4 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--accent-light)]"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sortable Data Table */}
        <div className="mt-10 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Sortable Audit Findings Table
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Select any column header button to sort ascending or descending.
              </p>
            </div>
          </div>

          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {sortAnnouncement}
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <caption className="sr-only">
                Sortable table of 12 audited WCAG 2.2 AA accessibility findings across public
                websites
              </caption>
              <thead>
                <tr className="border-b border-[var(--border-strong)]">
                  {(
                    [
                      { key: 'issue', label: 'Issue' },
                      { key: 'criterion', label: 'WCAG Criterion' },
                      { key: 'principle', label: 'Principle' },
                      { key: 'severityRank', label: 'Severity' },
                      { key: 'affectedPages', label: 'Affected Sites' },
                      { key: 'status', label: 'Status' },
                    ] as { key: SortKey; label: string }[]
                  ).map((col) => {
                    const isSorted = sortKey === col.key;
                    const ariaSort = isSorted
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none';
                    return (
                      <th key={col.key} scope="col" aria-sort={ariaSort} className="py-2 pr-3">
                        <button
                          type="button"
                          onClick={() => handleSort(col.key, col.label)}
                          className={`touch-target inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs font-bold uppercase tracking-wider transition-colors ${
                            isSorted
                              ? 'bg-[var(--bg-elevated)] text-[var(--accent-light)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span>{col.label}</span>
                          <span aria-hidden="true" className="font-mono">
                            {isSorted ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((row: AuditTableRow) => (
                  <tr
                    key={row.id}
                    className="border-b border-[var(--border-subtle)] align-top hover:bg-[var(--bg-surface)]"
                  >
                    <th scope="row" className="py-3 pr-4 font-semibold text-[var(--text-primary)]">
                      <div>{row.issue}</div>
                      <p className="mt-1 text-xs font-normal text-[var(--text-secondary)]">
                        {row.plainSummary}
                      </p>
                    </th>
                    <td className="py-3 pr-4 font-mono text-xs text-[var(--accent-light)]">
                      {row.criterion}
                    </td>
                    <td className="py-3 pr-4 text-[var(--text-primary)]">{row.principle}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 font-mono text-xs font-bold ${
                          row.severity === 'Critical' || row.severity === 'Serious'
                            ? 'border-[var(--status-fail)] text-[var(--status-fail)]'
                            : row.severity === 'Moderate'
                            ? 'border-[var(--status-warn)] text-[var(--status-warn)]'
                            : 'border-[var(--border-strong)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {row.severity}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold text-[var(--text-primary)]">
                      {row.affectedPages}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-xs font-bold ${
                          row.status === 'Fixed'
                            ? 'border-[var(--status-pass)] text-[var(--status-pass)]'
                            : row.status === 'In Progress'
                            ? 'border-[var(--status-warn)] text-[var(--status-warn)]'
                            : 'border-[var(--border-strong)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Plain-Language Summary of the Top 3 Issues */}
        <div className="mt-10">
          <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Plain-language summary: top 3 issues
          </h3>
          <p className="mt-1 text-base text-[var(--text-secondary)]">
            What these three barriers mean in everyday terms and who they affect most.
          </p>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {TOP_THREE_PLAIN_SUMMARY.map((item) => (
              <article
                key={item.rank}
                className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-5"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <span className="font-mono text-sm font-bold text-[var(--accent-light)]">
                    TOP ISSUE {item.rank}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {item.affected}
                  </span>
                </div>
                <h4 className="mt-4 font-display text-xl font-bold text-[var(--text-primary)]">
                  {item.title}
                </h4>
                <p className="mt-2 text-sm font-semibold text-[var(--accent-light)]">
                  Affects: {item.who}
                </p>
                <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
