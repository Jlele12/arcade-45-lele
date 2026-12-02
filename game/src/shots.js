// Screenshot staging: ?shot=start|play|late|end (with &seed=N) stages a scene instead of
// running the loop, paints it twice, and sets window.__shotReady so the shot script knows
// the frame is on screen. Keeps every screenshot a real render of the game's own code.

export function stageShot(name, world) {
  const bankGain = (n) => n * 10 * 3; // three sparks banked on wave 3
  switch (name) {
    case 'start': {
      world.state = 'title';
      return { screen: 'title', best: 1240 };
    }
    case 'play': {
      world.state = 'play';
      world.wave = 3;
      world.director.wave = 3;
      world.director.banner = 'WAVE 3 — RING BURST';
      world.director.bannerClock = 2.5;
      world.score = 640;
      world.banked = 21;
      world.ship.x = 430;
      world.ship.y = 300;
      world.ship.carrying = 3;
      world.sparks.push(
        { x: 780, y: 220, radius: 9, age: 2, lifetime: 11, phase: 0.6 },
        { x: 950, y: 480, radius: 9, age: 5, lifetime: 11, phase: 2.1 },
      );
      world.shards.push(
        { kind: 'spear', x: 620, y: 120, angle: Math.PI / 2, speed: 147, radius: 12, spin: 0.4, homing: 0 },
        { kind: 'orbiter', x: 920, y: 360, angle: 0, orbit: 210, orbitSpeed: 0.68, speed: 32, radius: 12, spin: 0, homing: 0 },
        { kind: 'orbiter', x: 360, y: 360, angle: Math.PI, orbit: 210, orbitSpeed: -0.68, speed: 32, radius: 12, spin: 0, homing: 0 },
      );
      return { screen: 'play', best: 1240 };
    }
    case 'late': {
      world.state = 'play';
      world.wave = 6;
      world.director.wave = 6;
      world.director.banner = 'WAVE 6 — HUNTERS';
      world.director.bannerClock = 2.5;
      world.score = 2870;
      world.banked = 64;
      world.lives = 2;
      world.ship.x = 700;
      world.ship.y = 520;
      world.ship.carrying = 4;
      world.sparks.push({ x: 1120, y: 300, radius: 9, age: 1, lifetime: 11, phase: 1.2 });
      world.shards.push(
        { kind: 'hunter', x: 900, y: 200, angle: Math.PI / 3, speed: 221, radius: 14, spin: 0, homing: 1 },
        { kind: 'hunter', x: 260, y: 600, angle: -Math.PI / 5, speed: 221, radius: 14, spin: 0, homing: 1 },
        { kind: 'spear', x: 100, y: 140, angle: Math.PI / 4, speed: 251, radius: 12, spin: 1.1, homing: 0 },
        { kind: 'orbiter', x: 640, y: 220, angle: -Math.PI / 2, orbit: 150, orbitSpeed: 0.86, speed: 44, radius: 12, spin: 0, homing: 0 },
      );
      return { screen: 'play', best: 3100 };
    }
    case 'end': {
      world.state = 'over';
      world.score = 4380;
      world.banked = 97;
      world.wave = 8;
      return { screen: 'over', best: 4380 };
    }
    case 'bankdemo': {
      // banking the last spark inside a dare window (a hunter closing in)
      world.state = 'play';
      world.wave = 4;
      world.director.wave = 4;
      world.score = 990 + bankGain(3);
      world.banked = 33;
      world.ship.x = 640;
      world.ship.y = 360;
      world.ship.carrying = 2;
      world.bankProgress = 0.3;
      world.floating.push({ x: 640, y: 280, text: '+180 DARE!', life: 1.1, dare: true });
      world.shards.push(
        { kind: 'hunter', x: 760, y: 260, angle: Math.PI, speed: 203, radius: 14, spin: 0, homing: 1 },
        { kind: 'spear', x: 520, y: 520, angle: -Math.PI / 3, speed: 173, radius: 12, spin: 0.8, homing: 0 },
      );
      return { screen: 'play', best: 1500 };
    }
    default:
      return { screen: 'title', best: 0 };
  }
}
