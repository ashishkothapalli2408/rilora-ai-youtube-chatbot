import { useEffect, useRef } from 'react';
import {
  DARK_STAR_COLORS,
  LIGHT_STAR_COLORS,
  STARFIELD_MARGIN,
  computeStarOpacity,
  createStars,
  dampParallax,
  pickStarCount,
  stepStars,
  wrapCoordinate,
  type Star,
  type Vec2,
} from '../utils/starfield';

function readIsDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.classList.contains('dark') ||
    document.body.classList.contains('dark-theme')
  );
}

export function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    let reducedMotion = motionQuery?.matches ?? false;
    let isDark = readIsDarkTheme();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars: Star[] = [];
    let rafId = 0;
    let lastTime = 0;

    // Normalized pointer offsets in [-1, 1]
    const targetParallax: Vec2 = { x: 0, y: 0 };
    let currentParallax: Vec2 = { x: 0, y: 0 };

    const initCanvas = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width, height, pickStarCount(width, height));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const palette = isDark ? DARK_STAR_COLORS : LIGHT_STAR_COLORS;
      const offsetX = reducedMotion ? 0 : currentParallax.x;
      const offsetY = reducedMotion ? 0 : currentParallax.y;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const px = wrapCoordinate(
          star.x + offsetX * star.parallaxFactor,
          width,
          STARFIELD_MARGIN
        );
        const py = wrapCoordinate(
          star.y + offsetY * star.parallaxFactor,
          height,
          STARFIELD_MARGIN
        );

        // Skip drawing stars currently in the offscreen wrap margin
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) {
          continue;
        }

        const alpha = computeStarOpacity(star, reducedMotion);
        const rgb = palette[star.colorIndex] ?? palette[0];

        // Subtle halo on near/mid stars for soft atmospheric depth
        if (star.layer !== 'far') {
          ctx.beginPath();
          ctx.arc(px, py, star.radius * (star.layer === 'near' ? 2.6 : 1.9), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${(alpha * (isDark ? 0.22 : 0.14)).toFixed(3)})`;
          ctx.fill();
        }

        // Core star disc
        ctx.beginPath();
        ctx.arc(px, py, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // Delicate 4-point sparkle glint on bright near-layer stars
        if (star.hasGlint && alpha > (isDark ? 0.72 : 0.62)) {
          const arm = star.radius * 3.1;
          ctx.strokeStyle = `rgba(${rgb}, ${(alpha * (isDark ? 0.52 : 0.36)).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(px - arm, py);
          ctx.lineTo(px + arm, py);
          ctx.moveTo(px, py - arm);
          ctx.lineTo(px, py + arm);
          ctx.stroke();
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (reducedMotion) {
        currentParallax = { x: 0, y: 0 };
        drawFrame();
        rafId = 0;
        return;
      }

      const dt = lastTime ? (now - lastTime) / 1000 : 1 / 60;
      lastTime = now;

      currentParallax = dampParallax(currentParallax, targetParallax, dt, 3.8);
      stepStars(stars, width, height, dt, STARFIELD_MARGIN);
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      stopLoop();
      if (reducedMotion) {
        currentParallax = { x: 0, y: 0 };
        targetParallax.x = 0;
        targetParallax.y = 0;
        drawFrame();
        return;
      }
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      const nx = width > 0 ? (event.clientX / width) * 2 - 1 : 0;
      const ny = height > 0 ? (event.clientY / height) * 2 - 1 : 0;
      targetParallax.x = Math.max(-1, Math.min(1, nx));
      targetParallax.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      targetParallax.x = 0;
      targetParallax.y = 0;
    };

    const handleWindowMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) {
        handlePointerLeave();
      }
    };

    const handleResize = () => {
      initCanvas();
      drawFrame();
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      startLoop();
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = readIsDarkTheme();
      if (nextDark !== isDark) {
        isDark = nextDark;
        drawFrame();
      }
    });

    initCanvas();
    startLoop();

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointercancel', handlePointerLeave, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('mouseout', handleWindowMouseOut);
    window.addEventListener('blur', handlePointerLeave);
    motionQuery?.addEventListener?.('change', handleReducedMotionChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      stopLoop();
      themeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointercancel', handlePointerLeave);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('mouseout', handleWindowMouseOut);
      window.removeEventListener('blur', handlePointerLeave);
      motionQuery?.removeEventListener?.('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <div
      data-testid="starfield-wrapper"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-[100vh] w-[100vw] overflow-hidden bg-gradient-to-b from-[#EFF6FF] via-[#FAFAFA] to-[#F3F6FB] dark:from-[#0E1A33] dark:via-[#090D16] dark:to-[#0B1222]"
    >
      <canvas
        ref={canvasRef}
        data-testid="starfield-canvas"
        className="pointer-events-none block h-full w-full"
      />
    </div>
  );
}
