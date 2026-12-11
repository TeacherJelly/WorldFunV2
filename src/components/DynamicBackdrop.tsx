import React, { useEffect, useRef, useState } from 'react';
import { GameMode, ThemeMode } from '../types';
import { getActiveGameWallpaper } from '../utils/gameAssets';

interface DynamicBackdropProps {
  variant: 'title' | 'playing';
  mode: GameMode;
  focusedMenu?: boolean;
  theme?: ThemeMode;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  spriteIdx: number;
}

export function triggerBackdropBurst(clientX: number, clientY: number, color = '#FBBF24', count = 12) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('worddot:burst', {
      detail: { x: clientX, y: clientY, color, count },
    })
  );
}

let lastExplicitThemeEventAt = 0;
const pendingThemeTimers = new Set<number>();

export function triggerThemeTransition(
  theme: ThemeMode,
  clientX?: number,
  clientY?: number,
  fromWatcher = false
) {
  if (typeof window === 'undefined') return;
  const now = performance.now();
  if (fromWatcher && now - lastExplicitThemeEventAt < 180) {
    return;
  }
  if (!fromWatcher) {
    lastExplicitThemeEventAt = now;
  }

  const x = typeof clientX === 'number' ? clientX : window.innerWidth * 0.14;
  const y = typeof clientY === 'number' ? clientY : 44;

  window.dispatchEvent(
    new CustomEvent('worddot:theme-transition', {
      detail: { theme, x, y },
    })
  );

  // Subtle scattered celestial sparkle bursts across the sky
  triggerBackdropBurst(x, y, theme === 'dark' ? '#A78BFA' : '#FBBF24', 10);
  const t1 = window.setTimeout(() => {
    pendingThemeTimers.delete(t1);
    triggerBackdropBurst(window.innerWidth * 0.5, window.innerHeight * 0.25, '#FFFFFF', 8);
  }, 110);
  const t2 = window.setTimeout(() => {
    pendingThemeTimers.delete(t2);
    triggerBackdropBurst(
      window.innerWidth * 0.78,
      window.innerHeight * 0.42,
      theme === 'dark' ? '#38BDF8' : '#FBBF24',
      8
    );
  }, 210);
  pendingThemeTimers.add(t1);
  pendingThemeTimers.add(t2);
}

export const ThemeTransitionOverlay: React.FC = () => {
  const [pulse, setPulse] = useState<{
    id: number;
    theme: ThemeMode;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    let clearTimer: number | null = null;
    const onThemeShift = (e: Event) => {
      const ce = e as CustomEvent<{ theme: ThemeMode; x: number; y: number }>;
      setPulse({
        id: Date.now() + Math.random(),
        theme: ce.detail.theme,
        x: ce.detail.x,
        y: ce.detail.y,
      });
      if (clearTimer) window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        setPulse(null);
      }, 820);
    };

    window.addEventListener('worddot:theme-transition', onThemeShift);
    return () => {
      window.removeEventListener('worddot:theme-transition', onThemeShift);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, []);

  if (!pulse) return null;

  const isToDark = pulse.theme === 'dark';

  return (
    <div
      key={pulse.id}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
    >
      {/* Expanding radial twilight / dawn light wave originating from the clicked toggle (no center icon) */}
      <div
        className="absolute top-0 left-0 w-[100vmax] h-[100vmax] rounded-full animate-theme-wave"
        style={
          {
            '--tx': `${pulse.x}px`,
            '--ty': `${pulse.y}px`,
            background: isToDark
              ? 'radial-gradient(circle, rgba(56, 189, 248, 0.30) 0%, rgba(99, 102, 241, 0.26) 38%, rgba(15, 23, 42, 0.18) 68%, rgba(15, 23, 42, 0) 100%)'
              : 'radial-gradient(circle, rgba(254, 240, 138, 0.48) 0%, rgba(251, 191, 36, 0.28) 38%, rgba(125, 211, 252, 0.16) 68%, rgba(255, 255, 255, 0) 100%)',
          } as React.CSSProperties
        }
      />
    </div>
  );
};

