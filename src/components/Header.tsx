import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useAccessibility } from '../context/AccessibilityContext';

interface HeaderProps {
  activeSlide: string;
}

export function Header({ activeSlide }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { activateSimpleMode } = useAccessibility();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <div className="skip-links">
        <a href="#main-content" className="skip-link no-force-underline">
          Skip to main content
        </a>
        <a
          href="#evaluate"
          onClick={activateSimpleMode}
          className="skip-link no-force-underline"
        >
          Skip animation
        </a>
      </div>

      <header className="site-header sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 lg:px-8">
          {/* Left: Minimalist Emblem + Brand & Subtitle */}
          <a
            href="#hero"
            className="touch-target no-force-underline inline-flex items-center gap-3 rounded-lg px-2 py-1 text-[var(--text-primary)]"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--accent-light)] bg-[var(--accent-glow)] font-display text-sm font-bold text-[var(--accent-light)]"
            >
              {SITE_CONFIG.brandName.charAt(0)}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm font-bold tracking-[0.18em]">
                {SITE_CONFIG.brandName}
              </span>
              <span className="hidden text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)] sm:block">
                Public Web Accessibility
              </span>
            </span>
          </a>

          {/* Right: Uppercase Editorial Nav + Slide Counter */}
          <div className="flex items-center gap-2 lg:gap-4">
            <nav aria-label="Primary navigation" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {SITE_CONFIG.navItems.map((item) => {
                  const isActive = activeSlide === item.number;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        aria-current={isActive ? 'location' : undefined}
                        className={`touch-target inline-flex items-center rounded-md px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                          isActive
                            ? 'text-[var(--accent-light)] underline decoration-2 underline-offset-8'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div
              className="flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-xs"
              aria-label={`Section ${activeSlide} of 05`}
            >
              <span className="font-bold text-[var(--accent-light)]">{activeSlide}</span>
              <span className="text-[var(--text-muted)]" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--text-secondary)]">05</span>
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-nav"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="touch-target inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] md:hidden"
            >
              {mobileOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 md:hidden"
          >
            <ul className="space-y-1">
              {SITE_CONFIG.navItems.map((item) => {
                const isActive = activeSlide === item.number;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`touch-target flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-bold uppercase tracking-wider ${
                        isActive
                          ? 'bg-[var(--bg-elevated)] text-[var(--accent-light)]'
                          : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {item.number}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
