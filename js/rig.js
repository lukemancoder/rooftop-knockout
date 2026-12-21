'use strict';
// ── Skeleton ────────────────────────────────────────────────────────────────
// Limb angles are absolute, in the facing-right frame: 0 points down, positive
// swings forward. `f` limbs are nearest the camera, `b` limbs are behind.
const POSE_KEYS = ['lean', 'head', 'af', 'ae', 'bf', 'be', 'tf', 'kf', 'tb', 'kb', 'rot', 'hx', 'hy', 'sx', 'w'];
const STANCE = { lean: .12, head: 0, af: .7, ae: 1.5, bf: .35, be: 1.7, tf: -.35, kf: .3, tb: .5, kb: .5, rot: 0, hx: 0, hy: 0, sx: 1, w: 0 };
const JOINTS = ['hip', 'neck', 'head', 'shF', 'elF', 'haF', 'shB', 'elB', 'haB', 'hpF', 'knF', 'ftF', 'hpB', 'knB', 'ftB', 'tip'];
const newSkel = () => { const s = {}; for (const j of JOINTS) s[j] = { x: 0, y: 0 }; return s; };

function solve(rig, p, gnd, s) {
  const set = (o, x, y) => { o.x = x; o.y = y; };
  const { thigh: T, shin: S } = rig;
  const legY = (t, k) => Math.cos(t) * T + Math.cos(t - k) * S;
  const planted = -(Math.max(legY(p.tf, p.kf), legY(p.tb, p.kb)) + rig.foot);
  const floating = -((T + S) * .94 + rig.foot);
  const hy = lerp(floating, planted, gnd) + p.hy, hx = p.hx;
  set(s.hip, hx, hy);
  const ux = Math.sin(p.lean), uy = -Math.cos(p.lean);
  set(s.neck, hx + ux * rig.torso, hy + uy * rig.torso);
  const ha = p.lean * .5 + p.head;
  s.headAng = ha;
  set(s.head, s.neck.x + Math.sin(ha) * rig.neck, s.neck.y - Math.cos(ha) * rig.neck);
  const cx = hx + ux * rig.torso * .84, cy = hy + uy * rig.torso * .84;
  const arm = (sh, el, ha2, off, a, e) => {
    set(sh, cx + off * Math.cos(p.lean), cy + off * Math.sin(p.lean));
    set(el, sh.x + Math.sin(a) * rig.uarm, sh.y + Math.cos(a) * rig.uarm);
    set(ha2, el.x + Math.sin(a + e) * rig.larm, el.y + Math.cos(a + e) * rig.larm);
  };
  arm(s.shF, s.elF, s.haF, -rig.shw, p.af, p.ae);
  arm(s.shB, s.elB, s.haB, rig.shw, p.bf, p.be);
  const leg = (hp, kn, ft, off, t, k) => {
    set(hp, hx + off, hy);
    set(kn, hp.x + Math.sin(t) * T, hp.y + Math.cos(t) * T);
    set(ft, kn.x + Math.sin(t - k) * S, kn.y + Math.cos(t - k) * S);
  };
  leg(s.hpF, s.knF, s.ftF, -rig.hipw, p.tf, p.kf);
  leg(s.hpB, s.knB, s.ftB, rig.hipw, p.tb, p.kb);
  s.faF = p.af + p.ae; s.faB = p.bf + p.be; s.shinF = p.tf - p.kf; s.shinB = p.tb - p.kb;
  s.wa = s.faF + p.w;
  const wl = rig.weapon || 0;
  set(s.tip, s.haF.x + Math.sin(s.wa) * wl, s.haF.y + Math.cos(s.wa) * wl);
}

