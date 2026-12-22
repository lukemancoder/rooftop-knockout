'use strict';
// ── Normal attacks ──────────────────────────────────────────────────────────
// Shared pose library. Each hero picks a style per slot and scales it, then
// adds specials and a signature of their own.
//   s/e = first/last active frame, w = wind-up pose, k = strike pose,
//   f = follow-through. hit: x,y,r circle, d damage, a angle, b base knockback,
//   g knockback growth per point of damage already taken.
const STY = {
  jab:      { dur: 17, s: 4, e: 7, trail: 'haF', w: { lean: .05, af: .2, ae: 2.2 }, k: { lean: .3, head: -.1, af: 1.6, ae: .02, bf: .2, be: 2, tf: .5, kf: .3, tb: -.5, kb: .35, hx: 5 }, hit: { x: 46, y: -68, r: 25, d: 3, a: 25, b: 2.6, g: .012 } },
  cross:    { dur: 18, s: 4, e: 7, trail: 'haB', w: { lean: .15, bf: .2, be: 2.2 }, k: { lean: .36, head: -.12, bf: 1.6, be: .02, af: .1, ae: 2.1, tf: -.5, kf: .3, tb: .6, kb: .4, hx: 8 }, hit: { x: 50, y: -68, r: 25, d: 3, a: 25, b: 2.6, g: .012 } },
  finish:   { dur: 30, s: 7, e: 11, trail: 'ftF', w: { lean: .2, tf: .4, kf: 1.8, tb: -.1, kb: .2 }, k: { lean: -.42, head: .3, tf: 1.65, kf: .02, tb: -.15, kb: .1, af: -.7, ae: .6, bf: 1, be: 1.5, hx: 8 }, hit: { x: 54, y: -62, r: 30, d: 6, a: 35, b: 5.5, g: .075 } },
  haymaker: { dur: 40, s: 14, e: 18, trail: 'haF', step: [12, 7], w: { lean: -.34, head: .2, af: -1.7, ae: 1.1, bf: 1.2, be: .8, tf: -.5, kf: .7, tb: .4, kb: .6, hx: -7 }, k: { lean: .58, head: -.3, af: 1.7, ae: .08, bf: -.9, be: .8, tf: -.75, kf: .15, tb: .85, kb: .85, hx: 14 }, hit: { x: 60, y: -62, r: 34, d: 15, a: 36, b: 6, g: .135 } },
  round:    { dur: 36, s: 12, e: 16, trail: 'ftF', step: [10, 6], w: { lean: .28, tf: -.8, kf: 1.4, tb: .3, kb: .6, af: 1, ae: 1.2 }, k: { lean: -.6, head: .42, tf: 1.8, kf: .02, tb: -.12, kb: .1, af: -.9, ae: .4, bf: 1.1, be: 1.2, hx: 10 }, hit: { x: 58, y: -68, r: 32, d: 13, a: 38, b: 6, g: .128 } },
  slash:    { dur: 38, s: 13, e: 18, trail: 'tip', step: [11, 6], w: { lean: -.32, af: 2.9, ae: .9, w: .7, bf: 1, be: .8, tf: -.4, kf: .6, tb: .4, kb: .5 }, k: { lean: .5, af: 1.35, ae: .05, w: -.1, bf: -.9, be: .7, tf: -.7, kf: .2, tb: .8, kb: .8, hx: 10 }, f: { lean: .55, af: .3, ae: .1, w: -.5, bf: -1, be: .6, tf: -.7, kf: .2, tb: .8, kb: .8, hx: 10 }, hit: { x: 76, y: -56, r: 38, d: 13, a: 38, b: 6, g: .125 } },
  thrust:   { dur: 34, s: 11, e: 15, trail: 'tip', step: [9, 8], w: { lean: -.2, af: -.6, ae: 2.1, w: .1, bf: 1.3, be: .4 }, k: { lean: .5, af: 1.58, ae: 0, w: 0, bf: -1.5, be: .3, tf: -.95, kf: .1, tb: 1, kb: .95, hx: 14 }, hit: { x: 88, y: -62, r: 30, d: 12, a: 32, b: 6, g: .125 } },
  upper:    { dur: 34, s: 8, e: 13, trail: 'haF', w: { lean: .5, af: -.4, ae: 1.2, tf: .8, kf: 1.5, tb: .1, kb: 1.2 }, k: { lean: -.2, head: -.25, af: 2.95, ae: .1, bf: -.5, be: .9, tf: .15, kf: .1, tb: -.3, kb: .1, sx: .92 }, hit: { x: 22, y: -112, r: 38, d: 11, a: 84, b: 6.5, g: .115 } },
  hikick:   { dur: 32, s: 8, e: 12, trail: 'ftF', w: { lean: .3, tf: .6, kf: 1.9, tb: .1, kb: .5 }, k: { lean: -.85, head: .5, tf: 2.75, kf: 0, tb: -.1, kb: .1, af: -.6, ae: .3, bf: .8, be: .6 }, hit: { x: 24, y: -108, r: 38, d: 10, a: 82, b: 6.5, g: .115 } },
  skycut:   { dur: 34, s: 8, e: 14, trail: 'tip', w: { lean: .4, af: .8, ae: .1, w: -.2, tf: .6, kf: 1.2, tb: .1, kb: 1 }, k: { lean: -.12, af: 3, ae: .15, w: .1, bf: -.5, be: .8 }, f: { lean: -.3, af: 3.7, ae: .3, w: .4, bf: -.5, be: .8 }, hit: { x: 14, y: -124, r: 46, d: 11, a: 86, b: 6.5, g: .112 } },
  sweep:    { dur: 30, s: 7, e: 11, trail: 'ftF', w: { lean: .5, tf: .9, kf: 2.1, tb: .7, kb: 2 }, k: { lean: -.3, tf: 1.5, kf: .02, tb: .75, kb: 2.3, af: -1, ae: .2, bf: 1, be: 1 }, hit: { x: 46, y: -14, r: 30, d: 8, a: 68, b: 5.5, g: .07 } },
  slam:     { dur: 38, s: 13, e: 17, trail: 'haF', quake: true, w: { lean: -.3, af: 2.9, ae: .3, bf: 2.8, be: .3, sx: .94 }, k: { lean: .95, head: -.5, af: .75, ae: .1, bf: .8, be: .1, tf: .7, kf: 1.4, tb: -.4, kb: 1 }, hit: { x: 34, y: -14, r: 56, d: 12, a: 74, b: 6, g: .1 } },
  lowcut:   { dur: 32, s: 8, e: 13, trail: 'tip', w: { lean: .3, af: -.7, ae: .6, w: 0, tf: .7, kf: 1.7, tb: .3, kb: 1.5 }, k: { lean: .5, af: 1.3, ae: .05, w: -.1, tf: .8, kf: 1.8, tb: .1, kb: 1.6, bf: -1, be: .7 }, hit: { x: 64, y: -18, r: 36, d: 8, a: 66, b: 5.5, g: .07 } },
  spin:     { dur: 32, s: 5, e: 18, air: 1, trail: 'ftF', w: { lean: .2, tf: 1, kf: 1.8, tb: 1, kb: 1.8, rot: .4 }, k: { lean: 0, tf: 1.25, kf: .1, tb: -1.2, kb: .1, af: 1.7, ae: .1, bf: -1.7, be: .1, rot: 3 }, f: { tf: .8, kf: .6, tb: -.6, kb: .4, af: 1.4, ae: .3, bf: -1.4, be: .3, rot: TAU }, hit: { x: 0, y: -54, r: 52, d: 9, a: 45, b: 5, g: .085 } },
  airkick:  { dur: 32, s: 8, e: 15, air: 1, trail: 'ftF', w: { lean: .3, tf: .8, kf: 2, tb: .6, kb: 1.6 }, k: { lean: -.45, tf: 1.6, kf: 0, tb: .3, kb: 1.8, af: -.8, ae: .4, bf: 1.1, be: .9 }, hit: { x: 46, y: -52, r: 34, d: 11, a: 38, b: 5.5, g: .105 } },
  overhead: { dur: 36, s: 11, e: 16, air: 1, trail: 'haF', w: { lean: -.3, af: 3.1, ae: .4, bf: 2.9, be: .4, tf: -.3, kf: 1, tb: -.6, kb: 1 }, k: { lean: .55, af: 1, ae: .05, bf: 1.1, be: .05, tf: .8, kf: 1.2, tb: .5, kb: 1.3 }, hit: { x: 44, y: -60, r: 38, d: 13, a: 30, b: 5.5, g: .11 } },
  aircut:   { dur: 33, s: 9, e: 15, air: 1, trail: 'tip', w: { lean: -.25, af: 2.8, ae: .7, w: .5, tf: .3, kf: 1, tb: -.3, kb: 1 }, k: { lean: .35, af: 1.3, ae: .05, w: -.1, tf: .6, kf: 1, tb: -.5, kb: .7, bf: -.9, be: .5 }, f: { lean: .5, af: .1, ae: .1, w: -.4, tf: .6, kf: 1, tb: -.5, kb: .7, bf: -.9, be: .5 }, hit: { x: 70, y: -56, r: 38, d: 11, a: 38, b: 5.5, g: .1 } },
  upkick:   { dur: 29, s: 6, e: 12, air: 1, trail: 'ftF', w: { lean: .2, tf: 1.2, kf: 2, tb: .4, kb: 1.4 }, k: { lean: -1, head: .5, tf: 2.8, kf: 0, tb: .6, kb: 1.5, af: -.5, ae: .4, bf: .8, be: .5 }, hit: { x: 14, y: -112, r: 40, d: 9, a: 84, b: 6, g: .1 } },
  upcut:    { dur: 31, s: 7, e: 14, air: 1, trail: 'tip', w: { lean: .2, af: 1, ae: .2, w: 0 }, k: { lean: -.1, af: 3, ae: .1, w: 0, tf: .3, kf: .9, tb: -.3, kb: .8 }, f: { lean: -.2, af: 4, ae: .2, w: .2, tf: .3, kf: .9, tb: -.3, kb: .8 }, hit: { x: 6, y: -126, r: 46, d: 10, a: 86, b: 6, g: .1 } },
  stomp:    { dur: 36, s: 11, e: 17, air: 1, trail: 'ftF', w: { tf: 1.4, kf: 2.1, tb: 1.2, kb: 2.1, af: 2.4, ae: .3, bf: -2.2, be: .3 }, k: { tf: .08, kf: .05, tb: -.05, kb: .05, af: 2.7, ae: .1, bf: -2.6, be: .1, sx: .93 }, hit: { x: 4, y: 0, r: 34, d: 12, a: -82, b: 5, g: .09 } },
  plunge:   { dur: 36, s: 11, e: 17, air: 1, trail: 'tip', w: { af: 2.6, ae: .4, w: .4, tf: .8, kf: 1.6, tb: .4, kb: 1.6 }, k: { lean: .5, af: .2, ae: 0, w: -.1, tf: .5, kf: 1.6, tb: -.6, kb: 1.2, bf: -2, be: .4 }, hit: { x: 14, y: 4, r: 38, d: 12, a: -80, b: 5, g: .085 } },
};
const SLOT_NAMES = ['jab', 'jab2', 'jab3', 'side', 'up', 'down', 'nair', 'fair', 'uair', 'dair'];
function normals(list, { pw = 1, sp = 1, reach = 0, col }) {
  const out = {};
  SLOT_NAMES.forEach((slot, i) => {
    const b = STY[list[i]], q = n => Math.max(2, Math.round(n * sp)), s = q(b.s), e = s + (b.e - b.s), dur = q(b.dur);
    const m = out[slot] = {
      slot, dur, s, e, air: !!b.air, trail: b.trail, col, quake: b.quake, step: b.step && [q(b.step[0]), b.step[1]],
      keys: [[0, {}], [Math.max(1, Math.round(s * .7)), b.w], [s + 1, b.k], [e + 4, b.f || b.k], [dur, b.air ? { rot: (b.f || b.k).rot ? TAU : 0 } : {}]],
      hits: [{ ...b.hit, s, e, d: b.hit.d * pw, x: b.hit.x + (b.hit.x > 30 ? reach : 0) }],
    };
    if (slot === 'side') m.charge = Math.round(s * .7);
    if (slot === 'jab') m.next = 'jab2';
    if (slot === 'jab2') m.next = 'jab3';
  });
  return out;
}

