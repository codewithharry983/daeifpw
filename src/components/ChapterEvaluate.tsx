import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAccessibility } from '../context/AccessibilityContext';
import { LiquidFillBackdrop } from './LiquidFillBackdrop';
import {
  EVALUATION_METHODS,
  FIXED_SAMPLE_PAGES,
  IssueSeverity,
  SampleAuditReport,
  SEVERITY_ORDER,
  WCAG_PRINCIPLES,
  WcagPrinciple,
} from '../data/evaluateDemoData';

gsap.registerPlugin(ScrollTrigger);

const SCAN_STAGES = [
  'Loading pre-computed automated checks (contrast, alt text, headings)...',
  'Reviewing manual keyboard Tab order and focus trap logs...',
  'Grouping screen-reader and citizen task issues by WCAG principle...',
];

export function ChapterEvaluate() {
  const { isMotionDisabled } = useAccessibility();
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number[]>([]);

  const [selectedPageId, setSelectedPageId] = useState(FIXED_SAMPLE_PAGES[0].id);
  const [activeReport, setActiveReport] = useState<SampleAuditReport>(FIXED_SAMPLE_PAGES[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStageIndex, setScanStageIndex] = useState(0);
  const [principleFilter, setPrincipleFilter] = useState<'All' | WcagPrinciple>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | IssueSeverity>('All');
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgLayerRef.current;
    if (!section || !bg) return;

    if (isMotionDisabled) {
      gsap.set(bg, { clearProps: 'all', scale: 1, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bg,
        { scale: 1.08, opacity: 0.45 },
        {
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top 20%',
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [isMotionDisabled]);

  useEffect(() => {
    return () => {
      timerRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const runSampleAudit = (pageId: string) => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
    timerRef.current = [];

    const nextReport =
      FIXED_SAMPLE_PAGES.find((p) => p.id === pageId) ?? FIXED_SAMPLE_PAGES[0];
    setSelectedPageId(nextReport.id);
    setPrincipleFilter('All');
    setSeverityFilter('All');

    if (isMotionDisabled) {
      setIsScanning(false);
      setActiveReport(nextReport);
      setLiveAnnouncement(
        `Sample audit loaded for ${nextReport.siteName}. Score ${nextReport.score} out of 100. ${nextReport.issues.length} pre-computed issues grouped across 4 WCAG principles.`
      );
      return;
    }

    setIsScanning(true);
    setScanStageIndex(0);
    setLiveAnnouncement(`Loading sample audit for ${nextReport.siteName}.`);

    const t1 = window.setTimeout(() => setScanStageIndex(1), 350);
    const t2 = window.setTimeout(() => setScanStageIndex(2), 700);
    const t3 = window.setTimeout(() => {
      setIsScanning(false);
      setActiveReport(nextReport);
      setLiveAnnouncement(
        `Sample audit ready for ${nextReport.siteName}. Score ${nextReport.score} out of 100. ${nextReport.issues.length} sample issues found.`
      );
    }, 1050);

    timerRef.current = [t1, t2, t3];
  };

  const visibleIssues = activeReport.issues.filter((issue) => {
    const matchPrinciple = principleFilter === 'All' || issue.principle === principleFilter;
    const matchSeverity = severityFilter === 'All' || issue.severity === severityFilter;
    return matchPrinciple && matchSeverity;
  });

  const groupedByPrinciple = WCAG_PRINCIPLES.map((principle) => ({
    principle,
    issues: visibleIssues.filter((issue) => issue.principle === principle),
  })).filter((group) => group.issues.length > 0);

  return (
    <section
      id="evaluate"
      ref={sectionRef}
      aria-labelledby="evaluate-heading"
      className="relative overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 80% 18%, var(--moon-glow) 0%, var(--accent-glow) 25%, transparent 65%)',
        }}
      />

      <LiquidFillBackdrop containerRef={sectionRef} staticLevelPercent={34} />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Top Architectural Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
            01 — Evaluate
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Audit Methodology &amp; Sample Scanner
          </span>
        </div>

        {/* Frame 5 Style Editorial Split: Giant Headline Left + Concise Copy & Pill CTA Right */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="evaluate-heading"
              className="font-display text-3xl font-bold uppercase leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
            >
              Auditing public portals from raw code to real citizens.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              Automated scanners only catch about a third of digital barriers. We pair fast HTML
              checks with manual keyboard, screen-reader, and citizen testing so nothing is left
              unseen.
            </p>
            <a
              href="#demo-scanner-heading"
              className="touch-target no-force-underline mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-light)] hover:text-[var(--accent-light)]"
            >
              <span>Try Sample Scanner</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Frame 5 Style Open 4-Column Hairline Method Strip */}
        <div className="mt-12 grid divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {EVALUATION_METHODS.map((step) => (
            <article key={step.number} className="p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-3xl font-bold text-[var(--accent-light)]">
                  {step.number}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                  Method
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {step.summary}
              </p>
              <p className="mt-3 font-mono text-xs font-semibold text-[var(--accent-light)]">
                {step.catches}
              </p>
            </article>
          ))}
        </div>

        {/* Interactive Demo: Fixed Sample Pages Scanner Grouped by WCAG Principle */}
        <div
          aria-labelledby="demo-scanner-heading"
          className="mt-14 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/90 p-4 backdrop-blur-sm sm:p-8"
        >
          <div className="border-b border-[var(--border-subtle)] pb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-light)] bg-[var(--accent-glow)] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
              Sample Data Only · Pre-Computed Audits
            </span>
            <h3
              id="demo-scanner-heading"
              className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl"
            >
              Inspect pre-computed public website audits
            </h3>
            <p className="mt-1 text-base text-[var(--text-secondary)]">
              Pick one of four fixed sample pages below. Issues show severity (Critical, Serious,
              Moderate, Minor) and are grouped by WCAG principle.
            </p>
          </div>

          {/* Fixed Sample Page Selector Grid (1px Hairline Style) */}
          <div className="mt-6">
            <p
              id="sample-page-picker-label"
              className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Select Sample Public Page
            </p>
            <div
              role="group"
              aria-labelledby="sample-page-picker-label"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              {FIXED_SAMPLE_PAGES.map((page) => {
                const isSelected = selectedPageId === page.id;
                return (
                  <button
                    key={page.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => runSampleAudit(page.id)}
                    className={`touch-target flex flex-col items-start justify-between rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--accent-light)] bg-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--accent-light)]'
                    }`}
                  >
                    <div className="w-full">
                      <span className="block break-all font-mono text-xs font-bold text-[var(--accent-light)]">
                        {page.url}
                      </span>
                      <span className="mt-1 block font-display text-base font-bold text-[var(--text-primary)]">
                        {page.siteName}
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
                        {page.pageType}
                      </span>
                    </div>
                    <span className="mt-3 inline-block rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--text-primary)]">
                      Sample Score: {page.score}/100
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {liveAnnouncement}
          </div>

          {isScanning ? (
            <div
              className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5"
              aria-busy="true"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <span>{SCAN_STAGES[scanStageIndex]}</span>
                <span className="font-mono text-[var(--accent-light)]">
                  Step {scanStageIndex + 1} / {SCAN_STAGES.length}
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-light)] transition-transform duration-300"
                  style={{
                    transform: `translateX(${-((SCAN_STAGES.length - (scanStageIndex + 1)) / SCAN_STAGES.length) * 100}%)`,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {/* Score & Method Summary */}
              <div className="grid gap-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Sample Audit · {activeReport.url}
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                    {activeReport.siteName}
                  </p>
                  <div className="mt-3 flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-4xl font-bold text-[var(--accent-light)] sm:text-5xl">
                      {activeReport.score}
                    </span>
                    <span className="font-mono text-lg text-[var(--text-muted)]">/ 100</span>
                    <span className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-sm font-semibold text-[var(--text-primary)]">
                      {activeReport.ratingLabel}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
                  {[
                    { label: 'Automated', value: activeReport.methodScores.automated },
                    { label: 'Keyboard', value: activeReport.methodScores.keyboard },
                    { label: 'Screen Reader', value: activeReport.methodScores.screenReader },
                    { label: 'User Tasks', value: activeReport.methodScores.userFeedback },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                    >
                      <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        {metric.label}
                      </dt>
                      <dd className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                        {metric.value}%
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Dual Filters: WCAG Principle + Severity */}
              <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    Pre-Computed Issues ({visibleIssues.length} of {activeReport.issues.length})
                  </h4>
                  {(principleFilter !== 'All' || severityFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setPrincipleFilter('All');
                        setSeverityFilter('All');
                        setLiveAnnouncement('Cleared all issue filters');
                      }}
                      className="touch-target rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-bold text-[var(--accent-light)] hover:border-[var(--accent-light)]"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div>
                    <span
                      id="filter-principle-label"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      Filter by WCAG Principle
                    </span>
                    <div
                      role="group"
                      aria-labelledby="filter-principle-label"
                      className="flex flex-wrap gap-2"
                    >
                      {(['All', ...WCAG_PRINCIPLES] as const).map((principle) => {
                        const active = principleFilter === principle;
                        return (
                          <button
                            key={principle}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setPrincipleFilter(principle);
                              setLiveAnnouncement(`Filtered by principle: ${principle}`);
                            }}
                            className={`touch-target rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                              active
                                ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-light)]'
                            }`}
                          >
                            {principle}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span
                      id="filter-severity-label"
                      className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      Filter by Severity
                    </span>
                    <div
                      role="group"
                      aria-labelledby="filter-severity-label"
                      className="flex flex-wrap gap-2"
                    >
                      {(['All', ...SEVERITY_ORDER] as const).map((level) => {
                        const active = severityFilter === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSeverityFilter(level);
                              setLiveAnnouncement(`Filtered by severity: ${level}`);
                            }}
                            className={`touch-target rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                              active
                                ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-light)]'
                            }`}
                          >
                            {level}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Issues Grouped by WCAG Principle */}
              {groupedByPrinciple.length === 0 ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-6 text-base text-[var(--text-secondary)]">
                  No sample issues match the selected principle ({principleFilter}) and severity (
                  {severityFilter}). Try resetting filters above.
                </div>
              ) : (
                <div className="space-y-6">
                  {groupedByPrinciple.map((group) => (
                    <section
                      key={group.principle}
                      aria-label={`${group.principle} principle issues`}
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                        <h5 className="font-display text-lg font-bold text-[var(--accent-light)]">
                          {group.principle}
                        </h5>
                        <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                          {group.issues.length}{' '}
                          {group.issues.length === 1 ? 'issue' : 'issues'}
                        </span>
                      </div>

                      <ul className="space-y-3">
                        {group.issues.map((issue) => (
                          <li
                            key={issue.id}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 sm:p-5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-bold uppercase ${
                                    issue.severity === 'Critical'
                                      ? 'border-[var(--status-fail)] bg-[var(--status-fail)]/15 text-[var(--status-fail)]'
                                      : issue.severity === 'Serious'
                                      ? 'border-[var(--status-fail)] text-[var(--status-fail)]'
                                      : issue.severity === 'Moderate'
                                      ? 'border-[var(--status-warn)] text-[var(--status-warn)]'
                                      : 'border-[var(--border-strong)] text-[var(--text-secondary)]'
                                  }`}
                                >
                                  {issue.severity}
                                </span>
                                <span className="font-mono text-xs font-semibold text-[var(--accent-light)]">
                                  {issue.wcag}
                                </span>
                              </div>
                              <span className="text-xs font-semibold text-[var(--text-muted)]">
                                Method: {issue.methodFound}
                              </span>
                            </div>

                            <h6 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
                              {issue.title}
                            </h6>
                            <p className="mt-1 text-base text-[var(--text-secondary)]">
                              {issue.impact}
                            </p>
                            <p className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]">
                              <strong className="text-[var(--accent-light)]">
                                Recommended fix:{' '}
                              </strong>
                              {issue.fixHint}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
