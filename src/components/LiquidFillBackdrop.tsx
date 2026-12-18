import { RefObject, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAccessibility } from '../context/AccessibilityContext';

gsap.registerPlugin(ScrollTrigger);

interface LiquidFillBackdropProps {
  containerRef: RefObject<HTMLElement>;
  /** Rest height (%) from bottom when static fallback is active */
  staticLevelPercent?: number;
}

function detectLowPowerDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) {
    return true;
  }
  return false;
}

/**
 * Scroll-synchronized liquid surface backdrop.
 * - Uses GPU-composited transform: translate3d only (zero layout shifts or paint thrashing).
 * - Lives behind content (z-0, pointer-events-none) with restrained existing theme colors.
 * - Automatically degrades to a calm static level for reduced motion, paused animation, or low-power devices.
 */
export function LiquidFillBackdrop({
  containerRef,
  staticLevelPercent = 36,
}: LiquidFillBackdropProps) {
  const { isMotionDisabled } = useAccessibility();
  const isLowPower = useMemo(detectLowPowerDevice, []);
  const shouldUseStatic = isMotionDisabled || isLowPower;

  const fillColumnRef = useRef<HTMLDivElement>(null);
  const backWaveScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = containerRef.current;
    const fillEl = fillColumnRef.current;
    const backWaveEl = backWaveScrollRef.current;
    if (!section || !fillEl) return;

    if (shouldUseStatic) {
      gsap.set(fillEl, {
        clearProps: 'transform',
        yPercent: 100 - staticLevelPercent,
      });
      if (backWaveEl) {
        gsap.set(backWaveEl, { clearProps: 'transform', xPercent: 0 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      // Rise smoothly across the visible sticky 100svh stage from bottom (92%) up to (10%)
      gsap.fromTo(
        fillEl,
        { yPercent: 92 },
        {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            end: 'bottom 45%',
            scrub: 0.4,
          },
        }
      );

      // Tie subtle horizontal phase sway directly to scroll progress
      if (backWaveEl) {
        gsap.fromTo(
          backWaveEl,
          { xPercent: -10 },
          {
            xPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'bottom 45%',
              scrub: 0.4,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [containerRef, shouldUseStatic, staticLevelPercent]);

  return (
    <div
      aria-hidden="true"
      className="liquid-fill-backdrop pointer-events-none absolute inset-0 z-0"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div
          ref={fillColumnRef}
          className="absolute inset-x-0 bottom-0 h-[115%] will-change-transform"
          style={{
            transform: shouldUseStatic
              ? `translate3d(0, ${100 - staticLevelPercent}%, 0)`
              : undefined,
          }}
        >
          {/* Secondary Background Wave Crest */}
          <div
            ref={backWaveScrollRef}
            className="relative -mb-[46px] h-14 w-full overflow-hidden sm:-mb-[58px] sm:h-16"
          >
            <div
              className={`flex h-full w-[200%] ${shouldUseStatic ? '' : 'liquid-wave-back'}`}
            >
              <WaveSvg
                fill="var(--liquid-wave-back)"
                stroke="none"
                variant="back"
              />
              <WaveSvg
                fill="var(--liquid-wave-back)"
                stroke="none"
                variant="back"
              />
            </div>
          </div>

          {/* Primary Front Wave Crest (with restrained 1.5px accent hairline) */}
          <div className="relative h-14 w-full overflow-hidden sm:h-16">
            <div
              className={`flex h-full w-[200%] ${shouldUseStatic ? '' : 'liquid-wave-front'}`}
            >
              <WaveSvg
                fill="var(--liquid-fill-top)"
                stroke="var(--liquid-crest-stroke)"
                variant="front"
              />
              <WaveSvg
                fill="var(--liquid-fill-top)"
                stroke="var(--liquid-crest-stroke)"
                variant="front"
              />
            </div>
          </div>

          {/* Liquid Body Below Crest */}
          <div
            className="h-full w-full"
            style={{
              background:
                'linear-gradient(180deg, var(--liquid-fill-top) 0%, var(--liquid-fill-bottom) 68%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

function WaveSvg({
  fill,
  stroke,
  variant,
}: {
  fill: string;
  stroke: string;
  variant: 'front' | 'back';
}) {
  // Seamless periodic Bezier wave so 200% track loops without any visible seam
  const dFill =
    variant === 'front'
      ? 'M0,36 C150,12 300,60 450,36 C600,12 750,60 900,36 C1050,12 1125,24 1200,36 L1200,80 L0,80 Z'
      : 'M0,32 C180,58 360,8 540,32 C720,58 900,8 1080,32 C1140,40 1170,36 1200,32 L1200,80 L0,80 Z';

  const dStroke =
    variant === 'front'
      ? 'M0,36 C150,12 300,60 450,36 C600,12 750,60 900,36 C1050,12 1125,24 1200,36'
      : '';

  return (
    <svg
      viewBox="0 0 1200 80"
      preserveAspectRatio="none"
      className="h-full w-1/2 shrink-0"
    >
      <path d={dFill} fill={fill} />
      {stroke !== 'none' && dStroke && (
        <path
          d={dStroke}
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
