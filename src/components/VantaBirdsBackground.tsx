import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import BIRDS, { type VantaBirdsInstance } from 'vanta/dist/vanta.birds.min';

const LIGHT_PALETTE = {
  backgroundColor: 0xfafafa,
  color1: 0x2563eb, // Brand cobalt primary
  color2: 0x059669, // Brand emerald priority accent
} as const;

const DARK_PALETTE = {
  backgroundColor: 0x090d16,
  color1: 0x60a5fa, // Crisp bright cobalt for dark slate
  color2: 0x34d399, // Bright emerald priority accent for dark slate
} as const;

function readIsDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.classList.contains('dark') ||
    document.body.classList.contains('dark-theme')
  );
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function VantaBirdsBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const vantaRef = useRef<VantaBirdsInstance | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let currentIsDark = readIsDarkTheme();

    const destroyEffect = () => {
      const instance = vantaRef.current;
      vantaRef.current = null;
      if (!instance) return;
      try {
        instance.renderer?.dispose?.();
        instance.renderer?.forceContextLoss?.();
      } catch {
        // Ignore WebGL cleanup errors on already-lost contexts
      }
      try {
        instance.destroy();
      } catch {
        // Ignore teardown errors if DOM node already detached
      }
    };

    const resolveBirdsFactory = () => {
      const mod = BIRDS as unknown as
        | ((opts: Parameters<typeof BIRDS>[0]) => VantaBirdsInstance)
        | { default?: (opts: Parameters<typeof BIRDS>[0]) => VantaBirdsInstance };
      if (typeof mod === 'function') return mod;
      if (mod && typeof mod.default === 'function') return mod.default;
      return null;
    };

    const mountEffect = (isDark: boolean) => {
      destroyEffect();
      const createBirds = resolveBirdsFactory();
      if (!createBirds) return;
      (window as unknown as { THREE?: typeof THREE }).THREE = THREE;

      const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
      try {
        const instance = createBirds({
          el: container,
          THREE,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200,
          minWidth: 200,
          scale: 1,
          scaleMobile: 1,
          backgroundColor: palette.backgroundColor,
          backgroundAlpha: 0,
          color1: palette.color1,
          color2: palette.color2,
          colorMode: 'lerpGradient',
          birdSize: 1.15,
          wingSpan: 22,
          speedLimit: 3,
          separation: 78,
          alignment: 22,
          cohesion: 12,
          quantity: 3,
        });
        if (isSoftwareGl) {
          instance.renderer?.setPixelRatio?.(1);
        }
        vantaRef.current = instance;
      } catch (err) {
        // Fallback gracefully to the CSS brand gradient backdrop if WebGL is unavailable
        console.warn('[VantaBirds] Fallback to static background:', err);
        vantaRef.current = null;
      }
    };

    mountEffect(currentIsDark);

    const handleWindowResize = () => {
      try {
        vantaRef.current?.resize();
      } catch {
        // Ignore resize errors during teardown
      }
    };
    window.addEventListener('resize', handleWindowResize);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleWindowResize)
        : null;
    resizeObserver?.observe(container);

    const themeObserver = new MutationObserver(() => {
      const nextIsDark = readIsDarkTheme();
      if (nextIsDark !== currentIsDark) {
        currentIsDark = nextIsDark;
        const instance = vantaRef.current;
        if (instance) {
          const palette = nextIsDark ? DARK_PALETTE : LIGHT_PALETTE;
          try {
            instance.setOptions({
              backgroundColor: palette.backgroundColor,
              backgroundAlpha: 0,
              color1: palette.color1,
              color2: palette.color2,
            });
            instance.restart();
          } catch {
            mountEffect(nextIsDark);
          }
        } else {
          mountEffect(nextIsDark);
        }
      }
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      destroyEffect();
    };
  }, []);

  return (
    <div
      data-testid="vanta-birds-wrapper"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-[100vh] w-[100vw] overflow-hidden bg-gradient-to-b from-[#EFF6FF] via-[#FAFAFA] to-[#F3F6FB] dark:from-[#0E1A33] dark:via-[#090D16] dark:to-[#0B1222]"
    >
      <div
        ref={containerRef}
        data-testid="vanta-birds-bg"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#FAFAFA]/28 dark:bg-[#090D16]/26" />
    </div>
  );
}
