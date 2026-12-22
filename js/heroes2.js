'use strict';
// ── Second wave of heroes ───────────────────────────────────────────────────
// Uses the same pose library and drawing helpers as heroes.js.

// Hits every foe near a line. Used by beams and bolts.
function rayHit(f, x, y, dx, dy, len, w, hit, seen, dir = f.dir) {
  for (const q of f.foes()) {
    if (seen && seen.has(q)) continue;
    const rx = q.x - x, ry = q.y - 52 - y, along = rx * dx + ry * dy, off = Math.abs(rx * dy - ry * dx);
    if (along > -14 && along < len + 20 && off < w + 34) { if (seen) seen.add(q); q.takeHit(f, hit, dir, q.x, q.y - 55); }
  }
}
function blastHit(f, x, y, r, hit) { for (const q of f.foes()) if (Math.hypot(q.x - x, q.y - 55 - y) < r) q.takeHit(f, hit, sign(q.x - x), q.x, q.y - 55); }
function bolt(g, x0, y0, x1, y1, seed, w, c, a = 1) {
  const r = seeded(1 + (seed * 7919 | 0) % 99991), n = Math.max(4, Math.hypot(x1 - x0, y1 - y0) / 38 | 0), nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, P = [];
  for (let i = 0; i <= n; i++) { const k = i / n, o = i && i < n ? (r() - .5) * 46 : 0; P.push([lerp(x0, x1, k) + nx / l * o, lerp(y0, y1, k) + ny / l * o]); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a;
  line(g, P, rgba(c, .3), w * 3.4); line(g, P, c, w * 1.5); line(g, P, '#ffffff', w * .6);
  for (let i = 1; i < n; i += 2) { const p = P[i], s = r() < .5 ? -1 : 1; line(g, [p, [p[0] + s * (14 + r() * 26), p[1] + 14 + r() * 22]], c, w * .5); }
  g.restore();
}

// ── Looks ───────────────────────────────────────────────────────────────────
const sunderLook = {
  back() {},
  body(g, s, f) {
    const c = f.c, L = f.leak();
    arm(g, s, 0, [c.coat, c.band], [7.5, 8, 9], c.glove, 6);
    legs(g, s, 0, [c.boot, c.boot], [8, 7, 6.5], c.boot, 12);
    legs(g, s, 1, [c.boot, c.boot], [8, 7, 6.5], c.boot, 12);
    frame(g, s.hip, s.lean, () => {        // a coat striped like a lighthouse
      const path = () => { g.beginPath(); g.moveTo(-19, 24); g.quadraticCurveTo(-15, -14, -12, -36); g.lineTo(12, -36); g.quadraticCurveTo(15, -14, 20, 24); g.quadraticCurveTo(0, 30, -19, 24); g.closePath(); };
      path(); ink(g); shade(g, 0, -6, 30, c.coat); g.save(); path(); g.clip();
      for (const y of [-27, -1]) { g.beginPath(); g.moveTo(-24, y + 3); g.quadraticCurveTo(0, y + 8, 24, y + 2); g.lineTo(24, y + 14); g.quadraticCurveTo(0, y + 21, -24, y + 15); g.closePath(); shade(g, 0, y + 9, 22, c.band); }
      g.restore(); line(g, [[4, -34], [5, 26]], dark(c.coat, .45), 2);
      if (L > .03) { g.save(); g.globalAlpha = Math.min(1, L * 1.4) * (.8 + Math.sin(f.t * .3) * .2); for (const p of [[[-9, -28], [-4, -18], [-8, -8]], [[8, -20], [12, -8], [7, 4]], [[-11, 6], [-5, 13], [-9, 22]]]) line(g, p, c.star, 2.6); glow(g, 0, -10, 36 + L * 40, c.star, .8); g.restore(); }
    });
    frame(g, s.head, s.headAng, () => {
      ball(g, 1, 0, 11, c.skin, 11);
      g.beginPath(); g.moveTo(-10, 1); g.quadraticCurveTo(-13, 20, 2, 25); g.quadraticCurveTo(17, 18, 13, 3); g.quadraticCurveTo(7, 7, 1, 5); g.quadraticCurveTo(-5, 7, -10, 1); g.closePath(); ink(g, 2.8); shade(g, 1, 11, 15, c.beard);
      line(g, [[-4, 12], [-2, 19]], dark(c.beard, .25), 1.6); line(g, [[5, 12], [5, 19]], dark(c.beard, .25), 1.6);
      if (!blink(f)) { const e = L > .5 ? c.star : INK; dot(g, 5, -1, 1.8, e, 2.4); dot(g, 10, -1, 1.5, e, 2.3); if (L > .5) glow(g, 7, -1, 16, c.star, L); }
      poly(g, [[-15, -9], [-11, -24], [9, -26], [14, -10]], c.boot, 16); line(g, [[-14, -11], [14, -12]], c.band, 4.5);
      line(g, [[-21, -6], [0, -9], [21, -7]], INK, 8); line(g, [[-21, -6], [0, -9], [21, -7]], light(c.boot, .16), 4.6);
    });
    if (!f.lampOut) this.lamp(g, s, f, c, L);
    arm(g, s, 1, [c.coat, c.band], [8, 8.6, 9.6], c.glove, 6.6);
  },
  lamp(g, s, f, c, L) {
    const h = s.haF, t = s.tip, n = 6; for (let i = 1; i < n; i++) { const x = lerp(h.x, t.x, i / n * .72), y = lerp(h.y, t.y, i / n * .72); g.beginPath(); g.ellipse(x, y, 2.4, 4, -s.wa, 0, TAU); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.strokeStyle = c.iron; g.lineWidth = 1.8; g.stroke(); }
    frame(g, t, -s.wa, () => {
      glow(g, 0, 0, 44 + L * 42 + Math.sin(f.t * .2) * 4, c.star, .9);
      poly(g, [[-5, -16], [5, -16], [10, -9], [-10, -9]], c.iron, 8, 2.6); poly(g, [[-9, -9], [9, -9], [11, 9], [-11, 9]], '#fff3c0', 12, 2.6); poly(g, [[-12, 9], [12, 9], [9, 14], [-9, 14]], c.iron, 8, 2.6);
      const P = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + f.t * .04, r = i % 2 ? 3 : 7.5; P.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, P, c.star, 7, 0);
      line(g, [[-6, -8], [-1, -1], [-5, 7]], INK, 1.4); line(g, [[-1, -1], [6, 3]], INK, 1.2);
    });
  },
};

const isobarLook = {
  back(g, s, f) {      // a jar of captured lightning, worn as a pack
    const c = f.c; frame(g, s.neck, s.lean, () => { rr(g, -25, 0, 16, 25, 5); ink(g); shade(g, -17, 12, 14, '#bfe4ee'); glow(g, -17, 13, 24, c.spark, .7 + Math.sin(f.t * .4) * .25); line(g, [[-19, 4], [-14, 11], [-20, 14], [-16, 21]], '#ffffff', 2.2); line(g, [[-26, 0], [-8, 0]], INK, 7); line(g, [[-26, 0], [-8, 0]], c.boot, 4); });
  },
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.under, c.under], [5.5, 5.5, 5], c.glove, 6);
    legs(g, s, 0, [c.under, c.under], [7, 6.5, 6.5], c.boot, 12);
    legs(g, s, 1, [c.under, c.under], [7, 6.5, 6.5], c.boot, 12);
    this.vane(g, s.haF, s.wa, f);
    limb(g, [s.shF, s.elF, s.haF], [6, 6, 5.4], [c.under, c.under]); ball(g, s.haF.x, s.haF.y, 6.4, c.glove);
    frame(g, s.hip, s.lean, () => {        // wide rain poncho
      const w = Math.sin(f.t * .07) * 2 - clamp(f.vx * f.dir * .7, -5, 7);
      g.beginPath(); g.moveTo(-8, -35); g.quadraticCurveTo(-22, -20, -29 + w, 3); g.quadraticCurveTo(-15, 9 - w * .4, 0, 3); g.quadraticCurveTo(12, 9, 26 + w * .6, 1); g.quadraticCurveTo(19, -20, 9, -35); g.closePath(); ink(g); shade(g, 0, -14, 28, c.coat);
      for (const [a, b] of [[-19, -7], [-24, 0]]) line(g, [[a + w * .6, b - 2], [-2, b - 5], [-a * .9 + w * .4, b - 4]], light(c.coat, .5), 1.8);
      line(g, [[1, -33], [2, 1]], dark(c.coat, .35), 1.8);
    });
    frame(g, s.head, s.headAng, () => {
      ball(g, 1, 1, 10.5, c.skin); line(g, [[8, 7], [11, 6]], INK, 1.6);
      rr(g, 0, -5, 14, 9, 4); ink(g, 2.6); g.fillStyle = blink(f) ? '#33404f' : c.spark; g.fill(); line(g, [[3, -3], [6, -3]], '#ffffff', 1.8);
      g.beginPath(); g.arc(0, -3, 13.5, PI, 0); g.quadraticCurveTo(8, -6, 0, -5); g.quadraticCurveTo(-7, -4, -13.5, -3); g.closePath(); ink(g); shade(g, 0, -10, 15, c.boot);
      line(g, [[0, -16], [0, -25]], INK, 5); line(g, [[0, -16], [0, -25]], c.rod, 2.6);
      const a = f.t * (.12 + Math.min(.35, Math.abs(f.vx) * .04)); for (let i = 0; i < 3; i++) { const q = a + i / 3 * TAU, x = Math.cos(q) * 15; line(g, [[0, -25], [x, -25 + Math.sin(q) * 2.6]], INK, 3.4); ball(g, x, -25 + Math.sin(q) * 2.6, 4.6, i ? c.rod : c.coat); }
    });
  },
  vane(g, h, a, f) {
    const c = f.c; frame(g, h, -a, () => {
      line(g, [[0, -26], [0, 48]], INK, 7); line(g, [[0, -26], [0, 48]], c.rod, 3.8);
      line(g, [[-14, 34], [14, 34]], INK, 6); line(g, [[-14, 34], [14, 34]], c.rod, 3); poly(g, [[14, 28], [24, 34], [14, 40]], c.boot, 7, 2.4); poly(g, [[-14, 34], [-23, 28], [-20, 34], [-23, 40]], c.boot, 7, 2.4);
      poly(g, [[-4, 46], [0, 64], [4, 46]], light(c.rod, .4), 8, 2.4); glow(g, 0, 62, 20, c.spark, .7);
    });
  },
};