const NIGHT_STARS: Array<{ x: string; y: string; size: number; dur: string; delay: string }> = [
  { x: '7%', y: '9%', size: 10, dur: '3.4s', delay: '-0.5s' },
  { x: '15%', y: '18%', size: 7, dur: '4.1s', delay: '-1.8s' },
  { x: '23%', y: '7%', size: 12, dur: '3.8s', delay: '-2.2s' },
  { x: '31%', y: '15%', size: 8, dur: '4.6s', delay: '-0.9s' },
  { x: '43%', y: '10%', size: 11, dur: '3.2s', delay: '-1.3s' },
  { x: '50%', y: '6%', size: 13, dur: '4.4s', delay: '-2.9s' },
  { x: '57%', y: '16%', size: 8, dur: '3.7s', delay: '-0.3s' },
  { x: '64%', y: '9%', size: 10, dur: '4.9s', delay: '-2.4s' },
  { x: '74%', y: '12%', size: 9, dur: '3.5s', delay: '-1.1s' },
  { x: '84%', y: '8%', size: 12, dur: '4.2s', delay: '-2.7s' },
  { x: '91%', y: '17%', size: 8, dur: '3.9s', delay: '-0.8s' },
  { x: '11%', y: '28%', size: 7, dur: '4.5s', delay: '-1.9s' },
  { x: '41%', y: '24%', size: 9, dur: '3.6s', delay: '-2.5s' },
  { x: '88%', y: '27%', size: 9, dur: '4.3s', delay: '-1.4s' },
];