// ── Shaded shapes ───────────────────────────────────────────────────────────
const LX = -.45, LY = -.89;               // direction the light comes from
let RIM = '#ff9d6b';                      // bounce light, set by the stage
function shade(g, x, y, r, c, amt = 1) {
  const gr = g.createLinearGradient(x + LX * r, y + LY * r, x - LX * r, y - LY * r);
  gr.addColorStop(0, light(c, .42 * amt));
  gr.addColorStop(.38, c);
  gr.addColorStop(.82, dark(c, .42 * amt));
  gr.addColorStop(1, mix(c, RIM, .45));
  g.fillStyle = gr; g.fill();
}
const INK = '#140d24';
const ink = (g, w = 3.2) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
function seg(g, a, b, ra, rb) {
  const an = Math.atan2(b.y - a.y, b.x - a.x);
  g.beginPath();
  g.arc(a.x, a.y, ra, an + PI / 2, an + PI * 1.5);
  g.arc(b.x, b.y, rb, an - PI / 2, an + PI / 2);
  g.closePath();
}
// A chain of tapered capsules that share one outline.
function limb(g, pts, rs, cs) {
  for (let i = 0; i < pts.length - 1; i++) { seg(g, pts[i], pts[i + 1], rs[i], rs[i + 1]); ink(g); }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    seg(g, a, b, rs[i], rs[i + 1]);
    shade(g, (a.x + b.x) / 2, (a.y + b.y) / 2, Math.max(rs[i], rs[i + 1]) * 1.5, cs[i]);
  }
}
function ball(g, x, y, rx, c, ry = rx, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); ink(g); shade(g, x, y, Math.max(rx, ry), c);
}
function poly(g, pts, c, r, outline = 3.2) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  if (outline) ink(g, outline);
  let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; }
  shade(g, x / pts.length, y / pts.length, r, c);
}
function frame(g, p, ang, fn) { g.save(); g.translate(p.x, p.y); g.rotate(ang); fn(); g.restore(); }
function shoe(g, ft, a, r, len, c) {
  const fx = Math.cos(a), fy = -Math.sin(a), dx = Math.sin(a), dy = Math.cos(a);
  const h = { x: ft.x - fx * 2 + dx * 1, y: ft.y - fy * 2 + dy * 1 }, t = { x: ft.x + fx * len + dx * r * .35, y: ft.y + fy * len + dy * r * .35 };
  seg(g, h, t, r, r * .72); ink(g);
  seg(g, h, t, r, r * .72); shade(g, ft.x, ft.y, r * 1.6, c);
}
function gearPath(g, x, y, r, n, depth, a = 0) {
  g.beginPath();
  for (let i = 0; i < n * 4; i++) {
    const k = i % 4, rr = k === 1 || k === 2 ? r : r - depth, an = a + (i + (k === 1 ? .25 : k === 2 ? -.25 : 0)) / (n * 4) * TAU;
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * rr, y + Math.sin(an) * rr);
  }
  g.closePath();
}

// ── Glow sprites ────────────────────────────────────────────────────────────
const _glow = new Map();
function glowSprite(c) {
  let s = _glow.get(c);
  if (!s) {
    s = document.createElement('canvas'); s.width = s.height = 128;
    const g = s.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, light(c, .75)); gr.addColorStop(.18, rgba(light(c, .3), .75));
    gr.addColorStop(.5, rgba(c, .22)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    _glow.set(c, s);
  }
  return s;
}
function glow(g, x, y, r, c, a = 1) {
  const o = g.globalCompositeOperation, al = g.globalAlpha;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * clamp(a, 0, 1);
  g.drawImage(glowSprite(c), x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = o; g.globalAlpha = al;
}

// ── Cloth, ribbons and vines: verlet chains hung from a joint ───────────────
class Chain {
  constructor(o) { Object.assign(this, { n: 7, len: 9, w0: 6, w1: 2, grav: .35, drag: .9, wave: 0, ox: 0, oy: 0, sway: 0 }, o); this.p = null; }
  step(ax, ay, face, t) {
    if (!this.p || Math.hypot(this.p[0].x - ax, this.p[0].y - ay) > 260) {
      this.p = [];
      for (let i = 0; i < this.n; i++) this.p.push({ x: ax - face * i * 3, y: ay + i * this.len, px: ax - face * i * 3, py: ay + i * this.len });
    }
    const P = this.p;
    P[0].px = P[0].x; P[0].py = P[0].y; P[0].x = ax; P[0].y = ay;
    for (let i = 1; i < P.length; i++) {
      const q = P[i], vx = (q.x - q.px) * this.drag, vy = (q.y - q.py) * this.drag;
      q.px = q.x; q.py = q.y;
      q.x += vx - face * this.sway + Math.sin(t * .07 + i * .7 + this.ox) * this.wave;
      q.y += vy + this.grav + Math.cos(t * .09 + i * .6) * this.wave * .6;
    }
    for (let k = 0; k < 3; k++) for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (d - this.len) / d;
      if (i === 1) { b.x -= dx * m; b.y -= dy * m; }
      else { a.x += dx * m * .5; a.y += dy * m * .5; b.x -= dx * m * .5; b.y -= dy * m * .5; }
    }
  }
  draw(g, c, al) {
    const P = this.p; if (!P) return;
    const L = [], R = [];
    for (let i = 0; i < P.length; i++) {
      const q = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
      const an = Math.atan2(b.y - a.y, b.x - a.x) + PI / 2, w = lerp(this.w0, this.w1, i / (P.length - 1));
      const x = lerp(q.px, q.x, al), y = lerp(q.py, q.y, al);
      L.push([x + Math.cos(an) * w, y + Math.sin(an) * w]); R.unshift([x - Math.cos(an) * w, y - Math.sin(an) * w]);
    }
    const pts = L.concat(R);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i], n = pts[(i + 1) % pts.length];
      g.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2);
    }
    g.closePath(); ink(g, 3);
    const e = P[P.length - 1], gr = g.createLinearGradient(P[0].x, P[0].y, e.x + .1, e.y);
    gr.addColorStop(0, dark(c, .2)); gr.addColorStop(.5, c); gr.addColorStop(1, light(c, .18));
    g.fillStyle = gr; g.fill();
  }
}

