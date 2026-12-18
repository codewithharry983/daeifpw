import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAccessibility } from '../context/AccessibilityContext';

export type DashboardLaunchTab = 'dashboard' | 'report' | 'improve';

interface ProjectTileSpec {
  id: string;
  number: string;
  title: string;
  description: string;
  targetTab: DashboardLaunchTab;
  targetLabel: string;
  detailText: string;
  accentFrom: string;
  accentTo: string;
  baseTilt: { rx: number; ry: number; rz: number };
  floatSpeed: number;
  floatAmp: number;
  depth: number;
  slotClass: string;
  icon: (accent: string) => JSX.Element;
}

const PROJECT_TILES: ProjectTileSpec[] = [
  {
    id: 'tile-scanning',
    number: '01',
    title: 'Website Scanning',
    description: 'Scan publicly accessible websites for accessibility problems.',
    targetTab: 'dashboard',
    targetLabel: 'Open URL Scanner in Dashboard',
    detailText:
      'Validates public HTTP/HTTPS URLs with SSRF safeguards, launches an isolated headless Chrome engine, and parses live computed DOM and CSS styles.',
    accentFrom: '#2563EB',
    accentTo: '#38BDF8',
    baseTilt: { rx: -4, ry: 11, rz: -1.5 },
    floatSpeed: 3.4,
    floatAmp: 10,
    depth: 1.25,
    slotClass: 'lg:col-start-1 lg:row-start-1 lg:translate-y-2',
    icon: (accent) => (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <circle cx="11" cy="11" r="7" stroke={accent} strokeWidth="1.8" />
        <ellipse cx="11" cy="11" rx="3.2" ry="7" stroke={accent} strokeWidth="1.4" opacity="0.85" />
        <path d="M4.5 11h13" stroke={accent} strokeWidth="1.4" opacity="0.85" />
        <path d="M16.5 16.5 21 21" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'tile-detection',
    number: '02',
    title: 'Issue Detection',
    description: 'Identify accessibility barriers in website elements.',
    targetTab: 'report',
    targetLabel: 'Inspect Detected Element Barriers',
    detailText:
      'Injects axe-core alongside custom focus-visibility and semantic HTML rules to capture failing selectors, HTML snippets, and missing contrast thresholds.',
    accentFrom: '#38BDF8',
    accentTo: '#2563EB',
    baseTilt: { rx: 2, ry: 13, rz: 1.2 },
    floatSpeed: 4.1,
    floatAmp: 12,
    depth: 1.55,
    slotClass: 'lg:col-start-1 lg:row-start-2 lg:-translate-x-4',
    icon: (accent) => (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path
          d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"
          stroke={accent}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M12 8.5v4.2M12 15.5h.01"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'tile-classification',
    number: '03',
    title: 'Issue Classification',
    description: 'Categorize issues by severity and accessibility category.',
    targetTab: 'report',
    targetLabel: 'Filter by Category & Severity',
    detailText:
      'Maps every finding across Critical, Serious, Moderate, and Minor impact tiers and groups defects into Visual, Keyboard, Screen Reader, and Structural dimensions.',
    accentFrom: '#2563EB',
    accentTo: '#60A5FA',
    baseTilt: { rx: 5, ry: 9, rz: -1.8 },
    floatSpeed: 3.7,
    floatAmp: 9,
    depth: 1.15,
    slotClass: 'lg:col-start-1 lg:row-start-3 lg:translate-x-2',
    icon: (accent) => (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="m4 12 8 4.5 8-4.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m4 16.5 8 4.5 8-4.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
      </svg>
    ),
  },
  {
    id: 'tile-evaluation',
    number: '04',
    title: 'Accessibility Evaluation',
    description: 'Evaluate website accessibility against WCAG guidelines.',
    targetTab: 'dashboard',
    targetLabel: 'View WCAG Evaluation Metrics',
    detailText:
      'Calculates honest severity-weighted automated scores against WCAG 2.2 Level AA criteria and visualizes passed checks alongside failed rules with Recharts.',
    accentFrom: '#38BDF8',
    accentTo: '#0EA5E9',
    baseTilt: { rx: -4, ry: -11, rz: 1.6 },
    floatSpeed: 3.9,
    floatAmp: 11,
    depth: 1.35,
    slotClass: 'lg:col-start-3 lg:row-start-1 lg:translate-y-2',
    icon: (accent) => (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M5 16a8 8 0 1 1 14 0" stroke={accent} strokeWidth="1.9" strokeLinecap="round" />
        <path d="m12 13 3.8-3.8" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="12" cy="14" r="1.8" fill="#FFFFFF" />
        <path d="M7 19h10" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
      </svg>
    ),
  },
  {
    id: 'tile-improvements',
    number: '05',
    title: 'AI-Powered Improvements',
    description: 'Generate intelligent recommendations and code-level corrections.',
    targetTab: 'improve',
    targetLabel: 'Open AI Improvement Workbench',
    detailText:
      'Produces contextual before-and-after HTML/CSS code patches—accessible contrast pairs, form labels, focus styles, ARIA attributes, and remediated page copies.',
    accentFrom: '#2563EB',
    accentTo: '#38BDF8',
    baseTilt: { rx: 2, ry: -13, rz: -1.4 },
    floatSpeed: 4.5,
    floatAmp: 13,
    depth: 1.65,
    slotClass: 'lg:col-start-3 lg:row-start-2 lg:translate-x-4',
    icon: (accent) => (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="m8 8-4 4 4 4M16 8l4 4-4 4" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13 5.5 13.7 7.3 15.5 8 13.7 8.7 13 10.5 12.3 8.7 10.5 8 12.3 7.3 13 5.5Z" fill={accent} />
      </svg>
    ),
  },
  {
    id: 'tile-reports',
    number: '06',
    title: 'Detailed Reports',
    description: 'Generate detailed accessibility reports and improvement suggestions.',
    targetTab: 'report',
    targetLabel: 'Open Reports & PDF Export',
    detailText:
      'Compiles full-audit reports with WCAG criteria, charts, severity distribution, Markdown improvement guides, CSV exports, and client-ready PDF downloads.',
    accentFrom: '#38BDF8',
    accentTo: '#2563EB',
    baseTilt: { rx: 5, ry: -9, rz: 1.8 },
    floatSpeed: 3.6,
    floatAmp: 10,
    depth: 1.2,
    slotClass: 'lg:col-start-3 lg:row-start-3 lg:-translate-x-2',
    icon: (accent) => (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M6 3h8l4 4v14H6V3Z" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 15v-3M12 15V9M15 15v-4" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    ),
  },
];

interface AccessibilityHeroProps {
  onEnterDashboard: (tab?: DashboardLaunchTab) => void;
  onBackToTinHero?: () => void;
  onBackToCampus: () => void;
  onReplaySpectacles: () => void;
}

export function AccessibilityHero({
  onEnterDashboard,
  onBackToTinHero,
  onBackToCampus,
  onReplaySpectacles,
}: AccessibilityHeroProps) {
  const { isMotionDisabled } = useAccessibility();
  const rootRef = useRef<HTMLElement>(null);
  const centerCopyRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [selectedTile, setSelectedTile] = useState<ProjectTileSpec | null>(null);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tiles = tileRefs.current.filter(Boolean) as HTMLButtonElement[];

      if (isMotionDisabled) {
        gsap.set([centerCopyRef.current, ...tiles], { opacity: 1, y: 0, scale: 1 });
        return;
      }

      // Staggered product-grade entrance
      gsap.fromTo(
        centerCopyRef.current,
        { opacity: 0, y: 24, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: 'power3.out' }
      );

      gsap.fromTo(
        tiles,
        { opacity: 0, y: 30, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          delay: 0.12,
        }
      );

      // Independent ambient floating depth oscillation per tile
      tiles.forEach((tile, idx) => {
        const spec = PROJECT_TILES[idx];
        gsap.to(tile, {
          y: `+=${idx % 2 === 0 ? -spec.floatAmp : spec.floatAmp}`,
          rotationZ: spec.baseTilt.rz + (idx % 2 === 0 ? 1.2 : -1.2),
          duration: spec.floatSpeed,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: 0.9 + idx * 0.15,
        });
      });
    }, root);

    return () => ctx.revert();
  }, [isMotionDisabled]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isMotionDisabled || exiting) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    tileRefs.current.forEach((tile, idx) => {
      if (!tile) return;
      const spec = PROJECT_TILES[idx];
      gsap.to(tile, {
        x: nx * 18 * spec.depth,
        rotationY: spec.baseTilt.ry + nx * 8,
        rotationX: spec.baseTilt.rx - ny * 7,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });

    if (centerCopyRef.current) {
      gsap.to(centerCopyRef.current, {
        x: nx * -8,
        y: ny * -6,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const handlePointerLeave = () => {
    if (isMotionDisabled) return;
    tileRefs.current.forEach((tile, idx) => {
      if (!tile) return;
      const spec = PROJECT_TILES[idx];
      gsap.to(tile, {
        x: 0,
        rotationY: spec.baseTilt.ry,
        rotationX: spec.baseTilt.rx,
        duration: 0.7,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
    if (centerCopyRef.current) {
      gsap.to(centerCopyRef.current, { x: 0, y: 0, duration: 0.7, ease: 'power2.out' });
    }
  };

  const launchDashboardCinematic = (tab: DashboardLaunchTab = 'dashboard') => {
    if (exiting) return;
    setExiting(true);
    if (isMotionDisabled || !rootRef.current) {
      onEnterDashboard(tab);
      return;
    }
    gsap.to(rootRef.current, {
      opacity: 0,
      scale: 0.985,
      duration: 0.35,
      ease: 'power2.inOut',
      onComplete: () => onEnterDashboard(tab),
    });
  };

  return (
    <main
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Digital Accessibility Evaluation and Improvement Product Hero"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip bg-[var(--bg-primary)] text-[var(--text-primary)]"
    >
      {/* Subtle architectural background atmosphere: Deep Navy + Soft Electric Blue & Cyan Glow */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 44%, rgba(37, 99, 235, 0.14) 0%, rgba(56, 189, 248, 0.06) 36%, transparent 72%), radial-gradient(var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 28px 28px',
        }}
        aria-hidden="true"
      />

      {/* Minimal Floating Product Header */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 items-center justify-center rounded-xl border border-[var(--accent-light)]/50 bg-[var(--accent-light)]/15 px-2.5 font-display text-xs font-bold tracking-wider text-[var(--accent-light)]"
            aria-hidden="true"
          >
            A11Y
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            WCAG 2.2 AA Suite
          </span>
        </div>

        <nav aria-label="Hero actions" className="flex flex-wrap items-center gap-2">
          {onBackToTinHero && (
            <button
              type="button"
              id="hero-back-tin-btn"
              onClick={onBackToTinHero}
              className="touch-target rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-[var(--accent-light)]"
            >
              Pocket Tin View
            </button>
          )}
          <button
            type="button"
            onClick={onBackToCampus}
            className="touch-target rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-[var(--accent-light)]"
          >
            Campus View
          </button>
          <button
            type="button"
            onClick={onReplaySpectacles}
            className="touch-target rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-[var(--accent-light)]"
          >
            Spectacles Intro
          </button>
          <button
            type="button"
            id="hero-nav-dashboard-btn"
            onClick={() => launchDashboardCinematic('dashboard')}
            className="touch-target rounded-full bg-[#1d4ed8] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_rgba(29,78,216,0.35)] transition hover:bg-[#1e40af]"
          >
            Dashboard →
          </button>
        </nav>
      </header>

      {/* Single-Screen Perspective Grid: 6 Floating 3D Project Tiles framing the Core Hero */}
      <section className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-1 items-center px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-4">
        <div
          className="grid w-full grid-cols-1 items-center gap-4 md:grid-cols-2 lg:grid-cols-[minmax(240px,285px)_1fr_minmax(240px,285px)] lg:grid-rows-3 lg:gap-x-6 lg:gap-y-3.5"
          style={{ perspective: '1300px' }}
        >
          {/* CENTER HERO TYPOGRAPHY & MAIN CTA */}
          <div
            ref={centerCopyRef}
            className="order-first flex flex-col items-center justify-center px-2 py-4 text-center md:col-span-2 lg:order-none lg:col-span-1 lg:col-start-2 lg:row-span-3 lg:row-start-1"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <p className="inline-flex max-w-xl items-center gap-2 rounded-full border border-[var(--accent-light)]/40 bg-[var(--bg-surface)]/90 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-light)] shadow-sm backdrop-blur-md sm:text-xs">
              DIGITAL ACCESSIBILITY EVALUATION AND IMPROVEMENT FOR PUBLIC WEBSITES
            </p>

            <h1
              ref={headingRef}
              tabIndex={-1}
              className="mt-6 font-display text-4xl font-bold uppercase leading-[0.98] tracking-tight text-[var(--text-primary)] focus:outline-none sm:text-6xl xl:text-[4.25rem]"
              style={{
                transform: isMotionDisabled ? 'none' : 'perspective(900px) rotateX(4deg)',
              }}
            >
              MAKE THE WEB ACCESSIBLE.
            </h1>

            <p className="mt-5 max-w-lg text-base font-medium leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Evaluate. Detect. Improve. Make every website accessible.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                id="open-evaluation-dashboard-btn"
                onClick={() => launchDashboardCinematic('dashboard')}
                className="group touch-target inline-flex min-h-[54px] items-center justify-center gap-3 rounded-full border border-[#38BDF8]/70 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-7 py-3.5 text-sm font-bold uppercase tracking-[0.16em] text-white shadow-[0_14px_36px_rgba(37,99,235,0.48)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_18px_42px_rgba(56,189,248,0.48)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#38BDF8] focus-visible:outline-offset-4 sm:px-9"
              >
                <span>Launch Accessibility Scanner</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:translate-x-1.5"
                >
                  →
                </span>
              </button>
            </div>

            <p className="mt-4 text-xs text-[var(--text-muted)]">
              Select any floating 3D stage tile to inspect its workflow or jump directly into the live scanner
            </p>
          </div>

          {/* SIX BESPOKE FLOATING 3D PRODUCT TILES */}
          {PROJECT_TILES.map((tile, idx) => {
            const isSelected = selectedTile?.id === tile.id;
            return (
              <button
                key={tile.id}
                ref={(el) => {
                  tileRefs.current[idx] = el;
                }}
                type="button"
                id={tile.id}
                onClick={() => setSelectedTile(isSelected ? null : tile)}
                aria-pressed={isSelected}
                className={`group touch-target relative flex w-full flex-col justify-between overflow-hidden rounded-[22px] border p-4 text-left backdrop-blur-xl transition-all duration-300 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-4 ${
                  tile.slotClass
                } ${
                  isSelected
                    ? 'border-[var(--accent-light)] bg-[var(--bg-elevated)] ring-2 ring-[var(--accent-light)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)]/92 hover:-translate-y-1 hover:border-[var(--accent-light)]'
                }`}
                style={{
                  transform: isMotionDisabled
                    ? 'none'
                    : `perspective(1000px) rotateX(${tile.baseTilt.rx}deg) rotateY(${tile.baseTilt.ry}deg) rotateZ(${tile.baseTilt.rz}deg)`,
                  transformStyle: 'preserve-3d',
                  boxShadow: isSelected
                    ? '0 22px 48px rgba(29, 78, 216, 0.22)'
                    : '0 16px 36px rgba(15, 23, 42, 0.14)',
                }}
              >
                {/* Top specular glass glint */}
                <span
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  aria-hidden="true"
                />

                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-200 shadow-sm"
                    style={{
                      background: 'linear-gradient(135deg, #1d4ed8, #0284c7)',
                    }}
                  >
                    {tile.icon('#FFFFFF')}
                  </div>
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-display text-[11px] font-bold tracking-[0.2em] text-[var(--accent-light)]">
                    {tile.number}
                  </span>
                </div>

                <div className="mt-3">
                  <h2 className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] sm:text-base">
                    {tile.number} – {tile.title}
                  </h2>
                  <p className="mt-1 text-xs leading-snug text-[var(--text-secondary)] sm:text-[12.5px]">
                    {tile.description}
                  </p>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-light)]">
                  <span>{isSelected ? 'Viewing Details' : 'Explore Stage'}</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Tile Detail Popover (strictly transient overlay triggered by clicking a tile) */}
      {selectedTile && (
        <aside
          role="dialog"
          aria-label={`${selectedTile.title} workflow detail`}
          className="fixed inset-x-4 bottom-5 z-30 mx-auto max-w-2xl rounded-2xl border border-[var(--accent-light)] bg-[var(--bg-surface)]/95 p-5 text-[var(--text-primary)] shadow-[0_24px_60px_rgba(15,23,42,0.22)] backdrop-blur-xl sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-light)]/40 bg-[var(--accent-light)]/15">
                {selectedTile.icon('var(--accent-light)')}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent-light)]">
                  Project Stage {selectedTile.number}
                </p>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {selectedTile.title}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTile(null)}
              aria-label="Close stage details"
              className="touch-target rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent-light)]"
            >
              Close
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {selectedTile.detailText}
          </p>

          <div className="mt-4 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={() => launchDashboardCinematic(selectedTile.targetTab)}
              className="touch-target rounded-full bg-[#1d4ed8] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#1e40af]"
            >
              {selectedTile.targetLabel} →
            </button>
          </div>
        </aside>
      )}
    </main>
  );
}
