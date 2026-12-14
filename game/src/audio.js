// Tiny WebAudio synth for Twin Lanterns: no assets, every sound is oscillators.

let ctx = null;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when, slideTo) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + (when || 0);
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  unlock() { ac(); },
  found(combo) {
    const base = 620 + Math.min(combo, 8) * 45;
    tone(base, 0.16, 'sine', 0.14);
    tone(base * 1.5, 0.22, 'sine', 0.11, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.07, 0.14);
  },
  wrong() {
    tone(180, 0.22, 'sawtooth', 0.07, 0, 110);
    tone(120, 0.26, 'square', 0.045, 0.03, 80);
  },
  hint() {
    tone(880, 0.18, 'triangle', 0.1);
    tone(1174, 0.24, 'triangle', 0.09, 0.1);
  },
  clear() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.11));
  },
  win() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.36, 'triangle', 0.12, i * 0.13));
  },
  over() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'sine', 0.11, i * 0.16));
  },
};
