'use strict';
// ── The secret fighter and the boss ─────────────────────────────────────────

const gloamLook = {      // an umbrella and a raincoat with nobody inside
  back() {},
  body(g, s, f) {
    const c = f.c, thin = f.gone ? .16 : 1; g.save(); g.globalAlpha *= thin;
    const boot = (q, near) => { const t = near ? x => x : far, a = s['shin' + q], ft = s['ft' + q]; frame(g, ft, -a, () => { rr(g, -6, -15, 12, 17, 4); ink(g); shade(g, 0, -7, 11, t(c.boot)); line(g, [[-6, -13], [6, -13]], t(light(c.boot, .35)), 3); }); shoe(g, ft, a, 6, 11, t(c.boot)); };
    limb(g, [s.shB, s.elB, s.haB], [7, 8, 9.5], [far(c.coat), far(c.coat)]); ball(g, s.haB.x, s.haB.y, 5.4, far(c.glove));
    boot('B', 0); boot('F', 1);
    frame(g, s.hip, s.lean, () => {
      const w = Math.sin(f.t * .08) * 2.5 - clamp(f.vx * f.dir * .7, -5, 6);
      g.beginPath(); g.moveTo(-10, -36); g.quadraticCurveTo(-15, -12, -21 + w, 21); g.quadraticCurveTo(-10, 15, -2 + w * .5, 22); g.quadraticCurveTo(8, 15, 19 + w * .5, 20); g.quadraticCurveTo(14, -14, 11, -36); g.closePath(); ink(g); shade(g, 0, -8, 28, c.coat);
      line(g, [[4, -33], [5, 16]], dark(c.coat, .4), 2); for (const y of [-24, -11, 2]) { ball(g, 8.5, y, 2.6, c.trim); }
      g.beginPath(); g.ellipse(0, -35, 11, 5, 0, 0, TAU); g.fillStyle = '#0c0716'; ink(g, 3); g.fill();                         // an empty collar
      poly(g, [[-13, -33], [-9, -44], [-3, -35]], c.coat, 9, 2.6); poly(g, [[13, -33], [10, -44], [4, -35]], c.coat, 9, 2.6);
    });
    g.restore();
    frame(g, s.head, s.headAng, () => {
      for (const [x, r] of [[4, 2.6], [12, 2.2]]) { if (blink(f)) line(g, [[x - 2, 4], [x + 2, 4]], c.eye, 1.8); else { dot(g, x, 4, r, c.eye, r * 1.6); glow(g, x, 4, 13, c.eye, .9); } }
      if (f.hatOff) return; g.globalAlpha *= thin < 1 ? .3 : 1; line(g, [[1, -12], [1, 14]], INK, 5); line(g, [[1, -12], [1, 14]], c.trim, 2.4); this.canopy(g, 0, -8, 1, f);
    });
    if (!f.gone) { limb(g, [s.shF, s.elF, s.haF], [7.4, 8.6, 10], [c.coat, c.coat]); ball(g, s.haF.x, s.haF.y, 6, c.glove); }
  },
  canopy(g, x, y, k, f, spin = 0) {
    const c = f.c, R = 31 * k; g.save(); g.translate(x, y); g.rotate(spin);
    line(g, [[0, -R * .72], [0, -R * 1.02]], INK, 5.5 * k); line(g, [[0, -R * .72], [0, -R * 1.02]], c.trim, 2.6 * k);
    const dome = (a, b, col) => { g.beginPath(); g.moveTo(0, -R * .8); g.quadraticCurveTo(a * .9, -R * .66, a, 0); g.quadraticCurveTo((a + b) / 2, -R * .2, b, 0); g.quadraticCurveTo(b * .9, -R * .66, 0, -R * .8); g.closePath(); ink(g, 3.2); shade(g, (a + b) / 2, -R * .45, R * .7, col); };
    dome(-R, -R * .42, c.panel); dome(R * .42, R, c.panel); dome(-R * .42, R * .42, c.trim); g.restore();
  },
};