const NIGHT_FIREFLIES: Array<{
  x: string;
  y: string;
  size: number;
  color: string;
  glow: string;
  variant: 'a' | 'b';
  fdur: string;
  fdelay: string;
  gdur: string;
  gdelay: string;
}> = [
  { x: '6%', y: '62%', size: 8, color: '#FEF08A', glow: 'rgba(250, 204, 21, 0.85)', variant: 'a', fdur: '8.5s', fdelay: '-1.2s', gdur: '2.6s', gdelay: '-0.4s' },
  { x: '11%', y: '74%', size: 10, color: '#D9F99D', glow: 'rgba(163, 230, 53, 0.85)', variant: 'b', fdur: '10.2s', fdelay: '-4.1s', gdur: '3.1s', gdelay: '-1.6s' },
  { x: '16%', y: '56%', size: 7, color: '#FDE047', glow: 'rgba(250, 204, 21, 0.8)', variant: 'a', fdur: '9.4s', fdelay: '-6.5s', gdur: '2.9s', gdelay: '-0.9s' },
  { x: '21%', y: '82%', size: 11, color: '#FEF9C3', glow: 'rgba(253, 224, 71, 0.9)', variant: 'b', fdur: '11.5s', fdelay: '-2.3s', gdur: '3.4s', gdelay: '-2.1s' },
  { x: '26%', y: '66%', size: 8, color: '#BEF264', glow: 'rgba(132, 204, 22, 0.8)', variant: 'a', fdur: '7.8s', fdelay: '-5.0s', gdur: '2.5s', gdelay: '-1.2s' },
  { x: '32%', y: '72%', size: 9, color: '#FDE047', glow: 'rgba(250, 204, 21, 0.85)', variant: 'b', fdur: '9.8s', fdelay: '-3.4s', gdur: '3.0s', gdelay: '-0.7s' },
  { x: '37%', y: '54%', size: 7, color: '#FEF08A', glow: 'rgba(253, 224, 71, 0.8)', variant: 'a', fdur: '10.6s', fdelay: '-7.2s', gdur: '2.7s', gdelay: '-1.8s' },
  { x: '42%', y: '84%', size: 10, color: '#D9F99D', glow: 'rgba(163, 230, 53, 0.85)', variant: 'b', fdur: '8.9s', fdelay: '-1.9s', gdur: '3.3s', gdelay: '-0.3s' },
  { x: '47%', y: '64%', size: 8, color: '#FDE047', glow: 'rgba(250, 204, 21, 0.85)', variant: 'a', fdur: '11.2s', fdelay: '-4.8s', gdur: '2.8s', gdelay: '-2.4s' },
  { x: '52%', y: '76%', size: 9, color: '#FEF08A', glow: 'rgba(253, 224, 71, 0.88)', variant: 'b', fdur: '9.1s', fdelay: '-6.1s', gdur: '3.2s', gdelay: '-1.1s' },
  { x: '56%', y: '48%', size: 8, color: '#BEF264', glow: 'rgba(163, 230, 53, 0.82)', variant: 'a', fdur: '8.4s', fdelay: '-2.8s', gdur: '2.4s', gdelay: '-0.6s' },
  { x: '60%', y: '58%', size: 11, color: '#FEF9C3', glow: 'rgba(253, 224, 71, 0.92)', variant: 'b', fdur: '10.4s', fdelay: '-5.5s', gdur: '2.9s', gdelay: '-1.5s' },
  { x: '63%', y: '42%', size: 9, color: '#FDE047', glow: 'rgba(250, 204, 21, 0.88)', variant: 'a', fdur: '7.9s', fdelay: '-1.4s', gdur: '2.6s', gdelay: '-0.8s' },
  { x: '66%', y: '68%', size: 10, color: '#D9F99D', glow: 'rgba(163, 230, 53, 0.86)', variant: 'b', fdur: '9.6s', fdelay: '-3.9s', gdur: '3.1s', gdelay: '-2.0s' },
  { x: '70%', y: '50%', size: 9, color: '#FEF08A', glow: 'rgba(253, 224, 71, 0.9)', variant: 'a', fdur: '8.7s', fdelay: '-6.9s', gdur: '2.7s', gdelay: '-1.3s' },
  { x: '73%', y: '37%', size: 8, color: '#FDE047', glow: 'rgba(250, 204, 21, 0.85)', variant: 'b', fdur: '10.8s', fdelay: '-2.1s', gdur: '3.0s', gdelay: '-0.5s' },
  { x: '76%', y: '60%', size: 11, color: '#FEF9C3', glow: 'rgba(253, 224, 71, 0.92)', variant: 'a', fdur: '9.2s', fdelay: '-4.4s', gdur: '2.5s', gdelay: '-1.9s' },
  { x: '79%', y: '77%', size: 9, color: '#BEF264', glow: 'rgba(132, 204, 22, 0.85)', variant: 'b', fdur: '8.3s', fdelay: '-7.5s', gdur: '3.2s', gdelay: '-0.2s' },
  { x: '82%', y: '46%', size: 10, color: '#FDE047', glow: 'rgba(250, 204, 21, 0.9)', variant: 'a', fdur: '11.1s', fdelay: '-3.1s', gdur: '2.8s', gdelay: '-1.4s' },
  { x: '85%', y: '66%', size: 8, color: '#FEF08A', glow: 'rgba(253, 224, 71, 0.85)', variant: 'b', fdur: '9.5s', fdelay: '-5.8s', gdur: '2.6s', gdelay: '-2.2s' },
  { x: '89%', y: '54%', size: 10, color: '#D9F99D', glow: 'rgba(163, 230, 53, 0.88)', variant: 'a', fdur: '8.6s', fdelay: '-1.7s', gdur: '3.1s', gdelay: '-0.9s' },
  { x: '93%', y: '71%', size: 9, color: '#FDE047', glow: 'rgba(250, 204, 21, 0.86)', variant: 'b', fdur: '10.1s', fdelay: '-4.2s', gdur: '2.9s', gdelay: '-1.7s' },
  { x: '58%', y: '34%', size: 8, color: '#FEF9C3', glow: 'rgba(253, 224, 71, 0.88)', variant: 'a', fdur: '9.0s', fdelay: '-6.0s', gdur: '2.7s', gdelay: '-0.6s' },
  { x: '67%', y: '31%', size: 7, color: '#BEF264', glow: 'rgba(163, 230, 53, 0.82)', variant: 'b', fdur: '10.9s', fdelay: '-2.5s', gdur: '3.3s', gdelay: '-1.1s' },
];



function createSparkleSprite(color: string): HTMLCanvasElement {
  const size = 28;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return off;

  const c = size / 2;
  const grad = octx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);

  octx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  octx.beginPath();
  octx.ellipse(c, c, 1.6, 8, 0, 0, Math.PI * 2);
  octx.ellipse(c, c, 8, 1.6, 0, 0, Math.PI * 2);
  octx.fill();
  return off;
}

// Module-level cache of one-time pre-baked DoF + bokeh wallpaper variants (0 continuous GPU blur cost)
const prebakedDofCache: Record<string, string> = {};

/**
 * Unloads all pre-baked game backdrop data URLs and cancels pending transition timers.
 */
export function unloadBackdropAssets(): void {
  Object.keys(prebakedDofCache).forEach(key => {
    delete prebakedDofCache[key];
  });
  pendingThemeTimers.forEach(id => {
    if (typeof window !== 'undefined') window.clearTimeout(id);
  });
  pendingThemeTimers.clear();
  lastExplicitThemeEventAt = 0;
}

