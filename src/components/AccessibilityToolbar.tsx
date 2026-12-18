import { useEffect, useRef, useState } from 'react';
import { TextScaleOption, useAccessibility } from '../context/AccessibilityContext';

const TEXT_SIZES: { value: TextScaleOption; label: string; ariaLabel: string }[] = [
  { value: 'sm', label: 'A-', ariaLabel: 'Smaller text size' },
  { value: 'md', label: 'A', ariaLabel: 'Default text size' },
  { value: 'lg', label: 'A+', ariaLabel: 'Larger text size' },
];

export function AccessibilityToolbar() {
  const [open, setOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const {
    prefs,
    setTextScale,
    toggleHighContrast,
    toggleDyslexicFont,
    togglePauseAnimations,
    toggleReduceMotion,
    toggleUnderlineLinks,
    setTheme,
    resetPreferences,
  } = useAccessibility();

  const announce = (msg: string) => {
    setStatusMessage(msg);
  };

  // Move focus into the opened panel for natural forward keyboard navigation
  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    /* Positioned in bottom thumb-zone with flex-col-reverse so trigger appears first in DOM order
       while visually staying anchored below the opened panel for one-handed reachability. */
    <div className="fixed bottom-3 left-3 right-3 z-50 flex flex-col-reverse items-end gap-2 sm:bottom-5 sm:left-auto sm:right-5">
      {/* Live region announcing preference changes to screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      {/* Persistent One-Handed Reachable Trigger Button (Compact corner pill on all screens) */}
      <div className="flex justify-end">
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls="a11y-toolbar-panel"
          onClick={() => setOpen((prev) => !prev)}
          className="touch-target inline-flex items-center justify-center gap-2 rounded-full border-2 border-[var(--accent-light)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] shadow-lg transition-colors hover:bg-[var(--bg-elevated)] sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-[var(--accent-light)]"
          >
            <circle cx="12" cy="4.5" r="2" />
            <path d="M4 8.5h16" />
            <path d="M12 8.5v5.5" />
            <path d="M9 21l3-7 3 7" />
          </svg>
          <span>Accessibility</span>
        </button>
      </div>

      {open && (
        <aside
          ref={panelRef}
          id="a11y-toolbar-panel"
          aria-label="Accessibility settings"
          className="a11y-panel-in max-h-[calc(100dvh-5.25rem)] w-full overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-[var(--text-primary)] shadow-2xl sm:w-[360px]"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Accessibility Settings
              </h2>
              <p className="text-sm text-[var(--text-muted)]">Saved automatically in your browser</p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close accessibility settings"
              className="touch-target inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-light)]"
            >
              Close
            </button>
          </div>

          <div className="space-y-4">
            {/* Text Size */}
            <div>
              <span
                id="a11y-text-size-label"
                className="mb-2 block text-sm font-semibold text-[var(--text-secondary)]"
              >
                Text Size
              </span>
              <div
                role="group"
                aria-labelledby="a11y-text-size-label"
                className="grid grid-cols-3 gap-2"
              >
                {TEXT_SIZES.map((item) => {
                  const active = prefs.textScale === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-label={item.ariaLabel}
                      aria-pressed={active}
                      onClick={() => {
                        setTextScale(item.value);
                        announce(`${item.ariaLabel} selected`);
                      }}
                      className={`touch-target rounded-lg border px-3 py-2 text-base font-bold transition-colors ${
                        active
                          ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-light)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme Switch: Light / Dark */}
            <div>
              <span
                id="a11y-theme-label"
                className="mb-2 block text-sm font-semibold text-[var(--text-secondary)]"
              >
                Color Theme
              </span>
              <div
                role="group"
                aria-labelledby="a11y-theme-label"
                className="grid grid-cols-2 gap-2"
              >
                {(['dark', 'light'] as const).map((mode) => {
                  const active = prefs.theme === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setTheme(mode);
                        announce(`${mode} theme active`);
                      }}
                      className={`touch-target rounded-lg border px-3 py-2 text-sm font-semibold capitalize transition-colors ${
                        active
                          ? 'border-[var(--accent-light)] bg-[var(--accent-light)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-light)]'
                      }`}
                    >
                      {mode} mode
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggle switches */}
            <div className="space-y-2">
              <ToggleRow
                label="High contrast mode"
                checked={prefs.highContrast}
                onToggle={() => {
                  toggleHighContrast();
                  announce(`High contrast ${!prefs.highContrast ? 'enabled' : 'disabled'}`);
                }}
              />
              <ToggleRow
                label="Dyslexia-friendly font"
                checked={prefs.dyslexicFont}
                onToggle={() => {
                  toggleDyslexicFont();
                  announce(
                    `Dyslexia-friendly font ${!prefs.dyslexicFont ? 'enabled' : 'disabled'}`
                  );
                }}
              />
              <ToggleRow
                label="Pause all animation"
                checked={prefs.pauseAnimations}
                onToggle={() => {
                  togglePauseAnimations();
                  announce(`All animations ${!prefs.pauseAnimations ? 'paused' : 'resumed'}`);
                }}
              />
              <ToggleRow
                label="Reduce motion"
                checked={prefs.reduceMotion}
                onToggle={() => {
                  toggleReduceMotion();
                  announce(`Reduce motion ${!prefs.reduceMotion ? 'enabled' : 'disabled'}`);
                }}
              />
              <ToggleRow
                label="Underline all links"
                checked={prefs.underlineLinks}
                onToggle={() => {
                  toggleUnderlineLinks();
                  announce(`Link underlines ${!prefs.underlineLinks ? 'enabled' : 'disabled'}`);
                }}
              />
            </div>

            {/* Reset */}
            <div className="border-t border-[var(--border-subtle)] pt-3">
              <button
                type="button"
                onClick={() => {
                  resetPreferences();
                  announce('Accessibility settings reset to system defaults');
                }}
                className="touch-target w-full rounded-lg border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-light)] hover:text-[var(--text-primary)]"
              >
                Reset to system defaults
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="touch-target flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-left text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-light)]"
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? 'justify-end border-[var(--accent-light)] bg-[var(--accent-light)]'
            : 'justify-start border-[var(--border-strong)] bg-[var(--bg-primary)]'
        } p-0.5`}
      >
        <span
          className={`h-4 w-4 rounded-full ${
            checked ? 'bg-[var(--accent-ink)]' : 'bg-[var(--text-secondary)]'
          }`}
        />
      </span>
    </button>
  );
}