const fathomLook = {
  back() {},
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.suit, c.suit], [9, 9.5, 11], c.metal, 0.1); this.fist(g, s.haB, s.faB, far(c.shell), c);
    legs(g, s, 0, [c.suit, c.suit], [9, 8, 8], c.metal, 11);
    legs(g, s, 1, [c.suit, c.suit], [9, 8, 8], c.metal, 11);
    frame(g, s.hip, s.lean, () => {
      g.beginPath(); g.moveTo(-10, 6); g.quadraticCurveTo(-14, -8, -31, -26); g.quadraticCurveTo(-28, -42, 0, -41); g.quadraticCurveTo(28, -42, 30, -26); g.quadraticCurveTo(15, -8, 11, 6); g.closePath(); ink(g); shade(g, 0, -20, 32, c.suit);
      line(g, [[-12, -3], [0, 0], [13, -3]], INK, 8); line(g, [[-12, -3], [0, 0], [13, -3]], c.metal, 4.8);
      for (const [x, y, r] of [[-15, -21, 3.4], [-9, -27, 2.4], [-19, -29, 2.6]]) { ball(g, x, y, r, c.barn); dot(g, x, y, r * .4, INK); }
      dot(g, 12, -18, 7.5, INK); dot(g, 12, -18, 5.5, '#eafcff'); const a = f.meter / 100 * 4.4 - 2.2; line(g, [[12, -18], [12 + Math.sin(a) * 4.6, -18 - Math.cos(a) * 4.6]], '#e2354a', 1.8);
    });
    frame(g, s.head, s.headAng, () => {    // a glass dome of seawater; the pilot is a very small fish
      const R = 19; line(g, [[-15, 13], [15, 13]], INK, 11); line(g, [[-15, 13], [15, 13]], c.metal, 7);
      g.beginPath(); g.arc(0, -3, R, 0, TAU); ink(g); const q = g.createRadialGradient(-5, -9, 2, 0, -3, R); q.addColorStop(0, '#b8fbff'); q.addColorStop(.5, '#2fa8c4'); q.addColorStop(1, '#0f4f7c'); g.fillStyle = q; g.fill();
      const y = Math.sin(f.t * .07) * 2 - 2, w = Math.sin(f.t * .4) * 3;
      poly(g, [[-7, y], [-14, y - 5 + w], [-13, y + 5 + w]], c.fish, 7, 2); ball(g, 0, y, 8.5, c.fish, 7); dot(g, 3.6, y - 1.6, 2.9, '#ffffff'); dot(g, 4.4, y - 1.4, 1.3, INK, blink(f) ? .3 : 1.6); line(g, [[4, y + 3.4], [7.4, y + 2.6]], INK, 1.5);
      line(g, [[1, y - 7], [5, y - 12], [10, y - 9]], INK, 1.5); dot(g, 10.5, y - 8.5, 2.4, '#fffbc9'); glow(g, 10.5, y - 8.5, 18, c.glow, 1);
      g.globalAlpha = .7; line(g, [[-13, -8], [-10, -14], [-5, -17]], '#ffffff', 2.6); g.globalAlpha = 1;
      for (let i = 0; i < 2; i++) { const k = (f.t * .012 + i * .5) % 1; g.globalAlpha = 1 - k; dot(g, -7 + i * 13, 10 - k * 24, 1.5, '#ffffff'); } g.globalAlpha = 1;
    });
    limb(g, [s.shF, s.elF, s.haF], [10, 10.5, 12], [c.suit, c.suit]);
    ball(g, s.shF.x, s.shF.y - 2, 13, c.shell, 11); for (const o of [-6, 0, 6]) line(g, [[s.shF.x + o * .4, s.shF.y - 10], [s.shF.x + o * 1.3, s.shF.y + 5]], dark(c.shell, .3), 1.8);
    this.fist(g, s.haF, s.faF, c.shell, c);
  },
  fist(g, h, a, col, c) { frame(g, h, -a, () => { line(g, [[-10, -7], [10, -7]], INK, 9); line(g, [[-10, -7], [10, -7]], c.metal, 5.6); ball(g, 0, 5, 14, col, 13); for (const x of [-7, 0, 7]) line(g, [[x * .5, -3], [x, 14]], dark(col, .32), 2); }); },
};

const vitrineLook = {
  back(g, s, f) {      // a fan of mirror shards for a cape
    const c = f.c, d = clamp(-f.vy * .02, -.3, .4); frame(g, s.neck, s.lean, () => { for (let i = 0; i < 5; i++) frame(g, { x: -5, y: 5 }, .26 + i * .2 + d + Math.sin(f.t * .05 + i) * .05, () => { poly(g, [[-5, 0], [5, 0], [8, 38 - i * 3], [0, 58 - i * 5], [-7, 34 - i * 3]], i % 2 ? c.mirror : c.rose, 26, 2.8); line(g, [[-2, 8], [2, 36 - i * 3]], 'rgba(255,255,255,.75)', 1.8); }); });
  },
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.suit, c.mirror], [5.4, 5, 4.4], c.rose, 5);
    legs(g, s, 0, [c.suit, c.mirror], [6.4, 5.2, 4], c.suit, 11);
    legs(g, s, 1, [c.suit, c.mirror], [6.4, 5.2, 4], c.suit, 11);
    frame(g, s.hip, s.lean, () => {
      const path = () => { g.beginPath(); g.moveTo(-8, 5); g.quadraticCurveTo(-6, -12, -12, -32); g.lineTo(11, -32); g.quadraticCurveTo(7, -12, 9, 5); g.closePath(); };
      path(); ink(g); shade(g, 0, -14, 20, c.suit); g.save(); path(); g.clip(); for (let y = 0; y < 4; y++) for (let x = -1; x < 2; x++) if ((x + y) % 2 === 0) { const X = x * 9, Y = -28 + y * 11; poly(g, [[X, Y - 9], [X + 7, Y], [X, Y + 9], [X - 7, Y]], y % 2 ? c.rose : c.mirror, 9, 0); } g.restore();
    });
    frame(g, s.head, s.headAng, () => {
      for (const [a, l] of [[-2.5, 24], [-2.05, 27], [-1.55, 25], [-1.05, 21]]) poly(g, [[Math.cos(a - .32) * 8, Math.sin(a - .32) * 8], [Math.cos(a) * l, Math.sin(a) * l], [Math.cos(a + .32) * 8, Math.sin(a + .32) * 8]], c.suit, 14, 2.6);
      ball(g, 1, 0, 11, c.mirror, 13); g.save(); g.beginPath(); g.ellipse(1, 0, 10, 12, 0, 0, TAU); g.clip();
      g.fillStyle = rgba(c.rose, .55); g.beginPath(); g.moveTo(-12, 14); g.lineTo(3, -1); g.lineTo(14, 5); g.lineTo(14, 16); g.fill();   // the face is a cracked mirror
      const o = (f.t * .5) % 70 - 24; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(o, -14); g.lineTo(o + 6, -14); g.lineTo(o - 6, 14); g.lineTo(o - 12, 14); g.fill(); g.restore();
      line(g, [[-6, -10], [3, -1], [0, 11]], INK, 1.5); line(g, [[3, -1], [11, -5]], INK, 1.5);
      if (!blink(f)) { line(g, [[4.4, -.5], [7, 1]], c.suit, 2.6); line(g, [[9, 1], [11, 0]], c.suit, 2.4); }
    });
    arm(g, s, 1, [c.suit, c.mirror], [5.8, 5.4, 4.6], c.rose, 5.4);
    frame(g, s.haF, -s.faF, () => poly(g, [[-5, 3], [5, 3], [3, 18], [-1, 24]], c.mirror, 12, 2.4));
  },
};

