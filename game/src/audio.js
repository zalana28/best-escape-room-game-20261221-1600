// Tiny WebAudio synth for The Night Archivist's Study: clicks, thunks, the
// keypad beep, the dial ratchet and the unlock chime. No audio files — every
// sound is a few oscillators, created lazily on the first user gesture so
// browsers never block it.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, { type = "sine", dur = 0.12, gain = 0.08, slideTo = null, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst({ dur = 0.08, gain = 0.05, delay = 0, lowpass = 900 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, { type: "triangle", dur: 0.05, gain: 0.04 }); },
  pickup() { tone(523, { dur: 0.1, gain: 0.06 }); tone(784, { dur: 0.14, gain: 0.06, delay: 0.07 }); },
  drawer() { noiseBurst({ dur: 0.22, gain: 0.05, lowpass: 500 }); },
  screws() { for (let i = 0; i < 4; i++) tone(180 + i * 40, { type: "square", dur: 0.05, gain: 0.025, delay: i * 0.11 }); },
  keypadBeep() { tone(1046, { type: "square", dur: 0.07, gain: 0.03 }); },
  denied() { tone(196, { type: "square", dur: 0.16, gain: 0.05 }); tone(147, { type: "square", dur: 0.22, gain: 0.05, delay: 0.13 }); },
  dialTick() { noiseBurst({ dur: 0.03, gain: 0.035, lowpass: 2400 }); },
  dialSet() { tone(392, { type: "triangle", dur: 0.1, gain: 0.07 }); noiseBurst({ dur: 0.05, gain: 0.04, lowpass: 1200 }); },
  unlock() {
    noiseBurst({ dur: 0.07, gain: 0.07, lowpass: 700 });
    tone(440, { dur: 0.12, gain: 0.06, delay: 0.05 });
    tone(659, { dur: 0.12, gain: 0.06, delay: 0.14 });
    tone(880, { dur: 0.24, gain: 0.07, delay: 0.23 });
  },
  creak() { tone(110, { type: "sawtooth", dur: 0.7, gain: 0.025, slideTo: 82 }); noiseBurst({ dur: 0.5, gain: 0.02, lowpass: 400 }); },
  escape() { [523, 659, 784, 1046].forEach((f, i) => tone(f, { dur: 0.32, gain: 0.07, delay: i * 0.13 })); },
  catPurr() { for (let i = 0; i < 6; i++) tone(58, { type: "triangle", dur: 0.09, gain: 0.05, delay: i * 0.11 }); },
};
