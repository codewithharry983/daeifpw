import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAccessibility } from '../context/AccessibilityContext';

gsap.registerPlugin(ScrollTrigger);

type SimulatorMode =
  | 'standard'
  | 'deuteranopia'
  | 'grayscale'
  | 'low-vision'
  | 'zoom-200'
  | 'keyboard-focus';

interface SimulatorOption {
  id: SimulatorMode;
  label: string;
  note: string;
}

const SIMULATOR_OPTIONS: SimulatorOption[] = [
  {
    id: 'standard',
    label: 'Standard View',
    note: 'Default view comparing the original broken permit form against the WCAG 2.2 AA redesign.',
  },
  {
    id: 'deuteranopia',
    label: 'Red-Green Color Blindness',
    note: 'Notice how the Before form relies on red border color alone, while the After form pairs color with icons and clear error text.',
  },
  {
    id: 'grayscale',
    label: 'Achromatopsia (No Color)',
    note: 'Without color cues, low-contrast gray text in the Before form nearly disappears while the After form stays sharp.',
  },
  {
    id: 'low-vision',
    label: 'Low-Vision Blur',
    note: 'Simulates mild visual blur: thin low-contrast labels fade out, whereas bold 4.5:1+ typography remains readable.',
  },
  {
    id: 'zoom-200',
    label: 'Text Zoom 200%',
    note: 'Simulates 200% text enlargement: the fixed Before layout clips fields off-screen, while the After layout reflows smoothly.',
  },
  {
    id: 'keyboard-focus',
    label: 'Keyboard-Only Focus View',
    note: 'Highlights Tab stops (1 to 4): the Before form hides focus rings and uses an unlabeled icon button; the After form shows 3px focus rings.',
  },
];