const clatterLook = {
  back(g, s, f) {      // scrap drifts around them, faster when the bar is full
    if (f.armOut) return; const n = f.meter >= 100 ? 6 : 3, v = f.meter >= 100 ? .07 : .03;
    for (let i = 0; i < n; i++) { const a = f.t * v + i / n * TAU, x = Math.cos(a) * 37, y = s.hip.y - 22 + Math.sin(a) * 13 + Math.sin(f.t * .06 + i) * 4; if (i % 3 === 0) { gearPath(g, x, y, 7, 7, 2.6, a * 2); ink(g, 2.4); shade(g, x, y, 7, f.c.steel); } else frame(g, { x, y }, a * 2, () => { if (i % 3 === 1) { line(g, [[-6, 0], [6, 0]], INK, 6); line(g, [[-6, 0], [6, 0]], f.c.rust, 3.4); ball(g, 6, 0, 3.6, f.c.rust); } else poly(g, [[-5, -4], [6, -3], [4, 5], [-6, 4]], f.c.steel, 7, 2.2); }); }
  },
  body(g, s, f) {
    const c = f.c;
    arm(g, s, 0, [c.shirt, c.shirt], [6, 6, 5.4], c.skin, 5.4);
    legs(g, s, 0, [c.denim, c.denim], [8, 8, 7.6], c.rust, 12);
    legs(g, s, 1, [c.denim, c.denim], [8, 8, 7.6], c.rust, 12);
    frame(g, s.hip, s.lean, () => {
      ball(g, 0, -14, 14, c.shirt, 15); g.save(); g.beginPath(); g.ellipse(0, -14, 13, 14, 0, 0, TAU); g.clip(); for (const y of [-26, -18]) line(g, [[-16, y], [16, y]], c.stripe, 3.4); g.restore();
      poly(g, [[-13, 5], [-14, -10], [-7, -11], [-6, -19], [10, -19], [11, -10], [14, -9], [13, 5]], c.denim, 18); line(g, [[-6, -19], [-9, -28]], INK, 5.4); line(g, [[-6, -19], [-9, -28]], c.denim, 3); line(g, [[10, -19], [7, -28]], INK, 5.4); line(g, [[10, -19], [7, -28]], c.denim, 3); dot(g, 9, -17, 2, c.steel); dot(g, -5, -17, 2, c.steel); poly(g, [[-2, -13], [7, -13], [6, -5], [-1, -5]], light(c.denim, .16), 7, 1.8);
    });
    frame(g, s.head, s.headAng, () => {
      for (const [x, y, r] of [[-11, 4, 7], [-13, -2, 6], [-8, 8, 5]]) ball(g, x, y, r, c.hair);
      ball(g, 1, 0, 12, c.skin, 11.5); if (blink(f)) { line(g, [[3, 1], [6, 1]], INK, 1.8); line(g, [[9, 1], [11.5, 1]], INK, 1.8); } else { dot(g, 4.6, .6, 2, INK, 3); dot(g, 10.4, .6, 1.7, INK, 2.9); }
      for (const [x, y] of [[3, 5], [6, 6], [10, 5]]) dot(g, x, y, .8, c.hair); line(g, [[5, 8.4], [8, 9], [10.4, 7.8]], INK, 1.6);
      // a dented stew pot, worn proudly
      poly(g, [[-15, -6], [-14, -21], [13, -23], [16, -8]], c.steel, 18); line(g, [[-18, -5], [18, -7]], INK, 7); line(g, [[-18, -5], [18, -7]], light(c.steel, .25), 4); line(g, [[-16, -13], [-29, -17]], INK, 7.5); line(g, [[-16, -13], [-29, -17]], c.rust, 4.4); line(g, [[-2, -19], [2, -14], [7, -17]], dark(c.steel, .35), 2);
    });
    limb(g, [s.shF, s.elF, s.haF], [6.4, 6.4, 6], [c.shirt, c.shirt]); this.magnet(g, s.haF, s.faF, f);
  },
  magnet(g, h, a, f) {
    const c = f.c; frame(g, h, -a, () => {
      const p = () => { g.beginPath(); g.moveTo(-11, 21); g.lineTo(-11, 7); g.arc(0, 7, 11, PI, 0); g.lineTo(11, 21); };
      g.lineCap = 'butt'; g.lineJoin = 'round'; p(); g.strokeStyle = INK; g.lineWidth = 13; g.stroke(); line(g, [[-11, 20], [-11, 25]], INK, 13); line(g, [[11, 20], [11, 25]], INK, 13); g.lineCap = 'butt'; p(); g.strokeStyle = c.magnet; g.lineWidth = 8; g.stroke(); p(); g.strokeStyle = light(c.magnet, .4); g.lineWidth = 2; g.stroke();
      for (const x of [-11, 11]) { g.fillStyle = '#f2f5fa'; g.fillRect(x - 4, 18, 8, 9); }
      if (f.meter >= 100 || (f.move && !f.move.slot)) bolt(g, -11, 29, 11, 29, f.t >> 2, 1.5, c.zap);
    });
  },
};
// One lump of the giant scrap arm.
function junk(g, x, y, a, s, i, c) {
  frame(g, { x, y }, a, () => {
    switch (i % 5) {
      case 0: poly(g, [[-26 * s, -17 * s], [24 * s, -20 * s], [28 * s, 15 * s], [-22 * s, 19 * s]], c.steel, 34 * s); line(g, [[-14 * s, -8 * s], [14 * s, -10 * s]], dark(c.steel, .4), 3); break;
      case 1: ball(g, 0, 0, 23 * s, '#33313f'); ball(g, 0, 0, 12 * s, c.steel); dot(g, 0, 0, 4 * s, INK); break;
      case 2: poly(g, [[-30 * s, -12 * s], [28 * s, -15 * s], [30 * s, 12 * s], [-28 * s, 14 * s]], c.rust, 32 * s); for (const q of [-18, 0, 18]) dot(g, q * s, 0, 2.6 * s, INK); break;
      case 3: gearPath(g, 0, 0, 25 * s, 9, 8 * s, .3); ink(g); shade(g, 0, 0, 25 * s, light(c.rust, .2)); dot(g, 0, 0, 8 * s, INK); break;
      default: poly(g, [[-22 * s, -19 * s], [20 * s, -16 * s], [25 * s, 17 * s], [-20 * s, 20 * s]], c.denim, 30 * s); poly(g, [[-13 * s, -10 * s], [12 * s, -8 * s], [14 * s, 2 * s], [-12 * s, 2 * s]], '#a9e2ee', 14 * s, 2.4);
    }
  });
}