// ── Looks ───────────────────────────────────────────────────────────────────
const line = (g, pts, c, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const dot = (g, x, y, rx, c, ry = rx, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = c; g.fill(); };
const far = c => dark(c, .26);
function legs(g, s, near, c, r, sh, shLen) {
  const q = near ? 'F' : 'B', t = near ? x => x : far;
  limb(g, [s['hp' + q], s['kn' + q], s['ft' + q]], r, [t(c[0]), t(c[1])]);
  shoe(g, s['ft' + q], s['shin' + q], r[2] + 1.6, shLen, t(sh));
}
function arm(g, s, near, c, r, hand, hr) {
  const q = near ? 'F' : 'B', t = near ? x => x : far;
  limb(g, [s['sh' + q], s['el' + q], s['ha' + q]], r, [t(c[0]), t(c[1])]);
  ball(g, s['ha' + q].x, s['ha' + q].y, hr, t(hand));
}
const blink = f => (f.t + f.seed) % 190 < 6;

const kilnLook = {
  back(g, s, f) {
    frame(g, s.neck, s.headAng, () => {
      poly(g, [[-22, -24], [-10, -24], [-9, 8], [-23, 8]], f.c.pipe, 14);
      poly(g, [[-25, -30], [-7, -30], [-8, -22], [-24, -22]], f.c.trim, 10);
    });
    if (f.t % 7 === 0 && f.live) { const p = f.world(s.neck.x - 16, s.neck.y - 32); FX.add({ x: p.x, y: p.y, vy: -1.4, vx: rand(-.4, .4), type: 'smoke', c: '#a9a0b5', size: 6, life: 34, a: .3 }); }
  },
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.sleeve, c.main], [9, 9, 12], c.main, 13);
    legs(g, s, 0, [c.pipe, c.pipe], [9, 9, 8], c.trim, 13);
    legs(g, s, 1, [c.pipe, c.pipe], [9, 9, 8], c.trim, 13);
    frame(g, s.hip, s.lean, () => {
      ball(g, 0, -20, 30, c.main, 28);
      g.save(); g.beginPath(); g.ellipse(0, -20, 29, 27, 0, 0, TAU); g.clip();
      for (const y of [-37, -2]) { line(g, [[-34, y], [0, y + 4], [34, y]], dark(c.main, .45), 7); line(g, [[-34, y - 1], [0, y + 3], [34, y - 1]], c.trim, 4); }
      g.restore();
      for (const [x, y] of [[-22, -36], [-9, -34], [21, -36], [-22, -1], [-9, 1], [21, -1]]) dot(g, x, y, 1.7, INK);
      const heat = f.meter >= 100 ? .75 + Math.sin(f.t * .2) * .25 : .45;
      if (f.open) {
        ball(g, 10, -19, 17, c.trim);
        dot(g, 10, -19, 13, '#fff3c4'); glow(g, 10, -19, 60, c.glow, 1);
      } else {
        ball(g, 10, -19, 16, c.trim); dot(g, 10, -19, 12, dark(c.pipe, .3));
        g.globalAlpha = heat; for (const y of [-25, -19, -13]) line(g, [[3, y], [17, y]], c.glow, 3); g.globalAlpha = 1;
        glow(g, 10, -19, 30, c.glow, heat * .7); line(g, [[24, -24], [24, -14]], INK, 6); line(g, [[24, -24], [24, -14]], light(c.trim, .3), 3);
      }
    });
    frame(g, s.head, s.headAng, () => {
      g.beginPath(); g.arc(0, 2, 13, PI, 0); g.lineTo(14, 8); g.lineTo(-14, 8); g.closePath(); ink(g); shade(g, 0, 0, 15, c.sleeve);
      line(g, [[-14, 7], [14, 7]], c.trim, 4);
      if (!blink(f)) { line(g, [[2, 0], [5, 0]], c.glow, 4.5); line(g, [[10, 0], [11, 0]], c.glow, 4.5); glow(g, 7, 0, 13, c.glow, .7); }
    });
    arm(g, s, 1, [c.sleeve, c.main], [10, 10, 13], c.main, 14);
    frame(g, s.haF, -s.faF, () => { line(g, [[-11, -4], [11, -4]], c.trim, 4); });
  },
};

const vellumLook = {
  back() {},
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.coat, c.coat], [6, 7, 9], c.ink, 5);
    legs(g, s, 0, [c.ink, c.ink], [7, 5.5, 4], c.seal, 11);
    legs(g, s, 1, [c.ink, c.ink], [7, 5.5, 4], c.seal, 11);
    frame(g, s.hip, s.lean, () => {
      poly(g, [[-10, 8], [-13, -20], [-10, -34], [9, -34], [13, -20], [12, 9], [2, 4]], c.coat, 20);
      line(g, [[8, -33], [-2, -14], [-3, 4]], dark(c.coat, .3), 2);
      line(g, [[-12, -8], [12, -5]], INK, 9); line(g, [[-12, -8], [12, -5]], c.seal, 6);
      line(g, [[-6, -27], [-3, -20], [-8, -18]], c.ink, 2.4);
    });
    frame(g, s.head, s.headAng, () => {
      ball(g, 0, 1, 10, c.ink, 11);
      if (!blink(f)) { line(g, [[2, 0], [5, 1]], '#ffffff', 2.8); line(g, [[8, 1], [9.5, .5]], '#ffffff', 2.8); }
      // a folded paper boat for a hat
      poly(g, [[-13, -6], [1, -31], [16, -6]], dark(c.coat, .1), 16);
      line(g, [[1, -29], [1, -10]], dark(c.coat, .4), 1.6);
      poly(g, [[-29, -17], [-14, -11], [2, -9], [17, -11], [31, -18], [19, 0], [-16, 0]], c.coat, 16);
      line(g, [[-26, -15], [-13, -2]], dark(c.coat, .3), 1.5); line(g, [[28, -16], [16, -2]], dark(c.coat, .3), 1.5);
      g.save(); g.translate(-3, -5); g.rotate(.12); g.fillStyle = c.seal; g.fillRect(-3.5, -3, 7, 6); g.restore();
    });
    this.brush(g, s.haF, s.wa, c);
    arm(g, s, 1, [c.coat, c.coat], [6.5, 8, 10], c.ink, 5.5);
  },
  brush(g, h, a, c) {
    frame(g, h, -a, () => {
      line(g, [[0, -24], [0, 38]], INK, 7.5); line(g, [[0, -24], [0, 38]], c.wood, 4.4); line(g, [[-1, -22], [-1, 36]], light(c.wood, .4), 1.2);
      poly(g, [[-5, 34], [5, 34], [6, 42], [-6, 42]], c.seal, 6);
      g.beginPath(); g.moveTo(-6.5, 42); g.quadraticCurveTo(-11, 54, 1, 68); g.quadraticCurveTo(10, 54, 6.5, 42); g.closePath(); ink(g, 2.4); shade(g, 0, 54, 13, c.ink);
    });
  },
};

const loftLook = {
  back(g, s, f) {
    if (f.kiteOut) return;
    const c = f.c;
    frame(g, s.neck, s.lean - .55 + Math.sin(f.t * .06) * .05, () => { g.translate(-13, 12); drawKite(g, 41, c); });
  },
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.coat, c.coat], [7, 7, 6.5], c.skin, 5.5);
    legs(g, s, 0, [c.pants, c.pants], [7, 6.5, 6], c.coat, 11);
    legs(g, s, 1, [c.pants, c.pants], [7, 6.5, 6], c.coat, 11);
    frame(g, s.hip, s.lean, () => {
      ball(g, 0, -3, 12, c.coat, 7); ball(g, 0, -12, 13.5, c.coat, 7.5); ball(g, 0, -21, 13, c.coat, 7.5);
      line(g, [[7, -26], [8, 1]], c.k2, 2.6); line(g, [[-10, -27], [-3, -14], [-12, -4]], c.k3, 3.4);
    });
    frame(g, s.head, s.headAng, () => {
      for (const [x, y, r] of [[-9, -5, 9], [-3, -12, 9.5], [6, -12, 8], [-10, 4, 7]]) ball(g, x, y, r, c.hair);
      ball(g, 2, 0, 11, c.skin);
      for (const [x, y, r] of [[-6, -7, 7], [2, -10, 6.5], [9, -8, 5]]) { dot(g, x, y, r, c.hair); dot(g, x - 1.5, y - 2, r * .5, light(c.hair, .25)); }
      if (blink(f)) { line(g, [[3, 1], [6, 1]], INK, 1.8); line(g, [[9, 1], [11, 1]], INK, 1.8); } else { dot(g, 4.6, 1, 1.9, INK, 2.7); dot(g, 10, 1, 1.6, INK, 2.6); }
      line(g, [[-9, 9], [3, 11], [11, 8]], INK, 8); line(g, [[-9, 9], [3, 11], [11, 8]], c.k3, 5);
    });
    arm(g, s, 1, [c.coat, c.coat], [7.5, 7.5, 7], c.skin, 6);
  },
};
function drawKite(g, r, c) {
  const P = [[0, -r], [r * .74, -r * .12], [0, r], [-r * .74, -r * .12]], cs = [c.k1, c.k2, c.k3, c.k2];
  poly(g, P, c.k1, r, Math.max(3.4, r * .05));
  for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; poly(g, [a, b, [0, -r * .12]], cs[i], r * .8, 0); }
  line(g, [P[0], P[2]], INK, Math.max(1.6, r * .025)); line(g, [P[1], P[3]], INK, Math.max(1.6, r * .025));
}

