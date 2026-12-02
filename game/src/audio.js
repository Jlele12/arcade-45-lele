// A tiny WebAudio synth: every sound is generated at play time from oscillators, so the
// game ships no audio files and makes no network request. Created lazily on the first
// user gesture (browsers refuse audio before one).

export function createAudio() {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (Ctor) ctx = new Ctor();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /** One blip: an oscillator of `freq` Hz sweeping to `to` over `dur` seconds. */
  function blip(freq, to, dur, type = 'triangle', gainValue = 0.12) {
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), c.currentTime + dur);
    gain.gain.setValueAtTime(gainValue, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    osc.connect(gain).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
  }

  return {
    pickup() { blip(660, 990, 0.09, 'triangle', 0.09); },
    bank(pitch = 1) { blip(330 * pitch, 520 * pitch, 0.16, 'square', 0.1); },
    hit() { blip(220, 60, 0.3, 'sawtooth', 0.16); },
    over() { blip(300, 55, 0.8, 'sawtooth', 0.16); },
    start() { blip(440, 880, 0.2, 'triangle', 0.1); },
  };
}