// ── The five ────────────────────────────────────────────────────────────────
HEROES.push(
  {
    id: 'sunder', name: 'SUNDER', role: 'Unstable powerhouse', blurb: 'A lighthouse keeper with a captured star in a cracked lantern. The more hurt they are, the more it leaks: bigger hits, wilder recoil.',
    sigName: 'LIGHTS OUT', sigText: 'The stage goes dark, the lantern shatters, and the star burns clean across the arena. Even Sunder gets thrown back.',
    specials: ['Sweeping Beam', 'Lantern Haul', 'Flare Jump'], leaky: true,
    c: { coat: '#f2ece0', band: '#c4343f', boot: '#39405a', glove: '#6d4b3a', skin: '#d9a07c', beard: '#cfd3de', iron: '#6c7288', star: '#ffe07a' }, col: '#ffe07a',
    rig: { torso: 35, neck: 13, uarm: 19, larm: 19, thigh: 23, shin: 23, foot: 8, shw: 9, hipw: 6, weapon: 46 }, scale: 1.06,
    stats: { weight: 104, run: 5.9, air: 4.7, jump: 14, djump: 13, jumps: 2, grav: .6, fall: 11.6 },
    stance: { lean: .08, af: .5, ae: .9, w: -1.35, bf: .5, be: 1.4 }, runLean: .32, look: sunderLook, chains: [],
    moves: {
      ...normals(['cross', 'finish', 'slash', 'slash', 'skycut', 'lowcut', 'spin', 'aircut', 'upcut', 'plunge'], { pw: 1.28, sp: .92, reach: 6, col: '#ffe59a' }),
      n: { dur: 46, keys: K([0, {}], [10, { lean: -.2, af: 2.7, ae: .4, w: 0 }], [32, { lean: .3, af: 1.3, ae: .1, w: 0, bf: -.7, be: .8 }], [46, {}]),
        tick(f, t) {
          if (!f.gnd && t < 32) f.vy = Math.min(f.vy, 2); if (t !== 11) return; Snd.play('beam', .5); const L = f.leak(), m = f.move, seen = new Set();
          M.spawn({ owner: f, x: f.x, y: f.y, life: 23, noHit: true, front: 1,
            step(e) { if (f.move !== m) { e.life = 0; return; } const p = f.world(f.skel.tip.x, f.skel.tip.y); e.x = p.x; e.y = p.y; e.a = lerp(-.85, .42, e.t / 22); e.len = 290 * (1 + L * .4); rayHit(f, p.x, p.y, Math.cos(e.a) * f.dir, Math.sin(e.a), e.len, 10 + L * 14, { d: 8 * (1 + L * .3), a: 40, b: 5.4, g: .06 }, seen); if (L > .4) f.vx -= f.dir * L * .5; },
            draw(g, e, x, y) { if (e.a === undefined) return; const k = Math.min(1, e.t / 4, (e.life - e.t) / 5), w = (34 + L * 40) * k; g.translate(x, y); g.scale(f.dir, 1); g.rotate(e.a); g.globalCompositeOperation = 'lighter'; for (const [q, a] of [[1.5, .28], [1, .5], [.4, .95]]) { const gr = g.createLinearGradient(0, 0, e.len, 0); gr.addColorStop(0, q < .5 ? `rgba(255,255,255,${a})` : rgba(f.c.star, a)); gr.addColorStop(1, rgba(f.c.star, 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -4); g.lineTo(e.len, -w * q); g.lineTo(e.len, w * q); g.lineTo(0, 4); g.fill(); } } });
        } },
      s: { dur: 42, trail: 'tip', col: '#ffe59a', keys: K([0, {}], [10, { lean: -.3, af: -1.3, ae: .1, w: -.2 }], [15, { lean: .5, af: 1.6, ae: 0, w: .1, tf: -.8, kf: .2, tb: .8, kb: .8, hx: 8 }], [22, { lean: .4, af: 1.6, ae: 0, w: .3, tf: -.8, kf: .2, tb: .8, kb: .8, hx: 8 }], [30, { lean: -.3, af: .3, ae: 1.7, w: .2 }], [42, {}]),
        hits: [{ s: 13, e: 21, x: 104, y: -60, r: 56, d: 8, a: 48, b: 6.4, g: .012, pull: 1 }],
        tick(f, t) { if (!f.gnd && t < 24) f.vy = Math.min(f.vy, 1.6); if (t === 11) { Snd.play('whoosh', .6); f.vx += f.dir * 6; } if (t >= 13 && t < 22) { const p = f.world(f.skel.tip.x + 30, f.skel.tip.y); FX.add({ x: p.x, y: p.y, c: f.c.star, size: 13, life: 18 }); } } },
      u: { dur: 44, air: 1, keys: K([0, {}], [6, { ...TUCK, w: -1 }], [10, { ...RISE, w: 0 }], [28, { ...RISE, w: 0 }], [44, {}]),
        hits: [{ s: 6, e: 15, x: 0, y: -30, r: 58, d: 8, a: 78, b: 6, g: .08 }],
        tick(f, t) { if (t === 6) { const L = f.leak(); f.vy = -19 - L * 2.6; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('fire'); Snd.play('jump', .8); FX.ring(f.x, f.y, 95 + L * 60, f.c.star, 20, 10); FX.burst(16, f.x, f.y, { c: [f.c.star, '#ffffff', '#ff9a5e'], s0: 2, s1: 9, ang: PI / 2, spread: .9, size: 9, life: 26 }); } if (t > 6 && t < 24) FX.add({ x: f.x + rand(-9, 9), y: f.y - 6, vy: 3, c: pick([f.c.star, '#ff9a5e']), size: 11, life: 22 }); } },
      sig: { dur: 96, sig: 1, armor: [0, 96], keys: K([0, {}], [14, { lean: -.1, af: 2.9, ae: .2, w: 0, bf: 2.6, be: .4 }], [28, { lean: -.15, af: 3, ae: .1, w: 0, bf: 2.7, be: .3 }], [34, { lean: .5, af: 1.4, ae: .1, bf: 1.3, be: .1, tf: -.8, kf: .3, tb: .8, kb: .7 }], [44, { lean: -.7, head: -.2, af: 1.5, ae: .2, bf: 1.7, be: .2, tf: .8, kf: .4, tb: .4, kb: .6 }], [78, { lean: -.4, af: 1.2, ae: .5, bf: 1.2, be: .5 }], [96, {}]),
        tick(f, t) {
          if (!f.gnd && t < 34) f.vy = Math.min(f.vy, .2);
          if (t === 2) { M.dark = { n: 180, max: 180 }; Snd.play('warp', .4); }
          if (t !== 34) return; const L = f.leak(); f.lampOut = true; Snd.play('break'); Snd.play('beam'); Snd.play('boom'); M.shake = 26; M.flash = .5;
          FX.burst(26, f.x + f.dir * 40, f.y - 70, { type: 'shard', c: ['#ffffff', f.c.star, f.c.iron], s0: 4, s1: 15, size: 8, g: .3, life: 46 });
          const way = f.dir; f.vx = -way * 10; f.vy = -7; f.gnd = false;
          M.spawn({ owner: f, x: f.x + f.dir * 66, y: f.y - 74, r: 60, life: 96, every: 8, front: 1, hit: { d: 2.6, a: 12, b: 12, g: 0, soft: 1 },
            step(e) { e.r = (55 + Math.min(1, e.t / 24) * 62) * (1 + L * .25); e.vx = way * Math.min(12.5, e.t * .55); M.shake = Math.max(M.shake, 6); for (let i = 0; i < 3; i++) { const a = rand(TAU); FX.add({ x: e.x + Math.cos(a) * e.r * .7, y: e.y + Math.sin(a) * e.r * .7, vx: Math.cos(a) * 5 - e.vx * .4, vy: Math.sin(a) * 5, c: pick([f.c.star, '#ff9a5e', '#ffffff']), size: 12, life: 28 }); } if (e.t % 18 === 0) Snd.play('fire'); },
            draw(g, e, x, y) { const r = e.r; glow(g, x, y, r * 2.6, '#c8501c', .6); g.translate(x, y); g.globalCompositeOperation = 'lighter'; for (const [n, q, c, v] of [[14, 1.45, '#a8430f', .05], [11, 1.1, '#b87416', -.08], [9, .62, '#d8c890', .11]]) { g.fillStyle = c; g.globalAlpha = .75; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + e.t * v, R = r * q * (i % 2 ? .66 : 1 + Math.sin(e.t * .5 + i) * .1); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } g.fill(); } g.globalAlpha = .5; g.fillStyle = f.c.star; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -9); g.lineTo(s * r * 7, 0); g.lineTo(0, 9); g.fill(); } },
            end(e) { Snd.play('ko'); M.shake = 28; M.flash = .7; for (const [r, c, w] of [[280, '#ffffff', 20], [360, f.c.star, 14]]) FX.ring(e.x, e.y, r, c, 30, w); FX.burst(50, e.x, e.y, { c: [f.c.star, '#ff9a5e', '#ffffff'], s0: 4, s1: 20, size: 11, life: 44 }); blastHit(f, e.x, e.y, 225, { d: 13 * (1 + L * .2), a: 42, b: 8.5, g: .135 }); if (M.dark) M.dark.n = Math.min(M.dark.n, 24); } });
        }, end(f) { f.lampOut = false; } },
    },
    ai: { range: 92, sig: (f, t) => Math.abs(t.y - f.y) < 130 && Math.abs(t.x - f.x) < 560 },
  },
  {
    id: 'isobar', name: 'ISOBAR', role: 'Storm-chaser', blurb: 'Drove into one storm too many and came out holding its leash. Fights with a weather vane and a jar of lightning.',
    sigName: 'THUNDERHEAD', sigText: 'Calls a storm cloud over the whole stage. It hurls bolts at rivals while Isobar keeps on fighting.',
    specials: ['Ball Lightning', 'Bolt Ride', 'Upstrike'],
    c: { coat: '#5f86a8', under: '#39465e', boot: '#ff7a45', glove: '#ffb070', skin: '#8a5a3c', rod: '#d8a25c', spark: '#9fe8ff' }, col: '#9fe8ff',
    rig: { torso: 32, neck: 13, uarm: 18, larm: 18, thigh: 21, shin: 21, foot: 8, shw: 9, hipw: 6, weapon: 58 }, scale: 1.02,
    stats: { weight: 91, run: 6.4, air: 5.3, jump: 14.2, djump: 13.2, jumps: 2, grav: .57, fall: 10.8 },
    stance: { lean: .14, af: .6, ae: 1, w: 1.2, bf: .2, be: 1.3 }, runLean: .42, look: isobarLook,
    chains: [{ j: 'neck', ox: -6, oy: 4, n: 7, len: 8, w0: 4, w1: 3, col: 'boot', wave: .3, grav: .12, sway: .22 }],
    moves: {
      ...normals(['cross', 'thrust', 'slash', 'thrust', 'skycut', 'lowcut', 'spin', 'aircut', 'upcut', 'plunge'], { pw: .84, sp: 1.04, reach: 0, col: '#b9f0ff' }),
      n: { dur: 36, keys: K([0, {}], [10, { lean: -.2, af: 2.5, ae: .5, w: .3 }], [15, { lean: .35, af: 1.5, ae: .1, w: 0, bf: -.7, be: .8 }], [36, {}]),
        tick(f, t) { if (t !== 14) return; Snd.play('warp', .8);
          M.spawn({ owner: f, x: f.x + f.dir * 82, y: f.y - 66, vx: f.dir * 4.2, vy: 0, r: 27, life: 120, every: 22, max: 3, hit: { d: 2.2, a: 55, b: 3.6, g: .028 },
            step(e) { e.vx *= .996; e.vy = Math.sin(e.t * .1) * .8; if (e.t % 16 === 0) Snd.play('tick'); FX.add({ x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), c: f.c.spark, size: 5, life: 14 }); },
            draw(g, e, x, y) { glow(g, x, y, 70, f.c.spark, .9); dot(g, x, y, 13 + Math.sin(e.t * .5) * 2, '#ffffff'); for (let i = 0; i < 4; i++) { const a = e.t * .13 + i / 4 * TAU; bolt(g, x, y, x + Math.cos(a) * 32, y + Math.sin(a) * 32, (e.t >> 1) + i * 9, 2, f.c.spark); } },
            end(e) { FX.ring(e.x, e.y, 60, f.c.spark); FX.burst(9, e.x, e.y, { type: 'spark', c: [f.c.spark, '#ffffff'], s0: 3, s1: 9, size: 2.4, life: 16 }); } }); } },
      s: { dur: 36, keys: K([0, {}], [8, { ...TUCK }], [12, { lean: .9, head: -.4, af: 1.6, ae: 0, w: 0, bf: -1.4, be: .2, tf: -.8, kf: .3, tb: .9, kb: .5 }], [24, { lean: .7, head: -.3, af: 1.6, ae: 0, w: 0, bf: -1.4, be: .2, tf: -.8, kf: .3, tb: .9, kb: .5 }], [36, {}]),
        hits: [{ s: 9, e: 21, x: 20, y: -52, r: 42, d: 8.5, a: 48, b: 6, g: .082 }],
        tick(f, t) {
          if (t >= 7 && t < 21) { f.vy = 0; if (f.inp.y < -.4) f.gnd = false; f.ghost = 3; }
          if (t === 8 || t === 13 || t === 18) { Snd.play('hit', 1.7); const x = f.x, y = f.y - 52, zig = (f.inp.y < -.4 ? -44 : 0); f.shift(f.dir * 74, f.gnd ? 0 : zig); const X = f.x, Y = f.y - 52 + (t === 13 ? -16 : 8), k = t;
            M.spawn({ owner: f, x, y, life: 13, noHit: true, front: 1, draw(g, e) { bolt(g, x, y, X, Y, k + (e.t >> 1), 6 * (1 - e.t / 13), f.c.spark); } }); FX.burst(5, x, y, { type: 'spark', c: [f.c.spark, '#ffffff'], s0: 3, s1: 9, size: 2.4, life: 14 }); }
          if (t === 21) { f.vx = f.dir * 4; FX.ring(f.x, f.y - 52, 60, f.c.spark); }
        } },
      u: { dur: 42, air: 1, keys: K([0, {}], [6, TUCK], [10, { ...RISE, w: 0 }], [28, { ...RISE, w: 0 }], [42, {}]),
        hits: [{ s: 6, e: 14, x: 0, y: -80, r: 50, d: 8, a: 84, b: 6, g: .08 }],
        tick(f, t) { if (t !== 6) return; const x = f.x, y = f.y; f.vy = -19.6; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('heavy'); FX.ring(x, y, 80, f.c.spark); M.spawn({ owner: f, x, y, life: 16, noHit: true, front: 1, draw(g, e) { const p = f.lerpPos(); bolt(g, x, y, p.x, p.y - 20, e.t >> 1, 7 * (1 - e.t / 16), f.c.spark); } }); } },
      sig: { dur: 50, sig: 1, armor: [0, 50], keys: K([0, {}], [14, { lean: -.1, af: 2.6, ae: .5, w: 0 }], [20, { lean: -.15, head: -.3, af: 3.1, ae: 0, w: 0, bf: -1, be: .5 }], [38, { lean: -.15, head: -.3, af: 3.1, ae: 0, w: 0, bf: -1, be: .5 }], [50, {}]),
        tick(f, t) {
          if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t !== 18) return; Snd.play('boom'); M.dark = { n: 270, max: 270, k: .5 };
          const puffs = Array.from({ length: 26 }, (_, i) => [(i / 25 - .5) * 900 + rand(-25, 25), rand(-26, 26), rand(52, 98), i % 3]);
          M.spawn({ owner: f, x: 0, y: -470, life: 262, noHit: true, front: 1,
            step(e) { if (e.t < 26 || e.t > 240) return; const last = e.t === 238, list = f.foes(); if (e.t % 30 === 2 || last) for (const q of last ? list : list.length ? [pick(list)] : []) strike(f, clamp(q.x + q.vx * 9, -900, 900), last); if (e.t % 40 === 8) Snd.play('land'); },
            draw(g, e, x) { const k = Math.min(1, e.t / 26, (e.life - e.t) / 20), y = Math.max(-560, M.cam.y - View.h / 2 / M.cam.z + 34); g.globalAlpha = k;   // hugs the top of the view
              for (const pass of [0, 1]) for (const [a, b, r, s] of puffs) { const X = x + a * (.5 + k * .5) + Math.sin(e.t * .02 + a) * 9, Y = y + b; g.beginPath(); g.arc(X, Y + (pass ? -9 : 0), r * k * (pass ? .84 : 1), 0, TAU); g.fillStyle = pass ? ['#5b6684', '#6d7a9a', '#4b5473'][s] : '#252a44'; g.fill(); } g.globalAlpha = 1; if (e.t % 13 < 3) glow(g, x + Math.sin(e.t) * 330, y, 230, f.c.spark, .8); } });
        } },
    },
    ai: { range: 104, any: true, sig: () => true },
  },
  {
    id: 'fathom', name: 'FATHOM', role: 'Crushing heavyweight', blurb: 'A very small lanternfish piloting a very large pressure suit. Came up from the trench to see what all the noise was.',
    sigName: 'CRUSH DEPTH', sigText: 'Floods the arena. Rivals caught underwater are slowed and squeezed, then the whole sea slams shut. Get high to escape.',
    specials: ['Pressure Shot', 'Riptide', 'Geyser'],
    c: { suit: '#e8677a', shell: '#f6b08e', metal: '#8f7bb8', barn: '#f4ead2', fish: '#ffb52e', glow: '#fff39a', water: '#38c6e0' }, col: '#55e0f0',
    rig: { torso: 38, neck: 17, uarm: 21, larm: 21, thigh: 16, shin: 16, foot: 9, shw: 21, hipw: 8 }, scale: 1.08,
    stats: { weight: 111, run: 5.4, air: 4.4, jump: 13.8, djump: 12.8, jumps: 2, grav: .6, fall: 12 },
    stance: { lean: .16, af: .2, ae: .9, bf: .5, be: .9, tf: -.3, kf: .3, tb: .4, kb: .4 }, runLean: .3, look: fathomLook, chains: [],
    moves: {
      ...normals(['jab', 'cross', 'haymaker', 'haymaker', 'upper', 'slam', 'spin', 'overhead', 'upper', 'stomp'], { pw: .97, sp: 1.2, reach: 4, col: '#7deaf5' }),
      n: { dur: 40, keys: K([0, {}], [12, { lean: -.25, af: -1, ae: 1.4, bf: .6, be: 1 }], [17, { ...REACH }], [28, { ...REACH }], [40, {}]),
        tick(f, t) { if (t !== 16) return; Snd.play('jump', .4); Snd.play('wind');
          M.spawn({ owner: f, x: f.x + f.dir * 58, y: f.y - 68, vx: f.dir * 13, r: 14, life: 58, once: true, hit: { d: 6.5, a: 28, b: 7, g: .05 },
            step(e) { e.vx *= .95; e.r = 14 + e.t * .52; if (e.t % 4 === 0) FX.add({ x: e.x, y: e.y + rand(-9, 9), vy: -1, c: f.c.water, size: 5, life: 22 }); },
            draw(g, e, x, y) { const r = e.r * (1 + Math.sin(e.t * .4) * .06); glow(g, x, y, r * 2, f.c.water, .5); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(60,190,225,.5)'; g.fill(); g.strokeStyle = '#d8fbff'; g.lineWidth = 3.4; g.stroke(); line(g, [[x - r * .55, y - r * .25], [x - r * .25, y - r * .6]], '#ffffff', 4); },
            end(e) { Snd.play('land'); FX.ring(e.x, e.y, e.r * 2.2, f.c.water, 16, 8); splash(f, e.x, e.y, 12); } }); } },
      s: { dur: 48, armor: [9, 26], keys: K([0, {}], [9, { lean: -.2, af: -.6, ae: 1.2, bf: -.3, be: 1.2 }], [14, { lean: .6, head: -.3, af: 1.5, ae: .2, bf: 1.7, be: .2, tf: -.3, kf: 1, tb: .4, kb: 1.2 }], [32, { lean: .5, head: -.3, af: 1.5, ae: .2, bf: 1.7, be: .2, tf: -.3, kf: 1, tb: .4, kb: 1.2 }], [48, {}]),
        hits: [{ s: 12, e: 32, x: 40, y: -42, r: 48, d: 11, a: 56, b: 6, g: .088 }],
        tick(f, t) { if (t === 11) { Snd.play('wind'); M.spawn({ owner: f, x: f.x, y: f.y, life: 26, noHit: true, step(e) { e.x = f.x; e.y = f.y; if (f.state !== 'attack') e.life = 0; }, draw(g, e, x, y) { const k = Math.min(1, e.t / 6, (e.life - e.t) / 6); g.translate(x, y); g.scale(f.dir * k, k); const w = Math.sin(e.t * .5) * 4; g.beginPath(); g.moveTo(-110, 8); g.quadraticCurveTo(-20, 0, 6, -70 + w); g.quadraticCurveTo(24, -112, 66, -92); g.quadraticCurveTo(38, -84, 42, -56); g.quadraticCurveTo(46, -18, 74, 8); g.closePath(); const q = g.createLinearGradient(0, -100, 0, 8); q.addColorStop(0, '#dcffff'); q.addColorStop(.3, f.c.water); q.addColorStop(1, '#1668a8'); g.fillStyle = q; ink(g); g.globalAlpha = .9; g.fill(); line(g, [[2, -58 + w], [22, -92], [58, -91]], '#ffffff', 5); } }); } if (t >= 11 && t < 33) { dash(f, 11.5); if (!f.gnd) f.vy = Math.min(f.vy, 1.2); if (t % 3 === 0) splash(f, f.x - f.dir * 20, f.y, 2); } if (t >= 33) f.vx *= .85; } },
      u: { dur: 46, air: 1, keys: K([0, {}], [6, TUCK], [10, { ...RISE, af: 2.4, bf: 2.1 }], [30, { ...RISE, af: 2.4, bf: 2.1 }], [46, {}]),
        hits: [{ s: 6, e: 20, x: 0, y: -40, r: 54, d: 3, a: 86, b: 7, g: .035, every: 7 }],
        tick(f, t) { if (t === 6) { Snd.play('wind'); const x = f.x, y = f.y + 14; f.gnd = false; M.spawn({ owner: f, x, y, life: 34, noHit: true, draw(g, e) { const p = f.lerpPos(), k = clamp((e.life - e.t) / 12, 0, 1), top = Math.min(y - 10, p.y + 8), w = 27 * k; g.globalAlpha = .85 * k; g.beginPath(); g.moveTo(x - w * 1.3, y); for (let i = 0; i <= 8; i++) g.lineTo(lerp(x, p.x, i / 8) - w + Math.sin(e.t * .7 + i) * 5, lerp(y, top, i / 8)); for (let i = 8; i >= 0; i--) g.lineTo(lerp(x, p.x, i / 8) + w + Math.sin(e.t * .7 + i * 1.3) * 5, lerp(y, top, i / 8)); g.closePath(); g.fillStyle = f.c.water; ink(g); g.fill(); for (const o of [-9, 7]) line(g, [[x + o, y], [p.x + o, top]], '#dcffff', 4); } }); } if (t >= 6 && t < 22) { f.vy = -16 + (t - 6) * .35; f.vx = clamp(f.vx + f.inp.x * .7, -5, 5); f.gnd = false; splash(f, f.x, f.y, 2); } } },
      sig: { dur: 60, sig: 1, armor: [0, 60], keys: K([0, {}], [14, { lean: .5, af: .3, ae: .5, bf: .5, be: .5, tf: .5, kf: 1, tb: -.3, kb: .8 }], [24, { lean: -.2, af: 2.7, ae: .2, bf: 2.6, be: .2 }], [46, { lean: -.2, af: 2.8, ae: .2, bf: 2.7, be: .2 }], [60, {}]),
        tick(f, t) {
          if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t !== 18) return; Snd.play('boom'); Snd.play('wind'); M.shake = 14;
          M.spawn({ owner: f, x: 0, y: 420, life: 214, noHit: true, front: 1, lvl: 420,
            step(e) {
              e.lvl = e.t < 46 ? lerp(420, -300, easeIO(e.t / 46)) : e.t < 182 ? -300 + Math.sin(e.t * .06) * 9 : lerp(-300, 460, easeIO((e.t - 182) / 32));
              for (const q of f.foes()) if (q.y > e.lvl + 14 && e.t < 170) { q.vx *= .93; if (q.vy > 2) q.vy *= .86; if (e.t % 22 === 0) q.takeHit(f, { d: 1.7, a: 90, b: 1.6, g: 0, soft: 1 }, 1, q.x, q.y - 55); if (e.t % 5 === 0) FX.add({ x: q.x + rand(-16, 16), y: q.y - 80, vy: -2.4, type: 'ring', c: '#dcffff', size: 7, w: 2.4, life: 30 }); }
              if (e.t % 2 === 0) FX.add({ x: rand(-900, 900), y: rand(Math.max(-280, e.lvl), 420), vy: -2, c: f.c.water, size: 5, life: 40 }); if (e.t % 34 === 0) Snd.play('wind');
              if (e.t === 172) { Snd.play('ko'); M.shake = 28; M.flash = .55; for (const q of f.foes()) if (q.y > e.lvl + 14) { FX.ring(q.x, q.y - 55, 200, '#dcffff', 24, 16); splash(f, q.x, q.y - 55, 24); q.takeHit(f, { d: 15, a: 54, b: 8.5, g: .135 }, sign(q.x - f.x), q.x, q.y - 55); } }
            },
            draw(g, e) { const top = e.lvl; g.beginPath(); g.moveTo(-2200, 1500); for (let x = -2200; x <= 2200; x += 60) g.lineTo(x, top + Math.sin(x * .011 + e.t * .09) * 11 + Math.sin(x * .023 - e.t * .06) * 6); g.lineTo(2200, 1500); g.closePath(); const q = g.createLinearGradient(0, top, 0, top + 760); q.addColorStop(0, 'rgba(120,240,250,.42)'); q.addColorStop(.15, 'rgba(30,150,205,.44)'); q.addColorStop(1, 'rgba(6,30,92,.72)'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(235,255,255,.9)'; g.lineWidth = 7; g.stroke();
              g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(150,240,255,.07)'; for (let i = 0; i < 7; i++) { const x = -900 + i * 290 + Math.sin(e.t * .02 + i) * 40; g.beginPath(); g.moveTo(x, top + 14); g.lineTo(x + 70, top + 14); g.lineTo(x - 60, top + 620); g.lineTo(x - 200, top + 620); g.fill(); }
              const near = clamp(1 - (e.t - 150) / 22, 0, 1); if (e.t > 150 && e.t < 172) for (const v of f.foes()) if (v.y > top + 14) { g.strokeStyle = '#dcffff'; g.lineWidth = 5; g.beginPath(); g.arc(v.x, v.y - 55, 50 + near * 130, 0, TAU); g.stroke(); } } });
        } },
    },
    ai: { range: 90, any: true, sig: (f, t) => t.y > -200 },
  },
  {
    id: 'vitrine', name: 'VITRINE', role: 'Trickster', blurb: 'A burglar who stole their own reflection and never gave it back. Hard to pin down, and harder to tell apart.',
    sigName: 'HALL OF MIRRORS', sigText: 'Splits into five reflections that rush rivals from every side, then shatter in their faces.',
    specials: ['Shard Fan', 'Trade Places', 'Looking Glass'],
    c: { suit: '#352a4a', mirror: '#d3e4f4', rose: '#ff5c9e' }, col: '#ff9cc8',
    rig: { torso: 31, neck: 14, uarm: 18, larm: 18, thigh: 25, shin: 25, foot: 5, shw: 7, hipw: 5 }, scale: 1.01,
    stats: { weight: 86, run: 7.6, air: 5.9, jump: 14.6, djump: 13.4, jumps: 2, grav: .58, fall: 11 },
    stance: { lean: .2, af: .9, ae: 1.2, bf: -.6, be: 1.1, tf: -.4, kf: .5, tb: .5, kb: .8 }, runLean: .55, look: vitrineLook, chains: [],
    moves: {
      ...normals(['jab', 'cross', 'finish', 'round', 'hikick', 'sweep', 'spin', 'airkick', 'upkick', 'stomp'], { pw: .9, sp: .92, reach: 4, col: '#ffc0dc' }),
      n: { dur: 28, keys: K([0, {}], [7, { lean: -.15, af: -.8, ae: .6 }], [12, { ...REACH }], [28, {}]),
        tick(f, t) { if (t !== 11) return; Snd.play('break', 1); for (const a of [-.24, 0, .24]) M.spawn({ owner: f, x: f.x + f.dir * 36, y: f.y - 66, vx: f.dir * Math.cos(a) * 13, vy: Math.sin(a) * 13, r: 12, life: 32, once: true, ground: 'die', hit: { d: 2.9, a: 38, b: 3.6, g: .024 }, draw(g, e, x, y) { frame(g, { x, y }, Math.atan2(e.vy, e.vx), () => { poly(g, [[19, 0], [-6, -7], [-13, 0], [-5, 6]], f.c.mirror, 14, 2.4); line(g, [[-6, -2], [10, -1]], '#ffffff', 1.8); }); }, end(e) { FX.burst(4, e.x, e.y, { type: 'shard', c: [f.c.mirror, f.c.rose], s0: 1, s1: 5, size: 4, life: 18 }); } }); } },
      s: { dur: 36, keys: K([0, {}], [8, { lean: -.2, af: 2.4, ae: .8 }], [13, { ...REACH }], [22, { ...REACH }], [36, {}]),
        tick(f, t) { if (!f.gnd && t < 20) f.vy = Math.min(f.vy, 1.4); if (t !== 12) return; Snd.play('warp', 1.3);
          M.spawn({ owner: f, x: f.x + f.dir * 40, y: f.y - 60, vx: f.dir * 17, r: 26, life: 23, noHit: true, front: 1,
            step(e) { FX.add({ x: e.x, y: e.y, c: f.c.rose, size: 7, life: 14 }); const q = f.foes().find(q => !q.inv && q.state !== 'ledge' && q.touch(e.x, e.y, e.r)); if (!q || f.state === 'hurt') return; e.life = 0;
              const ax = f.x, ay = f.y, bx = q.x, by = q.y; for (const [x, y] of [[ax, ay], [bx, by]]) { FX.ring(x, y - 55, 80, f.c.rose, 20, 9); FX.burst(14, x, y - 55, { type: 'shard', c: [f.c.mirror, f.c.rose, '#ffffff'], s0: 2, s1: 9, size: 8, life: 28 }); }
              const fg = f.gnd, fp = f.plat, qg = q.gnd, qp = q.plat; f.endMove(); f.set('free'); f.shift(bx - ax, by - ay); q.shift(ax - bx, ay - by); f.gnd = qg; f.plat = qp; q.gnd = fg; q.plat = fp; f.dir = sign(ax - bx) || f.dir; f.vx = 0; f.inv = Math.max(f.inv, 10); Snd.play('break'); q.takeHit(f, { d: 7, a: 62, b: 5.6, g: .045 }, sign(ax - bx), q.x, q.y - 55); },
            draw(g, e, x, y) { frame(g, { x, y }, e.t * .5, () => { ball(g, 0, 0, 13, f.c.rose, 23); dot(g, 0, 0, 9, f.c.mirror, 18); line(g, [[-4, -8], [2, 8]], '#ffffff', 3); }); } }); } },
      u: { dur: 34, air: 1, keys: K([0, {}], [5, TUCK], [16, { ...RISE }], [34, {}]),
        hits: [{ s: 14, e: 18, x: 0, y: -60, r: 58, d: 7, a: 80, b: 6, g: .075 }],
        tick(f, t) { if (t === 5) { f.ghost = 10; f.inv = Math.max(f.inv, 10); f.gnd = false; Snd.play('warp', 1.6); f.warp = [f.inp.x * .75, 1]; this.pop(f); } if (t >= 5 && t < 14) { f.vx = 0; f.vy = -.6; f.shift(f.warp[0] * 23, -24); } if (t === 14) { f.vy = -8; f.vx = f.warp[0] * 5; Snd.play('break'); this.pop(f); } },
        pop(f) { FX.ring(f.x, f.y - 55, 76, f.c.mirror, 18, 8); FX.burst(12, f.x, f.y - 55, { type: 'shard', c: [f.c.mirror, f.c.rose], s0: 2, s1: 8, size: 7, life: 26 }); } },
      sig: { dur: 46, sig: 1, armor: [0, 46], keys: K([0, {}], [14, { lean: .1, af: 1.5, ae: 1.7, bf: 1.4, be: 1.8, tf: .3, kf: .5, tb: -.2, kb: .4 }], [20, { lean: -.1, af: 1.9, ae: .1, bf: -1.9, be: .1, tf: -.4, kf: .1, tb: .4, kb: .1 }], [34, { lean: -.1, af: 1.9, ae: .1, bf: -1.9, be: .1 }], [46, {}]),
        tick(f, t) {
          if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t !== 18) return; Snd.play('break'); Snd.play('bell'); FX.ring(f.x, f.y - 55, 330, f.c.mirror, 28, 14);
          for (let i = 0; i < 5; i++) mirrorImage(f, i);
        } },
    },
    ai: { range: 78, any: true, sig: (f, t) => Math.abs(t.x) < M.hw + 40 },
  },
  {
    id: 'clatter', name: 'CLATTER', role: 'Scrap engineer', blurb: 'A junkyard kid with a homemade super-magnet and a stew pot for a helmet. If it is metal, it is already theirs.',
    sigName: 'JUNKYARD GIANT', sigText: 'Drags in every scrap of metal nearby and builds a colossal arm: one huge punch, then an overhead slam.',
    specials: ['Scrap Toss', 'Full Pull', 'Manhole Lift'],
    c: { denim: '#3f7d78', shirt: '#f3dfb8', stripe: '#e0823c', skin: '#e8b48e', hair: '#c8502c', steel: '#9fabbd', rust: '#b5623a', magnet: '#1fae5c', zap: '#7dff9e' }, col: '#5fe88a',
    rig: { torso: 28, neck: 14, uarm: 17, larm: 16, thigh: 18, shin: 18, foot: 8, shw: 9, hipw: 6 }, scale: 1.04,
    stats: { weight: 98, run: 7.1, air: 5.3, jump: 14, djump: 13, jumps: 2, grav: .57, fall: 10.8 },
    stance: { lean: .16, af: .5, ae: 1.2, bf: .6, be: 1.5 }, runLean: .48, look: clatterLook, chains: [],
    moves: {
      ...normals(['cross', 'jab', 'haymaker', 'haymaker', 'upper', 'slam', 'spin', 'overhead', 'upkick', 'stomp'], { pw: 1.32, sp: .82, reach: 22, col: '#a8ffc0' }),
      n: { dur: 34, keys: K([0, {}], [10, { lean: -.25, af: -1.3, ae: .5 }], [15, { lean: .45, af: 1.9, ae: .1, bf: -.6, be: 1 }], [34, {}]),
        tick(f, t) { if (t !== 14) return; Snd.play('whoosh', .8); const kind = Math.random() * 5 | 0, heavy = kind === 1 || kind === 3;
          M.spawn({ owner: f, x: f.x + f.dir * 40, y: f.y - 74, vx: f.dir * (heavy ? 7.6 : 9.6), vy: heavy ? -6.6 : -4.4, g: .4, r: 20, life: 110, once: true, ground: heavy ? 'roll' : 'die', hit: { d: heavy ? 9 : 8, a: 46, b: 4.8, g: .055 },
            draw(g, e, x, y) { junk(g, x, y, e.x * .045, .72, kind, f.c); }, end(e) { Snd.play('guard'); FX.burst(8, e.x, e.y, { type: 'gear', c: [f.c.steel, f.c.rust], s0: 2, s1: 7, g: .3, size: 5 }); } }); } },
      s: { dur: 46, trail: 'haF', keys: K([0, {}], [8, { ...REACH }], [26, { lean: -.25, af: 1.6, ae: .05, bf: 1.4, be: .3, tf: -.8, kf: .3, tb: .6, kb: .6 }], [30, { lean: .55, af: 1.7, ae: .05, bf: -.9, be: .8, tf: -.7, kf: .2, tb: .8, kb: .8, hx: 12 }], [36, { lean: .5, af: 1.6, ae: .05, bf: -.9, be: .8 }], [46, {}]),
        hits: [{ s: 28, e: 32, x: 58, y: -56, r: 42, d: 10, a: 40, b: 6, g: .095 }],
        tick(f, t) {
          if (!f.gnd && t < 30) f.vy = Math.min(f.vy, 1.2); if (t === 9) Snd.play('warp', .5);
          if (t >= 9 && t < 27) { const p = f.world(f.skel.haF.x + 20, f.skel.haF.y); for (const q of f.foes()) { const dx = (q.x - f.x) * f.dir; if (dx > 46 && dx < 330 && Math.abs(q.y - f.y) < 130 && q.state !== 'guard') { q.pull(-f.dir * 1.5, clamp((f.y - q.y) * .008, -.35, .35)); if (t % 4 === 0) { const X = q.x, Y = q.y - 55, k = t; M.spawn({ owner: f, x: X, y: Y, life: 6, noHit: true, front: 1, draw(g, e) { bolt(g, p.x, p.y, X, Y, k + e.t, 2.4, f.c.zap, .8); } }); } } } if (t % 3 === 0) FX.ring(p.x + f.dir * (90 - (t % 9) * 9), p.y, 34, f.c.zap, 14, 4); }
          if (t === 27) Snd.play('whoosh', .7);
        } },
      u: { dur: 42, air: 1, keys: K([0, {}], [6, { ...TUCK, af: .1, ae: .1 }], [10, { lean: .1, af: .1, ae: 0, bf: -1.6, be: .4, tf: .5, kf: 1, tb: -.1, kb: .9 }], [30, { lean: .1, af: .1, ae: 0, bf: -1.6, be: .4, tf: .5, kf: 1, tb: -.1, kb: .9 }], [42, {}]),
        hits: [{ s: 6, e: 14, x: 0, y: -20, r: 54, d: 8, a: 76, b: 6, g: .08 }],
        tick(f, t) { if (t !== 6) return; f.vy = -20; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('guard'); Snd.play('warp', 1.5); FX.ring(f.x, f.y, 86, f.c.zap, 20, 9);
          M.spawn({ owner: f, x: f.x, y: f.y + 8, life: 40, noHit: true, step(e) { if (e.t < 24 && f.state === 'attack') { e.x = f.x; e.y = f.y + 8; } else { e.vy += .5; } }, draw(g, e, x, y) { g.globalAlpha = Math.min(1, (e.life - e.t) / 8); line(g, [[x - 28, y + 4], [x + 28, y + 4]], INK, 15); line(g, [[x - 28, y + 4], [x + 28, y + 4]], dark(f.c.steel, .3), 10); ball(g, x, y, 33, f.c.steel, 9); for (const o of [-16, 0, 16]) dot(g, x + o, y, 4, dark(f.c.steel, .45), 2); if (e.t < 20) bolt(g, x - 20, y, x + 20, y, e.t, 2, f.c.zap); } }); } },
      sig: { dur: 136, sig: 1, armor: [0, 136], keys: K([0, {}], [14, { lean: -.15, af: 2.9, ae: .1, bf: 2.6, be: .3 }], [48, { lean: -.4, af: -1.7, ae: .5, bf: 1.2, be: .8, tf: -.6, kf: .6, tb: .5, kb: .6 }], [55, { lean: .6, af: 1.6, ae: 0, bf: -1, be: .6, tf: -.8, kf: .2, tb: .9, kb: .8 }], [74, { lean: .5, af: 1.6, ae: 0, bf: -1, be: .6, tf: -.8, kf: .2, tb: .9, kb: .8 }], [94, { lean: -.35, af: 2.9, ae: .2, bf: 2.6, be: .3 }], [102, { lean: .95, head: -.4, af: .9, ae: 0, bf: .9, be: .1, tf: .7, kf: 1.3, tb: -.4, kb: 1 }], [120, { lean: .9, head: -.4, af: .9, ae: 0, bf: .9, be: .1, tf: .7, kf: 1.3, tb: -.4, kb: 1 }], [136, {}]),
        tick(f, t) {
          if (!f.gnd) f.vy = Math.min(f.vy, .25); f.vx *= .8; if (t !== 12) return; f.armOut = true; Snd.play('warp', .4); scrapArm(f);
        }, end(f) { f.armOut = false; } },
    },
    ai: { range: 88, sig: (f, t) => Math.abs(t.y - f.y) < 170 && Math.abs(t.x - f.x) > 40 && Math.abs(t.x - f.x) < 430 },
  },
);

