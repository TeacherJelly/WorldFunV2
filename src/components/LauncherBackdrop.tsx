import React, { useEffect, useRef, useState } from 'react';
import { ThemeMode, UiThemeId } from '../types';
import { getActiveLauncherWallpaper } from '../utils/assetDivision';

interface LauncherBackdropProps {
  theme: ThemeMode;
  uiTheme?: UiThemeId;
  focusedMenu?: boolean;
}

interface LauncherBurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const LAUNCHER_LIGHT_SHAPES: Array<{
  x: string;
  y: string;
  size: number;
  color: string;
  cuteColor: string;
  waterColor: string;
  pixelColor: string;
  dur: string;
  delay: string;
}> = [
  { x: '8%', y: '24%', size: 18, color: '#FFC02A', cuteColor: '#FFE79E', waterColor: '#FCEEA8', pixelColor: '#F5C758', dur: '7.5s', delay: '-0.8s' },
  { x: '18%', y: '72%', size: 14, color: '#FF6B35', cuteColor: '#F7A8C4', waterColor: '#9CD1FA', pixelColor: '#10A7BD', dur: '9.2s', delay: '-2.1s' },
  { x: '78%', y: '22%', size: 16, color: '#FFFFFF', cuteColor: '#FFFDFE', waterColor: '#FFFFFF', pixelColor: '#FAF3E3', dur: '8.4s', delay: '-1.4s' },
  { x: '89%', y: '68%', size: 18, color: '#FFC02A', cuteColor: '#DCC4F8', waterColor: '#69B0F5', pixelColor: '#F69B24', dur: '7.8s', delay: '-3.2s' },
  { x: '46%', y: '18%', size: 13, color: '#FF6B35', cuteColor: '#F27D9D', waterColor: '#FCEEA8', pixelColor: '#1EB08D', dur: '8.8s', delay: '-4.0s' },
];

const LAUNCHER_DARK_LANTERNS: Array<{
  x: string;
  y: string;
  size: number;
  dur: string;
  delay: string;
}> = [
  { x: '10%', y: '44%', size: 112, dur: '5.2s', delay: '-0.6s' },
  { x: '34%', y: '74%', size: 98, dur: '4.8s', delay: '-1.8s' },
  { x: '68%', y: '72%', size: 120, dur: '5.4s', delay: '-2.5s' },
  { x: '88%', y: '42%', size: 118, dur: '5.0s', delay: '-1.1s' },
];

const LAUNCHER_DARK_STARS: Array<{
  x: string;
  y: string;
  size: number;
  dur: string;
  delay: string;
}> = [
  { x: '12%', y: '16%', size: 11, dur: '3.4s', delay: '-0.5s' },
  { x: '27%', y: '26%', size: 8, dur: '4.2s', delay: '-1.9s' },
  { x: '52%', y: '14%', size: 12, dur: '3.7s', delay: '-1.1s' },
  { x: '74%', y: '24%', size: 9, dur: '4.5s', delay: '-2.6s' },
  { x: '87%', y: '15%', size: 11, dur: '3.9s', delay: '-0.4s' },
];

export function triggerLauncherBurst(
  clientX: number,
  clientY: number,
  color = '#FFC02A',
  count = 14
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('wordfun:launcher-burst', {
      detail: { x: clientX, y: clientY, color, count },
    })
  );
}

let lastExplicitLauncherThemeEventAt = 0;