function bakeDofBokehOnce(
  img: HTMLImageElement,
  variant: 'title' | 'playing',
  mode: GameMode,
  theme: ThemeMode,
  fallbackSrc: string
): string {
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const w = variant === 'title' ? 1024 : 840;
  const h = Math.max(280, Math.round(w * aspect));
  const blurPx = variant === 'title' ? 7 : 5;

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  if (!ctx) return fallbackSrc;

  const pad = Math.ceil(blurPx * 2.5);
  if ('filter' in ctx) {
    ctx.filter = `blur(${blurPx}px)`;
  }
  ctx.drawImage(img, -pad, -pad, w + pad * 2, h + pad * 2);
  if ('filter' in ctx) {
    ctx.filter = 'none';
  }

  // Soft depth-of-field scrim to put clean visual focus on active menus / puzzle boards while keeping colors vivid
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === 'dark') {
    if (variant === 'playing') {
      grad.addColorStop(0, 'rgba(6, 11, 28, 0.36)');
      grad.addColorStop(0.5, 'rgba(11, 18, 38, 0.26)');
      grad.addColorStop(1, 'rgba(8, 15, 32, 0.42)');
    } else {
      grad.addColorStop(0, 'rgba(7, 11, 25, 0.34)');
      grad.addColorStop(0.5, 'rgba(13, 21, 44, 0.24)');
      grad.addColorStop(1, 'rgba(8, 14, 30, 0.38)');
    }
  } else if (variant === 'playing') {
    if (mode === 'sentence') {
      grad.addColorStop(0, 'rgba(224, 242, 254, 0.30)');
      grad.addColorStop(0.5, 'rgba(255, 251, 235, 0.20)');
      grad.addColorStop(1, 'rgba(209, 250, 229, 0.28)');
    } else {
      grad.addColorStop(0, 'rgba(224, 231, 255, 0.28)');
      grad.addColorStop(0.5, 'rgba(240, 249, 255, 0.18)');
      grad.addColorStop(1, 'rgba(252, 231, 243, 0.24)');
    }
  } else {
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.18)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.10)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0.22)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Paint soft optical bokeh orbs onto the DoF texture once
  const bokehOrbs: Array<[number, number, number, string]> =
    theme === 'dark'
      ? [
          [w * 0.14, h * 0.18, w * 0.09, 'rgba(56, 189, 248, 0.20)'],
          [w * 0.84, h * 0.22, w * 0.11, 'rgba(167, 139, 250, 0.18)'],
          [w * 0.26, h * 0.78, w * 0.08, 'rgba(253, 224, 71, 0.22)'],
          [w * 0.72, h * 0.74, w * 0.10, 'rgba(190, 242, 100, 0.20)'],
          [w * 0.50, h * 0.34, w * 0.12, 'rgba(250, 204, 21, 0.15)'],
        ]
      : [
          [w * 0.14, h * 0.18, w * 0.08, 'rgba(254, 240, 138, 0.24)'],
          [w * 0.84, h * 0.22, w * 0.10, 'rgba(125, 211, 252, 0.20)'],
          [w * 0.26, h * 0.78, w * 0.07, 'rgba(255, 255, 255, 0.18)'],
          [w * 0.72, h * 0.74, w * 0.09, 'rgba(167, 243, 208, 0.20)'],
          [w * 0.50, h * 0.34, w * 0.11, 'rgba(255, 255, 255, 0.14)'],
        ];
  for (const [bx, by, br, color] of bokehOrbs) {
    const bGrad = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    bGrad.addColorStop(0, color);
    bGrad.addColorStop(0.7, color);
    bGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  return off.toDataURL('image/jpeg', 0.9);
}

