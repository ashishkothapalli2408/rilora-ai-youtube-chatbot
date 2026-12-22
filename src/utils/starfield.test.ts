import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAR_LAYERS,
  STARFIELD_MARGIN,
  computeStarOpacity,
  createStars,
  dampParallax,
  pickStarCount,
  stepStars,
  wrapCoordinate,
} from './starfield';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('createStars populates far, mid, and near layers with distinct drift and parallax scales', () => {
  const stars = createStars(1440, 900, 150, makeSeededRng(42));
  assert.equal(stars.length, 150);

  const far = stars.filter((s) => s.layer === 'far');
  const mid = stars.filter((s) => s.layer === 'mid');
  const near = stars.filter((s) => s.layer === 'near');

  assert.ok(far.length > 0 && mid.length > 0 && near.length > 0);
  assert.equal(STAR_LAYERS.length, 3);
  assert.ok(far[0].parallaxFactor < mid[0].parallaxFactor);
  assert.ok(mid[0].parallaxFactor < near[0].parallaxFactor);
  assert.ok(far[0].driftSpeed < near[0].driftSpeed);
});

test('wrapCoordinate wraps drifting stars seamlessly across edges with margin', () => {
  const max = 900;
  const wrappedTop = wrapCoordinate(-STARFIELD_MARGIN - 5, max, STARFIELD_MARGIN);
  assert.ok(wrappedTop > max, `expected wrapped value above ${max}, got ${wrappedTop}`);

  const wrappedBottom = wrapCoordinate(max + STARFIELD_MARGIN + 10, max, STARFIELD_MARGIN);
  assert.ok(wrappedBottom < 0, `expected wrapped value below 0, got ${wrappedBottom}`);
});

test('stepStars drifts stars upward and advances twinkle phase without gaps', () => {
  const stars = createStars(1000, 600, 10, makeSeededRng(7));
  const initialY = stars.map((s) => s.y);
  const initialPhase = stars.map((s) => s.twinklePhase);

  stepStars(stars, 1000, 600, 0.05);

  for (let i = 0; i < stars.length; i++) {
    assert.notEqual(stars[i].y, initialY[i]);
    assert.notEqual(stars[i].twinklePhase, initialPhase[i]);
    assert.ok(stars[i].y >= -STARFIELD_MARGIN && stars[i].y <= 600 + STARFIELD_MARGIN);
  }
});

test('dampParallax smoothly eases toward pointer and returns toward center on leave', () => {
  const toward = dampParallax({ x: 0, y: 0 }, { x: 1, y: -0.5 }, 0.05, 4.2);
  assert.ok(toward.x > 0 && toward.x < 1);
  assert.ok(toward.y < 0 && toward.y > -0.5);

  const returning = dampParallax({ x: 0.8, y: -0.6 }, { x: 0, y: 0 }, 0.08, 4.2);
  assert.ok(returning.x < 0.8 && returning.x > 0);
  assert.ok(returning.y > -0.6 && returning.y < 0);
});

test('computeStarOpacity twinkles smoothly and freezes steady when prefers-reduced-motion is enabled', () => {
  const [star] = createStars(800, 600, 1, makeSeededRng(99));
  const reducedA = computeStarOpacity({ ...star, twinklePhase: 0 }, true);
  const reducedB = computeStarOpacity({ ...star, twinklePhase: Math.PI / 2 }, true);
  assert.equal(reducedA, reducedB);

  const activeLow = computeStarOpacity({ ...star, twinklePhase: (3 * Math.PI) / 2 }, false);
  const activeHigh = computeStarOpacity({ ...star, twinklePhase: Math.PI / 2 }, false);
  assert.ok(activeHigh > activeLow);
});

test('pickStarCount scales smoothly between mobile and desktop bounds', () => {
  const mobile = pickStarCount(390, 844);
  const desktop = pickStarCount(1440, 900);
  assert.ok(mobile >= 70 && mobile < desktop);
  assert.ok(desktop <= 185);
});
