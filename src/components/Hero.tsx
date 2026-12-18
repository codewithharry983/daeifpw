import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SITE_CONFIG } from '../config/siteConfig';
import { useAccessibility } from '../context/AccessibilityContext';

interface BarrierMarker {
  id: string;
  number: string;
  label: string;
  wcag: string;
  description: string;
  positionClass: string;
}

const BARRIER_MARKERS: BarrierMarker[] = [
  {
    id: 'step-barrier',
    number: '01',
    label: 'Step without a ramp',
    wcag: 'Access Parity',
    description:
      'Just as an un-ramped step blocks entry to a civic building, mouse-only menus lock out keyboard users.',
    positionClass: 'left-[22%] bottom-[22%] sm:left-[28%] sm:bottom-[20%]',
  },
  {
    id: 'unlabeled-button',
    number: '02',
    label: 'Unlabeled icon button',
    wcag: 'WCAG 4.1.2 Name, Role, Value',
    description:
      'A transit kiosk or web button with only an icon leaves screen-reader users hearing just "button" with no purpose.',
    positionClass: 'left-[53%] bottom-[29%] sm:left-[52%] sm:bottom-[27%]',
  },
  {
    id: 'low-contrast',
    number: '03',
    label: 'Low-contrast notice text',
    wcag: 'WCAG 1.4.3 Contrast (Minimum)',
    description:
      'Pale text on a dim background falls below 4.5:1 contrast, making public notices hard to read in bright or low light.',
    positionClass: 'right-[18%] bottom-[37%] sm:right-[23%] sm:bottom-[35%]',
  },
];

