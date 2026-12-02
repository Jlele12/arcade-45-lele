// Small vector and geometry helpers shared by the physics and the wave director.

export const TAU = Math.PI * 2;

export function dist(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.hypot(dx, dy);
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** A point just outside the field edge, on a random side, for spawning shards. */
export function edgePoint(width, height, margin, rand) {
  const side = Math.floor(rand() * 4);
  if (side === 0) return { x: rand() * width, y: -margin };
  if (side === 1) return { x: width + margin, y: rand() * height };
  if (side === 2) return { x: rand() * width, y: height + margin };
  return { x: -margin, y: rand() * height };
}

/** Aim from a point at a target. */
export function aimAt(x, y, tx, ty) {
  return Math.atan2(ty - y, tx - x);
}

/** Seeded pseudo-random generator so a seed reproduces a run exactly (screenshots, fairness). */
export function createRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return { next, range: (lo, hi) => lo + next() * (hi - lo), pick: (xs) => xs[Math.floor(next() * xs.length)] };
}
