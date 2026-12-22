'use strict';
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const canvas = $('#game'), G = canvas.getContext('2d', { alpha: false });
const FONT = 'Bahnschrift, "DIN Alternate", "Segoe UI", sans-serif';

// The game world is always 720 units tall; width follows the window shape.
const View = { w: 1280, h: 720, k: 1 };
const bloomC = document.createElement('canvas'), bloomG = bloomC.getContext('2d');
const CAN_BLOOM = typeof bloomG.filter === 'string';   // Safari has no canvas filters
function resize() {
  if (!innerWidth || !innerHeight) return;   // in a frame that is not on screen yet
  const r = Math.min(devicePixelRatio || 1, 2), cap = Math.min(1, (Touch.on ? 780 : 1440) / (innerHeight * r));
  canvas.width = Math.round(innerWidth * r * cap); canvas.height = Math.round(innerHeight * r * cap);
  View.k = canvas.height / 720; View.w = canvas.width / View.k; bloomC.width = Math.round(View.w / 4); bloomC.height = 180;
}
addEventListener('resize', resize); resize();

const UI = {
  screen: 'title', bloom: true, calm: false, simple: true, items: true, events: true, teams: false, mode: 'versus', paused: false, sel: 0,
  slots: [{ kind: 'human', hero: 0, team: 0 }, { kind: 'cpu', hero: 1, team: 1 }, { kind: 'off', hero: 3, team: 0 }, { kind: 'off', hero: 5, team: 1 }], stage: 0, level: 2, stocks: 3,
  load() { try { const s = JSON.parse(localStorage.getItem('rooftop-knockout') || localStorage.getItem('zenith') || '{}'); for (const k of ['bloom', 'calm', 'simple', 'items', 'events', 'teams', 'stage', 'level', 'stocks']) if (k in s) this[k] = s[k]; if (Array.isArray(s.slots) && s.slots.length === 4 && s.slots.every(q => q.hero === -1 || Progress.playable(q.hero))) this.slots = s.slots.map((q, i) => ({ team: i % 2, ...q })); if (s.talk === false) Snd.talk = false; if (s.muted) Snd.muted = true; } catch { /* first run */ } if (!STAGES[this.stage] || !Progress.stage(STAGES[this.stage])) this.stage = 0; },
  save() { try { localStorage.setItem('rooftop-knockout', JSON.stringify({ bloom: this.bloom, calm: this.calm, simple: this.simple, items: this.items, events: this.events, teams: this.teams, talk: Snd.talk, stage: this.stage, level: this.level, stocks: this.stocks, slots: this.slots, muted: Snd.muted })); } catch { /* storage is optional */ } },
  show(id) {
    this.screen = id; document.body.dataset.screen = id; if (Touch.on) Touch.release(); for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
    Snd.musicOn = id === 'fight' || id === 'pause' ? M.stage.id : 'menu';
    const f = document.querySelector('#' + id + ' [data-first]'); if (f) f.focus();
  },
  attract() { M.begin({ demo: true, stage: Math.random() * 3 | 0, level: 4, stocks: 9, slots: Progress.roster().sort(() => Math.random() - .5).slice(0, 3).map(hero => ({ hero })) }); },
  title() { Arcade.on = false; this.paused = false; this.attract(); this.show('title'); },
  select(mode) { this.paused = false; if (typeof mode === 'string') this.mode = mode; document.body.dataset.mode = this.mode; if (this.mode !== 'versus') { this.sel = 0; this.slots[0].kind = 'human'; } $('#selTitle').textContent = { versus: 'Choose your fighters', arcade: 'Arcade: choose your hero', practice: 'Practice: choose your hero' }[this.mode]; $('#go').textContent = this.mode === 'versus' ? 'FIGHT' : 'START'; if (!M.demo) this.attract(); this.show('select'); this.shownInfo = null; this.refresh(); },
  launch(cfg) { this.save(); this.paused = false; document.activeElement && document.activeElement.blur(); document.body.dataset.mode = cfg.practice ? 'practice' : cfg.arcade ? 'arcade' : 'versus'; M.begin(cfg); this.show('fight'); Keys.latch.clear(); },
  again() { this.launch(M.cfg); if (M.cfg.practice) Practice.apply(); },
  fight() {
    if (this.mode === 'arcade') { this.save(); Arcade.start(this.slots[0].hero); return; } if (this.mode === 'practice') { Practice.start(this.slots[0].hero); return; }
    const slots = this.slots.filter(s => s.kind !== 'off').map(s => { const hero = s.hero < 0 ? pick(Progress.roster()) : s.hero, k = Progress.look(HEROES[hero].id), me = s.kind === 'human'; return { hero, human: me, team: s.team, style: me ? k.style : 0, outfit: me ? k.o : 'none' }; });
    if (slots.length < 2 || (this.teams && new Set(slots.map(s => s.team)).size < 2)) return; this.launch({ slots, stage: this.stage, level: this.level, stocks: this.stocks, teams: this.teams, items: this.items, events: this.events });
  },
  pause(on) { if (this.screen !== 'fight' && this.screen !== 'pause') return; this.paused = on; this.show(on ? 'pause' : 'fight'); if (!on) document.activeElement.blur(); },
  results() {
    const mine = M.fighters.find(f => f.human >= 0 && f.team === M.winner.team); if (M.cfg.arcade) { Arcade.done(!!mine); return; }
    $('#unlocks').innerHTML = unlockHtml(mine ? Progress.won(mine.def.id) : []); Snd.say(M.cfg.teams ? ['red', 'blue'][M.winner.team] : 'win-' + M.winner.def.id);
    const w = M.winner, box = $('#podium'); $('#winner').textContent = w.def.name; $('#winner').style.color = w.def.col; $('#winTag').textContent = M.cfg.teams ? ['RED', 'BLUE'][w.team] + ' TEAM WINS' : w.tag + ' WINS'; if (M.cfg.teams) $('#winner').textContent = M.fighters.filter(f => f.team === w.team).map(f => f.def.name).join(' & '); $('#winner').classList.toggle('two', !!M.cfg.teams);
    box.innerHTML = ''; for (const f of [...M.fighters].sort((a, b) => b.stocks - a.stocks || b.kos - a.kos)) { const r = el('div', 'row', `<b style="color:${f.tint}">${f.tag}</b><i>${f.def.name}</i><span><em>${f.kos}</em> KOs</span><span><em>${f.falls}</em> falls</span><span><em>${Math.round(f.dealt)}</em> damage</span>`); r.prepend(f.portrait); box.append(r); }
    $('#results [data-share]').hidden = !M.fighters.some(f => f.human >= 0); this.show('results');
  },
  // ── fighter select ──
  build() {
    const grid = $('#roster'); HEROES.forEach((h, i) => { if (h.boss) return; const b = el('button', 'hero', `<canvas width="220" height="230"></canvas><b>${h.name}</b><small>${h.role}</small>`); b.style.setProperty('--c', h.col); if (!i) b.dataset.first = 1; b.onclick = () => { if (!Progress.playable(i)) { Snd.play('guard'); this.info(i); return; } this.slots[this.sel].hero = i; Snd.play('ui'); this.refresh(); }; b.onfocus = b.onmouseenter = () => { if (!Touch.on) this.info(i); }; grid.append(b); const f = new Fighter(h, 0, 0); f.live = false; f.tick = i * 13; b._f = f; b._g = b.querySelector('canvas').getContext('2d'); });
    this.cards = [...grid.children]; const rnd = this.rnd = el('button', 'hero random', '<strong>?</strong><b>RANDOM</b><small>Surprise me</small>'); rnd.style.setProperty('--c', '#ffd24a'); rnd.onclick = () => { this.slots[this.sel].hero = -1; Snd.play('ui'); this.refresh(); }; rnd.onfocus = rnd.onmouseenter = () => { if (!Touch.on) this.info(-1); }; grid.append(rnd); const wd = el('button', 'hero random', '<strong class="hang"></strong><b>WARDROBE</b><small>Colors & outfits</small>'); wd.style.setProperty('--c', '#ff9cc8'); wd.onclick = () => { Snd.play('ui'); this.wardrobe(Math.max(0, this.slots[this.sel].hero)); }; grid.append(wd); const sb = $('#slots');
    this.slots.forEach((s, i) => { const d = el('div', 'slot'); d.style.setProperty('--c', SLOT_COL[i]); const p = el('button', 'pick', '<canvas width="96" height="96"></canvas><span></span>'), k = el('button', 'kind'); p.onclick = () => { this.sel = i; if (this.slots[i].kind === 'off') this.slots[i].kind = 'cpu'; Snd.play('ui'); this.refresh(); }; k.onclick = () => { const o = i === 0 ? ['human', 'cpu'] : (i === 1 ? ['cpu', 'human'] : ['off', 'cpu', 'human']).filter(k => k !== 'human' || !Touch.on || getPads().length), q = this.slots[i]; q.kind = o[(o.indexOf(q.kind) + 1) % o.length]; if (q.kind !== 'off') this.sel = i; Snd.play('ui'); this.refresh(); }; const tm = el('button', 'kind team'); tm.onclick = () => { this.slots[i].team ^= 1; Snd.play('ui'); this.refresh(); }; d.append(p, k, tm); sb.append(d); });
    const st = $('#stages'); STAGES.forEach((s, i) => { const b = el('button', 'stage', `<span>${s.name}</span>`); b.prepend(Stage.thumb(s, 208, 104)); b.onclick = () => { if (!Progress.stage(s)) { Snd.play('guard'); return; } this.stage = i; Snd.play('ui'); this.refresh(); }; st.append(b); });
    const opt = (id, arr, key) => { const r = $(id); arr.forEach(([v, n]) => { const b = el('button', 'opt', n); b._v = v; b.onclick = () => { this[key] = v; Snd.play('ui'); this.refresh(); }; r.append(b); }); r._key = key; };
    opt('#levels', [[1, 'Easy'], [2, 'Normal'], [3, 'Hard'], [4, 'Expert']], 'level'); opt('#stocks', [[1, '1'], [2, '2'], [3, '3'], [5, '5']], 'stocks');
    this.info(this.slots[0].hero);
  },
  info(i) { if (this.shownInfo === i) return; this.shownInfo = i; if (i >= 0 && !Progress.playable(i)) { $('#info').innerHTML = `<h3>? ? ?</h3><p>Something is waiting on an empty rooftop.</p><p>Beat arcade mode with two different heroes to meet them. (${Progress.cleared()} of 2)</p>`; return; } if (i < 0) { $('#info').innerHTML = '<h3 style="color:#ffd24a">RANDOM</h3><p>Picks a different surprise hero every match.</p>'; return; } const h = HEROES[i], n = h.specials; $('#info').innerHTML = `<h3 style="color:${h.col}">${h.name}</h3><p>${h.blurb}</p><p class="sp">${Touch.on ? `<b>Specials:</b> ${n.join(', ')}` : this.simple ? `<kbd>F</kbd> Attack &nbsp; <kbd>E</kbd> Special: ${n.join(', ')}` : `<kbd>E</kbd> ${n[0]} &nbsp; <kbd>← → + E</kbd> ${n[1]} &nbsp; <kbd>W + E</kbd> ${n[2]}`}</p><p class="sig" style="--c:${h.col}"><b>${h.sigName}</b>${h.sigText}</p>`; },
  refresh() {
    [...$('#slots').children].forEach((d, i) => { const s = this.slots[i], off = s.kind === 'off'; d.classList.toggle('off', off); d.style.setProperty('--c', this.teams ? TEAM_COL[s.team] : SLOT_COL[i]); d.querySelector('.team').textContent = ['Red team', 'Blue team'][s.team]; d.classList.toggle('sel', i === this.sel); const c = d.querySelector('canvas').getContext('2d'); c.clearRect(0, 0, 96, 96); if (!off && s.hero < 0) { c.font = `700 72px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#ffd24a'; c.fillText('?', 48, 74); } else if (!off) c.drawImage(portrait(this.cards[s.hero]._f, 96), 0, 0); d.querySelector('span').textContent = off ? 'Empty' : s.hero < 0 ? 'RANDOM' : HEROES[s.hero].name; const hn = this.slots.slice(0, i + 1).filter(q => q.kind === 'human').length; d.querySelector('.kind').textContent = off ? '+ Add' : s.kind === 'cpu' ? 'Computer' : 'Player ' + hn; });
    this.cards.forEach((b, i) => { const lock = !Progress.playable(i); b.classList.toggle('locked', lock); b.querySelector('b').textContent = lock ? '? ? ?' : HEROES[i].name; b.querySelector('small').textContent = lock ? 'Locked' : HEROES[i].role; if (b._lock !== lock) { b._lock = lock; b._drawn = false; } b._f.wearNow(Progress.look(HEROES[i].id)); }); this.cards.forEach((b, i) => b.classList.toggle('sel', this.slots[this.sel].hero === i)); this.rnd.classList.toggle('sel', this.slots[this.sel].hero < 0); [...$('#stages').children].forEach((b, i) => { const ok = Progress.stage(STAGES[i]); b.classList.toggle('sel', i === this.stage); b.classList.toggle('locked', !ok); b.querySelector('span').textContent = ok ? STAGES[i].name : 'Beat arcade to unlock'; }); document.body.classList.toggle('teams', this.teams);
    for (const id of ['#levels', '#stocks']) for (const b of $(id).children) if (b._v !== undefined) b.classList.toggle('sel', this[$(id)._key] === b._v);
    this.info(this.slots[this.sel].hero); const n = this.slots.filter(s => s.kind !== 'off').length; $('#go').disabled = this.mode === 'versus' && (n < 2 || (this.teams && new Set(this.slots.filter(s => s.kind !== 'off').map(s => s.team)).size < 2));
    document.body.classList.toggle('simple', this.simple);
    for (const b of document.querySelectorAll('[data-t]')) { const k = b.dataset.t; if (k === 'simple') { b.textContent = 'Controls: ' + (this.simple ? 'Simple' : 'Classic'); continue; } if (['items', 'events', 'teams'].includes(k)) { b.classList.toggle('sel', this[k]); continue; } const on = k === 'talk' ? Snd.talk : k === 'sound' ? !Snd.muted : k === 'bloom' ? this.bloom : !this.calm; b.textContent = { sound: 'Sound', talk: 'Announcer', bloom: 'Glow effects', calm: 'Screen shake & flash' }[k] + ': ' + (on ? 'On' : 'Off'); }
    this.save();
  },
  previews() { // the living cards on the select screen
    if (this.screen === 'story' || this.screen === 'wardrobe') { this.act(); return; } if (this.screen !== 'select') return;
    for (const b of this.cards) {
      const f = b._f, g = b._g, hot = (!Touch.on && b.matches(':hover')) || b === document.activeElement || b.classList.contains('sel'); if (!hot && b._drawn && (Touch.on || (b._n = (b._n || 0) + 1) % 2)) continue; b._drawn = true; f.t++; for (const k of POSE_KEYS) f.ppose[k] = f.pose[k]; f.pfv = f.fv; f.pspin = f.spin;
      if (f.state === 'attack') { if (++f.mt > f.move.dur) { f.move = null; f.set('free'); } } else if (hot && f.t % 95 === 40) { f.move = f.def.moves[pick(['side', 'up', 'jab', 'down'])]; f.mt = 0; f.hitMap = new Map(); f.state = 'attack'; }
      f.animate(1); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 220, 230); g.translate(102, 208); g.scale(1.42, 1.42); g.fillStyle = 'rgba(8,4,24,.45)'; g.beginPath(); g.ellipse(0, 2, 40, 7, 0, 0, TAU); g.fill(); f.draw(g, 1); if (b._lock) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#1a1230'; g.fillRect(0, 0, 220, 230); g.globalCompositeOperation = 'source-over'; }
    }
  },
  // ── big animated heroes for the story and wardrobe screens ──
  cast(list) { this.actors = list.map(([i, side, st]) => { const h = HEROES[i], f = new Fighter(h, 0, 0); f.live = false; if (!h.boss && !side) f.wearNow(Progress.look(h.id)); if (side) f.dir = f.fv = f.pfv = -1; if (st) f.set(st); f.side = side; return f; }); },
  act() {
    const c = $(this.screen === 'story' ? '#sArt' : '#wArt'), g = c.getContext('2d'), A = this.actors || [], n = A.length; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    A.forEach((f, i) => {
      f.t++; f.st++; for (const k of POSE_KEYS) f.ppose[k] = f.pose[k]; f.pfv = f.fv; f.pspin = f.spin; if (f.state === 'free' && f.t % 210 === 60 + i * 50) f.set('taunt'); if (f.state === 'taunt' && f.st > 90) f.set('free'); f.animate(1);
      const z = (f.def.boss ? 1.75 : n > 2 ? 2 : n > 1 ? 2.3 : 3) * c.height / 460, x = c.width * (n === 1 ? .47 : (i + .5) / n); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, c.height * .9); g.scale(z, z); g.fillStyle = 'rgba(8,4,24,.5)'; g.beginPath(); g.ellipse(0, 3, 42 * f.def.scale, 7, 0, 0, TAU); g.fill(); f.draw(g, 1);
    });
  },
  wardrobe(i) {
    if (i < 0 || !Progress.playable(i)) i = 0; this.wHero = i; const h = HEROES[i], k = Progress.look(h.id), set = o => { Progress.d.pick[h.id] = { c: k.c, o: k.o, ...o }; Progress.save(); Snd.play('ui'); this.wardrobe(i); };
    $('#wName').textContent = h.name; $('#wName').style.color = h.col; $('#wStats').textContent = `${Progress.d.wins[h.id] || 0} wins with ${h.name.toLowerCase().replace(/^./, c => c.toUpperCase())}  ·  ${Progress.d.total} wins in total  ·  arcade beaten with ${Progress.cleared()}`; $('#wHint').textContent = '';
    const row = (id, list) => { const r = $(id); r.innerHTML = ''; for (const [name, ok, on, hint, fn] of list) { const b = el('button', 'opt' + (on ? ' sel' : '') + (ok ? '' : ' locked'), ok ? name : name + '<small>Locked</small>'); b.onclick = () => { if (ok) fn(); else { Snd.play('guard'); $('#wHint').textContent = hint + ' to unlock ' + name + '.'; } }; r.append(b); } };
    row('#wColors', COLORS.map((c, n) => [c.name, Progress.color(h.id, n), k.c === n, Progress.colorHint[n], () => set({ c: n })])); row('#wOutfits', Object.keys(OUTFITS).map(o => [OUTFITS[o].name, Progress.outfit(o), k.o === o, Progress.outfitHint[o], () => set({ o })]));
    this.cast([[i, 0]]); if (this.screen !== 'wardrobe') { if (!M.demo) this.attract(); this.show('wardrobe'); }
  },
  turn(d) { const R = Progress.roster(); this.wardrobe(R[(R.indexOf(this.wHero) + d + R.length) % R.length]); Snd.play('ui'); },
};

// ── In-fight display ────────────────────────────────────────────────────────
function skewBox(g, x, y, w, h, s) { g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + w + s, y); g.lineTo(x + w - s, y + h); g.lineTo(x - s, y + h); g.closePath(); }
function pctColor(p) { const S = [[0, '#ffffff'], [40, '#ffe27a'], [90, '#ff9a3c'], [140, '#ff4438'], [220, '#c01640']]; for (let i = 1; i < S.length; i++) if (p < S[i][0]) return mix(S[i - 1][1], S[i][1], Math.round((p - S[i - 1][0]) / (S[i][0] - S[i - 1][0]) * 12) / 12); return S[4][1]; }
function hud(g, W, H) {
  const A = M.fighters, n = A.length, top = Touch.on, zoom = top ? (n < 4 ? 1.3 : 1.08) : 1;   // phones: along the top, clear of your thumbs
  if (top) { g.save(); g.translate(W / 2, 0); g.scale(zoom, zoom); g.translate(-W / 2, 0); }
  const bw = 236, gap = Math.min(28, (W - 40 - n * bw) / n), x0 = W / 2 - (n * bw + (n - 1) * gap) / 2;
  g.textBaseline = 'alphabetic';
  A.forEach((f, i) => {
    const x = x0 + i * (bw + gap), y = top ? 15 : H - 108, c = f.tint; g.globalAlpha = f.live ? 1 : .35;
    skewBox(g, x, y + 14, bw, 72, 9); g.fillStyle = 'rgba(14,8,34,.74)'; g.fill(); skewBox(g, x - 4, y + 14, 7, 72, 9); g.fillStyle = c; g.fill();
    g.drawImage(f.portrait, x + 2, y - 6, 88, 88);
    const s = f.flash > 0 ? rand(-3, 3) : 0; g.textAlign = 'right'; g.font = `700 50px ${FONT}`; g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'round'; const txt = Math.round(f.shown) + '%'; g.strokeText(txt, x + bw - 14 + s, y + 58 + s); g.fillStyle = pctColor(f.shown); g.fillText(txt, x + bw - 14 + s, y + 58 + s);
    g.textAlign = 'left'; g.font = `600 16px ${FONT}`; g.fillStyle = '#ffffff'; g.fillText(f.def.name, x + 90, y + 78, bw - 108 - (M.cfg.practice ? 0 : Math.min(5, f.stocks) * 12));
    for (let k = 0; k < (M.cfg.practice ? 0 : Math.min(5, f.stocks)); k++) { g.beginPath(); g.arc(x + bw - 16 - k * 12, y + 73, 4.5, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    const full = f.meter >= 100; skewBox(g, x - 2, y + 90, bw, 9, 1.5); g.fillStyle = 'rgba(14,8,34,.8)'; g.fill(); if (f.meter > 1) { skewBox(g, x - 2, y + 90, bw * f.meter / 100, 9, 1.5); g.fillStyle = full ? (M.tick % 16 < 8 ? '#ffffff' : f.def.col) : f.def.col; g.fill(); }
    if (full && f.live && f.human >= 0 && !(top && M.banner)) { const key = getPads().length && f.human >= Math.max(0, M.humans - getPads().length) ? (UI.simple ? 'B' : 'Y') : (UI.simple ? ['E', 'L'] : ['T', 'O'])[f.human] || 'Y'; g.font = `700 16px ${FONT}`; g.textAlign = 'center'; g.lineWidth = 5; const say = (Touch.on && !getPads().length ? 'TAP ' + (UI.simple ? 'SPECIAL' : 'SIGNATURE') : 'PRESS ' + key) + ': ' + f.def.sigName, ty = top ? y + 118 : y - 12; g.strokeText(say, x + bw / 2, ty); g.fillStyle = f.def.col; g.fillText(say, x + bw / 2, ty); }
  });
  g.globalAlpha = 1; if (top) g.restore(); const b = M.banner;
  if (M.note && !b) { const q = M.note, a = Math.min(1, q.t / 12, (100 - q.t) / 8 + .2); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = `700 30px ${FONT}`; const w = g.measureText(q.s).width + 60, y = H * (top ? .36 : .16); skewBox(g, W / 2 - w / 2, y - 30, w, 44, 8); g.fillStyle = 'rgba(12,6,30,.84)'; g.fill(); g.fillStyle = M.stage.accent; g.fillText(q.s, W / 2, y + 3); g.restore(); }
  if (b) { const k = easeOut(Math.min(1, b.t / 9)), o = Math.min(1, (b.max - b.t) / 9), y = H * (M.phase === 'over' ? .36 : top ? .34 : .25); g.save(); g.globalAlpha = o; g.translate(W / 2, y); g.transform(1, 0, -.22, 1, 0, 0); g.fillStyle = 'rgba(12,6,30,.86)'; g.fillRect(-W, -50, W * 2 * k, 100); g.fillStyle = b.c; g.fillRect(-W, -56, W * 2 * k, 6); g.fillRect(W - W * 2 * k, 50, W * 2 * k, 6); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = `700 60px ${FONT}`; g.fillText(b.a, (1 - k) * -500 + b.t * .4, 26); g.font = `600 17px ${FONT}`; g.fillStyle = b.c; g.fillText(b.b, (1 - k) * 500 - b.t * .4, -25); g.restore(); }
  if (M.phase === 'count' || (M.phase === 'play' && M.pt === 0 && M.tick < 165)) { const go = M.phase === 'play', q = go ? (M.tick - 120) / 45 : (M.pt % 40) / 40, t = go ? 'FIGHT!' : 3 - (M.pt / 40 | 0); if (go || M.pt < 120) { g.save(); g.translate(W / 2, H * .42); const z = 1.5 - easeOut(Math.min(1, q * 2.4)) * .5; g.scale(z, z); g.globalAlpha = 1 - Math.max(0, q - .6) * 2.5; g.textAlign = 'center'; g.font = `700 130px ${FONT}`; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText(t, 0, 44); g.fillStyle = go ? '#ffd24a' : '#ffffff'; g.fillText(t, 0, 44); g.restore(); } }
}

let vign = null;
function render(al) {
  const g = G, W = View.w, H = View.h; g.setTransform(View.k, 0, 0, View.k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; M.draw(g, W, H, al);
  if (UI.bloom && CAN_BLOOM) { bloomG.globalCompositeOperation = 'copy'; bloomG.filter = 'brightness(.62) contrast(2.3) blur(4px)'; bloomG.drawImage(canvas, 0, 0, bloomC.width, bloomC.height); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34; g.imageSmoothingQuality = 'high'; g.drawImage(bloomC, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (!vign || vign.w !== W) { vign = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .72); vign.addColorStop(0, 'rgba(8,3,26,0)'); vign.addColorStop(1, 'rgba(8,3,26,.55)'); vign.w = W; } g.fillStyle = vign; g.fillRect(0, 0, W, H);
  if (UI.screen === 'fight' || UI.screen === 'pause') hud(g, W, H);
}

// ── Main loop: 60 simulation ticks a second, drawn at the screen's own rate ──
let lastT = performance.now(), acc = 0, prevW = 0, padPrev = {};
function tick() { if (!UI.paused) { M.step(); if (M.phase === 'over' && UI.screen === 'fight' && M.pt > (M.winner.state === 'win' ? 270 : 330)) UI.results(); } UI.previews(); }
function loop(now) {
  requestAnimationFrame(loop); acc += clamp(now - lastT, 0, 100); lastT = now; padMenu(); const S = 1000 / 60; let n = 0;
  while (acc >= S && n++ < 5) { tick(); acc -= S; } if (n >= 5) acc = 0;
  render(UI.paused ? 1 : clamp(acc / S, 0, 1));   // frame clocks can step back a hair; time in the game never does
}
// Arrow keys and a gamepad can move around any menu.
function moveFocus(dx, dy) {
  const all = [...document.querySelectorAll('.screen.on button:not(:disabled)')]; if (!all.length) return; const c = document.activeElement; if (!all.includes(c)) { all[0].focus(); return; }
  const a = c.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9; for (const b of all) { if (b === c) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f < 6) continue; const d = f + s * 2.2; if (d < bs) { bs = d; best = b; } } if (best) { best.focus(); Snd.play('ui'); }
}
function padMenu() {
  const p = getPads()[0]; if (!p) return; const now = {}, b = i => p.buttons[i] && p.buttons[i].pressed; now.l = b(14) || p.axes[0] < -.6; now.r = b(15) || p.axes[0] > .6; now.u = b(12) || p.axes[1] < -.6; now.d = b(13) || p.axes[1] > .6; now.a = b(0); now.b = b(1); now.s = b(9); const hit = k => now[k] && !padPrev[k];
  if (hit('s')) { if (UI.screen === 'fight') UI.pause(true); else if (UI.screen === 'pause') UI.pause(false); else if (UI.screen === 'select') UI.fight(); }
  else if (UI.screen !== 'fight') { if (hit('l')) moveFocus(-1, 0); if (hit('r')) moveFocus(1, 0); if (hit('u')) moveFocus(0, -1); if (hit('d')) moveFocus(0, 1); if (hit('a')) document.activeElement.click(); if (hit('b') && UI.screen === 'select') UI.title(); }
  padPrev = now;
}
addEventListener('keydown', e => {
  Snd.init(); if (e.code === 'KeyM' && !e.repeat) { Snd.toggle(); UI.refresh(); }
  if (e.code === 'F11' && !window.desktop && SITE.fullscreenKey) { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); e.preventDefault(); }
  if ((e.code === 'Escape' || (e.code === 'KeyP' && ['fight', 'pause'].includes(UI.screen))) && !e.repeat) { if (UI.screen === 'fight') UI.pause(true); else if (UI.screen === 'pause') UI.pause(false); else if (UI.screen !== 'title') UI.title(); return; }
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (UI.screen === 'fight') { if (d || e.code === 'Space' || e.code === 'Enter') e.preventDefault(); } else if (d) { moveFocus(...d); e.preventDefault(); } else if (e.code === 'Space' && !e.target.closest?.('button, input')) e.preventDefault();
});
for (const n of ['pointerdown', 'touchend', 'click']) addEventListener(n, () => Snd.init());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (UI.screen === 'fight') UI.pause(true); if (Snd.ac) Snd.ac.suspend(); } else if (Snd.ac) Snd.ac.resume(); });
if (Touch.on) matchMedia('(orientation: portrait)').addEventListener('change', e => { if (e.matches && UI.screen === 'fight') UI.pause(true); });
addEventListener('blur', () => { if (UI.screen === 'fight' && M.phase === 'play') UI.pause(true); });

document.addEventListener('click', e => { const b = e.target.closest('[data-share]'); if (b) { Snd.play('ui'); Share.send(Share[b.dataset.share](), b); } });
document.body.classList.toggle('nolinks', !SITE.url); document.body.classList.toggle('nofs', !SITE.fullscreenKey);
let greeted = false;
document.addEventListener('click', e => { const b = e.target.closest('[data-go],[data-t]'); if (!b) return; Snd.play('ui'); if (!greeted && Snd.ac && !b.dataset.t) greeted = Snd.say('title');   // the first tap is when sound becomes available
  if (b.dataset.t) { if (b.dataset.t === 'sound') Snd.toggle(); else if (b.dataset.t === 'talk') { Snd.talk = !Snd.talk; if (Snd.talk) Snd.say('title'); } else UI[b.dataset.t] = !UI[b.dataset.t]; if (b.dataset.t === 'teams' && UI.teams) { UI.slots.forEach((s, i) => { if (s.kind === 'off') s.kind = 'cpu'; s.team = i < 2 ? 0 : 1; }); } if (b.dataset.t === 'simple' && M.cfg.practice) Practice.list(); UI.shownInfo = null; UI.refresh(); return; } ({ select: () => { Arcade.on = false; UI.select(); }, versus: () => UI.select('versus'), arcade: () => UI.select('arcade'), practice: () => UI.select('practice'), wardrobe: () => UI.wardrobe(Math.max(0, UI.slots[0].hero)), again: () => UI.again(), prev: () => UI.turn(-1), next: () => UI.turn(1), pdummy: () => Practice.click('dummy'), pfull: () => Practice.click('full'), pheal: () => Practice.click('heal'), preset: () => Practice.click('reset'), title: () => UI.title(), fight: () => UI.fight(), resume: () => UI.pause(false), help: () => UI.show('help'), settings: () => UI.show('settings'), pause: () => UI.pause(true), quit: () => window.close() })[b.dataset.go](); });
if (!window.desktop) for (const b of document.querySelectorAll('[data-go=quit]')) b.remove();
if (!CAN_BLOOM) for (const b of document.querySelectorAll('[data-t=bloom]')) b.remove();
// Installed on a phone, the game keeps its own copy so it works with no signal.
// Inside another site's frame it stays out of the way.
if (self === top && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1')) navigator.serviceWorker.register('sw.js').catch(() => {});
Progress.load(); UI.load(); UI.build();
{ const [y, m, d] = VERSION.date.split('-'); $('#version').textContent = `Version ${VERSION.n} · ${new Date(y, m - 1, d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`; } UI.refresh(); UI.title(); Share.open(); requestAnimationFrame(loop);