const thistleLook = {
  back() {},
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.stem, c.stem], [4, 4, 5], c.glove, 0.1); this.mitt(g, s.haB, s.faB, far(c.glove), far(c.thorn));
    legs(g, s, 0, [c.stem, c.stem], [6, 4, 3.6], c.glove, 13);
    legs(g, s, 1, [c.stem, c.stem], [6, 4, 3.6], c.glove, 13);
    frame(g, s.hip, s.lean, () => {
      g.beginPath(); g.moveTo(-8, 4); g.bezierCurveTo(-18, -14, -9, -30, 0, -33); g.bezierCurveTo(10, -30, 17, -14, 9, 4); g.closePath(); ink(g); shade(g, 0, -15, 20, c.moss);
      line(g, [[3, -29], [6, -15], [3, 0]], dark(c.moss, .35), 2);
      for (let i = -2; i <= 2; i++) { const a = i * .36 + Math.sin(f.t * .05 + i) * .06; frame(g, { x: i * 5, y: 0 }, a * -1, () => { g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-7, 13, 0, 23); g.quadraticCurveTo(7, 13, 5, 0); g.closePath(); ink(g, 2.6); shade(g, 0, 10, 12, i % 2 ? c.leaf : c.moss); }); }
    });
    frame(g, s.head, s.headAng, () => {
      const bloom = f.meter >= 100 ? 1.16 + Math.sin(f.t * .15) * .06 : 1;
      for (const pass of [0, 1]) for (let i = 0; i < 13; i++) {
        const a = -PI / 2 + (i - 6) * .23 - .12 + Math.sin(f.t * .06 + i) * .025, l = (27 + (i % 2) * 7) * bloom;
        g.beginPath(); g.moveTo(Math.cos(a - .2) * 9, Math.sin(a - .2) * 9); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + .2) * 9, Math.sin(a + .2) * 9); g.closePath();
        if (!pass) ink(g, 3); else { g.fillStyle = i % 2 ? c.bloom : light(c.bloom, .28); g.fill(); }
      }
      ball(g, 1, 2, 12, c.moss, 11);
      g.save(); g.beginPath(); g.ellipse(1, 2, 11, 10, 0, 0, TAU); g.clip(); for (let i = 0; i < 4; i++) line(g, [[-12 + i * 7, -10], [-6 + i * 7, 0]], dark(c.moss, .3), 1.8); g.restore();
      if (!blink(f)) { dot(g, 4, 3, 3, c.eye, 3.6); dot(g, 10, 3, 2.3, c.eye, 3.4); dot(g, 5, 3.4, 1.2, INK); dot(g, 10.6, 3.4, 1.1, INK); }
      line(g, [[-14, 11], [-2, 14], [13, 10]], INK, 7); line(g, [[-14, 11], [-2, 14], [13, 10]], c.leaf, 4);
    });
    limb(g, [s.shF, s.elF, s.haF], [4.6, 4.2, 5], [c.stem, c.stem]);
    this.mitt(g, s.haF, s.faF, c.glove, c.thorn);
  },
  mitt(g, h, a, c, th) {
    frame(g, h, -a, () => {
      for (const [x, y, r] of [[-9, -2, 2.4], [9, -2, -2.4], [-7, 9, 1], [7, 9, -1], [0, 13, 0]]) frame(g, { x, y }, r, () => poly(g, [[-3.6, 0], [0, 10], [3.6, 0]], th, 6, 2.4));
      ball(g, 0, 3, 10, c, 11);
    });
  },
};

const tockLook = {
  back(g, s, f) {
    const c = f.c, w = Math.cos(f.t * (f.meter >= 100 ? .22 : .06));
    frame(g, s.neck, s.lean, () => {
      line(g, [[-4, 14], [-20, 14]], INK, 7); line(g, [[-4, 14], [-20, 14]], c.brass, 4);
      for (const k of [-1, 1]) { g.beginPath(); g.ellipse(-24, 14 + k * 10 * w, 5, 9.5 * Math.abs(w) + 1.5, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.strokeStyle = c.brass; g.lineWidth = 3.8; g.stroke(); }
    });
  },
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.navy, c.white], [5, 4.6, 4], c.white, 4.6);
    legs(g, s, 0, [c.white, c.navy], [6, 5, 3.6], c.navy, 10);
    legs(g, s, 1, [c.white, c.navy], [6, 5, 3.6], c.navy, 10);
    for (const l of [s.knF]) { ball(g, l.x, l.y, 4.4, c.brass); dot(g, l.x, l.y, 1.4, INK); }
    frame(g, s.hip, s.lean * .8, () => {
      g.save(); g.scale(1, .34); gearPath(g, 0, -4, 33, 14, 6, f.t * .02 + f.x * .012); g.restore(); ink(g); shade(g, 0, 0, 22, c.brass);
      dot(g, 0, -3, 18, dark(c.brass, .32), 5);
    });
    frame(g, s.hip, s.lean, () => {
      poly(g, [[-7, 1], [-6, -14], [-11, -31], [10, -31], [7, -14], [8, 1]], c.navy, 18);
      line(g, [[2, -29], [3, -2]], c.brass, 2); for (const y of [-24, -16, -8]) dot(g, 6, y, 1.6, c.brass);
      dot(g, -3, -23, 4.6, c.white); line(g, [[-3, -23], [-3, -26]], INK, 1.2); line(g, [[-3, -23], [-1, -22]], INK, 1.2);
    });
    frame(g, s.head, s.headAng, () => {
      gearPath(g, -8, -13, 9, 8, 2.8, f.t * .03); ink(g); shade(g, -8, -13, 9, c.brass); dot(g, -8, -13, 3, INK);
      ball(g, 1, 0, 10, c.white, 12);
      g.beginPath(); g.moveTo(-10, 5); g.quadraticCurveTo(-13, -14, 4, -13); g.quadraticCurveTo(12, -12, 11, -4); g.quadraticCurveTo(2, -9, -2, -2); g.quadraticCurveTo(-3, 5, -10, 5); g.closePath(); ink(g, 2.4); shade(g, -2, -5, 12, c.hair);
      if (blink(f)) { line(g, [[2, 2], [6, 2]], INK, 1.6); line(g, [[8.4, 2], [10, 2]], INK, 1.6); } else { dot(g, 4, 1.4, 1.7, c.navy, 2.7); dot(g, 9, 1.4, 1.4, c.navy, 2.6); }
      dot(g, 3, 6.4, 1.9, rgba(c.cheek, .75)); line(g, [[6.6, 8], [8.6, 7.7]], c.cheek, 1.6);
    });
    this.hand(g, s.haF, s.wa, c);
    arm(g, s, 1, [c.navy, c.white], [5.4, 5, 4.2], c.white, 5);
  },
  hand(g, h, a, c) {   // a long clock hand, carried like a foil
    frame(g, h, -a, () => {
      line(g, [[0, -9], [0, 62]], INK, 6.4); line(g, [[0, -9], [0, 62]], c.steel, 3.4);
      g.beginPath(); g.arc(0, 5, 7, 0, TAU); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.strokeStyle = c.brass; g.lineWidth = 3; g.stroke();
      poly(g, [[0, 72], [-6.5, 52], [0, 45], [6.5, 52]], c.steel, 10, 2.6);
    });
  },
};

const STARS = Array.from({ length: 16 }, (_, i) => [((i * 37) % 29) - 14, -((i * 23) % 37) + 5, .7 + (i % 3) * .5]);
const perigeeLook = {
  back() {},
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.coat, c.coat], [6, 7, 8], c.glove, 5.6);
    legs(g, s, 0, [c.coat, c.boot], [7, 6, 5], c.boot, 11);
    legs(g, s, 1, [c.coat, c.boot], [7, 6, 5], c.boot, 11);
    frame(g, s.hip, s.lean, () => {
      const path = () => { g.beginPath(); g.moveTo(-12, 13); g.quadraticCurveTo(-14, -16, -13, -33); g.lineTo(12, -33); g.quadraticCurveTo(15, -14, 15, 13); g.quadraticCurveTo(2, 7, -12, 13); g.closePath(); };
      path(); ink(g); shade(g, 0, -10, 24, c.coat);
      g.save(); path(); g.clip(); for (const [x, y, r] of STARS) { g.globalAlpha = .55 + .45 * Math.sin(f.t * .08 + x * 3); dot(g, x, y, r, '#fff6d8'); } g.restore(); g.globalAlpha = 1;
      line(g, [[7, -32], [5, 9]], c.ring, 2.4); line(g, [[-13, -31], [0, -25], [13, -31]], c.ring, 4);
    });
    frame(g, s.head, s.headAng, () => {
      const r = 17, ring = (a, b) => { g.save(); g.rotate(-.34 + Math.sin(f.t * .03) * .06); g.beginPath(); g.ellipse(0, 0, 32, 8.5, 0, a, b); g.strokeStyle = INK; g.lineWidth = 8.5; g.lineCap = 'butt'; g.stroke(); g.strokeStyle = c.ring; g.lineWidth = 5; g.stroke(); g.strokeStyle = light(c.ring, .5); g.lineWidth = 1.3; g.stroke(); g.restore(); };
      g.translate(1, -5); ring(PI, TAU);
      ball(g, 0, 0, r, c.planet);
      g.save(); g.beginPath(); g.arc(0, 0, r - .5, 0, TAU); g.clip();
      g.rotate(-.34); g.globalAlpha = .5;
      const o = Math.sin(f.t * .02) * 3;
      line(g, [[-20, -9], [o, -7], [20, -9]], light(c.planet, .4), 3.4); line(g, [[-20, 9], [-o, 12], [20, 9]], dark(c.planet, .4), 4.5); line(g, [[-20, -2], [o, 1], [20, -2]], dark(c.planet, .25), 2.6);
      g.restore();
      if (!blink(f)) { dot(g, 4, -2, 2.8, '#ffffff', 4.4); dot(g, 12, -2, 2.1, '#ffffff', 4.2); }
      ring(0, PI);
      if (f.meter >= 100) glow(g, 0, 0, 44, c.ring, .45 + Math.sin(f.t * .15) * .15);
    });
    arm(g, s, 1, [c.coat, c.coat], [6.6, 7.6, 8.6], c.glove, 6);
  },
};

// ── Special-move helpers ────────────────────────────────────────────────────
const K = (...k) => k;                                   // keyframe list sugar
const dash = (f, v) => { f.vx = f.dir * v; };
const aim = f => f.foes().sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
const REACH = { lean: .3, af: 1.6, ae: .05, bf: -.5, be: 1.2, tf: -.5, kf: .3, tb: .6, kb: .4 };
const RISE = { lean: -.05, af: 3, ae: .1, bf: 2.7, be: .2, tf: .2, kf: .6, tb: -.2, kb: .4, sx: .92 };
const TUCK = { lean: .6, tf: .9, kf: 1.9, tb: .6, kb: 1.9, af: .4, ae: 1.6, bf: .4, be: 1.6 };