export function triggerLauncherThemeTransition(
  theme: ThemeMode,
  clientX?: number,
  clientY?: number,
  fromWatcher = false,
  uiTheme: UiThemeId = 'simple_to'
) {
  if (typeof window === 'undefined') return;
  const now = performance.now();
  if (fromWatcher && now - lastExplicitLauncherThemeEventAt < 180) {
    return;
  }
  if (!fromWatcher) {
    lastExplicitLauncherThemeEventAt = now;
  }

  const x = typeof clientX === 'number' ? clientX : window.innerWidth * 0.85;
  const y = typeof clientY === 'number' ? clientY : 40;

  window.dispatchEvent(
    new CustomEvent('wordfun:launcher-theme-transition', {
      detail: { theme, x, y, uiTheme },
    })
  );

  const burstColor =
    uiTheme === 'cute_pink'
      ? theme === 'dark'
        ? '#F9A8D4'
        : '#F27D9D'
      : uiTheme === 'water_color_blue'
        ? theme === 'dark'
          ? '#7ABAF2'
          : '#4994E5'
        : uiTheme === 'window_pixels'
          ? theme === 'dark'
            ? '#F5C758'
            : '#F69B24'
          : theme === 'dark'
            ? '#38BDF8'
            : '#FFC02A';
  triggerLauncherBurst(x, y, burstColor, 12);
}

export const LauncherThemeTransitionOverlay: React.FC = () => {
  const [pulse, setPulse] = useState<{
    id: number;
    theme: ThemeMode;
    uiTheme: UiThemeId;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    let clearTimer: number | null = null;
    const onThemeShift = (e: Event) => {
      const ce = e as CustomEvent<{ theme: ThemeMode; uiTheme?: UiThemeId; x: number; y: number }>;
      setPulse({
        id: Date.now() + Math.random(),
        theme: ce.detail.theme,
        uiTheme: ce.detail.uiTheme ?? 'simple_to',
        x: ce.detail.x,
        y: ce.detail.y,
      });
      if (clearTimer) window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        setPulse(null);
      }, 760);
    };

    window.addEventListener('wordfun:launcher-theme-transition', onThemeShift);
    return () => {
      window.removeEventListener('wordfun:launcher-theme-transition', onThemeShift);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, []);

  if (!pulse) return null;

  const isToDark = pulse.theme === 'dark';
  const isCutePink = pulse.uiTheme === 'cute_pink';
  const isWaterColorBlue = pulse.uiTheme === 'water_color_blue';
  const isWindowPixels = pulse.uiTheme === 'window_pixels';

  return (
    <div
      key={pulse.id}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
    >
      <div
        className="absolute top-0 left-0 w-[100vmax] h-[100vmax] rounded-full animate-theme-wave"
        style={
          {
            '--tx': `${pulse.x}px`,
            '--ty': `${pulse.y}px`,
            background: isCutePink
              ? isToDark
                ? 'radial-gradient(circle, rgba(242, 125, 157, 0.34) 0%, rgba(158, 99, 127, 0.30) 42%, rgba(31, 19, 28, 0.16) 72%, rgba(31, 19, 28, 0) 100%)'
                : 'radial-gradient(circle, rgba(247, 216, 236, 0.55) 0%, rgba(232, 213, 250, 0.34) 42%, rgba(255, 253, 254, 0.18) 72%, rgba(255, 255, 255, 0) 100%)'
              : isWaterColorBlue
                ? isToDark
                  ? 'radial-gradient(circle, rgba(73, 148, 229, 0.34) 0%, rgba(35, 79, 140, 0.30) 42%, rgba(13, 26, 45, 0.18) 72%, rgba(13, 26, 45, 0) 100%)'
                  : 'radial-gradient(circle, rgba(158, 215, 255, 0.52) 0%, rgba(252, 238, 168, 0.32) 42%, rgba(248, 252, 255, 0.18) 72%, rgba(255, 255, 255, 0) 100%)'
                : isWindowPixels
                  ? isToDark
                    ? 'radial-gradient(circle, rgba(16, 167, 189, 0.34) 0%, rgba(126, 124, 224, 0.28) 42%, rgba(20, 22, 51, 0.18) 72%, rgba(20, 22, 51, 0) 100%)'
                    : 'radial-gradient(circle, rgba(245, 199, 88, 0.45) 0%, rgba(198, 196, 252, 0.35) 42%, rgba(250, 243, 227, 0.18) 72%, rgba(255, 255, 255, 0) 100%)'
                  : isToDark
                    ? 'radial-gradient(circle, rgba(97, 198, 255, 0.34) 0%, rgba(30, 58, 95, 0.32) 42%, rgba(15, 23, 42, 0.16) 72%, rgba(15, 23, 42, 0) 100%)'
                    : 'radial-gradient(circle, rgba(255, 192, 42, 0.45) 0%, rgba(97, 198, 255, 0.28) 42%, rgba(255, 255, 255, 0.16) 72%, rgba(255, 255, 255, 0) 100%)',
          } as React.CSSProperties
        }
      />
    </div>
  );
};

