// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints the result.
// Four screens: title, play, paused, over. R restarts from anywhere mid-run instantly.
//
// ?seed=N fixes the tide pattern. ?shot=start|play|late|bankdemo|end stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './math.js';
import { createWorld, EVENT_BANK, EVENT_HIT, EVENT_OVER, EVENT_PICKUP, resetWorld, stepWorld } from './world.js';
import { ACTION_PAUSE, ACTION_RESTART, ACTION_START, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function playEvents(events) {
  for (const event of events) {
    if (event === EVENT_PICKUP) audio.pickup();
    else if (event === EVENT_BANK) audio.bank(1 + Math.random() * 0.4);
    else if (event === EVENT_HIT) audio.hit();
    else if (event === EVENT_OVER) audio.over();
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput();
  let screen = 'title';
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    for (const action of input.drainPressed()) {
      if (action === ACTION_START && screen === 'title') {
        resetWorld(world);
        audio.start();
      } else if (action === ACTION_RESTART && (screen === 'over' || screen === 'play' || screen === 'paused')) {
        resetWorld(world); // one keypress, one new run — nothing else in between
        audio.start();
      } else if (action === ACTION_PAUSE && (screen === 'play' || screen === 'paused')) {
        screen = screen === 'play' ? 'paused' : 'play';
      }
    }
    if (world.state === 'play') {
      accumulator += elapsed;
      while (accumulator >= STEP && world.state === 'play') {
        accumulator -= STEP;
        playEvents(stepWorld(world, input.steer(), STEP));
      }
    }
    screen = world.state === 'over' ? 'over' : screen === 'paused' ? 'paused' : world.state;
    renderer.draw(world, screen, best);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
