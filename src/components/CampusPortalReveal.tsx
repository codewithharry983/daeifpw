import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAccessibility } from '../context/AccessibilityContext';

interface CampusPortalRevealProps {
  justEntered: boolean;
  portalComplete: boolean;
  onExploreAccessibility: () => void;
  onReplayPortal: () => void;
}

const PORTAL_SCENES = [
  {
    id: 'optics',
    src: '/assets/accessibility-workspace.jpg',
    label: 'Optical Focus',
  },
];

export function CampusPortalReveal({
  justEntered,
  portalComplete,
  onExploreAccessibility,
  onReplayPortal,
}: CampusPortalRevealProps) {
  const { isMotionDisabled } = useAccessibility();
  const [navigating, setNavigating] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);

  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    if (justEntered) {
      headingRef.current?.focus();
    }
  }, [justEntered]);

  // GPU-composited zero-rerender pointer drift for the Optical Focus backdrop
  useEffect(() => {
    const el = bgLayerRef.current;
    if (!el || isMotionDisabled) return;

    quickXRef.current = gsap.quickTo(el, 'x', {
      duration: 0.75,
      ease: 'power3.out',
      force3D: true,
    });
    quickYRef.current = gsap.quickTo(el, 'y', {
      duration: 0.75,
      ease: 'power3.out',
      force3D: true,
    });

    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      gsap.killTweensOf(el);
    };
  }, [isMotionDisabled]);

  // Pre-hide synchronously via useLayoutEffect (zero single-frame pop) and animate smoothly once portalComplete fires
  useLayoutEffect(() => {
    const lines = lineRefs.current.filter(Boolean) as HTMLSpanElement[];
    const extras = [subRef.current, ctaWrapRef.current, noteRef.current].filter(
      Boolean
    ) as HTMLElement[];

    if (isMotionDisabled) {
      gsap.set([...lines, ...extras], {
        y: 0,
        scale: 1,
        opacity: 1,
        clearProps: 'transform',
      });
      return;
    }

    if (!portalComplete) {
      gsap.set(lines, { y: 34, opacity: 0, scale: 0.985, force3D: true });
      gsap.set(extras, { y: 20, opacity: 0, scale: 0.985, force3D: true });
      if (bgLayerRef.current) {
        gsap.set(bgLayerRef.current, { scale: 1.045, force3D: true });
      }
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out', force3D: true } });
    if (bgLayerRef.current) {
      tl.fromTo(
        bgLayerRef.current,
        { scale: 1.045 },
        { scale: 1.0, duration: 1.35, ease: 'power2.out' },
        0
      );
    }
    if (lines.length) {
      tl.fromTo(
        lines,
        { y: 34, opacity: 0, scale: 0.985 },
        { y: 0, opacity: 1, scale: 1, duration: 0.95, stagger: 0.11 },
        0.02
      );
    }
    if (subRef.current) {
      tl.fromTo(
        subRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: 'power2.out' },
        0.24
      );
    }
    if (ctaWrapRef.current) {
      tl.fromTo(
        ctaWrapRef.current,
        { y: 22, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: 'power3.out' },
        0.36
      );
    }
    if (noteRef.current) {
      tl.fromTo(
        noteRef.current,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: 'power2.out' },
        0.48
      );
    }

    return () => {
      tl.kill();
    };
  }, [isMotionDisabled, portalComplete]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isMotionDisabled || !quickXRef.current || !quickYRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    quickXRef.current(nx * -18);
    quickYRef.current(ny * -12);
  };

  const handlePointerLeave = () => {
    if (isMotionDisabled || !quickXRef.current || !quickYRef.current) return;
    quickXRef.current(0);
    quickYRef.current(0);
  };

  const handleExploreClick = () => {
    if (navigating) return;
    setNavigating(true);

    if (isMotionDisabled || !rootRef.current) {
      onExploreAccessibility();
      return;
    }

    gsap.to(rootRef.current, {
      opacity: 0,
      scale: 1.022,
      duration: 0.36,
      ease: 'power2.inOut',
      force3D: true,
      onComplete: onExploreAccessibility,
    });
  };

  return (
    <main
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#101828] font-sans text-white"
    >
      {/* Optical Focus: slightly blurred accessibility workspace + desk eyeglasses with smooth GPU drift */}
      <div
        ref={bgLayerRef}
        className="pointer-events-none absolute inset-[-3%] will-change-transform"
        aria-hidden="true"
      >
        <img
          src={PORTAL_SCENES[0].src}
          alt=""
          className="h-full w-full scale-[1.06] object-cover object-center blur-[4px] brightness-[0.86]"
        />
      </div>

      {/* High-contrast atmospheric overlay calibrated 1:1 with WebGL portal exit */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16, 24, 40, 0.70) 0%, rgba(16, 24, 40, 0.36) 48%, rgba(16, 24, 40, 0.84) 100%), radial-gradient(circle at 50% 50%, rgba(16, 24, 40, 0.16) 0%, rgba(16, 24, 40, 0.70) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-end px-4 pt-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onReplayPortal}
          className="touch-target rounded-full border border-white/25 bg-[#101828]/80 px-5 py-2.5 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#EAF0F6] backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:border-[#38BDF8] hover:text-white"
        >
          Replay Spectacles Intro
        </button>
      </header>

      {/* Center Project Title, Subtitle & Explore Accessibility Button */}
      <section
        aria-labelledby="campus-reveal-title"
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:px-6"
      >
        <h1
          id="campus-reveal-title"
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-3xl font-extrabold uppercase leading-[1.06] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.72)] focus:outline-none sm:text-5xl lg:text-[3.65rem]"
        >
          <span className="block overflow-hidden">
            <span
              ref={(el) => {
                lineRefs.current[0] = el;
              }}
              className="inline-block will-change-transform"
            >
              DIGITAL ACCESSIBILITY EVALUATION
            </span>
          </span>
          <span className="block overflow-hidden">
            <span
              ref={(el) => {
                lineRefs.current[1] = el;
              }}
              className="inline-block bg-gradient-to-r from-white via-[#e0f2fe] to-[#7dd3fc] bg-clip-text text-transparent will-change-transform"
            >
              AND IMPROVEMENT FOR PUBLIC WEBSITES
            </span>
          </span>
        </h1>

        <p
          ref={subRef}
          className="mt-6 max-w-2xl font-sans text-base font-medium tracking-wide text-[#EAF0F6] drop-shadow-[0_2px_14px_rgba(0,0,0,0.75)] will-change-transform sm:text-xl"
        >
          Making the digital world accessible to everyone.
        </p>

        {/* Prominent Centered Explore Accessibility Button */}
        <div
          ref={ctaWrapRef}
          className="mt-10 flex min-h-[64px] items-center justify-center will-change-transform"
        >
          <button
            type="button"
            id="explore-accessibility-cta"
            onClick={handleExploreClick}
            disabled={navigating || !portalComplete}
            className="group touch-target relative inline-flex min-h-[58px] items-center justify-center gap-3 overflow-hidden rounded-full border border-[#38BDF8]/85 bg-[#101828]/80 px-8 py-4 font-display text-sm font-bold uppercase tracking-[0.2em] text-white backdrop-blur-xl transition-all duration-300 ease-out hover:scale-[1.04] hover:border-white hover:bg-[#2563EB]/90 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#38BDF8] focus-visible:outline-offset-4 disabled:cursor-wait sm:px-10 sm:text-base"
            style={{
              boxShadow:
                '0 0 36px rgba(56, 189, 248, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.25)',
            }}
          >
            <span
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              aria-hidden="true"
            />
            <span className="relative z-10">EXPLORE ACCESSIBILITY</span>
            <span
              aria-hidden="true"
              className="relative z-10 inline-block text-lg font-bold text-[#38BDF8] transition-transform duration-300 ease-out group-hover:translate-x-1.5 group-hover:text-white"
            >
              →
            </span>
          </button>
        </div>
      </section>

      {/* Optical Focus Status Strip */}
      <div
        ref={noteRef}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-3 px-4 pb-7 text-center will-change-transform"
      >
        <span className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-[#38BDF8]/50 bg-[#2563EB]/90 px-4 py-1 font-sans text-xs font-semibold tracking-wide text-white shadow-[0_4px_14px_rgba(37,99,235,0.45)]">
          <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
          Optical Focus
        </span>

        <span className="font-sans text-xs font-medium tracking-wider text-[#EAF0F6]/90">
          WCAG 2.2 Level AA Evaluation &amp; Automated Improvement Suite
        </span>
      </div>
    </main>
  );
}
