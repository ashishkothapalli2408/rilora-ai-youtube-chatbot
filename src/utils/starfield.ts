export type StarLayerName = 'far' | 'mid' | 'near';

export interface StarLayerConfig {
  name: StarLayerName;
  radiusMin: number;
  radiusMax: number;
  driftSpeed: number; // pixels per second upward
  twinkleSpeedMin: number; // radians per second
  twinkleSpeedMax: number;
  parallaxFactor: number; // max pixel shift at edge of viewport
  alphaMin: number;
  alphaMax: number;
  countRatio: number;
  hasGlint: boolean;
}

export interface Star {
  x: number;
  y: number;
  radius: number;
  layer: StarLayerName;
  driftSpeed: number;
  twinkleSpeed: number;
  twinklePhase: number;
  parallaxFactor: number;
  alphaMin: number;
  alphaMax: number;
  colorIndex: number;
  hasGlint: boolean;
}

export interface Vec2 {
  x: number;
  y: number;
}

export const STARFIELD_MARGIN = 48;

export const STAR_LAYERS: readonly StarLayerConfig[] = [
  {
    name: 'far',
    radiusMin: 0.75,
    radiusMax: 1.35,
    driftSpeed: 6,
    twinkleSpeedMin: 0.65,
    twinkleSpeedMax: 1.35,
    parallaxFactor: 10,
    alphaMin: 0.22,
    alphaMax: 0.56,
    countRatio: 0.52,
    hasGlint: false,
  },
  {
    name: 'mid',
    radiusMin: 1.25,
    radiusMax: 2.05,
    driftSpeed: 12,
    twinkleSpeedMin: 1.05,
    twinkleSpeedMax: 2.0,
    parallaxFactor: 24,
    alphaMin: 0.36,
    alphaMax: 0.78,
    countRatio: 0.32,
    hasGlint: false,
  },
  {
    name: 'near',
    radiusMin: 1.85,
    radiusMax: 2.95,
    driftSpeed: 21,
    twinkleSpeedMin: 1.45,
    twinkleSpeedMax: 2.65,
    parallaxFactor: 42,
    alphaMin: 0.52,
    alphaMax: 0.96,
    countRatio: 0.16,
    hasGlint: true,
  },
] as const;

export const LIGHT_STAR_COLORS: readonly string[] = [
  '37, 99, 235',   // Cobalt primary (#2563EB)
  '67, 56, 202',   // Tertiary indigo (#4338CA)
  '59, 130, 246',  // Sky cobalt (#3B82F6)
  '5, 150, 105',   // Priority emerald accent (#059669)
] as const;

export const DARK_STAR_COLORS: readonly string[] = [
  '248, 250, 252', // Crisp starlight white (#F8FAFC)
  '219, 234, 254', // Cool blue-white (#DBEAFE)
  '147, 197, 253', // Bright cobalt (#93C5FD)
  '110, 231, 183', // Soft emerald accent (#6EE7B7)
] as const;

export function pickStarCount(width: number, height: number): number {
  const area = Math.max(width, 320) * Math.max(height, 320);
  // Scales gracefully from ~75 stars on mobile to ~175 on large desktop screens
  return Math.max(70, Math.min(185, Math.round(area / 8200)));
}

function pickLayer(t: number): StarLayerConfig {
  let acc = 0;
  for (const layer of STAR_LAYERS) {
    acc += layer.countRatio;
    if (t <= acc) return layer;
  }
  return STAR_LAYERS[STAR_LAYERS.length - 1];
}

export function createStars(
  width: number,
  height: number,
  count: number,
  rng: () => number = Math.random,
  margin: number = STARFIELD_MARGIN
): Star[] {
  const spanX = width + margin * 2;
  const spanY = height + margin * 2;
  const stars: Star[] = [];

  for (let i = 0; i < count; i++) {
    const layer = pickLayer(rng());
    const r = rng();
    const tSpeed = rng();
    // Bias mostly toward first 3 colors with ~14% emerald accent stars
    const colorRoll = rng();
    const colorIndex = colorRoll > 0.86 ? 3 : Math.floor(rng() * 3);

    stars.push({
      x: rng() * spanX - margin,
      y: rng() * spanY - margin,
      radius: layer.radiusMin + r * (layer.radiusMax - layer.radiusMin),
      layer: layer.name,
      driftSpeed: layer.driftSpeed * (0.85 + rng() * 0.35),
      twinkleSpeed:
        layer.twinkleSpeedMin + tSpeed * (layer.twinkleSpeedMax - layer.twinkleSpeedMin),
      twinklePhase: rng() * Math.PI * 2,
      parallaxFactor: layer.parallaxFactor,
      alphaMin: layer.alphaMin,
      alphaMax: layer.alphaMax,
      colorIndex,
      hasGlint: layer.hasGlint && rng() > 0.45,
    });
  }

  return stars;
}

export function wrapCoordinate(value: number, max: number, margin: number = STARFIELD_MARGIN): number {
  const span = Math.max(1, max + margin * 2);
  let shifted = (value + margin) % span;
  if (shifted < 0) shifted += span;
  return shifted - margin;
}

export function stepStars(
  stars: Star[],
  width: number,
  height: number,
  dtSeconds: number,
  margin: number = STARFIELD_MARGIN
): void {
  const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    s.y = wrapCoordinate(s.y - s.driftSpeed * dt, height, margin);
    s.twinklePhase = (s.twinklePhase + s.twinkleSpeed * dt) % (Math.PI * 2);
  }
}

export function dampParallax(current: Vec2, target: Vec2, dtSeconds: number, smoothing = 4.2): Vec2 {
  const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
  const factor = 1 - Math.exp(-smoothing * dt);
  return {
    x: current.x + (target.x - current.x) * factor,
    y: current.y + (target.y - current.y) * factor,
  };
}

export function computeStarOpacity(star: Star, reducedMotion: boolean): number {
  if (reducedMotion) {
    return (star.alphaMin + star.alphaMax) * 0.52;
  }
  const wave = 0.5 + 0.5 * Math.sin(star.twinklePhase);
  // Subtle eased blink curve so stars shimmer smoothly rather than flashing harshly
  const eased = wave * wave * (3 - 2 * wave);
  return star.alphaMin + eased * (star.alphaMax - star.alphaMin);
}
