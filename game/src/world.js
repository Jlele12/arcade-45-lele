// The rulebook: the world state, one fixed step of play, and every event it raises.
// A step reads the ship's steer, moves everything, then resolves pickups, banking,
// hits and escapes in that order, pushing named events the main loop turns into sound.

import { BEACON, DARE_MULTIPLIER, DARE_RADIUS, FIELD, LIVES, SHIP, SPARK_VALUE } from './config.js';
import { dist } from './math.js';
import { makeShip, shardEscaped, stepShip, stepShard, stepSpark } from './entities.js';
import { makeDirector, stepDirector } from './waves.js';

export const EVENT_PICKUP = 'pickup';
export const EVENT_BANK = 'bank';
export const EVENT_HIT = 'hit';
export const EVENT_OVER = 'over';
export const EVENT_WAVE = 'wave';

export function createWorld(rand) {
  return {
    state: 'title', // title | play | paused | over
    ship: makeShip(),
    sparks: [],
    shards: [],
    score: 0,
    banked: 0,
    lives: LIVES,
    wave: 1,
    best: 0,
    rand,
    director: makeDirector(rand),
    shake: 0,
    bankProgress: 0,
    floating: [], // rising score numbers
  };
}

/** Back to wave 1, three lives, an empty field — the instant restart needs nothing else. */
export function resetWorld(world) {
  world.ship = makeShip();
  world.sparks.length = 0;
  world.shards.length = 0;
  world.floating.length = 0;
  world.score = 0;
  world.banked = 0;
  world.lives = LIVES;
  world.wave = 1;
  world.shake = 0;
  world.bankProgress = 0;
  world.director = makeDirector(world.rand);
  world.state = 'play';
}

export function stepWorld(world, steer, dt) {
  const events = [];
  if (world.state !== 'play') return events;

  stepShip(world.ship, steer, dt, FIELD);
  const d = world.director;
  stepDirector(d, dt, world.ship, world);
  const waveBefore = d.wave;
  world.wave = d.wave;
  if (d.wave !== waveBefore) events.push(EVENT_WAVE);

  // Sparks: pick one up by touching it (unless already full).
  for (let i = world.sparks.length - 1; i >= 0; i -= 1) {
    const spark = world.sparks[i];
    if (!stepSpark(spark, dt)) { world.sparks.splice(i, 1); continue; }
    if (world.ship.carrying < SHIP.maxCarried
      && dist(spark.x, spark.y, world.ship.x, world.ship.y) < spark.radius + world.ship.radius) {
      world.sparks.splice(i, 1);
      world.ship.carrying += 1;
      events.push(EVENT_PICKUP);
    }
  }

  // Banking: hold position inside the beacon ring; each banked spark pays 10 × wave,
  // and banking any spark while a shard is within DARE_RADIUS triples the whole payout.
  if (world.ship.carrying > 0 && dist(world.ship.x, world.ship.y, BEACON.x, BEACON.y) < BEACON.radius) {
    world.bankProgress += dt;
    if (world.bankProgress >= BEACON.bankTime) {
      world.bankProgress = 0;
      const dare = nearestShardDist(world) < DARE_RADIUS;
      const gain = world.ship.carrying * SPARK_VALUE * d.wave * (dare ? DARE_MULTIPLIER : 1);
      world.score += gain;
      world.banked += world.ship.carrying;
      world.floating.push({
        x: BEACON.x, y: BEACON.y - 70, text: `+${gain}${dare ? ' DARE!' : ''}`,
        life: 1.1, dare,
      });
      world.ship.carrying = 0;
      events.push(EVENT_BANK);
    }
  } else {
    world.bankProgress = 0;
  }

  // Shards: move, hit the ship, or escape.
  for (let i = world.shards.length - 1; i >= 0; i -= 1) {
    const shard = world.shards[i];
    stepShard(shard, world.ship, dt, FIELD);
    if (shardEscaped(shard)) { world.shards.splice(i, 1); continue; }
    if (world.ship.invuln <= 0
      && dist(shard.x, shard.y, world.ship.x, world.ship.y) < shard.radius + world.ship.radius) {
      world.shards.splice(i, 1);
      world.lives -= 1;
      world.ship.invuln = SHIP.invulnerable;
      world.ship.carrying = 0; // a hit spills everything you carried
      world.shake = 0.4;
      events.push(EVENT_HIT);
      if (world.lives <= 0) {
        world.state = 'over';
        if (world.score > world.best) world.best = world.score;
        events.push(EVENT_OVER);
      }
    }
  }

  for (let i = world.floating.length - 1; i >= 0; i -= 1) {
    const f = world.floating[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) world.floating.splice(i, 1);
  }
  if (world.shake > 0) world.shake -= dt;

  return events;
}

function nearestShardDist(world) {
  let best = Infinity;
  for (const s of world.shards) {
    const v = dist(s.x, s.y, BEACON.x, BEACON.y);
    if (v < best) best = v;
  }
  return best;
}