const landlordLook = {   // a brick building in a very expensive suit
  back() {},
  body(g, s, f) {
    const c = f.c, mad = f.pct > 90;
    const fist = (h, a, col) => frame(g, h, -a, () => { rr(g, -13, -4, 26, 24, 6); ink(g); shade(g, 0, 8, 18, col); line(g, [[-13, 6], [13, 6]], dark(col, .35), 1.8); line(g, [[0, 6], [0, 19]], dark(col, .35), 1.8); line(g, [[-6, -4], [-6, 6]], dark(col, .35), 1.8); });
    limb(g, [s.shB, s.elB, s.haB], [10, 10, 10], [far(c.suit), far(c.suit)]); fist(s.haB, s.faB, far(c.brick));
    legs(g, s, 0, [c.suit, c.suit], [10, 9, 8], c.shoe, 14); legs(g, s, 1, [c.suit, c.suit], [10, 9, 8], c.shoe, 14);
    frame(g, s.hip, s.lean, () => {
      const path = () => { g.beginPath(); g.moveTo(-15, 8); g.quadraticCurveTo(-22, -18, -25, -42); g.quadraticCurveTo(0, -50, 25, -42); g.quadraticCurveTo(23, -18, 17, 8); g.closePath(); };
      path(); ink(g); shade(g, 0, -18, 32, c.suit); g.save(); path(); g.clip(); for (let x = -24; x < 26; x += 7) line(g, [[x, -50], [x * .8, 10]], 'rgba(230,220,255,.14)', 1.5); g.restore();
      poly(g, [[2, -46], [17, -44], [8, -18]], c.shirt, 14, 2.6); poly(g, [[7, -43], [12, -43], [12, -20], [8, -15], [5, -20]], c.gold, 10, 2.4);
      line(g, [[-15, 2], [16, 2]], INK, 8); line(g, [[-15, 2], [16, 2]], c.gold, 4.4);
      const w = Math.sin(f.t * .09) * .2; frame(g, { x: -9, y: 5 }, w, () => { g.beginPath(); g.arc(0, 6, 6, 0, TAU); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = c.gold; g.lineWidth = 2.4; g.stroke(); for (const a of [-.5, 0, .5]) frame(g, { x: 0, y: 11 }, a, () => { line(g, [[0, 0], [0, 12]], INK, 4.6); line(g, [[0, 0], [0, 12]], c.gold, 2.2); line(g, [[0, 11], [4, 11]], c.gold, 2.2); }); });
    });
    frame(g, s.head, s.headAng, () => {
      rr(g, -21, -27, 42, 41, 3); ink(g); shade(g, 0, -7, 30, c.brick); g.save(); rr(g, -21, -27, 42, 41, 3); g.clip();
      for (let y = -21; y < 14; y += 7) { line(g, [[-22, y], [22, y]], dark(c.brick, .3), 1.3); for (let x = -22 + ((y + 21) / 7 % 2) * 6; x < 22; x += 12) line(g, [[x, y], [x, y + 7]], dark(c.brick, .3), 1.3); } g.restore();
      poly(g, [[-25, -26], [25, -26], [22, -33], [-22, -33]], c.shirt, 22, 3); for (const x of [-14, 10]) { rr(g, x - 4, -43, 9, 11, 2); ink(g, 2.6); shade(g, x, -38, 8, c.suit); }
      const lit = mad ? '#ff5a3c' : c.window; for (const x of [2, 13]) { rr(g, x - 4, -17, 8, blink(f) ? 3 : 11, 1.5); ink(g, 2.6); g.fillStyle = lit; g.fill(); glow(g, x, -12, 20, lit, .8); } line(g, [[-4, mad ? -24 : -21], [6, -20]], INK, 3); line(g, [[18, mad ? -24 : -21], [9, -20]], INK, 3);
      for (let i = 0; i < 4; i++) { poly(g, [[-3 + i * 6, -2], [3 + i * 6, -2], [4 + i * 6.4, 5], [-4 + i * 6.4, 5]], i % 2 ? c.shirt : c.awning, 6, 2); }    // the moustache is an awning
      rr(g, 3, 5, 9, 9, 1.5); ink(g, 2.4); g.fillStyle = '#2a1420'; g.fill();
    });
    limb(g, [s.shF, s.elF, s.haF], [11, 11, 11], [c.suit, c.suit]); fist(s.haF, s.faF, c.brick);
  },
};

