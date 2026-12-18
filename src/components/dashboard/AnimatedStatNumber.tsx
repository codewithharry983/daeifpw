import { useEffect, useRef, useState } from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';

interface AnimatedStatNumberProps {
  value: number | null | undefined;
  suffix?: string;
}

export function AnimatedStatNumber({ value, suffix = '' }: AnimatedStatNumberProps) {
  const { isMotionDisabled } = useAccessibility();
  const [display, setDisplay] = useState<number>(value ?? 0);
  const prevRef = useRef<number>(value ?? 0);

  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(value)) return;
    if (isMotionDisabled) {
      prevRef.current = value;
      setDisplay(value);
      return;
    }

    const start = prevRef.current;
    const end = value;
    if (start === end) {
      setDisplay(end);
      return;
    }

    const duration = 520;
    const t0 = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        prevRef.current = end;
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, isMotionDisabled]);

  if (value === null || value === undefined) {
    return <span>—</span>;
  }

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}