export function ChapterImprove() {
  const { isMotionDisabled } = useAccessibility();
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [splitPercent, setSplitPercent] = useState(50);
  const [simMode, setSimMode] = useState<SimulatorMode>('standard');
  const [isDragging, setIsDragging] = useState(false);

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

  const updateSplitFromPointer = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, Math.round(raw)));
    setSplitPercent(clamped);
  };

  const activeSim = SIMULATOR_OPTIONS.find((opt) => opt.id === simMode) ?? SIMULATOR_OPTIONS[0];

  const getPreviewFilterStyle = (): React.CSSProperties => {
    switch (simMode) {
      case 'deuteranopia':
        return { filter: 'url(#a11y-deuteranopia)' };
      case 'grayscale':
        return { filter: 'grayscale(100%)' };
      case 'low-vision':
        return { filter: 'blur(1.5px)' };
      default:
        return {};
    }
  };

  return (
    <section
      id="improve"
      ref={sectionRef}
      aria-labelledby="improve-heading"
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Hidden SVG Color-Blindness Filter Definitions */}
      <svg aria-hidden="true" className="absolute h-0 w-0 overflow-hidden">
        <defs>
          <filter id="a11y-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0
                      0.700 0.300 0 0 0
                      0     0.300 0.700 0 0
                      0     0     0     1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Ambient crossfade/zoom backdrop */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 75% 25%, var(--accent-glow) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Chapter Header */}
        <div className="max-w-3xl">
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm font-bold tracking-widest text-[var(--accent-light)]">
              CHAPTER 03 — IMPROVE
            </span>
            <span
              className="h-px flex-1 max-w-[80px] bg-[var(--border-strong)]"
              aria-hidden="true"
            />
          </div>

          <h2
            id="improve-heading"
            className="mt-4 font-display text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
          >
            See how small design fixes open public forms to everyone.
          </h2>

          <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
            Drag the divider or use the keyboard slider to compare a common low-contrast municipal
            permit form against a WCAG 2.2 AA redesign. Then switch the vision and keyboard
            simulator below to experience the difference firsthand.
          </p>
        </div>

        {/* Simulator Mode Selector */}
        <div className="mt-10 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 lg:flex-row lg:items-center">
            <div>
              <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Accessibility Simulator
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]" aria-live="polite">
                <strong className="text-[var(--accent-light)]">{activeSim.label}:</strong>{' '}
                {activeSim.note}
              </p>
            </div>

            {/* Quick Before / Split / After Buttons */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Comparison presets">
              {[
                { label: 'Show Before', value: 100 },
                { label: '50 / 50 Split', value: 50 },
                { label: 'Show After', value: 0 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={splitPercent === preset.value}
                  onClick={() => setSplitPercent(preset.value)}
                  className={`touch-target rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    splitPercent === preset.value
                      ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--accent-light)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Simulator Toggle Buttons */}
          <div
            role="group"
            aria-label="Vision and interaction simulator modes"
            className="mt-4 flex flex-wrap gap-2"
          >
            {SIMULATOR_OPTIONS.map((option) => {
              const active = simMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSimMode(option.id)}
                  className={`touch-target rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-light)]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Accessible Range Slider Control */}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <label
              htmlFor="before-after-slider"
              className="text-sm font-semibold text-[var(--text-secondary)]"
            >
              Before / After divider ({splitPercent}% Before)
            </label>
            <input
              id="before-after-slider"
              type="range"
              min={0}
              max={100}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              className="h-6 flex-1 cursor-pointer accent-[var(--accent-light)]"
            />
          </div>

          {/* Interactive Before / After Comparison Stage */}
          <div
            ref={stageRef}
            onPointerDown={(e) => {
              setIsDragging(true);
              updateSplitFromPointer(e.clientX);
            }}
            onPointerMove={(e) => {
              if (isDragging) updateSplitFromPointer(e.clientX);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerLeave={() => setIsDragging(false)}
            className="relative mt-5 min-h-[430px] select-none overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[#0f172a]"
            style={getPreviewFilterStyle()}
          >
            {/* AFTER LAYER (Fixed WCAG 2.2 AA Form — Base Layer) */}
            <div className="min-h-[430px] bg-[#0B1426] p-5 text-[#F4F7FC] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#334155] pb-3">
                <span className="inline-flex items-center gap-2 rounded-md border border-[#34D399] bg-[#064E3B] px-2.5 py-1 font-mono text-xs font-bold text-[#ECFDF5]">
                  AFTER · WCAG 2.2 AA FIXED
                </span>
                <span className="text-xs font-semibold text-[#C4D2E8]">
                  Contrast 13.5:1 · Visible Labels · 3px Focus
                </span>
              </div>

              <div
                className={`mt-5 max-w-xl ${
                  simMode === 'zoom-200' ? 'text-[1.45rem] leading-snug' : 'text-base'
                }`}
              >
                <h4 className="font-display text-xl font-bold text-white">
                  Request a Resident Parking Permit
                </h4>
                <p className="mt-1 text-sm text-[#C4D2E8]">
                  Fields marked with * are required. Press Tab to move between fields.
                </p>

                {/* Accessible Alert Summary (Icon + Text + High Contrast) */}
                <div className="mt-4 flex items-start gap-2.5 rounded-lg border-2 border-[#FB7185] bg-[#3F1220] p-3 text-sm text-[#FFE4E6]">
                  <span aria-hidden="true" className="font-bold">
                    !
                  </span>
                  <span>
                    <strong>Fix 1 field:</strong> Enter a valid 5-digit postal code (e.g. 90210).
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {/* Field 1 */}
                  <div
                    className={`rounded-lg p-1 ${
                      simMode === 'keyboard-focus' ? 'ring-2 ring-[#7DD3FC] ring-offset-2 ring-offset-[#0B1426]' : ''
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-bold text-white">Full Name *</span>
                      {simMode === 'keyboard-focus' && (
                        <span className="rounded bg-[#7DD3FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#070D1A]">
                          Tab 1
                        </span>
                      )}
                    </div>
                    <div className="rounded-lg border-2 border-[#94A3B8] bg-[#162440] px-3 py-2 text-white">
                      Elena Morales
                    </div>
                  </div>

                  {/* Field 2 */}
                  <div
                    className={`rounded-lg p-1 ${
                      simMode === 'keyboard-focus' ? 'ring-2 ring-[#7DD3FC] ring-offset-2 ring-offset-[#0B1426]' : ''
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-bold text-white">Postal Code *</span>
                      {simMode === 'keyboard-focus' && (
                        <span className="rounded bg-[#7DD3FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#070D1A]">
                          Tab 2
                        </span>
                      )}
                    </div>
                    <div className="rounded-lg border-2 border-[#FB7185] bg-[#162440] px-3 py-2 text-white">
                      9021
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#FECDD3]">
                      Error: Must be 5 digits.
                    </p>
                  </div>
                </div>

                {/* Accessible Submit Button */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex min-h-[44px] items-center rounded-lg bg-[#F5B942] px-5 py-2 font-bold text-[#070D1A] ${
                      simMode === 'keyboard-focus'
                        ? 'ring-4 ring-[#7DD3FC] ring-offset-2 ring-offset-[#0B1426]'
                        : ''
                    }`}
                  >
                    Submit Permit Request
                    {simMode === 'keyboard-focus' && (
                      <span className="ml-2 rounded bg-[#070D1A] px-1.5 py-0.5 font-mono text-[10px] text-[#7DD3FC]">
                        Tab 3
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* BEFORE LAYER (Low-Contrast Broken Form — Clipped by Slider %) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#F8FAFC] p-5 text-[#94A3B8] sm:p-8"
              style={{
                clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <span className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-1 font-mono text-xs font-bold text-[#64748B]">
                  BEFORE · BARRIERS PRESENT
                </span>
                <span className="text-xs text-[#94A3B8]">
                  2.4:1 Contrast · Placeholder-only · Unlabeled Icon
                </span>
              </div>

              <div
                className={`mt-5 ${
                  simMode === 'zoom-200'
                    ? 'w-[760px] text-[1.55rem] leading-tight'
                    : 'max-w-xl text-base'
                }`}
              >
                <h4 className="font-display text-xl font-medium text-[#94A3B8]">
                  Resident Parking Application
                </h4>
                <p className="mt-1 text-sm text-[#CBD5E1]">
                  Please fill out the form below. Red boxes mean invalid input.
                </p>

                {/* Color-only error hint */}
                <div className="mt-4 rounded border border-[#FECACA] bg-[#FEF2F2] p-2.5 text-xs text-[#FCA5A5]">
                  Check highlighted fields below
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  {/* Placeholder-only Field 1 */}
                  <div>
                    <div className="rounded border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#CBD5E1]">
                      Enter name...
                    </div>
                  </div>

                  {/* Placeholder-only Field 2 with color-only border */}
                  <div>
                    <div className="rounded border-2 border-[#EF4444] bg-white px-3 py-2.5 text-sm text-[#CBD5E1]">
                      9021
                    </div>
                  </div>
                </div>

                {/* Tiny unlabeled icon button with no focus indicator */}
                <div className="mt-5 flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-[#CBD5E1] text-xs text-white">
                    →
                  </span>
                  {simMode === 'keyboard-focus' && (
                    <span className="rounded bg-[#DC2626] px-2 py-1 font-mono text-xs font-bold text-white">
                      No focus ring &amp; unlabeled button!
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Draggable Vertical Divider Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-[var(--accent-light)]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[var(--accent-ink)] bg-[var(--accent-light)] font-mono text-xs font-bold text-[var(--accent-ink)] shadow-lg">
                ↔
              </div>
            </div>
          </div>

          {/* Key Fixes Summary Underneath */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: '4.5:1+ Contrast', detail: 'Dark background + crisp off-white text stays sharp under glare and low vision.' },
              { title: 'Persistent Labels', detail: 'Field names stay visible above inputs instead of vanishing placeholder text.' },
              { title: 'Color + Text Errors', detail: 'Error messages pair a border, icon, and plain-language fix instruction.' },
              { title: '3px Focus + 44px Targets', detail: 'Every control shows a clear keyboard outline and comfortable tap area.' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4"
              >
                <h4 className="font-display text-base font-bold text-[var(--accent-light)]">
                  {item.title}
                </h4>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