// ── Pieces the signatures use ───────────────────────────────────────────────
function splash(f, x, y, n) { FX.burst(n, x, y, { c: [f.c.water, '#dcffff', '#2b8fd0'], s0: 2, s1: 9, ang: -PI / 2, spread: 1.4, g: .32, size: 6, life: 28 }); }

function strike(f, x, big) {     // a warning flicker, then the bolt
  let y = 520; for (const p of M.plats) if (Math.abs(x - p.x) < p.w / 2) y = Math.min(y, p.y); const top = -430, k = Math.random() * 999 | 0;
  M.spawn({ owner: f, x, y, life: 32, noHit: true, front: 1,
    step(e) { if (e.t !== 17) return; Snd.play('heavy'); M.shake = Math.max(M.shake, 11); M.flash = Math.max(M.flash, .12); FX.ring(x, y, 80, f.c.spark, 18, 9); FX.burst(14, x, y, { type: 'spark', c: [f.c.spark, '#ffffff'], s0: 4, s1: 13, ang: -PI / 2, spread: 1.3, size: 2.8, life: 20 });
      for (const q of f.foes()) if (Math.abs(q.x - x) < 48 && q.y > top) q.takeHit(f, big ? { d: 9, a: 64, b: 7.5, g: .115 } : { d: 3.4, a: 72, b: 5.2, g: .02 }, sign(q.x - x), q.x, q.y - 55); },
    draw(g, e) { if (e.t < 17) { g.globalCompositeOperation = 'lighter'; const a = .1 + e.t / 17 * .2; g.fillStyle = rgba(f.c.spark, a); g.fillRect(x - 24, top, 48, y - top); g.fillStyle = rgba(f.c.spark, .7); g.beginPath(); g.ellipse(x, y, 44 * e.t / 17, 7, 0, 0, TAU); g.fill(); } else { const q = 1 - (e.t - 17) / 15; bolt(g, x + 18, top, x, y, k + (e.t >> 1), (big ? 15 : 10) * q, f.c.spark); glow(g, x, y, 130 * q, f.c.spark, 1); } } });
}

