// Tiny synthesized WebAudio sounds — no audio files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  unlock() { ensure(); },
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  found(combo = 0) {
    const base = 660 + Math.min(combo, 6) * 60;
    tone(base, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.22, 'sine', 0.16, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.1, 0.14);
  },
  wrong() { tone(180, 0.22, 'square', 0.07, 0, 120); },
  hint() { tone(1180, 0.14, 'sine', 0.12); tone(1560, 0.2, 'sine', 0.1, 0.1); },
  click() { tone(520, 0.07, 'triangle', 0.1); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.16, i * 0.11)); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.17, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.36, 'sine', 0.14, i * 0.16)); },
  tick() { tone(980, 0.05, 'square', 0.045); },
};
