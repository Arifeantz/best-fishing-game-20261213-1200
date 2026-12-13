// Synthesized estuary sound: no audio files, just WebAudio oscillators and noise.
// Water laps under everything; each event in the day has its own small voice.
let ctx = null;
let master = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startWater();
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buf;
}

function startWater() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(3);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function splash(vol = 0.2, dur = 0.35, freq = 900) {
  if (!ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start();
}

export function playEvent(type, data = {}) {
  if (!ctx) return;
  switch (type) {
    case 'cast': tone(300, 0.28, 'sine', 0.06, 720); splash(0.12, 0.3, 1100); break;
    case 'nibble': tone(660, 0.07, 'sine', 0.05); break;
    case 'bite': splash(0.3, 0.45, 800); tone(880, 0.16, 'triangle', 0.2, 1320); break;
    case 'hook': tone(220, 0.2, 'triangle', 0.18, 440); splash(0.22, 0.4, 700); break;
    case 'run': tone(180, 0.5, 'sawtooth', 0.05, 120); break;
    case 'rest': tone(520, 0.14, 'sine', 0.1, 780); break;
    case 'snap': tone(1400, 0.1, 'square', 0.12, 200); splash(0.18, 0.3, 600); break;
    case 'escape': splash(0.2, 0.5, 500); tone(400, 0.4, 'sine', 0.1, 160); break;
    case 'stolen': tone(500, 0.3, 'sine', 0.09, 240); break;
    case 'scare': splash(0.14, 0.3, 900); break;
    case 'caught': {
      const base = 523 + (data.rarity || 1) * 60;
      [0, 4, 7, 12].forEach((semi, i) => tone(base * Math.pow(2, semi / 12), 0.22, 'triangle', 0.16, null, i * 0.09));
      splash(0.25, 0.5, 650);
      break;
    }
    case 'sell': [988, 1319, 1568].forEach((f, i) => tone(f, 0.14, 'square', 0.06, null, i * 0.07)); break;
    case 'buy': tone(784, 0.12, 'triangle', 0.14); tone(1047, 0.18, 'triangle', 0.14, null, 0.1); break;
    case 'dayover': [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, null, i * 0.16)); break;
    default: break;
  }
}
