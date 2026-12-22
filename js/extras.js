'use strict';
// ── The Landlord's penthouse ────────────────────────────────────────────────
STAGES.push({
  id: 'penthouse', name: 'THE PENTHOUSE', rim: '#ffbf5a', accent: '#ffd36b', hw: 480, locked: true,
  sky: sky([[0, '#0c0a24'], [.5, '#2a1c4e'], [.8, '#6b3a5a'], [1, '#c98a4a']]),
  plats: () => [{ x: 0, y: 0, w: 960, main: 1, depth: 140 }, { x: -250, y: -165, w: 210, mv: t => [-250 + Math.sin(t * .011) * 90, -165] }, { x: 250, y: -165, w: 210, mv: t => [250 - Math.sin(t * .011) * 90, -165] }],
  layers: () => { const r = seeded(909); return [
    { p: .05, c: layer(2600, 1100, g => { for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,235,205,${.15 + r() * .7})`; const s = r() * 1.8 + .4; g.fillRect(r() * 2600 - 1300, r() * 640 - 550, s, s); } for (let i = 0; i < 7; i++) cloudBank(g, r, r() * 2400 - 1200, 60 + r() * 260, 560, '#7a4a6e'); }) },
    { p: .16, c: layer(2800, 1300, g => { for (let pass = 0; pass < 2; pass++) for (let x = -1400; x < 1400;) { const w = 40 + r() * 80, h = 40 + r() * 210 - pass * 40, y = 380 + pass * 70; g.fillStyle = vgrad(g, y - h, y + 260, pass ? '#1d1638' : '#33245a', '#7a4256'); g.fillRect(x, y - h, w, 900); for (let wy = y - h + 10; wy < y + 170; wy += 14) for (let wx = x + 6; wx < x + w - 7; wx += 11) if (r() < .4) { g.fillStyle = 'rgba(255,205,120,.8)'; g.fillRect(wx, wy, 4, 6); } x += w + r() * 10; } }) },
    { p: .58, c: layer(2200, 1300, g => {
      for (const s of [-1, 1]) { g.fillStyle = vgrad(g, -250, 600, '#40305f', '#191230'); g.fillRect(s * 640 - 110, -190, 220, 1000); g.fillStyle = '#e6b23c'; g.fillRect(s * 640 - 122, -204, 244, 16); for (let y = -160; y < 500; y += 78) for (const o of [-62, 0, 62]) { rr(g, s * 640 + o - 17, y, 34, 52, 17); g.fillStyle = r() < .75 ? '#ffd98a' : '#4c3a70'; g.fill(); } }
      g.strokeStyle = '#191230'; g.lineWidth = 12; for (const x of [-190, 190]) { g.beginPath(); g.moveTo(x, -170); g.lineTo(x, 420); g.stroke(); }
      rr(g, -330, -330, 660, 190, 22); g.fillStyle = '#1b1230'; g.fill(); g.strokeStyle = '#e6b23c'; g.lineWidth = 9; g.stroke(); g.textAlign = 'center'; g.font = '700 104px Bahnschrift, "DIN Alternate", sans-serif'; for (const [w, c] of [[26, 'rgba(255,70,90,.2)'], [13, 'rgba(255,80,100,.45)'], [5, '#ff8a92']]) { g.strokeStyle = c; g.lineWidth = w; g.strokeText('ALL MINE', 0, -198); } g.fillStyle = '#fff0ea'; g.fillText('ALL MINE', 0, -198);
    }) },
  ]; },
  mote: t => t % 10 === 0 && { x: rand(-900, 900), y: rand(-600, 100), vx: rand(-.4, .4), vy: rand(.4, 1), c: '#ffd98a', size: 3.4, life: 200, drag: 1, a: .6 },
  main(g, p, t) {
    const w = p.w / 2; g.beginPath(); g.moveTo(-w + 6, 24); g.lineTo(-w + 34, 118); g.lineTo(-300, 128); g.lineTo(-300, 460); g.lineTo(300, 460); g.lineTo(300, 128); g.lineTo(w - 34, 118); g.lineTo(w - 6, 24); g.closePath(); ink(g, 6); g.fillStyle = vgrad(g, 0, 440, '#4a3a6c', '#130d26'); g.fill();
    for (let y = 154; y < 440; y += 74) for (let i = -3; i <= 3; i++) { rr(g, i * 80 - 18, y, 36, 50, 5); ink(g, 4); const on = (i * 7 + y) % 5 !== 0; g.fillStyle = on ? '#ffd98a' : '#2a2046'; g.fill(); if (on) glow(g, i * 80, y + 25, 40, '#ffb84a', .3); }
    line(g, [[-w + 26, 96], [w - 26, 96]], '#e6b23c', 6); for (let i = -4; i <= 4; i++) { const k = .6 + Math.sin(t * .1 + i * 1.3) * .4; dot(g, i * 102, 62, 9, INK); dot(g, i * 102, 62, 6.5, mix('#e6b23c', '#fff6d8', Math.round(k * 10) / 10)); glow(g, i * 102, 62, 44, '#ffc45c', k * .8); }
    rr(g, -w - 6, 0, p.w + 12, 28, 5); ink(g, 6); g.fillStyle = vgrad(g, 0, 28, '#fff6e2', '#a58fc0'); g.fill(); g.save(); rr(g, -w - 4, 2, p.w + 8, 24, 4); g.clip(); g.fillStyle = 'rgba(40,24,66,.8)'; for (let x = -w - 30, i = 0; x < w + 30; x += 48, i++) if (i % 2) g.fillRect(x, 0, 48, 28); g.restore(); line(g, [[-w, 27], [w, 27]], '#e6b23c', 4);
  },
  soft(g, p) { const w = p.w / 2; for (const s of [-1, 1]) line(g, [[s * (w - 12), 0], [s * (w - 40), -620]], 'rgba(20,13,36,.8)', 4); rr(g, -w, 0, p.w, 14, 5); ink(g, 5); g.fillStyle = vgrad(g, 0, 14, '#ffe7a6', '#c08a2a'); g.fill(); g.beginPath(); g.moveTo(-w + 8, 14); g.quadraticCurveTo(0, 46, w - 8, 14); ink(g, 4); g.fillStyle = '#6b3048'; g.fill(); glow(g, 0, 28, 80, '#ffb84a', .35); },
});

// ── Colours and outfits ─────────────────────────────────────────────────────
const KEEP = new Set(['skin', 'cheek']), LIT = new Set(['glow', 'spark', 'star', 'eye', 'zap', 'window', 'screen']);
const COLORS = [{ name: 'Classic', s: 0 }, { name: 'Remix', s: 140 }, { name: 'Midnight', s: 'night' }, { name: 'Solid Gold', s: 'gold' }];
function recolor(key, hex, style) {
  if (!style || KEEP.has(key)) return hex;
  if (style === 'night') return LIT.has(key) ? hex : mix(hueShift(hex, 200), '#141a44', .5);
  if (style === 'gold') { if (LIT.has(key)) return '#fff3b0'; const [r, g, b] = rgb(hex), l = (r * .3 + g * .59 + b * .11) / 255; return l < .45 ? mix('#5a3208', '#d99a1c', Math.round(l / .45 * 20) / 20) : mix('#d99a1c', '#fff1b4', Math.round((l - .45) / .55 * 20) / 20); }
  return hueShift(hex, style);
}
const HAT_AT = { kiln: [1, -11], vellum: [1, -29], loft: [1, -19], thistle: [1, -11], tock: [1, -13], perigee: [2, -22], sunder: [1, -26], isobar: [0, -16], fathom: [0, -22], vitrine: [1, -13], clatter: [0, -22], gloam: [0, -38], landlord: [0, -42],
  regalia: [-1, -20], cornice: [2, -11], tumble: [0, -46], oompah: [1, -27], rerun: [0, -15], skep: [1, -23], proof: [1, -14], parcel: [0, -24], scoop: [0, -34] };
const OUTFITS = {
  none: { name: 'None' }, cape: { name: 'Hero Cape' }, party: { name: 'Party Hat' }, top: { name: 'Top Hat' }, crown: { name: "Champion's Crown" }, halo: { name: 'Star Halo' },
};
function drawOutfit(g, s, f) {
  const o = f.outfit; if (!o || o === 'none' || o === 'cape' || f.gone) return; const at = HAT_AT[f.def.id] || [0, -14];
  frame(g, s.head, s.headAng, () => { g.translate(at[0], at[1] + (f.hatOff ? 24 : 0)); switch (o) {
    case 'party': poly(g, [[-10, 2], [0, -26], [11, 1]], '#ff5c9e', 16, 3); line(g, [[-6, -5], [7, -7]], '#ffe27a', 3.4); line(g, [[-3, -14], [4, -15]], '#7df0ff', 3.4); ball(g, 0, -27, 4.6, '#ffe27a'); break;
    case 'top': rr(g, -10, -24, 20, 24, 2); ink(g); shade(g, 0, -12, 15, '#3a3350'); line(g, [[-9, -5], [9, -5]], '#d8344a', 5); line(g, [[-17, 0], [17, 0]], INK, 8); line(g, [[-17, 0], [17, 0]], '#4a4266', 4.4); break;
    case 'crown': poly(g, [[-13, 2], [-15, -14], [-7, -6], [0, -19], [7, -6], [15, -14], [13, 2]], '#ffcf3a', 16, 3); for (const [x, c] of [[-7, '#ff5c6e'], [0, '#5cd8ff'], [7, '#7dff9e']]) dot(g, x, -2, 2.3, c); break;
    case 'halo': g.translate(0, -9); for (let i = 0; i < 7; i++) { const a = f.t * .035 + i / 7 * TAU, x = Math.cos(a) * 21, y = Math.sin(a) * 6; const P = []; for (let k = 0; k < 10; k++) { const q = -PI / 2 + k / 10 * TAU, r = k % 2 ? 2.2 : 5.4; P.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); } poly(g, P, '#fff0a0', 5, 2); } glow(g, 0, 0, 34, '#ffe27a', .55); break;
  } });
}

// ── Personality: taunt, victory and entrance for each hero ──────────────────
const ACT = (a, b, v) => ({ a, b, v });
const STYLE = {
  kiln: { say: 'Turn up the heat!', enter: 'drop', taunt: ACT({ lean: -.1, af: .7, ae: 2.1, bf: .8, be: 2.1 }, { lean: .15, af: 1.3, ae: 1, bf: 1.4, be: 1 }, .3), win: ACT({ lean: -.2, af: 2.7, ae: .5, bf: 2.6, be: .5 }, { lean: 0, af: 2.9, ae: .1, bf: 2.8, be: .1, hy: -12 }, .16) },
  vellum: { say: 'Read the fine print.', enter: 'ink', taunt: ACT({ lean: -.1, af: 1.4, ae: .3, w: .9, bf: -.7, be: 1.5 }, { lean: .1, af: 1.7, ae: .2, w: -.9, bf: -.7, be: 1.5 }, .22), win: ACT({ lean: .5, head: .2, af: -.4, ae: .3, w: 2.8, bf: 1, be: 1.6 }, { lean: .1, af: .2, ae: .4, w: 2.6, bf: 1, be: 1.6 }, .05) },
  loft: { say: 'Catch me if you can!', enter: 'glide', taunt: ACT({ lean: .2, af: 1.5, ae: .1, bf: -1.5, be: .1, tf: -.1, kf: .1 }, { lean: -.2, af: 1.9, ae: .1, bf: -1.9, be: .1, tf: .1, kf: .1 }, .2), win: ACT({ lean: -.1, af: 3, ae: 0, bf: 2.8, be: .1, hy: -26, tf: .7, kf: 1.3, tb: -.6, kb: 1 }, { lean: 0, af: 2.6, ae: .4, bf: 2.4, be: .4, kf: .7, tf: .3, kb: .7 }, .2) },
  thistle: { say: 'You are on my lawn.', enter: 'grow', taunt: ACT({ lean: .3, af: .8, ae: 1.2, bf: 1, be: 1.1, head: .2 }, { lean: .3, af: 1.4, ae: .5, bf: .4, be: 1.4, head: -.2 }, .35), win: ACT({ lean: .1, af: 2.2, ae: .4, bf: -2, be: .4 }, { lean: -.1, af: 2.5, ae: .3, bf: -2.3, be: .3 }, .07) },
  tock: { say: 'Right on time.', enter: 'warp', taunt: ACT({ lean: 0, af: 1.6, ae: 0, w: 0, bf: -1.6, be: 0, tf: .8, kf: 2, tb: 0, kb: 0, hy: -2 }, { lean: 0, af: 3, ae: .1, w: 0, bf: -.6, be: 1.6, tf: .3, kf: 1.8, tb: 0, kb: 0 }, .14), win: ACT({ lean: .7, head: .3, af: .4, ae: .2, w: .4, bf: -1.7, be: .2, tf: .5, kf: .2, tb: -.3, kb: .8 }, { lean: .1, af: 1.2, ae: .4, w: .6, bf: -1.3, be: .5 }, .045) },
  perigee: { say: 'You will come around.', enter: 'float', taunt: ACT({ lean: 0, af: 1.3, ae: 1.2, bf: 1.1, be: 1.4, hy: -10, tf: .3, kf: .5, tb: -.1, kb: .5 }, { lean: 0, af: 1.6, ae: .8, bf: 1.4, be: 1, hy: -18, tf: .2, kf: .6, tb: -.2, kb: .6 }, .1), win: ACT({ lean: -.15, af: 1.9, ae: .3, bf: -1.9, be: .3, hy: -24, tf: .4, kf: 1.3, tb: .2, kb: 1.4 }, { lean: -.05, af: 1.6, ae: .5, bf: -1.6, be: .5, hy: -34, tf: .4, kf: 1.4, tb: .2, kb: 1.5 }, .06) },
  sunder: { say: 'Mind the light.', enter: 'glow', taunt: ACT({ lean: -.05, af: 2, ae: .4, w: -2.4, bf: .6, be: 1.9 }, { lean: -.05, af: 2.2, ae: .4, w: -2.9, bf: .6, be: 1.9 }, .12), win: ACT({ lean: -.1, af: 2.9, ae: .1, w: 0, bf: -.5, be: 1.7 }, { lean: -.1, af: 3.1, ae: 0, w: .2, bf: -.5, be: 1.7 }, .07) },
  isobar: { say: 'Smells like rain.', enter: 'bolt', taunt: ACT({ lean: .1, af: 2.8, ae: .2, w: 0, bf: .3, be: 2.4 }, { lean: -.1, af: 3, ae: .1, w: .2, bf: .3, be: 2.4 }, .1), win: ACT({ lean: -.15, af: 3.1, ae: 0, w: 0, bf: 2.6, be: .3 }, { lean: 0, af: 2.9, ae: .1, w: .5, bf: 2.3, be: .5 }, .16) },
  fathom: { say: 'Blub.', enter: 'splash', taunt: ACT({ lean: .1, af: 1.2, ae: 1.7, bf: 1.1, be: 1.8 }, { lean: -.1, af: 1.6, ae: .8, bf: 1.6, be: .8 }, .24), win: ACT({ lean: -.1, af: 2.2, ae: 1.6, bf: 2.2, be: 1.6 }, { lean: .1, af: 2.4, ae: 1.2, bf: 2.4, be: 1.2, hy: -8 }, .14) },
  vitrine: { say: 'Which one is me?', enter: 'shatter', taunt: ACT({ lean: .25, af: 1.8, ae: 1.5, bf: -.6, be: 1.5 }, { lean: -.1, af: 1.4, ae: 1.9, bf: -.8, be: 1.6 }, .1), win: ACT({ lean: .6, head: .3, af: -.6, ae: .4, bf: 1, be: 1.5, tf: .4, kf: .2, tb: -.3, kb: .7 }, { lean: .05, af: .8, ae: 2.1, bf: -.7, be: 1.4 }, .05) },
  clatter: { say: 'Finders keepers!', enter: 'clang', taunt: ACT({ lean: .1, af: 2.3, ae: .6, bf: .8, be: 1.8 }, { lean: -.1, af: 2.8, ae: .2, bf: .8, be: 1.8 }, .3), win: ACT({ lean: -.1, af: 2.9, ae: .1, bf: 2.6, be: .3, hy: -18, kf: .8, kb: .8 }, { lean: 0, af: 2.4, ae: .5, bf: 2.2, be: .6, kf: .8, tf: .3, kb: .8 }, .24) },
  gloam: { say: '. . .', enter: 'fade', taunt: ACT({ lean: .1, head: .5, af: .1, ae: .1, bf: 0, be: .1 }, { lean: -.05, head: -.4, af: 1.5, ae: .2, bf: 1.4, be: .2 }, .07), win: ACT({ lean: 0, af: 1.5, ae: .1, bf: -1.5, be: .1, hy: -22 }, { lean: 0, af: 1.2, ae: .3, bf: -1.2, be: .3, hy: -34 }, .06) },
  regalia: { say: 'You may applaud.', enter: 'royal', taunt: ACT({ lean: -.12, head: -.1, af: 1.4, ae: 1.7, w: .6, bf: 1.6, be: .5 }, { lean: -.16, head: -.2, af: 1.2, ae: 1.9, w: .8, bf: 1.9, be: .2 }, .1), win: ACT({ lean: -.2, head: -.2, af: 2.7, ae: .3, w: 0, bf: .6, be: 1.9 }, { lean: -.1, head: -.1, af: 3, ae: .1, w: 0, bf: .6, be: 1.9 }, .07) },
  cornice: { say: 'I was comfortable up there.', enter: 'stomp', taunt: ACT({ lean: .7, af: .3, ae: .5, bf: .4, be: .5, tf: .9, kf: 2, tb: .4, kb: 1.8 }, { lean: .3, head: -.3, af: 2, ae: .5, bf: 1.9, be: .5 }, .09), win: ACT({ lean: .8, head: -.3, af: .2, ae: .3, bf: .3, be: .3, tf: 1, kf: 2.1, tb: .5, kb: 1.9 }, { lean: .74, head: -.4, af: .2, ae: .4, bf: .3, be: .4, tf: 1, kf: 2, tb: .5, kb: 1.8 }, .04) },
  tumble: { say: 'Check your pockets.', enter: 'suds', taunt: ACT({ lean: -.12, af: 1.3, ae: 1.2, bf: 1.4, be: 1.2 }, { lean: .12, af: 1.5, ae: .9, bf: 1.6, be: .9 }, .55), win: ACT({ lean: -.15, af: 2.8, ae: .2, bf: 2.6, be: .3 }, { lean: .15, af: 2.6, ae: .4, bf: 2.8, be: .2, hy: -9 }, .2) },
  oompah: { say: 'And a one, and a two!', enter: 'drop', taunt: ACT({ lean: -.1, af: 1.5, ae: .1, bf: 1.6, be: .1, tf: .8, kf: 1.7, tb: 0, kb: 0 }, { lean: .1, af: 1.2, ae: 1.2, bf: 1.2, be: 1.2, tf: .1, kf: .1, tb: -.1, kb: .1 }, .26), win: ACT({ lean: -.2, af: 2.7, ae: .2, bf: 2.5, be: .3, tf: .9, kf: 1.8, tb: 0, kb: 0 }, { lean: 0, af: 2.9, ae: .1, bf: 2.9, be: .1, tf: 0, kf: .1, tb: .2, kb: .4 }, .22) },
  rerun: { say: 'Seen this one.', enter: 'static', taunt: ACT({ lean: .1, head: .2, af: 1.4, ae: 1.2, bf: .2, be: .3 }, { lean: 0, head: -.2, af: 1.6, ae: .7, bf: .2, be: .3 }, .4), win: ACT({ lean: -.1, head: .15, af: 1.3, ae: 1.8, bf: 1.2, be: 1.9 }, { lean: 0, head: -.15, af: 1.9, ae: .4, bf: -1.8, be: .4 }, .13) },
  skep: { say: 'Mind the bees.', enter: 'swarm', taunt: ACT({ lean: .1, af: .5, ae: 1, bf: 2, be: .8 }, { lean: 0, af: .5, ae: 1, bf: 2.6, be: .3 }, .2), win: ACT({ lean: -.1, af: 1.7, ae: .3, bf: -1.7, be: .3 }, { lean: 0, af: 2, ae: .3, bf: -2, be: .3 }, .1) },
  proof: { say: 'Give me a minute to rise.', enter: 'drop', taunt: ACT({ lean: -.1, af: .9, ae: 2, bf: .8, be: 2 }, { lean: .1, af: 1.2, ae: 1.5, bf: 1.1, be: 1.5, sx: 1.08 }, .24), win: ACT({ lean: -.1, af: 2.4, ae: .5, bf: 2.2, be: .5, sx: 1.08 }, { lean: 0, af: 2.8, ae: .2, bf: 2.6, be: .3, sx: .94, hy: -10 }, .18) },
  parcel: { say: 'Sign here, please.', enter: 'mail', taunt: ACT({ lean: .1, af: 1.3, ae: .6, bf: 1, be: 1.6 }, { lean: .2, af: 1.5, ae: .2, bf: 1, be: 1.6 }, .2), win: ACT({ lean: 0, af: 2.2, ae: 1.7, bf: -.2, be: .3, tf: 0, kf: 0, tb: 0, kb: 0 }, { lean: -.05, af: 2.3, ae: 1.7, bf: -.2, be: .3, tf: 0, kf: 0, tb: 0, kb: 0 }, .05) },
  scoop: { say: 'No brakes!', enter: 'glide', taunt: ACT({ lean: -.1, af: 1.8, ae: 1.2, w: .3, bf: -.9, be: .8, tf: .7, kf: 1.7, tb: 0, kb: .1 }, { lean: .1, af: 1.5, ae: 1.6, w: .5, bf: -1.2, be: .6, tf: .3, kf: 1.5, tb: 0, kb: .1 }, .18), win: ACT({ lean: -.1, af: 2.9, ae: .1, w: 0, bf: -1.5, be: .3, tf: .8, kf: 1.8, tb: 0, kb: 0 }, { lean: .1, af: 2.6, ae: .3, w: .2, bf: -1.2, be: .5, tf: .4, kf: 1.7, tb: 0, kb: 0 }, .14) },
  landlord: { say: 'This building is mine.', enter: 'stomp', taunt: ACT({ lean: -.12, af: .5, ae: 2.3, bf: .6, be: 2.2 }, { lean: -.05, af: 1.5, ae: .3, bf: .6, be: 2.2 }, .12), win: ACT({ lean: -.2, head: -.15, af: .5, ae: 2.4, bf: -.5, be: 1.9 }, { lean: -.28, head: -.25, af: .4, ae: 2.4, bf: -.5, be: 1.9 }, .12) },
};
const ENTER_FX = {
  drop: f => { FX.dust(f.x, f.y, 0, 12); FX.ring(f.x, f.y, 110, f.def.col, 20, 10); Snd.play('boom'); M.shake = 10; },
  stomp: f => { FX.dust(f.x, f.y, 0, 22); FX.ring(f.x, f.y, 240, f.def.col, 26, 16); Snd.play('ko'); M.shake = 26; },
  clang: f => { FX.burst(16, f.x, f.y - 10, { type: 'gear', c: [f.def.col, '#9fabbd', '#b5623a'], s0: 3, s1: 9, g: .35, size: 8, life: 40, ang: -PI / 2, spread: 1.2 }); Snd.play('guard'); Snd.play('heavy'); M.shake = 8; },
  splash: f => { FX.burst(34, f.x, f.y, { c: ['#38c6e0', '#dcffff'], s0: 3, s1: 12, ang: -PI / 2, spread: 1, g: .34, size: 8, life: 36 }); Snd.play('wind'); Snd.play('land'); },
  ink: f => { FX.burst(26, f.x, f.y - 50, { type: 'ink', c: '#2a2f6b', s0: 2, s1: 10, g: .2, size: 8, life: 34 }); Snd.play('ink'); },
  grow: f => { FX.burst(26, f.x, f.y, { type: 'leaf', c: ['#9fca4e', '#b04fe0', '#5d9c49'], s0: 3, s1: 11, ang: -PI / 2, spread: 1, g: .16, size: 8, life: 50 }); Snd.play('root'); },
  warp: f => { FX.ring(f.x, f.y - 55, 90, '#ffe59a', 22, 9); FX.burst(12, f.x, f.y - 55, { type: 'gear', c: '#dba645', s0: 2, s1: 7, size: 7, life: 30 }); Snd.play('bell'); },
  shatter: f => { FX.burst(30, f.x, f.y - 55, { type: 'shard', c: ['#d3e4f4', '#ff5c9e', '#ffffff'], s0: 3, s1: 12, size: 10, g: .2, life: 38 }); Snd.play('break'); },
  bolt: f => { M.spawn({ owner: f, x: f.x, y: f.y, life: 16, noHit: true, front: 1, draw(g, e) { bolt(g, f.x + 20, -620, f.x, f.y, e.t >> 1, 11 * (1 - e.t / 16), '#9fe8ff'); } }); FX.ring(f.x, f.y, 90, '#9fe8ff'); Snd.play('heavy'); M.shake = 9; },
  glow: f => { FX.ring(f.x, f.y - 55, 150, '#ffe07a', 28, 10); FX.burst(22, f.x, f.y - 55, { c: ['#ffe07a', '#ffffff'], s0: 1, s1: 6, size: 9, life: 40 }); Snd.play('fire'); },
  fade: f => { FX.burst(22, f.x, f.y - 50, { type: 'smoke', c: '#4a2f6e', s0: 1, s1: 4, size: 22, life: 46, a: .5 }); Snd.play('warp', .4); },
  royal: f => { FX.ring(f.x, f.y - 55, 150, '#ff6f8a', 30, 10); FX.burst(18, f.x, f.y - 60, { type: 'shard', c: ['#ff3d63', '#e9b63e'], s0: 2, s1: 9, size: 7, life: 40 }); for (const [i, n] of [392, 523, 659].entries()) Snd.tone('sawtooth', n, n, .3, .14, i * .09); },
  suds: f => { splashSuds(f.x, f.y - 50, 26); Snd.play('jump', .5); Snd.play('wind'); },
  static: f => { for (let i = 0; i < 26; i++) FX.add({ x: f.x + rand(-40, 40), y: f.y - rand(110), type: 'shard', c: pick(['#7df5dc', '#ffffff', '#e2566a']), size: 6, life: rand(10, 28), vx: rand(-3, 3) }); Snd.hiss(5000, 1200, .5, .4, .6); },
  swarm: f => { FX.burst(26, f.x, f.y - 60, { c: ['#ffd95a', '#ffcf3a'], s0: 2, s1: 9, size: 7, life: 36 }); Snd.tone('sawtooth', 180, 240, .6, .2); },
  mail: f => { FX.dust(f.x, f.y, 0, 10); FX.burst(16, f.x, f.y - 30, { type: 'shard', c: ['#fcf4e0', '#c99a62', '#e2454f'], s0: 2, s1: 8, g: .2, size: 8, life: 40 }); Snd.play('boom'); },
  glide: f => { FX.dust(f.x, f.y, 0, 6); FX.burst(10, f.x, f.y - 60, { type: 'shard', c: ['#ff4f8b', '#27c3c9'], s0: 1, s1: 6, size: 6, life: 30 }); Snd.play('wind'); },
  float: f => { FX.ring(f.x, f.y - 60, 110, '#79f0d0', 30, 7); Snd.play('warp', .7); },
};

// ── Items ───────────────────────────────────────────────────────────────────
const MALLET = {
  side: { slot: 'side', dur: 34, s: 11, e: 16, trail: 'haF', col: '#ffd24a', keys: [[0, {}], [8, { lean: -.35, af: 2.9, ae: .5, bf: 2.4, be: .6, tf: -.4, kf: .6, tb: .4, kb: .6 }], [12, { lean: .65, af: 1.3, ae: 0, bf: 1.1, be: .2, tf: -.8, kf: .2, tb: .85, kb: .8, hx: 10 }], [20, { lean: .6, af: 1, ae: 0, bf: .9, be: .2, tf: -.8, kf: .2, tb: .85, kb: .8, hx: 10 }], [34, {}]], hits: [{ s: 11, e: 16, x: 76, y: -52, r: 50, d: 15, a: 42, b: 8.5, g: .12 }] },
  up: { slot: 'up', dur: 34, s: 9, e: 15, trail: 'haF', col: '#ffd24a', keys: [[0, {}], [7, { lean: .4, af: .3, ae: .2, tf: .6, kf: 1.2 }], [10, { lean: -.1, af: 3, ae: 0 }], [20, { lean: -.2, af: 3.6, ae: 0 }], [34, {}]], hits: [{ s: 9, e: 15, x: 8, y: -140, r: 58, d: 13, a: 86, b: 8, g: .11 }] },
};
function drawMallet(g, s, f) { frame(g, s.haF, -s.faF, () => { line(g, [[0, -12], [0, 50]], INK, 9); line(g, [[0, -12], [0, 50]], '#b5764a', 5.6); rr(g, -27, 40, 54, 32, 9); ink(g, 4); shade(g, 0, 56, 30, '#e2453f'); for (const x of [-23, 17]) { rr(g, x, 38, 8, 36, 3); ink(g, 2.6); shade(g, x + 4, 56, 20, '#ffd24a'); } if (f.mallet < 120 && f.mallet % 16 < 8) glow(g, 0, 56, 40, '#ffffff', .6); }); }
const ITEM_KINDS = {
  pie: { name: 'Hot Pie', c: '#ffb65c', draw(g, t) { g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, -24, 20, 0); g.closePath(); ink(g); shade(g, 0, -7, 18, '#e8a04a'); poly(g, [[-21, 0], [21, 0], [15, 11], [-15, 11]], '#b9c4d6', 18); for (const x of [-7, 0, 7]) line(g, [[x, -11], [x, -5]], '#8a4a1c', 2.4); for (const x of [-7, 6]) { const k = (t * .02 + x * .1) % 1; g.globalAlpha = 1 - Math.abs(k); line(g, [[x, -16 - k * 9], [x + 3, -21 - k * 9], [x, -26 - k * 9]], '#ffffff', 2.4); } g.globalAlpha = 1; },
    use(f) { f.pct = Math.max(0, f.pct - 30); FX.burst(16, f.x, f.y - 50, { c: ['#7dff9e', '#ffffff'], s0: 1, s1: 5, size: 8, life: 34, g: -.06 }); Snd.play('ready'); } },
  fizz: { name: 'Fizz Can', c: '#5cd8ff', draw(g, t) { g.rotate(Math.sin(t * .15) * .12); rr(g, -10, -17, 20, 31, 4); ink(g); shade(g, 0, -2, 18, '#33a9e0'); line(g, [[-9, -13], [9, -13]], '#dfe8f4', 4); poly(g, [[2, -9], [-5, 0], [0, 0], [-2, 9], [6, -2], [1, -2]], '#ffe27a', 7, 0); },
    use(f) { f.speedy = 480; FX.ring(f.x, f.y - 50, 90, '#5cd8ff', 22, 8); Snd.play('jump', 1.6); Snd.play('ready'); } },
  mallet: { name: 'Big Mallet', c: '#e2453f', draw(g) { g.rotate(-.6); g.scale(.62, .62); g.translate(0, -34); drawMallet(g, { haF: { x: 0, y: 0 }, faF: 0 }, { mallet: 999 }); },
    use(f) { f.mallet = 600; Snd.play('guard'); Snd.play('ready'); FX.ring(f.x, f.y - 50, 90, '#e2453f', 22, 8); } },
  pigeons: { name: 'Pigeon Box', c: '#b9a5ff', draw(g, t) { const h = Math.sin(t * .3) > .8 ? -2 : 0; rr(g, -18, -13 + h, 36, 27, 3); ink(g); shade(g, 0, 0, 22, '#c98f5a'); line(g, [[-18, -4 + h], [18, -4 + h]], '#8a5a34', 2.4); for (const x of [-7, 7]) { dot(g, x, 5 + h, 4, INK); dot(g, x + 1, 4 + h, 1.4, '#ffd24a'); } },
    use(f) { Snd.play('whoosh', 1.4); FX.burst(14, f.x, f.y - 60, { type: 'leaf', c: ['#cfd5e6', '#8f98b8'], s0: 2, s1: 8, size: 6, life: 40 }); for (let i = 0; i < 8; i++) pigeon(f, i); } },
};
function pigeon(f, i) { const d = f.dir; M.spawn({ owner: f, x: f.x - d * (10 + i * 20), y: f.y - 60 - rand(60), vx: d * (6 + rand(3)), vy: -2 - rand(3), r: 17, life: 130, once: true, hit: { d: 3.2, a: 52, b: 4, g: .03 }, step(e) { const q = f.foes().sort((a, b) => Math.hypot(a.x - e.x, a.y - 55 - e.y) - Math.hypot(b.x - e.x, b.y - 55 - e.y))[0]; if (q) { e.vx = clamp(e.vx + sign(q.x - e.x) * .5, -9, 9); e.vy = clamp(e.vy + sign(q.y - 55 - e.y) * .38, -5, 5); } if (e.t % 22 === i) Snd.play('jump', 2); }, draw(g, e, x, y) { g.translate(x, y); g.scale(sign(e.vx), 1); const w = Math.sin(e.t * .7 + i) * 13; poly(g, [[-5, -2], [-17, -6 - w], [6, -3]], '#8f98b8', 13, 2.4); ball(g, 0, 0, 12, '#aab2cf', 8); ball(g, 10, -6, 6, '#7f89b0'); dot(g, 12, -7, 1.5, INK); poly(g, [[15, -6], [21, -4], [15, -3]], '#ffb347', 3, 1.6); poly(g, [[-10, 0], [-21, -2], [-20, 5]], '#8f98b8', 8, 2.2); }, end(e) { FX.burst(5, e.x, e.y, { type: 'leaf', c: '#cfd5e6', s0: 1, s1: 4, size: 5, life: 34 }); } }); }
const Items = {
  wait: 420, near(f) { return M.ents.find(e => e.item && e.landed && Math.abs(e.x - f.x) < 300 && Math.abs(e.y - f.y) < 70); },
  step() {
    if (!M.cfg.items || M.phase !== 'play' || --this.wait > 0) return; this.wait = rand(420, 780) | 0; if (M.ents.filter(e => e.item).length > 1) return; this.drop();
  },
  drop(kind = pick(Object.keys(ITEM_KINDS)), x = rand(-M.hw * .8, M.hw * .8)) {
    const K0 = ITEM_KINDS[kind]; M.spawn({ item: kind, owner: NEUTRAL, x, y: -430, vy: 2.4, vx: 0, life: 900, noHit: true, plat: null,
      step(e) {
        if (e.plat) { e.x += e.plat.dx || 0; e.y = e.plat.y - 15; if (Math.abs(e.x - e.plat.x) > e.plat.w / 2) { e.plat = null; e.landed = false; e.vy = 2; } }
        else { e.vx = Math.sin(e.t * .05) * .9; for (const p of M.plats) if (e.py + 15 <= p.y + 6 && e.y + 15 >= p.y && Math.abs(e.x - p.x) < p.w / 2) { e.plat = p; e.vx = e.vy = 0; e.landed = true; e.y = p.y - 15; } if (e.y > 500) e.life = 0; }
        for (const q of NEUTRAL.foes()) if (Math.abs(q.x - e.x) < 40 * q.def.scale && e.y > q.y - 112 * q.def.scale && e.y < q.y + 16 && !['hurt', 'down', 'ledge', 'cine'].includes(q.state)) { e.life = 0; K0.use(q); q.bubble = { s: K0.name, t: 60 }; break; }
      },
      draw(g, e, X, y) { if (e.life - e.t < 150 && e.t % 14 < 6) return; glow(g, X, y, 52, K0.c, .55 + Math.sin(e.t * .1) * .15); g.translate(X, y); if (!e.landed) { for (const o of [-15, 15]) line(g, [[o * .4, -12], [o * 1.4, -48]], INK, 1.8); g.beginPath(); g.moveTo(-30, -46); g.quadraticCurveTo(0, -94, 30, -46); g.quadraticCurveTo(15, -54, 0, -46); g.quadraticCurveTo(-15, -54, -30, -46); g.closePath(); ink(g); shade(g, 0, -62, 26, K0.c); } else g.translate(0, Math.sin(e.t * .08) * 2); K0.draw(g, e.t); } });
  },
};

// ── Stage events ────────────────────────────────────────────────────────────
// NEUTRAL stands in as the "attacker" when the stage itself hits someone.
const NEUTRAL = { neutral: true, sigT: 1, meter: 0, dealt: 0, kos: 0, hs: 0, move: null, def: { col: '#ffffff', id: 'stage' }, foes: () => M.fighters.filter(f => f.live && f.state !== 'dead' && f.state !== 'spawn') };
const EVENTS = {
  crown: { warn: 'SHOOTING STARS', run() { for (let i = 0; i < 4; i++) { const x = rand(-M.hw * .9, M.hw * .9), d = 60 + i * 34; let y = 0; for (const p of M.plats) if (Math.abs(x - p.x) < p.w / 2) y = Math.min(y, p.y);
    M.spawn({ owner: NEUTRAL, x, y, life: d + 8, noHit: true, front: 1, step(e) { if (e.t === d - 14) Snd.play('whoosh', .6); if (e.t === d) { Snd.play('boom'); M.shake = Math.max(M.shake, 12); FX.ring(x, y, 120, '#ffe59a', 22, 11); FX.burst(24, x, y, { c: ['#ffe59a', '#ff9a5e', '#ffffff'], s0: 3, s1: 11, ang: -PI / 2, spread: 1.4, g: .2, size: 8, life: 34 }); for (const q of NEUTRAL.foes()) if (Math.hypot(q.x - x, q.y - 40 - y) < 88) q.takeHit(NEUTRAL, { d: 9, a: 70, b: 7, g: .07 }, sign(q.x - x), q.x, q.y - 50); } },
      draw(g, e) { const k = Math.min(1, e.t / d); if (e.t < d) { g.strokeStyle = `rgba(255,229,154,${.35 + k * .6})`; g.lineWidth = 3.5; g.beginPath(); g.ellipse(x, y, 80 * (1.25 - k * .3), 13, 0, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,190,90,${k * .28})`; g.fill(); } const q = clamp((e.t - d + 18) / 18, 0, 1); if (q > 0 && e.t <= d) { const X = x + (1 - q) * 330, Y = y - (1 - q) * 720; line(g, [[X + 130, Y - 284], [X, Y]], 'rgba(255,229,154,.6)', 12); glow(g, X, Y, 90, '#ffe59a', 1); dot(g, X, Y, 15, '#ffffff'); } } }); } } },
  terrace: { warn: 'STRONG WIND', run() { M.wind = { v: pick([-1, 1]), n: 300, max: 300 }; Snd.play('wind'); } },
  skyhook: { warn: 'WRECKING BALL', run() { const d = pick([-1, 1]), seen = new Map(); M.spawn({ owner: NEUTRAL, x: -d * 900, y: -200, life: 262, noHit: true, front: 1,
    step(e) { if (e.t < 70) { if (e.t % 22 === 1) Snd.play('count'); return; } const k = (e.t - 70) / 190, a = Math.cos(k * TAU) * -1.02 * d; e.x = Math.sin(a) * 800; e.y = -860 + Math.cos(a) * 800; if (e.t % 40 === 0) Snd.play('whoosh', .4); for (const q of NEUTRAL.foes()) if (e.t - (seen.get(q) ?? -99) > 50 && q.touch(e.x, e.y, 52)) { seen.set(q, e.t); q.takeHit(NEUTRAL, { d: 12, a: 40, b: 8, g: .085 }, sign(e.x - e.px) || d, q.x, q.y - 50); } },
    draw(g, e, x, y) { if (e.t < 70) { if (e.t % 22 < 12) { g.fillStyle = 'rgba(255,80,60,.2)'; g.beginPath(); g.moveTo(-800, -230); g.quadraticCurveTo(0, 60, 800, -230); g.lineTo(800, -340); g.quadraticCurveTo(0, -60, -800, -340); g.fill(); } return; } line(g, [[0, -860], [x, y]], INK, 11); line(g, [[0, -860], [x, y]], '#6c7a9e', 5.5); ball(g, x, y, 50, '#4c5878'); for (const a of [.4, 1.5, 2.6, 3.7, 4.8, 5.9]) dot(g, x + Math.cos(a) * 34, y + Math.sin(a) * 34, 5, '#c3cfe6'); line(g, [[x - 48, y], [x + 48, y]], '#f0a83a', 9); } }); } },
  penthouse: { warn: 'STAMPED!', run() { for (let i = 0; i < 3; i++) { const d = 66 + i * 46; let x = 0; M.spawn({ owner: NEUTRAL, x: 0, y: 0, life: d + 40, noHit: true, front: 1,
    step(e) { if (e.t < d - 34) { const L = NEUTRAL.foes(); if (e.t === 1 || !L.length) x = rand(-M.hw * .8, M.hw * .8); if (L.length) x += clamp((L[i % L.length].x - x) * .07, -9, 9); x = clamp(x, -M.hw + 70, M.hw - 70); } if (e.t === d) { Snd.play('boom'); M.shake = Math.max(M.shake, 18); FX.dust(x, 0, 0, 16); for (const q of NEUTRAL.foes()) if (Math.abs(q.x - x) < 98 && q.y > -190) q.takeHit(NEUTRAL, { d: 11, a: 66, b: 7.6, g: .08 }, sign(q.x - x), q.x, q.y - 50); } },
    draw(g, e) { const k = Math.min(1, e.t / d); g.strokeStyle = `rgba(255,70,80,${.3 + k * .6})`; g.lineWidth = 4; g.strokeRect(x - 90, -7, 180, 13); const q = clamp((e.t - d + 9) / 9, 0, 1), up = clamp((e.t - d - 14) / 24, 0, 1), y = -(1 - q ** 2) * 760 - up * up * 760; if (e.t < d - 9) return; rr(g, x - 86, y - 46, 172, 46, 8); ink(g, 5); shade(g, x, y - 23, 70, '#d8344a'); rr(g, x - 20, y - 190, 40, 146, 12); ink(g, 5); shade(g, x, y - 120, 60, '#8a5a3a'); ball(g, x, y - 200, 36, '#a06a44', 28); } }); } } },
};
const Events = {
  wait: 900, step() {
    const w = M.wind; if (w) { if (--w.n <= 0) M.wind = null; else { const k = Math.min(1, (w.max - w.n) / 40, w.n / 40) * w.v; for (const f of NEUTRAL.foes()) if (f.state !== 'ledge' && !f.frozen()) { const a = k * (f.gnd ? .2 : .3); f.vx += a; if (f.gnd && Math.abs(f.x + f.vx) < M.hw - 12) f.x += k * .9; } if (w.n % 2 === 0) FX.add({ x: -w.v * 900 + rand(-200, 900) * w.v, y: rand(-520, 60), vx: w.v * rand(18, 30), type: 'spark', c: '#e6fff6', size: 2, life: 34, drag: 1, a: .7 }); if (w.n % 45 === 0) Snd.play('wind'); } }
    if (!M.cfg.events || M.phase !== 'play' || M.stop || --this.wait > 0) return; this.wait = rand(900, 1500) | 0; const e = EVENTS[M.stage.id]; if (!e) return; if (!M.banner) M.note = { s: e.warn, t: 100 }; Snd.play('bell'); e.run();
  },
};