function mirrorImage(f, i) {
  const p = new Fighter(f.def, f.slot, 0), side = i % 2 ? 1 : -1, x = clamp(f.x + side * (70 + i * 62), -M.hw + 30, M.hw - 30); p.c = f.c; p.outfit = f.outfit; p.live = false; p.x = p.px = x; p.y = p.py = f.gnd ? f.y : Math.min(f.y, 0); if (f.gnd && Math.abs(x) <= M.hw && !(f.plat && f.plat.main)) p.y = p.py = 0;
  M.spawn({ owner: f, x: p.x, y: p.y, life: 190, noHit: true, wait: 26 + i * 17,
    step(e) {
      p.px = p.x; p.py = p.y; p.pfv = p.fv; p.pgv = p.gv; p.pspin = p.spin; for (const k of POSE_KEYS) p.ppose[k] = p.pose[k]; p.t++;
      const q = f.foes().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      if (p.state === 'attack') { p.mt++; p.vx *= .86; if (p.mt === p.move.s + 1) { Snd.play('whoosh'); const seen = new Set(); rayHit(f, p.x - p.dir * 20, p.y - 60, p.dir, 0, 90, 26, { d: 4.2, a: 58, b: 5.4, g: .045 }, seen, p.dir); if (seen.size) Snd.play('break'); } if (p.mt > p.move.s + 9) e.life = 0; }
      else if (e.t > e.wait && q) { p.dir = sign(q.x - p.x); p.vx = clamp(p.vx + p.dir * 1.6, -11, 11); p.y += clamp(q.y - p.y, -9, 9); p.gnd = q.gnd; if (Math.abs(q.x - p.x) < 62 && Math.abs(q.y - p.y) < 60 || e.t > e.wait + 80) { p.state = 'attack'; p.move = p.def.moves.side; p.mt = 6; p.hitMap = new Map(); } }
      else p.dir = q ? sign(q.x - p.x) : p.dir;
      p.x += p.vx; e.x = p.x; e.y = p.y; p.animate(1);
    },
    draw(g, e) { g.globalAlpha = Math.min(1, e.t / 12) * .82; p.draw(g, M.al); g.globalAlpha = 1; glow(g, p.x, p.y - 55, 80, f.c.mirror, .35 + Math.sin(e.t * .3) * .1); },
    end() { FX.ring(p.x, p.y - 55, 90, f.c.mirror, 18, 8); FX.burst(18, p.x, p.y - 55, { type: 'shard', c: [f.c.mirror, f.c.rose, '#ffffff'], s0: 2, s1: 11, size: 9, g: .2, life: 36 }); } });
}