// ── Particles ───────────────────────────────────────────────────────────────
const FX = {
  p: [],
  add(o) {
    if (this.p.length > 1100) this.p.shift();
    this.p.push(Object.assign({ t: 0, life: 30, vx: 0, vy: 0, g: 0, drag: .95, size: 5, c: '#ffffff', type: 'dot', rot: 0, vr: 0, a: 1 }, o));
  },
  burst(n, x, y, o) {
    for (let i = 0; i < n; i++) {
      const a = o.ang === undefined ? rand(TAU) : o.ang + rand(-o.spread, o.spread), s = rand(o.s0 || 1, o.s1 || 6);
      this.add({ ...o, x: x + rand(-3, 3), y: y + rand(-3, 3), vx: Math.cos(a) * s + (o.vx || 0), vy: Math.sin(a) * s + (o.vy || 0),
        life: (o.life || 26) * rand(.6, 1.2), size: (o.size || 5) * rand(.6, 1.3), c: Array.isArray(o.c) ? pick(o.c) : o.c, rot: rand(TAU), vr: rand(-.25, .25) });
    }
  },
  ring(x, y, r, c, life = 18, w = 7) { this.add({ x, y, type: 'ring', size: r, c, life, w }); },
  dust(x, y, dir = 0, n = 5) { this.burst(n, x, y, { type: 'smoke', c: '#d8cfe0', s0: .5, s1: 2.6, ang: dir ? (dir > 0 ? -.3 : PI + .3) : -PI / 2, spread: dir ? .5 : 1.7, size: 9, life: 24, a: .4 }); },
  impact(x, y, pow, c, ang) {
    const k = clamp(pow / 14, .45, 2);
    this.add({ x, y, type: 'star', size: 38 * k, c, life: 9 + 5 * k, rot: rand(TAU) });
    this.burst(7 + 11 * k | 0, x, y, { type: 'spark', c: [c, '#ffffff', light(c, .5)], s0: 5, s1: 13 * k + 5, ang, spread: .95, life: 17, size: 2.6 });
    this.ring(x, y, 58 * k, c, 15, 8 * k);
    if (k > 1) this.burst(9, x, y, { type: 'smoke', c: light(c, .6), s0: 1, s1: 5, size: 15, life: 32, a: .4 });
  },
  step() {
    const P = this.p; let j = 0;
    for (let i = 0; i < P.length; i++) {
      const q = P[i];
      if (++q.t >= q.life) continue;
      q.px = q.x; q.py = q.y;
      q.vx *= q.drag; q.vy = q.vy * q.drag + q.g; q.x += q.vx; q.y += q.vy; q.rot += q.vr;
      P[j++] = q;
    }
    P.length = j;
  },
  draw(g, al) {
    for (const q of this.p) {
      const k = (q.t + al) / q.life, f = Math.max(0, 1 - k), x = q.x + q.vx * al, y = q.y + q.vy * al;
      g.globalAlpha = q.a * Math.min(1, f * 1.6);
      switch (q.type) {
        case 'dot': glow(g, x, y, q.size * 2.4 * (.4 + f * .6), q.c); break;
        case 'spark':
          g.globalCompositeOperation = 'lighter'; g.strokeStyle = q.c; g.lineCap = 'round'; g.lineWidth = q.size * f + .4;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x - q.vx * 2.3, y - q.vy * 2.3); g.stroke(); break;
        case 'smoke':
          g.fillStyle = q.c; g.globalAlpha = q.a * f; g.beginPath(); g.arc(x, y, q.size * (.6 + k * 1.3), 0, TAU); g.fill(); break;
        case 'ring':
          g.globalCompositeOperation = 'lighter'; g.strokeStyle = q.c; g.lineWidth = q.w * f + .2;
          g.beginPath(); g.arc(x, y, q.size * easeOut(k), 0, TAU); g.stroke(); break;
        case 'star': {
          const r = q.size * (1.15 - k * .5);
          g.globalCompositeOperation = 'lighter'; g.fillStyle = k < .35 ? '#ffffff' : q.c;
          g.beginPath();
          for (let i = 0; i < 16; i++) { const a = q.rot + i / 16 * TAU, rr = i % 2 ? r * .28 * f : r * (i % 4 ? 1 : .62); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
          g.fill(); glow(g, x, y, r * 1.5, q.c, f); break;
        }
        case 'ink':
          g.fillStyle = q.c; g.beginPath(); g.ellipse(x, y, q.size * (1 + Math.abs(q.vx) * .1), q.size * .8, Math.atan2(q.vy, q.vx), 0, TAU); g.fill(); break;
        case 'leaf': case 'shard':
          g.save(); g.translate(x, y); g.rotate(q.rot); g.fillStyle = q.c; g.beginPath();
          if (q.type === 'leaf') { g.moveTo(-q.size, 0); g.quadraticCurveTo(0, -q.size * .8, q.size, 0); g.quadraticCurveTo(0, q.size * .8, -q.size, 0); }
          else { g.moveTo(-q.size, -q.size * .5); g.lineTo(q.size, 0); g.lineTo(-q.size * .3, q.size * .7); }
          g.fill(); g.restore(); break;
        case 'gear':
          gearPath(g, x, y, q.size, 8, q.size * .28, q.rot); g.fillStyle = q.c; g.fill(); break;
      }
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1;
  },
};
