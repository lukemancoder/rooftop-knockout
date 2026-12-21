'use strict';
// ── Maths ───────────────────────────────────────────────────────────────────
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const sign = v => v < 0 ? -1 : 1;
const easeOut = t => 1 - (1 - t) ** 3;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

// ── Colour ──────────────────────────────────────────────────────────────────
const _rgb = new Map(), _mix = new Map();
function rgb(hex) {
  let c = _rgb.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    _rgb.set(hex, c = [n >> 16 & 255, n >> 8 & 255, n & 255]);
  }
  return c;
}
const toHex = (r, g, b) => '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
function mix(a, b, t) {
  const k = a + b + t;
  let c = _mix.get(k);
  if (!c) {
    const x = rgb(a), y = rgb(b);
    _mix.set(k, c = toHex(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)));
  }
  return c;
}
const light = (c, t) => mix(c, '#ffffff', t);
const dark = (c, t) => mix(c, '#0a0618', t);
const rgba = (hex, a) => { const c = rgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
function hueShift(hex, deg) {
  let [r, g, b] = rgb(hex).map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d < .02) return hex;
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = ((h * 60 + deg) % 360 + 360) % 360;
  const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return toHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

// ── Input ───────────────────────────────────────────────────────────────────
const Keys = { down: new Set(), latch: new Set() };
// Each player's four action keys form a 2x2 square: R T / F G and I O / K L.
const SCHEMES = [
  { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', jump: 'Space', atk: 'KeyF', spc: 'KeyG', grd: 'KeyR', sig: 'KeyT' },
  { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', jump: 'Enter', atk: 'KeyK', spc: 'KeyL', grd: 'KeyI', sig: 'KeyO' },
];
addEventListener('keydown', e => {
  if (!e.repeat) { Keys.down.add(e.code); Keys.latch.add(e.code); }
});
addEventListener('keyup', e => Keys.down.delete(e.code));
addEventListener('blur', () => Keys.down.clear());

const newInput = () => ({ x: 0, y: 0, jump: false, atk: false, spc: false, grd: false, sig: false });
function readKeys(inp, s) {
  const k = c => Keys.down.has(c) || Keys.latch.has(c);
  if (k(s.l)) inp.x -= 1;
  if (k(s.r)) inp.x += 1;
  if (k(s.u)) { inp.y -= 1; inp.jump = true; }
  if (k(s.d)) inp.y += 1;
  for (const b of ['jump', 'atk', 'spc', 'grd', 'sig']) if (k(s[b])) inp[b] = true;
}
const getPads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);
function readPad(inp, p) {
  const b = i => p.buttons[i] && p.buttons[i].pressed;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  if (Math.abs(ax) > .28) inp.x += ax;
  if (Math.abs(ay) > .35) inp.y += ay;
  if (b(14)) inp.x -= 1;
  if (b(15)) inp.x += 1;
  if (b(12)) inp.y -= 1;
  if (b(13)) inp.y += 1;
  if (b(0)) inp.jump = true;
  if (b(2)) inp.atk = true;
  if (b(1)) inp.spc = true;
  if (b(3)) inp.sig = true;
  if (b(4) || b(5) || b(6) || b(7)) inp.grd = true;
}
// Human number `n` of `total`. Spare keyboards go to player 1; if there are
// fewer pads than people, the pads go to the last players.
function readHuman(n, total) {
  const inp = newInput(), pads = getPads();
  if (n < 2) readKeys(inp, SCHEMES[n]);
  if (n === 0 && Touch.on) { inp.x += Touch.x; inp.y += Touch.y; }
  if (total === 1) readKeys(inp, SCHEMES[1]);
  const off = Math.max(0, total - pads.length);
  if (pads[n - off]) readPad(inp, pads[n - off]);
  inp.x = clamp(inp.x, -1, 1); inp.y = clamp(inp.y, -1, 1);
  return inp;
}

// ── Audio: everything is synthesised, there are no sound files ──────────────
const Snd = {
  ac: null, muted: false, musicOn: null, step: 0, next: 0,
  init() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume(); return; }
    const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
    this.master = ac.createGain();
    this.master.gain.value = this.muted ? 0 : .55;
    const comp = ac.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(ac.destination);
    this.sfx = ac.createGain(); this.sfx.connect(this.master);
    this.mus = ac.createGain(); this.mus.gain.value = .3; this.mus.connect(this.master);
    const len = ac.sampleRate, buf = this.noise = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.next = ac.currentTime + .1;
    setInterval(() => this.tickMusic(), 60);
  },
  toggle() {
    this.muted = !this.muted;
    if (this.ac) this.master.gain.setTargetAtTime(this.muted ? 0 : .55, this.ac.currentTime, .03);
  },
  tone(type, f0, f1, dur, vol, when = 0, out = this.sfx) {
    if (!this.ac) return;
    const t = this.ac.currentTime + when, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .006);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  },
  hiss(f0, f1, q, dur, vol, when = 0, type = 'bandpass', out = this.sfx) {
    if (!this.ac) return;
    const t = this.ac.currentTime + when, s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.ac.createGain();
    s.buffer = this.noise; s.loop = true;
    b.type = type; b.Q.value = q;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(out); s.start(t, rand(.8)); s.stop(t + dur + .02);
  },
  play(n, p = 1) {
    if (!this.ac) return;
    switch (n) {
      case 'whoosh': this.hiss(500 * p, 2200 * p, 1.2, .14, .16); break;
      case 'hit': this.hiss(2600, 300, .8, .1, .5); this.tone('square', 260 * p, 70, .1, .16); break;
      case 'heavy': this.hiss(3000, 120, .5, .24, .8); this.tone('sine', 190, 38, .34, .9); this.tone('sawtooth', 320, 50, .16, .22); break;
      case 'jump': this.tone('triangle', 260 * p, 560 * p, .13, .16); break;
      case 'land': this.hiss(420, 90, .8, .1, .3, 0, 'lowpass'); break;
      case 'guard': this.tone('triangle', 900, 620, .12, .24); this.tone('sine', 1350, 1200, .1, .12); break;
      case 'break': for (let i = 0; i < 5; i++) this.tone('triangle', 1700 - i * 230, 380, .2, .2, i * .035); break;
      case 'ready': [523, 784, 1047, 1568].forEach((f, i) => this.tone('triangle', f, f, .28, .15, i * .065)); break;
      case 'cine': this.tone('sawtooth', 70, 280, .7, .28); this.hiss(200, 5000, 1, .75, .32); this.tone('sine', 1200, 1200, .6, .14, .1); break;
      case 'beam': this.tone('sawtooth', 95, 80, 1.25, .5); this.tone('square', 48, 42, 1.3, .35); this.hiss(900, 500, .4, 1.3, .6); break;
      case 'boom': this.hiss(1800, 50, .3, .7, 1, 0, 'lowpass'); this.tone('sine', 130, 26, .7, 1); break;
      case 'ko': this.hiss(5000, 90, .3, 1, 1, 0, 'lowpass'); this.tone('sine', 220, 28, 1, 1); this.tone('sawtooth', 640, 50, .55, .25); break;
      case 'wind': this.hiss(350, 1300, 2, .4, .4); break;
      case 'ink': this.hiss(1300, 420, 2, .24, .35); break;
      case 'tick': this.tone('square', 1900, 1500, .03, .12); break;
      case 'bell': [220, 440, 663, 1190].forEach((f, i) => this.tone('sine', f, f * .995, 1.6 - i * .25, .3 / (i + 1))); break;
      case 'root': this.hiss(260, 760, .9, .2, .55); this.tone('triangle', 80, 170, .16, .3); break;
      case 'warp': this.tone('sine', 900 * p, 130, .3, .26); break;
      case 'fire': this.hiss(700, 200, .6, .35, .5); break;
      case 'ui': this.tone('triangle', 640, 860, .06, .12); break;
      case 'go': [392, 587, 784].forEach(f => this.tone('sawtooth', f, f, .45, .1)); break;
      case 'count': this.tone('triangle', 392, 392, .18, .24); break;
    }
  },
  // A little step sequencer. Chord roots are semitone offsets from D.
  tickMusic() {
    const ac = this.ac, m = this.musicOn;
    if (!m || ac.state !== 'running') { this.next = ac.currentTime + .1; return; }
    if (this.next < ac.currentTime - .5) this.next = ac.currentTime + .05;
    const song = m === 'menu'
      ? { bpm: 96, roots: [0, 5, 3, -2], shape: [0, 7, 12, 15, 19, 15, 12, 7], drums: false }
      : { bpm: 142, roots: [0, 0, -4, -2, 0, 3, -5, -2], shape: [0, 12, 7, 15, 12, 19, 7, 14], drums: true };
    const s16 = 60 / song.bpm / 4, hz = n => 146.83 * 2 ** (n / 12);
    while (this.next < ac.currentTime + .18) {
      const w = this.next - ac.currentTime, i = this.step++, bar = (i >> 4) % song.roots.length, r = song.roots[bar], b = i & 15;
      if (song.drums) {
        if (b === 0 || b === 6 || b === 10) this.tone('sine', 150, 40, .16, 1, w, this.mus);
        if (b === 4 || b === 12) { this.hiss(1900, 900, .6, .13, .6, w, 'bandpass', this.mus); this.tone('triangle', 210, 120, .08, .4, w, this.mus); }
        if (b % 2 === 0) this.hiss(8000, 7000, .8, b % 4 === 2 ? .07 : .03, .2, w, 'highpass', this.mus);
        if (b % 4 !== 1) this.tone('sawtooth', hz(r - 24), hz(r - 24), s16 * .9, .34, w, this.mus);
        this.tone('square', hz(r + song.shape[(i * 3) & 7]), hz(r + song.shape[(i * 3) & 7]), s16 * .8, .08, w, this.mus);
        if (b === 0) [0, 7, 15].forEach(n => this.tone('sawtooth', hz(r + n), hz(r + n), s16 * 11, .06, w, this.mus));
        if (bar >= 4 && [0, 3, 6, 8, 11, 14].includes(b)) {
          const n = r + 12 + [0, 3, 7, 5, 3, 10][[0, 3, 6, 8, 11, 14].indexOf(b)];
          this.tone('triangle', hz(n), hz(n), s16 * 2.4, .24, w, this.mus);
        }
      } else if (b % 2 === 0) {
        const n = r + song.shape[(b / 2 + bar) & 7];
        this.tone('triangle', hz(n), hz(n), s16 * 5, .2, w, this.mus);
        if (b === 0) this.tone('sine', hz(r - 12), hz(r - 12), s16 * 15, .4, w, this.mus);
      }
      this.next += s16;
    }
  },
};
