// The wave director: when waves begin, which shard patterns each wave unlocks, and where
// every spawn lands. Escalation lives here and nowhere else — read this file to know why
// wave 7 feels different from wave 3.

import { FIELD, PATTERN_WAVES, SHARD, SPARK, WAVE, BEACON } from './config.js';
import { aimAt, edgePoint, dist } from './math.js';
import { makeHunter, makeOrbiter, makeSpear } from './entities.js';

/** Everything time-based the director keeps, in one resettable bundle. */
export function makeDirector(rand) {
  return {
    wave: 1,
    waveClock: 0,
    shardClock: 0,
    sparkClock: 0,
    /** Announcements the HUD shows: "WAVE 3 — HUNTERS" for a moment each wave start. */
    banner: 'WAVE 1',
    bannerClock: 2.5,
    rand,
  };
}

export function stepDirector(d, dt, ship, world) {
  d.waveClock += dt;
  if (d.bannerClock > 0) d.bannerClock -= dt;

  if (d.waveClock >= WAVE.seconds && d.wave < WAVE.max) {
    d.waveClock = 0;
    d.wave += 1;
    const names = { 3: ' — RING BURST', 5: ' — HUNTERS', 7: ' — CROSSFIRE' };
    d.banner = `WAVE ${d.wave}${names[d.wave] ?? ''}`;
    d.bannerClock = 2.5;
  }

  d.sparkClock += dt;
  if (d.sparkClock >= SPARK.spawnInterval && world.sparks.length < SPARK.maxLoose) {
    d.sparkClock = 0;
    spawnSpark(d, world, ship);
  }

  d.shardClock += dt;
  const interval = Math.max(SHARD.minInterval, SHARD.spawnInterval + SHARD.intervalPerWave * (d.wave - 1));
  if (d.shardClock >= interval) {
    d.shardClock = 0;
    spawnShard(d, world, ship);
  }
}

/** Sparks avoid the beacon (free points would be no risk) and the field edges. */
function spawnSpark(d, world, ship) {
  for (let tries = 0; tries < 12; tries += 1) {
    const x = d.rand.range(70, FIELD.width - 70);
    const y = d.rand.range(90, FIELD.height - 70);
    if (dist(x, y, BEACON.x, BEACON.y) > 190 && dist(x, y, ship.x, ship.y) > 60) {
      world.sparks.push({ x, y, radius: SPARK.radius, age: 0, lifetime: SPARK.lifetime, phase: d.rand.range(0, Math.PI * 2) });
      return;
    }
  }
}

function spawnShard(d, world, ship) {
  const wave = d.wave;
  const at = edgePoint(FIELD.width, FIELD.height, 30, d.rand.next);
  // Later in a wave and at higher waves the mix tilts toward the crueler patterns.
  const roll = d.rand.next();
  if (wave >= PATTERN_WAVES.hunters && roll < 0.25 + 0.02 * wave) {
    world.shards.push(makeHunter(at.x, at.y, wave));
    return;
  }
  if (wave >= PATTERN_WAVES.ring && roll < 0.5) {
    // A ring burst: three orbiters dropped around the beacon from one call.
    const base = d.rand.range(0, Math.PI * 2);
    for (let i = 0; i < 2; i += 1) {
      const a = base + (i * Math.PI) / 2;
      world.shards.push(makeOrbiter(BEACON.x + Math.cos(a) * 300, BEACON.y + Math.sin(a) * 300, wave));
    }
    return;
  }
  if (wave >= PATTERN_WAVES.crossfire && roll < 0.68) {
    // Crossfire: two spears from opposite edges aimed to meet near the ship.
    const angle = aimAt(at.x, at.y, ship.x, ship.y);
    world.shards.push(makeSpear(at.x, at.y, angle, wave));
    const mirror = {
      x: FIELD.width - at.x,
      y: FIELD.height - at.y,
    };
    world.shards.push(makeSpear(mirror.x, mirror.y, aimAt(mirror.x, mirror.y, ship.x, ship.y), wave));
    return;
  }
  world.shards.push(makeSpear(at.x, at.y, aimAt(at.x, at.y, BEACON.x, BEACON.y), wave));
}
