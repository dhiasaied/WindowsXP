import { TUNES, tuneLength } from '../data/tunes.js';

export const BANDS = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];
export const PRESETS = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  Bass: [8, 7, 5, 2, 0, 0, 0, 0, 0, 0],
  Treble: [0, 0, 0, 0, 0, 2, 5, 7, 8, 8],
  Radio: [-12, -9, -3, 3, 6, 5, 0, -8, -12, -12],
  Club: [0, 2, 5, 5, 4, 2, 0, 0, 0, 0],
};

const freq = (m) => 440 * 2 ** ((m - 69) / 12);
const AHEAD = 0.18;

/** One audio graph for the whole site: sequencer, ten-band equaliser, analyser and system sounds. */
class Sound {
  ctx = null;
  listeners = new Set();
  state = { track: 0, playing: false, position: 0, volume: 0.7, balance: 0, gains: PRESETS.Flat, eqOn: true, shuffle: false, repeat: true, muted: false };

  subscribe = (fn) => { this.listeners.add(fn); return () => this.listeners.delete(fn); };
  get = () => this.state;
  set(patch) { this.state = { ...this.state, ...patch }; this.listeners.forEach((f) => f()); }

  wake() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      const c = (this.ctx = new Ctx());
      this.input = c.createGain();
      this.filters = BANDS.map((f) => {
        const b = c.createBiquadFilter();
        b.type = 'peaking';
        b.frequency.value = f;
        b.Q.value = 1.1;
        return b;
      });
      this.music = c.createGain();
      this.pan = c.createStereoPanner();
      this.analyser = c.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.75;
      this.bins = new Uint8Array(this.analyser.frequencyBinCount);
      this.master = c.createGain();
      const limit = c.createDynamicsCompressor();
      [this.input, ...this.filters, this.music, this.pan, this.analyser, this.master, limit, c.destination]
        .reduce((a, b) => (a.connect(b), b));
      this.noise = c.createBuffer(1, c.sampleRate / 2, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.applyMix();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  applyMix() {
    if (!this.ctx) return;
    const { volume, balance, gains, eqOn, muted } = this.state;
    const t = this.ctx.currentTime;
    this.music.gain.setTargetAtTime(volume * volume, t, 0.02);
    this.pan.pan.setTargetAtTime(balance, t, 0.02);
    this.master.gain.setTargetAtTime(muted ? 0 : 0.9, t, 0.02);
    this.filters.forEach((f, i) => f.gain.setTargetAtTime(eqOn ? gains[i] : 0, t, 0.03));
  }

  mix(patch) { this.set(patch); this.applyMix(); }

  voice(out, kind, midi, when, len, vol) {
    const c = this.ctx;
    const g = c.createGain();
    g.connect(out);
    const osc = (type, f, detune = 0) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f, when);
      o.detune.value = detune;
      return o;
    };
    const run = (o, to, end) => { o.connect(to); o.start(when); o.stop(end); return o; };
    const env = (attack, hold, release) => {
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + attack);
      g.gain.setValueAtTime(vol, when + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, when + attack + hold + release);
      return when + attack + hold + release + 0.02;
    };
    const low = (f) => { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.connect(g); return b; };
    const f = freq(midi);
    if (kind === 'pad') {
      const end = env(0.25, Math.max(0, len - 0.25), 0.5);
      const b = low(900);
      run(osc('sawtooth', f, -7), b, end);
      run(osc('sawtooth', f, 7), b, end);
    } else if (kind === 'bass') {
      const end = env(0.008, len * 0.5, 0.18);
      run(osc('triangle', f), g, end);
    } else if (kind === 'pluck') {
      const end = env(0.004, 0, 0.25 + len);
      run(osc('triangle', f), low(2600), end);
    } else if (kind === 'lead') {
      const end = env(0.01, len * 0.6, 0.12);
      run(osc('square', f), low(1800), end);
    } else if (kind === 'bell') {
      const end = env(0.004, 0, 1.1);
      run(osc('sine', f), g, end);
      run(osc('sine', f * 2.01), g, end);
    } else if (kind === 'kick') {
      const end = env(0.002, 0, 0.22);
      const o = run(osc('sine', 130), g, end);
      o.frequency.exponentialRampToValueAtTime(42, when + 0.14);
    } else {
      const end = env(0.001, 0, kind === 'hat' ? 0.05 : 0.16);
      const n = c.createBufferSource();
      n.buffer = this.noise;
      const b = c.createBiquadFilter();
      b.type = 'highpass';
      b.frequency.value = kind === 'hat' ? 7500 : 1400;
      b.connect(g);
      run(n, b, end);
    }
  }

  play(track = this.state.track, from) {
    if (!this.wake()) return;
    const start = from ?? (track === this.state.track ? this.state.position : 0);
    this.halt();
    const tune = TUNES[track];
    const step = 60 / tune.bpm / 4;
    this.bus = this.ctx.createGain();
    this.bus.connect(this.input);
    let next = Math.ceil(start / step - 1e-6);
    const origin = this.ctx.currentTime + 0.06 - next * step;
    this.origin = origin;
    const total = tune.bars * 16;
    const tick = () => {
      const now = this.ctx.currentTime;
      while (next < total && origin + next * step < now + AHEAD) {
        const bar = (next / 16) | 0;
        const chord = tune.chords[bar % tune.chords.length];
        for (const [k, n, len, vol] of tune.notes(next % 16, chord, bar)) this.voice(this.bus, k, n, Math.max(now, origin + next * step), len * step, vol);
        next++;
      }
      const position = Math.max(0, now - origin);
      if (position >= tuneLength(tune)) this.ended();
      else if (Math.abs(position - this.state.position) > 0.2) this.set({ position });
    };
    this.timer = setInterval(tick, 40);
    this.set({ track, playing: true, position: next * step });
    tick();
  }

  halt() {
    clearInterval(this.timer);
    if (this.bus) {
      const b = this.bus;
      b.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
      setTimeout(() => b.disconnect(), 200);
      this.bus = null;
    }
  }

  pause() {
    if (!this.state.playing) return;
    const position = Math.max(0, this.ctx.currentTime - this.origin);
    this.halt();
    this.set({ playing: false, position });
  }

  toggle() { if (this.state.playing) this.pause(); else this.play(); }
  stop() { this.halt(); this.set({ playing: false, position: 0 }); }

  seek(position) {
    if (this.state.playing) this.play(this.state.track, position);
    else this.set({ position });
  }

  skip(dir) {
    const { track, shuffle, playing } = this.state;
    const n = TUNES.length;
    const next = shuffle ? (track + 1 + Math.floor(Math.random() * (n - 1))) % n : (track + dir + n) % n;
    if (playing) this.play(next, 0);
    else this.set({ track: next, position: 0 });
  }

  ended() {
    const last = !this.state.shuffle && this.state.track === TUNES.length - 1;
    if (last && !this.state.repeat) this.stop();
    else this.skip(1);
  }

  /** 0..1 loudness for the speaker cones. */
  level() {
    if (!this.state.playing || !this.analyser) return 0;
    this.analyser.getByteFrequencyData(this.bins);
    return (this.bins[1] + this.bins[2] + this.bins[3]) / 765;
  }

  spectrum() {
    if (!this.analyser || !this.state.playing) return null;
    this.analyser.getByteFrequencyData(this.bins);
    return this.bins;
  }

  /** Short interface sounds, all synthesised. */
  cue(name) {
    if (!this.wake()) return;
    const t = this.ctx.currentTime + 0.02;
    const p = (k, m, at, len, v) => this.voice(this.master, k, m, t + at, len, v);
    if (name === 'startup') {
      [[55, 0], [62, 0.12], [67, 0.26], [71, 0.42], [74, 0.62], [79, 0.95]].forEach(([m, d]) => p('bell', m, d, 1, 0.14));
      [43, 50, 59].forEach((m) => p('pad', m, 0.1, 1.6, 0.07));
    } else if (name === 'shutdown') {
      [[74, 0], [67, 0.18], [62, 0.36], [55, 0.58]].forEach(([m, d]) => p('bell', m, d, 1, 0.13));
    } else if (name === 'ding') {
      p('bell', 76, 0, 1, 0.16);
      p('bell', 81, 0.08, 1, 0.1);
    } else if (name === 'boom') {
      p('kick', 30, 0, 1, 0.9);
      p('snare', 30, 0, 1, 0.4);
    } else if (name === 'key') p('hat', 60, 0, 1, 0.16);
    else if (name === 'click') p('hat', 60, 0, 1, 0.08);
    else if (name === 'tray') {
      p('lead', 34, 0, 0.35, 0.05);
      p('hat', 60, 0.5, 1, 0.15);
    }
  }
}

export const sound = new Sound();