function shadowHand(f, x, big) {
  let y = 0; for (const p of M.plats) if (Math.abs(x - p.x) < p.w / 2 && p.y < 5) y = Math.min(y, 0); const h = big ? 250 : 190;
  M.spawn({ owner: f, x, y, life: 46, noHit: true, front: 1, seen: new Set(),
    step(e) { if (e.t === 18) { Snd.play('root'); M.shake = Math.max(M.shake, 9); FX.burst(12, x, y, { type: 'ink', c: '#1a0f2c', s0: 2, s1: 9, ang: -PI / 2, spread: 1, g: .3, size: 6 }); } if (e.t >= 18 && e.t < 27) for (const q of f.foes()) if (!e.seen.has(q) && Math.abs(q.x - x) < 52 && q.y > y - h) { e.seen.add(q); q.takeHit(f, big ? { d: 9, a: 78, b: 8.5, g: .13 } : { d: 3.6, a: 84, b: 5.2, g: .02 }, sign(q.x - x), q.x, q.y - 55); } },
    draw(g, e) {
      const k = Math.min(1, e.t / 16); g.fillStyle = 'rgba(14,7,28,.85)'; g.beginPath(); g.ellipse(x, y + 3, 56 * k, 9 * k, 0, 0, TAU); g.fill(); if (e.t < 18) { for (const o of [-9, 9]) { dot(g, x + o, y, 3, f.c.eye, 2); glow(g, x + o, y, 14, f.c.eye, k); } return; }
      const up = easeOut(Math.min(1, (e.t - 18) / 6)) * clamp((e.life - e.t) / 10, 0, 1), H = h * up, w = Math.sin(e.t * .4) * 5; g.lineCap = 'round';
      for (const [lw, col] of [[34, INK], [27, '#4b2f7c'], [9, '#9a72dc']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 2, y - H * .5, x, y - H * .74); g.stroke(); }
      for (const [lw, col] of [[17, INK], [11, '#4b2f7c']]) for (let i = 0; i < 4; i++) { const a = -1.2 + i * .8, grip = e.t > 26 ? .55 : 1; line(g, [[x, y - H * .74], [x + Math.sin(a) * 32 * up, y - H * .74 - Math.cos(a) * 26 * up], [x + Math.sin(a) * 38 * grip * up, y - H * .74 - 48 * up]], col, lw); }
      dot(g, x, y - H * .74, 17 * up, '#4b2f7c');
    } });
}