export const LauncherBackdrop: React.FC<LauncherBackdropProps> = ({
  theme,
  uiTheme = 'simple_to',
  focusedMenu = false,
}) => {
  const isDark = theme === 'dark';
  const isCutePink = uiTheme === 'cute_pink';
  const isWaterColorBlue = uiTheme === 'water_color_blue';
  const isWindowPixels = uiTheme === 'window_pixels';
  // Strict Theme Asset Division: resolve and mount ONLY the active theme's wallpaper
  const activeWallpaper = getActiveLauncherWallpaper(theme, uiTheme);
  const [imgFailed, setImgFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [activeWallpaper]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const bursts: LauncherBurstParticle[] = [];

    const drawComicStar = (x: number, y: number, r: number, alpha: number, color: string) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.strokeStyle = isCutePink
        ? '#B8436A'
        : isWaterColorBlue
          ? '#2D66B5'
          : isWindowPixels
            ? '#3A2C26'
            : '#1C1C1C';
      ctx.lineWidth = isCutePink || isWaterColorBlue ? 1.1 : 1.4;
      ctx.beginPath();
      const spikes = 4;
      for (let i = 0; i < spikes * 2; i++) {
        const radius = i % 2 === 0 ? r : r * 0.42;
        const angle = (i * Math.PI) / spikes;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.93;
        b.vy *= 0.93;
        const progress = b.life / b.maxLife;
        if (progress >= 1) {
          bursts.splice(i, 1);
          continue;
        }
        drawComicStar(b.x, b.y, b.size * (1.25 - progress * 0.5), 1 - progress, b.color);
      }

      if (bursts.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onBurst = (e: Event) => {
      const ce = e as CustomEvent<{ x: number; y: number; color: string; count: number }>;
      const { x, y, color, count } = ce.detail;
      const secondaryColor = isCutePink
        ? '#E8D5FA'
        : isWaterColorBlue
          ? '#FCEEA8'
          : isWindowPixels
            ? '#10A7BD'
            : '#61C6FF';
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 2 + Math.random() * 4.2;
        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 5,
          life: 0,
          maxLife: 26 + Math.random() * 14,
          color: i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? secondaryColor : color,
        });
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('wordfun:launcher-burst', onBurst);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('wordfun:launcher-burst', onBurst);
    };
  }, [isCutePink, isWaterColorBlue, isWindowPixels]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Active Theme-Only Wallpaper Layer */}
      {!imgFailed ? (
        <img
          key={`${uiTheme}-${theme}`}
          src={activeWallpaper}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 animate-fade-in ${
            focusedMenu
              ? isDark
                ? 'scale-[1.03] blur-[3px] brightness-90'
                : 'scale-[1.03] blur-[3px] brightness-95'
              : 'scale-100 blur-0 brightness-100'
          }`}
        />
      ) : (
        <div
          className={`absolute inset-0 w-full h-full ${
            isCutePink
              ? isDark
                ? 'bg-gradient-to-b from-[#1A0E17] via-[#2C1827] to-[#1A0E17]'
                : 'bg-gradient-to-b from-[#E8D5FA] via-[#F7D8EC] to-[#FCEFEF]'
              : isWaterColorBlue
                ? isDark
                  ? 'bg-gradient-to-b from-[#0B1628] via-[#142744] to-[#1E3B63]'
                  : 'bg-gradient-to-b from-[#5FA6EB] via-[#A9D5FA] to-[#EBF5FE]'
                : isWindowPixels
                  ? isDark
                    ? 'bg-gradient-to-b from-[#141633] via-[#1D2047] to-[#141633]'
                    : 'bg-gradient-to-b from-[#C6C4FC] via-[#D6D4FF] to-[#E5E4FF]'
                  : isDark
                    ? 'bg-gradient-to-b from-[#0F172A] via-[#1E3A5F] to-[#0F172A]'
                    : 'bg-gradient-to-b from-[#61C6FF] via-[#BAE6FD] to-[#E0F2FE]'
          }`}
        />
      )}

      {/* Active Theme-Only Animated Atmosphere (inactive theme DOM is never mounted) */}
      {!isDark ? (
        <div className={`absolute inset-0 transition-opacity duration-500 ${focusedMenu ? 'opacity-65' : 'opacity-100'}`}>
          <div
            className="animate-sunbeam-shimmer absolute top-[6%] left-[62%] w-[18vw] h-[82vh] rotate-[16deg]"
            style={
              {
                '--sbdur': '9s',
                '--sbdelay': '0s',
                background: isCutePink
                  ? 'linear-gradient(180deg, rgba(255, 253, 254, 0.42) 0%, rgba(247, 216, 236, 0.24) 55%, rgba(255, 255, 255, 0) 100%)'
                  : isWaterColorBlue
                    ? 'linear-gradient(180deg, rgba(255, 252, 230, 0.48) 0%, rgba(158, 215, 255, 0.24) 55%, rgba(255, 255, 255, 0) 100%)'
                    : isWindowPixels
                      ? 'linear-gradient(180deg, rgba(250, 243, 227, 0.36) 0%, rgba(198, 196, 252, 0.22) 55%, rgba(255, 255, 255, 0) 100%)'
                      : 'linear-gradient(180deg, rgba(255, 248, 205, 0.36) 0%, rgba(255, 192, 42, 0.14) 55%, rgba(255, 255, 255, 0) 100%)',
                filter: 'blur(20px)',
              } as React.CSSProperties
            }
          />

          {LAUNCHER_LIGHT_SHAPES.map((shape, idx) => (
            <svg
              key={`lshape-${idx}`}
              viewBox="0 0 24 24"
              className="absolute animate-launcher-float motion-reduce:animate-none"
              style={
                {
                  left: shape.x,
                  top: shape.y,
                  width: `${shape.size}px`,
                  height: `${shape.size}px`,
                  '--ldur': shape.dur,
                  '--ldelay': shape.delay,
                } as React.CSSProperties
              }
            >
              {isCutePink ? (
                <path
                  d="M12 2 L14.7 9.3 L22 12 L14.7 14.7 L12 22 L9.3 14.7 L2 12 L9.3 9.3 Z"
                  fill={shape.cuteColor}
                  stroke="#E4B6C9"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              ) : isWaterColorBlue ? (
                <path
                  d="M12 2 L14.7 9.3 L22 12 L14.7 14.7 L12 22 L9.3 14.7 L2 12 L9.3 9.3 Z"
                  fill={shape.waterColor}
                  stroke="#4994E5"
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
              ) : isWindowPixels ? (
                <rect
                  x="4"
                  y="4"
                  width="16"
                  height="16"
                  rx="2"
                  fill={shape.pixelColor}
                  stroke="#3A2C26"
                  strokeWidth="2"
                />
              ) : (
                <path
                  d="M12 2L14.9 8.6L22 9.3L16.6 14L18.2 21L12 17.3L5.8 21L7.4 14L2 9.3L9.1 8.6Z"
                  fill={shape.color}
                  stroke="#1C1C1C"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          ))}
        </div>
      ) : (
        <div className={`absolute inset-0 transition-opacity duration-500 ${focusedMenu ? 'opacity-70' : 'opacity-100'}`}>
          {LAUNCHER_DARK_LANTERNS.map((lantern, i) => (
            <div
              key={`llantern-${i}`}
              className="animate-lantern-breathe absolute rounded-full"
              style={
                {
                  left: lantern.x,
                  top: lantern.y,
                  width: `${lantern.size}px`,
                  height: `${lantern.size}px`,
                  '--ldur': lantern.dur,
                  '--ldelay': lantern.delay,
                  background: isCutePink
                    ? 'radial-gradient(circle, rgba(249, 168, 212, 0.30) 0%, rgba(196, 181, 253, 0.14) 48%, rgba(31, 19, 28, 0) 76%)'
                    : isWaterColorBlue
                      ? 'radial-gradient(circle, rgba(252, 238, 168, 0.28) 0%, rgba(88, 166, 245, 0.18) 48%, rgba(13, 26, 45, 0) 76%)'
                      : isWindowPixels
                        ? 'radial-gradient(circle, rgba(245, 199, 88, 0.26) 0%, rgba(16, 167, 189, 0.16) 48%, rgba(20, 22, 51, 0) 76%)'
                        : 'radial-gradient(circle, rgba(255, 192, 42, 0.34) 0%, rgba(255, 107, 53, 0.12) 48%, rgba(15, 23, 42, 0) 76%)',
                } as React.CSSProperties
              }
            />
          ))}

          {LAUNCHER_DARK_STARS.map((star, idx) => (
            <svg
              key={`lstar-${idx}`}
              viewBox="0 0 24 24"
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
                d="M12 1 L14.7 9.3 L23 12 L14.7 14.7 L12 23 L9.3 14.7 L1 12 L9.3 9.3 Z"
                fill={
                  isCutePink
                    ? idx % 2 === 0
                      ? '#FFE79E'
                      : '#FBCFE8'
                    : isWaterColorBlue
                      ? idx % 2 === 0
                        ? '#FCEEA8'
                        : '#9CD1FA'
                      : isWindowPixels
                        ? idx % 2 === 0
                          ? '#F5C758'
                          : '#26B9CE'
                        : '#FFC02A'
                }
              />
            </svg>
          ))}
        </div>
      )}

      {/* Subtle readability scrim */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          isCutePink
            ? isDark
              ? 'bg-[radial-gradient(circle_at_50%_46%,rgba(74,45,68,0.12),rgba(23,13,20,0.46)_86%)]'
              : 'bg-[radial-gradient(circle_at_50%_46%,rgba(255,253,254,0.16),rgba(228,182,201,0.16)_88%)]'
            : isWaterColorBlue
              ? isDark
                ? 'bg-[radial-gradient(circle_at_50%_46%,rgba(30,59,99,0.14),rgba(11,22,40,0.48)_86%)]'
                : 'bg-[radial-gradient(circle_at_50%_46%,rgba(252,254,255,0.14),rgba(73,148,229,0.16)_88%)]'
              : isWindowPixels
                ? isDark
                  ? 'bg-[radial-gradient(circle_at_50%_46%,rgba(40,43,92,0.14),rgba(12,13,34,0.52)_86%)]'
                  : 'bg-[radial-gradient(circle_at_50%_46%,rgba(250,243,227,0.12),rgba(148,144,235,0.18)_88%)]'
                : isDark
                  ? 'bg-[radial-gradient(circle_at_50%_46%,rgba(30,58,95,0.12),rgba(15,23,42,0.52)_86%)]'
                  : 'bg-[radial-gradient(circle_at_50%_46%,rgba(255,255,255,0.12),rgba(14,116,144,0.16)_88%)]'
        }`}
      />

      {/* Launcher-only interactive sparkle burst canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
