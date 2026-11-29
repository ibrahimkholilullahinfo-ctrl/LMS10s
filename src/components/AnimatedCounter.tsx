import { useEffect, useRef, useState } from 'react';
import { interpolateCounterValue } from '../utils/lmsLogic';
import { toLocalizedDigits, type AppLanguage } from '../i18n/translations';

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  lang?: AppLanguage;
  enabled?: boolean;
  immediate?: boolean;
  className?: string;
}

export function AnimatedCounter({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 1100,
  lang = 'en',
  enabled = true,
  immediate = false,
  className = '',
}: AnimatedCounterProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [hasEnteredView, setHasEnteredView] = useState(immediate);
  const [displayValue, setDisplayValue] = useState<number>(() => {
    if (immediate) return value;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return value;
    }
    return enabled ? 0 : value;
  });

  const prevValueRef = useRef<number>(immediate ? value : 0);

  useEffect(() => {
    if (immediate) {
      setHasEnteredView(true);
      return;
    }
    const el = spanRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '140px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!enabled || prefersReducedMotion) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    if (!hasEnteredView) {
      return;
    }

    const startVal = prevValueRef.current;
    const delta = value - startVal;
    if (delta === 0) {
      setDisplayValue(value);
      return;
    }

    let rafId = 0;
    let startTime = 0;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const ratio = Math.min(1, elapsed / Math.max(200, durationMs));
      const easedDelta = interpolateCounterValue(delta, ratio, decimals + 2);
      const factor = Math.pow(10, Math.max(0, decimals));
      const next = Math.round((startVal + easedDelta) * factor) / factor;
      setDisplayValue(next);
      prevValueRef.current = next;

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
        prevValueRef.current = value;
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, decimals, durationMs, enabled, hasEnteredView]);

  const formattedNumber = displayValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const localizedNumber = toLocalizedDigits(formattedNumber, lang);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {prefix}
      {localizedNumber}
      {suffix}
    </span>
  );
}
