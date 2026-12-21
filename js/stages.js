'use strict';
// Backgrounds are painted once into big canvases, then drawn with parallax.
// p = how strongly a layer follows the camera (0 = fixed sky, 1 = the arena).
function seeded(n) { return () => (n = (n * 16807) % 2147483647) / 2147483647; }
const LAYER_Q = Touch.on ? .55 : 1;   // phones get smaller backdrops to save memory
function layer(w, h, fn) { const c = document.createElement('canvas'); c.width = w * LAYER_Q; c.height = h * LAYER_Q; c.w = w; c.h = h; const g = c.getContext('2d'); g.scale(LAYER_Q, LAYER_Q); g.translate(w / 2, h / 2); fn(g, w, h); return c; }
function sky(stops) { return (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }; }
function cloudBank(g, r, x, y, w, c, n = 16) {
  for (let i = 0; i < n; i++) { const k = r() * 2 - 1, s = (1 - Math.abs(k)) * w * .16 + w * .05, cx = x + k * w * .5, cy = y - r() * s * .5; const gr = g.createRadialGradient(cx, cy - s * .3, 0, cx, cy, s); gr.addColorStop(0, rgba(c, .7)); gr.addColorStop(.6, rgba(c, .35)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, s * 1.5, s * .75, 0, 0, TAU); g.fill(); }
}
function ridge(g, r, base, amp, step, top, bot, h = 700) {
  const gr = g.createLinearGradient(0, base - amp, 0, base + h * .5); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr;
  g.beginPath(); g.moveTo(-1400, base + h); let up = 0; for (let x = -1400; x <= 1400; x += step) { up = !up; g.lineTo(x + (r() - .5) * step * .5, base - (up ? amp * (.5 + r() * .5) : amp * r() * .35)); } g.lineTo(1400, base + h); g.fill();
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function vgrad(g, y0, y1, a, b) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; }