export const DynamicBackdrop: React.FC<DynamicBackdropProps> = ({
  variant,
  mode,
  focusedMenu = false,
  theme = 'light',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const isDark = theme === 'dark';
  const activeWallpaperSrc = getActiveGameWallpaper(theme);
  const activeCacheKey = `${variant}-${mode}-${theme}-v3`;

  const [activeDofUrl, setActiveDofUrl] = useState<string>(
    () => prebakedDofCache[activeCacheKey] || activeWallpaperSrc
  );

  const showDof = variant === 'playing' || focusedMenu;

  // Strict Active-Theme Isolation: bake and load ONLY the currently active theme's wallpaper
  useEffect(() => {
    let cancelled = false;
    setImgFailed(false);

    const cached = prebakedDofCache[activeCacheKey];
    if (cached) {
      setActiveDofUrl(cached);
      return;
    }

    setActiveDofUrl(activeWallpaperSrc);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const baked = bakeDofBokehOnce(img, variant, mode, theme, activeWallpaperSrc);
        prebakedDofCache[activeCacheKey] = baked;
        setActiveDofUrl(baked);
      } catch {
        setActiveDofUrl(activeWallpaperSrc);
      }
    };
    img.onerror = () => {
      if (!cancelled) setImgFailed(true);
    };
    img.src = activeWallpaperSrc;

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
      img.src = '';
    };
  }, [activeCacheKey, activeWallpaperSrc, variant, mode, theme]);

  // On-demand sparkle burst canvas (0% idle CPU/GPU; wakes briefly only for interactive bursts)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const palette =
      mode === 'sentence'
        ? ['#FBBF24', '#38BDF8', '#34D399', '#F472B6', '#FFFFFF']
        : ['#A78BFA', '#38BDF8', '#FBBF24', '#FB7185', '#FFFFFF'];

    const burstSprites = palette.map(c => createSparkleSprite(c));

    let width = 1280;
    let height = 720;
    let animId = 0;
    let lastDraw = 0;
    const bursts: BurstParticle[] = [];

    const resize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.min(0.8, 1280 / Math.max(1, vw));
      width = Math.max(320, Math.round(vw * scale));
      height = Math.max(240, Math.round(vh * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.clearRect(0, 0, width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    const stopLoop = () => {
      if (animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const tick = (now: number) => {
      if (document.hidden || bursts.length === 0) {
        bursts.length = 0;
        ctx.clearRect(0, 0, width, height);
        animId = 0;
        return;
      }

      const dt = Math.min((now - lastDraw) / 1000, 0.05);
      lastDraw = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        p.vx *= 0.95;
        p.life += dt;
        const progress = p.life / p.maxLife;
        if (progress >= 1) {
          bursts.splice(i, 1);
          continue;
        }
        const size = p.r * 2 * (1 - progress * 0.3);
        ctx.globalAlpha = (1 - progress) * p.alpha;
        ctx.drawImage(burstSprites[p.spriteIdx], p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      if (bursts.length > 0) {
        animId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        animId = 0;
      }
    };

    const onBurst = (e: Event) => {
      if (prefersReducedMotion || document.hidden) return;
      const ce = e as CustomEvent<{ x: number; y: number; color: string; count: number }>;
      const scaleX = width / Math.max(1, window.innerWidth);
      const scaleY = height / Math.max(1, window.innerHeight);
      const bx = ce.detail.x * scaleX;
      const by = ce.detail.y * scaleY;
      const spriteIdx = Math.max(0, palette.indexOf(ce.detail.color));
      const clampedCount = Math.min(ce.detail.count, 10);

      if (bursts.length > 24) bursts.splice(0, bursts.length - 24);

      for (let i = 0; i < clampedCount; i++) {
        const angle = (Math.PI * 2 * i) / clampedCount + (Math.random() - 0.5) * 0.35;
        const speed = (65 + Math.random() * 120) * scaleX;
        bursts.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22 * scaleY,
          r: (9 + Math.random() * 6) * scaleX,
          alpha: 0.95,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.2,
          spriteIdx: i % 3 === 0 ? palette.length - 1 : spriteIdx,
        });
      }

      if (animId === 0) {
        lastDraw = performance.now();
        animId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('worddot:burst', onBurst);

    return () => {
      stopLoop();
      bursts.length = 0;
      burstSprites.forEach(s => {
        s.width = 0;
        s.height = 0;
      });
      ctx.clearRect(0, 0, width, height);
      canvas.width = 0;
      canvas.height = 0;
      window.removeEventListener('resize', resize);
      window.removeEventListener('worddot:burst', onBurst);
    };
  }, [mode]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Layer 1: Active-Theme-Only Wallpaper + DoF Blur During Gameplay/Menus */}
      {!imgFailed ? (
        <div key={theme} className="absolute inset-0 animate-fade-in">
          <img
            src={activeWallpaperSrc}
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ease-out ${
              showDof ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <img
            src={activeDofUrl}
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ease-out ${
              showDof ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      ) : (
        <div
          className={`absolute inset-0 w-full h-full ${
            isDark
              ? 'bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900'
              : 'bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-200'
          }`}
        />
      )}

      {/* Subtle Midnight Vignette on Dark Theme Only */}
      {isDark && (
        <div
          className="absolute inset-0 transition-opacity duration-500 ease-out"
          style={{
            background: showDof
              ? 'radial-gradient(circle at 22% 20%, rgba(34, 211, 238, 0.14), transparent 46%), radial-gradient(circle at 80% 18%, rgba(167, 139, 250, 0.16), transparent 44%), linear-gradient(180deg, rgba(6, 10, 26, 0.34) 0%, rgba(11, 18, 40, 0.26) 55%, rgba(7, 12, 28, 0.40) 100%)'
              : 'radial-gradient(circle at 24% 45%, rgba(6, 10, 26, 0.24) 0%, rgba(6, 10, 26, 0.04) 52%, transparent 78%)',
          }}
        />
      )}

      {/* Layer 2: Active-Theme-Only Atmosphere (never mounts inactive theme's elements) */}
      <div
        className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ${
          showDof ? 'opacity-45' : 'opacity-100'
        }`}
      >
        {isDark ? (
          <div className="absolute inset-0">
            {/* Twinkling Anime Sky Stars */}
            {NIGHT_STARS.map((star, idx) => (
              <svg
                key={`star-${idx}`}
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="absolute animate-star-twinkle motion-reduce:animate-none"
                style={
                  {
                    left: star.x,
                    top: star.y,
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    '--sdur': star.dur,
                    '--sdelay': star.delay,
                  } as React.CSSProperties
                }
              >
                <path
                  d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4 Z"
                  fill="#FEF9C3"
                />
              </svg>
            ))}

            {/* Glowing Fireflies */}
            {NIGHT_FIREFLIES.map((fly, idx) => (
              <div
                key={`firefly-${idx}`}
                aria-hidden="true"
                className={`absolute ${
                  fly.variant === 'a' ? 'animate-firefly-a' : 'animate-firefly-b'
                } motion-reduce:animate-none`}
                style={
                  {
                    left: fly.x,
                    top: fly.y,
                    '--fdur': fly.fdur,
                    '--fdelay': fly.fdelay,
                  } as React.CSSProperties
                }
              >
                <div
                  className="relative flex items-center justify-center animate-firefly-pulse motion-reduce:animate-none"
                  style={
                    {
                      width: `${fly.size * 2.8}px`,
                      height: `${fly.size * 2.8}px`,
                      '--gdur': fly.gdur,
                      '--gdelay': fly.gdelay,
                    } as React.CSSProperties
                  }
                >
                  <span
                    className="absolute inset-0 rounded-full blur-[3px]"
                    style={{
                      background: `radial-gradient(circle, ${fly.glow} 0%, rgba(253, 224, 71, 0.25) 45%, rgba(253, 224, 71, 0) 75%)`,
                    }}
                  />
                  <span
                    className="relative rounded-full"
                    style={{
                      width: `${Math.max(3, fly.size * 0.45)}px`,
                      height: `${Math.max(3, fly.size * 0.45)}px`,
                      backgroundColor: fly.color,
                      boxShadow: `0 0 8px 2px ${fly.glow}`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="absolute inset-0">
            {/* Drifting Daytime Sky Clouds */}
            <svg
              viewBox="0 0 120 56"
              aria-hidden="true"
              className="absolute top-5 left-0 w-28 h-13 opacity-65 animate-cloud-slow motion-reduce:animate-none"
            >
              <path
                d="M24 44h70a14 14 0 0 0 2-28 20 20 0 0 0-38-6 16 16 0 0 0-28 10A12 12 0 0 0 24 44Z"
                fill="#FFFFFF"
              />
            </svg>
            <svg
              viewBox="0 0 120 56"
              aria-hidden="true"
              className="absolute top-16 left-0 w-22 h-10 opacity-50 animate-cloud-slower motion-reduce:animate-none"
              style={{ animationDelay: '-28s' }}
            >
              <path
                d="M24 44h70a14 14 0 0 0 2-28 20 20 0 0 0-38-6 16 16 0 0 0-28 10A12 12 0 0 0 24 44Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Layer 3: On-Demand Sparkle Burst Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
