// Keyboard bindings: arrows or WASD steer the ship; Enter starts, R restarts, P pauses.
// Every action is level-triggered state the world reads in its own update, so a keypress
// held across a frame is never lost.

import { clamp } from './math.js';

export const ACTION_START = 'start';
export const ACTION_RESTART = 'restart';
export const ACTION_PAUSE = 'pause';

const KEY_ALIASES = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};

export function createInput() {
  const held = new Set();
  const pressed = [];
  const handlers = {
    keydown(event) {
      const axis = KEY_ALIASES[event.code];
      if (axis) {
        held.add(axis);
        event.preventDefault();
        return;
      }
      if (event.code === 'Enter') pressed.push(ACTION_START);
      else if (event.code === 'KeyR') pressed.push(ACTION_RESTART);
      else if (event.code === 'KeyP') pressed.push(ACTION_PAUSE);
    },
    keyup(event) {
      const axis = KEY_ALIASES[event.code];
      if (axis) held.delete(axis);
    },
    blur() {
      held.clear();
    },
  };
  window.addEventListener('keydown', handlers.keydown);
  window.addEventListener('keyup', handlers.keyup);
  window.addEventListener('blur', handlers.blur);

  return {
    /** Unit steering vector, x and y in -1..1, zero when no key is held. */
    steer() {
      let x = 0;
      let y = 0;
      if (held.has('left')) x -= 1;
      if (held.has('right')) x += 1;
      if (held.has('up')) y -= 1;
      if (held.has('down')) y += 1;
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      return { x, y };
    },
    /** Drain the pressed queue: each press is delivered exactly once. */
    drainPressed() {
      const out = pressed.slice();
      pressed.length = 0;
      return out;
    },
    release() {
      window.removeEventListener('keydown', handlers.keydown);
      window.removeEventListener('keyup', handlers.keyup);
      window.removeEventListener('blur', handlers.blur);
    },
  };
}

/** Clamp the ship's intent to the field bounds (kept here so physics stays pure). */
export function clampToField(x, y, radius, width, height) {
  return {
    x: clamp(x, radius, width - radius),
    y: clamp(y, radius, height - radius),
  };
}
