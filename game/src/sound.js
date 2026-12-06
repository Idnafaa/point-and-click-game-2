// Procedural sound for The Lighthouse Keeper's Last Night (second telling).
// Every effect is synthesised with WebAudio — oscillators and filtered
// noise — so the game needs no audio files and stays fully offline. The
// audio context is built lazily on the first click, the way browsers want.

class SoundBank {
  constructor() {
    this.ctx = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    return this.ctx;
  }

  // One oscillator note: frequency, length, wave shape, loudness, an
  // optional delay, and an optional slide to another frequency.
  note(freq, dur, wave, vol, delay = 0, slide = null) {
    const a = this.ensure();
    if (!a) return;
    const t0 = a.currentTime + delay;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide !== null) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // A burst of filtered noise: the raw material of steps, rain, thunder.
  burst(dur, vol, cutoff, delay = 0) {
    const a = this.ensure();
    if (!a) return;
    const t0 = a.currentTime + delay;
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    src.buffer = buf;
    const filter = a.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(filter).connect(g).connect(a.destination);
    src.start(t0);
  }

  tick() { this.note(740, 0.05, 'triangle', 0.07); }
  stride() { this.burst(0.06, 0.04, 420); }
  take() { this.note(587, 0.08, 'sine', 0.11); this.note(880, 0.11, 'sine', 0.11, 0.06); }
  wrong() { this.note(147, 0.16, 'square', 0.045); }
  unlock() { this.note(262, 0.08, 'square', 0.06); this.note(175, 0.09, 'square', 0.06, 0.09); this.note(784, 0.15, 'triangle', 0.09, 0.18); }
  glug() { this.burst(0.6, 0.14, 700); this.burst(0.6, 0.08, 1500, 0.12); }
  mew() { this.note(580, 0.26, 'sawtooth', 0.045, 0, 920); this.note(920, 0.22, 'sawtooth', 0.035, 0.28, 520); }
  ropeSwing() { this.burst(0.35, 0.09, 600); this.note(196, 0.32, 'sine', 0.05, 0, 294); }
  strike() { this.burst(0.07, 0.18, 3200); this.note(1320, 0.05, 'square', 0.05, 0.02); }
  rumble() { this.burst(1.3, 0.2, 120); this.burst(0.9, 0.12, 80, 0.22); }
  creak() { this.burst(0.16, 0.09, 280); this.note(132, 0.18, 'triangle', 0.06, 0.02, 88); }
  gull() { this.note(1180, 0.18, 'sine', 0.035, 0, 1560); this.note(1560, 0.14, 'sine', 0.03, 0.2, 1100); }
  fanfare() {
    this.note(440, 0.15, 'triangle', 0.11);
    this.note(554, 0.15, 'triangle', 0.11, 0.13);
    this.note(659, 0.15, 'triangle', 0.11, 0.26);
    this.note(880, 0.32, 'triangle', 0.13, 0.39);
    this.note(1108, 0.48, 'sine', 0.09, 0.55);
  }
}

export const sfx = new SoundBank();