export function Hero() {
  const { isMotionDisabled, activateSimpleMode } = useAccessibility();
  const [activeBarrierId, setActiveBarrierId] = useState<string>('step-barrier');

  const heroRef = useRef<HTMLElement>(null);
  const headlineLine1Ref = useRef<HTMLSpanElement>(null);
  const headlineLine2Ref = useRef<HTMLSpanElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const layerSkyRef = useRef<HTMLDivElement>(null);
  const layerSkylineRef = useRef<HTMLDivElement>(null);
  const layerTownhallRef = useRef<HTMLDivElement>(null);
  const layerWordmarkRef = useRef<HTMLDivElement>(null);
  const layerInfraRef = useRef<HTMLDivElement>(null);
  const layerPeopleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const line1 = headlineLine1Ref.current;
    const line2 = headlineLine2Ref.current;
    const sub = sublineRef.current;
    const cta = ctaRef.current;
    if (!line1 || !line2 || !sub || !cta) return;

    if (isMotionDisabled) {
      gsap.set([line1, line2, sub, cta], { clearProps: 'all', opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        [line1, line2],
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.12 }
      )
        .fromTo(sub, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, '-=0.4')
        .fromTo(cta, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, '-=0.35');
    }, heroRef);

    return () => ctx.revert();
  }, [isMotionDisabled]);

  useEffect(() => {
    const layers = [
      { el: layerSkyRef.current, depth: 4 },
      { el: layerSkylineRef.current, depth: 10 },
      { el: layerTownhallRef.current, depth: 16 },
      { el: layerWordmarkRef.current, depth: 22 },
      { el: layerInfraRef.current, depth: 28 },
      { el: layerPeopleRef.current, depth: 36 },
    ];

    if (isMotionDisabled) {
      layers.forEach(({ el }) => {
        if (el) el.style.transform = 'translate3d(0px, 0px, 0px)';
      });
      return;
    }

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const applyTransform = () => {
      layers.forEach(({ el, depth }) => {
        if (el) {
          const x = (targetX * depth).toFixed(2);
          const y = (targetY * depth * 0.55).toFixed(2);
          el.style.transform = `translate3d(${x}px, ${y}px, 0px)`;
        }
      });
      rafId = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const hero = heroRef.current;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      targetX = (e.clientX - rect.left) / rect.width - 0.5;
      targetY = (e.clientY - rect.top) / rect.height - 0.5;
      if (!rafId) rafId = window.requestAnimationFrame(applyTransform);
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(applyTransform);
    };

    const el = heroRef.current;
    el?.addEventListener('pointermove', handlePointerMove, { passive: true });
    el?.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el?.removeEventListener('pointermove', handlePointerMove);
      el?.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isMotionDisabled]);

  const activeBarrier =
    BARRIER_MARKERS.find((b) => b.id === activeBarrierId) ?? BARRIER_MARKERS[0];
  const transitionClass = isMotionDisabled ? '' : 'transition-transform duration-200 ease-out';

  return (
    <section
      id="hero"
      ref={heroRef}
      aria-labelledby="hero-heading"
      className="relative flex min-h-[calc(100svh-4.25rem)] flex-col justify-between overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <p className="sr-only">
        Illustration of a town hall and accessible transit stop under a warm moonlit sky. Giant
        white {SITE_CONFIG.brandName} letters sit behind foreground citizens including a wheelchair user, a person
        using a white cane, and a citizen using a screen reader on a smartphone.
      </p>

      {/* =====================================================================
          6-LAYER PARALLAX SCENE (KAGE-inspired depth & occlusion)
         ===================================================================== */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* LAYER 1: Night Sky + Warm Moon Glow
            TODO: Replace with /public/assets/hero-layer-1-sky.webp */}
        <div
          ref={layerSkyRef}
          className={`absolute -inset-6 ${transitionClass}`}
          style={{
            background:
              'radial-gradient(circle at 74% 22%, var(--moon-glow) 0%, var(--accent-glow) 22%, transparent 52%), linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 56%, var(--sky-horizon) 100%)',
          }}
        >
          <svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
            {/* Warm Atmospheric Moon */}
            <circle cx="1065" cy="175" r="76" fill="var(--accent-light)" opacity="0.22" />
            <circle cx="1065" cy="175" r="58" fill="#E05A47" opacity="0.32" />
            {/* Subtle Stars */}
            <circle cx="190" cy="110" r="1.5" fill="var(--text-secondary)" opacity="0.6" />
            <circle cx="380" cy="80" r="2" fill="var(--accent-light)" opacity="0.7" />
            <circle cx="610" cy="135" r="1.2" fill="var(--text-secondary)" opacity="0.5" />
            <circle cx="840" cy="95" r="1.5" fill="var(--text-secondary)" opacity="0.6" />
            <circle cx="1280" cy="115" r="1.6" fill="var(--accent-light)" opacity="0.6" />
          </svg>
        </div>

        {/* LAYER 2: Distant Skyline
            TODO: Replace with /public/assets/hero-layer-2-skyline.svg */}
        <div
          ref={layerSkylineRef}
          className={`absolute inset-x-0 bottom-0 h-[62%] ${transitionClass}`}
        >
          <svg viewBox="0 0 1440 500" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
            <path
              d="M0 500V310H90V250H170V340H240V210H330V320H410V270H490V350H600V235H690V305H790V190H885V295H975V240H1075V330H1165V220H1265V290H1360V255H1440V500H0Z"
              fill="var(--skyline-fill)"
            />
          </svg>
        </div>

        {/* LAYER 3: Town Hall Civic Building (illuminated windows)
            TODO: Replace with /public/assets/hero-layer-4-townhall.svg */}
        <div
          ref={layerTownhallRef}
          className={`absolute inset-x-0 bottom-0 h-[64%] ${transitionClass}`}
        >
          <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
            <rect
              x="510"
              y="195"
              width="460"
              height="220"
              fill="var(--townhall-fill)"
              stroke="var(--townhall-stroke)"
              strokeWidth="1.5"
            />
            <polygon
              points="490,195 740,124 990,195"
              fill="var(--townhall-fill)"
              stroke="var(--townhall-stroke)"
              strokeWidth="1.5"
            />
            {/* Warm glowing civic windows */}
            <rect x="555" y="230" width="26" height="36" fill="var(--accent-light)" opacity="0.65" />
            <rect x="615" y="230" width="26" height="36" fill="var(--accent-light)" opacity="0.55" />
            <rect x="838" y="230" width="26" height="36" fill="var(--accent-light)" opacity="0.65" />
            <rect x="898" y="230" width="26" height="36" fill="var(--accent-light)" opacity="0.55" />
            {/* Central Civic Gate */}
            <rect x="708" y="275" width="64" height="115" rx="32" fill="var(--accent-light)" opacity="0.85" />
          </svg>
        </div>

        {/* LAYER 4: Giant Crisp White Wordmark in Middle Depth (occluded by foreground hills & citizens)
            TODO: Replace with /public/assets/hero-layer-3-wordmark.svg */}
        <div
          ref={layerWordmarkRef}
          className={`absolute inset-x-0 bottom-[13%] flex items-center justify-center px-2 sm:bottom-[10%] ${transitionClass}`}
        >
          <span
            className="select-none font-display text-[24vw] font-bold uppercase leading-[0.8] tracking-[0.06em] sm:text-[21vw] lg:text-[18vw]"
            style={{
              color: 'var(--wordmark-color)',
              textShadow: '0 12px 48px rgba(0,0,0,0.45)',
            }}
          >
            {SITE_CONFIG.brandName}
          </span>
        </div>

        {/* LAYER 5: Rolling Foreground Mound, Bus Stop, Ramp, Tactile Paving
            TODO: Replace with /public/assets/hero-layer-5-infrastructure.svg */}
        <div
          ref={layerInfraRef}
          className={`absolute inset-x-0 bottom-0 h-[38%] ${transitionClass}`}
        >
          <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
            {/* Soft organic foreground hills overlapping bottom of wordmark */}
            <path
              d="M0 320V215C160 175 310 170 480 225C640 278 860 225 1040 198C1210 172 1340 192 1440 220V320H0Z"
              fill="var(--street-fill)"
            />
            <line x1="0" y1="242" x2="1440" y2="242" stroke="var(--border-strong)" strokeWidth="1.5" />
            {/* Tactile paving & curb ramp */}
            <g fill="var(--accent-light)" opacity="0.65">
              <rect x="175" y="250" width="18" height="5" rx="2" />
              <rect x="205" y="250" width="18" height="5" rx="2" />
              <rect x="235" y="250" width="18" height="5" rx="2" />
              <rect x="265" y="250" width="18" height="5" rx="2" />
            </g>
            <polygon points="350,242 465,242 465,270 390,270" fill="var(--accent-light)" opacity="0.4" />
            {/* Transit Shelter & Kiosk */}
            <rect x="655" y="138" width="175" height="7" rx="3" fill="var(--townhall-stroke)" />
            <rect x="670" y="145" width="7" height="97" fill="var(--townhall-stroke)" />
            <rect x="810" y="145" width="7" height="97" fill="var(--townhall-stroke)" />
            <rect x="615" y="162" width="32" height="80" rx="4" fill="var(--bg-elevated)" stroke="var(--accent-light)" strokeWidth="1.5" />
          </svg>
        </div>

        {/* LAYER 6: Foreground Citizens with Varied Needs
            TODO: Replace with /public/assets/hero-layer-6-citizens.svg */}
        <div
          ref={layerPeopleRef}
          className={`absolute inset-x-0 bottom-0 h-[38%] ${transitionClass}`}
        >
          <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
            <g transform="translate(412, 152)" fill="var(--foreground-fill)" stroke="var(--text-secondary)" strokeWidth="1.5">
              <circle cx="24" cy="14" r="10" />
              <path d="M18 28c0-4 4-6 10-6l12 24h20c4 0 6 4 6 8v16h-8V56H34l-16-28Z" />
              <circle cx="24" cy="68" r="20" fill="none" stroke="var(--accent-light)" strokeWidth="3" />
              <circle cx="58" cy="78" r="7" fill="none" stroke="var(--text-secondary)" strokeWidth="2.5" />
            </g>
            <g transform="translate(205, 130)" fill="var(--foreground-fill)" stroke="var(--text-secondary)" strokeWidth="1.5">
              <circle cx="20" cy="14" r="10" />
              <path d="M12 28h16l6 38-8 38h-8l4-34-10 34H4l8-40V28Z" />
              <line x1="28" y1="54" x2="72" y2="108" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            </g>
            <g transform="translate(725, 134)" fill="var(--foreground-fill)" stroke="var(--text-secondary)" strokeWidth="1.5">
              <circle cx="20" cy="14" r="10" />
              <path d="M10 28h20l4 40-6 36h-9l2-32-6 32H6l4-38V28Z" />
              <rect x="33" y="42" width="10" height="16" rx="2" fill="var(--accent-light)" stroke="none" />
              <path d="M47 45c3 3 3 9 0 12" fill="none" stroke="var(--accent-light)" strokeWidth="2" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Warm Light Beam Sweep */}
        <div
          className={`pointer-events-none absolute -top-24 left-0 h-[135%] w-[65%] ${
            isMotionDisabled ? 'translate-x-[12%] opacity-70' : 'hero-beam'
          }`}
          style={{
            background:
              'linear-gradient(108deg, transparent 15%, var(--accent-beam) 48%, transparent 82%)',
            filter: 'blur(18px)',
          }}
        />
      </div>

      {/* Right-Edge Vertical Label & Chapter Ticks (like KAGE video Frame 2) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-20 z-10 hidden flex-col items-center gap-6 lg:flex"
      >
        <span
          className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-[var(--text-muted)]"
          style={{ writingMode: 'vertical-rl' }}
        >
          ACCESS FOR ALL
        </span>
        <div className="flex flex-col gap-2">
          {SITE_CONFIG.navItems.map((item) => (
            <span
              key={item.id}
              className="h-px w-3 bg-[var(--border-strong)]"
            />
          ))}
        </div>
      </div>

      {/* Desktop Glowing Barrier Hotspots */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
        {BARRIER_MARKERS.map((marker) => {
          const isSelected = activeBarrierId === marker.id;
          return (
            <button
              key={marker.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`Inspect barrier ${marker.number}: ${marker.label}`}
              onClick={() => setActiveBarrierId(marker.id)}
              className={`pointer-events-auto touch-target absolute ${marker.positionClass} group flex items-center justify-center rounded-full`}
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-transform ${
                  isSelected
                    ? 'scale-125 border-[var(--text-primary)] bg-[var(--accent-light)]'
                    : 'border-[var(--accent-light)] bg-[var(--bg-surface)] group-hover:scale-110'
                }`}
                style={{ boxShadow: '0 0 18px var(--accent-light)' }}
              >
                <span className="h-2 w-2 rounded-full bg-[var(--bg-primary)]" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Foreground Editorial Copy + Bottom Chapter Strip */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 pb-20 pt-6 sm:px-6 sm:pb-8 sm:pt-10 lg:px-8">
        <div className="max-w-2xl">
          {/* Eyebrow with warm dot (KAGE style) */}
          <div className="mb-4 flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--accent-light)]"
            />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              Chapter 00 — The Public Gate
            </span>
          </div>

          {/* Primary H1 */}
          <h1
            id="hero-heading"
            className="font-display text-[clamp(1.7rem,4.5vw,3.5rem)] font-bold uppercase leading-[1.12] tracking-tight text-[var(--text-primary)]"
          >
            <span className="line-mask">
              <span ref={headlineLine1Ref} className="line-mask-inner">
                Where every citizen
              </span>
            </span>
            <span className="line-mask">
              <span ref={headlineLine2Ref} className="line-mask-inner text-[var(--accent-light)]">
                reaches every service.
              </span>
            </span>
          </h1>

          <p
            ref={sublineRef}
            className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
          >
            Evaluating and improving public websites so everyone can read, navigate, and finish
            essential civic tasks independently.
          </p>

          <div ref={ctaRef} className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#evaluate"
              className="touch-target no-force-underline inline-flex items-center gap-2 rounded-full bg-[var(--accent-light)] px-6 py-2.5 text-sm font-bold uppercase tracking-wider text-[var(--accent-ink)] shadow-lg transition-colors hover:bg-[var(--accent-light-hover)]"
            >
              <span>{SITE_CONFIG.ctaLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href="#evaluate"
              onClick={activateSimpleMode}
              className="touch-target inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--accent-light)]"
            >
              Read without animation
            </a>
          </div>
        </div>

        {/* Live Region for Barrier Selection */}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {`${activeBarrier.label}. ${activeBarrier.wcag}. ${activeBarrier.description}`}
        </div>

        {/* Bottom Bar: Scroll Indicator + Chapter Numbers (Left) + Compact Inspector Card (Right, cleared of floating Accessibility pill) */}
        <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-end sm:pr-44">
          {/* Bottom-Left: Scroll to Enter + 01 02 03 04 05 */}
          <div>
            <div className="mb-2 flex items-center gap-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                Scroll to enter
              </span>
              <span className="h-px w-10 bg-[var(--border-strong)]" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {SITE_CONFIG.navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  aria-label={`Jump to Chapter ${item.number}: ${item.label}`}
                  className="touch-target inline-flex items-center justify-center rounded-md px-2 py-1 font-display text-xl font-bold text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-light)] sm:text-2xl"
                >
                  {item.number}
                </a>
              ))}
            </div>
          </div>

          {/* Bottom-Right: Compact Barrier Inspector Preview Card */}
          <div
            role="region"
            aria-label="Scene barrier inspector"
            className="w-full max-w-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-light)]">
                {activeBarrier.number} · {activeBarrier.wcag}
              </span>
              <div className="flex gap-1">
                {BARRIER_MARKERS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-label={`Inspect ${m.label}`}
                    aria-pressed={activeBarrierId === m.id}
                    onClick={() => setActiveBarrierId(m.id)}
                    className={`touch-target rounded border px-2.5 font-mono text-xs font-bold ${
                      activeBarrierId === m.id
                        ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {m.number}
                  </button>
                ))}
              </div>
            </div>
            <h2 className="mt-2 font-display text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
              {activeBarrier.label}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeBarrier.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
