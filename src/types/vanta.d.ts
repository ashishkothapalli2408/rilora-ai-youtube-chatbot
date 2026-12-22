declare module 'vanta/dist/vanta.birds.min' {
  import type * as THREE from 'three';

  export interface VantaBirdsOptions {
    el: HTMLElement | string;
    THREE?: typeof THREE;
    mouseControls?: boolean;
    touchControls?: boolean;
    gyroControls?: boolean;
    minHeight?: number;
    minWidth?: number;
    scale?: number;
    scaleMobile?: number;
    backgroundColor?: number;
    backgroundAlpha?: number;
    color1?: number;
    color2?: number;
    colorMode?: 'lerp' | 'variance' | 'lerpGradient' | 'varianceGradient';
    birdSize?: number;
    wingSpan?: number;
    speedLimit?: number;
    separation?: number;
    alignment?: number;
    cohesion?: number;
    quantity?: number;
  }

  export interface VantaBirdsInstance {
    options: VantaBirdsOptions;
    renderer?: {
      setPixelRatio?: (ratio: number) => void;
      dispose?: () => void;
      forceContextLoss?: () => void;
    } | null;
    setOptions: (options: Partial<VantaBirdsOptions>) => void;
    resize: () => void;
    restart: () => void;
    destroy: () => void;
  }

  export default function BIRDS(options: VantaBirdsOptions): VantaBirdsInstance;
}
