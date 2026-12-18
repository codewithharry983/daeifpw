import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useAccessibility } from '../context/AccessibilityContext';

/**
 * Displays the accessibility project wordmark in the bottom-left corner once the visitor
 * scrolls past the Hero scene, completing the shrink-to-corner transition.
 */
export function CornerWordmark() {
  const { isMotionDisabled } = useAccessibility();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById('hero');
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.15 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-5 left-5 z-30 hidden sm:block ${
        isMotionDisabled ? '' : 'transition-all duration-500 ease-out'
      } ${
        visible
          ? 'translate-y-0 scale-100 opacity-100'
          : 'translate-y-3 scale-125 opacity-0'
      }`}
    >
      <div className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-3.5 py-1.5 backdrop-blur-md">
        <span className="font-display text-xs font-bold tracking-[0.22em] text-[var(--text-secondary)]">
          {SITE_CONFIG.brandName}
        </span>
      </div>
    </div>
  );
}
