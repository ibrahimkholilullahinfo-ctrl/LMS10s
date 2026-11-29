import { useEffect, useRef } from 'react';
import { normalizeHexColor } from '../utils/lmsLogic';

interface Star {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  twinkleSpeed: number;
  hue: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHexColor(hex, '#EF4444').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function CosmicStarfieldCanvas({
  glowColorHex = '#EF4444',
  animationsEnabled = true,
}: {
  glowColorHex?: string;
  animationsEnabled?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { r, g, b } = hexToRgb(glowColorHex);
    const midR = Math.round(r * 0.78);
    const midG = Math.round(g * 0.45);
    const midB = Math.round(b * 0.55);
    const deepR = Math.round(r * 0.32);
    const deepG = Math.round(g * 0.16);
    const deepB = Math.round(b * 0.22);

    const prefersReducedMotion =
      !animationsEnabled ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let animId = 0;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let meteors: ShootingStar[] = [];
    let lastMeteorAt = 0;

    const starPalette = ['#ffffff', '#fde68a', '#bae6fd', '#fecdd3'];

    const initStars = () => {
      const count = Math.min(160, Math.max(85, Math.floor((width * height) / 7200)));
      stars = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: idx % 8 === 0 ? 1.7 : idx % 3 === 0 ? 1.15 : 0.75,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.16,
        alpha: 0.3 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.035,
        hue: starPalette[idx % starPalette.length],
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, rect.width || window.innerWidth);
      height = Math.max(460, rect.height || 580);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    };

    const spawnMeteor = () => {
      const startX = width * (0.12 + Math.random() * 0.72);
      const startY = height * (0.04 + Math.random() * 0.22);
      meteors.push({
        x: startX,
        y: startY,
        vx: 7.5 + Math.random() * 4.5,
        vy: 2.4 + Math.random() * 2,
        len: 85 + Math.random() * 60,
        life: 0,
        maxLife: 36 + Math.random() * 18,
      });
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const pulse = prefersReducedMotion ? 0 : Math.sin(timeMs * 0.0014) * 0.08;
      const arcRadius = Math.max(width * 0.78, 860);
      const arcCenterX = width * 0.5;
      const arcTopY = Math.min(44, height * 0.08);
      const arcCenterY = arcTopY + arcRadius;

      const outerHalo = ctx.createRadialGradient(
        arcCenterX,
        arcTopY + 45,
        width * 0.04,
        arcCenterX,
        arcTopY + 65,
        width * 0.58
      );
      outerHalo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.46 + pulse})`);
      outerHalo.addColorStop(0.32, `rgba(${midR}, ${midG}, ${midB}, ${0.32 + pulse * 0.6})`);
      outerHalo.addColorStop(0.68, `rgba(${deepR}, ${deepG}, ${deepB}, ${0.14 + pulse * 0.3})`);
      outerHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outerHalo;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.beginPath();
      ctx.arc(arcCenterX, arcCenterY, arcRadius, Math.PI * 1.15, Math.PI * 1.85);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      const sphereGrad = ctx.createLinearGradient(0, arcTopY, 0, height);
      sphereGrad.addColorStop(0, `rgba(${deepR}, ${deepG}, ${deepB}, ${0.65 + pulse * 0.4})`);
      sphereGrad.addColorStop(0.45, `rgba(${Math.round(deepR * 0.35)}, ${Math.round(deepG * 0.35)}, ${Math.round(deepB * 0.35)}, 0.88)`);
      sphereGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(arcCenterX, arcCenterY, arcRadius, Math.PI * 1.24, Math.PI * 1.76);
      const rimGrad = ctx.createLinearGradient(width * 0.16, 0, width * 0.84, 0);
      rimGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
      rimGrad.addColorStop(0.24, `rgba(${Math.min(255, r + 30)}, ${Math.min(255, g + 45)}, ${Math.min(255, b + 45)}, 0.55)`);
      rimGrad.addColorStop(0.5, `rgba(255, 237, 213, ${0.95 + pulse * 0.2})`);
      rimGrad.addColorStop(0.76, `rgba(${Math.min(255, r + 30)}, ${Math.min(255, g + 45)}, ${Math.min(255, b + 45)}, 0.55)`);
      rimGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.9)`;
      ctx.shadowBlur = 24;
      ctx.stroke();
      ctx.restore();

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.x += s.vx;
          s.y += s.vy;
          s.phase += s.twinkleSpeed;
          if (s.y < -4) s.y = height + 4;
          if (s.x < -4) s.x = width + 4;
          if (s.x > width + 4) s.x = -4;
        }
        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
        ctx.globalAlpha = Math.max(0.15, Math.min(1, s.alpha * twinkle));
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        if (timeMs - lastMeteorAt > 3200) {
          lastMeteorAt = timeMs;
          spawnMeteor();
        }
        meteors = meteors.filter((m) => m.life < m.maxLife);
        for (const m of meteors) {
          m.x += m.vx;
          m.y += m.vy;
          m.life += 1;
          const progress = m.life / m.maxLife;
          const alpha = progress < 0.2 ? progress * 5 : Math.max(0, 1 - (progress - 0.2) / 0.8);
          const norm = Math.hypot(m.vx, m.vy) || 1;
          const tailX = m.x - (m.vx / norm) * m.len;
          const tailY = m.y - (m.vy / norm) * m.len;

          const mGrad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
          mGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          mGrad.addColorStop(1, `rgba(253, 230, 138, ${alpha * 0.9})`);
          ctx.strokeStyle = mGrad;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    let isVisible = true;
    const tick = (t: number) => {
      if (!isVisible) {
        animId = 0;
        return;
      }
      drawFrame(t);
      animId = window.requestAnimationFrame(tick);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isVisible = entry.isIntersecting;
              if (isVisible && !prefersReducedMotion && animId === 0) {
                animId = window.requestAnimationFrame(tick);
              }
            },
            { threshold: 0.01 }
          )
        : null;
    observer?.observe(canvas);

    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      animId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', resize);
      observer?.disconnect();
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [glowColorHex, animationsEnabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="hero-live-canvas"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}

const SPARKLE_COORDS = [
  { right: '6%', bottom: '14%', size: 4, delay: '0s' },
  { right: '11%', bottom: '28%', size: 2.5, delay: '0.8s' },
  { right: '16%', bottom: '10%', size: 3.5, delay: '1.5s' },
  { right: '4%', bottom: '36%', size: 2.5, delay: '0.4s' },
  { right: '21%', bottom: '20%', size: 2, delay: '1.2s' },
  { right: '9%', bottom: '8%', size: 3, delay: '2.1s' },
];

export function CornerSparkles({ color }: { color: 'crimson' | 'emerald' }) {
  const bg = color === 'crimson' ? 'bg-rose-400' : 'bg-emerald-400';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPARKLE_COORDS.map((dot, idx) => (
        <span
          key={idx}
          style={{
            right: dot.right,
            bottom: dot.bottom,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            animationDelay: dot.delay,
          }}
          className={`absolute rounded-full ${bg} tms-sparkle-dot`}
        />
      ))}
    </div>
  );
}
