'use strict';
// ── Third wave of heroes ────────────────────────────────────────────────────
// Loaded before heroes3.js so the secret fighter and the boss stay last.

// ── Helpers these heroes share ──────────────────────────────────────────────
// A projectile that can do something extra when it lands a hit or touches the floor.
function shot(f, o) {
  return M.spawn({ r: 16, life: 90, ...o, owner: f, noHit: true, shot: true, step(e) {
    if (o.fly) o.fly(e);
    for (const q of e.owner.foes()) if (!q.inv && q.touch(e.x, e.y, e.r) && q.takeHit(e.owner, o.deal, Math.abs(e.vx) > 1 ? sign(e.vx) : sign(q.x - e.x), e.x, clamp(e.y, q.y - 100, q.y))) { if (o.on && q.state !== 'guard') o.on(q, e); e.life = 0; return; }
    if (o.floor && e.vy >= 0) for (const p of M.plats) if (e.py + e.r * .7 <= p.y + 12 && e.y + e.r * .7 >= p.y && Math.abs(e.x - p.x) < p.w / 2) { e.y = p.y; if (o.land) o.land(e, p); e.life = 0; return; }
  } });
}
const isShot = (e, f) => e.owner !== f && e.owner.team !== f.team && !e.item && !e.front && (e.shot || (e.hit && !e.noHit && !e.tall)) && Math.abs(e.vx) + Math.abs(e.vy) > .5;
// Grabbing: the holder moves whoever is in f.hold until they are dropped or thrown.
const canSeize = q => !q.def.boss && !q.inv && !['held', 'ledge', 'dead', 'spawn', 'cine'].includes(q.state) && !(q.move && q.move.sig);
function seize(f, q) { q.endMove(); q.set('held'); q.heldBy = f; q.gnd = false; q.plat = null; q.vx = q.vy = 0; (f.hold || (f.hold = new Set())).add(q); }
function drop(f, q) { if (f.hold) f.hold.delete(q); q.heldBy = null; if (q.state === 'held') q.set('free'); }
function dropAll(f) { for (const q of [...(f.hold || [])]) drop(f, q); }
const nearest = (f, x = f.x, y = f.y) => f.foes().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
const groundAt = (x, from = -1e9) => { let y = 520; for (const p of M.plats) if (Math.abs(x - p.x) < p.w / 2 && p.y >= from) y = Math.min(y, p.y); return y; };
// Where the stage music is within the current beat, from 0 to 1.
function beatPhase() {
  const song = Snd.SONGS[M.stage.id], ac = Snd.ac; if (ac && ac.state === 'running' && !Snd.muted && Snd.last === M.stage.id) { const p = (Snd.step - (Snd.next - ac.currentTime) / (15 / song.bpm)) / 4; return ((p % 1) + 1) % 1; }
  return M.tick * song.bpm / 3600 % 1;
}
const onBeat = () => { const p = beatPhase(); return p < .2 || p > .84; };
function seal(g, x, y, r, t, c, a = 1) {     // a glowing magic circle
  g.save(); g.translate(x, y); g.globalAlpha *= a; g.globalCompositeOperation = 'lighter'; g.strokeStyle = c; g.lineWidth = Math.max(1.6, r * .06);
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.lineWidth *= .6; g.beginPath(); g.arc(0, 0, r * .8, 0, TAU); g.stroke();
  for (const [n, k, v] of [[3, .8, .03], [3, .8, -.03]]) { g.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n * TAU + t * v + (v < 0 ? PI : 0); g[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r * k, Math.sin(q) * r * k); } g.stroke(); }
  for (let i = 0; i < 8; i++) { const q = i / 8 * TAU - t * .02; g.fillStyle = c; g.fillRect(Math.cos(q) * r * .9 - r * .04, Math.sin(q) * r * .9 - r * .04, r * .08, r * .08); } g.restore();
}

// ── Looks ───────────────────────────────────────────────────────────────────
const regaliaLook = {       // never leaves the throne; the throne does the walking
  leg(g, s, q, ox, near, c) { const t = near ? x => x : far, m = j => ({ x: s[j + q].x + ox, y: s[j + q].y }); limb(g, [m('hp'), m('kn'), m('ft')], [5.4, 4.4, 3.4], [t(c.gold), t(c.gold)]); const k = m('kn'), a = m('ft'); gearPath(g, k.x, k.y, 6.4, 8, 2, s['shin' + q] * 2); ink(g, 2.6); shade(g, k.x, k.y, 6, t(c.wood)); ball(g, a.x, a.y + 2, 5, t(c.wood), 4.4); },
  back(g, s, f) {
    const c = f.c; this.leg(g, s, 'F', 16, 0, c); this.leg(g, s, 'B', -25, 0, c);
    frame(g, s.hip, s.lean * .35, () => {
      poly(g, [[-25, 6], [-30, -46], [-24, -62], [-14, -70], [-4, -62], [0, -44], [-4, 6]], c.wood, 34); poly(g, [[-21, 0], [-25, -44], [-20, -56], [-14, -61], [-8, -56], [-5, -42], [-8, 0]], c.robe, 26, 2.4);
      for (const [x, y] of [[-19, -44], [-10, -44], [-15, -30], [-19, -16], [-11, -16]]) dot(g, x, y, 1.7, c.gold); ball(g, -14, -73, 5.6, c.gem); glow(g, -14, -73, 18, c.gem, .6);
    });
  },
  body(g, s, f) {
    const c = f.c; arm(g, s, 0, [c.robe, c.cloth], [6, 7, 9], c.gem, 4.6);
    frame(g, s.hip, s.lean * .35, () => {
      rr(g, -27, -4, 50, 13, 5); ink(g); shade(g, 0, 2, 26, c.wood); line(g, [[-23, 7], [19, 7]], c.gold, 2.6);
      poly(g, [[-6, -6], [20, -9], [27, -4], [28, 15], [18, 17], [15, 3], [-4, 3]], c.robe, 22); line(g, [[16, 14], [27, 13]], c.cloth, 4.6); ball(g, 26, 18, 5.4, c.wood, 3.8);      // robe over crossed legs
    });
    frame(g, s.hip, s.lean, () => { poly(g, [[-11, 2], [-13, -20], [-11, -31], [10, -31], [12, -18], [11, 2]], c.robe, 20); poly(g, [[-13, -33], [-6, -24], [0, -20], [6, -24], [12, -33], [9, -37], [-10, -37]], c.cloth, 14, 2.8); for (const x of [-7, 6]) dot(g, x, -29, 1.4, INK); line(g, [[0, -19], [0, 0]], c.gold, 2.6); });
    frame(g, s.head, s.headAng, () => {
      const P = [[-9, 11], [-14, 1], [-11, -9], [-2, -13], [9, -10], [14, 0], [9, 11]]; poly(g, P, c.gem, 16);
      for (const [a, b, d, k] of [[[-14, 1], [-11, -9], [-3, -2], .3], [[-2, -13], [9, -10], [4, -3], .5], [[-11, -9], [-2, -13], [-3, -2], .42]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...d); g.closePath(); g.fillStyle = `rgba(255,255,255,${k * .6})`; g.fill(); } line(g, [[-3, -2], [4, -3], [9, 11]], 'rgba(255,255,255,.4)', 1.3); line(g, [[-3, -2], [-9, 11]], 'rgba(255,255,255,.3)', 1.3);
      if (!blink(f)) { line(g, [[2, 0], [6, 1.6]], '#fff6e0', 2.8); line(g, [[9, 1.6], [12, .6]], '#fff6e0', 2.6); } line(g, [[5, 7.4], [9.6, 6.4]], '#fff6e0', 1.6);
      frame(g, { x: -1, y: -12 }, -.16, () => { poly(g, [[-11, 3], [-13, -10], [-6, -4], [0, -13], [6, -4], [13, -10], [11, 3]], c.gold, 13, 2.8); dot(g, 0, -1, 2, c.gem); });
    });
    this.leg(g, s, 'F', -17, 1, c); this.leg(g, s, 'B', 9, 1, c);
    frame(g, s.hip, s.lean * .35, () => { rr(g, -10, -15, 27, 7, 3.4); ink(g, 2.8); shade(g, 4, -12, 14, c.wood); line(g, [[13, -9], [13, -1]], INK, 6); line(g, [[13, -9], [13, -1]], c.gold, 3); });
    frame(g, s.haF, -s.wa, () => { line(g, [[0, -14], [0, 34]], INK, 6.4); line(g, [[0, -14], [0, 34]], c.gold, 3.4); poly(g, [[0, 52], [-7, 42], [0, 33], [7, 42]], c.gem, 9, 2.6); glow(g, 0, 43, 20, c.gem, .6); });
    arm(g, s, 1, [c.robe, c.cloth], [6.6, 7.6, 10], c.gem, 5);
  },
};

const corniceLook = {
  tone(f, x) { return f.stone ? mix(x, '#7d8294', Math.round(clamp(f.stone, 0, 1) * 10) / 10 * .9) : x; },
  back(g, s, f) {
    const c = f.c, t = x => this.tone(f, x), flap = f.gnd ? .1 + Math.sin(f.t * .05) * .04 : .5 + Math.sin(f.t * .4) * .45;
    for (const [o, k] of [[8, .82], [-4, 1]]) frame(g, s.neck, s.lean * .6 - flap, () => { g.translate(o, 8); g.scale(k, k); poly(g, [[0, 0], [-20, -30], [-44, -42], [-40, -22], [-52, -10], [-38, -2], [-42, 14], [-22, 10], [-4, 16]], t(k < 1 ? far(c.wing) : c.wing), 34); for (const p of [[-44, -42], [-52, -10], [-42, 14]]) line(g, [[-2, 4], p], dark(t(c.wing), .35), 2.4); });
  },
  body(g, s, f) {
    const c = f.c, t = x => this.tone(f, x), claw = (h, a, col) => frame(g, h, -a, () => { ball(g, 0, 2, 9.4, col, 9); for (const x of [-6, 0, 6]) poly(g, [[x - 2.6, 7], [x, 17], [x + 2.6, 7]], '#e9e2cf', 5, 2.2); });
    limb(g, [s.shB, s.elB, s.haB], [8, 8, 8.6], [far(t(c.stone)), far(t(c.stone))]); claw(s.haB, s.faB, far(t(c.stone)));
    legs(g, s, 0, [t(c.stone), t(c.stone)], [10, 8.4, 6.6], t(c.dark), 12); legs(g, s, 1, [t(c.stone), t(c.stone)], [10, 8.4, 6.6], t(c.dark), 12);
    frame(g, s.hip, s.lean, () => { ball(g, 1, -16, 20, t(c.stone), 23); for (const y of [-24, -15, -6]) line(g, [[-3, y], [8, y + 1.5], [16, y - 1]], dark(t(c.stone), .3), 2); for (const [x, y, r] of [[-14, -30, 6], [-17, -12, 4.4], [-7, -34, 4]]) dot(g, x, y, r, t(c.moss), r * .7); if (f.stone > .5) { line(g, [[-10, -26], [-4, -18], [-9, -10]], INK, 1.6); line(g, [[9, -30], [5, -22]], INK, 1.6); } });
    frame(g, s.head, s.headAng, () => {
      for (const [x, d, near] of [[8, .3, 0], [-6, -.25, 1]]) frame(g, { x, y: -8 }, d, () => { g.beginPath(); g.moveTo(-4, 2); g.quadraticCurveTo(-9, -13, 1, -22); g.quadraticCurveTo(0, -10, 5, 1); g.closePath(); ink(g, 2.8); shade(g, 0, -9, 12, near ? t(c.dark) : far(t(c.dark))); });
      poly(g, [[-10, -3], [-23, -10], [-13, 5]], t(c.stone), 9, 2.6); ball(g, 1, 0, 13, t(c.stone), 12); poly(g, [[-3, 5], [17, 4], [16, 13], [4, 16], [-3, 12]], t(c.stone), 12, 2.6); for (const x of [2, 13]) poly(g, [[x - 2, 6], [x, -1], [x + 2, 6]], '#f3ecd8', 4, 1.8); line(g, [[-1, -5], [8, -1], [15, -5]], dark(t(c.stone), .45), 3.6);
      const lit = f.stone > .8 ? .15 : 1; if (!blink(f)) { g.globalAlpha *= .35 + lit * .65; dot(g, 4, -.6, 2.5, c.eye, 2.2); dot(g, 11.4, -.6, 2.1, c.eye, 2.1); glow(g, 8, -1, 19, c.eye, lit * .7); }
    });
    limb(g, [s.shF, s.elF, s.haF], [9, 9, 9.6], [t(c.stone), t(c.stone)]); claw(s.haF, s.faF, t(c.stone));
  },
};

const tumbleLook = {
  back() {},
  hose(g, a, b, d, c, w) { const pts = [a, b, d]; limb(g, pts, [w, w, w], [c, c]); for (let i = 0; i < 2; i++) for (const k of [.25, .55, .85]) { const p = pts[i], q = pts[i + 1], an = Math.atan2(q.y - p.y, q.x - p.x) + PI / 2, x = lerp(p.x, q.x, k), y = lerp(p.y, q.y, k); line(g, [[x - Math.cos(an) * w * .8, y - Math.sin(an) * w * .8], [x + Math.cos(an) * w * .8, y + Math.sin(an) * w * .8]], dark(c, .35), 1.8); } },
  drum(g, x, y, r, f, open) {
    const c = f.c; ball(g, x, y, r + 4, c.trim); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#12324f'; g.fillRect(x - r, y - r, r * 2, r * 2); const v = f.t * (open || f.load ? .32 : .07);
    if (open) { for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, y, r * (.25 + i * .22), v + i, v + i + 4); g.strokeStyle = 'rgba(190,240,255,.75)'; g.lineWidth = r * .09; g.stroke(); } }
    else { g.fillStyle = 'rgba(70,180,225,.8)'; g.beginPath(); g.moveTo(x - r, y + Math.sin(v) * 2); g.quadraticCurveTo(x, y - 5 + Math.sin(v * 1.4) * 4, x + r, y + Math.cos(v) * 3); g.lineTo(x + r, y + r); g.lineTo(x - r, y + r); g.fill(); for (let i = 0; i < 3; i++) { const a = v + i * 2.1; ball(g, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, r * .26, [c.sock, '#ff7f9f', '#ffd24a'][i], r * .19); } }
    g.restore(); line(g, [[x - r * .62, y - r * .3], [x - r * .25, y - r * .68]], 'rgba(255,255,255,.8)', r * .13);
  },
  body(g, s, f) {
    const c = f.c; this.hose(g, s.shB, s.elB, s.haB, far(c.hose), 5.4); ball(g, s.haB.x, s.haB.y, 8.4, far(c.glove));
    this.hose(g, s.hpB, s.knB, s.ftB, far(c.hose), 6); shoe(g, s.ftB, s.shinB, 8, 12, far(c.trim)); this.hose(g, s.hpF, s.knF, s.ftF, c.hose, 6); shoe(g, s.ftF, s.shinF, 8, 12, c.trim);
    const shake = f.load || (f.move && !f.move.slot) ? Math.sin(f.t * 1.3) * 1.3 : 0;
    frame(g, s.hip, s.lean * .8, () => {
      g.translate(shake, 0); rr(g, -27, -52, 54, 58, 8); ink(g); shade(g, 0, -24, 42, c.shell); line(g, [[-22, 1], [22, 1]], dark(c.shell, .3), 2.4); this.drum(g, 2, -20, 16, f, f.doorOpen);
      rr(g, -25, -51, 50, 13, 4); ink(g, 2.6); shade(g, 0, -45, 25, c.trim); rr(g, -22, -48, 13, 6, 2); g.fillStyle = dark(c.trim, .45); g.fill(); for (const x of [6, 17]) { dot(g, x, -44.6, 4.9, INK); dot(g, x, -44.6, 3.9, '#ffffff', blink(f) ? .7 : 3.9); if (!blink(f)) dot(g, x + 1.2, -44.6, 1.7, INK); }
    });
    if (f.live && f.t % 16 === 0) { const p = f.world(s.hip.x + rand(-20, 20), s.hip.y - 50); FX.add({ x: p.x, y: p.y, vy: -1, vx: rand(-.4, .4), type: 'ring', c: '#dff6ff', size: rand(4, 9), w: 1.8, life: 44, a: .8 }); }
    this.hose(g, s.shF, s.elF, s.haF, c.hose, 6); ball(g, s.haF.x, s.haF.y, 9.4, c.glove); frame(g, s.haF, -s.faF, () => line(g, [[-7, -6], [7, -6]], light(c.glove, .4), 4));
  },
};

