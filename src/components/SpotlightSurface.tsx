import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { normalizeHexColor } from '../utils/lmsLogic';

function hexToRgba(hex: string, alpha: number): string {
  const clean = normalizeHexColor(hex, '#1CAB55').slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface SpotlightSurfaceProps {
  children: ReactNode;
  spotlightColor?: string;
  intensityAlpha?: number;
  enabled?: boolean;
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
}

export function SpotlightSurface({
  children,
  spotlightColor = '#1CAB55',
  intensityAlpha = 0.24,
  enabled = true,
  className = '',
  style,
  'data-testid': testId,
}: SpotlightSurfaceProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ref.current.style.setProperty('--mx', `${x}px`);
    ref.current.style.setProperty('--my', `${y}px`);
  };

  const rgba = hexToRgba(spotlightColor, intensityAlpha);

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      data-spot-active={enabled ? 'true' : 'false'}
      data-testid={testId}
      style={{
        ...style,
        ['--spot-color' as string]: rgba,
      }}
      className={`aec-spotlight-surface ${className}`}
    >
      <div aria-hidden="true" className="aec-spotlight-layer" />
      <div className="relative z-[2]">{children}</div>
    </div>
  );
}

interface BobbingEnrollButtonProps {
  label: string;
  onClick: () => void;
  accentColor?: string;
  animated?: boolean;
  className?: string;
  testId?: string;
}

export function BobbingEnrollButton({
  label,
  onClick,
  accentColor = '#1CAB55',
  animated = true,
  className = '',
  testId,
}: BobbingEnrollButtonProps) {
  const safeAccent = normalizeHexColor(accentColor, '#1CAB55');

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      style={{
        backgroundImage: `linear-gradient(135deg, ${safeAccent}, #F97316)`,
        boxShadow: `0 10px 28px ${hexToRgba(safeAccent, 0.45)}, 0 0 22px rgba(249, 115, 22, 0.35)`,
      }}
      className={`${animated ? 'aec-bob-float aec-light-sweep' : ''} relative inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold text-white border border-white/30 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer ${className}`}
    >
      <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