const STAGES = [
  {
    id: 'crown', name: 'STARGAZER ROOF', rim: '#ff8f6b', accent: '#ffc46b', hw: 470,
    sky: sky([[0, '#1c1748'], [.35, '#5a2a78'], [.62, '#d2557a'], [.82, '#ff9a5e'], [1, '#ffd08a']]),
    plats: () => [{ x: 0, y: 0, w: 940, main: 1, depth: 150 }, { x: -255, y: -150, w: 210 }, { x: 255, y: -150, w: 210 }, { x: 0, y: -285, w: 220 }],
    layers: () => { const r = seeded(77); return [
      { p: .05, c: layer(2600, 1100, g => {
        for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,240,220,${.2 + r() * .7})`; const s = r() * 1.7 + .5; g.fillRect(r() * 2600 - 1300, r() * 520 - 550, s, s); }
        const q = g.createRadialGradient(180, 110, 0, 180, 110, 440); q.addColorStop(0, 'rgba(255,244,205,1)'); q.addColorStop(.2, 'rgba(255,226,160,.95)'); q.addColorStop(.225, 'rgba(255,180,110,.5)'); q.addColorStop(1, 'rgba(255,120,110,0)'); g.fillStyle = q; g.fillRect(-300, -400, 1000, 1000);
        for (let i = 0; i < 9; i++) cloudBank(g, r, r() * 2400 - 1200, -140 + r() * 330, 420 + r() * 380, i % 2 ? '#ff9f8f' : '#a34f8e'); }) },
      { p: .14, c: layer(2800, 1200, g => { ridge(g, r, 170, 190, 90, '#8d3d74', '#d9637a'); ridge(g, r, 250, 130, 70, '#6b2f6d', '#b14c78'); }) },
      { p: .3, c: layer(2800, 1300, g => {
        for (let pass = 0; pass < 2; pass++) for (let x = -1400; x < 1400;) {
          const w = 46 + r() * 74, h = 120 + r() * 260 - pass * 70, y = 330 + pass * 60, col = pass ? '#2c1a4a' : '#472358', k = r();
          g.fillStyle = vgrad(g, y - h, y + 200, col, pass ? '#4b2559' : '#8a3a6c'); g.fillRect(x, y - h, w, 900);
          if (k < .3) { g.beginPath(); g.arc(x + w / 2, y - h, w / 2, PI, 0); g.fill(); g.fillRect(x + w / 2 - 1.5, y - h - w / 2 - 24, 3, 26); } else if (k < .55) { g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w / 2, y - h - 48); g.lineTo(x + w, y - h); g.fill(); }
          for (let wy = y - h + 16; wy < y + 160; wy += 17) for (let wx = x + 8; wx < x + w - 9; wx += 13) if (r() < .34) { g.fillStyle = r() < .8 ? 'rgba(255,206,120,.85)' : 'rgba(130,240,230,.7)'; g.fillRect(wx, wy, 5, 8); }
          x += w + r() * 14;
        } }) },
      { p: .62, c: layer(2200, 1300, g => {
        // the great dome behind the arena
        g.fillStyle = vgrad(g, -190, 330, '#533078', '#241546'); g.beginPath(); g.arc(0, 160, 330, PI, 0); g.lineTo(330, 700); g.lineTo(-330, 700); g.fill();
        g.strokeStyle = 'rgba(255,196,107,.5)'; g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.ellipse(0, 160, 330 * Math.abs(1 - i / 3), 330, 0, PI, TAU); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(-342, 160); g.lineTo(342, 160); g.stroke();
        g.fillStyle = '#1a0f36'; g.beginPath(); g.moveTo(-48, -166); g.lineTo(48, -166); g.lineTo(58, 150); g.lineTo(-58, 150); g.fill();
        g.save(); g.translate(0, -30); g.rotate(-.62); g.fillStyle = '#d99a4d'; g.fillRect(-26, -250, 52, 300); g.fillStyle = '#ffd792'; g.fillRect(-26, -250, 13, 300); g.fillStyle = '#7b4a2e'; for (const y of [-250, -160, -40]) g.fillRect(-32, y, 64, 15); g.restore();
        for (const x of [-760, 760]) { g.fillStyle = vgrad(g, 40, 500, '#46296b', '#1c1138'); g.fillRect(x - 60, 90, 120, 700); g.beginPath(); g.arc(x, 90, 74, PI, 0); g.fill(); g.fillStyle = 'rgba(255,206,120,.9)'; for (let i = 0; i < 4; i++) { rr(g, x - 13, 130 + i * 70, 26, 42, 13); g.fill(); } } }) },
    ]; },
    mote: t => t % 9 === 0 && { x: rand(-900, 900), y: rand(-400, 200), vx: rand(.2, .9), vy: rand(-.5, -.1), c: '#ffd792', size: 3.4, life: 170, drag: 1, a: .55 },
    main(g, p, t) {
      const w = p.w / 2;
      g.beginPath(); g.moveTo(-w + 8, 24); g.lineTo(-w + 60, 92); g.lineTo(-170, 128); g.lineTo(-96, 300); g.lineTo(96, 300); g.lineTo(170, 128); g.lineTo(w - 60, 92); g.lineTo(w - 8, 24); g.closePath(); ink(g, 6); g.fillStyle = vgrad(g, 10, 300, '#6b4a94', '#1b1038'); g.fill();
      g.strokeStyle = 'rgba(20,10,45,.5)'; g.lineWidth = 2.5; for (let x = -w + 80; x < w - 40; x += 76) { g.beginPath(); g.moveTo(x, 28); g.lineTo(x * .84, 98); g.stroke(); }
      for (let i = -3; i <= 3; i++) if (i) { const x = i * 118; rr(g, x - 15, 40, 30, 40, 15); g.fillStyle = '#ffd98a'; ink(g, 5); g.fill(); glow(g, x, 60, 48, '#ffb04d', .55); }
      gearPath(g, 0, 170, 52, 16, 8, t * .006); ink(g, 5); g.fillStyle = '#c98f45'; g.fill(); dot(g, 0, 170, 33, '#2a1a4c'); glow(g, 0, 170, 60, '#8ff5da', .5 + Math.sin(t * .04) * .2); poly(g, Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + i / 10 * TAU, q = i % 2 ? 10 : 24; return [Math.cos(a) * q, 170 + Math.sin(a) * q]; }), '#8ff5da', 24, 0);
      rr(g, -w - 6, 0, p.w + 12, 28, 9); ink(g, 6); g.fillStyle = vgrad(g, 0, 28, '#fff0d2', '#c98f45'); g.fill(); g.fillStyle = 'rgba(90,45,60,.35)'; g.fillRect(-w, 20, p.w, 5);
      g.fillStyle = 'rgba(120,66,40,.6)'; for (let x = -w + 22; x < w; x += 44) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 6, 12); g.lineTo(x, 18); g.lineTo(x - 6, 12); g.fill(); }
    },
    soft(g, p) { rr(g, -p.w / 2, 0, p.w, 15, 7); ink(g, 5); g.fillStyle = vgrad(g, 0, 15, '#ffe6b0', '#b9783c'); g.fill(); for (const x of [-p.w * .3, 0, p.w * .3]) { g.beginPath(); g.moveTo(x - 12, 15); g.lineTo(x, 34); g.lineTo(x + 12, 15); ink(g, 4); g.fillStyle = '#6b4a94'; g.fill(); } glow(g, 0, 30, 74, '#ffb04d', .3); },
  },
  {
    id: 'terrace', name: 'LANTERN TERRACE', rim: '#8fe6d0', accent: '#7df0cf', hw: 440,
    sky: sky([[0, '#145a86'], [.4, '#3597ac'], [.72, '#86c9b4'], [1, '#e8d6a0']]),
    plats: () => [{ x: 0, y: 0, w: 880, main: 1, depth: 140 }, { x: 0, y: -165, w: 230, mv: t => [Math.sin(t * .012) * 250, -165] }, { x: 0, y: -310, w: 170, mv: t => [Math.sin(t * .012 + PI) * 190, -310] }],
    layers: () => { const r = seeded(1234); const isle = (g, x, y, s, a, b, c) => {
      g.fillStyle = vgrad(g, y, y + 170 * s, b, c); g.beginPath(); g.moveTo(x - 120 * s, y); g.lineTo(x - 78 * s, y + 52 * s); g.lineTo(x - 40 * s, y + 80 * s); g.lineTo(x - 6 * s, y + 175 * s); g.lineTo(x + 34 * s, y + 92 * s); g.lineTo(x + 84 * s, y + 46 * s); g.lineTo(x + 122 * s, y); g.fill();
      g.fillStyle = a; g.beginPath(); g.ellipse(x, y, 124 * s, 17 * s, 0, 0, TAU); g.fill();
      for (let i = 0; i < 6; i++) { const tx = x + (r() - .5) * 170 * s, h = (34 + r() * 46) * s; g.fillStyle = c; g.fillRect(tx - 2 * s, y - h, 4 * s, h); for (let k = 0; k < 3; k++) { g.fillStyle = k === 2 ? light(a, .2) : a; g.beginPath(); g.ellipse(tx + (r() - .5) * 16 * s, y - h - k * 9 * s, (27 - k * 6) * s, (17 - k * 3) * s, 0, 0, TAU); g.fill(); } }
      const q = g.createLinearGradient(0, y, 0, y + 330 * s); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x + 48 * s, y + 6 * s, 13 * s, 330 * s); }; return [
      { p: .04, c: layer(2600, 1100, g => { const q = g.createRadialGradient(-260, -60, 0, -260, -60, 620); q.addColorStop(0, 'rgba(255,246,205,.95)'); q.addColorStop(.1, 'rgba(255,236,180,.55)'); q.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = q; g.fillRect(-1300, -700, 2600, 1300); for (let i = 0; i < 13; i++) cloudBank(g, r, r() * 2400 - 1200, -260 + r() * 640, 380 + r() * 420, '#a9dcd8'); }) },
      { p: .13, c: layer(2800, 1200, g => { ridge(g, r, 300, 260, 130, '#3f8c9c', '#8cc9bb'); for (const [x, y, s] of [[-860, -110, .55], [-380, -200, .4], [420, -160, .6], [930, -50, .5]]) isle(g, x, y, s, '#6dbd9c', '#6fa7a5', '#5a92a0'); }) },
      { p: .3, c: layer(2800, 1300, g => { for (let i = 0; i < 8; i++) cloudBank(g, r, r() * 2600 - 1300, 390 + r() * 120, 560, '#9ed3cb', 20); for (const [x, y, s] of [[-700, 40, 1.2], [690, -30, 1.35], [60, 180, .9]]) isle(g, x, y, s, '#4fae72', '#5f8d86', '#39637a'); }) },
      { p: .64, c: layer(2200, 1300, g => {
        // a round gate with strings of lanterns
        g.lineCap = 'round'; for (const [w, c] of [[46, '#4b1f33'], [36, '#c23f46'], [10, '#ff8a6e']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 90, 290, PI * .86, PI * 2.14); g.stroke(); }
        g.fillStyle = '#27566a'; g.strokeStyle = '#173746'; g.lineWidth = 6; g.beginPath(); g.moveTo(-250, -160); g.quadraticCurveTo(0, -300, 250, -160); g.quadraticCurveTo(200, -196, 150, -212); g.quadraticCurveTo(0, -340, -150, -212); g.quadraticCurveTo(-200, -196, -250, -160); g.fill(); g.stroke();
        for (const s of [-1, 1]) { g.strokeStyle = '#173746'; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 236, -90); g.quadraticCurveTo(s * 470, 80, s * 800, -120); g.stroke(); for (let i = 0; i < 7; i++) { const k = (i + .5) / 7, x = s * ((1 - k) ** 2 * 236 + 2 * (1 - k) * k * 470 + k * k * 800), y = (1 - k) ** 2 * -90 + 2 * (1 - k) * k * 80 + k * k * -120 + 20; const q = g.createRadialGradient(x, y, 0, x, y, 62); q.addColorStop(0, 'rgba(255,214,120,.6)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(x - 62, y - 62, 124, 124); g.fillStyle = i % 2 ? '#ffb347' : '#ff7a59'; g.beginPath(); g.ellipse(x, y, 15, 18, 0, 0, TAU); g.fill(); g.fillStyle = '#7a2b36'; g.fillRect(x - 8, y - 20, 16, 5); g.fillRect(x - 8, y + 15, 16, 5); } } }) },
    ]; },
    mote: t => t % 7 === 0 && { x: rand(-1000, 700), y: rand(-600, 0), vx: rand(.8, 2), vy: rand(.3, 1), type: 'leaf', c: pick(['#ff9fae', '#ffd0d6', '#ffffff']), size: 5, life: 240, drag: 1, vr: rand(-.06, .06), a: .9 },
    main(g, p, t) {
      const w = p.w / 2;
      g.beginPath(); g.moveTo(-w, 14); g.lineTo(-w + 46, 80); g.lineTo(-w + 130, 108); g.lineTo(-190, 190); g.lineTo(-120, 212); g.lineTo(-20, 390); g.lineTo(70, 240); g.lineTo(180, 196); g.lineTo(w - 120, 112); g.lineTo(w - 40, 74); g.lineTo(w, 14); g.closePath(); ink(g, 6); g.fillStyle = vgrad(g, 0, 390, '#a58a78', '#2e4c60'); g.fill();
      g.strokeStyle = 'rgba(40,50,70,.38)'; g.lineWidth = 4; for (const q of [[-330, 40, -250, 100], [-160, 60, -120, 180], [30, 70, 10, 220], [190, 40, 150, 150], [330, 34, 300, 84]]) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.stroke(); }
      for (const [x, h] of [[-230, 420], [286, 460]]) { const q = g.createLinearGradient(0, 20, 0, h); q.addColorStop(0, 'rgba(235,255,255,.95)'); q.addColorStop(1, 'rgba(190,240,245,0)'); g.fillStyle = q; g.fillRect(x, 18, 38, h); g.fillStyle = 'rgba(120,205,225,.55)'; for (let i = 0; i < 4; i++) g.fillRect(x + 4 + i * 9, 18 + ((t * 5 + i * 97) % (h - 110)), 3, 56); }
      g.beginPath(); g.moveTo(-w - 8, 8); g.quadraticCurveTo(-w - 8, 0, -w, 0); g.lineTo(w, 0); g.quadraticCurveTo(w + 8, 0, w + 8, 8); for (let x = w; x >= -w; x -= 22) g.quadraticCurveTo(x - 2, 26 + Math.sin(x * .37) * 9, x - 11, 18); g.closePath(); ink(g, 6); g.fillStyle = vgrad(g, 0, 32, '#a9e36b', '#3a9a63'); g.fill();
      g.fillStyle = 'rgba(255,255,220,.55)'; rr(g, -w + 4, 2, p.w - 8, 4, 2); g.fill();
      for (let i = 0; i < 26; i++) { const x = -w + 20 + i * 34.5, s = Math.sin(t * .04 + i) * 2.4; line(g, [[x, 1], [x + s, -9]], '#5bbb5f', 2.6); if (i % 4 === 1) dot(g, x + s, -10, 3.2, ['#ff7a9a', '#fff1a8', '#ffffff'][i % 3]); }
    },
    soft(g, p, t) { const w = p.w / 2; g.beginPath(); g.moveTo(-w, 6); g.quadraticCurveTo(-w * .5, 40, 0, 48); g.quadraticCurveTo(w * .5, 40, w, 6); g.closePath(); ink(g, 5); g.fillStyle = vgrad(g, 0, 48, '#a58a78', '#4b6373'); g.fill(); rr(g, -w - 2, 0, p.w + 4, 13, 6); ink(g, 5); g.fillStyle = vgrad(g, 0, 13, '#b6ea74', '#46a566'); g.fill(); for (const s of [-1, 1]) { const x = s * (w - 24), y = 40 + Math.sin(t * .05 + s) * 2; line(g, [[x, 12], [x, y - 12]], INK, 2.4); ball(g, x, y, 9, '#ff9a52', 11); glow(g, x, y, 42, '#ffc45c', .7); } },
  },
  {
    id: 'skyhook', name: 'SKYHOOK FOUNDRY', rim: '#ff7a3d', accent: '#ff9a45', hw: 455,
    sky: sky([[0, '#070b1e'], [.45, '#152347'], [.75, '#4a2c55'], [1, '#c2503a']]),
    plats: () => [{ x: 0, y: 0, w: 910, main: 1, depth: 130 }, { x: -270, y: -160, w: 200, mv: t => [-270, -160 + Math.sin(t * .015) * 62], chain: 1 }, { x: 270, y: -160, w: 200, mv: t => [270, -160 - Math.sin(t * .015) * 62], chain: 1 }],
    layers: () => { const r = seeded(4242); return [
      { p: .04, c: layer(2600, 1100, g => { for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(210,225,255,${.15 + r() * .75})`; const s = r() * 1.9 + .4; g.fillRect(r() * 2600 - 1300, r() * 700 - 560, s, s); } const q = g.createRadialGradient(-330, -190, 0, -330, -190, 330); q.addColorStop(0, 'rgba(226,236,255,1)'); q.addColorStop(.235, 'rgba(206,220,250,1)'); q.addColorStop(.25, 'rgba(140,170,240,.35)'); q.addColorStop(1, 'rgba(100,130,230,0)'); g.fillStyle = q; g.fillRect(-700, -550, 760, 760); g.fillStyle = 'rgba(150,168,210,.5)'; for (const [x, y, s] of [[-352, -208, 17], [-306, -170, 12], [-330, -238, 8]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } for (let i = 0; i < 9; i++) cloudBank(g, r, r() * 2400 - 1200, 80 + r() * 300, 520, i % 2 ? '#a8453f' : '#3a2c5e'); }) },
      { p: .14, c: layer(2800, 1200, g => { for (let x = -1400; x < 1400;) { const w = 50 + r() * 110, h = 90 + r() * 260; g.fillStyle = vgrad(g, 300 - h, 520, '#1b2547', '#76384a'); g.fillRect(x, 300 - h, w, 900); if (r() < .4) { g.fillRect(x + w * .35, 300 - h - 100, 18, 110); cloudBank(g, r, x + w * .35 + 40, 300 - h - 125, 180, '#6b4560', 10); } for (let i = 0; i < 9; i++) if (r() < .5) { g.fillStyle = 'rgba(255,170,80,.8)'; g.fillRect(x + 8 + r() * (w - 20), 312 - h + r() * h, 5, 5); } x += w + 6; } }) },
      { p: .32, c: layer(2800, 1400, g => { const crane = (x, s, d) => { g.save(); g.translate(x, 420); g.scale(s * d, s); g.strokeStyle = '#121a35'; g.fillStyle = '#121a35'; g.lineWidth = 11; g.strokeRect(-26, -590, 52, 900); g.lineWidth = 5; for (let y = -590; y < 300; y += 52) { g.beginPath(); g.moveTo(-26, y); g.lineTo(26, y + 52); g.moveTo(26, y); g.lineTo(-26, y + 52); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(-150, -600); g.lineTo(430, -600); g.lineTo(0, -690); g.closePath(); g.stroke(); g.lineWidth = 4; for (let k = 40; k < 420; k += 46) { g.beginPath(); g.moveTo(k, -600); g.lineTo(k - 20, -690 + k * .21); g.stroke(); } g.fillRect(-190, -610, 66, 74); g.fillRect(-40, -640, 80, 52); g.lineWidth = 4; g.beginPath(); g.moveTo(350, -600); g.lineTo(350, -390); g.stroke(); g.fillRect(320, -390, 60, 40); g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(0, -696, 8, 0, TAU); g.fill(); g.restore(); }; crane(-690, 1, 1); crane(760, 1.12, -1); crane(-130, .62, 1); }) },
      { p: .62, c: layer(2200, 1300, g => { for (const [x, w, h] of [[-640, 260, 330], [600, 300, 380], [-60, 420, 170]]) { g.fillStyle = vgrad(g, 260 - h, 700, '#1e2745', '#0b0e1f'); g.fillRect(x - w / 2, 260 - h, w, 900); g.fillStyle = '#2b3761'; g.fillRect(x - w / 2 - 10, 260 - h, w + 20, 18); for (let i = 0; i < 4; i++) { const px = x - w * .34 + i * w * .23, q = g.createLinearGradient(0, 300 - h, 0, 400 - h); q.addColorStop(0, '#ffd27a'); q.addColorStop(1, '#ff5a26'); g.fillStyle = q; rr(g, px - 13, 306 - h, 26, 76, 6); g.fill(); const o = g.createRadialGradient(px, 344 - h, 0, px, 344 - h, 100); o.addColorStop(0, 'rgba(255,140,50,.38)'); o.addColorStop(1, 'rgba(255,90,30,0)'); g.fillStyle = o; g.fillRect(px - 100, 244 - h, 200, 200); } } }) },
    ]; },
    mote: t => t % 3 === 0 && { x: rand(-900, 900), y: rand(250, 480), vx: rand(-.6, .6), vy: rand(-3.6, -1.4), c: pick(['#ff9a45', '#ff5a26', '#ffd27a']), size: 3.4, life: 200, drag: 1, a: .8 },
    main(g, p, t) {
      const w = p.w / 2;
      g.beginPath(); g.moveTo(-w + 6, 24); g.lineTo(-w + 40, 104); g.lineTo(-240, 122); g.lineTo(-180, 190); g.lineTo(180, 190); g.lineTo(240, 122); g.lineTo(w - 40, 104); g.lineTo(w - 6, 24); g.closePath(); ink(g, 6); g.fillStyle = vgrad(g, 0, 190, '#4c5c86', '#141a30'); g.fill();
      g.strokeStyle = '#141a30'; g.lineWidth = 7; for (let x = -w + 60; x < w - 60; x += 72) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 36, 96); g.lineTo(x + 72, 34); g.stroke(); }
      for (let i = -2; i <= 2; i++) { const x = i * 72, k = .6 + Math.sin(t * .06 + i) * .3; rr(g, x - 25, 134, 50, 34, 6); ink(g, 5); g.fillStyle = mix('#ff5a26', '#ffd27a', Math.round(k * 10) / 10); g.fill(); glow(g, x, 151, 78, '#ff7a2e', .7 * k); }
      for (const x of [-w + 74, w - 74]) for (let y = 104; y < 660; y += 30) { g.beginPath(); g.ellipse(x, y + 15, (y / 30 | 0) % 2 ? 9 : 4, 18, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#6c7a9e'; g.lineWidth = 4.5; g.stroke(); }
      rr(g, -w - 6, 0, p.w + 12, 28, 5); ink(g, 6); g.fillStyle = vgrad(g, 0, 28, '#c3cfe6', '#5a6a94'); g.fill();
      g.save(); rr(g, -w - 4, 14, p.w + 8, 12, 3); g.clip(); g.fillStyle = '#f0a83a'; g.fillRect(-w - 6, 14, p.w + 12, 12); g.fillStyle = '#231c30'; for (let x = -w - 20; x < w + 20; x += 34) { g.beginPath(); g.moveTo(x, 26); g.lineTo(x + 12, 14); g.lineTo(x + 28, 14); g.lineTo(x + 16, 26); g.fill(); } g.restore();
    },
    soft(g, p) { const w = p.w / 2; for (const s of [-1, 1]) for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(s * (w - 14), -10 - i * 22, i % 2 ? 6 : 3, 13, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 6.5; g.stroke(); g.strokeStyle = '#6c7a9e'; g.lineWidth = 3; g.stroke(); } rr(g, -w, 0, p.w, 17, 4); ink(g, 5); g.fillStyle = vgrad(g, 0, 17, '#c3cfe6', '#4c5c86'); g.fill(); g.fillStyle = '#f0a83a'; g.fillRect(-w + 5, 10, p.w - 10, 4); glow(g, 0, 22, 84, '#ff7a2e', .35); },
  },
];

const Stage = {
  cache: {},
  get(s) { return this.cache[s.id] || (this.cache[s.id] = s.layers()); },
  back(g, s, W, H, cam) {
    s.sky(g, W, H);
    for (const l of this.get(s)) { const z = lerp(1.02, cam.z, l.p); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cam.x * l.p, -(cam.y + 130) * l.p - 20); g.drawImage(l.c, -l.c.w / 2, -l.c.h / 2, l.c.w, l.c.h); g.restore(); }
  },
  thumb(s, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), z = w / 1280; g.scale(z, z); const cam = { x: 0, y: -130, z: .82 }; this.back(g, s, 1280, h / z, cam); g.translate(640, h / z / 2); g.scale(.82, .82); g.translate(0, 130); for (const p of s.plats()) { g.save(); const q = p.mv ? p.mv(90) : [p.x, p.y]; g.translate(q[0], q[1]); (p.main ? s.main : s.soft).call(s, g, p, 0); g.restore(); } return c; },
};