const oompahLook = {
  back(g, s, f) {
    const c = f.c, b = f.live || f.live === undefined ? 1 - Math.min(1, (f.live ? beatPhase() : f.t % 34 / 34) * 2.6) : 0;
    frame(g, s.neck, s.lean, () => { ball(g, -20, 14, 21 + b * 2, c.drum, 24 + b * 2); g.beginPath(); g.ellipse(-20, 14, 18, 21, 0, 0, TAU); g.strokeStyle = c.coat; g.lineWidth = 4; g.stroke(); poly(g, [[-26, 8], [-15, 10], [-20, 21]], c.brass, 8, 2);
      line(g, [[-8, 10], [-14, -14], [-12, -30]], INK, 11); line(g, [[-8, 10], [-14, -14], [-12, -30]], c.brass, 7); g.beginPath(); g.moveTo(-16, -28); g.quadraticCurveTo(-24, -44, -31, -50 - b * 2); g.lineTo(5, -52 - b * 2); g.quadraticCurveTo(-4, -44, -7, -28); g.closePath(); ink(g); shade(g, -13, -42, 18, c.brass); g.beginPath(); g.ellipse(-13, -51 - b * 2, 18, 5, -.04, 0, TAU); ink(g, 2.6); g.fillStyle = dark(c.brass, .55); g.fill(); });
  },
  body(g, s, f) {
    const c = f.c, cym = (h, a, t) => frame(g, h, -a, () => { ball(g, 0, 6, 15, t(c.brass), 4.6); dot(g, 0, 4.6, 4, t(dark(c.brass, .3)), 2); });
    arm(g, s, 0, [c.coat, c.coat], [7, 7, 6.4], c.skin, 5.4); cym(s.haB, s.faB, far);
    legs(g, s, 0, [c.pants, c.pants], [8, 7.4, 6.6], c.boot, 12); legs(g, s, 1, [c.pants, c.pants], [8, 7.4, 6.6], c.boot, 12); for (const k of [s.knF]) { ball(g, k.x, k.y, 6, c.brass, 5); }
    frame(g, s.hip, s.lean, () => { ball(g, 0, -15, 16, c.coat, 18); for (const y of [-24, -16, -8]) { line(g, [[-7, y], [11, y]], c.brass, 2.4); dot(g, 2, y, 2, '#fff3cf'); }
      const q = 1 + Math.sin(f.t * .12) * .16 + (f.squeeze || 0); g.save(); g.translate(9, -13); g.scale(q, 1); rr(g, -10, -9, 24, 18, 3); ink(g, 2.8); shade(g, 2, 0, 15, '#3a4a7c'); for (let i = 0; i < 4; i++) line(g, [[-5 + i * 5, -8], [-5 + i * 5, 8]], '#e9edf8', 1.8); g.restore(); });
    frame(g, s.head, s.headAng, () => {
      ball(g, 1, 1, 11.5, c.skin, 11); dot(g, 13, 2, 3.4, dark(c.skin, .14)); for (const x of [4, 10]) { if (blink(f)) line(g, [[x - 2, -1], [x + 2, -1]], INK, 1.8); else line(g, [[x - 2.2, 0], [x, -2.6], [x + 2.2, 0]], INK, 2); }
      g.beginPath(); g.moveTo(7, 4); g.quadraticCurveTo(-3, 3, -8, 11); g.quadraticCurveTo(1, 13, 8, 7); g.quadraticCurveTo(14, 13, 21, 9); g.quadraticCurveTo(16, 3, 7, 4); g.closePath(); ink(g, 2.4); shade(g, 6, 8, 12, c.hair);
      poly(g, [[-11, -6], [-10, -27], [10, -28], [13, -7]], c.coat, 16); line(g, [[-12, -7], [15, -8]], INK, 7); line(g, [[-12, -7], [15, -8]], c.boot, 4); poly(g, [[-3, -13], [7, -14], [2, -23]], c.brass, 7, 2); g.beginPath(); g.moveTo(-1, -27); g.quadraticCurveTo(-10, -42, -2, -47); g.quadraticCurveTo(8, -43, 3, -27); g.closePath(); ink(g, 2.6); shade(g, 0, -37, 11, c.plume);
    });
    arm(g, s, 1, [c.coat, c.coat], [7.6, 7.6, 7], c.skin, 5.8); cym(s.haF, s.faF, x => x);
  },
};

const rerunLook = {
  back() {},
  body(g, s, f) {
    const c = f.c; arm(g, s, 0, [c.coat, c.coat], [6, 6, 5.6], c.glove, 5.2);
    legs(g, s, 0, [c.pants, c.pants], [6.6, 6.4, 7.4], c.boot, 11); legs(g, s, 1, [c.pants, c.pants], [6.6, 6.4, 7.4], c.boot, 11);
    frame(g, s.hip, s.lean, () => { poly(g, [[-9, 5], [-12, -28], [11, -28], [10, 5]], c.coat, 20); poly(g, [[0, -28], [10, -28], [6, -10]], '#fff3dc', 10, 2); poly(g, [[3, -27], [7, -27], [8, -9], [5, -4], [3, -9]], c.tie, 9, 2); for (const [y, k] of [[-22, '#ffd24a'], [-17, '#3fc7b0'], [-12, '#e2566a']]) line(g, [[3.6, y], [7, y]], k, 2.6); line(g, [[-6, -8], [-1, -8]], dark(c.coat, .35), 2); });
    frame(g, s.head, s.headAng, () => {
      for (const [a, l] of [[-.75, 26], [.5, 30]]) { const x = Math.sin(a) * l, y = -14 - Math.cos(a) * l; line(g, [[0, -14], [x * .55, -14 + (y + 14) * .62], [x, y]], INK, 4.4); line(g, [[0, -14], [x * .55, -14 + (y + 14) * .62], [x, y]], '#c9d0de', 2); ball(g, x, y, 3, c.tie); }
      rr(g, -20, -16, 40, 32, 6); ink(g); shade(g, 0, 0, 28, c.wood); line(g, [[-17, 12], [17, 12]], dark(c.wood, .3), 1.6); rr(g, -15, -12, 27, 23, 6); ink(g, 2.6); g.fillStyle = dark(c.screen, .62); g.fill(); g.save(); rr(g, -15, -12, 27, 23, 6); g.clip();
      const noise = f.state === 'hurt' || (f.move && !f.move.slot); if (noise) for (let i = 0; i < 22; i++) { const k = (i * 53 + f.t * 31) % 97; g.fillStyle = k % 2 ? c.screen : '#ffffff'; g.fillRect(-15 + k * .28, -12 + (i * 29 + f.t * 17) % 23, 4, 2); }
      else { g.fillStyle = c.screen; const e = blink(f) ? 1.4 : 6; g.fillRect(-7, -6 + (6 - e) / 2, 4, e); g.fillRect(3, -6 + (6 - e) / 2, 4, e); g.fillRect(-7, 4, 2.6, 2.6); g.fillRect(-4.4, 6, 8.4, 2.6); g.fillRect(4, 4, 2.6, 2.6); }
      g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = -12; y < 12; y += 4) g.fillRect(-15, y + f.t * .15 % 4, 27, 1.6); g.restore(); glow(g, -1, 0, 27, c.screen, .45); dot(g, 16, -7, 2.4, c.tie); dot(g, 16, 0, 2.4, '#ffd24a'); for (const y of [5, 8, 11]) line(g, [[14.6, y], [17.6, y]], INK, 1.2);
    });
    arm(g, s, 1, [c.coat, c.coat], [6.6, 6.6, 6], c.glove, 5.6);
  },
};

