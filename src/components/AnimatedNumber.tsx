import React, { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  reducedMotion?: boolean;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

/**
 * Smooth numeric counter anchored at the live rendered value (never starts from a fake 0 ramp).
 * Snaps cleanly under reduced motion or when the tab is hidden.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  reducedMotion = false,
  durationMs = 380,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}) => {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const [display, setDisplay] = useState<number>(safeTarget);
  const currentRef = useRef<number>(safeTarget);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = currentRef.current;
    if (
      reducedMotion ||
      (typeof document !== 'undefined' && document.visibilityState === 'hidden') ||
      Math.abs(safeTarget - startVal) < 0.001
    ) {
      currentRef.current = safeTarget;
      setDisplay(safeTarget);
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        currentRef.current = safeTarget;
        setDisplay(safeTarget);
        rafRef.current = null;
        return;
      }
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = startVal + (safeTarget - startVal) * eased;
      currentRef.current = nextVal;
      setDisplay(nextVal);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = safeTarget;
        setDisplay(safeTarget);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [safeTarget, reducedMotion, durationMs]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return (
    <span className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
