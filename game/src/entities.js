// The entities: the ship, sparks, and the three shard kinds (spear, hunter, orbiter).
// Plain data plus step functions — no state hides in a class; the world owns every array.

import { FIELD, SHARD, SHIP, BEACON, SPARK } from './config.js';
import { aimAt, clamp, dist, TAU } from './math.js';

export function makeShip() {
  return {
    x: BEACON.x,
    y: BEACON.y + 180,
    radius: SHIP.radius,
    carrying: 0,
    invuln: 0,
    bankTimer: 0,
    trail: [],
  };
}

export function makeSpark(x, y, age = 0) {
  return { x, y, radius: SPARK.radius, age, lifetime: SPARK.lifetime, phase: Math.random() * TAU };
}

/** A spear flies straight through the field along the angle it was born with. */
export function makeSpear(x, y, angle, wave) {
  return {
    kind: 'spear', x, y,
    angle,
    speed: SHARD.baseSpeed + SHARD.speedPerWave * (wave - 1),
    radius: SHARD.radius,
    spin: Math.random() * TAU,
    homing: 0,
  };
}

/** A hunter steers toward the ship each frame; more carried sparks, the truer it aims. */
export function makeHunter(x, y, wave) {
  return {
    kind: 'hunter', x, y,
    angle: aimAt(x, y, BEACON.x, BEACON.y),
    speed: (SHARD.baseSpeed + SHARD.speedPerWave * (wave - 1)) * 0.82,
    radius: SHARD.radius + 2,
    spin: 0,
    homing: 1,
  };
}

/** An orbiter circles the beacon at a fixed radius, slowly tightening — area denial. */
export function makeOrbiter(x, y, wave) {
  const start = Math.atan2(y - BEACON.y, x - BEACON.x);
  return {
    kind: 'orbiter', x, y,
    angle: start,
    orbit: dist(x, y, BEACON.x, BEACON.y),
    orbitSpeed: (Math.random() < 0.5 ? 1 : -1) * (0.5 + 0.06 * wave),
    speed: 14 + 3 * wave,
    radius: SHARD.radius,
    spin: 0,
    homing: 0,
  };
}

/** One fixed step of a shard. `pull` is 0..1 extra homing from the ship's carried sparks. */
export function stepShard(shard, ship, dt, field) {
  if (shard.kind === 'orbiter') {
    shard.angle += shard.orbitSpeed * dt;
    shard.orbit = Math.max(BEACON.radius + 30, shard.orbit - shard.speed * dt);
    shard.x = BEACON.x + Math.cos(shard.angle) * shard.orbit;
    shard.y = BEACON.y + Math.sin(shard.angle) * shard.orbit;
    return;
  }
  if (shard.homing > 0 && ship && !ship.dead) {
    const want = aimAt(shard.x, shard.y, ship.x, ship.y);
    const steerTotal = clamp(shard.homing + SHARD.homingPerSpark * ship.carrying, 0, 1.6);
    let diff = ((want - shard.angle + Math.PI * 3) % TAU) - Math.PI;
    shard.angle += clamp(diff, -steerTotal * dt, steerTotal * dt);
  }
  shard.x += Math.cos(shard.angle) * shard.speed * dt;
  shard.y += Math.sin(shard.angle) * shard.speed * dt;
  shard.spin += dt * 3;
}

/** True when a shard has left play and should be recycled. */
export function shardEscaped(shard, killRadius = SHARD.killRadius) {
  if (shard.kind === 'orbiter') return false;
  return shard.x < -killRadius || shard.x > FIELD.width + killRadius
    || shard.y < -killRadius || shard.y > FIELD.height + killRadius;
}

export function shipSpeed(ship) {
  return Math.max(SHIP.minSpeed, SHIP.speed - SHIP.slowPerSpark * ship.carrying);
}

export function stepShip(ship, steer, dt, field) {
  const speed = shipSpeed(ship);
  ship.x = clamp(ship.x + steer.x * speed * dt, ship.radius, field.width - ship.radius);
  ship.y = clamp(ship.y + steer.y * speed * dt, ship.radius, field.height - ship.radius);
  if (ship.invuln > 0) ship.invuln -= dt;
  ship.trail.push({ x: ship.x, y: ship.y, life: 0.35 });
  if (ship.trail.length > 24) ship.trail.shift();
  for (const t of ship.trail) t.life -= dt;
  while (ship.trail.length > 0 && ship.trail[0].life <= 0) ship.trail.shift();
}

/** Sparks pulse; an expired spark fades out of play. */
export function stepSpark(spark, dt) {
  spark.age += dt;
  spark.phase += dt * 3;
  return spark.age < spark.lifetime;
}

export { FIELD };