function bee(g, x, y, k, t, face = 1) { g.save(); g.translate(x, y); g.scale(face * k, k); const w = Math.sin(t * 1.7) * 3; g.fillStyle = 'rgba(235,250,255,.8)'; g.beginPath(); g.ellipse(-1, -5 - w * .4, 3, 4.6 + w * .4, -.3, 0, TAU); g.ellipse(3, -5 + w * .4, 2.6, 4.4, .3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 0, 6, 4.2, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffcf3a'; g.fill(); g.fillStyle = INK; g.fillRect(-2.6, -4, 1.9, 8); g.fillRect(1, -4, 1.9, 8); g.restore(); }
const skepLook = {
  back(g, s, f) { if (!f.swarmOut) for (let i = 0; i < 5; i++) { const a = f.t * .05 + i * 1.26, z = Math.sin(a); if (z < 0) bee(g, s.neck.x + Math.cos(a) * 36, s.neck.y - 4 + z * 13 + Math.sin(f.t * .13 + i) * 5, .75, f.t + i * 3, -Math.sign(z) || 1); } },
  body(g, s, f) {
    const c = f.c; arm(g, s, 0, [c.coat, c.glove], [6, 7, 7], c.glove, 5.6); legs(g, s, 0, [c.coat, c.coat], [7.4, 7, 7.6], c.boot, 11); legs(g, s, 1, [c.coat, c.coat], [7.4, 7, 7.6], c.boot, 11);
    frame(g, s.hip, s.lean, () => { g.beginPath(); g.moveTo(-13, 9); g.quadraticCurveTo(-15, -14, -11, -31); g.lineTo(11, -31); g.quadraticCurveTo(15, -13, 14, 9); g.closePath(); ink(g); shade(g, 0, -12, 24, c.coat); line(g, [[3, -29], [4, 7]], dark(c.coat, .3), 2); line(g, [[-13, -5], [14, -4]], INK, 7); line(g, [[-13, -5], [14, -4]], c.glove, 4); rr(g, -9, -22, 9, 9, 2); ink(g, 2); shade(g, -5, -18, 7, dark(c.coat, .08)); });
    frame(g, s.head, s.headAng, () => {
      line(g, [[-11, 13], [13, 13]], INK, 9); line(g, [[-11, 13], [13, 13]], c.coat, 5); const R = [[12, 9, 15], [6, 9.4, 16.5], [0, 9.2, 16], [-6, 8.6, 14], [-12, 7.6, 11], [-17, 6, 7]];
      for (const [y, h, w] of R) { g.beginPath(); g.ellipse(1, y - 3, w, h * .62, 0, 0, TAU); ink(g, 3); } R.forEach(([y, h, w], i) => { g.beginPath(); g.ellipse(1, y - 3, w, h * .62, 0, 0, TAU); shade(g, 1, y - 3, w, i % 2 ? c.straw : dark(c.straw, .1)); for (let x = -w * .7; x < w * .8; x += 5) line(g, [[x, y - 5.6], [x + 2.4, y - .8]], dark(c.straw, .3), 1.1); });
      dot(g, 7, 2, 8.4, '#2a1708', 8); if (!blink(f)) for (const x of [4.4, 10]) { dot(g, x, 1.4, 1.9, c.eye, 2.6); glow(g, x, 1.4, 9, c.eye, .8); }
    });
    frame(g, s.haF, -s.faF, () => { rr(g, -7, 4, 14, 20, 3); ink(g, 2.8); shade(g, 0, 14, 12, c.metal); poly(g, [[-7, 24], [7, 24], [3, 34], [-1, 34]], c.metal, 8, 2.6); poly(g, [[-7, 6], [-16, 9], [-16, 19], [-7, 21]], c.glove, 8, 2.4); }); if (f.live && f.t % 24 === 0) { const p = f.world(s.haF.x + Math.sin(s.faF) * 34, s.haF.y + Math.cos(s.faF) * 34); FX.add({ x: p.x, y: p.y, vy: -.9, vx: rand(-.3, .3), type: 'smoke', c: '#d9d3c6', size: 6, life: 34, a: .4 }); }
    arm(g, s, 1, [c.coat, c.glove], [6.6, 7.6, 7.6], c.glove, 6); if (!f.swarmOut) for (let i = 0; i < 5; i++) { const a = f.t * .05 + i * 1.26, z = Math.sin(a); if (z >= 0) bee(g, s.neck.x + Math.cos(a) * 36, s.neck.y - 4 + z * 13 + Math.sin(f.t * .13 + i) * 5, .95, f.t + i * 3, 1); }
  },
};

const proofLook = {      // a round loaf with braided arms and oven mitts
  back() {},
  braid(g, a, b, d, col, w) { limb(g, [a, b, d], [w, w, w * .9], [col, col]); const P = [a, b, d]; for (let i = 0; i < 2; i++) for (const k of [.2, .5, .8]) { const p = P[i], q = P[i + 1], an = Math.atan2(q.y - p.y, q.x - p.x), x = lerp(p.x, q.x, k), y = lerp(p.y, q.y, k); g.beginPath(); g.ellipse(x, y, w * .9, w * .55, an + .8, 0, TAU); g.strokeStyle = dark(col, .32); g.lineWidth = 1.8; g.stroke(); } },
  mitt(g, h, a, col) { frame(g, h, -a, () => { ball(g, 0, 6, 9.4, col, 11.4); ball(g, 8.4, 1, 4.2, col, 6, -.5); line(g, [[-8, -4], [8, -4]], INK, 8); line(g, [[-8, -4], [8, -4]], '#fff3dc', 4.6); }); },
  body(g, s, f) {
    const c = f.c; this.braid(g, s.shB, s.elB, s.haB, far(c.crust), 7.4); this.mitt(g, s.haB, s.faB, far(c.mitt)); legs(g, s, 0, [c.dough, c.crust], [9, 8, 7], c.shoe, 12); legs(g, s, 1, [c.dough, c.crust], [9, 8, 7], c.shoe, 12);
    const q = 1 + Math.sin(f.t * .07) * .025; frame(g, s.hip, s.lean, () => { g.save(); g.scale(q, 2 - q); ball(g, 0, -17, 24, c.dough, 22); g.restore(); g.beginPath(); g.moveTo(-6, -31); g.lineTo(17, -31); g.quadraticCurveTo(25, -14, 17, 7); g.quadraticCurveTo(6, 11, -8, 6); g.closePath(); ink(g, 2.8); shade(g, 6, -12, 24, c.apron); rr(g, 1, -13, 13, 10, 3); ink(g, 2); shade(g, 7, -8, 9, light(c.apron, .15)); line(g, [[-6, -30], [-10, -39]], INK, 5); line(g, [[-6, -30], [-10, -39]], c.apron, 2.8); });
    frame(g, s.head, s.headAng, () => {
      ball(g, 1, 0, 18, c.crust, 15.5); g.save(); g.beginPath(); g.ellipse(1, 0, 17, 14.6, 0, 0, TAU); g.clip(); for (const [x, a] of [[-9, -.5], [-1, -.25], [7, 0]]) frame(g, { x, y: -10 }, a, () => { g.beginPath(); g.ellipse(0, 0, 2.8, 8, 0, 0, TAU); g.fillStyle = c.dough; g.fill(); g.strokeStyle = dark(c.crust, .4); g.lineWidth = 1.6; g.stroke(); }); g.fillStyle = 'rgba(255,248,230,.5)'; for (let i = 0; i < 12; i++) g.fillRect(-15 + (i * 37) % 31, -13 + (i * 23) % 17, 1.8, 1.8); g.restore();
      if (blink(f)) { line(g, [[4, 2], [8, 2]], INK, 2); line(g, [[11, 2], [15, 2]], INK, 2); } else { dot(g, 6, 2, 2.2, INK, 3); dot(g, 13, 2, 1.9, INK, 2.9); dot(g, 6.8, 1, .8, '#fff'); } line(g, [[7, 8], [10.4, 9.6], [13.6, 7.8]], INK, 1.9); dot(g, 2.4, 7, 2.6, 'rgba(226,96,80,.45)', 1.8);
    });
    this.braid(g, s.shF, s.elF, s.haF, c.crust, 8); this.mitt(g, s.haF, s.faF, c.mitt);
  },
};

function box(g, x, y, r, c, a = 0) { frame(g, { x, y }, a, () => { rr(g, -r, -r * .82, r * 2, r * 1.64, 2); ink(g, Math.max(2.4, r * .13)); shade(g, 0, 0, r * 1.2, c); g.fillStyle = 'rgba(255,240,205,.75)'; g.fillRect(-r * .2, -r * .82, r * .4, r * 1.64); g.fillStyle = '#d8344a'; g.fillRect(r * .4, -r * .62, r * .42, r * .42); g.fillStyle = 'rgba(60,34,18,.55)'; g.fillRect(-r * .84, r * .28, r * .5, r * .1); g.fillRect(-r * .84, r * .46, r * .36, r * .1); }); }
const parcelLook = {
  back(g, s, f) { const c = f.c; frame(g, s.hip, s.lean * .7 + Math.sin(f.t * .08) * .04, () => { rr(g, -31, -17, 26, 24, 5); ink(g); shade(g, -18, -5, 19, c.bag); poly(g, [[-32, -17], [-4, -17], [-7, -5], [-29, -5]], dark(c.bag, .14), 14, 2.6); dot(g, -18, -6, 2.6, c.brass); poly(g, [[-26, -17], [-24, -27], [-13, -25], [-13, -17]], c.paper, 9, 2.2); }); },
  body(g, s, f) {
    const c = f.c; arm(g, s, 0, [c.coat, c.coat], [6, 6, 5.6], c.glove, 5); legs(g, s, 0, [c.pants, c.sock], [6.6, 5.6, 4.6], c.boot, 12); legs(g, s, 1, [c.pants, c.sock], [6.6, 5.6, 4.6], c.boot, 12);
    frame(g, s.hip, s.lean, () => { poly(g, [[-9, 5], [-12, -29], [11, -29], [10, 5]], c.coat, 20); line(g, [[-11, -27], [9, 0]], INK, 7.4); line(g, [[-11, -27], [9, 0]], c.bag, 4.4); for (const y of [-21, -13]) dot(g, 6, y, 1.8, c.brass); poly(g, [[-4, -30], [7, -30], [2, -23]], c.seal, 6, 2); });
    frame(g, s.head, s.headAng, () => {         // an envelope for a face, sealed with wax
      rr(g, -18, -11, 37, 25, 3); ink(g); shade(g, 0, 1, 24, c.paper); line(g, [[-17, 13], [-4, 2]], dark(c.paper, .22), 1.8); line(g, [[18, 13], [6, 2]], dark(c.paper, .22), 1.8); poly(g, [[-18, -11], [19, -11], [2, 3]], light(c.paper, .25), 20, 2.4);
      if (blink(f)) { line(g, [[6, 5], [9, 5]], INK, 1.8); line(g, [[13, 5], [16, 5]], INK, 1.8); } else { dot(g, 7.4, 5, 1.9, INK, 2.8); dot(g, 14.4, 5, 1.7, INK, 2.7); } ball(g, 2, 2, 4.6, c.seal); line(g, [[9, 10.6], [13, 10.6]], INK, 1.6);
      poly(g, [[-15, -12], [-12, -25], [11, -26], [15, -13]], c.coat, 16); poly(g, [[1, -12], [15, -14], [27, -8], [14, -8]], c.boot, 12, 2.6); poly(g, [[-2, -16], [5, -16], [7, -22], [-3, -22]], c.brass, 6, 2); for (const d of [-1, 1]) poly(g, [[d * 4 + 1, -19], [d * 14 + 1, -23], [d * 11 + 1, -17]], c.paper, 6, 1.8);
    });
    arm(g, s, 1, [c.coat, c.coat], [6.6, 6.6, 6], c.glove, 5.4);
  },
};

const scoopLook = {
  back() {},
  swirl(g, x, y, k, c) { [[0, 11, 5.6], [-7, 9, 5], [-13.5, 6.6, 4.4], [-19, 4, 3.6]].forEach(([dy, w, h], i) => { g.beginPath(); g.ellipse(x + (i % 2 ? 1 : -1) * k, y + dy * k, w * k, h * k, -.14, 0, TAU); ink(g, 2.8); shade(g, x, y + dy * k, w * k, c); }); poly(g, [[x - 2.6 * k, y - 20 * k], [x + 4 * k, y - 30 * k], [x + 3.4 * k, y - 20 * k]], c, 5 * k, 2.2); },
  body(g, s, f) {
    const c = f.c; arm(g, s, 0, [c.shirt, c.skin], [6, 5.4, 4.8], c.skin, 5);
    for (const [q, near] of [['B', 0], ['F', 1]]) { const t = near ? x => x : far, a = s['shin' + q], ft = s['ft' + q]; limb(g, [s['hp' + q], s['kn' + q], ft], [7, 6, 5], [t(c.shorts), t(c.skin)]); shoe(g, ft, a, 6.2, 11, t(c.stripe)); frame(g, ft, -a, () => { line(g, [[-6, 6.4], [13, 6.4]], INK, 5); line(g, [[-6, 6.4], [13, 6.4]], t(c.metal), 2.4); for (const x of [-4, 11]) { dot(g, x, 10.4, 4.6, INK); dot(g, x, 10.4, 3, t('#ffd24a')); dot(g, x, 10.4, 1, INK); } }); }
    frame(g, s.hip, s.lean, () => { poly(g, [[-9, 5], [-12, -28], [11, -28], [11, 5]], c.shirt, 20); const ap = () => { g.beginPath(); g.moveTo(-3, -26); g.lineTo(11, -26); g.quadraticCurveTo(15, -8, 12, 10); g.lineTo(-8, 10); g.closePath(); }; ap(); ink(g, 2.6); shade(g, 3, -8, 20, '#ffffff'); g.save(); ap(); g.clip(); for (let x = -6; x < 16; x += 7) line(g, [[x, -30], [x + 1, 14]], c.stripe, 3.4); g.restore(); });
    frame(g, s.head, s.headAng, () => { this.swirl(g, -1, -9, 1.12, c.hair); ball(g, 1, 1, 11.4, c.skin, 11); poly(g, [[-12, -3], [-10, -11], [12, -12], [15, -4]], '#ffffff', 13, 2.6); line(g, [[-11, -5], [14, -6]], c.stripe, 3); if (blink(f)) { line(g, [[3, 2], [6, 2]], INK, 1.8); line(g, [[9, 2], [12, 2]], INK, 1.8); } else { dot(g, 4.8, 2, 2, INK, 2.8); dot(g, 10.6, 2, 1.7, INK, 2.7); } g.beginPath(); g.arc(8.4, 6, 3, .1, PI - .1); g.fillStyle = '#7a2438'; g.fill(); dot(g, 1, 6, 2.4, 'rgba(255,110,140,.55)', 1.7); });
    frame(g, s.haF, -s.wa, () => { line(g, [[0, -14], [0, 34]], INK, 8.4); line(g, [[0, -14], [0, 34]], c.metal, 5); line(g, [[0, -14], [0, 4]], c.stripe, 5.4); g.beginPath(); g.arc(0, 46, 14.5, 0, TAU); ink(g); shade(g, 0, 46, 15, c.metal); if (!f.emptyScoop) { ball(g, 2, 48, 12, c.cream); for (const [x, y, k] of [[-3, 44, '#ff7fae'], [5, 50, '#5cd8ff'], [4, 42, '#ffd24a']]) dot(g, x, y, 1.7, k, 1); } });
    arm(g, s, 1, [c.shirt, c.skin], [6.6, 6, 5.2], c.skin, 5.4);
  },
};

// ── Pieces their moves use ──────────────────────────────────────────────────
function royalGuard(f) {      // a small wind-up guard that marches at the nearest rival
  const d = f.dir; FX.ring(f.x + d * 40, f.y - 20, 50, f.c.gem, 20, 6); Snd.play('ready');
  M.spawn({ owner: f, guard: 1, x: f.x + d * 40, y: f.y - 30, r: 18, vx: 0, vy: -3, g: .5, life: 430, noHit: true, face: d, jab: 0,
    step(e) {
      if (f.state === 'dead' || !f.live) { e.life = 0; return; } const q = nearest(f, e.x, e.y); let on = null; for (const p of M.plats) if (e.vy >= 0 && e.py + 18 <= p.y + 13 && e.y + 18 >= p.y && Math.abs(e.x - p.x) < p.w / 2) { on = p; e.y = p.y - 18; e.vy = 0; } if (e.y > 540) { e.life = 0; return; }
      if (e.jab > 0) { e.jab--; e.vx = 0; if (e.jab === 14 && q && Math.abs(q.x - e.x) < 62 && Math.abs(q.y - e.y - 18) < 70) q.takeHit(f, { d: 1.8, a: 48, b: 3.2, g: .014 }, e.face, q.x, q.y - 30); return; }
      if (q) { e.face = sign(q.x - e.x); const near = Math.abs(q.x - e.x) < 46; e.vx = near ? 0 : e.face * 2.7; if (near && Math.abs(q.y - e.y - 18) < 70 && e.t % 34 === 0) e.jab = 46; if (on && Math.abs(e.x + e.vx * 8 - on.x) > on.w / 2) { if (on.main || q.y < e.y + 40) e.vx = 0; } } else e.vx = 0;
      if (e.t % 26 === 0) Snd.play('tick');
    },
    draw(g, e, x, y) {
      const c = f.c, w = e.vx ? Math.sin(e.t * .5) : 0, j = e.jab > 10 && e.jab < 22 ? 15 : 0; g.globalAlpha = Math.min(1, (e.life - e.t) / 20); g.translate(x, y); g.scale(e.face, 1); g.rotate(w * .07);
      const k = Math.cos(e.t * .18) * 5; line(g, [[-9, 0], [-15, 0]], INK, 4.6); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-17, s * k, 3, Math.abs(k) + 1, 0, 0, TAU); g.strokeStyle = c.gold; g.lineWidth = 2.6; g.stroke(); }
      for (const [o, s] of [[-5, w], [5, -w]]) { line(g, [[o, 8], [o + s * 5, 17]], INK, 8); line(g, [[o, 8], [o + s * 5, 17]], c.wood, 4.8); } rr(g, -10, -9, 20, 19, 6); ink(g, 2.8); shade(g, 0, 0, 13, c.robe); line(g, [[-8, 4], [8, 4]], c.gold, 2.6); ball(g, 1, -15, 8, c.cloth); poly(g, [[-8, -17], [-5, -27], [1, -31], [7, -27], [10, -17]], c.gold, 9, 2.6); dot(g, 1, -22, 1.8, c.gem); dot(g, 5, -14, 1.5, INK); line(g, [[5 + j, 2], [30 + j, 0]], INK, 5); line(g, [[5 + j, 2], [30 + j, 0]], c.gold, 2.6); poly(g, [[29 + j, -5], [40 + j, 0], [29 + j, 5]], '#dfe6f2', 6, 2);
    }, end(e) { FX.burst(9, e.x, e.y, { type: 'gear', c: [f.c.gold, f.c.robe], s0: 2, s1: 6, g: .3, size: 6, life: 34 }); } });
}
function sealBolt(f, x, y, wait, o = {}) {      // a seal that aims, then fires
  const R = o.r || 34; M.spawn({ owner: f, x, y, life: wait + 16, noHit: true, front: 1,
    step(e) { const q = nearest(f, x, y); if (e.t < wait - 5) { const a = q ? Math.atan2(q.y - 55 - y, q.x - x) : f.dir > 0 ? 0 : PI; e.a = e.a === undefined ? a : e.a + clamp(Math.atan2(Math.sin(a - e.a), Math.cos(a - e.a)), -.09, .09); } if (e.t !== wait) return; Snd.play('warp', 1.5); Snd.play('hit', 1.4); const dx = Math.cos(e.a), dy = Math.sin(e.a); rayHit(f, x, y, dx, dy, o.len || 430, 9, o.hit || { d: 5.6, a: 38, b: 5, g: .045 }, null, sign(dx)); for (let i = 0; i < 14; i++) { const d = rand(20, o.len || 430); FX.add({ x: x + dx * d, y: y + dy * d, vx: dx * 4, vy: dy * 4, c: f.c.gem, size: 6, life: 18 }); } },
    draw(g, e) { const k = Math.min(1, e.t / 8) * clamp((e.life - e.t) / 9, 0, 1); seal(g, x, y, R * k + .1, e.t, f.c.glow); glow(g, x, y, R * 1.7, f.c.gem, k * .6); if (e.a === undefined) return; const dx = Math.cos(e.a), dy = Math.sin(e.a), L = o.len || 430; if (e.t < wait) line(g, [[x + dx * R, y + dy * R], [x + dx * L, y + dy * L]], rgba(f.c.glow, .16 + .25 * e.t / wait), 2); else { g.globalCompositeOperation = 'lighter'; const w = 1 - (e.t - wait) / 16; for (const [m, c] of [[22, rgba(f.c.gem, .5 * w)], [10, rgba(f.c.glow, .9 * w)], [4, `rgba(255,255,255,${w})`]]) line(g, [[x, y], [x + dx * L, y + dy * L]], c, m * w); } } });
}
function icePatch(f, x, y, w = 62) {
  const mine = M.ents.filter(e => e.ice && e.owner === f); if (mine.length > 5) mine[0].life = 0; const p = M.plats.find(p => Math.abs(p.y - y) < 4 && Math.abs(x - p.x) < p.w / 2); if (!p) return; const ox = x - p.x;
  M.spawn({ owner: f, ice: 1, x, y, life: 330, noHit: true, step(e) { e.x = p.x + ox; e.y = p.y; for (const q of f.foes()) if (q.gnd && Math.abs(q.y - e.y) < 6 && Math.abs(q.x - e.x) < w) q.slip = 5; if (e.t % 26 === 0) FX.add({ x: e.x + rand(-w, w), y: e.y - 3, vy: -.6, c: '#dffaff', size: 4, life: 28 }); },
    draw(g, e, X, Y) { const k = Math.min(1, e.t / 7), q = Math.min(1, (e.life - e.t) / 34), a = Math.max(-w * k, p.x - p.w / 2 - X), b = Math.min(w * k, p.x + p.w / 2 - X); if (b <= a) return; g.globalAlpha = q; g.beginPath(); g.ellipse(X + (a + b) / 2, Y + 2, (b - a) / 2, 7, 0, 0, TAU); g.fillStyle = 'rgba(176,238,255,.85)'; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.stroke(); line(g, [[X + a * .5, Y], [X + a * .2, Y + 2]], '#ffffff', 2.4); line(g, [[X + b * .2, Y + 3], [X + b * .6, Y + 1]], '#ffffff', 2); } });
}
function delivery(f, x, wait, o = {}) {        // a parcel, addressed now and arriving later
  const y = groundAt(x, o.from ?? -400), R = o.r || 24; M.spawn({ owner: f, mail: o.mail, x, y, life: wait + 4, noHit: true, front: 1,
    step(e) { if (e.t === wait - 14) Snd.play('whoosh', .7); if (e.t !== wait) return; Snd.play(R > 40 ? 'ko' : 'boom'); M.shake = Math.max(M.shake, R > 40 ? 28 : 10); FX.dust(x, y, 0, R / 3 | 0); FX.burst(R > 40 ? 40 : 13, x, y - R, { type: 'shard', c: [f.c.box, f.c.paper, f.c.seal], s0: 2, s1: R > 40 ? 15 : 8, ang: -PI / 2, spread: 1.4, g: .28, size: R > 40 ? 12 : 7, life: 40 }); for (const q of f.foes()) if (Math.abs(q.x - x) < R * 1.35 + 24 && q.y > y - R * 2 - 26 && q.y < y + 40) q.takeHit(f, o.hit || { d: 10, a: 70, b: 6.6, g: .082 }, sign(q.x - x), q.x, q.y - 60); },
    draw(g, e) { const k = Math.min(1, e.t / wait), q = clamp((e.t - wait + 14) / 14, 0, 1), s = R * .8; if (e.t < wait) { g.globalAlpha = .5 + .5 * Math.sin(e.t * (.12 + k * .35)); g.save(); g.translate(x, y - 3); g.scale(1, .34); g.rotate(-.1); g.strokeStyle = f.c.seal; g.lineWidth = 4; g.setLineDash([7, 5]); g.strokeRect(-s * 1.7, -s * 1.7, s * 3.4, s * 3.4); g.setLineDash([]); g.restore(); g.globalAlpha = 1; } if (q > 0) box(g, x, y - R * .82 - (1 - q * q) * 640, R, f.c.box, (1 - q) * 2); } });
}
// Rerun's ghost: a see-through copy that plays back a list of moves.
function replay(f, list, x, y, o = {}) {
  const p = new Fighter(f.def, f.slot, 0); p.c = f.c; p.outfit = f.outfit; p.live = false; p.x = p.px = x; p.y = p.py = y; const tgt = () => nearest(f, p.x, p.y); let i = -1, seen = null; const q0 = tgt(); p.dir = p.fv = p.pfv = q0 ? sign(q0.x - x) || f.dir : f.dir;
  const next = () => { i++; if (i >= list.length) return false; const q = tgt(); if (q) p.dir = sign(q.x - p.x) || p.dir; p.move = list[i]; p.mt = Math.max(0, list[i].s - 8); p.state = 'attack'; p.hitMap = new Map(); p.trail.length = 0; seen = new Set(); return true; };
  M.spawn({ owner: f, x, y, life: 260, noHit: true, wait: o.wait || 1,
    step(e) {
      p.px = p.x; p.py = p.y; p.pfv = p.fv; p.pgv = p.gv; p.pspin = p.spin; for (const k of POSE_KEYS) p.ppose[k] = p.pose[k]; p.t++; if (e.t < e.wait) return; if (e.t === e.wait) Snd.play('tick');
      if (i < 0) {      // run up to the target before copying anything
        const q = tgt(); if (q && Math.abs(q.x - p.x) > 74 && (e.run || 0) < 48) { e.run = (e.run || 0) + 1; p.dir = sign(q.x - p.x); p.vx = p.dir * 9; p.x += p.vx; p.y += clamp(q.y - p.y, -6, 6); p.animate(1); e.x = p.x; e.y = p.y; return; }
        p.vx = 0; if (!next()) { e.life = 0; return; }
      }
      const m = p.move; if (!m) { e.life = 0; return; }
      p.mt++; const q = tgt(); if (q && !o.still) { p.x += clamp(q.x - p.dir * 48 - p.x, -5.5, 5.5); p.y += clamp(q.y - p.y, -6, 6); }
      for (const h of m.hits || []) if (p.mt >= h.s && p.mt <= h.e) for (const v of f.foes()) if (!seen.has(v) && v.touch(p.x + h.x * p.dir, p.y + h.y, h.r)) { seen.add(v); v.takeHit(f, { ...h, d: h.d * (o.k || .55), b: h.b * .72, g: h.g * (o.k || .55), every: 0, soft: 0 }, Math.abs(h.x) < 16 ? sign(v.x - p.x) : p.dir, v.x, v.y - 55); }
      if (p.mt > m.e + 6 && !next()) e.life = 0; p.animate(1); e.x = p.x; e.y = p.y;
    },
    draw(g, e) { if (e.t < e.wait) return; g.save(); g.globalAlpha = .6 + Math.sin(e.t * .9) * .12; if (e.t % 9 < 2) g.translate(rand(-5, 5), 0); p.draw(g, M.al); g.restore(); glow(g, p.x, p.y - 55, 74, f.c.screen, .45); g.fillStyle = rgba(f.c.screen, .22); for (let Y = -112; Y < 0; Y += 9) g.fillRect(p.x - 38, p.y + Y + e.t % 9, 76, 2.4); },
    end() { FX.burst(12, p.x, p.y - 55, { type: 'shard', c: [f.c.screen, '#ffffff', f.c.tie], s0: 2, s1: 8, size: 6, life: 24 }); } });
}