// ── The roster ──────────────────────────────────────────────────────────────
const HEROES = [
  {
    id: 'kiln', name: 'KILNHEART', role: 'Heavy bruiser', blurb: 'A walking blast furnace with a big heart and a bolted hatch. Slow, tough and hits like a train.',
    sigName: 'OPEN THE HATCH', sigText: 'Tears off the belly hatch and lets the whole furnace out in one enormous beam. Tilt up or down to aim it.',
    specials: ['Slag Lob', 'Boiler Rush', 'Blowoff'],
    c: { main: '#c8683a', trim: '#e9b45c', sleeve: '#2f7f86', pipe: '#3c4457', glow: '#ffa52e' }, col: '#ff9a3c',
    rig: { torso: 36, neck: 9, uarm: 21, larm: 21, thigh: 17, shin: 17, foot: 9, shw: 15, hipw: 10 }, scale: 1.12,
    stats: { weight: 109, run: 5.7, air: 4.2, jump: 13.6, djump: 12.6, jumps: 2, grav: .62, fall: 12.5 },
    stance: { lean: .06, af: .5, ae: 1.2, bf: .7, be: 1.2, tf: -.3, kf: .25, tb: .4, kb: .35 }, runLean: .3, look: kilnLook, chains: [],
    moves: {
      ...normals(['jab', 'cross', 'haymaker', 'haymaker', 'upper', 'slam', 'spin', 'overhead', 'upper', 'stomp'], { pw: .9, sp: 1.23, reach: 2, col: '#ffb052' }),
      n: { dur: 40, keys: K([0, {}], [13, { lean: -.3, af: -1.5, ae: .4, bf: .8, be: 1 }], [18, { lean: .45, af: 1.9, ae: .1, bf: -.6, be: 1 }], [26, { lean: .4, af: 1.4, ae: .1 }], [40, {}]),
        tick(f, t) {
          if (t !== 17) return;
          Snd.play('fire');
          M.spawn({ owner: f, x: f.x + f.dir * 46, y: f.y - 86, vx: f.dir * 8.5 + f.vx * .4, vy: -7.5, g: .42, r: 17, life: 130, once: true, ground: 'die', hit: { d: 9, a: 52, b: 5.5, g: .07 },
            step(e) { if (e.t % 2 === 0) FX.add({ x: e.x, y: e.y, vy: -1, c: f.c.glow, size: 8, life: 18 }); },
            draw(g, e, x, y) { glow(g, x, y, 46, f.c.glow, .9); ball(g, x, y, 14 + Math.sin(e.t * .5) * 2, '#ff7a2a'); dot(g, x - 3, y - 4, 6, '#ffe9a6'); },
            end(e) { Snd.play('boom'); FX.burst(16, e.x, e.y, { c: [f.c.glow, '#ff5a2a', '#ffe08a'], s0: 2, s1: 8, ang: -PI / 2, spread: 1.6, g: .25, size: 7 }); FX.ring(e.x, e.y, 70, f.c.glow);
              if (e.landed) M.spawn({ owner: f, x: e.x, y: e.y - 8, r: 34, life: 70, every: 16, hit: { d: 1.5, a: 80, b: 3, g: .01 }, step(q) { if (q.t % 2 === 0) FX.add({ x: q.x + rand(-34, 34), y: q.y + 8, vy: rand(-3, -1), c: pick([f.c.glow, '#ff5a2a']), size: 8, life: 18 }); } }); },
          });
        } },
      s: { dur: 46, armor: [7, 30], trail: 'shF', keys: K([0, {}], [8, { lean: -.2, tf: .5, kf: .9, af: .2, ae: 1.8, hx: -8 }], [13, { lean: .75, head: -.4, af: .5, ae: 2.2, bf: -.8, be: .8, tf: -.6, kf: .5, tb: .8, kb: .9 }], [31, { lean: .75, head: -.4, af: .5, ae: 2.2, bf: -.8, be: .8, tf: .7, kf: .9, tb: -.7, kb: .5 }], [46, {}]),
        hits: [{ s: 11, e: 31, x: 34, y: -54, r: 40, d: 12, a: 42, b: 6.5, g: .1 }],
        tick(f, t) { if (t === 10) Snd.play('fire'); if (t >= 10 && t <= 30) { dash(f, 12 - (t - 10) * .22); if (!f.gnd) f.vy = Math.min(f.vy, 1.4); if (t % 2 === 0) FX.dust(f.x - f.dir * 24, f.y - 34, -f.dir, 2); } if (t > 30) f.vx *= .85; } },
      u: { dur: 44, air: 1, keys: K([0, {}], [6, { ...TUCK }], [10, { ...RISE, af: -.4, bf: .4, ae: .1, be: .1 }], [26, { ...RISE, af: -.5, bf: .5, ae: .1, be: .1 }], [44, {}]),
        hits: [{ s: 7, e: 14, x: 0, y: -4, r: 54, d: 8, a: 70, b: 6, g: .08 }],
        tick(f, t) { if (t === 7) { f.vy = -20; f.gnd = false; Snd.play('boom'); FX.ring(f.x, f.y, 90, f.c.glow); } if (t > 7 && t < 24) { FX.burst(2, f.x, f.y - 14, { ang: PI / 2, spread: .4, s0: 4, s1: 9, c: [f.c.glow, '#ffe08a'], size: 8, life: 16 }); FX.dust(f.x, f.y, 0, 1); } } },
      sig: { dur: 142, sig: 1, armor: [0, 142], keys: K([0, {}], [12, { lean: .25, af: .5, ae: .7, bf: .5, be: 1 }], [20, { lean: -.35, af: 2.4, ae: .5, bf: -.6, be: .5, tf: -.6, kf: .5, tb: .6, kb: .6 }], [28, { lean: -.2, head: .1, af: -1.4, ae: .5, bf: -1, be: .6, tf: -.75, kf: .4, tb: .85, kb: .8 }], [108, { lean: -.28, head: .1, af: -1.5, ae: .4, bf: -1.1, be: .5, tf: -.8, kf: .4, tb: .9, kb: .85 }], [142, {}]),
        tick(f, t) {
          if (!f.gnd && t < 112) f.vy = Math.min(f.vy, .3);
          if (t === 18) { f.open = true; Snd.play('heavy'); M.shake = 12; const p = f.world(12, -58);
            M.spawn({ owner: f, x: p.x, y: p.y, vx: f.dir * 17, vy: -7, g: .4, r: 20, life: 90, hit: { d: 6, a: 45, b: 5, g: .04 }, draw(g, e, x, y) { g.save(); g.translate(x, y); g.rotate(e.t * .4); g.scale(1, .55 + .45 * Math.cos(e.t * .3)); ball(g, 0, 0, 18, f.c.trim); dot(g, 0, 0, 11, f.c.pipe); g.restore(); } });
            FX.burst(26, p.x, p.y, { c: [f.c.glow, '#fff0b8'], s0: 3, s1: 12, ang: f.dir > 0 ? 0 : PI, spread: 1, type: 'spark', life: 22 }); }
          if (t === 28) {
            Snd.play('beam'); f.aim = 0;
            M.spawn({ owner: f, x: f.x, y: f.y, r: 0, life: 82, noHit: true, front: 1,
              step(e) {
                if (f.move !== f.def.moves.sig) { e.life = Math.min(e.life, e.t + 5); return; }
                f.aim = clamp(f.aim + f.inp.y * .022, -.5, .32);
                const o = f.world(12, -58); e.x = o.x; e.y = o.y; e.dir = f.dir; e.a = f.aim;
                const dx = Math.cos(e.a) * f.dir, dy = Math.sin(e.a), w = this.w(e);
                if (f.gnd) f.vx = Math.abs(f.x - f.dir * 40) < M.hw - 20 ? -f.dir * 1.1 : 0;
                M.shake = Math.max(M.shake, 7);
                const last = e.t === 78;
                if (e.t % 7 === 1 || last) for (const q of f.foes()) {
                  const rx = q.x - e.x, ry = q.y - 52 - e.y, along = rx * dx + ry * dy, off = Math.abs(rx * dy - ry * dx);
                  if (along > -10 && off < w + 34) q.takeHit(f, last ? { d: 9, a: 28, b: 9, g: .15 } : { d: 2.1, a: 22, b: 4.6, g: .004, soft: 1 }, f.dir, q.x, q.y - 55);
                }
                for (let i = 0; i < 3; i++) { const d = rand(40, 900); FX.add({ x: e.x + dx * d, y: e.y + dy * d + rand(-w, w), vx: dx * rand(6, 18), vy: rand(-2, 2), c: pick([f.c.glow, '#ff5a2a', '#fff0b8']), size: rand(4, 10), life: 20 }); }
              },
              w: e => 50 * Math.min(1, e.t / 8, (e.life - e.t) / 10) * (1 + Math.sin(e.t * .9) * .07),
              draw(g, e, x, y) {
                const w = Math.max(.5, this.w(e)); if (e.a === undefined) return;
                g.save(); g.translate(e.x, e.y); g.scale(e.dir, 1); g.rotate(e.a); g.globalCompositeOperation = 'lighter';
                for (const [k, c, a] of [[1.7, '#c22a10', .45], [1.2, '#d8560f', .6], [.78, '#a8701c', .8], [.34, '#ffe9b0', .95]]) {
                  g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(0, -w * k * .4);
                  for (let i = 1; i <= 26; i++) g.lineTo(i * 70, -w * k * (1 + Math.sin(i * 1.3 - e.t * .9) * .1)); for (let i = 26; i >= 1; i--) g.lineTo(i * 70, w * k * (1 + Math.sin(i * 1.7 - e.t * 1.1) * .1));
                  g.lineTo(0, w * k * .4); g.fill();
                }
                g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; glow(g, 0, 0, 130, f.c.glow, .7); glow(g, 0, 0, 60, '#fff0b8', .9); g.restore();
              } });
          }
          if (t > 108 && t % 3 === 0) { const p = f.world(12, -58); FX.dust(p.x, p.y, f.dir, 2); }
        }, end(f) { f.open = false; } },
    },
    ai: { range: 90, sig: (f, t) => Math.abs(t.y - f.y) < 110 && Math.abs(t.x - f.x) > 60 && Math.abs(t.x - f.x) < 620 },
  },
  {
    id: 'vellum', name: 'VELLUM', role: 'Reach & zoning', blurb: 'A folded-paper duelist who fights with a brush as tall as they are. Long reach, sharp spacing.',
    sigName: 'THE LAST WORD', sigText: 'Paints one giant stroke across the arena, then signs it. The whole stroke detonates.',
    specials: ['Ink Swallow', 'Running Stroke', 'Folded Crane'],
    c: { coat: '#f1e8d2', ink: '#2a2f6b', seal: '#e2452f', wood: '#8a5a3a' }, col: '#7f8cff',
    rig: { torso: 32, neck: 11, uarm: 19, larm: 19, thigh: 25, shin: 25, foot: 6, shw: 8, hipw: 5, weapon: 62 }, scale: 1.02,
    stats: { weight: 92, run: 6.6, air: 5, jump: 14.4, djump: 13.4, jumps: 2, grav: .58, fall: 11 },
    stance: { af: .5, ae: 1.2, w: 1.0, bf: -.2, be: .7 }, runLean: .4, look: vellumLook,
    chains: [{ j: 'hip', ox: -9, oy: -3, n: 6, len: 9, w0: 8, w1: 6, col: 'coat', wave: .14 }, { j: 'hip', ox: 3, oy: -2, n: 6, len: 9, w0: 8, w1: 5, col: 'coat', wave: .12 }],
    moves: {
      ...normals(['thrust', 'aircut', 'slash', 'slash', 'skycut', 'lowcut', 'spin', 'aircut', 'upcut', 'plunge'], { pw: 1.25, sp: .9, reach: 13, col: '#8d98ff' }),
      n: { dur: 32, trail: 'tip', col: '#5a64d8', keys: K([0, {}], [8, { lean: -.15, af: 2.6, ae: .8, w: .6 }], [13, { lean: .35, af: 1.4, ae: .1, w: 0, bf: -.8, be: .8 }], [20, { lean: .3, af: 1, ae: .1, w: 0 }], [32, {}]),
        tick(f, t) {
          if (t !== 12) return; Snd.play('ink');
          M.spawn({ owner: f, x: f.x + f.dir * 70, y: f.y - 66, vx: f.dir * 8.4, vy: 0, r: 19, life: 95, once: true, ground: 'die', hit: { d: 6.5, a: 40, b: 4.5, g: .05 },
            step(e) { const q = f.foes().filter(q => (q.x - e.x) * e.vx > 0).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (q) e.vy = clamp(e.vy + clamp((q.y - 55 - e.y) * .01, -.22, .22), -3.4, 3.4); if (e.t % 3 === 0) FX.add({ x: e.x, y: e.y, type: 'ink', c: f.c.ink, size: 4, life: 22, vy: .5, g: .06 }); },
            draw(g, e, x, y) { g.save(); g.translate(x, y); g.scale(sign(e.vx), 1); g.rotate(Math.atan2(e.vy, Math.abs(e.vx))); const w = Math.sin(e.t * .6) * 17; glow(g, 0, 0, 40, '#7f8cff', .5);
              g.fillStyle = f.c.ink; g.strokeStyle = '#e9ecff'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, 0); g.quadraticCurveTo(8, -7, -4, -3); g.lineTo(-12, -6 - w); g.quadraticCurveTo(-7, 0, -9, 1); g.lineTo(-28, -5); g.lineTo(-19, 2); g.lineTo(-28, 8); g.lineTo(-7, 4); g.quadraticCurveTo(10, 7, 22, 0); g.stroke(); g.fill(); g.restore(); },
            end(e) { FX.burst(12, e.x, e.y, { type: 'ink', c: f.c.ink, s0: 1, s1: 6, g: .2, size: 5 }); } });
        } },
      s: { dur: 38, trail: 'tip', col: '#5a64d8', keys: K([0, {}], [8, { lean: .5, af: -1.2, ae: .3, w: -.1, tf: .7, kf: 1.2, tb: -.3, kb: 1 }], [12, { lean: .8, af: -1.4, ae: .1, w: 0, tf: -.8, kf: .6, tb: .9, kb: .9 }], [22, { lean: .4, af: 1.7, ae: .1, w: 0, tf: -.8, kf: .4, tb: .9, kb: .9 }], [38, {}]),
        hits: [{ s: 10, e: 21, x: 34, y: -46, r: 46, d: 9, a: 52, b: 6, g: .085 }],
        tick(f, t) { if (t === 9) Snd.play('ink'); if (t >= 9 && t < 20) { dash(f, 17); f.vy = 0; FX.add({ x: f.x - f.dir * 10, y: f.y - 26 + Math.sin(t) * 6, type: 'ink', c: f.c.ink, size: 13, life: 26, vx: f.dir * 2 }); } if (t === 20) f.vx *= .35; } },
      u: { dur: 46, air: 1, keys: K([0, {}], [6, TUCK], [10, { lean: .25, af: 2.2, ae: .3, w: .5, bf: 2.3, be: .3, tf: .5, kf: 1.2, tb: -.3, kb: 1 }], [34, { lean: .25, af: 2.2, ae: .3, w: .5, bf: 2.3, be: .3, tf: .5, kf: 1.2, tb: -.3, kb: 1 }], [46, {}]),
        hits: [{ s: 7, e: 18, x: 8, y: -100, r: 48, d: 8, a: 78, b: 6, g: .08 }],
        tick(f, t) {
          if (t === 6) { Snd.play('wind'); M.spawn({ owner: f, x: f.x, y: f.y, r: 0, life: 32, noHit: true, step(e) { e.x = f.x; e.y = f.y - 104; }, draw(g, e, x, y) { const c = f.c.coat, w = Math.sin(e.t * .45) * 24, p = f.lerpPos(); g.save(); g.translate(p.x, p.y - 112); g.scale(f.dir, 1); g.globalAlpha = Math.min(1, e.t / 4, (e.life - e.t) / 6);
            poly(g, [[-8, 0], [-34, -30 - w], [14, -4]], dark(c, .15), 24); poly(g, [[-34, 8], [6, -8], [28, 2], [2, 13]], c, 22); poly(g, [[22, 0], [42, -26], [46, -20], [31, 5]], c, 16); poly(g, [[45, -26], [60, -18], [45, -18]], f.c.seal, 6); poly(g, [[-10, 2], [-26, -44 - w], [18, 0]], c, 26); g.restore(); } }); }
          if (t >= 6 && t < 26) { f.vy = -13.4 + (t - 6) * .24; f.vx = clamp(f.vx + f.inp.x * .8, -6, 6); f.gnd = false; }
        } },
      sig: { dur: 118, sig: 1, armor: [0, 118], trail: 'tip', col: '#5a64d8', keys: K([0, {}], [10, { lean: -.3, af: 3.2, ae: .5, w: .4, tf: -.4, kf: .5, tb: .5, kb: .6 }], [20, { lean: .5, af: 1.3, ae: .1, w: 0, tf: -.8, kf: .3, tb: .8, kb: .7 }], [32, { lean: -.1, af: 2.9, ae: .2, w: .2, bf: -1, be: .4 }], [44, { lean: .55, af: .4, ae: .1, w: -.3, tf: -.8, kf: .3, tb: .8, kb: .7 }], [62, { lean: .1, af: .2, ae: .2, w: 2.6, bf: .9, be: 1.7 }], [74, { lean: .05, af: .1, ae: .1, w: 2.9, bf: 1.5, be: .2 }], [104, { lean: .05, af: .1, ae: .1, w: 2.9, bf: 1.5, be: .2 }], [118, {}]),
        tick(f, t) {
          if (!f.gnd) f.vy = Math.min(f.vy, .2); f.vx *= .8;
          if (t !== 14) return;
          const x0 = f.x, y0 = f.y, d = f.dir, P = [];
          for (let i = 0; i <= 44; i++) { const k = i / 44; P.push({ x: x0 + d * (-150 + k * 860), y: y0 - 60 + Math.sin(k * PI * 2.3 + .5) * -118 * (1 - k * .25), w: 26 + 26 * Math.sin(Math.min(1, k * 1.15) * PI) ** .6 }); }
          M.spawn({ owner: f, x: x0, y: y0, r: 0, life: 96, noHit: true, front: 1,
            step(e) {
              const n = Math.min(45, e.t * 1.25 | 0);
              if (e.t % 5 === 1 && e.t < 38) Snd.play('ink');
              const near = (q, r) => P.slice(0, n).some(p => Math.hypot(p.x - q.x, p.y - (q.y - 54)) < p.w + r);
              if (e.t < 56 && e.t % 8 === 0) for (const q of f.foes()) if (near(q, 34)) q.takeHit(f, { d: 2, a: 90, b: 2.6, g: 0, soft: 1 }, d, q.x, q.y - 54);
              if (e.t < 37 && n < 45) { const p = P[n - 1] || P[0]; FX.burst(3, p.x, p.y, { type: 'ink', c: f.c.ink, s0: 1, s1: 6, g: .2, size: 5 }); }
              if (e.t === 58) { Snd.play('boom'); Snd.play('heavy'); M.shake = 24; M.flash = .5; for (const p of P) if (Math.random() < .75) FX.burst(5, p.x, p.y, { c: [f.c.seal, '#ffb08a', '#ffffff'], s0: 2, s1: 11, size: 8, life: 30 });
                for (const q of f.foes()) if (near(q, 52)) q.takeHit(f, { d: 19, a: 46, b: 8.5, g: .15 }, sign(q.x - x0) || d, q.x, q.y - 54); }
            },
            draw(g, e) {
              const n = Math.min(45, (e.t * 1.25) | 0), hot = e.t >= 58, fade = clamp((e.life - e.t) / 30, 0, 1); if (n < 2) return;
              const path = k => { g.beginPath(); for (let i = 0; i < n; i++) { const p = P[i], q = P[Math.min(n - 1, i + 1)], r = P[Math.max(0, i - 1)], a = Math.atan2(q.y - r.y, q.x - r.x) + PI / 2, w = p.w * k * (hot ? fade : 1) * (i > n - 4 && n < 45 ? .7 : 1) + (i * 7 % 5) - 2; g[i ? 'lineTo' : 'moveTo'](p.x + Math.cos(a) * w, p.y + Math.sin(a) * w); } for (let i = n - 1; i >= 0; i--) { const p = P[i], q = P[Math.min(n - 1, i + 1)], r = P[Math.max(0, i - 1)], a = Math.atan2(q.y - r.y, q.x - r.x) - PI / 2, w = p.w * k * (hot ? fade : 1) + (i * 11 % 6) - 3; g.lineTo(p.x + Math.cos(a) * w, p.y + Math.sin(a) * w); } g.closePath(); };
              if (hot) { g.globalCompositeOperation = 'lighter'; path(1.6); g.fillStyle = rgba('#a01c10', .6 * fade); g.fill(); path(1); g.fillStyle = rgba('#c4401c', .85 * fade); g.fill(); path(.3); g.fillStyle = `rgba(255,255,255,${fade})`; g.fill(); g.globalCompositeOperation = 'source-over'; }
              else { path(1.12); g.fillStyle = 'rgba(214,220,255,.75)'; g.fill(); path(1); g.fillStyle = f.c.ink; g.fill(); path(.35); g.fillStyle = 'rgba(130,142,235,.35)'; g.fill();
                if (e.t > 44) { g.fillStyle = f.c.seal; const p = P[40], s = 34 + Math.max(0, 52 - e.t) * 6; g.globalAlpha = .95; g.fillRect(p.x - s / 2, p.y - s / 2, s, s); g.strokeStyle = '#fff1dc'; g.lineWidth = 4; g.beginPath(); g.moveTo(p.x - s * .28, p.y - s * .22); g.lineTo(p.x, p.y + s * .28); g.lineTo(p.x + s * .28, p.y - s * .22); g.stroke(); g.globalAlpha = 1; } }
            } });
        } },
    },
    ai: { range: 118, sig: (f, t) => (t.x - f.x) * f.dir > 30 && Math.abs(t.x - f.x) < 600 && Math.abs(t.y - f.y) < 170 },
  },
  {
    id: 'loft', name: 'LOFT', role: 'Aerial speedster', blurb: 'A rooftop kid with a storm-kite strapped on. Light as a leaf, with three jumps and no brakes.',
    sigName: 'CUT THE STRING', sigText: 'Lets the kite off its leash. It grows huge and hunts rivals across the sky while Loft keeps fighting.',
    specials: ['Paper Dart', 'Tailwind', 'Updraft'],
    c: { coat: '#ffc531', pants: '#2b5f8f', skin: '#a9693f', hair: '#17413f', k1: '#ff4f8b', k2: '#27c3c9', k3: '#ff7f3d' }, col: '#35dfe0',
    rig: { torso: 27, neck: 13, uarm: 16, larm: 16, thigh: 20, shin: 20, foot: 7, shw: 8, hipw: 5 }, scale: 1.03,
    stats: { weight: 87, run: 8.2, air: 6.4, jump: 13.8, djump: 12.4, jumps: 3, grav: .5, fall: 9 },
    stance: { lean: .18, af: .4, ae: 1.7, bf: .7, be: 1.4 }, runLean: .6, look: loftLook,
    chains: [{ j: 'neck', ox: -30, oy: 38, n: 9, len: 8, w0: 3.4, w1: 2.4, col: 'k1', grav: .12, wave: .3, sway: .25 }, { j: 'neck', ox: -24, oy: 40, n: 8, len: 8, w0: 3, w1: 2, col: 'k2', grav: .12, wave: .34, sway: .2 }],
    moves: {
      ...normals(['jab', 'cross', 'finish', 'round', 'hikick', 'sweep', 'spin', 'airkick', 'upkick', 'stomp'], { pw: 1.08, sp: .83, reach: 8, col: '#5df0ee' }),
      n: { dur: 25, keys: K([0, {}], [6, { lean: -.15, af: 2.5, ae: 1.2 }], [10, { lean: .35, af: 1.4, ae: .1 }], [25, {}]),
        tick(f, t) { if (t !== 9) return; Snd.play('whoosh', 1.4);
          M.spawn({ owner: f, x: f.x + f.dir * 34, y: f.y - 64, vx: f.dir * 14, vy: f.inp.y * 3, r: 14, life: 44, once: true, ground: 'die', hit: { d: 4.5, a: 30, b: 4, g: .035 },
            step(e) { e.vy += Math.sin(e.t * .35) * .25; if (e.t % 2 === 0) FX.add({ x: e.x, y: e.y, c: f.c.k2, size: 4, life: 14 }); },
            draw(g, e, x, y) { g.save(); g.translate(x, y); g.scale(sign(e.vx), 1); g.rotate(Math.atan2(e.vy, Math.abs(e.vx))); poly(g, [[20, 0], [-15, -10], [-8, 0]], '#ffffff', 14, 2.6); poly(g, [[20, 0], [-8, 0], [-15, 8]], f.c.k2, 12, 2.6); g.restore(); },
            end(e) { FX.burst(6, e.x, e.y, { type: 'shard', c: ['#ffffff', f.c.k2], s0: 1, s1: 5, size: 5 }); } }); } },
      s: { dur: 36, trail: 'ftF', keys: K([0, {}], [6, { lean: .3, af: 2.6, ae: .2, bf: 2.4, be: .2 }], [10, { lean: 1.25, head: -.7, af: 2.1, ae: .1, bf: 2.3, be: .1, tf: -1.1, kf: .2, tb: -.9, kb: .3 }], [28, { lean: 1.25, head: -.7, af: 2.1, ae: .1, bf: 2.3, be: .1, tf: -1.2, kf: .2, tb: -1, kb: .3 }], [36, {}]),
        hits: [{ s: 7, e: 26, x: 26, y: -48, r: 36, d: 3, a: 40, b: 5, g: .035, every: 7 }],
        tick(f, t) { if (t === 6) Snd.play('wind'); if (t >= 6 && t < 27) { dash(f, 12.5); f.vy = f.inp.y * 3 - .4; if (f.vy < -1) f.gnd = false; FX.add({ x: f.x - f.dir * 30, y: f.y - rand(20, 80), vx: -f.dir * 7, c: '#d6ffff', type: 'spark', size: 2, life: 14 }); } } },
      u: { dur: 44, air: 1, trail: 'haF', keys: K([0, {}], [5, TUCK], [9, { ...RISE, rot: .1 }], [30, { ...RISE }], [44, {}]),
        hits: [{ s: 6, e: 26, x: 0, y: -60, r: 48, d: 2, a: 86, b: 6.5, g: .02, every: 6 }],
        tick(f, t) { if (t === 5) Snd.play('wind'); if (t >= 5 && t < 26) { f.vy = -14.5 + (t - 5) * .27; f.vx = clamp(f.vx + f.inp.x * .7, -5, 5); f.gnd = false; f.spinV = .5; const a = t * .9; for (const k of [0, PI]) FX.add({ x: f.x + Math.cos(a + k) * 46, y: f.y - 10 + Math.sin(a + k) * 9, vy: -2, c: '#c8ffff', size: 6, life: 18 }); } } },
      sig: { dur: 44, sig: 1, armor: [0, 44], keys: K([0, {}], [12, { lean: -.3, af: 2.8, ae: .3, bf: 2.9, be: .3, tf: -.3, kf: .4, tb: .5, kb: .5 }], [18, { lean: .5, af: 1.2, ae: .1, bf: -1.2, be: .2, tf: -.7, kf: .3, tb: .8, kb: .7 }], [30, { lean: .4, af: 1.1, ae: .1, bf: -1.2, be: .2 }], [44, {}]),
        tick(f, t) {
          if (!f.gnd) f.vy = Math.min(f.vy, .5);
          if (t !== 16) return; f.kiteOut = true; Snd.play('wind'); Snd.play('heavy');
          M.spawn({ owner: f, x: f.x, y: f.y - 90, vx: 0, vy: -9, r: 62, life: 260, every: 17, front: 1, a: 0, size: 40, tail: [], hit: { d: 4.2, a: 62, b: 5.6, g: .035 },
            step(e) {
              e.size = Math.min(128, e.size + 5); e.r = e.size * .56;
              const q = aim(f), tx = q ? q.x + Math.sin(e.t * .045) * 210 : f.x, ty = (q ? q.y - 60 : -200) + Math.sin(e.t * .09) * 120;
              const a = Math.atan2(ty - e.y, tx - e.x); e.vx = clamp(e.vx + Math.cos(a) * 1.15, -15, 15); e.vy = clamp(e.vy + Math.sin(a) * 1.15, -12, 12);
              e.tail.unshift([e.x, e.y]); if (e.tail.length > 26) e.tail.pop();
              if (e.t % 22 === 0) Snd.play('wind');
              if (e.t % 12 === 0) M.spawn({ owner: f, x: e.x, y: e.y, vx: rand(-3, 3), vy: 9, r: 13, life: 60, once: true, ground: 'die', hit: { d: 2.5, a: 70, b: 3.6, g: .02 }, draw(g, k, x, y) { g.save(); g.translate(x, y); g.rotate(Math.atan2(k.vy, k.vx) + PI / 2); drawKite(g, 16, f.c); g.restore(); } });
              FX.add({ x: e.x + rand(-60, 60), y: e.y + rand(-60, 60), vx: -e.vx * .3, c: pick([f.c.k1, f.c.k2, '#ffffff']), size: 6, life: 24 });
            },
            draw(g, e, x, y) {
              const T = e.tail; for (const [k, c] of [[0, f.c.k1], [1, f.c.k2], [2, f.c.k3]]) { g.beginPath(); T.forEach((p, i) => { const o = Math.sin(i * .5 + e.t * .3 + k * 2) * i * 1.1; g[i ? 'lineTo' : 'moveTo'](p[0] + o, p[1] + o * .6 + k * 9); }); g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.stroke(); g.strokeStyle = c; g.lineWidth = 8; g.stroke(); }
              glow(g, x, y, e.size * 1.9, f.c.k2, .55); g.save(); g.translate(x, y); g.rotate(Math.atan2(e.vy, e.vx) + PI / 2); drawKite(g, e.size, f.c); g.restore();
            },
            end(e) { f.kiteOut = false; Snd.play('boom'); FX.ring(e.x, e.y, 190, f.c.k2, 26, 14); FX.burst(40, e.x, e.y, { type: 'shard', c: [f.c.k1, f.c.k2, f.c.k3], s0: 3, s1: 14, size: 10, life: 44 }); for (const q of f.foes()) if (Math.hypot(q.x - e.x, q.y - 55 - e.y) < 175) q.takeHit(f, { d: 12, a: 50, b: 7.5, g: .135 }, sign(q.x - e.x), q.x, q.y - 55); } });
        } },
    },
    ai: { range: 72, sig: () => true },
  },
  {
    id: 'thistle', name: 'THISTLEWICK', role: 'Trapper', blurb: 'The last gardener of a paved-over wood. Plants traps, grabs from afar, and never forgives a lawnmower.',
    sigName: 'OVERGROWTH', sigText: 'Slams the ground and a forest of thorns erupts across the whole stage in both directions.',
    specials: ['Burr Trap', 'Long Vine', 'Springstalk'],
    c: { moss: '#5d9c49', leaf: '#9fca4e', stem: '#7b5a45', glove: '#3b5e48', thorn: '#ecdfb4', bloom: '#b04fe0', eye: '#ffe45c' }, col: '#b7e35a',
    rig: { torso: 31, neck: 12, uarm: 21, larm: 20, thigh: 25, shin: 25, foot: 6, shw: 7, hipw: 5 }, scale: 1.02,
    stats: { weight: 98, run: 6.1, air: 4.9, jump: 14.2, djump: 13.2, jumps: 2, grav: .57, fall: 10.8 },
    stance: { lean: .24, af: .5, ae: .9, bf: .8, be: .9, tf: -.4, kf: .6, tb: .6, kb: .9 }, runLean: .5, look: thistleLook,
    chains: [{ j: 'neck', ox: -8, oy: 2, n: 8, len: 8, w0: 3, w1: 1.4, col: 'leaf', wave: .16, sway: .05 }, { j: 'neck', ox: -4, oy: 4, n: 6, len: 8, w0: 2.6, w1: 1.2, col: 'moss', wave: .18 }],
    moves: {
      ...normals(['jab', 'cross', 'haymaker', 'haymaker', 'upper', 'sweep', 'spin', 'overhead', 'upkick', 'stomp'], { pw: 1.2, sp: .93, reach: 14, col: '#c9f06a' }),
      n: { dur: 34, keys: K([0, {}], [9, { lean: -.2, af: -1, ae: .6 }], [15, { lean: .5, af: 1.7, ae: .1 }], [34, {}]),
        tick(f, t) {
          if (t !== 14) return; Snd.play('jump', .6);
          const mine = M.ents.filter(e => e.burr && e.owner === f); if (mine.length > 1) mine[0].life = 0;
          M.spawn({ owner: f, burr: 1, armed: 0, x: f.x + f.dir * 36, y: f.y - 60, vx: f.dir * 6.5, vy: -5, g: .45, r: 15, life: 620, once: true, ground: 'stick', hit: { d: 4, a: 60, b: 3.6, g: .02 },
            step(e) { if (e.stuck) { e.armed = (e.armed || 0) + 1; e.noHit = true; if (e.armed > 24 && f.foes().some(q => Math.abs(q.x - e.x) < 46 && Math.abs(q.y - e.y) < 70 && !q.inv)) { e.life = 0;
              Snd.play('root'); FX.burst(14, e.x, e.y, { type: 'leaf', c: [f.c.leaf, f.c.bloom], s0: 2, s1: 8, ang: -PI / 2, spread: 1, size: 7, g: .15 }); thorns(f, e.x, e.y, 105, { d: 10, a: 84, b: 6.5, g: .085 }); } } },
            draw(g, e, x, y) { if (e.stuck) { const k = Math.min(1, e.armed / 24), w = Math.sin(e.t * .1) * .1; for (const a of [-.9, -.35, .35, .9]) frame(g, { x, y }, a * k + w, () => { g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-8, -14 * k, 0, -26 * k - 3); g.quadraticCurveTo(8, -14 * k, 4, 0); g.closePath(); ink(g, 2.4); shade(g, 0, -12, 14, f.c.leaf); }); ball(g, x, y - 5, 6 * k + 3, f.c.bloom); }
              else { for (let i = 0; i < 9; i++) frame(g, { x, y }, i / 9 * TAU + e.t * .25, () => poly(g, [[-3, 6], [0, 15], [3, 6]], f.c.thorn, 6, 2)); ball(g, x, y, 9, f.c.bloom); } } });
        } },
      s: { dur: 42, keys: K([0, {}], [10, { lean: -.3, af: -1.4, ae: .7 }], [14, { lean: .5, af: 1.6, ae: 0, tf: -.7, kf: .2, tb: .8, kb: .7 }], [24, { lean: .45, af: 1.6, ae: 0, tf: -.7, kf: .2, tb: .8, kb: .7 }], [30, { lean: -.2, af: .6, ae: 1.6 }], [42, {}]),
        tick(f, t) {
          if (!f.gnd && t < 26) f.vy = Math.min(f.vy, 1.5);
          if (t !== 13) return; Snd.play('whoosh', .7);
          M.spawn({ owner: f, x: f.x, y: f.y, r: 0, life: 17, noHit: true, front: 1, len: 0, hs2: new Set(),
            step(e) { e.len = 250 * Math.sin(Math.min(1, e.t / 8) * PI / 2) * (e.t > 11 ? 1 - (e.t - 11) / 7 : 1); const h = f.world(f.skel.haF.x, f.skel.haF.y); e.x = h.x; e.y = h.y; for (const q of f.foes()) if (!e.hs2.has(q) && e.t < 12 && (q.x - h.x) * f.dir > -10 && (q.x - h.x) * f.dir < e.len + 24 && Math.abs(q.y - 55 - h.y) < 48) { e.hs2.add(q); q.takeHit(f, { d: 7, a: 52, b: 4 + Math.abs(q.x - f.x) * .026, g: .008 }, -f.dir, q.x, q.y - 55); } },
            draw(g, e, x, y) { const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push([x + f.dir * e.len * k, y + Math.sin(k * 9 - e.t * .8) * 12 * (1 - k)]); } line(g, pts, INK, 10); line(g, pts, f.c.moss, 6); line(g, pts, f.c.leaf, 2); for (let i = 2; i < 14; i += 2) frame(g, { x: pts[i][0], y: pts[i][1] }, i % 4 ? .4 : PI - .4, () => poly(g, [[-3.5, -2], [0, -12], [3.5, -2]], f.c.thorn, 7, 2)); const p = pts[14]; thistleLook.mitt(g, { x: p[0], y: p[1] }, f.dir * PI / 2, f.c.glove, f.c.thorn); } });
        } },
      u: { dur: 42, air: 1, keys: K([0, {}], [6, TUCK], [10, { ...RISE }], [28, { ...RISE, tf: .6, kf: 1.4 }], [42, {}]),
        hits: [{ s: 6, e: 14, x: 0, y: -80, r: 48, d: 8, a: 80, b: 6, g: .08 }],
        tick(f, t) { if (t !== 6) return; f.vy = -20.4; f.gnd = false; Snd.play('root'); const x = f.x, y = f.y + 10;
          M.spawn({ owner: f, x, y, r: 0, life: 34, noHit: true, draw(g, e) { const h = 170 * Math.min(1, e.t / 7), k = clamp((e.life - e.t) / 12, 0, 1), pts = []; for (let i = 0; i <= 12; i++) pts.push([x + Math.sin(i * .8) * 9, y - h * i / 12]); g.globalAlpha = k; line(g, pts, INK, 15); line(g, pts, f.c.moss, 10); line(g, pts, f.c.leaf, 3); for (let i = 2; i < 12; i += 2) frame(g, { x: pts[i][0], y: pts[i][1] }, i % 4 ? 1.1 : -1.1, () => { g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-9, -16, 0, -30); g.quadraticCurveTo(9, -16, 5, 0); g.closePath(); ink(g, 2.4); shade(g, 0, -14, 15, f.c.leaf); }); g.globalAlpha = 1; } }); } },
      sig: { dur: 104, sig: 1, armor: [0, 104], trail: 'haF', keys: K([0, {}], [14, { lean: -.35, af: 3, ae: .2, bf: 2.9, be: .2, sx: .92 }], [20, { lean: 1, head: -.6, af: .7, ae: .1, bf: .8, be: .1, tf: .8, kf: 1.6, tb: -.4, kb: 1.2 }], [84, { lean: .95, head: -.4, af: .7, ae: .1, bf: .8, be: .1, tf: .8, kf: 1.6, tb: -.4, kb: 1.2 }], [104, {}]),
        tick(f, t) {
          if (!f.gnd && t > 14 && t < 19 && Math.abs(f.x) < M.hw) f.vy = 22;
          if (t === 20) { Snd.play('boom'); M.shake = 18; FX.dust(f.x, f.y, 0, 14); f.rx = clamp(f.x, -M.hw + 20, M.hw - 20); }
          if (t >= 20 && t < 76 && (t - 20) % 4 === 0) { const i = (t - 20) / 4; Snd.play('root'); M.shake = Math.max(M.shake, 7); for (const d of [-1, 1]) { const x = f.rx + d * (46 + i * 64); if (Math.abs(x) < M.hw - 8) thorns(f, x, 0, 150 + Math.sin(i * 1.7) * 40 + i * 5, { d: 9, a: 82, b: 7.5, g: .115 }); } }
          if (t === 30 || t === 46) FX.burst(24, f.x, f.y - 20, { type: 'leaf', c: [f.c.leaf, f.c.bloom, light(f.c.bloom, .4)], s0: 4, s1: 14, ang: -PI / 2, spread: 1.3, size: 8, g: .18, life: 60 });
        } },
    },
    ai: { range: 86, sig: (f, t) => t.y > -200 && Math.abs(t.x) < M.hw },
  },
  {
    id: 'tock', name: 'TOCK', role: 'Precision duelist', blurb: 'A music-box dancer who wound their own key. Quick feet, a long clock hand, and perfect timing.',
    sigName: 'MIDNIGHT', sigText: 'Stops the clock for everyone else. Land all the hits you can: they all arrive at once when time restarts.',
    specials: ['Loose Gear', 'Skipped Second', 'Wind-Up'],
    c: { white: '#f3eee8', navy: '#23315f', brass: '#dba645', hair: '#7a2c4d', steel: '#cfd9ea', cheek: '#e56a7a' }, col: '#ffd76a',
    rig: { torso: 31, neck: 13, uarm: 18, larm: 18, thigh: 26, shin: 26, foot: 5, shw: 7, hipw: 4, weapon: 68 }, scale: 1.0,
    stats: { weight: 98, run: 7.6, air: 5.6, jump: 14.6, djump: 13.4, jumps: 2, grav: .6, fall: 11.6 },
    stance: { lean: .04, af: .9, ae: .7, w: .3, bf: -1.2, be: .9, tf: -.25, kf: .1, tb: .4, kb: .2 }, runLean: .35, look: tockLook, chains: [],
    moves: {
      ...normals(['thrust', 'thrust', 'slash', 'thrust', 'skycut', 'lowcut', 'spin', 'aircut', 'upcut', 'plunge'], { pw: 1.36, sp: .79, reach: 15, col: '#ffe59a' }),
      n: { dur: 30, keys: K([0, {}], [7, { lean: -.1, bf: -.8, be: .5 }], [12, { lean: .4, bf: 1.3, be: .1 }], [30, {}]),
        tick(f, t) { if (t !== 11) return; Snd.play('tick'); Snd.play('whoosh', .8);
          M.spawn({ owner: f, x: f.x + f.dir * 34, y: f.y - 30, vx: f.dir * 7.6, vy: 1, g: .5, r: 18, life: 100, every: 13, max: 3, ground: 'roll', hit: { d: 3.8, a: 56, b: 4.4, g: .04 },
            step(e) { if (e.t % 3 === 0 && e.roll) FX.burst(1, e.x, e.y + 16, { type: 'spark', c: '#ffd76a', s0: 3, s1: 7, ang: f.dir > 0 ? PI + .5 : -.5, spread: .4, size: 2, life: 12 }); },
            draw(g, e, x, y) { gearPath(g, x, y, 19, 10, 5, e.x * .055); ink(g); shade(g, x, y, 18, f.c.brass); dot(g, x, y, 6, INK); dot(g, x, y, 3, f.c.steel); },
            end(e) { FX.burst(8, e.x, e.y, { type: 'gear', c: [f.c.brass, f.c.steel], s0: 2, s1: 6, g: .25, size: 6 }); } }); } },
      s: { dur: 34, trail: 'tip', keys: K([0, {}], [6, { lean: .3, af: -.5, ae: 1.9 }], [15, { lean: -.2, af: -.6, ae: 1.9, w: 0 }], [18, { lean: .55, af: 1.6, ae: 0, w: 0, bf: -1.5, be: .2, tf: -.9, kf: .1, tb: 1, kb: .9 }], [23, { lean: .5, af: 1.4, ae: 0, w: 0, bf: -1.5, be: .2, tf: -.9, kf: .1, tb: 1, kb: .9 }], [34, {}]),
        hits: [{ s: 17, e: 21, x: 56, y: -58, r: 50, d: 13, a: 40, b: 6.6, g: .115 }],
        tick(f, t) {
          if (t < 24) { f.vy = Math.min(f.vy, .4); if (t > 6) f.vx = 0; }
          if (t === 7) { f.ghost = 8; f.inv = Math.max(f.inv, 9); Snd.play('warp'); FX.ring(f.x, f.y - 55, 60, '#ffe59a'); FX.burst(8, f.x, f.y - 55, { type: 'gear', c: f.c.brass, s0: 1, s1: 5, size: 5 }); }
          if (t > 7 && t < 15) f.shift(f.dir * 26, 0);
          if (t === 15) { Snd.play('tick'); FX.ring(f.x, f.y - 55, 60, '#ffe59a'); }
        } },
      u: { dur: 42, air: 1, trail: 'tip', keys: K([0, {}], [5, TUCK], [9, { lean: 0, af: 1.6, ae: 0, w: 0, bf: -1.6, be: 0, tf: 0, kf: 0, tb: .7, kb: 1.9 }], [30, { lean: 0, af: 1.6, ae: 0, w: 0, bf: -1.6, be: 0, tf: 0, kf: 0, tb: .7, kb: 1.9 }], [42, {}]),
        hits: [{ s: 6, e: 26, x: 0, y: -62, r: 62, d: 2.1, a: 86, b: 6.6, g: .02, every: 6 }],
        tick(f, t) { if (t === 5) Snd.play('whoosh', .7); if (t >= 5 && t < 25) { f.vy = -14.6 + (t - 5) * .22; f.vx = clamp(f.vx + f.inp.x * .6, -5, 5); f.gnd = false; f.spinV = .75; if (t % 5 === 0) Snd.play('tick'); } } },
      sig: { dur: 40, sig: 1, armor: [0, 40], keys: K([0, {}], [10, { lean: -.1, af: 1.4, ae: .3, bf: -1.4, be: .3, tf: .7, kf: 2, tb: 0, kb: 0 }], [18, { lean: -.05, af: 3.14, ae: 0, w: 0, bf: -1, be: .4, tf: 0, kf: 0, tb: 0, kb: 0 }], [28, { lean: -.05, af: 3.14, ae: 0, w: 0, bf: -1, be: .4 }], [40, {}]),
        tick(f, t) { if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t === 18) { Snd.play('bell'); M.stopTime(f, 210); FX.ring(f.x, f.y - 110, 900, '#ffe59a', 40, 20); } } },
    },
    ai: { range: 112, sig: (f, t) => Math.abs(t.x - f.x) < 330 && Math.abs(t.y - f.y) < 180 },
  },
  {
    id: 'perigee', name: 'PERIGEE', role: 'Gravity caster', blurb: 'An astronomer who looked through the telescope so long that something looked back. Floaty, strange, clever.',
    sigName: 'COLLAPSE', sigText: 'Drops a pocket black hole that drags every rival in, then bursts like a dying star.',
    specials: ['Little Moon', 'Comet Step', 'Slingshot'],
    c: { coat: '#2c2360', boot: '#463a86', glove: '#f3c7a0', planet: '#e58a6c', ring: '#79f0d0' }, col: '#8ff5da',
    rig: { torso: 32, neck: 15, uarm: 18, larm: 18, thigh: 23, shin: 23, foot: 7, shw: 8, hipw: 5 }, scale: 1.0,
    stats: { weight: 94, run: 6.2, air: 5.6, jump: 14.6, djump: 14, jumps: 2, grav: .46, fall: 8.4 },
    stance: { lean: .04, af: .3, ae: .9, bf: .9, be: 1.1, tf: -.2, kf: .2, tb: .35, kb: .35 }, runLean: .32, look: perigeeLook,
    chains: [{ j: 'hip', ox: -9, oy: 4, n: 5, len: 9, w0: 8, w1: 9, col: 'coat', wave: .12, grav: .22 }, { j: 'neck', ox: -7, oy: 3, n: 9, len: 7, w0: 4, w1: 3, col: 'ring', wave: .3, grav: .06, sway: .3 }],
    moves: {
      ...normals(['jab', 'cross', 'finish', 'round', 'upper', 'sweep', 'spin', 'overhead', 'upkick', 'stomp'], { pw: .77, sp: 1.07, reach: 0, col: '#a4ffe6' }),
      n: { dur: 32, keys: K([0, {}], [8, { lean: -.2, af: -1.2, ae: .5 }], [13, { ...REACH }], [22, { ...REACH }], [32, {}]),
        tick(f, t) { if (t !== 12) return; Snd.play('warp', .7); const d = f.dir;
          M.spawn({ owner: f, x: f.x + d * 44, y: f.y - 62, vx: d * 14, vy: f.inp.y * 2, r: 17, life: 84, every: 22, hit: { d: 4.3, a: 42, b: 4.2, g: .034 },
            step(e) { if (e.t > 14 && e.t < 40) e.vx -= d * .95; if (e.t >= 40) { const a = Math.atan2(f.y - 60 - e.y, f.x - e.x), s = Math.min(16, 6 + (e.t - 40) * .4); e.vx = Math.cos(a) * s; e.vy = Math.sin(a) * s; if (Math.hypot(f.x - e.x, f.y - 60 - e.y) < 30) e.life = 0; } if (e.t % 2 === 0) FX.add({ x: e.x, y: e.y, c: f.c.ring, size: 5, life: 18 }); },
            draw(g, e, x, y) { glow(g, x, y, 42, f.c.ring, .7); ball(g, x, y, 15, '#d7d4ea'); for (const [a, b, r] of [[-5, -4, 3.4], [5, 3, 4], [-3, 7, 2.4]]) dot(g, x + a, y + b, r, '#a5a0c6'); } }); } },
      s: { dur: 38, trail: 'ftF', col: '#ffb58a', keys: K([0, {}], [8, TUCK], [12, { lean: -.9, head: .5, tf: 1.35, kf: 0, tb: .9, kb: 1.8, af: -1.5, ae: .2, bf: -.6, be: .3 }], [26, { lean: -.9, head: .5, tf: 1.35, kf: 0, tb: .9, kb: 1.8, af: -1.5, ae: .2, bf: -.6, be: .3 }], [38, {}]),
        hits: [{ s: 10, e: 25, x: 38, y: -42, r: 38, d: 11, a: 44, b: 6, g: .092 }],
        tick(f, t) { if (t === 9) Snd.play('fire'); if (t >= 9 && t < 25) { dash(f, 13.5); f.vy = -1.5 + (t - 9) * .15; if (t < 16) f.gnd = false; const p = f.world(-10, -44); FX.burst(2, p.x, p.y, { ang: f.dir > 0 ? PI : 0, spread: .4, s0: 2, s1: 6, c: ['#ffb58a', f.c.ring, '#ffffff'], size: 8, life: 22 }); } if (t === 25) f.vx *= .4; } },
      u: { dur: 42, air: 1, keys: K([0, {}], [6, TUCK], [11, { ...RISE }], [28, { ...RISE }], [42, {}]),
        hits: [{ s: 7, e: 16, x: 0, y: -66, r: 54, d: 8, a: 82, b: 6, g: .08 }],
        tick(f, t) { if (t === 6) { f.vy = -17; f.vx += f.inp.x * 4; f.gnd = false; Snd.play('warp', 1.4); FX.ring(f.x, f.y - 20, 100, f.c.ring, 22, 9); f.inv = Math.max(f.inv, 8); } if (t > 6 && t < 24) { const a = t * .7; FX.add({ x: f.x + Math.cos(a) * 44, y: f.y - 55 + Math.sin(a) * 14, c: f.c.ring, size: 7, life: 22 }); } } },
      sig: { dur: 56, sig: 1, armor: [0, 56], keys: K([0, {}], [14, { lean: -.15, af: 2.7, ae: .3, bf: 2.6, be: .4 }], [20, { lean: .45, af: 1.5, ae: .1, bf: 1.6, be: .1, tf: -.7, kf: .3, tb: .7, kb: .6 }], [42, { lean: .4, af: 1.5, ae: .1, bf: 1.6, be: .1 }], [56, {}]),
        tick(f, t) {
          if (!f.gnd) f.vy = Math.min(f.vy, .3);
          if (t !== 18) return; Snd.play('warp', .5); Snd.play('boom');
          M.spawn({ owner: f, x: f.x + f.dir * 60, y: f.y - 100, vx: f.dir * 12, vy: -1, r: 0, life: 150, noHit: true, front: 1,
            step(e) {
              e.vx *= .93; e.vy *= .9; const k = Math.min(1, e.t / 25); M.shake = Math.max(M.shake, 3);
              for (const q of f.foes()) { const dx = e.x - q.x, dy = e.y + 50 - q.y, d = Math.hypot(dx, dy) || 1; if (d < 620) { q.pull(dx / d * k * (1.5 - d / 900), dy / d * k * (1.6 - d / 900)); if (d < 95 && e.t % 9 === 0) q.takeHit(f, { d: 1.4, a: 90, b: 1.5, g: 0, soft: 1 }, 1, q.x, q.y - 55); } }
              const a = rand(TAU), r = rand(120, 260); FX.add({ x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r, vx: -Math.cos(a) * 8 - Math.sin(a) * 5, vy: -Math.sin(a) * 8 + Math.cos(a) * 5, type: 'spark', c: pick([f.c.ring, '#ffb58a', '#ffffff']), size: 2.6, life: 24, drag: 1 });
              if (e.t % 26 === 0) Snd.play('warp', .35);
            },
            draw(g, e, x, y) {
              const k = Math.min(1, e.t / 20) * (e.t > 135 ? 1 - (e.t - 135) / 18 : 1), r = 48 * k; glow(g, x, y, r * 5.5, '#7a4dff', .8); glow(g, x, y, r * 3, '#ffb58a', .7);
              g.save(); g.translate(x, y); g.rotate(-.3); g.globalCompositeOperation = 'lighter';
              for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(0, 0, r * (1.7 + i * .28), r * (.42 + i * .09), 0, e.t * .3 + i, e.t * .3 + i + 4.4); g.strokeStyle = [f.c.ring, '#ffffff', '#ffb58a', f.c.ring, '#7a4dff'][i]; g.lineWidth = 6 - i; g.stroke(); }
              g.globalCompositeOperation = 'source-over'; dot(g, 0, 0, r, '#04020c'); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore();
            },
            end(e) { Snd.play('ko'); M.shake = 30; M.flash = .85; for (const [r, c, w] of [[330, '#ffffff', 22], [260, f.c.ring, 16], [400, '#ffb58a', 10]]) FX.ring(e.x, e.y, r, c, 32, w); FX.burst(70, e.x, e.y, { c: [f.c.ring, '#ffb58a', '#ffffff', '#7a4dff'], s0: 4, s1: 22, size: 10, life: 46 });
              for (const q of f.foes()) if (Math.hypot(q.x - e.x, q.y - 55 - e.y) < 215) q.takeHit(f, { d: 13, a: 52, b: 7.6, g: .118 }, sign(q.x - e.x), q.x, q.y - 55); } });
        } },
    },
    ai: { range: 80, sig: (f, t) => Math.abs(t.x - f.x) < 460 && Math.abs(t.y - f.y) < 260 },
  },
];

