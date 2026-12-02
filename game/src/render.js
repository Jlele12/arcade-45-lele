// The HUD: score top-left, wave top-centre, lives top-right — exactly the corners a
// cabinet game reads at a glance — plus carried-spark pips under the ship's side and
// the banking meter on the beacon. One draw call per frame, no DOM.

import { BEACON, DARE_RADIUS, FIELD, FONT, PALETTE } from './config.js';

function drawText(ctx, text, x, y, size, colour, align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `700 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(text, x, y);
}

/** The dim pattern grid behind everything: a static sweep of tide lines. */
function drawBackdrop(ctx) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= FIELD.width; x += 80) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FIELD.height);
  }
  for (let y = 0; y <= FIELD.height; y += 80) {
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
  }
  ctx.stroke();
}

function drawBeacon(ctx, world) {
  const pulse = 1 + 0.05 * Math.sin(world.wave * 0.8 + performance.now() / 300);
  const dare = world.state === 'play' && nearestShardNear(world) < DARE_RADIUS;
  ctx.save();
  ctx.strokeStyle = dare ? PALETTE.danger : PALETTE.beacon;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(BEACON.x, BEACON.y, BEACON.radius * pulse, 0, Math.PI * 2);
  ctx.stroke();
  // The banking meter: a ring that fills while the ship holds inside.
  if (world.bankProgress > 0) {
    ctx.strokeStyle = PALETTE.beaconCore;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(BEACON.x, BEACON.y, BEACON.radius * pulse + 10, -Math.PI / 2,
      -Math.PI / 2 + (world.bankProgress / BEACON.bankTime) * Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = dare ? PALETTE.danger : PALETTE.beaconCore;
  ctx.beginPath();
  ctx.arc(BEACON.x, BEACON.y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function nearestShardNear(world) {
  let best = Infinity;
  for (const s of world.shards) {
    const v = Math.hypot(s.x - BEACON.x, s.y - BEACON.y);
    if (v < best) best = v;
  }
  return best;
}

function drawShip(ctx, world) {
  const ship = world.ship;
  if (ship.invuln > 0 && Math.floor(ship.invuln * 10) % 2 === 0) return; // blink while invulnerable
  ctx.save();
  ctx.translate(ship.x, ship.y);
  // Trail.
  for (const t of ship.trail) {
    ctx.globalAlpha = Math.max(0, t.life / 0.35) * 0.35;
    ctx.fillStyle = PALETTE.shipGlow;
    ctx.beginPath();
    ctx.arc(t.x - ship.x, t.y - ship.y, ship.radius * 0.5 * (t.life / 0.35), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The carried sparks orbit the ship — the eye reads the greed at a glance.
  for (let i = 0; i < ship.carrying; i += 1) {
    const a = (i / ship.carrying) * Math.PI * 2 + performance.now() / 400;
    ctx.fillStyle = PALETTE.spark;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 26, Math.sin(a) * 26, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ship;
  ctx.strokeStyle = PALETTE.shipGlow;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -ship.radius - 4);
  ctx.lineTo(ship.radius, ship.radius);
  ctx.lineTo(-ship.radius, ship.radius);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSparks(ctx, world) {
  for (const spark of world.sparks) {
    const fade = spark.age > spark.lifetime - 2 ? (spark.lifetime - spark.age) / 2 : 1;
    const r = spark.radius * (1 + 0.12 * Math.sin(spark.phase));
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, fade);
    ctx.translate(spark.x, spark.y);
    ctx.rotate(spark.phase * 0.4);
    ctx.fillStyle = PALETTE.spark;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawShards(ctx, world) {
  for (const shard of world.shards) {
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(shard.kind === 'orbiter' ? shard.angle : shard.angle + Math.PI / 2 + shard.spin * 0.3);
    ctx.fillStyle = shard.kind === 'hunter' ? PALETTE.hunter : shard.kind === 'orbiter' ? PALETTE.orbiter : PALETTE.shard;
    ctx.beginPath();
    ctx.moveTo(0, -shard.radius * 1.4);
    ctx.lineTo(shard.radius, shard.radius);
    ctx.lineTo(-shard.radius, shard.radius);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawFloating(ctx, world) {
  for (const f of world.floating) {
    ctx.globalAlpha = Math.min(1, f.life);
    drawText(ctx, f.text, f.x, f.y, f.dare ? 30 : 24, f.dare ? PALETTE.danger : PALETTE.beaconCore, 'center');
    ctx.globalAlpha = 1;
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    canvas.width = canvas.clientWidth * window.devicePixelRatio;
    canvas.height = canvas.clientHeight * window.devicePixelRatio;
  }
  window.addEventListener('resize', resize);
  resize();

  /** Paint one frame: `screen` is 'title' | 'play' | 'paused' | 'over'. */
  function draw(world, screen, best) {
    ctx.save();
    ctx.setTransform(
      (canvas.width / FIELD.width), 0, 0,
      (canvas.height / FIELD.height), 0, 0,
    );
    const shake = world.shake > 0 ? world.shake * 14 : 0;
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawBackdrop(ctx);
    drawBeacon(ctx, world);
    if (screen === 'play' || screen === 'paused' || screen === 'over') {
      drawSparks(ctx, world);
      drawShards(ctx, world);
      drawShip(ctx, world);
      drawFloating(ctx, world);
      drawHud(ctx, world);
    }
    if (screen === 'title') drawTitle(ctx, best);
    else if (screen === 'paused') drawOverlay(ctx, 'PAUSED', 'Press P to resume');
    else if (screen === 'over') drawOver(ctx, world, best);
    ctx.restore();
  }
  return { draw };
}

function drawHud(ctx, world) {
  drawText(ctx, `SCORE ${String(world.score).padStart(6, '0')}`, 24, 18, 30, PALETTE.text);
  drawText(ctx, `WAVE ${world.wave}`, FIELD.width / 2, 18, 30, PALETTE.text, 'center');
  // Lives as ship glyphs in the top-right corner.
  ctx.save();
  for (let i = 0; i < world.lives; i += 1) {
    const x = FIELD.width - 32 - i * 34;
    ctx.fillStyle = PALETTE.ship;
    ctx.beginPath();
    ctx.moveTo(x, 20);
    ctx.lineTo(x + 13, 48);
    ctx.lineTo(x - 13, 48);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (world.director.bannerClock > 0) {
    ctx.globalAlpha = Math.min(1, world.director.bannerClock);
    drawText(ctx, world.director.banner, FIELD.width / 2, 150, 42, PALETTE.beacon, 'center');
    ctx.globalAlpha = 1;
  }
  // Carry status, bottom-left: pips per spark carried.
  drawText(ctx, 'CARRY', 24, FIELD.height - 46, 16, PALETTE.muted);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i < world.ship.carrying ? PALETTE.spark : PALETTE.grid;
    ctx.beginPath();
    ctx.arc(96 + i * 24, FIELD.height - 38, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  drawText(ctx, 'hold in the ring to bank · bank near shards for DARE ×3', FIELD.width / 2, FIELD.height - 30, 15, PALETTE.muted, 'center');
}

function drawOverlay(ctx, title, line) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawText(ctx, title, FIELD.width / 2, 250, 64, PALETTE.text, 'center');
  drawText(ctx, line, FIELD.width / 2, 350, 22, PALETTE.muted, 'center');
}

function drawTitle(ctx, best) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawText(ctx, 'ION TIDE', FIELD.width / 2, 190, 92, PALETTE.beacon, 'center');
  drawText(ctx, 'catch sparks · carry them to the beacon · bank to score', FIELD.width / 2, 320, 24, PALETTE.text, 'center');
  drawText(ctx, 'the more you carry, the harder the tide hunts you', FIELD.width / 2, 360, 20, PALETTE.muted, 'center');
  drawText(ctx, 'bank while shards are close for DARE ×3', FIELD.width / 2, 396, 20, PALETTE.danger, 'center');
  if (best > 0) drawText(ctx, `BEST ${best}`, FIELD.width / 2, 450, 26, PALETTE.spark, 'center');
  drawText(ctx, 'ARROWS or WASD to move · ENTER to start', FIELD.width / 2, 510, 22, PALETTE.text, 'center');
}

function drawOver(ctx, world, best) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawText(ctx, 'GAME OVER', FIELD.width / 2, 200, 72, PALETTE.danger, 'center');
  drawText(ctx, `FINAL SCORE ${world.score}`, FIELD.width / 2, 310, 40, PALETTE.text, 'center');
  drawText(ctx, `wave ${world.wave} · ${world.banked} sparks banked`, FIELD.width / 2, 370, 22, PALETTE.muted, 'center');
  drawText(ctx, `BEST ${Math.max(best, world.score)}`, FIELD.width / 2, 410, 26, PALETTE.spark, 'center');
  drawText(ctx, 'R to play again · instantly', FIELD.width / 2, 470, 22, PALETTE.beacon, 'center');
}
