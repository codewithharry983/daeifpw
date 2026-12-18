import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  COMMON_BARRIERS,
  PRINCIPLE_FINDINGS,
  STUDY_SCOPE,
} from '../data/findingsData';

gsap.registerPlugin(ScrollTrigger);

export function ChapterFindings() {
  const { isMotionDisabled } = useAccessibility();
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);

  const [selectedBarrierId, setSelectedBarrierId] = useState<string>(COMMON_BARRIERS[0].id);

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
        { scale: 1.07, opacity: 0.45 },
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

  const featuredIndex = Math.max(
    0,
    COMMON_BARRIERS.findIndex((b) => b.id === selectedBarrierId)
  );
  const featured = COMMON_BARRIERS[featuredIndex] ?? COMMON_BARRIERS[0];

  return (
    <section
      id="findings"
      ref={sectionRef}
      aria-labelledby="findings-heading"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 15% 20%, var(--accent-glow) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Top Architectural Header Bar (like Frame 6: 02 — STILL GARDENS) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
            02 — Findings
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
            {STUDY_SCOPE.portalsAudited} Portals · {STUDY_SCOPE.pagesEvaluated.toLocaleString()} Pages
          </span>
        </div>

        <div className="mt-8 max-w-3xl">
          <h2
            id="findings-heading"
            className="font-display text-3xl font-bold uppercase leading-[1.08] text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
          >
            Seven everyday barriers locking people out of public services.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
            Across {STUDY_SCOPE.portalsAudited} municipal and public-service websites (
            {STUDY_SCOPE.studyPeriod}), the same preventable issues kept citizens from finishing
            essential tasks. Select any barrier in the architectural grid below to inspect it.
          </p>
        </div>

        {/* FRAME 6 & 7 ASYMMETRIC BENTO SHOWCASE (7-col featured + 5-col stacked right panels) */}
        <div className="mt-10 grid overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] lg:grid-cols-12">
          {/* Left 7-col Large Featured Spotlight Stage */}
          <div className="relative flex flex-col justify-between border-b border-[var(--border-subtle)] p-6 sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent-light)]">
                Featured Barrier · {featured.wcagNumber}
              </span>
              <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                0{featuredIndex + 1} / 0{COMMON_BARRIERS.length}
              </span>
            </div>

            <div className="my-8 space-y-4">
              <div className="inline-flex items-baseline gap-3">
                <span className="font-display text-5xl font-bold text-[var(--accent-light)] sm:text-6xl">
                  {featured.affectedPercent}%
                </span>
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  of audited portals affected ({featured.affectedCount}/{STUDY_SCOPE.portalsAudited})
                </span>
              </div>

              <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-3xl">
                {featured.title}
              </h3>

              <p className="text-base leading-relaxed text-[var(--text-primary)]">
                {featured.explanation}
              </p>

              <p className="text-sm text-[var(--text-secondary)]">
                <strong className="text-[var(--accent-light)]">Where it appears: </strong>
                {featured.civicExample}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 text-sm">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                {featured.wcagNumber}: {featured.wcagTitle}
              </span>
              <p className="mt-1 text-[var(--text-primary)]">{featured.aaStandard}</p>
            </div>
          </div>

          {/* Right 5-col Stacked Dual Bento Panels */}
          <div className="flex flex-col divide-y divide-[var(--border-subtle)] lg:col-span-5">
            {/* Top-Right Panel */}
            <div className="flex flex-1 flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                  Highest Prevalence
                </span>
                <span className="font-mono text-xs text-[var(--accent-light)]">01 / 02</span>
              </div>
              <div className="mt-4">
                <h3 className="font-display text-xl font-bold uppercase text-[var(--text-primary)]">
                  Low Contrast · 78%
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Nearly 4 out of 5 public portals had helper hints, dates, or buttons falling below
                  the 4.5:1 minimum ratio.
                </p>
              </div>
            </div>

            {/* Bottom-Right Panel */}
            <div className="flex flex-1 flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                  Highest Severity Blocker
                </span>
                <span className="font-mono text-xs text-[var(--accent-light)]">02 / 02</span>
              </div>
              <div className="mt-4">
                <h3 className="font-display text-xl font-bold uppercase text-[var(--text-primary)]">
                  Keyboard Traps &amp; Labels
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Unlabeled form inputs (68%) and modal keyboard traps (37%) completely halt task
                  completion for assistive-technology users.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FRAME 8 STYLE ARCHITECTURAL 1PX HAIRLINE GRID FOR ALL 7 BARRIERS */}
        <div
          role="region"
          aria-label="Seven common barriers interactive index"
          className="mt-8 grid overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 sm:grid-cols-2 lg:grid-cols-4"
        >
          {COMMON_BARRIERS.map((barrier) => {
            const isSelected = barrier.id === featured.id;
            return (
              <button
                key={barrier.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedBarrierId(barrier.id)}
                className={`touch-target flex flex-col justify-between border-b border-r border-[var(--border-subtle)] p-5 text-left transition-colors ${
                  isSelected
                    ? 'bg-[var(--bg-elevated)]'
                    : 'bg-transparent hover:bg-[var(--bg-elevated)]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--accent-light)]">
                      {barrier.number}
                    </span>
                    <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                      {barrier.affectedPercent}%
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)]">
                    {barrier.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {barrier.shortSummary}
                  </p>
                </div>
                <span className="mt-4 inline-block font-mono text-xs font-bold text-[var(--accent-light)]">
                  {barrier.wcagNumber} {isSelected ? '· Active' : '→ Inspect'}
                </span>
              </button>
            );
          })}

          {/* 8th Summary Cell completing the 4x2 grid cleanly */}
          <div className="flex flex-col justify-between border-b border-r border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 p-5">
            <div>
              <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                08 · OVERVIEW
              </span>
              <h3 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)]">
                Full Audit Tables
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Compare charts and exact portal counts directly below, or jump to the sortable
                audit dashboard.
              </p>
            </div>
            <a
              href="#audit-dashboard"
              className="touch-target mt-4 inline-flex items-center font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]"
            >
              Open Audit Dashboard ↗
            </a>
          </div>
        </div>

        {/* Charts + Accessible Data Tables */}
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Chart 1: Barrier Frequency */}
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
            <div className="border-b border-[var(--border-subtle)] pb-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                Chart 01 · Barrier Prevalence
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                Most common issues across {STUDY_SCOPE.portalsAudited} public websites
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Percentage of audited portals where each barrier appeared on key citizen pages.
              </p>
            </div>

            <div
              className="mt-6 space-y-3"
              role="region"
              aria-label="Bar chart of barrier frequency across 60 public websites"
            >
              {COMMON_BARRIERS.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">{item.title}</span>
                    <span className="font-mono font-bold text-[var(--accent-light)]">
                      {item.affectedPercent}% ({item.affectedCount}/{STUDY_SCOPE.portalsAudited})
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-3.5 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--accent-light)]"
                      style={{ width: `${item.affectedPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="mb-2 text-left font-semibold text-[var(--text-secondary)]">
                  Table 1: Audited public portals affected by each barrier (out of{' '}
                  {STUDY_SCOPE.portalsAudited} sites)
                </caption>
                <thead>
                  <tr className="border-b border-[var(--border-strong)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    <th scope="col" className="py-2.5 pr-4">
                      Barrier
                    </th>
                    <th scope="col" className="py-2.5 pr-4">
                      WCAG Criterion
                    </th>
                    <th scope="col" className="py-2.5 pr-4">
                      Sites Affected
                    </th>
                    <th scope="col" className="py-2.5">
                      Share
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMMON_BARRIERS.map((row) => (
                    <tr key={row.id} className="border-b border-[var(--border-subtle)]">
                      <th scope="row" className="py-2.5 pr-4 font-semibold text-[var(--text-primary)]">
                        {row.title}
                      </th>
                      <td className="py-2.5 pr-4 font-mono text-xs text-[var(--accent-light)]">
                        {row.wcagNumber}
                      </td>
                      <td className="py-2.5 pr-4 text-[var(--text-secondary)]">
                        {row.affectedCount} of {STUDY_SCOPE.portalsAudited}
                      </td>
                      <td className="py-2.5 font-mono font-bold text-[var(--text-primary)]">
                        {row.affectedPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart 2: WCAG 2.2 Four Principles Pass vs Needs Work */}
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
            <div className="border-b border-[var(--border-subtle)] pb-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                Chart 02 · WCAG 2.2 Principles
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                Baseline readiness by accessibility principle
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Share of tested citizen tasks passing AA requirements vs. needing fixes.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
              <span className="inline-flex items-center gap-2 text-[var(--text-primary)]">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 rounded-sm bg-[var(--accent-light)]"
                />
                Meets AA (%)
              </span>
              <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
                />
                Needs Fixes (%)
              </span>
            </div>

            <div
              className="mt-5 space-y-4"
              role="region"
              aria-label="Stacked bar chart of WCAG 2.2 baseline readiness across Perceivable, Operable, Understandable, and Robust"
            >
              {PRINCIPLE_FINDINGS.map((item) => (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="font-bold text-[var(--text-primary)]">{item.principle}</span>
                    <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                      {item.passPercent}% Meets AA · {item.needsWorkPercent}% Needs Fixes
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="flex h-6 w-full overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
                  >
                    <div
                      className="flex items-center justify-center bg-[var(--accent-light)] font-mono text-xs font-bold text-[var(--accent-ink)]"
                      style={{ width: `${item.passPercent}%` }}
                    >
                      {item.passPercent}%
                    </div>
                    <div
                      className="flex items-center justify-center font-mono text-xs font-bold text-[var(--text-primary)]"
                      style={{ width: `${item.needsWorkPercent}%` }}
                    >
                      {item.needsWorkPercent}%
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="mb-2 text-left font-semibold text-[var(--text-secondary)]">
                  Table 2: Baseline pass rates across the four WCAG 2.2 principles
                </caption>
                <thead>
                  <tr className="border-b border-[var(--border-strong)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    <th scope="col" className="py-2.5 pr-4">
                      Principle
                    </th>
                    <th scope="col" className="py-2.5 pr-4">
                      Meets AA
                    </th>
                    <th scope="col" className="py-2.5 pr-4">
                      Needs Fixes
                    </th>
                    <th scope="col" className="py-2.5">
                      Top Gap Found
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PRINCIPLE_FINDINGS.map((row) => (
                    <tr key={row.id} className="border-b border-[var(--border-subtle)]">
                      <th scope="row" className="py-2.5 pr-4 font-semibold text-[var(--text-primary)]">
                        {row.principle}
                      </th>
                      <td className="py-2.5 pr-4 font-mono font-bold text-[var(--accent-light)]">
                        {row.passPercent}%
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-[var(--text-primary)]">
                        {row.needsWorkPercent}%
                      </td>
                      <td className="py-2.5 text-[var(--text-secondary)]">{row.topGap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
