// All sound is synthesised with WebAudio at run time: no audio files,
// no network. A tiny synth for clicks, pickups, the lamp lighting and
// a soft sea ambience loop made of filtered noise.
let ctx = null;
let muted = false;
let ambienceNodes = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  hover() { tone(880, 0.04, 'sine', 0.04); },
  pickup() { tone(523, 0.12, 'sine', 0.14); tone(784, 0.18, 'sine', 0.12, 0.07); },
  unlock() { tone(392, 0.1, 'square', 0.07); tone(587, 0.16, 'square', 0.07, 0.09); },
  pour() { tone(300, 0.35, 'sine', 0.08, 0, 140); },
  strike() { tone(1800, 0.05, 'sawtooth', 0.05); tone(1200, 0.09, 'sawtooth', 0.05, 0.05); },
  light() {
    tone(220, 0.5, 'sine', 0.12, 0, 440);
    tone(330, 0.6, 'sine', 0.1, 0.08, 660);
    tone(440, 0.8, 'sine', 0.1, 0.16, 880);
  },
  crank() { tone(180, 0.22, 'square', 0.06); tone(240, 0.22, 'square', 0.06, 0.18); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'sine', 0.13, i * 0.13));
    tone(1319, 0.9, 'sine', 0.1, 0.55);
  },
  meow() { tone(700, 0.16, 'sawtooth', 0.045, 0, 980); tone(980, 0.2, 'sawtooth', 0.04, 0.14, 620); },
  fail() { tone(220, 0.18, 'sine', 0.08, 0, 160); },
};

export function toggleMute() {
  muted = !muted;
  if (muted) stopAmbience();
  else startAmbience();
  return muted;
}

export function isMuted() { return muted; }

// Gentle sea ambience: looped filtered noise, very quiet.
export function startAmbience() {
  const ac = audio();
  if (!ac || muted || ambienceNodes) return;
  const len = ac.sampleRate * 3;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03; // brown-ish, soft
    data[i] = last * 2.2;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const g = ac.createGain();
  g.gain.value = 0.05;
  // Slow swell, like waves.
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
  lfo.start();
  ambienceNodes = { src, lfo };
}

export function stopAmbience() {
  if (!ambienceNodes) return;
  try { ambienceNodes.src.stop(); ambienceNodes.lfo.stop(); } catch { /* already stopped */ }
  ambienceNodes = null;
}
