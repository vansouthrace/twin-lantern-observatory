// audio.js — tiny WebAudio synth for Twin Lantern Observatory.
// No audio files: every sound is a few oscillators with soft envelopes,
// like a music box in a quiet observatory.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }

// One bell-like note: fundamental plus a quiet octave, exponential decay.
function bell(freq, when, length, volume, type) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, t0 + length);
  gain.connect(ac.destination);
  const osc = ac.createOscillator();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  osc.connect(gain);
  osc.start(t0); osc.stop(t0 + length + 0.05);
  const overtone = ac.createOscillator();
  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(freq * 2, t0);
  const og = ac.createGain();
  og.gain.setValueAtTime(volume * 0.35, t0);
  og.gain.exponentialRampToValueAtTime(0.0008, t0 + length * 0.55);
  overtone.connect(og); og.connect(ac.destination);
  overtone.start(t0); overtone.stop(t0 + length);
}

export function playClick() { bell(880, 0, 0.14, 0.08, 'triangle'); }

// A soft two-note chime when a scene opens, like a lantern being lit.
export function playSceneOpen() {
  if (!ctx) return; // never create audio before a user gesture
  bell(523.25, 0, 0.6, 0.1);
  bell(783.99, 0.16, 0.7, 0.09);
}

export function playCorrect(streak) {
  const base = 659.25 * Math.pow(1.0594631, Math.min(streak || 0, 7));
  bell(base, 0, 0.5, 0.16);
  bell(base * 1.5, 0.07, 0.55, 0.13);
  bell(base * 2, 0.14, 0.6, 0.1);
}

export function playWrong() {
  bell(196, 0, 0.34, 0.14, 'triangle');
  bell(185, 0.09, 0.4, 0.12, 'triangle');
}

export function playHint() {
  bell(1174.66, 0, 0.4, 0.1);
  bell(1567.98, 0.12, 0.5, 0.09);
  bell(2093, 0.24, 0.55, 0.07);
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
  notes.forEach(function (freq, i) { bell(freq, i * 0.13, 0.85, 0.15); });
  bell(261.63, 0, 1.6, 0.08, 'triangle');
  bell(392, 0.26, 1.5, 0.07, 'triangle');
}

export function playLose() {
  bell(392, 0, 0.5, 0.12, 'triangle');
  bell(329.63, 0.18, 0.6, 0.11, 'triangle');
  bell(261.63, 0.38, 0.9, 0.11, 'triangle');
}