// ── The nine ────────────────────────────────────────────────────────────────
HEROES.push(
  {
    id: 'regalia', name: 'REGALIA', role: 'Commander', blurb: 'A living ruby who decided they run the city. Never leaves the walking throne. Land hits to earn wind-up guards who fight beside you.',
    sigName: 'LONG LIVE ME', sigText: 'A royal seal covers the floor and holds rivals still while smaller seals open fire from every side.', specials: ['Royal Decree', 'Make Way', 'Ascension'],
    c: { robe: '#a3203e', cloth: '#f5ead2', gold: '#e9b63e', wood: '#4a3348', gem: '#ff3d63', glow: '#ffb0a0' }, col: '#ff6f8a',
    rig: { torso: 30, neck: 13, uarm: 18, larm: 18, thigh: 17, shin: 17, foot: 7, shw: 8, hipw: 7, weapon: 50 }, scale: 1.05,
    stats: { weight: 103, run: 5.8, air: 4.7, jump: 13.8, djump: 12.8, jumps: 2, grav: .58, fall: 11.2 }, stance: { lean: -.04, af: .8, ae: 1, w: .7, bf: .3, be: 1.5, tf: -.3, kf: .5, tb: .4, kb: .6 }, runLean: .12, look: regaliaLook, chains: [],
    tick(f) { const n = f.dealt - (f.paid || 0); if (n > 30) { f.paid = f.dealt; if (M.ents.filter(e => e.guard && e.owner === f).length < 2) royalGuard(f); } },
    moves: {
      ...normals(['thrust', 'aircut', 'slash', 'slash', 'skycut', 'lowcut', 'spin', 'aircut', 'upcut', 'stomp'], { pw: .86, sp: 1.06, reach: -6, col: '#ff9db0' }),
      n: { dur: 34, keys: K([0, {}], [9, { lean: -.15, af: 2.7, ae: .4, w: 0 }], [14, { lean: .2, af: 1.6, ae: .1, w: 0 }], [34, {}]), tick(f, t) { if (t === 11) { Snd.play('warp', .8); sealBolt(f, f.x + f.dir * 74, f.y - 92, 26); } } },
      s: { dur: 42, trail: 'tip', keys: K([0, {}], [8, { lean: -.2, tf: .5, kf: 1, tb: .7, kb: 1.4 }], [12, { lean: .3, af: 1.6, ae: 0, w: 0, tf: -.8, kf: .3, tb: .9, kb: .6 }], [20, { lean: .3, af: 1.6, ae: 0, w: 0, tf: .8, kf: 1, tb: -.7, kb: .3 }], [28, { lean: .3, af: 1.6, ae: 0, w: 0, tf: -.8, kf: .3, tb: .9, kb: .6 }], [42, {}]), hits: [{ s: 10, e: 28, x: 36, y: -42, r: 44, d: 10.5, a: 46, b: 6, g: .088 }], tick(f, t) { if (t === 9) Snd.play('fire'); if (t >= 9 && t < 29) { dash(f, 12.6); if (!f.gnd) f.vy = Math.min(f.vy, 1); if (t % 4 === 0) FX.dust(f.x - f.dir * 26, f.y, -f.dir, 3); } if (t >= 29) f.vx *= .84; } },
      u: { dur: 44, air: 1, keys: K([0, {}], [6, { ...TUCK, lean: 0 }], [11, { lean: -.1, af: 2.9, ae: .1, w: 0, bf: 1.6, be: .4, tf: .7, kf: 1.7, tb: -.5, kb: 1.4 }], [30, { lean: -.1, af: 2.9, ae: .1, w: 0, bf: 1.6, be: .4, tf: .7, kf: 1.7, tb: -.5, kb: 1.4 }], [44, {}]), hits: [{ s: 6, e: 15, x: 0, y: -40, r: 56, d: 8, a: 80, b: 6, g: .08 }], tick(f, t) { if (t !== 6) return; f.vy = -19; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('warp', 1.3); M.spawn({ owner: f, x: f.x, y: f.y, life: 32, noHit: true, step(e) { e.x = f.x; e.y = f.y + 8; }, draw(g, e, x, y) { g.translate(x, y); g.scale(1, .36); seal(g, 0, 0, 54, e.t * 3, f.c.glow, Math.min(1, (e.life - e.t) / 9)); } }); } },
      sig: { dur: 156, sig: 1, armor: [0, 156], keys: K([0, {}], [14, { lean: -.15, af: 2.9, ae: .1, w: 0, bf: 2.6, be: .4 }], [22, { lean: .2, af: .8, ae: .2, w: -.4, bf: 1.3, be: .5 }], [130, { lean: -.1, af: 1.3, ae: 1.4, w: .4, bf: 1.6, be: .8 }], [156, {}]),
        tick(f, t) { if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t === 20) { Snd.play('boom'); Snd.play('bell'); M.shake = 14; M.dark = { n: 136, max: 136, k: .55 }; M.spawn({ owner: f, x: 0, y: 0, life: 128, noHit: true, step(e) { for (const q of f.foes()) { q.rooted = Math.max(q.rooted || 0, 3); if (!q.gnd && q.vy < 4 && Math.abs(q.x) < M.hw) q.vy += .35; } }, draw(g, e) { const k = Math.min(1, e.t / 14, (e.life - e.t) / 14); g.save(); g.scale(1, .15); seal(g, 0, 20, M.hw * .96 * k + 1, e.t, f.c.gem); seal(g, 0, 20, M.hw * .5 * k + 1, -e.t * 2, f.c.glow); g.restore(); } }); }
          if (t >= 30 && t < 112 && t % 9 === 3) { const q = pick(f.foes()); if (q) { const a = rand(PI, TAU); sealBolt(f, q.x + Math.cos(a) * 190, q.y - 60 + Math.sin(a) * 160, 20, { r: 25, len: 290, hit: { d: 1.8, a: 74, b: 3.2, g: .006 } }); } } if (t === 118) for (const q of f.foes()) for (const s of [-1, 1]) sealBolt(f, q.x + s * 170, q.y - 130, 18, { r: 42, len: 330, hit: { d: 5.5, a: 52, b: 7, g: .085 } }); } },
    },
    ai: { range: 100, any: true, sig: (f, t) => Math.abs(t.x) < M.hw + 20 },
  },
  {
    id: 'cornice', name: 'CORNICE', role: 'Grappler', blurb: 'A gargoyle who got tired of holding up the corner of a building. Grabs go straight through a block, and standing still turns them to solid rock.',
    sigName: 'OFF THE LEDGE', sigText: 'Snatches a rival, hauls them high into the sky, and comes down on top of them like a dropped piano.', specials: ['Rubble Toss', 'Stone Grip', 'Wing Beat'],
    c: { stone: '#a3a0b4', dark: '#5d5a72', wing: '#7f86a8', moss: '#7fae5c', eye: '#ffb03a' }, col: '#ffc46b',
    rig: { torso: 32, neck: 12, uarm: 21, larm: 21, thigh: 18, shin: 18, foot: 8, shw: 12, hipw: 7 }, scale: 1.1,
    stats: { weight: 112, run: 5.8, air: 4.8, jump: 13.8, djump: 13, jumps: 2, grav: .6, fall: 12 }, stance: { lean: .34, head: -.2, af: .3, ae: .8, bf: .6, be: .8, tf: -.4, kf: .8, tb: .5, kb: .9 }, runLean: .5, look: corniceLook,
    chains: [{ j: 'hip', ox: -14, oy: -2, n: 7, len: 8, w0: 5, w1: 2.4, col: 'dark', wave: .1, grav: .2, sway: .16 }],
    tick(f, i) { const still = f.state === 'free' && f.gnd && Math.abs(f.vx) < .6 && Math.abs(i.x) < .2 && !i.jump; f.still = still ? (f.still || 0) + 1 : 0; const was = f.stone || 0; f.stone = still ? clamp((f.still - 26) / 14, 0, 1) : Math.max(0, was - .2); if (f.stone >= 1 && was < 1) { Snd.play('guard'); FX.dust(f.x, f.y, 0, 6); } },
    reset(f) { f.stone = f.still = 0; dropAll(f); },
    moves: {
      ...normals(['jab', 'cross', 'haymaker', 'haymaker', 'upper', 'slam', 'spin', 'overhead', 'upper', 'stomp'], { pw: 1.06, sp: 1.03, reach: 7, col: '#ffd9a0' }),
      n: { dur: 40, keys: K([0, {}], [12, { lean: .8, af: .3, ae: .3, bf: .3, be: .3, tf: .6, kf: 1.4 }], [18, { lean: .2, af: 1.9, ae: .1, bf: 1.7, be: .2 }], [40, {}]), tick(f, t) { if (t !== 17) return; Snd.play('whoosh', .6); for (const v of [0, 1]) shot(f, { x: f.x + f.dir * 40, y: f.y - 70, vx: f.dir * (9.5 - v * 2.6), vy: -6 - v * 2, g: .46, r: 17, life: 110, floor: 1, deal: { d: 5, a: 52, b: 4.6, g: .045 }, draw(g, e, x, y) { frame(g, { x, y }, e.t * .2, () => poly(g, [[-15, -6], [-6, -14], [9, -12], [15, 1], [7, 13], [-10, 11]], f.c.stone, 17)); }, end(e) { Snd.play('land'); FX.burst(8, e.x, e.y, { type: 'shard', c: [f.c.stone, f.c.dark], s0: 2, s1: 6, g: .3, size: 6, life: 26 }); } }); } },
      s: { dur: 50, trail: 'haF', keys: K([0, {}], [8, { lean: -.1, af: -.6, ae: 1, bf: -.4, be: 1 }], [12, { lean: .7, af: 1.7, ae: 0, bf: 1.6, be: .1, tf: -.8, kf: .3, tb: .8, kb: .8, hx: 10 }], [20, { lean: -.1, af: 2.2, ae: .6, bf: 2.1, be: .6 }], [27, { lean: -.3, af: 2.9, ae: .3, bf: 2.8, be: .3 }], [32, { lean: .7, af: 1.2, ae: 0, bf: 1.1, be: 0, tf: -.6, kf: .3, tb: .8, kb: .8 }], [50, {}]),
        tick(f, t) { const H = f.hold; if (t === 9) Snd.play('whoosh', .7); if (t >= 9 && t < 16) { if (!(H && H.size)) { dash(f, 9); for (const q of f.foes()) if (Math.abs(q.y - f.y) < 74 && (q.x - f.x) * f.dir > -14 && (q.x - f.x) * f.dir < 92 && canSeize(q)) { seize(f, q); Snd.play('guard'); FX.ring(q.x, q.y - 50, 60, f.c.eye, 16, 6); break; } else if (q.def.boss && Math.abs(q.x - f.x) < 100 && t === 12) q.takeHit(f, { d: 9, a: 40, b: 8, g: .06 }, f.dir, q.x, q.y - 60); } } if (!(H && H.size)) return; f.vx *= .6; if (!f.gnd) f.vy = Math.min(f.vy, 1); const [q] = H; if (q.state !== 'held') { drop(f, q); return; } if (t < 28) { const k = clamp((t - 12) / 14, 0, 1); q.x = lerp(q.x, f.x + f.dir * (46 - 40 * k), .4); q.y = lerp(q.y, f.y - 10 - 74 * k, .4); q.dir = -f.dir; } if (t === 28) { const back = f.inp.x * f.dir < -.3; if (back) f.dir *= -1; drop(f, q); q.y = Math.min(q.y, f.y - 40); q.takeHit(f, { d: 13, a: 40, b: 7.6, g: .106, pierce: 1 }, f.dir, q.x, q.y - 50); } }, end(f) { dropAll(f); } },
      u: { dur: 46, air: 1, keys: K([0, {}], [6, TUCK], [11, { ...RISE, lean: .2, af: 1.4, bf: -1 }], [32, { ...RISE, lean: .2, af: 1.4, bf: -1 }], [46, {}]), hits: [{ s: 6, e: 14, x: 0, y: -60, r: 58, d: 8, a: 80, b: 6, g: .08 }], tick(f, t) { if (t === 6 || t === 16) { f.vy = t === 6 ? -15 : -13; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('wind'); FX.dust(f.x, f.y, 0, 7); } } },
      sig: { dur: 150, sig: 1, armor: [0, 150], trail: 'haF', keys: K([0, {}], [12, { lean: .6, af: -.6, ae: .8, bf: -.6, be: .8, tf: .8, kf: 1.8, tb: .3, kb: 1.6 }], [18, { lean: .8, af: 1.7, ae: 0, bf: 1.6, be: 0, tf: -.6, kf: .4, tb: .8, kb: .6 }], [40, { lean: .1, af: 1.4, ae: .8, bf: 1.3, be: .8, tf: .3, kf: .9, tb: -.2, kb: .8 }], [84, { lean: .1, af: 1.4, ae: .8, bf: 1.3, be: .8, tf: .3, kf: .9, tb: -.2, kb: .8 }], [92, { lean: 1.3, af: .9, ae: .3, bf: .8, be: .3, tf: -.8, kf: .4, tb: -.6, kb: .4 }], [150, {}]),
        tick(f, t) {
          const H = f.hold || (f.hold = new Set()); if (t === 14) { f.prey = nearest(f); Snd.play('wind'); }
          if (t >= 14 && t < 36 && !H.size) { const q = f.prey; f.vy = 0; f.gnd = false; if (q && q.live && Math.hypot(q.x - f.x, q.y - f.y) < 620) { f.shift(clamp(q.x - f.x, -26, 26), clamp(q.y - f.y, -20, 20)); f.dir = sign(q.x - f.x) || f.dir; if (Math.hypot(q.x - f.x, q.y - f.y) < 54) { if (canSeize(q)) { seize(f, q); Snd.play('heavy'); FX.ring(q.x, q.y - 50, 110, f.c.eye); M.shake = 10; } else f.prey = null; } } }
          for (const q of [...H]) if (q.state !== 'held') drop(f, q);
          if (t >= 36 && t < 86) { const k = (t - 36) / 50, x = clamp(f.x, -M.hw + 70, M.hw - 70); f.vx = f.vy = 0; f.gnd = false; f.plat = null; f.shift((x - f.x) * .12, -Math.max(0, 15 * (1 - k * .9))); if (t % 8 === 0) { Snd.play('wind'); FX.dust(f.x, f.y + 10, 0, 4); } } if (t >= 86 && t < 122 && !f.crashed) { f.vx = 0; f.vy = 0; f.shift(0, 27); if (t % 2 === 0) FX.add({ x: f.x + rand(-30, 30), y: f.y - 90, vy: -7, type: 'spark', c: f.c.eye, size: 3, life: 18 }); if (f.y >= 0) { f.crashed = true; f.y = f.py = 0; f.gnd = true; f.plat = M.plats[0]; f.vy = 0; Snd.play('ko'); Snd.play('boom'); M.shake = 32; M.flash = .5; FX.dust(f.x, 0, 0, 24); FX.ring(f.x, 0, 260, f.c.eye, 28, 16); FX.burst(26, f.x, -10, { type: 'shard', c: [f.c.stone, f.c.dark], s0: 4, s1: 15, ang: -PI / 2, spread: 1.3, g: .34, size: 10, life: 48 }); const got = [...H]; dropAll(f); for (const q of got) { q.y = -8; q.takeHit(f, { d: 25, a: 68, b: 9.5, g: .13, pierce: 1 }, f.dir, q.x, q.y - 50); } for (const q of f.foes()) if (!got.includes(q) && Math.abs(q.x - f.x) < 170 && q.y > -120) q.takeHit(f, { d: 13, a: 58, b: 7.5, g: .1 }, sign(q.x - f.x), q.x, q.y - 50); } }
          for (const q of H) { q.x = f.x + f.dir * 30; q.y = f.y + 6; q.px = q.x; q.py = q.y; q.dir = -f.dir; }
        }, end(f) { dropAll(f); f.crashed = false; f.prey = null; } },
    },
    ai: { range: 88, any: true, sig: (f, t) => Math.hypot(t.x - f.x, t.y - f.y) < 420 && canSeize(t) },
  },
  {
    id: 'tumble', name: 'TUMBLE', role: 'Counter-puncher', blurb: 'A washing machine that walked out of the laundromat mid-cycle. Swallows whatever you throw, spins it clean, and sends it back harder.',
    sigName: 'SPIN CYCLE', sigText: 'Sucks every rival into one giant drum, tumbles them round and round, and flings them out the top.', specials: ['Load and Launch', 'Rinse and Run', 'Bubble Lift'],
    c: { shell: '#eef2f8', trim: '#3fb9cc', hose: '#8b95ad', glove: '#ffc83c', sock: '#8f6bd8' }, col: '#8fe6f5',
    rig: { torso: 44, neck: 6, uarm: 20, larm: 19, thigh: 13, shin: 13, foot: 9, shw: 21, hipw: 10 }, scale: 1.05,
    stats: { weight: 110, run: 5.6, air: 4.6, jump: 13.6, djump: 12.8, jumps: 2, grav: .58, fall: 11.6 }, stance: { lean: .05, af: .3, ae: 1, bf: .5, be: 1, tf: -.3, kf: .3, tb: .4, kb: .4 }, runLean: .2, look: tumbleLook, chains: [], reset(f) { f.load = 0; f.doorOpen = false; dropAll(f); },
    moves: {
      ...normals(['jab', 'cross', 'haymaker', 'haymaker', 'upper', 'slam', 'spin', 'overhead', 'upper', 'stomp'], { pw: 1.04, sp: 1.04, reach: 11, col: '#c8f4ff' }),
      n: { dur: 46, keys: K([0, {}], [8, { lean: -.2, af: -.6, ae: .6, bf: -.4, be: .6 }], [30, { lean: -.15, af: -.7, ae: .5, bf: -.5, be: .5 }], [34, { lean: .4, af: .9, ae: .3, bf: .8, be: .3 }], [46, {}]),
        tick(f, t) {
          if (t === 1) { f.spit = f.load || 0; if (f.spit) f.mt = 27; } if (t === 7) { f.doorOpen = true; Snd.play('wind'); } const mx = f.x + f.dir * 34, my = f.y - 58;
          if (t >= 8 && t < 31 && !f.spit) { for (const e of M.ents) if (isShot(e, f)) { const d = Math.hypot(e.x - mx, e.y - my); if (d < 90) { e.life = 0; e.end = null; f.load = Math.min(3, (f.load || 0) + 1); Snd.play('jump', .5); FX.ring(mx, my, 60, f.c.trim); FX.burst(10, mx, my, { type: 'ring', c: '#dff6ff', s0: 1, s1: 4, size: 8, w: 2, life: 26 }); } else if (d < 230 && (e.x - mx) * f.dir > -20) { e.vx += (mx - e.x) / d * 1.6; e.vy += (my - e.y) / d * 1.6; } } for (const q of f.foes()) { const dx = (q.x - f.x) * f.dir; if (dx > 40 && dx < 200 && Math.abs(q.y - f.y) < 90) q.pull(-f.dir * .55, 0); } if (t % 3 === 0) FX.add({ x: mx + f.dir * rand(60, 150), y: my + rand(-50, 50), vx: -f.dir * 7, type: 'spark', c: '#dff6ff', size: 2, life: 14 }); }
          if (t !== 33) return; f.doorOpen = false; const n = f.load || 0; if (n && !f.spit) return; f.load = 0; f.spit = 0; Snd.play('whoosh', .6); if (n) Snd.play('heavy'); const R = 15 + n * 8;
          shot(f, { x: mx + f.dir * 20, y: my, vx: f.dir * (11 + n * 2), vy: n ? 0 : -2.4, g: n ? 0 : .2, r: R, life: 70, floor: !n, deal: { d: 4.6 + n * 4.6, a: 38, b: 4.4 + n * 1.1, g: .038 + n * .034 }, fly(e) { if (e.t % 2 === 0) FX.add({ x: e.x, y: e.y, type: 'ring', c: '#dff6ff', size: 6 + n * 3, w: 2, life: 20 }); }, draw(g, e, x, y) { if (n) { glow(g, x, y, R * 2.6, f.c.trim, .8); ball(g, x, y, R, '#bfeaf6'); for (let i = 0; i < 4; i++) { const a = e.t * .5 + i * 1.57; ball(g, x + Math.cos(a) * R * .5, y + Math.sin(a) * R * .5, R * .3, [f.c.sock, '#ff7f9f', '#ffd24a', f.c.trim][i], R * .22); } } else frame(g, { x, y }, e.t * .3, () => { poly(g, [[-13, -7], [3, -7], [4, 3], [14, 4], [15, 11], [-4, 11], [-13, 2]], f.c.sock, 14); line(g, [[-12, -4], [2, -4]], '#ffffff', 3); }); }, end(e) { splashSuds(e.x, e.y, 6 + n * 5); } });
        }, end(f) { f.doorOpen = false; } },
      s: { dur: 44, keys: K([0, {}], [9, { ...TUCK }], [30, { ...TUCK }], [44, {}]), hits: [{ s: 10, e: 30, x: 12, y: -44, r: 46, d: 2.8, a: 46, b: 5.6, g: .034, every: 7 }], tick(f, t) { if (t === 9) Snd.play('wind'); if (t >= 9 && t < 31) { dash(f, 11.4); f.spinV = .6; if (!f.gnd) f.vy = Math.min(f.vy, 1.4); if (t % 3 === 0) splashSuds(f.x - f.dir * 20, f.y - 8, 2); } if (t >= 31) f.vx *= .84; } },
      u: { dur: 50, air: 1, keys: K([0, {}], [6, TUCK], [12, { lean: 0, af: 2.2, ae: .4, bf: -2, be: .4, tf: .4, kf: .8, tb: -.3, kb: .7 }], [36, { lean: 0, af: 2.2, ae: .4, bf: -2, be: .4, tf: .4, kf: .8, tb: -.3, kb: .7 }], [50, {}]), hits: [{ s: 6, e: 15, x: 0, y: -50, r: 64, d: 7.5, a: 80, b: 6, g: .076 }], tick(f, t) { if (t === 6) { Snd.play('jump', .5); M.spawn({ owner: f, x: f.x, y: f.y, life: 34, noHit: true, front: 1, step(e) { e.x = f.x; e.y = f.y - 46; if (f.state !== 'attack') e.life = 0; }, draw(g, e, x, y) { const r = 66 * Math.min(1, e.t / 6) + Math.sin(e.t * .4) * 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(170,235,255,.24)'; g.fill(); g.strokeStyle = 'rgba(235,252,255,.95)'; g.lineWidth = 3; g.stroke(); line(g, [[x - r * .6, y - r * .3], [x - r * .3, y - r * .62]], '#ffffff', 5); }, end(e) { splashSuds(e.x, e.y, 12); Snd.play('jump', 1.8); } }); } if (t >= 6 && t < 36) { f.vy = -12.2; f.vx = clamp(f.vx + f.inp.x * .8, -5.6, 5.6); f.gnd = false; } } },
      sig: { dur: 150, sig: 1, armor: [0, 150], keys: K([0, {}], [14, { lean: -.2, af: 2.4, ae: .3, bf: 2.2, be: .3 }], [22, { lean: 0, af: -.8, ae: .3, bf: -.8, be: .3 }], [122, { lean: 0, af: -.9, ae: .3, bf: -.9, be: .3 }], [128, { lean: -.2, af: 2.9, ae: 0, bf: 2.8, be: 0 }], [150, {}]),
        tick(f, t) {
          const H = f.hold || (f.hold = new Set()), cx = f.x, cy = f.y - 92; if (!f.gnd) f.vy = Math.min(f.vy, .3); f.vx *= .7; if (t === 18) { f.doorOpen = true; Snd.play('beam'); M.shake = 12; M.spawn({ owner: f, x: cx, y: cy, life: 108, noHit: true, step(e) { e.x = f.x; e.y = f.y - 92; if (f.state !== 'attack') e.life = 0; }, draw(g, e, x, y) { const r = 128 * Math.min(1, e.t / 14, (e.life - e.t) / 6 + .2); glow(g, x, y, r * 1.8, f.c.trim, .5); g.beginPath(); g.arc(x, y, r + 11, 0, TAU); ink(g, 7); shade(g, x, y, r + 11, f.c.shell); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#123a5a'; g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x, y, r * (.22 + i * .17), e.t * .28 + i, e.t * .28 + i + 4.2); g.strokeStyle = 'rgba(170,232,255,.65)'; g.lineWidth = 8; g.stroke(); } } }); }
          for (const q of [...H]) if (q.state !== 'held') drop(f, q);
          if (t >= 20 && t < 104) { M.shake = Math.max(M.shake, 4); if (t % 24 === 0) Snd.play('wind'); for (const q of f.foes()) if (!H.has(q)) { const dx = cx - q.x, dy = cy + 50 - q.y, d = Math.hypot(dx, dy) || 1; if (d < 560) q.pull(dx / d * 1.6, dy / d * 1.5); if (d < 120) { if (canSeize(q)) { seize(f, q); q.orbit = rand(TAU); Snd.play('land'); splashSuds(q.x, q.y - 50, 8); } else if (t % 14 === 0) q.takeHit(f, { d: 2, a: 90, b: 2, g: 0, soft: 1 }, 1, q.x, q.y - 50); } } }
          for (const q of H) { q.orbit += .17; q.x = cx + Math.cos(q.orbit) * 70; q.y = cy + 50 + Math.sin(q.orbit) * 66; q.px = q.x; q.py = q.y; if (t % 16 === 0) { q.pct += 1.5; f.dealt += 1.5; q.flash = 4; Snd.play('hit', .8); } }
          if (t === 124) { f.doorOpen = false; Snd.play('ko'); M.shake = 26; M.flash = .4; splashSuds(cx, cy, 40); FX.ring(cx, cy, 260, f.c.trim, 28, 16); const got = [...H]; dropAll(f); got.forEach((q, i) => { q.y = Math.min(q.y, f.y - 60); q.takeHit(f, { d: 13, a: 58, b: 9.4, g: .14, pierce: 1 }, got.length > 1 ? (i % 2 ? -1 : 1) : f.inp.x ? sign(f.inp.x) : f.dir, q.x, q.y - 40); }); for (const q of f.foes()) if (!got.includes(q) && Math.hypot(q.x - cx, q.y - 55 - cy) < 160) q.takeHit(f, { d: 12, a: 50, b: 8, g: .11 }, sign(q.x - cx), q.x, q.y - 50); }
        }, end(f) { f.doorOpen = false; dropAll(f); } },
    },
    ai: { range: 88, any: true, sig: (f, t) => Math.hypot(t.x - f.x, t.y - f.y) < 420 },
  },
  {
    id: 'oompah', name: 'OOMPAH', role: 'Rhythm fighter', blurb: 'One person, one parade. Attack on the beat of the stage music and every hit lands a third harder. Watch the ring at their feet.',
    sigName: 'GRAND FINALE', sigText: 'Six beats, each a bigger ring of sound than the last. The final note clears the roof.', specials: ['Tuba Blast', 'Cymbal Crash', 'Squeezebox'], beat: true,
    c: { coat: '#c8344a', brass: '#f2bb3c', drum: '#f5ead0', pants: '#2f7f62', boot: '#33264a', skin: '#e6b088', hair: '#7a4a2a', plume: '#7fe0c0' }, col: '#ffcf5a',
    rig: { torso: 31, neck: 13, uarm: 18, larm: 18, thigh: 20, shin: 20, foot: 8, shw: 10, hipw: 6 }, scale: 1.05,
    stats: { weight: 99, run: 6.3, air: 5, jump: 14, djump: 13, jumps: 2, grav: .57, fall: 11 }, stance: { lean: .02, af: .5, ae: 1.4, bf: .9, be: 1.2, tf: -.3, kf: .3, tb: .4, kb: .4 }, runLean: .3, look: oompahLook, chains: [],
    moves: {
      ...normals(['jab', 'cross', 'finish', 'haymaker', 'upper', 'sweep', 'spin', 'overhead', 'upkick', 'stomp'], { pw: .92, sp: .98, reach: 8, col: '#ffe08a' }),
      n: { dur: 36, keys: K([0, {}], [10, { lean: -.3, af: 1.1, ae: 1.7, bf: 1.1, be: 1.8 }], [15, { lean: .45, af: .8, ae: 1.9, bf: .8, be: 2 }], [36, {}]), tick(f, t) { if (t !== 14) return; const hot = f.beatMul > 1; Snd.tone('sawtooth', hot ? 116 : 98, 66, .45, .5); Snd.tone('square', hot ? 58 : 49, 40, .4, .3); M.shake = Math.max(M.shake, 5); shot(f, { x: f.x + f.dir * 50, y: f.y - 84, vx: f.dir * 9, vy: 0, r: 24, life: 42, deal: { d: 7 * f.beatMul, a: 34, b: 6, g: .055 }, fly(e) { e.r += .75; }, draw(g, e, x, y) { const k = 1 - e.t / 42; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x - f.dir * i * 15, y, e.r * .4 * (1 - i * .16), e.r * 1.2 * (1 - i * .16), 0, 0, TAU); g.strokeStyle = rgba(i ? f.c.brass : '#ffffff', k * (1 - i * .25)); g.lineWidth = 6 - i; g.stroke(); } } }); } },
      s: { dur: 38, trail: 'haF', keys: K([0, {}], [9, { lean: -.2, af: -1.5, ae: .2, bf: 3, be: .2 }], [13, { lean: .4, af: 1.6, ae: .1, bf: 1.6, be: .1, tf: -.8, kf: .2, tb: .8, kb: .7, hx: 10 }], [22, { lean: .35, af: 1.5, ae: .2, bf: 1.5, be: .2, tf: -.8, kf: .2, tb: .8, kb: .7 }], [38, {}]), hits: [{ s: 12, e: 17, x: 50, y: -62, r: 48, d: 10.5, a: 42, b: 6.2, g: .09 }], tick(f, t) { if (t >= 7 && t < 13) dash(f, 11); if (t === 12) { Snd.hiss(7000, 4000, .5, .5, .7); Snd.play('guard'); FX.ring(f.x + f.dir * 50, f.y - 62, 80, f.c.brass, 18, 9); } } },
      u: { dur: 42, air: 1, keys: K([0, {}], [6, { ...TUCK, sx: 1.2 }], [10, { ...RISE, sx: .84 }], [26, { ...RISE }], [42, {}]), hits: [{ s: 6, e: 14, x: 0, y: -50, r: 56, d: 8, a: 82, b: 6, g: .08 }], tick(f, t) { if (t !== 6) return; f.vy = -19.4; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; for (const [i, n] of [262, 330, 392, 523].entries()) Snd.tone('sawtooth', n, n * 1.02, .14, .12, i * .05); FX.ring(f.x, f.y, 84, f.c.brass, 20, 8); M.spawn({ owner: f, x: f.x, y: f.y, life: 24, noHit: true, draw(g, e, x, y) { const p = f.lerpPos(), h = Math.min(150, Math.max(10, y - p.y)), k = Math.min(1, (e.life - e.t) / 8); g.globalAlpha = k; for (let i = 0; i < 9; i++) { const Y = y - h * i / 9; line(g, [[lerp(x, p.x, i / 9) - 23, Y], [lerp(x, p.x, i / 9) + 23, Y - 5]], INK, 9); line(g, [[lerp(x, p.x, i / 9) - 23, Y], [lerp(x, p.x, i / 9) + 23, Y - 5]], i % 2 ? '#e9edf8' : '#3a4a7c', 5); } } }); } },
      sig: { dur: 190, sig: 1, armor: [0, 190], keys: K([0, {}], [16, { lean: -.2, af: 2.8, ae: .2, bf: 2.6, be: .3 }], ...[0, 1, 2, 3, 4, 5].flatMap(i => [[24 + i * 25, { lean: -.15, af: 2.6, ae: .2, bf: 2.5, be: .2, tf: .9, kf: 1.8, tb: 0, kb: 0 }], [32 + i * 25, { lean: .25, af: 1.5, ae: .2, bf: 1.4, be: .2, tf: .1, kf: .1, tb: -.2, kb: .2 }]]), [190, {}]),
        tick(f, t) { if (!f.gnd) f.vy = Math.min(f.vy, .3); f.vx *= .85; const i = (t - 30) / 25; if (i < 0 || i > 5 || i % 1) return; const last = i === 5, R = 130 + i * 48, n = [147, 175, 220, 262, 294, 440][i]; Snd.play('boom'); for (const k of [1, 1.26, 1.5]) Snd.tone('sawtooth', n * k, n * k, last ? .9 : .35, .22); if (last) Snd.play('ko'); M.shake = 10 + i * 4; if (last) M.flash = .5; FX.ring(f.x, f.y - 60, R * 1.1, last ? '#ffffff' : f.c.brass, 22, 14); FX.ring(f.x, f.y - 60, R * .8, f.c.plume, 22, 8); for (let k = 0; k < 5; k++) noteFx(f, f.x + rand(-R, R) * .8, f.y - 60 + rand(-R, R) * .6); blastHit(f, f.x, f.y - 60, R + 26, last ? { d: 13, a: 46, b: 9, g: .14 } : { d: 2.6, a: 80, b: 3.2, g: .004 }); if (!last) for (const q of f.foes()) if (Math.hypot(q.x - f.x, q.y - f.y) < R + 120) { q.vx *= .4; } } },
    },
    ai: { range: 82, any: true, sig: (f, t) => Math.hypot(t.x - f.x, t.y - f.y) < 230 },
  },
  {
    id: 'rerun', name: 'RERUN', role: 'Echo fighter', blurb: 'An old television that has seen every episode of everything. Tapes your last three attacks, then sends out a ghost to do them again.',
    sigName: 'SEASON FINALE', sigText: 'Five ghosts step out of the screen and play back every trick in the show, one on top of another.', specials: ['Instant Replay', 'Fast Forward', 'Rabbit Ears'],
    c: { wood: '#a5633c', screen: '#7df5dc', coat: '#d98a36', pants: '#6b3f52', boot: '#f3e2bd', glove: '#f3e2bd', tie: '#e2566a' }, col: '#8ff5e0',
    rig: { torso: 30, neck: 17, uarm: 18, larm: 18, thigh: 21, shin: 21, foot: 7, shw: 8, hipw: 5 }, scale: 1.02,
    stats: { weight: 91, run: 6.8, air: 5.4, jump: 14.2, djump: 13.2, jumps: 2, grav: .57, fall: 10.8 }, stance: { lean: .08, af: .5, ae: 1.5, bf: .8, be: 1.4 }, runLean: .38, look: rerunLook, chains: [],
    tick(f) { const m = f.move; if (m !== f.taped) { f.taped = m; if (m && m.slot && m.hits) { (f.reel || (f.reel = [])).push(m); if (f.reel.length > 3) f.reel.shift(); } } },
    moves: {
      ...normals(['jab', 'cross', 'finish', 'round', 'upper', 'sweep', 'spin', 'airkick', 'upkick', 'stomp'], { pw: .77, sp: 1.04, reach: 2, col: '#b5fff0' }),
      n: { dur: 32, keys: K([0, {}], [8, { lean: -.2, head: .1, af: 1.2, ae: 1.9, bf: 1.1, be: 1.9 }], [14, { lean: .3, head: .1, af: -.6, ae: .4, bf: -.8, be: .4 }], [32, {}]), tick(f, t) { if (t !== 12) return; Snd.play('warp', 1.8); Snd.hiss(4000, 2500, .5, .22, .35); if (M.ents.some(e => e.rerun && e.owner === f)) { shot(f, { x: f.x + f.dir * 44, y: f.y - 92, vx: f.dir * 12, r: 15, life: 46, deal: { d: 3.4, a: 34, b: 3.8, g: .028 }, draw(g, e, x, y) { for (let i = 0; i < 10; i++) { g.fillStyle = i % 3 ? f.c.screen : '#ffffff'; g.fillRect(x + rand(-17, 13), y + rand(-15, 13), 6, 3); } glow(g, x, y, 40, f.c.screen, .7); } }); return; } const list = f.reel && f.reel.length ? [...f.reel] : [f.def.moves.jab, f.def.moves.jab2, f.def.moves.side]; replay(f, list, f.x + f.dir * 46, f.y, { k: .2 }); M.ents[M.ents.length - 1].rerun = 1; } },
      s: { dur: 34, trail: 'haF', keys: K([0, {}], [7, { ...TUCK }], [11, { ...REACH, lean: .7 }], [24, { ...REACH, lean: .7 }], [34, {}]), hits: [{ s: 9, e: 22, x: 34, y: -54, r: 38, d: 7.8, a: 42, b: 5.6, g: .07 }], tick(f, t) { if (t === 8) { Snd.play('jump', 2); Snd.hiss(3000, 7000, .8, .2, .3); } if (t >= 8 && t < 22) { dash(f, 16); f.vy = 0; for (let i = 0; i < 2; i++) FX.add({ x: f.x - f.dir * rand(60), y: f.y - rand(10, 100), vx: -f.dir * 5, type: 'spark', c: pick([f.c.screen, f.c.tie, '#ffd24a']), size: 3, life: 14 }); } if (t === 22) f.vx *= .35; } },
      u: { dur: 42, air: 1, keys: K([0, {}], [6, TUCK], [10, { ...RISE }], [28, { ...RISE }], [42, {}]), hits: [{ s: 6, e: 15, x: 0, y: -122, r: 50, d: 8, a: 84, b: 6, g: .08 }], tick(f, t) { if (t !== 6) return; f.vy = -19.2; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('hit', 1.8); M.spawn({ owner: f, x: f.x, y: f.y, life: 20, noHit: true, front: 1, draw(g, e) { const p = f.lerpPos(), k = 1 - e.t / 20; bolt(g, p.x - 20, p.y - 128, p.x + 22, p.y - 134, e.t >> 1, 4 * k, f.c.screen); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(p.x, p.y - 126, 24 + i * 17 + e.t, PI * 1.15, PI * 1.85); g.strokeStyle = rgba(f.c.screen, k * .8); g.lineWidth = 4; g.stroke(); } } }); } },
      sig: { dur: 128, sig: 1, armor: [0, 128], keys: K([0, {}], [14, { lean: -.2, af: 1.2, ae: 2, bf: 1.1, be: 2 }], [22, { lean: .35, head: .1, af: -.9, ae: .2, bf: -1, be: .2, tf: -.6, kf: .3, tb: .7, kb: .5 }], [108, { lean: .25, head: .1, af: -.9, ae: .3, bf: -1, be: .3, tf: -.6, kf: .3, tb: .7, kb: .5 }], [128, {}]),
        tick(f, t) { if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t === 18) { M.dark = { n: 112, max: 112, k: .5 }; Snd.hiss(5000, 1500, .4, .7, .6); Snd.play('warp', .5); FX.ring(f.x, f.y - 90, 240, f.c.screen, 26, 12); } const mv = f.def.moves, L = [['side'], ['down', 'up'], ['jab', 'jab2', 'jab3'], ['up', 'side'], ['side']], i = (t - 24) / 14; if (i >= 0 && i < 5 && i % 1 === 0) { const q = pick(f.foes()); if (q) replay(f, L[i].map(k => mv[k]), q.x + (i % 2 ? 64 : -64), q.y, { k: i === 4 ? .9 : .24, wait: i === 4 ? 26 : 4 }); } if (t > 24 && t < 90 && t % 5 === 0) for (const q of f.foes()) q.vx *= .75; } },
    },
    ai: { range: 80, any: true, sig: (f, t) => Math.abs(t.x) < M.hw + 60 },
  },
  {
    id: 'skep', name: 'SKEP', role: 'Swarm keeper', blurb: 'A beekeeper who moved the hive into their hat, and then the hat won. Light punches, but the swarm can sting from anywhere.',
    sigName: "QUEEN'S ORDERS", sigText: 'The queen arrives in person. She is the size of a bus, and she is making two passes.', specials: ['Go Get Them', 'Smoke Out', 'Bee Lift'],
    c: { straw: '#e2b04c', coat: '#f6f1e2', glove: '#9c6b3e', boot: '#5f7a4a', metal: '#b9c2d2', eye: '#ffd95a' }, col: '#ffd95a',
    rig: { torso: 31, neck: 15, uarm: 18, larm: 18, thigh: 21, shin: 21, foot: 7, shw: 9, hipw: 5 }, scale: 1.02,
    stats: { weight: 90, run: 6.4, air: 5.4, jump: 14, djump: 13, jumps: 2, grav: .54, fall: 10 }, stance: { lean: .1, af: .6, ae: .9, bf: .5, be: 1.3 }, runLean: .36, look: skepLook, chains: [], reset(f) { f.swarmOut = false; },
    moves: {
      ...normals(['cross', 'jab', 'finish', 'haymaker', 'upper', 'sweep', 'spin', 'overhead', 'upkick', 'stomp'], { pw: .84, sp: .95, reach: 12, col: '#ffe89a' }),
      n: { dur: 32, keys: K([0, {}], [8, { lean: -.15, af: .4, ae: .8, bf: 2.6, be: .4 }], [13, { lean: .3, af: .4, ae: .8, bf: 1.6, be: 0 }], [32, {}]),
        tick(f, t) {
          if (t !== 12) return; if (f.swarmOut) { Snd.play('ink'); shot(f, { x: f.x + f.dir * 38, y: f.y - 72, vx: f.dir * 9, vy: -4, g: .38, r: 15, life: 90, floor: 1, deal: { d: 4, a: 40, b: 2.6, g: .012 }, on(q) { q.sticky = 130; q.bubble = { s: 'Stuck!', t: 40 }; }, draw(g, e, x, y) { ball(g, x, y, 13, '#f0a628', 11); dot(g, x - 4, y - 4, 4, '#ffe9a6', 2.6); }, end(e) { FX.burst(9, e.x, e.y, { c: ['#f0a628', '#ffe08a'], s0: 1, s1: 5, g: .3, size: 6, life: 28 }); } }); return; }
          f.swarmOut = true; Snd.tone('sawtooth', 190, 230, .5, .16); M.spawn({ owner: f, x: f.x + f.dir * 30, y: f.y - 80, vx: f.dir * 8, vy: -2, life: 170, noHit: true, front: 1, last: new Map(),
            step(e) { const q = nearest(f, e.x, e.y); if (q && e.t < 150) { const dx = q.x - e.x, dy = q.y - 58 - e.y, d = Math.hypot(dx, dy) || 1; e.vx = clamp(e.vx + dx / d * .8, -9, 9) * .95; e.vy = clamp(e.vy + dy / d * .8, -9, 9) * .95; } else { e.vx += clamp((f.x - e.x) * .01, -1, 1); e.vy += clamp((f.y - 80 - e.y) * .01, -1, 1); } if (e.t % 24 === 0) Snd.tone('sawtooth', 200, 214, .3, .07); for (const v of f.foes()) if (v.touch(e.x, e.y, 36) && e.t - (e.last.get(v) ?? -99) > 20) { e.last.set(v, e.t); v.takeHit(f, { d: 1.5, a: 72, b: 2.6, g: .006 }, sign(v.x - e.x), e.x, e.y); } },
            draw(g, e, x, y) { for (let i = 0; i < 16; i++) { const a = e.t * (.13 + i % 4 * .03) + i * 2.4, r = 12 + (i * 37) % 30; bee(g, x + Math.cos(a) * r * 1.2, y + Math.sin(a * 1.3) * r * .8, .9 + (i % 3) * .16, e.t + i * 5, e.vx < 0 ? -1 : 1); } }, end() { f.swarmOut = false; } });
        } },
      s: { dur: 40, trail: 'haF', col: '#e9e4d8', keys: K([0, {}], [9, { lean: -.2, af: .6, ae: 1.4, bf: .8, be: 1.5 }], [13, { ...REACH, bf: 1.3, be: .5 }], [28, { ...REACH, bf: 1.3, be: .5 }], [40, {}]), tick(f, t) { if (!f.gnd && t < 28) f.vy = Math.min(f.vy, 1.4); if (t !== 12 && t !== 18 && t !== 24) return; Snd.hiss(700, 300, .7, .3, .5); const n = (t - 12) / 6; M.spawn({ owner: f, x: f.x + f.dir * 66, y: f.y - 58, vx: f.dir * (7 - n * 1.4), vy: -.3, r: 31, life: 40, every: 30, hit: { d: 2.7, a: 38, b: 4.4, g: .032 }, step(e) { e.vx *= .93; e.r += .6; if (e.t % 2 === 0) FX.add({ x: e.x + rand(-20, 20), y: e.y + rand(-18, 18), vy: -.6, vx: e.vx * .3, type: 'smoke', c: '#e6dfd0', size: 17, life: 28, a: .42 }); } }); } },
      u: { dur: 52, air: 1, keys: K([0, {}], [6, TUCK], [12, { lean: .1, af: 2.9, ae: .1, bf: 2.8, be: .1, tf: .2, kf: .4, tb: -.1, kb: .5 }], [38, { lean: .1, af: 2.9, ae: .1, bf: 2.8, be: .1, tf: .2, kf: .4, tb: -.1, kb: .5 }], [52, {}]), hits: [{ s: 6, e: 14, x: 0, y: -90, r: 52, d: 6.5, a: 84, b: 6, g: .07 }], tick(f, t) { if (t === 6) Snd.tone('sawtooth', 160, 260, .8, .16); if (t >= 6 && t < 38) { f.vy = -11; f.vx = clamp(f.vx + f.inp.x * .9, -6.6, 6.6); f.gnd = false; if (t % 5 === 0) M.spawn({ owner: f, x: f.x + rand(-34, 34), y: f.y - rand(90, 140), vy: -8, vx: rand(-2, 2), life: 16, noHit: true, front: 1, draw(g, e, x, y) { bee(g, x, y, 1.1, e.t, 1); } }); } } },
      sig: { dur: 58, sig: 1, armor: [0, 58], keys: K([0, {}], [14, { lean: -.2, af: 2.8, ae: .2, bf: 2.6, be: .3 }], [20, { lean: .4, af: 1.5, ae: 0, bf: -.8, be: .4 }], [44, { lean: .35, af: 1.5, ae: 0, bf: -.8, be: .4 }], [58, {}]),
        tick(f, t) { if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t !== 18) return; Snd.play('boom'); const d0 = f.dir; M.spawn({ owner: f, x: -d0 * 1050, y: -120, r: 86, life: 236, every: 44, front: 1, face: d0, hit: { d: 8, a: 52, b: 7.4, g: .086 },
          step(e) { const pass = e.t < 112 ? 0 : 1, d = pass ? -d0 : d0; if (e.t === 112) { e.x = d0 * 1050; e.px = e.x; e.hm.clear(); } e.face = d; e.vx = d * 19; const q = nearest(f, e.x, e.y); if (q && (q.x - e.x) * d > 0) e.y += clamp(q.y - 62 - e.y, -7, 7); if (e.t % 9 === 0) Snd.tone('sawtooth', 92, 80, .24, .32); M.shake = Math.max(M.shake, 7); FX.add({ x: e.x - d * 80, y: e.y + rand(-50, 50), vx: -d * 5, c: f.c.eye, size: 9, life: 26 }); },
          draw(g, e, x, y) { const c = f.c, w = Math.sin(e.t * 1.5); g.translate(x, y); g.scale(e.face, 1); g.rotate(Math.sin(e.t * .2) * .05); glow(g, 0, 0, 200, c.eye, .5); g.fillStyle = 'rgba(232,250,255,.62)'; for (const [a, l] of [[-.5, 92], [.15, 76]]) { g.save(); g.translate(-8, -48); g.rotate(a + w * .22); g.beginPath(); g.ellipse(-10, -l * .6, 27, l * .7, 0, 0, TAU); ink(g, 4); g.fill(); g.restore(); }
            poly(g, [[-104, 4], [-150, 14], [-102, 24]], '#3a2a1c', 24, 5); g.beginPath(); g.ellipse(-46, 6, 68, 48, .08, 0, TAU); ink(g, 6); shade(g, -46, 6, 62, '#ffc52e'); g.save(); g.beginPath(); g.ellipse(-46, 6, 66, 46, .08, 0, TAU); g.clip(); for (const X of [-92, -60, -28]) line(g, [[X, -60], [X + 5, 70]], '#3a2a1c', 14); g.restore(); ball(g, 32, -4, 42, '#e8a92c', 39); for (let i = 0; i < 9; i++) line(g, [[4 + i * 7, -34 + (i % 3) * 4], [1 + i * 7, -44 + (i % 2) * 5]], '#fff1b8', 4);
            ball(g, 78, 2, 30, '#ffc52e', 28); dot(g, 88, -3, 12, INK, 15); dot(g, 92, -8, 4.4, '#ffffff', 5); line(g, [[74, -18], [96, -11]], INK, 5); line(g, [[80, -24], [90, -50], [104, -54]], INK, 5); poly(g, [[56, -22], [54, -48], [66, -36], [76, -54], [84, -36], [97, -44], [92, -20]], '#ffe27a', 24, 4); line(g, [[92, 17], [102, 14]], INK, 4); } }); } },
    },
    ai: { range: 84, any: true, sig: () => true },
  },
  {
    id: 'proof', name: 'PROOF', role: 'Slow riser', blurb: 'A baker who fell asleep in the dough and woke up as breakfast. Rises all match long, getting bigger and stronger, until a heavy hit knocks the air out.',
    sigName: 'FRESH BATCH', sigText: 'Swells up until they fill half the stage, then belly-flops the whole building.', specials: ['Sticky Dough', 'Rolling Loaf', 'Quick Rise'],
    c: { crust: '#cf8c4a', dough: '#f4dcab', apron: '#4d6fb3', mitt: '#db4f4a', shoe: '#6a4632' }, col: '#ffcf8a',
    rig: { torso: 33, neck: 16, uarm: 18, larm: 17, thigh: 16, shin: 16, foot: 8, shw: 16, hipw: 8 }, scale: 1.08,
    stats: { weight: 104, run: 5.9, air: 4.8, jump: 13.8, djump: 12.8, jumps: 2, grav: .57, fall: 11.4 }, stance: { lean: .04, af: .4, ae: 1.1, bf: .6, be: 1.1, tf: -.3, kf: .3, tb: .4, kb: .4 }, runLean: .26, look: proofLook, chains: [],
    tick(f) { if (!f.size) f.size = .86; if (!f.puffed) f.size = Math.min(1.34, f.size + .00026); }, reset(f) { f.size = .86; f.puffed = false; }, hurt(f, d) { if (d >= 9 && !f.puffed) { f.size = Math.max(.8, f.size - .085); FX.burst(10, f.x, f.y - 50, { type: 'smoke', c: '#fff6e2', s0: 1, s1: 5, size: 12, life: 26, a: .6 }); } },
    moves: {
      ...normals(['jab', 'cross', 'haymaker', 'haymaker', 'upper', 'slam', 'spin', 'overhead', 'upper', 'stomp'], { pw: 1, sp: 1.04, reach: 4, col: '#ffe2ae' }),
      n: { dur: 38, keys: K([0, {}], [11, { lean: -.25, af: -1.2, ae: .6 }], [16, { lean: .4, af: 1.8, ae: .1 }], [38, {}]), tick(f, t) { if (t !== 15) return; Snd.play('jump', .45); shot(f, { x: f.x + f.dir * 42, y: f.y - 72, vx: f.dir * 9.4, vy: -4.6, g: .36, r: 18, life: 100, floor: 1, deal: { d: 6, a: 46, b: 3.4, g: .03 }, on(q) { q.sticky = 110; q.bubble = { s: 'Stuck!', t: 40 }; }, draw(g, e, x, y) { const w = Math.sin(e.t * .5) * 2; ball(g, x, y, 17 + w, f.c.dough, 16 - w); dot(g, x - 5, y - 5, 4, '#fff8e6', 3); }, end(e) { Snd.play('land'); FX.burst(10, e.x, e.y, { c: [f.c.dough, '#ffffff'], s0: 1, s1: 5, g: .3, size: 7, life: 28 }); } }); } },
      s: { dur: 46, armor: [12, 24], keys: K([0, {}], [9, { ...TUCK }], [32, { ...TUCK }], [46, {}]), hits: [{ s: 11, e: 31, x: 10, y: -46, r: 48, d: 11, a: 44, b: 6.2, g: .09 }], tick(f, t) { if (t === 10) Snd.play('land'); if (t >= 10 && t < 32) { dash(f, 11.6); f.spin += .42; if (!f.gnd) f.vy = Math.min(f.vy, 2); if (t % 4 === 0) FX.dust(f.x - f.dir * 20, f.y, -f.dir, 3); } if (t >= 32) f.vx *= .84; } },
      u: { dur: 46, air: 1, keys: K([0, {}], [6, { ...TUCK, sx: 1.25 }], [11, { ...RISE, sx: .88 }], [30, { ...RISE }], [46, {}]), hits: [{ s: 6, e: 15, x: 0, y: -60, r: 58, d: 8, a: 80, b: 6, g: .08 }], tick(f, t) { if (t !== 6) return; f.vy = -19.6; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('jump', .6); FX.burst(16, f.x, f.y, { type: 'smoke', c: '#fff6e2', s0: 1, s1: 6, size: 14, life: 32, a: .6, ang: PI / 2, spread: 1 }); } },
      sig: { dur: 142, sig: 1, armor: [0, 142], keys: K([0, {}], [16, { lean: -.1, af: 1.2, ae: 1.6, bf: 1.1, be: 1.7, tf: .3, kf: .5 }], [60, { lean: -.1, af: 1.7, ae: .3, bf: -1.6, be: .3 }], [84, { lean: .1, af: 2.7, ae: .1, bf: 2.6, be: .1 }], [100, { lean: .8, af: 1.6, ae: 0, bf: 1.5, be: 0, tf: -.6, kf: .3, tb: -.7, kb: .4 }], [122, { lean: .8, af: 1.6, ae: 0, bf: 1.5, be: 0, tf: -.6, kf: .3, tb: -.7, kb: .4 }], [142, {}]),
        tick(f, t) { if (t === 14) { f.puffed = true; f.was = f.size || 1; Snd.tone('sine', 60, 240, 1, .6); } if (t >= 14 && t < 58) f.size += (3.1 - f.size) * .055; if (t >= 22 && t < 74 && t % 11 === 0) for (const q of f.foes()) if (Math.hypot(q.x - f.x, q.y - f.y) < 62 * f.size + 26) q.takeHit(f, { d: 2.2, a: 40, b: 5.6, g: .004, soft: 1 }, sign(q.x - f.x), q.x, q.y - 50); if (t < 74) { f.vx = f.inp.x * 2.6; if (!f.gnd) f.vy = Math.min(f.vy, 4); } if (t === 74) { f.vy = -15.5; f.gnd = false; Snd.play('jump', .4); f.flopped = false; } if (t > 78 && !f.flopped && (f.gnd || t === 118)) { f.flopped = true; Snd.play('ko'); Snd.play('boom'); M.shake = 34; M.flash = .55; FX.dust(f.x, f.y, 0, 26); FX.ring(f.x, f.y - 20, 420, f.def.col, 30, 20); FX.burst(40, f.x, f.y - 20, { type: 'smoke', c: '#fff6e2', s0: 4, s1: 16, size: 26, life: 44, a: .6, ang: -PI / 2, spread: 1.5 }); blastHit(f, f.x, f.y - 40, 330, { d: 18, a: 54, b: 8.6, g: .135 }); } if (f.flopped && t > 80) f.size += (.86 - f.size) * .1; }, end(f) { f.size = .86; f.puffed = f.flopped = false; } },
    },
    ai: { range: 88, any: true, sig: (f, t) => Math.hypot(t.x - f.x, t.y - f.y) < 300 },
  },
  {
    id: 'parcel', name: 'PARCEL', role: 'Trap setter', blurb: 'A mail carrier with a perfect record and an envelope for a face. Address a rival now, and the package lands on them a moment later.',
    sigName: 'SPECIAL DELIVERY', sigText: 'A dozen boxes rain down on everyone at once, followed by one very large crate marked FRAGILE.', specials: ['Express Mail', 'Return to Sender', 'Air Mail'],
    c: { coat: '#3f66b8', paper: '#fcf4e0', bag: '#a0683c', box: '#c99a62', pants: '#2c3a6b', sock: '#fcf4e0', boot: '#8a3a34', glove: '#f0e2c4', brass: '#f0c04a', seal: '#e2454f' }, col: '#8fb4ff',
    rig: { torso: 31, neck: 15, uarm: 18, larm: 18, thigh: 23, shin: 23, foot: 7, shw: 8, hipw: 5 }, scale: 1.02,
    stats: { weight: 96, run: 7.3, air: 5.5, jump: 14.4, djump: 13.4, jumps: 2, grav: .58, fall: 11 }, stance: { lean: .14, af: .5, ae: 1.3, bf: .7, be: 1.4 }, runLean: .5, look: parcelLook, chains: [],
    moves: {
      ...normals(['jab', 'cross', 'finish', 'round', 'hikick', 'sweep', 'spin', 'airkick', 'upkick', 'stomp'], { pw: 1.18, sp: .87, reach: 12, col: '#c0d6ff' }),
      n: { dur: 28, keys: K([0, {}], [7, { lean: -.1, af: -.8, ae: 1.2 }], [12, { ...REACH }], [28, {}]), tick(f, t) { if (t !== 11) return; const mine = M.ents.filter(e => e.mail && e.owner === f); if (mine.length > 2) { shot(f, { x: f.x + f.dir * 36, y: f.y - 66, vx: f.dir * 13, r: 14, life: 40, floor: 1, g: .04, deal: { d: 4, a: 32, b: 4, g: .032 }, draw(g, e, x, y) { frame(g, { x, y }, e.t * .5, () => { rr(g, -14, -9, 28, 18, 2); ink(g, 2.6); shade(g, 0, 0, 15, f.c.paper); line(g, [[-13, -8], [0, 2], [13, -8]], dark(f.c.paper, .3), 2); dot(g, 0, 2, 2.6, f.c.seal); }); } }); return; } Snd.play('guard'); const q = nearest(f); delivery(f, clamp(q ? q.x + q.vx * 10 : f.x + f.dir * 180, -M.hw + 20, M.hw - 20), 60, { mail: 1, r: 28, from: q ? q.y - 20 : -400 }); } },
      s: { dur: 36, trail: 'haF', keys: K([0, {}], [8, { lean: -.3, af: -1.6, ae: .4, bf: .8, be: .9 }], [13, { lean: .5, af: 1.7, ae: .1, bf: -.8, be: .8, tf: -.8, kf: .2, tb: .8, kb: .8, hx: 10 }], [20, { lean: .5, af: 2.2, ae: .2, bf: -.8, be: .8, tf: -.8, kf: .2, tb: .8, kb: .8, hx: 10 }], [36, {}]), hits: [{ s: 11, e: 17, x: 52, y: -60, r: 46, d: 12, a: 44, b: 6.2, g: .1 }], tick(f, t) { if (t >= 6 && t < 12) dash(f, 10); if (t === 10) Snd.play('whoosh', .8); if (t < 6 || t > 22) return; for (const e of M.ents) if (isShot(e, f) && Math.hypot(e.x - f.x - f.dir * 40, e.y - f.y + 60) < 100) { e.owner = f; e.vx = f.dir * Math.max(9, Math.abs(e.vx) * 1.3); e.vy = Math.min(0, -Math.abs(e.vy) * .5); e.hm.clear(); e.t = Math.min(e.t, 4); Snd.play('ready'); FX.ring(e.x, e.y, 70, f.c.seal, 18, 8); f.bubble = { s: 'Return to sender!', t: 50 }; } } },
      u: { dur: 46, air: 1, keys: K([0, {}], [6, TUCK], [12, { lean: .5, head: -.3, af: 1.4, ae: .4, bf: 1.2, be: .5, tf: .8, kf: 1.5, tb: .5, kb: 1.6 }], [34, { lean: .5, head: -.3, af: 1.4, ae: .4, bf: 1.2, be: .5, tf: .8, kf: 1.5, tb: .5, kb: 1.6 }], [46, {}]), hits: [{ s: 6, e: 16, x: 14, y: -40, r: 56, d: 8, a: 74, b: 6, g: .08 }], tick(f, t) { if (t === 6) { Snd.play('wind'); M.spawn({ owner: f, x: f.x, y: f.y, life: 34, noHit: true, step(e) { e.x = f.x; e.y = f.y; if (f.state !== 'attack') e.life = 0; }, draw(g, e, x, y) { const p = f.lerpPos(); g.translate(p.x, p.y + 6); g.scale(f.dir, 1); g.rotate(-.42); g.globalAlpha = Math.min(1, (e.life - e.t) / 7); poly(g, [[62, 0], [-46, -15], [-26, 2]], f.c.paper, 40); poly(g, [[62, 0], [-26, 2], [-40, 19]], dark(f.c.paper, .16), 34); line(g, [[62, 0], [-26, 2]], dark(f.c.paper, .35), 2); poly(g, [[-20, -7], [-8, -5], [-11, 0], [-23, -1]], f.c.seal, 6, 2); } }); } if (t >= 6 && t < 26) { f.vy = -14.4 + (t - 6) * .24; f.vx = clamp(f.vx + f.dir * .35 + f.inp.x * .7, -7, 7); f.gnd = false; } } },
      sig: { dur: 72, sig: 1, armor: [0, 72], keys: K([0, {}], [14, { lean: -.1, af: 2.6, ae: .7, bf: .3, be: 1.7 }], [22, { lean: -.15, head: -.2, af: 3, ae: .1, bf: .3, be: 1.7 }], [56, { lean: -.15, head: -.2, af: 3, ae: .1, bf: .3, be: 1.7 }], [72, {}]),
        tick(f, t) { if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t !== 18) return; for (const i of [0, .16]) Snd.tone('square', 740, 740, .13, .2, i); Snd.play('bell'); for (let i = 0; i < 13; i++) { const q = pick(f.foes()); delivery(f, clamp((q ? q.x : 0) + rand(-130, 130), -M.hw + 20, M.hw - 20), 26 + i * 9, { from: -400, hit: { d: 3.6, a: 78, b: 5, g: .018 } }); } let x = 0; M.spawn({ owner: f, x: 0, y: 0, life: 118, noHit: true, step(e) { const q = nearest(f); if (q && e.t < 116) x = clamp(q.x, -M.hw + 60, M.hw - 60); if (e.t === 117) delivery(f, x, 34, { r: 78, from: -6, hit: { d: 16, a: 62, b: 8.8, g: .135 } }); } }); } },
    },
    ai: { range: 80, any: true, sig: (f, t) => Math.abs(t.x) < M.hw },
  },
  {
    id: 'scoop', name: 'SCOOP', role: 'Ice skater', blurb: 'The brakes on the ice cream cart gave out two summers ago and nobody has caught up since. Leaves slippery ice everywhere they go.',
    sigName: 'BRAIN FREEZE', sigText: 'Frost races across every surface. Anyone touching the ground is frozen solid, then cracked wide open.', specials: ['Double Scoop', 'Cart Dash', 'Soft Serve'],
    c: { shirt: '#ffe3f0', stripe: '#ff7fae', hair: '#96f0cf', skin: '#c68660', shorts: '#4fb0c9', metal: '#c3cede', cream: '#ffc2dc' }, col: '#ffa6cc',
    rig: { torso: 30, neck: 13, uarm: 18, larm: 18, thigh: 21, shin: 21, foot: 10, shw: 8, hipw: 5, weapon: 48 }, scale: 1.02,
    stats: { weight: 89, run: 7.9, air: 5.6, jump: 14.2, djump: 13.2, jumps: 2, grav: .56, fall: 10.8 }, stance: { lean: .12, af: .6, ae: 1.1, w: .9, bf: .4, be: 1.2, tf: -.4, kf: .4, tb: .4, kb: .6 }, runLean: .42, look: scoopLook,
    chains: [{ j: 'neck', ox: -6, oy: 3, n: 6, len: 8, w0: 4, w1: 3, col: 'stripe', wave: .3, grav: .12, sway: .22 }],
    moves: {
      ...normals(['cross', 'thrust', 'slash', 'slash', 'skycut', 'lowcut', 'spin', 'aircut', 'upcut', 'plunge'], { pw: .92, sp: .94, reach: -5, col: '#ffd0e4' }),
      n: { dur: 34, keys: K([0, {}], [9, { lean: -.25, af: 2.8, ae: .7, w: .5 }], [14, { lean: .4, af: 1.5, ae: .1, w: 0, bf: -.7, be: .8 }], [34, {}]), tick(f, t) { if (t === 30) f.emptyScoop = false; if (t !== 13 && t !== 18) return; f.emptyScoop = true; Snd.play('jump', .7); const b = t === 18, col = b ? '#9ff0d0' : f.c.cream; shot(f, { x: f.x + f.dir * 60, y: f.y - 78, vx: f.dir * (b ? 6.6 : 10), vy: b ? -6.4 : -4.4, g: .4, r: 16, life: 100, floor: 1, deal: { d: 4.4, a: 46, b: 4.2, g: .036 }, land(e, p) { icePatch(f, e.x, p.y); }, draw(g, e, x, y) { ball(g, x, y, 15, col); for (const [a, k] of [[1, '#ff5c8a'], [3, '#5cd8ff'], [5, '#ffd24a']]) dot(g, x + Math.cos(a + e.t * .2) * 8, y + Math.sin(a + e.t * .2) * 8, 2, k); }, end(e) { Snd.play('ink'); FX.burst(9, e.x, e.y, { c: [col, '#ffffff'], s0: 1, s1: 5, g: .3, size: 7, life: 26 }); } }); }, end(f) { f.emptyScoop = false; } },
      s: { dur: 44, trail: 'tip', keys: K([0, {}], [8, TUCK], [13, { lean: .35, af: 1.2, ae: .6, w: 1.4, bf: 1.2, be: .5, tf: .9, kf: 1.5, tb: .6, kb: 1.4 }], [32, { lean: .35, af: 1.2, ae: .6, w: 1.4, bf: 1.2, be: .5, tf: .9, kf: 1.5, tb: .6, kb: 1.4 }], [44, {}]), hits: [{ s: 10, e: 31, x: 40, y: -36, r: 44, d: 10, a: 48, b: 6, g: .086 }],
        tick(f, t) { if (t === 9) { Snd.tone('triangle', 988, 988, .14, .2); Snd.tone('triangle', 1319, 1319, .2, .2, .12); M.spawn({ owner: f, x: f.x, y: f.y, life: 27, noHit: true, front: 1, step(e) { e.x = f.x; e.y = f.y; if (f.state !== 'attack') e.life = 0; }, draw(g, e) { const p = f.lerpPos(), c = f.c; g.translate(p.x, p.y); g.scale(f.dir, 1); g.globalAlpha = Math.min(1, e.t / 4, (e.life - e.t) / 5); rr(g, -34, -42, 74, 32, 6); ink(g, 4); shade(g, 0, -26, 40, '#ffffff'); for (let x = -26; x < 38; x += 14) line(g, [[x, -39], [x, -14]], c.stripe, 6); for (const X of [-20, 26]) { ball(g, X, -7, 9.5, c.hair); dot(g, X, -7, 3, INK); line(g, [[X, -7], [X + Math.cos(e.t) * 7, -7 + Math.sin(e.t) * 7]], INK, 2); } line(g, [[34, -40], [34, -104]], INK, 6); line(g, [[34, -40], [34, -104]], c.metal, 3); g.beginPath(); g.moveTo(-8, -98); g.quadraticCurveTo(34, -136, 76, -98); g.closePath(); ink(g, 4); shade(g, 34, -110, 34, c.stripe); poly(g, [[20, -99], [48, -99], [34, -124]], '#ffffff', 14, 0); } }); } if (t >= 9 && t < 32) { dash(f, 12.6); if (!f.gnd) f.vy = Math.min(f.vy, 1); else if (t % 7 === 2) icePatch(f, f.x - f.dir * 24, f.plat ? f.plat.y : f.y, 46); } if (t >= 32) f.vx *= .86; } },
      u: { dur: 44, air: 1, keys: K([0, {}], [6, TUCK], [11, { ...RISE, w: 0 }], [28, { ...RISE, w: 0 }], [44, {}]), hits: [{ s: 6, e: 15, x: 0, y: -60, r: 54, d: 8, a: 82, b: 6, g: .08 }], tick(f, t) { if (t !== 6) return; const x = f.x, y = f.y + 10; f.vy = -19.6; f.vx = clamp(f.vx + f.inp.x * 4, -6, 6); f.gnd = false; Snd.play('jump', .8); M.spawn({ owner: f, x, y, life: 34, noHit: true, draw(g, e) { const h = 150 * Math.min(1, e.t / 7), k = clamp((e.life - e.t) / 10, 0, 1); g.globalAlpha = k; const n = 7; for (let i = 0; i < n; i++) { const Y = y - h * i / n, w = 34 * (1 - i / n * .75); g.beginPath(); g.ellipse(x + (i % 2 ? 4 : -4), Y - 9, w, 14, -.16, 0, TAU); ink(g, 3.4); shade(g, x, Y - 9, w, i % 2 ? '#ffffff' : f.c.cream); } } }); } },
      sig: { dur: 134, sig: 1, armor: [0, 134], trail: 'tip', keys: K([0, {}], [14, { lean: -.3, af: 3, ae: .3, w: .2, bf: 2.6, be: .4 }], [22, { lean: .8, af: .6, ae: .1, w: 0, bf: .7, be: .2, tf: .7, kf: 1.5, tb: -.3, kb: 1 }], [96, { lean: .3, af: .9, ae: .6, w: .5, bf: .4, be: 1.4 }], [106, { lean: -.2, af: 2.9, ae: .3, w: .4 }], [114, { lean: .5, af: 1.2, ae: 0, w: 0, tf: -.7, kf: .2, tb: .7, kb: .7 }], [134, {}]),
        tick(f, t) { if (!f.gnd && t < 100) f.vy = t < 22 ? Math.min(f.vy, .3) : f.vy; if (t === 22) { Snd.play('break'); Snd.play('boom'); M.shake = 16; const x0 = f.x; M.spawn({ owner: f, x: x0, y: 0, life: 108, noHit: true, step(e) { const R = e.t * 27; if (e.t < 46) { for (const q of f.foes()) if (q.gnd && Math.abs(q.x - x0) < R && !q.inv && !q.def.boss && !['iced', 'held', 'ledge', 'cine'].includes(q.state) && !(q.move && q.move.sig)) { q.endMove(); q.set('iced'); q.vx = 0; Snd.play('guard'); FX.burst(14, q.x, q.y - 50, { type: 'shard', c: ['#dffaff', '#9fe6ff'], s0: 1, s1: 6, size: 7, life: 28 }); } } if (e.t % 2 === 0) FX.add({ x: rand(-M.hw, M.hw), y: rand(-140, 0), vy: .5, c: '#e6fbff', size: 5, life: 34 }); }, draw(g, e) { const R = e.t * 27, k = Math.min(1, (e.life - e.t) / 16); g.globalAlpha = k; for (const p of M.plats) { const a = Math.max(p.x - p.w / 2, x0 - R), b = Math.min(p.x + p.w / 2, x0 + R); if (b <= a) continue; rr(g, a, p.y - 5, b - a, 12, 5); g.fillStyle = 'rgba(190,242,255,.9)'; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke(); for (let X = Math.ceil(a / 34) * 34; X < b; X += 34) { const h = 13 + (X * 7 % 5 + 5) % 5 * 5; poly(g, [[X - 7, p.y - 3], [X, p.y - h], [X + 7, p.y - 3]], '#cdf5ff', 12, 2); } } } }); }
          if (t === 112) { Snd.play('break'); Snd.play('ko'); M.shake = 26; M.flash = .5; for (const q of f.foes()) if (q.state === 'iced') { FX.burst(26, q.x, q.y - 50, { type: 'shard', c: ['#dffaff', '#9fe6ff', '#ffffff'], s0: 3, s1: 13, size: 11, g: .2, life: 42 }); q.takeHit(f, { d: 16, a: 58, b: 8.2, g: .125 }, sign(q.x - f.x) || f.dir, q.x, q.y - 50); } } } },
    },
    ai: { range: 100, any: true, sig: (f, t) => t.gnd && Math.abs(t.x - f.x) < 700 },
  },
);

function splashSuds(x, y, n) { for (let i = 0; i < n; i++) FX.add({ x: x + rand(-14, 14), y: y + rand(-14, 14), vx: rand(-4, 4), vy: rand(-5, 1), type: 'ring', c: pick(['#dff6ff', '#ffffff', '#a8e6f5']), size: rand(5, 14), w: 2, life: rand(20, 40), g: -.04 }); }
function noteFx(f, x, y) { const k = Math.random() < .5, a = rand(-.3, .3); M.spawn({ owner: f, x, y, vy: -1.6, vx: rand(-.6, .6), life: 34, noHit: true, front: 1, draw(g, e, X, Y) { g.globalAlpha = Math.min(1, (e.life - e.t) / 12); frame(g, { x: X, y: Y }, a, () => { ball(g, 0, 0, 6, f.c.brass, 4.6, -.3); line(g, [[5, -1], [5, -21]], INK, 4.4); line(g, [[5, -1], [5, -21]], f.c.brass, 2.2); if (k) { ball(g, 17, 3, 6, f.c.brass, 4.6, -.3); line(g, [[22, 2], [22, -18]], INK, 4.4); line(g, [[22, 2], [22, -18]], f.c.brass, 2.2); line(g, [[5, -20], [22, -17]], INK, 6.4); line(g, [[5, -20], [22, -17]], f.c.brass, 3.6); } else line(g, [[5, -21], [13, -14]], f.c.brass, 3.4); }); } }); }
