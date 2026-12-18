import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAccessibility } from '../context/AccessibilityContext';
import { LiquidFillBackdrop } from './LiquidFillBackdrop';

gsap.registerPlugin(ScrollTrigger);

interface ImpactMetric {
  id: string;
  target: number;
  decimals?: number;
  suffix: string;
  label: string;
  detail: string;
}

const IMPACT_METRICS: ImpactMetric[] = [
  {
    id: 'portals',
    target: 60,
    suffix: '',
    label: 'Public Websites Audited',
    detail: 'City permits, transit, housing, and school portals evaluated end to end.',
  },
  {
    id: 'barriers',
    target: 420,
    suffix: '+',
    label: 'Barriers Removed',
    detail: 'Contrast, focus, form label, and PDF issues fixed with agency web teams.',
  },
  {
    id: 'citizens',
    target: 1.8,
    decimals: 1,
    suffix: 'M',
    label: 'Citizens Reached',
    detail: 'Residents served each year by cleaner, faster, accessible public pages.',
  },
  {
    id: 'completion',
    target: 94,
    suffix: '%',
    label: 'Task Success Rate',
    detail: 'Average completion rate across assistive-technology user tests after fixes.',
  },
];

interface RoadmapPhase {
  horizon: string;
  title: string;
  timeframe: string;
  summary: string;
  actions: string[];
}

const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    horizon: '01 · QUICK WINS',
    title: 'Fix high-impact basics first',
    timeframe: 'Weeks 1–2',
    summary: 'Immediate updates that help thousands of readers right away with low code effort.',
    actions: [
      'Raise text and button color contrast to at least 4.5:1.',
      'Restore clear 3px keyboard focus outlines across links and buttons.',
      'Connect visible <label> tags to every form field and search box.',
      'Add concise alt text to informational images and maps.',
    ],
  },
  {
    horizon: '02 · MEDIUM-TERM',
    title: 'Repair interactive flows and media',
    timeframe: 'Months 1–3',
    summary: 'Make core applications, schedules, and public videos work smoothly without a mouse.',
    actions: [
      'Fix keyboard traps in date pickers, modals, and dropdown menus.',
      'Convert top 20 high-traffic PDFs into mobile-friendly HTML pages.',
      'Add accurate captions and transcripts to public briefings.',
      'Test key forms at 200% zoom and 320px width with no horizontal scroll.',
    ],
  },
  {
    horizon: '03 · LONG-TERM',
    title: 'Build accessibility into every release',
    timeframe: 'Ongoing Culture',
    summary: 'Prevent barriers before new services launch by embedding standards into daily work.',
    actions: [
      'Maintain a shared accessible component library and design tokens.',
      'Run automated axe checks inside continuous integration pipelines.',
      'Pay disabled residents to test new portals before launch.',
      'Publish an annual public accessibility statement with direct feedback links.',
    ],
  },
];

function AnimatedCounter({
  metric,
  active,
  instant,
}: {
  metric: ImpactMetric;
  active: boolean;
  instant: boolean;
}) {
  const [value, setValue] = useState(instant ? metric.target : 0);

  useEffect(() => {
    if (instant) {
      setValue(metric.target);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const duration = 1100;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(metric.target * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, instant, metric.target]);

  const formatted =
    metric.decimals && metric.decimals > 0
      ? value.toFixed(metric.decimals)
      : Math.round(value).toString();

  return (
    <span>
      {formatted}
      {metric.suffix}
    </span>
  );
}

export function ChapterImpact() {
  const { isMotionDisabled } = useAccessibility();
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const countersRef = useRef<HTMLDivElement>(null);
  const [countersVisible, setCountersVisible] = useState(false);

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

  useEffect(() => {
    const target = countersRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCountersVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="impact"
      ref={sectionRef}
      aria-labelledby="impact-heading"
      className="relative overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Ambient crossfade/zoom backdrop */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 50% at 22% 75%, var(--accent-glow) 0%, transparent 65%)',
        }}
      />

      <LiquidFillBackdrop containerRef={sectionRef} staticLevelPercent={42} />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm font-bold tracking-widest text-[var(--accent-light)]">
              CHAPTER 04 — IMPACT
            </span>
            <span
              className="h-px flex-1 max-w-[80px] bg-[var(--border-strong)]"
              aria-hidden="true"
            />
          </div>

          <h2
            id="impact-heading"
            className="mt-4 font-display text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
          >
            Measured progress—and a clear roadmap for every public web team.
          </h2>

          <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
            When agencies fix foundational barriers, support calls drop and more residents finish
            applications on their own. Here is what our partner audits achieved and how any team can
            start.
          </p>
        </div>

        {/* Frame 5 Style Open Architectural Impact Counters */}
        <div
          ref={countersRef}
          className="mt-12 grid divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
        >
          {IMPACT_METRICS.map((metric, idx) => (
            <article key={metric.id} className="p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[var(--accent-light)]">
                  0{idx + 1}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                  Impact
                </span>
              </div>
              <p className="mt-3 font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
                <AnimatedCounter
                  metric={metric}
                  active={countersVisible}
                  instant={isMotionDisabled}
                />
              </p>
              <h3 className="mt-3 font-display text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                {metric.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {metric.detail}
              </p>
            </article>
          ))}
        </div>

        {/* Web Team Recommendations Roadmap */}
        <div className="mt-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-light)]">
                Action Plan
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                Three-stage roadmap for public web teams
              </h3>
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              Aligned with WCAG 2.2 Level AA priorities
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {ROADMAP_PHASES.map((phase) => (
              <article
                key={phase.horizon}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                    <span className="font-mono text-xs font-bold tracking-wider text-[var(--accent-light)]">
                      {phase.horizon}
                    </span>
                    <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {phase.timeframe}
                    </span>
                  </div>

                  <h4 className="mt-4 font-display text-xl font-bold text-[var(--text-primary)]">
                    {phase.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {phase.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-primary)]">
                    {phase.actions.map((action) => (
                      <li key={action} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--accent-light)]"
                        />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