HEROES.push(
  {
    id: 'gloam', name: 'GLOAM', role: 'Restless raincoat', blurb: 'A lost umbrella and a forgotten raincoat, left on the same rooftop until they decided to be somebody. Nobody is inside. Do not check.',
    sigName: 'NOBODY HOME', sigText: 'The coat goes empty and the shadows wake up. Huge hands burst out of the floor beneath every rival.',
    specials: ['Private Raincloud', 'Slip Through', 'Brolly Lift'], secret: true,
    c: { coat: '#6a4a86', trim: '#f0dfb6', panel: '#e0583f', boot: '#2f7a6a', glove: '#f0dfb6', eye: '#c9fff0' }, col: '#c9a6ff',
    rig: { torso: 34, neck: 16, uarm: 19, larm: 19, thigh: 21, shin: 21, foot: 7, shw: 9, hipw: 6 }, scale: 1.03,
    stats: { weight: 86, run: 6.8, air: 6, jump: 14, djump: 13, jumps: 2, grav: .47, fall: 8.2 },
    stance: { lean: .06, af: .3, ae: .5, bf: .5, be: .5, tf: -.2, kf: .2, tb: .35, kb: .3 }, runLean: .3, look: gloamLook,
    chains: [{ j: 'neck', ox: -7, oy: 3, n: 8, len: 8, w0: 4, w1: 3, col: 'panel', wave: .28, grav: .1, sway: .25 }],
    moves: {
      ...normals(['jab', 'cross', 'finish', 'haymaker', 'upper', 'sweep', 'spin', 'overhead', 'upkick', 'stomp'], { pw: .88, sp: 1.03, reach: 5, col: '#dcc2ff' }),
      n: { dur: 34, keys: K([0, {}], [9, { lean: -.2, af: 2.8, ae: .4 }], [14, { ...REACH }], [34, {}]),
        tick(f, t) { if (t !== 12 || f.hatOff) return; f.hatOff = true; Snd.play('whoosh', .7);
          M.spawn({ owner: f, x: f.x + f.dir * 30, y: f.y - 118, vx: f.dir * 13, vy: -3, life: 122, noHit: true, hs2: new Map(),
            step(e) { e.vx *= .925; e.vy *= .9; if (e.t < 16) return; if (e.t % 2 === 0) for (let i = 0; i < 2; i++) FX.add({ x: e.x + rand(-34, 34), y: e.y + 6, vy: 11, type: 'spark', c: '#9fd4ff', size: 2.2, life: 15, drag: 1 }); if (e.t % 24 === 0) Snd.play('tick');
              for (const q of f.foes()) if (Math.abs(q.x - e.x) < 50 && q.y > e.y && q.y < e.y + 240 && e.t - (e.hs2.get(q) ?? -99) > 16) { e.hs2.set(q, e.t); q.takeHit(f, { d: 1.5, a: 70, b: 3.2, g: .01 }, sign(q.x - e.x), q.x, q.y - 80); } },
            draw(g, e, x, y) { if (e.t > 14) { const q = g.createLinearGradient(0, y, 0, y + 230); q.addColorStop(0, 'rgba(120,180,240,.3)'); q.addColorStop(1, 'rgba(120,180,240,0)'); g.fillStyle = q; g.fillRect(x - 38, y, 76, 230); } gloamLook.canopy(g, x, y, 1.35, f, e.t < 16 ? e.t * .5 : Math.sin(e.t * .1) * .12); },
            end() { f.hatOff = false; } }); } },
      s: { dur: 38, trail: 'haF', keys: K([0, {}], [7, { ...TUCK }], [11, { lean: .9, head: -.3, af: 1.8, ae: .1, bf: 1.6, be: .2, tf: -.6, kf: .4, tb: .7, kb: .5 }], [22, { lean: .7, af: 1.7, ae: .1, bf: 1.5, be: .2, tf: -.6, kf: .4, tb: .7, kb: .5 }], [38, {}]),
        hits: [{ s: 9, e: 20, x: 10, y: -50, r: 44, d: 9, a: 58, b: 6, g: .08 }],
        tick(f, t) { if (t === 8) { Snd.play('warp', .8); f.inv = Math.max(f.inv, 14); } if (t >= 8 && t < 21) { dash(f, 15.5); f.vy = 0; f.ghost = 2; FX.add({ x: f.x, y: f.y - 50, type: 'smoke', c: '#5a3b7a', size: 17, life: 24, a: .4 }); } if (t === 21) f.vx *= .3; } },
      u: { dur: 50, air: 1, keys: K([0, {}], [6, TUCK], [11, { lean: 0, af: 3, ae: .1, bf: 2.8, be: .2, tf: .2, kf: .3, tb: -.1, kb: .4 }], [36, { lean: 0, af: 3, ae: .1, bf: 2.8, be: .2, tf: .2, kf: .3, tb: -.1, kb: .4 }], [50, {}]),
        hits: [{ s: 6, e: 14, x: 0, y: -110, r: 50, d: 7, a: 84, b: 6, g: .075 }],
        tick(f, t) { if (t === 6) { Snd.play('wind'); FX.ring(f.x, f.y - 110, 80, f.c.eye); } if (t >= 6 && t < 32) { f.vy = -11.6; f.vx = clamp(f.vx + f.inp.x * .8, -6.4, 6.4); f.gnd = false; } } },
      sig: { dur: 176, sig: 1, armor: [0, 176], keys: K([0, {}], [14, { lean: .1, af: 1.4, ae: .3, bf: -1.4, be: .3 }], [22, { lean: .5, af: .2, ae: .1, bf: .1, be: .1, tf: .8, kf: 1.8, tb: .3, kb: 1.6 }], [156, { lean: .5, af: .2, ae: .1, bf: .1, be: .1, tf: .8, kf: 1.8, tb: .3, kb: 1.6 }], [176, {}]),
        tick(f, t) { if (!f.gnd) f.vy = Math.min(f.vy, .3); if (t === 16) { f.gone = true; M.dark = { n: 160, max: 160, k: .62 }; Snd.play('warp', .4); FX.burst(20, f.x, f.y - 50, { type: 'smoke', c: '#3a2458', s0: 1, s1: 6, size: 20, life: 40, a: .5 }); } if (t > 16 && t < 150) f.inv = Math.max(f.inv, 2);
          if (t >= 26 && t <= 122 && (t - 26) % 16 === 0) { const L = f.foes(); if (L.length) { const q = pick(L); shadowHand(f, clamp(q.x + q.vx * 8, -M.hw + 10, M.hw - 10)); } } if (t === 138) for (const q of f.foes()) shadowHand(f, clamp(q.x, -M.hw + 10, M.hw - 10), true); if (t === 158) f.gone = false; }, end(f) { f.gone = false; } },
    },
    ai: { range: 84, any: true, sig: (f, t) => Math.abs(t.x) < M.hw && t.y > -230 },
  },
  {
    id: 'landlord', name: 'THE LANDLORD', role: 'Owner of everything', blurb: 'Bought every rooftop in the city. Plans to flatten them all by Friday.',
    sigName: 'RENT IS DUE', sigText: 'Stomps the building until it pays up.', specials: ['Eviction Notice', 'Final Notice', 'Private Elevator'], boss: true, tough: 8.5,
    c: { suit: '#3b3350', brick: '#b5523f', shirt: '#efe6d4', gold: '#e6b23c', awning: '#2f8f72', shoe: '#1f1a2c', window: '#ffd97a' }, col: '#ffcf5a',
    rig: { torso: 42, neck: 14, uarm: 23, larm: 22, thigh: 18, shin: 18, foot: 9, shw: 17, hipw: 9 }, scale: 1.62,
    stats: { weight: 205, run: 4.5, air: 3.8, jump: 14, djump: 13.4, jumps: 2, grav: .62, fall: 12.5 },
    stance: { lean: .04, af: .3, ae: .7, bf: .5, be: .7, tf: -.25, kf: .2, tb: .35, kb: .3 }, runLean: .22, look: landlordLook, chains: [],
    moves: {
      ...normals(['jab', 'cross', 'haymaker', 'haymaker', 'upper', 'slam', 'spin', 'overhead', 'upper', 'stomp'], { pw: 1.12, sp: 1.28, reach: 8, col: '#ffdc8a' }),
      n: { dur: 48, keys: K([0, {}], [14, { lean: -.2, af: 2.6, ae: .6 }], [20, { ...REACH }], [48, {}]),
        tick(f, t) { if (t !== 19 && t !== 25 && t !== 31) return; Snd.play('whoosh', 1.2); M.spawn({ owner: f, x: f.x + f.dir * 70, y: f.y - 120, vx: f.dir * 8.5, vy: (t - 25) * .32, r: 19, life: 70, once: true, ground: 'die', hit: { d: 5, a: 42, b: 5, g: .045 }, step(e) { e.vy += Math.sin(e.t * .25) * .3; }, draw(g, e, x, y) { frame(g, { x, y }, Math.sin(e.t * .25) * .5, () => { poly(g, [[-15, -18], [15, -18], [15, 18], [-15, 18]], '#f6efdc', 20, 3); for (const Y of [-10, -4, 2]) line(g, [[-9, Y], [9, Y]], '#9a90a8', 2); g.beginPath(); g.arc(5, 10, 6, 0, TAU); g.strokeStyle = '#d8344a'; g.lineWidth = 2.6; g.stroke(); }); }, end(e) { FX.burst(7, e.x, e.y, { type: 'shard', c: '#f6efdc', s0: 1, s1: 5, size: 6, life: 26 }); } }); } },
      s: { dur: 58, armor: [10, 40], trail: 'shF', keys: K([0, {}], [14, { lean: -.25, tf: .5, kf: .9, af: .2, ae: 1.8, hx: -8 }], [19, { lean: .7, head: -.4, af: .5, ae: 2, bf: -.8, be: .8, tf: -.6, kf: .5, tb: .8, kb: .9 }], [40, { lean: .7, head: -.4, af: .5, ae: 2, bf: -.8, be: .8, tf: .7, kf: .9, tb: -.7, kb: .5 }], [58, {}]),
        hits: [{ s: 18, e: 40, x: 32, y: -54, r: 42, d: 12, a: 44, b: 7, g: .09 }], tick(f, t) { if (t === 16) Snd.play('boom'); if (t >= 17 && t <= 40) { dash(f, 9.6); if (t % 5 === 0) { FX.dust(f.x, f.y, -f.dir, 4); M.shake = Math.max(M.shake, 5); } } if (t > 40) f.vx *= .84; } },
      u: { dur: 46, air: 1, keys: K([0, {}], [7, TUCK], [12, { ...RISE }], [30, { ...RISE }], [46, {}]), hits: [{ s: 8, e: 18, x: 0, y: -80, r: 50, d: 10, a: 82, b: 7, g: .08 }],
        tick(f, t) { if (t !== 7) return; f.vy = -21; f.vx = clamp(f.vx + f.inp.x * 5, -7, 7); f.gnd = false; Snd.play('bell'); M.spawn({ owner: f, x: f.x, y: f.y, life: 40, noHit: true, step(e) { if (e.t < 26 && f.state === 'attack') { e.x = f.x; e.y = f.y; } else e.vy += .6; }, draw(g, e, x, y) { rr(g, x - 58, y, 116, 14, 4); ink(g, 5); g.fillStyle = f.c.gold; g.fill(); line(g, [[x - 50, y], [x - 50, y - 34]], f.c.gold, 4); line(g, [[x + 50, y], [x + 50, y - 34]], f.c.gold, 4); } }); } },
      sig: { dur: 170, sig: 1, armor: [0, 170], trail: 'ftF', keys: K([0, {}], ...[0, 1, 2, 3].flatMap(i => [[20 + i * 32, { lean: -.2, af: 2.6, ae: .4, bf: 2.4, be: .4, tf: 1.5, kf: 1.7, tb: -.05, kb: .05 }], [28 + i * 32, { lean: .4, af: .4, ae: .4, bf: .3, be: .4, tf: .3, kf: .2, tb: -.3, kb: .3 }]]), [170, {}]),
        tick(f, t) { if (!f.gnd) { if (Math.abs(f.x) < M.hw) f.vy = Math.max(f.vy, 14); return; } f.vx *= .8; const i = (t - 27) / 32; if (i < 0 || i > 3 || i % 1) return; Snd.play('boom'); Snd.play('heavy'); M.shake = 24; FX.dust(f.x, f.y, 0, 16); FX.ring(f.x, f.y, 190, f.c.gold, 22, 12);
          for (const d of [-1, 1]) M.spawn({ owner: f, x: f.x + d * 50, y: f.y - 22, vx: d * 11, r: 30, life: 78, hit: { d: 6.5, a: 72, b: 6.8, g: .06 }, step(e) { if (Math.abs(e.x) > M.hw) e.life = 0; if (e.t % 2 === 0) FX.dust(e.x, e.y + 22, 0, 2); }, draw(g, e, x, y) { const h = 58 * Math.min(1, e.t / 5); g.beginPath(); g.moveTo(x - d * 46, y + 22); g.quadraticCurveTo(x - d * 4, y + 14, x + d * 12, y + 22 - h); g.quadraticCurveTo(x + d * 30, y + 22 - h * .5, x + d * 24, y + 22); g.closePath(); ink(g, 4); shade(g, x, y, 40, f.c.gold); } });
          for (const q of f.foes()) fallingBrick(f, clamp(q.x + rand(-60, 60), -M.hw, M.hw)); } },
    },
    ai: { range: 150, any: true, sig: f => f.gnd },
  },
);
const BOSS = HEROES.length - 1, SECRET = HEROES.length - 2;

function fallingBrick(f, x) { M.spawn({ owner: f, x, y: -520, vy: 3, g: .42, r: 24, life: 130, once: true, ground: 'die', hit: { d: 6, a: 62, b: 5.5, g: .05 }, draw(g, e, X, y) { frame(g, { x: X, y }, e.t * .12, () => { poly(g, [[-20, -13], [20, -13], [20, 13], [-20, 13]], '#b5523f', 22); line(g, [[-20, 0], [20, 0]], '#7d3226', 2); line(g, [[0, -13], [0, 0]], '#7d3226', 2); }); }, end(e) { Snd.play('land'); FX.burst(9, e.x, e.y, { type: 'shard', c: ['#b5523f', '#7d3226'], s0: 2, s1: 6, g: .3, size: 7, life: 28 }); } }); }