function scrapArm(f) {
  const d = f.dir, seenA = new Set(), seenB = new Set();
  // [frame, elbow x, y, fist x, y] relative to the hero's feet
  const P = [[0, -50, -160, -70, -210], [34, -100, -170, -175, -240], [38, -110, -170, -190, -230], [45, 150, -120, 318, -72], [62, 146, -124, 308, -74], [82, 60, -250, 130, -370], [90, 150, -170, 262, -48], [108, 150, -160, 262, -48], [124, 150, -160, 262, -48]];
  const at = t => { let i = 0; while (i < P.length - 2 && t >= P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = easeIO(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); return a.map((v, j) => lerp(v, b[j], k)); };
  M.spawn({ owner: f, x: f.x, y: f.y, life: 116, noHit: true, front: 1,
    step(e) {
      if (f.move !== f.def.moves.sig) { e.life = Math.min(e.life, e.t); return; } e.x = f.x; e.y = f.y; const p = at(e.t), fx = f.x + d * p[3], fy = f.y + p[4]; e.fx = fx; e.fy = fy;
      if (e.t < 36) { M.shake = Math.max(M.shake, 3); if (e.t % 5 === 0) Snd.play('guard'); for (let i = 0; i < 2; i++) { const a = rand(TAU), r = rand(200, 380); FX.add({ x: fx + Math.cos(a) * r, y: fy + Math.sin(a) * r, vx: -Math.cos(a) * r / 17, vy: -Math.sin(a) * r / 17, type: i ? 'gear' : 'shard', c: pick([f.c.steel, f.c.rust]), size: 9, life: 17, drag: 1, vr: .3 }); } }
      if (e.t === 39 || e.t === 84) Snd.play('whoosh', .5);
      const swing = (seen, r, hit) => { for (const q of f.foes()) if (!seen.has(q) && q.touch(fx, fy, r)) { seen.add(q); q.takeHit(f, hit, d, q.x, q.y - 55); } };
      if (e.t >= 40 && e.t <= 47) swing(seenA, 82, { d: 8, a: 72, b: 7.4, g: .012 });
      if (e.t >= 85 && e.t <= 93) swing(seenB, 104, { d: 17, a: 46, b: 8.8, g: .14 });
      if (e.t === 45) { M.shake = 16; FX.ring(fx, fy, 130, f.c.zap, 18, 12); } if (e.t === 90) { Snd.play('boom'); Snd.play('heavy'); M.shake = 30; M.flash = .4; FX.dust(fx, f.y, 0, 18); FX.ring(fx, f.y - 20, 250, f.c.zap, 26, 16); FX.burst(20, fx, f.y - 20, { type: 'gear', c: [f.c.steel, f.c.rust], s0: 4, s1: 13, ang: -PI / 2, spread: 1.2, g: .35, size: 8, life: 46 }); }
    },
    draw(g, e, x, y) {
      const p = at(e.t + (M.al || 0)), k = Math.min(1, e.t / 30), S = { x: 0, y: -84 }, E = { x: p[1], y: p[2] }, F = { x: p[3], y: p[4] }, c = f.c; g.translate(x, y); g.scale(d, 1);
      const seg2 = (a, b, n, s, o) => { const an = Math.atan2(b.y - a.y, b.x - a.x); for (let i = 0; i < n; i++) if ((i + o) / 13 < k) junk(g, lerp(a.x, b.x, (i + .5) / n), lerp(a.y, b.y, (i + .5) / n), an + Math.sin(i * 3 + o) * .3, s * (.8 + i / n * .3), i * 2 + o, c); };
      if (e.t > 6) { bolt(g, S.x, S.y, E.x, E.y, e.t >> 1, 4, c.zap); bolt(g, E.x, E.y, F.x, F.y, (e.t >> 1) + 5, 4, c.zap); }
      seg2(S, E, 4, .78, 0); seg2(E, F, 5, 1, 4);
      if (k > .7) { const an = Math.atan2(F.y - E.y, F.x - E.x); glow(g, F.x, F.y, 150, c.zap, .55); frame(g, F, an, () => { const q = (k - .7) / .3; g.scale(q, q); junk(g, -20, 0, .1, 1.7, 0, c); junk(g, 6, 4, 0, 2, 4, c); for (let i = 0; i < 4; i++) { const Y = -45 + i * 30; rr(g, 26, Y - 13, 46, 27, 8); ink(g, 4); shade(g, 48, Y, 28, i % 2 ? c.steel : c.rust); dot(g, 60, Y, 3.4, INK); } rr(g, -4, 38, 52, 25, 8); ink(g, 4); shade(g, 22, 50, 28, c.steel); }); }
    },
    end(e) { Snd.play('break'); const p = at(e.t); for (const [X, Y] of [[p[1], p[2]], [p[3], p[4]], [(p[1] + p[3]) / 2, (p[2] + p[4]) / 2]]) FX.burst(12, f.x + d * X, f.y + Y, { type: pick(['gear', 'shard']), c: [f.c.steel, f.c.rust, f.c.denim], s0: 2, s1: 8, g: .4, size: 11, life: 50 }); } });
}
