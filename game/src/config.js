// Every tuning number and colour of ION TIDE in one place. The playfield is a fixed
// 1280x720 logical area the renderer scales to the window, so no rule depends on screen size.
//
// The one rule: catch SPARKS, carry them to the BEACON to bank their value. The more you
// carry, the brighter you burn and the harder the shards home in — greed pays, greed kills.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const SHIP = {
  radius: 13,
  speed: 330,
  /** Each carried spark slows the ship by this much (speed - slowPerSpark * carried). */
  slowPerSpark: 22,
  minSpeed: 180,
  invulnerable: 2.0,
  maxCarried: 5,
};

export const BEACON = {
  x: FIELD.width / 2,
  y: FIELD.height / 2,
  radius: 46,
  /** Spent inside the beacon ring banking sparks, in seconds. */
  bankTime: 0.45,
};

export const SPARK = {
  radius: 9,
  lifetime: 11,
  /** At most this many sparks lie on the field at once. */
  maxLoose: 4,
  spawnInterval: 1.9,
};

export const SHARD = {
  radius: 12,
  baseSpeed: 95,
  speedPerWave: 26,
  spawnInterval: 1.5,
  intervalPerWave: -0.11,
  minInterval: 0.45,
  /** Shards die when they pass this far beyond the beacon. */
  killRadius: 560,
  /** Shards home this much harder per spark the ship carries (0..1 of full steering). */
  homingPerSpark: 0.28,
};

/** Seconds of play per wave; speeds, counts and patterns stop growing at WAVE.max. */
export const WAVE = { seconds: 18, max: 12 };

/** Patterns unlocked as waves climb: straight spears, then ring bursts, then homing hunters. */
export const PATTERN_WAVES = { spears: 1, ring: 3, hunters: 5, crossfire: 7 };

export const LIVES = 3;
export const SPARK_VALUE = 10;
export const DARE_RADIUS = 150;
export const DARE_MULTIPLIER = 3;

export const PALETTE = {
  backdrop: '#0b0e18',
  grid: '#141a2c',
  beacon: '#38f0c8',
  beaconCore: '#d9fff4',
  ship: '#ffd23f',
  shipGlow: '#ff9f1c',
  spark: '#f5e663',
  shard: '#ff4f6d',
  hunter: '#ff8552',
  orbiter: '#c86bff',
  text: '#eef1f5',
  muted: '#7f8aa6',
  danger: '#ff4f6d',
  panel: 'rgba(11, 14, 24, 0.82)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const BEST_KEY = 'ion-tide-best';