// A clump of thorns that stabs up out of the ground. Shared by Thistlewick's trap and signature.
function thorns(f, x, y, h, hit) {
  const lean = rand(-.16, .16), k0 = rand(TAU);
  FX.dust(x, y, 0, 4);
  M.spawn({ owner: f, x, y: y - h * .45, r: 40, life: 32, hitTo: 12, every: 99, hit, tall: h,
    draw(g, e) {
      const k = Math.min(1, easeOut(Math.min(1, e.t / 6))) * clamp((e.life - e.t) / 9, 0, 1);
      for (const [o, a, s] of [[-19, -.24, .62], [18, .26, .68], [0, 0, 1]]) frame(g, { x: x + o, y: y + 4 }, lean + a, () => {
        const H = h * s * k; g.beginPath(); g.moveTo(-15 * s, 0); g.quadraticCurveTo(-13 * s, -H * .5, Math.sin(k0) * 7, -H); g.quadraticCurveTo(12 * s, -H * .4, 15 * s, 0); g.closePath(); ink(g, 3.4);
        const gr = g.createLinearGradient(-14, 0, 14, -H); gr.addColorStop(0, dark(f.c.moss, .5)); gr.addColorStop(.55, f.c.moss); gr.addColorStop(1, f.c.thorn); g.fillStyle = gr; g.fill();
        for (const q of [.3, .55]) for (const d of [-1, 1]) poly(g, [[d * 9 * s, -H * q + 6], [d * 23 * s, -H * q - 9], [d * 7 * s, -H * q - 8]], f.c.thorn, 9, 2.2);
      });
      if (h > 130) ball(g, x + Math.sin(lean) * h * k, y - h * k * .98, 9 * k + .1, f.c.bloom);
    } });
}
