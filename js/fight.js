'use strict';
const HOLD = { guard: { lean: .3, head: .1, af: 1.15, ae: 1.75, bf: 1.35, be: 1.6, tf: .55, kf: 1.2, tb: -.25, kb: .95 },
  crouch: { lean: .55, head: -.25, af: .6, ae: 1.7, bf: .7, be: 1.6, tf: 1.05, kf: 2.05, tb: .3, kb: 1.75 },
  up: { lean: .12, af: 1.9, ae: .9, bf: -.7, be: .9, tf: .95, kf: 1.5, tb: -.35, kb: .8, sx: .95 },
  fall: { lean: .1, af: 2.3, ae: .4, bf: -2, be: .3, tf: .45, kf: .8, tb: -.45, kb: .75 },
  hurt: { lean: -.55, head: -.35, af: 1.5, ae: .5, bf: 1.9, be: .4, tf: .7, kf: .5, tb: .1, kb: .7 },
  down: { lean: 0, af: 2.7, ae: .3, bf: 2.4, be: .3, tf: .15, kf: .1, tb: -.1, kb: .3 },
  ledge: { lean: .05, af: 2.95, ae: .1, bf: 2.8, be: .25, tf: .15, kf: .4, tb: -.2, kb: .5 },
  win: { lean: -.12, head: -.15, af: 2.9, ae: .15, bf: -.6, be: 1.7, tf: -.3, kf: .05, tb: .3, kb: .05 },
  cine: { lean: -.2, head: .1, af: .9, ae: 1.9, bf: -1, be: 1.2, tf: -.7, kf: .35, tb: .75, kb: .6 } };

class Fighter {
  constructor(def, slot = 0, hue = 0) {
    this.def = def; this.slot = slot; this.seed = Math.random() * 999 | 0; this.t = 0;
    this.c = {}; for (const k in def.c) this.c[k] = recolor(k, def.c[k], hue);
    this.outfit = 'none'; this.speedy = this.mallet = 0; this.team = slot; this.tint = SLOT_COL[slot]; this.bubble = null; this.hidden = false;
    this.x = this.px = 0; this.y = this.py = 0; this.vx = this.vy = 0; this.dir = 1; this.fv = this.pfv = 1;
    this.gnd = true; this.gv = this.pgv = 1; this.plat = null;
    this.state = 'free'; this.st = 0; this.move = null; this.mt = 0;
    this.pct = 0; this.shown = 0; this.meter = 0; this.sigT = 0; this.shield = 100; this.stocks = 3; this.kos = 0; this.dealt = 0; this.falls = 0;
    this.jumps = 0; this.upUsed = false; this.inv = 0; this.hs = 0; this.stun = 0; this.flash = 0; this.ghost = 0; this.drop = 0; this.ledgeCd = 0; this.airDodge = false;
    this.inp = newInput(); this.last = newInput(); this.buf = {}; this.ph = 0; this.spin = this.pspin = 0; this.spinV = 0; this.flip = 0; this.landT = 0;
    this.stance = { ...STANCE, ...def.stance }; this.pose = { ...this.stance }; this.ppose = { ...this.stance }; this.skel = newSkel(); this.rskel = newSkel();
    this.chains = def.look === undefined ? [] : def.chains.map(c => new Chain(c)); this.trail = []; this.tmp = {};
    solve(def.rig, this.pose, 1, this.skel);
  }
  get scale() { return this.def.scale * (this.size || 1); }      // Proof changes size mid-match
  wear(o) { this.outfit = o || 'none'; if (o === 'cape') { this.c._cape = '#d8344a'; this.chains.unshift(new Chain({ j: 'neck', ox: -7, oy: 2, n: 8, len: 9, w0: 8, w1: 15, col: '_cape', wave: .16, sway: .1, grav: .3 })); } return this; }
  wearNow(k) { for (const n in this.def.c) this.c[n] = recolor(n, this.def.c[n], k.style); if (this.outfit === 'cape' && k.o !== 'cape') this.chains.shift(); if (k.o !== this.outfit) this.wear(k.o); return this; }
  foes() { return M.fighters.filter(f => f !== this && f.team !== this.team && f.live && f.state !== 'dead' && f.state !== 'spawn'); }
  lerpPos(al = M.al || 0) { return { x: lerp(this.px, this.x, al), y: lerp(this.py, this.y, al) }; }
  world(lx, ly) {
    const p = this.pose, c = Math.cos(p.rot + this.spin), s = Math.sin(p.rot + this.spin), X = lx * p.sx, Y = ly / p.sx + 50, k = this.scale;
    return { x: this.x + (X * c - Y * s) * this.fv * k, y: this.y + (X * s + Y * c - 50) * k };
  }
  set(s) { this.state = s; this.st = 0; }
  endMove() { if (this.move) { if (this.move.end) this.move.end(this); this.move = null; if (this.pose.rot > PI) { this.pose.rot -= TAU; this.ppose.rot -= TAU; } } }
  start(m) { if (this.mallet > 0 && m.slot) m = { ...(m.slot === 'up' || m.slot === 'uair' ? MALLET.up : MALLET.side), air: !this.gnd }; this.beatMul = 1; if (this.def.beat && onBeat()) { this.beatMul = 1.35; noteFx(this, this.x + rand(-26, 26), this.y - 118); }
    this.endMove(); this.move = m; this.mt = 0; this.charge = 0; this.hitMap = new Map(); this.trail.length = 0; this.set('attack'); if (m.slot) Snd.play('whoosh', m.slot.startsWith('jab') ? 1.3 : .9); }
  shift(dx, dy) { this.x += dx; this.y += dy; this.px = this.x; this.py = this.y; }
  pull(ax, ay) { if (this.inv || this.state === 'ledge') return; this.vx += ax; if (!this.gnd || ay < -.4) { this.vy += ay; if (ay < -.4) this.gnd = false; } }
  // Sunder's star leaks as they take damage: 0 when fresh, 1 at 150%.
  leak() { return this.def.leaky ? clamp(this.pct / 150, 0, 1) : 0; }
  frozen() { return M.stop && M.stop.f !== this; }

  // ── taking a hit ──
  takeHit(by, h, dir, x, y, melee) {
    if (!this.live || this.inv > 0 || this.state === 'dead' || this.state === 'spawn' || by === this || M.phase !== 'play') return false;
    const d = h.d * (h.mul || 1) * (this.stone >= 1 ? .5 : 1) * (this.state === 'iced' ? 1.2 : 1);
    if (by && by.sigT <= 0) by.meter = Math.min(100, by.meter + d * 1.15);
    if (this.frozen()) {
      this.pct += d; by.dealt += d; this.flash = 5; const s = this.store || (this.store = { d: 0, b: 0, g: 0, a: h.a, dir }); s.d += d; s.b = Math.max(s.b, h.b); s.g = Math.max(s.g, h.g); s.a = h.a; s.dir = dir; s.by = by;
      FX.impact(x, y, d * .7, '#ffe59a', 0); Snd.play('tick'); return true;
    }
    if (this.state === 'guard' && !h.pierce) {
      this.shield -= d * 1.5 + 1.5; this.vx = dir * Math.min(9, 2 + d * .4); this.hs = 4; if (melee) by.hs = 4; Snd.play('guard'); FX.burst(7, x, y, { type: 'spark', c: ['#ffffff', M.stage.accent], s0: 2, s1: 8, life: 12, size: 2 });
      if (this.shield <= 0) { this.shield = 40; this.set('dizzy'); this.vy = -9; this.gnd = false; Snd.play('break'); FX.burst(26, this.x, this.y - 55, { type: 'shard', c: ['#ffffff', M.stage.accent], s0: 3, s1: 11, size: 8, g: .3, life: 40 }); M.shake = 10; }
      return true;
    }
    this.pct += d; by.dealt += d; if (!by.neutral) { this.lastBy = by; this.lastByT = 420; } if (this.sigT <= 0) this.meter = Math.min(100, this.meter + d * .75);
    this.flash = 6; const heavy = d >= 9;
    const m = this.move; if (m && m.armor && this.mt >= m.armor[0] && this.mt <= m.armor[1]) { FX.impact(x, y, d * .6, '#ffffff', 0); Snd.play('guard'); this.hs = 3; return true; }
    let k = Math.min(46, (h.b + this.pct * h.g * 1.5) * (100 / (this.def.stats.weight * (this.size || 1))) ** .75), a = h.a * PI / 180;
    if (this.def.hurt) this.def.hurt(this, d);
    if (this.stone >= 1 && k < 17 && !h.pierce) { FX.impact(x, y, d * .7, '#e9e4ff', 0); FX.burst(5, x, y, { type: 'shard', c: '#a3a0b4', s0: 2, s1: 6, g: .3, size: 5, life: 24 }); Snd.play('guard'); this.hs = 3; if (melee) by.hs = 6; return true; }   // Cornice, standing still
    if (this.def.tough && k < this.def.tough) { FX.impact(x, y, d * .6, '#ffffff', 0); Snd.play('hit', .7); this.hs = 2; if (melee) by.hs = 4; return true; }   // the boss shrugs off light hits
    let vx = Math.cos(a) * k * dir, vy = -Math.sin(a) * k;
    // directional influence: holding a direction bends the launch a little
    if (!h.soft) { const t = Math.atan2(vy, vx) + clamp((this.inp.y * Math.cos(Math.atan2(vy, vx)) - this.inp.x * Math.sin(Math.atan2(vy, vx))), -1, 1) * .2; vx = Math.cos(t) * k; vy = Math.sin(t) * k; }
    if (this.gnd && vy > 0) vy *= -.75;
    this.endMove(); this.vx = vx; this.vy = vy; if (vy < -.5) this.gnd = false;
    this.stun = Math.min(78, (h.soft ? 9 : 7) + k * 1.65); this.k = k; this.set('hurt'); if (Math.abs(vx) > 1) this.dir = -sign(vx);
    this.jumps = Math.max(this.jumps, 1); this.upUsed = false; this.airDodge = false;
    const stop = Math.min(15, 3 + d * .6 + (k > 22 ? 3 : 0)); this.hs = h.soft ? 2 : stop; if (melee) by.hs = stop;
    FX.impact(x, y, h.soft ? 3 : d + k * .15, by.move && by.move.col || by.def.col, Math.atan2(vy, vx));
    Snd.play(heavy ? 'heavy' : 'hit', rand(.9, 1.15)); if (heavy) M.shake = Math.max(M.shake, Math.min(20, k * .7));
    if (k > 27) { M.flash = Math.max(M.flash, .28); M.slow = Math.max(M.slow, 10); }
    return true;
  }
  release() { const s = this.store; if (!s) return; this.store = null; const p = this.pct; this.takeHit(s.by, { d: 1, a: 42, b: 6 + s.d * .13, g: Math.max(.06, s.g) }, s.dir, this.x, this.y - 55); this.pct = p; }

  // ── one simulation tick ──
  step(inp) {
    this.px = this.x; this.py = this.y; this.pfv = this.fv; this.pgv = this.gv; this.pspin = this.spin; for (const k of POSE_KEYS) this.ppose[k] = this.pose[k];
    this.shown += (this.pct - this.shown) * .25; if (this.flash > 0) this.flash--;
    if (this.state === 'dead') { if (this.live && --this.respawn <= 0) this.revive(); return; }
    if (this.frozen()) return;
    const L = this.last, B = this.buf; this.inp = inp;
    for (const b of ['jump', 'atk', 'spc', 'grd', 'sig', 'tnt']) { if (inp[b] && !L[b]) B[b] = 8; else if (B[b] > 0) B[b]--; }
    const downTap = inp.y > .6 && L.y <= .6; this.last = inp;
    if (this.hs > 0) { this.hs--; return; }
    this.t++; this.st++;
    for (const k of ['inv', 'ledgeCd', 'drop', 'ghost', 'sigT', 'landT', 'lastByT', 'speedy', 'mallet', 'sticky', 'rooted', 'slip']) if (this[k] > 0) this[k]--;
    if (this.state !== 'guard') this.shield = Math.min(100, this.shield + .22);
    if (this.sigT <= 0 && M.phase === 'play') { const was = this.meter; this.meter = Math.min(100, this.meter + .017); if (was < 100 && this.meter >= 100 && !M.demo) Snd.play('ready'); }
    const S0 = this.def.stats, slow = this.rooted > 0 ? .16 : this.sticky > 0 ? .52 : 1, fast = this.speedy > 0 ? 1.4 : 1, S = slow * fast !== 1 ? { ...S0, run: S0.run * slow * fast, air: S0.air * (fast > 1 ? 1.25 : 1) * Math.max(slow, .4), jump: S0.jump * (fast > 1 ? 1.06 : 1) * (slow < 1 ? .55 + slow * .5 : 1), djump: S0.djump * (slow < 1 ? .7 : 1) } : S0;
    if (this.def.tick) this.def.tick(this, inp); if (this.sticky > 0 && this.t % 9 === 0) FX.add({ x: this.x + rand(-16, 16), y: this.y - rand(8), vy: .4, c: '#f0c060', size: 6, life: 22 }); if (this.speedy > 0 && this.t % 4 === 0) FX.add({ x: this.x, y: this.y - rand(90), c: '#5cd8ff', size: 6, life: 18 });
    if (this.bubble && --this.bubble.t <= 0) this.bubble = null;
    const ax = Math.abs(inp.x) > .2 ? inp.x : 0, take = b => { if (B[b] > 0) { B[b] = 0; return true; } return false; };
    let ground = this.gnd, grav = S.grav, control = true;
    switch (this.state) {
      case 'enter': this.enterStep(); return;
      case 'held': { const h = this.heldBy; this.vx = this.vy = 0; this.gnd = false; if (!h || !h.hold || !h.hold.has(this) || h.state !== 'attack' || !h.live) { if (h && h.hold) h.hold.delete(this); this.heldBy = null; this.set('free'); } this.animate(); return; }
      case 'iced': control = false; this.vx *= .96; if (this.st > 104) { this.set('free'); FX.burst(14, this.x, this.y - 50, { type: 'shard', c: ['#dffaff', '#9fe6ff'], s0: 2, s1: 8, size: 8, g: .2, life: 30 }); Snd.play('break'); } break;
      case 'taunt': control = false; this.vx *= .8; if (B.grd > 0 || B.jump > 0 || B.atk > 0) this.set('free'); else if (this.st >= 66) { this.meter = Math.min(100, this.meter + 6); this.set('free'); } break;
      case 'spawn': { this.y = lerp(this.y, -250, .08); this.vx = this.vy = 0; if (this.st > 100 || (this.st > 24 && (ax || inp.jump || inp.atk || inp.spc))) { this.set('free'); this.inv = 100; } this.animate(); return; }
      case 'ledge': {
        this.vx = this.vy = 0; const g = this.grab, c = g.s * M.hw; this.x = c + g.s * 15; this.y = 104; this.dir = -g.s;
        if (this.climb) { const k = ++this.climb / 16; this.x = lerp(c + g.s * 15, c - g.s * 34, easeIO(k)); this.y = lerp(104, 0, easeOut(k)); if (k >= 1) { this.climb = 0; this.y = 0; this.gnd = true; this.plat = M.plats[0]; this.set('free'); } this.animate(); return; }
        if (this.st > 6) {
          if (take('jump') || inp.y < -.6) { this.set('free'); this.vy = -S.jump; this.jumps = 1; this.ledgeCd = 24; this.gnd = false; Snd.play('jump'); }
          else if (ax * -g.s > .4 || B.atk > 0) { this.climb = 1; this.inv = Math.max(this.inv, 20); }
          else if (inp.y > .6 || ax * g.s > .5 || this.st > 260) { this.set('free'); this.ledgeCd = 30; this.gnd = false; }
        }
        this.animate(); return;
      }
      case 'hurt': control = false; grav *= .85; if (!ground) { this.vx *= .974; if (this.vy < 0) this.vy *= .982; } else this.vx *= .88; if (this.st >= this.stun) this.set('free'); if (this.k > 13 && this.st % 2 === 0) FX.add({ x: this.x, y: this.y - 50, type: 'smoke', c: '#ffffff', size: 11, life: 24, a: .3 }); break;
      case 'down': control = false; this.vx *= .84; if (this.st > 22) { this.set(ax ? 'roll' : 'free'); if (ax) this.dir = -sign(ax); this.inv = Math.max(this.inv, 16); } break;
      case 'dizzy': control = false; if (ground) this.vx *= .8; if (this.st > 130) this.set('free'); if (this.st % 9 === 0) { const a = this.st * .12; FX.add({ x: this.x + Math.cos(a) * 26, y: this.y - 128 + Math.sin(a) * 7, c: '#ffe45c', size: 6, life: 26 }); } break;
      case 'roll': control = false; this.vx = -this.dir * 9.4 * (1 - this.st / 30); if (this.st >= 23) { this.set('free'); this.dir *= 1; } break;
      case 'dodge': control = false; grav = this.st < 14 ? .08 : grav; if (this.st < 14) { this.vx *= .93; this.vy *= .9; } if (this.st >= 27) this.set('free'); break;
      case 'guard': control = false; this.vx *= .8; this.shield -= .24; if (take('jump')) this.set('squat'); else if (ax && !L.wasX) { this.dir = -sign(ax); this.set('roll'); this.inv = Math.max(this.inv, 17); Snd.play('whoosh', .7); } else if (this.meter >= 100 && (take('sig') || (this.simple && take('spc')))) M.cineStart(this); else if (!inp.grd && this.st > 6) this.set('free'); else if (this.shield <= 0) this.takeHit(this.foes()[0] || M.fighters[0], { d: .1, a: 90, b: 1, g: 0 }, 1, this.x, this.y - 50); break;
      case 'squat': if (this.trySpecial(take, ax, inp)) break; if (B.atk > 0 && inp.y < -.4) { B.atk = 0; this.start(this.def.moves.up); break; } if (this.st >= 4) { this.set('free'); this.leap(S.jump); this.vx += ax * 1.6; FX.dust(this.x, this.y, 0, 5); } this.vx *= .95; break;
      case 'attack': control = false; this.runMove(inp, ax, take); break;
      case 'free':
        if (this.trySpecial(take, ax, inp)) break;
        if (ground) {
          if (inp.grd && B.grd > 0) { B.grd = 0; this.set('guard'); break; }
          if (take('tnt')) { this.taunt(); break; }
          if (take('atk')) { const m = this.def.moves; if (this.simple) { const s = this.smartAttack(ax, inp); this.dir = s.dir; this.start(s.y < -.4 ? m.up : s.y > .4 ? m.down : s.x ? m.side : m.jab); break; } if (ax) this.dir = sign(ax); this.start(inp.y < -.4 ? m.up : inp.y > .4 ? m.down : ax ? m.side : m.jab); break; }
          if (take('jump')) { this.set('squat'); break; }
          if (ax) { this.dir = sign(ax); const v = ax * S.run; if (Math.abs(this.vx) < 1 && Math.abs(v) > 4) FX.dust(this.x - this.dir * 12, this.y, -this.dir, 3); this.vx += clamp(v - this.vx, this.slip > 0 ? -.17 : -1.15, this.slip > 0 ? .17 : 1.15); } else this.vx *= this.slip > 0 ? .988 : .78;
          if (downTap) this.dropHold = 1; else if (inp.y > .6 && this.dropHold) { if (++this.dropHold > 5 && this.plat && !this.plat.main) { this.drop = 14; this.gnd = ground = false; this.y += 3; this.dropHold = 0; } } else this.dropHold = 0;
        } else {
          if (take('atk') && this.simple) { const m = this.def.moves, s = this.smartAttack(ax, inp); this.dir = s.dir; this.start(s.y < -.4 ? m.uair : s.y > .4 ? m.dair : s.x ? m.fair : m.nair); break; }
          if (B.atk > 0) { B.atk = 0; const m = this.def.moves, up = inp.y < -.4, dn = inp.y > .4; if (ax && !up && !dn) this.dir = sign(ax); this.start(up ? m.uair : dn ? m.dair : ax ? m.fair : m.nair); break; }
          if (B.grd > 0 && !this.airDodge) { B.grd = 0; this.airDodge = true; this.set('dodge'); this.inv = Math.max(this.inv, 17); this.vx = ax * 9; this.vy = inp.y * 8; Snd.play('whoosh', .7); break; }
          if (B.jump > 0 && this.jumps < S.jumps && this.ledgeCd < 16) { B.jump = 0; this.leap(S.djump); if (ax) { this.dir = sign(ax); this.vx = ax * S.air; } this.flip = 20; FX.ring(this.x, this.y, 44, '#ffffff', 14, 5); }
        }
    }
    L.wasX = !!ax; this.last.wasX = !!ax;
    if (!this.gnd) {
      if (control || (this.state === 'attack' && (this.move.air || this.move.slot))) { if (ax && Math.abs(this.vx + ax * .4) < Math.max(S.air, Math.abs(this.vx))) this.vx += ax * .48; else if (!ax) this.vx *= .975; if (Math.abs(this.vx) > S.air) this.vx *= .97; }
      if (this.hop && !inp.jump && this.vy < -5) this.vy *= .86; if (this.vy > -4) this.hop = false;
      if (downTap && this.vy > -3 && (control || this.state === 'attack')) this.vy = Math.max(this.vy, S.fall * 1.25);
      this.vy += grav; const cap = this.state === 'hurt' ? 24 : Math.max(S.fall, inp.y > .6 && control ? S.fall * 1.4 : 0); if (this.vy > cap && this.state !== 'attack') this.vy += (cap - this.vy) * .3; else if (this.vy > 22) this.vy = 22;
    }
    this.moveBody(ground); this.animate();
  }
  taunt() { this.set('taunt'); this.vx = 0; this.bubble = { s: STYLE[this.def.id].say, t: 80 }; Snd.play('jump', .7); FX.ring(this.x, this.y - 55, 80, this.def.col, 24, 5); }
  // Each hero arrives in their own way during the countdown.
  enterStep() {
    const how = STYLE[this.def.id].enter, n = this.st - this.slot * 11, H = this.home, sky = ['drop', 'stomp', 'clang', 'splash', 'mail'].includes(how), at = sky ? 16 : how === 'glide' || how === 'float' ? 34 : 6;
    this.hidden = n < 0 || (!sky && at === 6 && n < at); this.x = H.x; this.y = 0; this.vx = this.vy = 0;
    if (n < at) { const k = clamp(n / at, 0, 1); if (sky) { this.gnd = false; this.y = -640 * (1 - k * k); } else if (at === 34) { this.gnd = false; this.y = -420 * (1 - easeOut(k)); if (how === 'glide') this.x = H.x - this.dir * 520 * (1 - easeOut(k)); } }
    else { this.gnd = true; if (n === at) { this.landT = 9; for (const c of this.chains) c.p = null; ENTER_FX[how](this); } if (n === at + 14) this.bubble = { s: STYLE[this.def.id].say, t: 62 }; if (n > at + 74) { this.hidden = false; this.set('free'); } }
    this.arrived = n > at + 6; this.animate();
  }
  leap(v) { this.vy = -v; this.gnd = false; this.plat = null; this.jumps++; this.hop = true; Snd.play('jump', this.jumps > 1 ? 1.3 : 1); }
  // Simple controls: work out which move the player most likely wants from where
  // the nearest rival is. Holding up or down still chooses that move directly.
  get simple() { return this.human >= 0 && UI.simple; }
  nearest() { return this.foes().sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; }
  smartAttack(ax, inp) {
    const q = this.nearest(), o = { x: ax, y: inp.y, dir: ax ? sign(ax) : this.dir }; if (!q) return o;
    const dx = q.x - this.x, dy = q.y - this.y, ad = Math.abs(dx); if (ad < 230 && ad > 4) o.dir = sign(dx);
    if (Math.abs(inp.y) > .4) return o;
    if (ad < 95 && dy < -75 && dy > -260) o.y = -1;
    else if (!this.gnd && ad < 60 && dy > 60 && Math.abs(this.x) < M.hw) o.y = 1;
    else if (!this.gnd) o.x = ad < 45 ? 0 : o.dir;
    else o.x = ad > 78 && ad < 190 ? o.dir : q.pct > 95 && ad < 110 ? o.dir : 0;     // step in from range, or go for the knockout
    return o;
  }
  smartSpecial(ax, inp) {
    const m = this.def.moves, q = this.nearest(), out = !this.gnd && (Math.abs(this.x) > M.hw - 6 || this.y > 20);
    if (out) { this.dir = -sign(this.x); if (!this.upUsed) return m.u; return this.sideUsed ? null : m.s; }
    if (inp.y < -.4) return this.upUsed && !this.gnd ? null : m.u;
    if (this.meter >= 100) { if (q) this.dir = sign(q.x - this.x) || this.dir; return m.sig; }
    if (q) this.dir = sign(q.x - this.x) || this.dir; else if (ax) this.dir = sign(ax);
    return q && Math.abs(q.x - this.x) < 210 && Math.abs(q.y - this.y) < 120 && !(this.sideUsed && !this.gnd) ? m.s : m.n;
  }
  trySpecial(take, ax, inp) {
    const m = this.def.moves;
    if (this.simple && this.buf.spc > 0) {
      const k = this.smartSpecial(ax, inp); if (!k) return false; this.buf.spc = 0;
      if (k === m.sig) { M.cineStart(this); return true; }
      if (k === m.u) this.upUsed = true; if (k === m.s) this.sideUsed = !this.gnd; this.start(k); return true;
    }
    if (this.meter >= 100 && take('sig')) { if (ax) this.dir = sign(ax); M.cineStart(this); return true; }
    if (this.buf.spc > 0) {
      if (inp.y < -.4) { if (this.upUsed && !this.gnd) return false; this.buf.spc = 0; this.upUsed = true; if (ax) this.dir = sign(ax); this.start(m.u); return true; }
      if (ax && !this.gnd && this.sideUsed) return false;
      this.buf.spc = 0; if (ax) { this.dir = sign(ax); this.sideUsed = !this.gnd; this.start(m.s); } else this.start(m.n); return true;
    }
    return false;
  }
  runMove(inp, ax, take) {
    const m = this.move, t = this.mt;
    if (m.charge && t === m.charge && inp.atk && this.charge < 48) { this.charge++; this.vx *= .7; if (this.charge % 4 === 0) FX.add({ x: this.x + rand(-34, 34), y: this.y - rand(100), vy: -2, c: m.col, size: 5, life: 16 }); return; }
    this.mt++;
    if (this.gnd && !['s', 'u'].some(k => this.def.moves[k] === m)) this.vx *= this.slip > 0 ? .985 : .84;
    if (m.step && t === m.step[0]) this.vx = this.dir * m.step[1];
    const L = this.leak(); if (L > .15 && m.slot && !m.slot.startsWith('jab') && t === m.s + 1) { this.vx -= this.dir * L * 9; const p = this.world(this.skel.tip.x, this.skel.tip.y); FX.burst(4 + L * 12 | 0, p.x, p.y, { c: [this.c.star, '#ffffff', '#ff9a5e'], s0: 2, s1: 4 + L * 8, size: 6 + L * 5, life: 24 }); }
    if (m.tick) m.tick(this, t);
    if (this.move !== m) return;
    if (m.quake && t === m.s) { FX.dust(this.x + this.dir * 34, this.y, 0, 10); M.shake = Math.max(M.shake, 6); }
    for (const h of m.hits || []) if (t >= h.s && t <= h.e) {
      const k = this.scale, hx = this.x + h.x * this.dir * k, hy = this.y + h.y * k;
      for (const q of this.foes()) {
        const lastT = this.hitMap.get(q); if (lastT !== undefined && (!h.every || t - lastT < h.every)) continue;
        if (q.touch(hx, hy, h.r * k * (1 + L * .3))) { this.hitMap.set(q, t); const out = h.pull ? -this.dir : Math.abs(h.x) < 16 ? sign(q.x - this.x) : this.dir; q.takeHit(this, { ...h, mul: (1 + this.charge * .009) * (1 + L * .3) * (this.beatMul || 1) * (this.size || 1), soft: h.every && t + h.every <= h.e }, out, (hx + q.x) / 2, clamp(hy, q.y - 100, q.y), true); }
      }
    }
    if (m.next && t > m.e + 1 && take('atk')) { this.start(this.def.moves[m.next]); return; }
    if (m.slot && t > m.e + 5 && this.hitMap.size && (this.buf.jump > 0 || this.buf.spc > 0)) { this.endMove(); this.set('free'); return; }   // cancel on hit
    if (this.mt > m.dur) { this.endMove(); this.set('free'); }
  }
  touch(x, y, r) { const k = this.scale, cx = clamp(x, this.x - 20 * k, this.x + 20 * k), cy = clamp(y, this.y - 104 * k, this.y); return (x - cx) ** 2 + (y - cy) ** 2 < r * r; }
  moveBody(was) {
    if (this.gnd && this.plat) { this.x += this.plat.dx || 0; this.y = this.plat.y; }
    const oy = this.y; this.x += this.vx;
    if (this.gnd) {
      const p = this.plat, h = p ? p.w / 2 : 0;
      if (p && Math.abs(this.x - p.x) > h) { if ((this.state === 'attack' && this.move.slot) || this.state === 'guard' || this.state === 'roll' || (this.move && this.move.sig)) { this.x = p.x + sign(this.x - p.x) * h; this.vx = 0; } else { this.gnd = false; this.plat = null; this.jumps = Math.max(1, this.jumps); this.vy = 0; } }
      return;
    }
    this.y += this.vy;
    for (const p of M.plats) if (this.vy >= 0 && oy <= p.y - (p.dy || 0) + 4 && this.y >= p.y && Math.abs(this.x - p.x) <= p.w / 2 && (p.main || this.drop <= 0)) { this.land(p); return; }
    // the side and underside of the main platform are solid
    const hw = M.hw, dep = M.plats[0].depth, H = 100;
    if (this.y > 12 && this.y - H < dep && Math.abs(this.x) < hw + 14) { const side = hw + 14 - Math.abs(this.x), under = dep - (this.y - H); if (under < side && this.vy < 0) { this.y = dep + H; this.vy = 1; } else { this.x = sign(this.x) * (hw + 14); if (this.state === 'hurt') this.vx *= -.5; else this.vx = 0; } }
    const s = sign(this.x);
    if (this.vy > 0 && this.ledgeCd <= 0 && (this.state === 'free' || (this.move && this.move.air && this.mt > 22) || this.state === 'dodge') && Math.abs(this.x) - hw < 44 && Math.abs(this.x) > hw - 2 && this.y > 34 && this.y < 134 && this.inp.y < .6 && !M.fighters.some(q => q !== this && q.live && q.state === 'ledge' && q.grab.s === s)) {
      this.endMove(); this.set('ledge'); this.grab = { s }; this.climb = 0; this.jumps = 0; this.upUsed = this.sideUsed = this.airDodge = false; this.inv = Math.max(this.inv, 34); this.spin = 0; Snd.play('land'); FX.dust(s * hw, 4, s, 4);
    }
  }
  land(p) {
    const v = this.vy; this.y = p.y; this.gnd = true; this.plat = p; this.jumps = 0; this.upUsed = this.sideUsed = this.airDodge = false; this.flip = 0;
    if (this.state === 'hurt' && this.k > 11) {
      if (this.buf.grd > 0) { this.set('free'); this.inv = 14; this.vx = 0; FX.ring(this.x, this.y - 20, 60, '#ffffff'); }
      else if (v > 9 && !this.bounced) { this.gnd = false; this.vy = -v * .5; this.vx *= .7; this.bounced = true; M.shake = Math.max(M.shake, 5); Snd.play('land'); FX.dust(this.x, this.y, 0, 9); return; }
      else { this.set('down'); Snd.play('land'); FX.dust(this.x, this.y, 0, 7); }
    } else if (this.state === 'dodge') this.set('free');
    else if (this.move && this.move.air && this.move.slot) { this.endMove(); this.set('free'); }
    this.bounced = false; this.vy = 0; if (v > 6) { this.landT = 9; Snd.play('land'); FX.dust(this.x, this.y, 0, 4); }
  }
  die(side) {
    if (this.lastBy && this.lastByT > 0) this.lastBy.kos++; this.falls++; this.stocks--; this.endMove(); this.store = null;
    M.koFx(this, side); this.set('dead'); this.pct = 0; this.vx = this.vy = 0; this.hs = 0; this.respawn = 80; this.open = this.kiteOut = this.lampOut = this.armOut = this.gone = this.hatOff = false; this.mallet = this.speedy = this.sticky = this.rooted = this.slip = 0; this.heldBy = null; if (this.def.reset) this.def.reset(this); if (M.cfg.practice) this.stocks++; if (this.stocks <= 0) { this.live = false; }
  }
  revive() { this.set('spawn'); this.x = this.px = (this.slot - 1.5) * 120; this.y = this.py = -620; this.pct = 0; this.shown = 0; this.jumps = 0; this.upUsed = false; this.shield = 100; this.gnd = false; this.lastBy = null; this.spin = 0; this.dir = this.x > 0 ? -1 : 1; for (const c of this.chains) c.p = null; }

  // ── animation: pick a target pose, then ease every joint towards it ──
  animate(preview) {
    const S = this.stance, T = this.tmp, p = this.pose, set = o => { for (const k in o) T[k] = o[k]; };
    for (const k of POSE_KEYS) T[k] = S[k];
    let rate = .26, spinT = false; const t = this.t;
    const br = Math.sin(t * .065 + this.seed); T.lean += br * .025; T.af += br * .06; T.bf += br * .05; T.ae -= br * .06; T.kf += .06 + br * .05; T.kb += .06 + br * .05; T.head += Math.sin(t * .04) * .03;
    const air = !this.gnd;
    switch (this.state) {
      case 'free': case 'squat': case 'spawn':
        if (this.state === 'squat') { set(HOLD.crouch); rate = .5; T.sx = 1.07; }
        else if (this.state === 'spawn') { T.hy = 0; }
        else if (air) {
          const k = clamp((this.vy + 6) / 11, 0, 1); for (const j in HOLD.up) T[j] = lerp(HOLD.up[j], HOLD.fall[j] ?? 1, easeIO(k)); T.af += Math.sin(t * .3) * .08 * k; T.bf -= Math.sin(t * .3) * .08 * k;
          if (this.flip > 0) { this.flip--; this.spin += TAU / 20; set(TUCK); rate = .4; spinT = true; }
        } else {
          const v = Math.abs(this.vx), r = clamp((v - .6) / (this.def.stats.run * .75), 0, 1);
          if (r > 0) {
            this.ph += v * .036 * 46 / (this.def.rig.thigh + this.def.rig.shin); const s = Math.sin(this.ph), c = Math.cos(this.ph), A = .95, L = this.def.runLean;
            const run = { lean: L + .06 * Math.abs(c), head: -L * .35, tf: s * A + .12, kf: .28 + 1.35 * Math.max(0, c), tb: -s * A + .12, kb: .28 + 1.35 * Math.max(0, -c), af: -s * 1.05 + .1, ae: 1.45 + s * .25, bf: s * 1.05 + .1, be: 1.45 - s * .25, hy: -4 * Math.abs(s) };
            for (const j in run) T[j] = lerp(T[j], run[j], r); rate = lerp(.26, .55, r);
            if (preview !== 1 && r > .9 && Math.sin(this.ph * 2) > .95) FX.dust(this.x - this.dir * 8, this.y, -this.dir, 1);
          } else if (this.inp.y > .5) { set(HOLD.crouch); rate = .4; }
        }
        if (this.landT > 0) { const k = Math.sin(this.landT / 9 * PI); T.kf += k * .9; T.tf += k * .45; T.kb += k * .9; T.tb += k * .35; T.lean += k * .2; T.sx = 1 + k * .07; rate = .5; }
        break;
      case 'attack': {
        const m = this.move, K = m.keys, n = this.mt; let i = 0; while (i < K.length - 2 && n >= K[i + 1][0]) i++;
        const [t0, a] = K[i], [t1, b] = K[i + 1], k = easeOut(clamp((n - t0) / Math.max(1, t1 - t0), 0, 1)); const base = air ? { ...T, ...HOLD.fall, w: S.w } : T;
        for (const j of POSE_KEYS) T[j] = lerp(a[j] ?? base[j], b[j] ?? base[j], k); rate = .72;
        if (this.charge && n === m.charge) { T.hx += Math.sin(this.charge * 2) * 1.6; }
        if (this.spinV) { this.spinF = (this.spinF || 0) + this.spinV; this.fv = Math.cos(this.spinF) * 1; spinT = true; }
        break;
      }
      case 'held': set(HOLD.hurt); T.tf += Math.sin(t * .6) * .4; T.tb -= Math.sin(t * .6) * .4; T.af += Math.sin(t * .7) * .4; rate = .5; break;
      case 'iced': rate = 0; break;
      case 'hurt': set(HOLD.hurt); T.tf += Math.sin(t * .5) * .3; T.tb -= Math.sin(t * .5) * .3; T.af += Math.sin(t * .6) * .35; rate = .5; if (this.k > 12 && air) { this.spin -= clamp(this.k * .016, .15, .42); spinT = true; } break;
      case 'down': set(HOLD.down); T.rot = -PI / 2; T.hy = 24; rate = .4; break;
      case 'dizzy': T.lean = .3 + Math.sin(t * .1) * .25; T.head = Math.sin(t * .13) * .4; T.af = .1; T.ae = .2; T.bf = -.1; T.be = .2; T.kf = .7; T.tf = .3; break;
      case 'guard': set(HOLD.guard); rate = .45; break;
      case 'roll': set(TUCK); this.spin -= TAU / 23; spinT = true; rate = .5; break;
      case 'dodge': set(TUCK); T.lean = .2; rate = .5; break;
      case 'ledge': set(HOLD.ledge); T.tf += Math.sin(t * .07) * .12; T.tb += Math.sin(t * .07 + .6) * .12; if (this.climb) { set(HOLD.crouch); T.af = 1; T.bf = 1; } rate = .4; break;
      case 'cine': set(HOLD.cine); rate = .22; break;
      case 'enter': case 'taunt': case 'win': { if (this.state === 'enter' && !this.arrived) { set(this.gnd ? HOLD.crouch : HOLD.fall); break; } const A = STYLE[this.def.id][this.state === 'win' ? 'win' : 'taunt'], k = .5 - .5 * Math.cos(this.st * A.v * 1.4); for (const j of POSE_KEYS) { const a = A.a[j], b = A.b[j]; if (a !== undefined || b !== undefined) T[j] = lerp(a ?? T[j], b ?? T[j], k); } rate = .22; break; }
    }
    if (this.state !== 'attack' || !this.spinV) { if (this.state !== 'attack') this.spinV = 0; }
    if (!spinT) { this.spinF = 0; this.spin = ((this.spin + PI) % TAU + TAU) % TAU - PI; if (Math.abs(this.pspin - this.spin) > 4) this.pspin = this.spin; this.spin *= .72; }
    for (const k of POSE_KEYS) p[k] += (T[k] - p[k]) * rate;
    this.gv += ((air && this.state !== 'down' ? 0 : 1) - this.gv) * .4; if (this.state === 'ledge') this.gv = 0;
    if (!spinT || !this.spinV) this.fv += (this.dir - this.fv) * .4;
    solve(this.def.rig, p, this.gv, this.skel);
    const m = this.move, h = m && (m.hits || [])[0], on = m && m.trail && (h ? this.mt >= h.s - 2 && this.mt <= h.e + 3 : this.mt > 8 && this.mt < 60 && m.sig);
    if (on) { const j = this.skel[m.trail], e = m.trail === 'tip' ? this.skel.haF : null, w = this.world(j.x, j.y), v = e ? this.world(e.x, e.y) : null; this.trail.unshift({ x: w.x, y: w.y, ix: v ? lerp(v.x, w.x, .35) : null, iy: v ? lerp(v.y, w.y, .35) : null }); } else if (this.trail.length) this.trail.pop();
    if (this.trail.length > 9) this.trail.pop();
    if (this.live || preview) for (const c of this.chains) { const j = this.skel[c.j], w = this.world(j.x + c.ox, j.y + c.oy); c.step(w.x, w.y, this.dir, t); }
  }

  draw(g, al = 1) {
    if (this.state === 'dead' || this.hidden) return;
    const P = this.tmp2 || (this.tmp2 = {}); for (const k of POSE_KEYS) P[k] = lerp(this.ppose[k], this.pose[k], al);
    const s = this.rskel; solve(this.def.rig, P, lerp(this.pgv, this.gv, al), s);
    let x = lerp(this.px, this.x, al), y = lerp(this.py, this.y, al), fv = lerp(this.pfv, this.fv, al); if (Math.abs(fv) < .22) fv = .22 * sign(fv);
    if (this.hs > 0 && this.state === 'hurt') { x += Math.sin(M.tick * 2.6) * this.hs * .7; }
    const k = this.scale, spin = lerp(this.pspin, this.spin, al) + P.rot;
    g.save(); if (this.ghost > 0) g.globalAlpha = .12; else if (this.inv > 0 && this.state !== 'ledge' && M.tick % 8 < 4) g.globalAlpha = .55;
    if (this.meter >= 100 && this.live) glow(g, x, y - 55, 120, this.def.col, .28 + Math.sin(this.t * .12) * .1);
    if (this.state === 'spawn') { g.save(); g.translate(x, y); g.fillStyle = rgba(this.def.col, .5); g.beginPath(); g.ellipse(0, 6, 58, 11, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.stroke(); g.restore(); glow(g, x, y + 6, 100, this.def.col, .8); }
    if (this.chains.length && (!this.kiteOut)) for (const c of this.chains) c.draw(g, this.c[c.col], al);
    this.drawTrail(g);
    g.save(); g.translate(x, y); g.scale(fv * k, k); g.translate(0, -50); g.rotate(spin); g.translate(0, 50); g.scale(P.sx, 1 / P.sx);
    this.def.look.back(g, s, this); this.def.look.body(g, s, this); drawOutfit(g, s, this); if (this.mallet > 0) drawMallet(g, s, this); g.restore();
    if (this.state === 'iced') { g.save(); g.translate(x + (this.st > 84 ? Math.sin(this.st * 2) * 2 : 0), y); g.scale(k, k); g.globalAlpha *= .62; poly(g, [[-40, 2], [-46, -40], [-36, -96], [-10, -122], [24, -116], [42, -84], [46, -30], [38, 2]], '#bdeeff', 70, 0); g.globalAlpha = 1; line(g, [[-40, 2], [-46, -40], [-36, -96], [-10, -122], [24, -116], [42, -84], [46, -30], [38, 2], [-40, 2]], '#ffffff', 3); line(g, [[-28, -84], [-12, -104]], '#ffffff', 5); g.restore(); }
    if (this.def.beat && this.live && !M.demo) { const b = beatPhase(), q = b > .84 ? 1 : Math.max(0, 1 - b * 2.2); g.beginPath(); g.ellipse(x, y + 3, 34 + (1 - q) * 26, 7 + (1 - q) * 5, 0, 0, TAU); g.strokeStyle = rgba(this.def.col, .25 + q * .75); g.lineWidth = 2 + q * 4; g.stroke(); }
    if (this.flash > 0) glow(g, x, y - 55, 105, '#ffffff', this.flash / 6 * .85);
    if (this.charge && this.move && this.move.charge === this.mt) glow(g, x, y - 55, 80 + this.charge, this.move.col, .3 + this.charge / 90);
    if (this.state === 'guard') {
      const r = (36 + this.shield * .34) * k, c = mix('#ff5a5a', M.stage.accent, Math.round(this.shield / 10) / 10); g.translate(x, y - 54 * k); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + PI / 8; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
      const q = g.createRadialGradient(0, 0, r * .3, 0, 0, r); q.addColorStop(0, rgba(c, .05)); q.addColorStop(1, rgba(c, .5)); g.fillStyle = q; g.fill(); g.strokeStyle = light(c, .5); g.lineWidth = 3; g.stroke();
    }
    g.restore();
  }
  drawTrail(g) {
    const T = this.trail; if (T.length < 3) return; const c = this.move && this.move.col || this.trailCol || this.def.col; this.trailCol = c;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < T.length - 1; i++) {
      const a = T[i], b = T[i + 1], f = 1 - i / (T.length - 1); if (Math.hypot(a.x - b.x, a.y - b.y) > 150) continue;
      if (a.ix !== null && b.ix !== null) { g.fillStyle = rgba(c, .6 * f); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(lerp(b.ix, b.x, 1 - f), lerp(b.iy, b.y, 1 - f)); g.lineTo(lerp(a.ix, a.x, 1 - f), lerp(a.iy, a.y, 1 - f)); g.fill(); }
      g.lineCap = 'round'; g.strokeStyle = rgba(c, .5 * f); g.lineWidth = (a.ix !== null ? 7 : 22) * f; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.strokeStyle = `rgba(255,255,255,${.75 * f})`; g.lineWidth = (a.ix !== null ? 3 : 8) * f; g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }
}

// ── Computer players ────────────────────────────────────────────────────────
// Skill behind each difficulty: Easy, Normal, Hard, Expert. 3 is the sharpest.
const SKILL = [0, .3, .85, 1.8, 3];
class Brain {
  constructor(level) { this.lv = SKILL[level]; this.rest = 0; this.hold = newInput(); this.wait = 0; this.t = 0; this.press = null; }
  think(f) {
    const L = this.lv, i = newInput(), by = a => lerp(a[Math.floor(L)], a[Math.ceil(L)], L % 1); this.t++; if (this.rest > 0) this.rest--; const foes = f.foes(); if (f.state === 'spawn') { i.x = f.st > 45 ? 1 : 0; return i; }
    if (this.press) { const p = this.press; if (--p.n <= 0) this.press = null; return { ...newInput(), ...p.i }; }
    const act = (o, n = 3) => { this.press = { i: o, n }; return { ...newInput(), ...o }; };
    const hw = M.hw, off = Math.abs(f.x) > hw - 4, home = -sign(f.x);
    if (f.state === 'ledge') { if (f.st > 20 - L * 4) return act(Math.random() < .5 ? { jump: true, x: home } : { x: home }); return i; }
    if (f.state === 'hurt') { i.x = home; if (L > 1 && f.gnd === false && f.y > -40 && f.vy > 5 && Math.random() < .12 * L) i.grd = true; return i; }
    if (off && !f.gnd) {                                        // get back to the stage
      i.x = home; if (Math.abs(f.x) < hw + 40 && f.y > 20 && f.y < 120) i.x = home * .5;
      if (f.vy > 1 && f.state === 'free' && (L >= 2 || Math.random() < .1 + L * .2)) { if (f.jumps < f.def.stats.jumps && f.y > -70) return act({ jump: true, x: home }, 5); if (!f.upUsed && (f.y > 60 || Math.abs(f.x) > hw + 230)) return act({ spc: true, y: -1, x: home }, 4); if (f.y < 30 && Math.abs(f.x) > hw + 130 && !f.sideUsed && Math.random() < .3) return act({ spc: true, x: home }, 4); }
      return i;
    }
    if (!foes.length) { if (Math.abs(f.x) > 90) i.x = home * .5; return i; }
    const q = foes.sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0], dx = q.x - f.x, dy = q.y - f.y, ad = Math.abs(dx), to = sign(dx), R = f.def.ai.range;
    const react = by([0, .025, .1, .3]), busy = f.state !== 'free';
    // defence
    if (!busy && f.gnd) {
      const threat = foes.some(e => e.state === 'attack' && Math.hypot(e.x - f.x, e.y - f.y) < 150 && (f.x - e.x) * e.dir > -30 && e.mt < 16) || M.ents.some(e => e.owner !== f && !e.noHit && !e.stuck && Math.abs(e.x - f.x) < 130 && Math.abs(e.y - f.y + 50) < 110 && (f.x - e.x) * e.vx >= 0);
      if (threat && Math.random() < react) return Math.random() < .7 ? act({ grd: true }, 12 + rand(12) | 0) : act({ jump: true, x: -to }, 6);
    }
    if (f.state === 'attack') { const m = f.move; if (m.next && f.hitMap.size && Math.random() < .25 * L) i.atk = this.t % 4 < 2; if (m === f.def.moves.sig || m.air) { i.x = ad > 30 ? to : 0; } if (f.def.id === 'kiln' && m.sig) i.y = clamp((dy) / 200, -1, 1); return i; }
    if (busy) return i;
    if (f.gnd && ad > 260 && Math.random() < .0016) return act({ tnt: true });
    const item = M.cfg.items && Items.near(f); if (item && ad > 110 && f.gnd && L > .5) { i.x = Math.abs(item.x - f.x) > 14 ? sign(item.x - f.x) : 0; return i; }
    if (f.meter >= 100 && f.gnd && (dx * f.dir > 0 || f.def.id === 'loft' || f.def.ai.any) && f.def.ai.sig(f, q) && Math.random() < by([0, .015, .04, .09])) return act({ sig: true });
    // Never chase someone who is far below or outside the stage, except to throw something.
    const outside = Math.abs(q.x) > hw + 30;
    if (outside && f.gnd) { if (Math.abs(f.x) < hw - 120) i.x = to * .9; else if (Math.random() < .02 * L) return act({ spc: true }); else if (ad < 130 && Math.random() < .05 * L) return act({ atk: true, y: 1 }); return i; }
    const aggro = this.rest > 0 ? 0 : M.stop ? .2 * L : by([0, .05, .12, .26]), tire = () => { this.rest = rand(25, 85) * Math.max(0, 1 - L / 3); };   // weaker players pause between attacks
    if (ad < R && dy > -80 && dy < 70 && Math.random() < aggro) {
      tire();
      if (!f.gnd) return act(dy > 30 && Math.random() < .5 ? { atk: true, y: 1 } : Math.random() < .4 ? { atk: true } : { atk: true, x: to });
      const k = Math.random(), kill = q.pct > 85;
      return act(k < (kill ? .55 : .26) ? { atk: true, x: to } : k < .5 ? { atk: true, y: 1 } : k < .62 ? { spc: true, x: to } : k < .7 ? { atk: true, y: -1 } : { atk: true, x: dx * f.dir < 0 ? to : 0 }, kill && L > 1 ? rand(2, 18) | 0 : 3);
    }
    if (ad < 80 && dy <= -80 && dy > -230 && Math.random() < aggro) { tire(); return act(f.gnd && dy > -170 ? { atk: true, y: -1 } : !f.gnd ? { atk: true, y: -1 } : { jump: true, x: to * .5 }, 5); }
    if (ad > 210 && ad < 620 && Math.abs(dy) < 130 && Math.random() < Math.min(.016 * L, .008 + .008 * L)) return act(dx * f.dir > 0 ? { spc: true } : { x: to }, 3);
    if (ad > 150 && ad < 270 && Math.abs(dy) < 80 && Math.random() < .012 * L) return act({ spc: true, x: to });
    if (--this.wait <= 0) { this.wait = rand(10, 34 - L * 5); this.plan = Math.random() < .14 - L * .03 ? 0 : ad < R * .6 && Math.random() < .4 ? -to : to; }
    i.x = ad < R * .55 && this.plan === to ? 0 : this.plan * clamp(.5 + L * .28, .55, 1);
    if (f.gnd && Math.abs(f.x + i.x * 70) > hw) i.x = 0;
    if (dy < -110 && f.gnd && Math.random() < .05) return act({ jump: true, x: to }, 10);
    if (!f.gnd && dy < -90 && f.vy > 0 && f.jumps < f.def.stats.jumps && Math.random() < .12) return act({ jump: true, x: to }, 8);
    if (dy > 90 && f.gnd && f.plat && !f.plat.main && Math.random() < .12) return act({ y: 1 }, 9);
    if (f.gnd && Math.random() < .004 * L) return act({ jump: true, x: to }, 8);
    return i;
  }
}

// ── The match ───────────────────────────────────────────────────────────────
const M = {
  fighters: [], ents: [], plats: [], tick: 0, phase: 'idle', shake: 0, flash: 0, slow: 0, cam: { x: 0, y: -130, z: .9 }, pcam: { x: 0, y: -130, z: .9 }, stage: STAGES[0], hw: 470, al: 0,
  begin(cfg) {
    Object.assign(this, { cfg, demo: !!cfg.demo, stage: STAGES[cfg.stage], ents: [], tick: 0, phase: cfg.demo ? 'play' : 'count', pt: 0, shake: 0, flash: 0, slow: 0, cine: null, stop: null, dark: null, wind: null, note: null, kofx: [], banner: null }); FX.p.length = 0;
    this.hw = this.stage.hw; RIM = this.stage.rim; Stage.get(this.stage);
    this.plats = this.stage.plats().map(p => ({ ...p, dx: 0, dy: 0 })); const used = {}, n = cfg.slots.length; let human = 0; this.humans = cfg.slots.filter(s => s.human).length;
    this.fighters = cfg.slots.map((s, i) => {
      const d = HEROES[s.hero], c = used[s.hero] = (used[s.hero] ?? -1) + 1, look = s.style || 0, same = used['c' + s.hero + look], f = new Fighter(d, i, same ? 95 * c : look).wear(s.outfit); used['c' + s.hero + look] = 1; f.team = cfg.teams ? s.team : i; f.tint = cfg.teams ? TEAM_COL[s.team] : SLOT_COL[i]; f.tag = s.tag || (s.human ? 'P' + (human + 1) : 'CPU'); f.human = s.human ? human++ : -1; f.brain = s.human ? null : new Brain(s.level || cfg.level); f.stocks = s.stocks || cfg.stocks; f.live = true;
      f.x = f.px = n === 1 ? 0 : lerp(-300, 300, i / (n - 1)); f.dir = f.fv = f.pfv = f.x > 0 ? -1 : 1; f.plat = this.plats[0]; f.portrait = portrait(f); if (cfg.demo) f.meter = 55; return f;
    });
    Items.wait = 300; Events.wait = 700; if (cfg.practice) { this.phase = 'play'; this.pt = 1; this.tick = 200; this.fighters.forEach((f, i) => { f.x = f.px = i ? 190 : -70; }); } else if (!cfg.demo) for (const f of this.fighters) { f.home = { x: f.x }; f.set('enter'); f.hidden = true; }
    Object.assign(this.cam, { x: 0, y: -130, z: 1.05 }); Object.assign(this.pcam, this.cam);
  },
  spawn(o) { const e = Object.assign({ t: 0, vx: 0, vy: 0, g: 0, life: 60, hm: new Map(), n: 0 }, o); e.px = e.x; e.py = e.y; this.ents.push(e); return e; },
  stopTime(f, n) { this.stop = { f, n, max: n }; },
  cineStart(f) { f.endMove(); f.set('cine'); f.meter = 0; f.sigT = 420; this.cine = { f, t: 0, max: 58 }; Snd.play('cine'); if (!this.demo) Snd.say('sig-' + f.def.id); this.banner = { a: f.def.sigName, b: f.def.name, c: f.def.col, t: 0, max: 78 }; },
  koFx(f, side) {
    const x = clamp(f.x, -this.bx, this.bx), y = clamp(f.y - 40, this.bt, this.bb); this.kofx.push({ x, y, a: Math.atan2(-130 - y, -x), t: 0, c: f.def.col }); Snd.play('ko'); this.shake = 26; this.flash = .5;
    const a = Math.atan2(-130 - y, -x); FX.burst(60, x, y, { ang: a, spread: .45, s0: 8, s1: 38, c: [f.def.col, '#ffffff', light(f.def.col, .5)], size: 9, life: 50 }); FX.burst(30, x, y, { type: 'spark', ang: a, spread: .7, s0: 12, s1: 40, c: '#ffffff', size: 4, life: 40 });
  },
  bx: 960, bt: -860, bb: 560,
  step() {
    this.tick++; this.pcam.x = this.cam.x; this.pcam.y = this.cam.y; this.pcam.z = this.cam.z;
    if (this.shake > 0) this.shake *= .88; if (this.flash > 0) this.flash = Math.max(0, this.flash - .035); if (this.banner && ++this.banner.t > this.banner.max) this.banner = null;
    this.moveCam();
    if (this.cine) {
      const c = this.cine, f = c.f; c.t++; f.px = f.x; f.py = f.y; f.pfv = f.fv; f.pspin = f.spin; for (const k of POSE_KEYS) f.ppose[k] = f.pose[k]; f.t++; f.animate(); FX.step();
      const a = rand(TAU), r = rand(90, 170); FX.add({ x: f.x + Math.cos(a) * r, y: f.y - 55 + Math.sin(a) * r, vx: -Math.cos(a) * 7, vy: -Math.sin(a) * 7, type: 'spark', c: f.def.col, size: 3, life: 20, drag: 1 });
      for (const q of this.fighters) if (q !== f) { q.px = q.x; q.py = q.y; } for (const e of this.ents) { e.px = e.x; e.py = e.y; }
      if (c.t >= c.max) { this.cine = null; if (f.live && f.state === 'cine') { FX.ring(f.x, f.y - 55, 240, f.def.col, 22, 14); f.start(f.def.moves.sig); } } return;
    }
    if (this.slow > 0) { this.slow--; if (this.tick % 3) { this.hold(); return; } }
    if (this.phase === 'count') { this.pt++; if (this.pt % 40 === 1 && this.pt < 121) { Snd.play('count'); Snd.say(['three', 'two', 'one'][this.pt / 40 | 0]); } if (this.pt > 120) { this.phase = 'play'; this.pt = 0; Snd.play('go'); Snd.say('fight'); } }
    if (this.phase === 'over') { this.pt++; if (this.pt < 70 && this.tick % 3) { this.hold(); return; } }
    if (this.dark && --this.dark.n <= 0) this.dark = null;
    const frozen = this.stop;
    if (this.stop) { const s = this.stop; s.n--; if (s.n % 30 === 0) Snd.play('tick'); if (s.n <= 0 || s.f.state === 'dead') { this.stop = null; Snd.play('bell'); this.shake = 14; for (const f of this.fighters) f.release(); } }
    if (!frozen) for (const p of this.plats) if (p.mv) { const q = p.mv(p.t = (p.t || 0) + 1); p.dx = q[0] - p.x; p.dy = q[1] - p.y; p.x = q[0]; p.y = q[1]; } else p.dx = p.dy = 0; else for (const p of this.plats) p.dx = p.dy = 0;
    for (const f of this.fighters) {
      let i = newInput(); if (this.phase === 'play' && f.live && f.state !== 'dead') i = f.brain ? (f.hs > 0 || f.frozen() ? f.inp : f.brain.think(f)) : readHuman(f.human, this.humans);
      f.step(i); if (this.cine) break;
      if (f.live && f.state !== 'dead' && f.state !== 'spawn' && (Math.abs(f.x) > this.bx || f.y > this.bb || (f.y < this.bt && f.state === 'hurt'))) f.die();
    }
    Keys.latch.clear();
    // bodies push apart gently
    const A = this.fighters; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], d = b.x - a.x; if (a.live && b.live && a.gnd && b.gnd && !this.stop && Math.abs(d) < 34 && Math.abs(a.y - b.y) < 40 && a.state !== 'roll' && b.state !== 'roll') { const m = (34 - Math.abs(d)) * .09 * (sign(d) || 1); if (Math.abs(a.x - m) < this.hw - 6 || a.plat !== this.plats[0]) a.x -= m; if (Math.abs(b.x + m) < this.hw - 6 || b.plat !== this.plats[0]) b.x += m; } }
    Items.step(); Events.step(); if (this.cfg.practice) Practice.step(); if (this.note && --this.note.t <= 0) this.note = null;
    this.stepEnts(); FX.step(); const mote = this.stage.mote(this.tick); if (mote) FX.add(mote); for (const k of this.kofx) k.t++; this.kofx = this.kofx.filter(k => k.t < 46);
    if (this.phase === 'play' && !this.demo && new Set(A.filter(f => f.live).map(f => f.team)).size <= 1) { this.phase = 'over'; this.pt = 0; this.winner = A.find(f => f.live && f.human >= 0) || A.find(f => f.live) || A[0]; Snd.say('knockout'); this.banner = { a: 'KNOCKOUT!', b: 'MATCH OVER', c: this.winner.def.col, t: 0, max: 130 }; }
    if (this.demo) for (const f of A) { if (!f.live) { f.live = true; f.stocks = 9; f.respawn = 60; } }
    if (this.phase === 'over' && this.pt === 90 && this.winner.gnd && this.winner.state === 'free') this.winner.set('win');
  },
  hold() { for (const f of this.fighters) { f.px = f.x; f.py = f.y; f.pfv = f.fv; f.pspin = f.spin; f.pgv = f.gv; for (const k of POSE_KEYS) f.ppose[k] = f.pose[k]; } for (const e of this.ents) { e.px = e.x; e.py = e.y; } },
  stepEnts() {
    const list = this.ents; for (const e of list) {
      e.px = e.x; e.py = e.y; if (this.stop && e.owner !== this.stop.f) continue;
      e.t++; if (!e.stuck) { e.vy += e.g; e.x += e.vx; e.y += e.vy; } if (e.step) e.step(e);
      if (e.ground && !e.stuck) for (const p of this.plats) if (e.vy >= 0 && e.py + e.r * .8 <= p.y + 12 && e.y + e.r * .8 >= p.y && Math.abs(e.x - p.x) < p.w / 2) { e.y = p.y - e.r * .8; if (e.ground === 'die') { e.landed = true; e.life = 0; } else if (e.ground === 'stick') { e.stuck = true; e.y = p.y; e.vx = e.vy = 0; } else { e.vy = 0; e.roll = true; } break; }
      if (!e.noHit && e.hit && e.t <= (e.hitTo || 1e9)) for (const q of e.owner.foes()) {
        const l = e.hm.get(q); if (l !== undefined && (!e.every || e.t - l < e.every)) continue;
        const ok = e.tall ? Math.abs(q.x - e.x) < 44 && q.y > e.y - e.tall * .55 && q.y - 100 < e.y + e.tall * .5 : q.touch(e.x, e.y, e.r);
        if (ok && q.takeHit(e.owner, e.hit, Math.abs(e.vx) > 1 ? sign(e.vx) : sign(q.x - e.x), e.x, clamp(e.y, q.y - 100, q.y))) { e.hm.set(q, e.t); e.n++; if (e.once || e.n >= (e.max || 1e9)) e.life = 0; }
      }
    }
    this.ents = this.ents.filter(e => { if (e.t < e.life && Math.abs(e.x) < 1700) return true; if (e.end) e.end(e); return false; });
  },
  moveCam() {
    const c = this.cam, W = View.w, H = View.h; if (this.cine) { const f = this.cine.f; c.x += (f.x + f.dir * 40 - c.x) * .16; c.y += (f.y - 62 - c.y) * .16; c.z += (2.1 - c.z) * .13; return; }
    let a = 1e9, b = -1e9, t = 1e9, d = -1e9; for (const f of this.fighters) if (f.live && f.state !== 'dead') { const x = clamp(f.x + f.vx * 5, -860, 860), y = clamp(f.y, -700, 330); a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y - 110 * f.scale); d = Math.max(d, y); }
    if (a > b) { a = -300; b = 300; t = -300; d = 0; } const w = this.phase === 'over' && this.pt > 70;
    const z = clamp(Math.min(W / (b - a + (w ? 420 : 560)), H / (d - t + (w ? 260 : 400))), .56, w ? 1.75 : 1.32); c.x += ((a + b) / 2 * .92 + (w ? W * .2 / c.z : this.demo && UI.screen === 'title' ? -W * .23 / c.z : 0) - c.x) * .075; c.y += ((t + d) / 2 + 34 - c.y) * .075; c.z += (z - c.z) * .05;
  },
  draw(g, W, H, al) {
    this.al = al; const cam = { x: lerp(this.pcam.x, this.cam.x, al), y: lerp(this.pcam.y, this.cam.y, al), z: lerp(this.pcam.z, this.cam.z, al) }; if (this.shake > .4 && !UI.calm) { cam.x += rand(-1, 1) * this.shake * .55; cam.y += rand(-1, 1) * this.shake * .55; }
    Stage.back(g, this.stage, W, H, cam);
    const enter = () => { g.save(); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); };
    if (this.stop) this.clock(g, W, H);
    if (this.dark) { const d = this.dark; g.fillStyle = `rgba(3,2,14,${(d.k || .86) * Math.min(1, (d.max - d.n) / 18, d.n / 22)})`; g.fillRect(0, 0, W, H); }
    if (this.cine) { g.fillStyle = `rgba(8,4,24,${.72 * Math.min(1, this.cine.t / 8)})`; g.fillRect(0, 0, W, H); this.speedlines(g, W, H); }
    enter(); const T = this.tick;
    for (const p of this.plats) { g.save(); g.translate(p.x - (p.dx || 0) * (1 - al), p.y - (p.dy || 0) * (1 - al)); (p.main ? this.stage.main : this.stage.soft).call(this.stage, g, p, T); g.restore(); }
    for (const f of this.fighters) if (f.live && !f.hidden && f.state !== 'dead' && f.state !== 'ledge') { let gy = null; for (const p of this.plats) if (Math.abs(f.x - p.x) < p.w / 2 && p.y >= f.y - 6 && (gy === null || p.y < gy)) gy = p.y; if (gy !== null) { const k = clamp(1 - (gy - f.y) / 420, 0, 1), P = f.lerpPos(al); g.fillStyle = `rgba(16,8,36,${.38 * k})`; g.beginPath(); g.ellipse(P.x, gy + 4, 36 * (.6 + k * .4), 6, 0, 0, TAU); g.fill(); } }
    const ent = (front, who) => { for (const e of this.ents) if (!!e.front === front && e.draw && (!who || e.owner === who)) { g.save(); e.draw(g, e, lerp(e.px, e.x, al), lerp(e.py, e.y, al)); g.restore(); } };
    ent(false); if (this.cine) { g.restore(); g.fillStyle = `rgba(8,4,24,${.5 * Math.min(1, this.cine.t / 8)})`; g.fillRect(0, 0, W, H); enter(); }
    const star = this.stop ? this.stop.f : this.cine ? this.cine.f : null;
    if (!this.cine) for (const f of this.fighters) if (f !== star) f.draw(g, f.hs > 0 || f.frozen() ? 1 : al);
    if (this.stop) { g.restore(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,.88)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(30,40,95,.2)'; g.fillRect(0, 0, W, H); enter(); }
    if (star) star.draw(g, star.hs > 0 ? 1 : al);
    ent(true); FX.draw(g, al);
    for (const k of this.kofx) { const f = 1 - (k.t + al) / 46; g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.globalCompositeOperation = 'lighter'; for (const [w, c, a] of [[150, k.c, .5], [90, light(k.c, .5), .7], [40, '#ffffff', 1]]) { g.globalAlpha = a * f; g.fillStyle = c; g.beginPath(); g.moveTo(-90, -w * f); g.lineTo(1500 * easeOut(1 - f) + 200, -w * f * .25); g.lineTo(1500 * easeOut(1 - f) + 200, w * f * .25); g.lineTo(-90, w * f); g.fill(); } g.restore(); }
    if (!this.demo && !this.cine) for (const f of this.fighters) if (f.live && f.state !== 'dead') { const p = f.lerpPos(al), y = p.y - (f.outfit === 'none' || f.outfit === 'cape' ? 142 : 160) * f.scale + Math.sin(T * .08) * 2, c = f.tint; if (f.hidden) continue; g.font = '700 16px Bahnschrift, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.lineWidth = 4.5; g.strokeStyle = INK; g.strokeText(f.tag, p.x, y); g.fillStyle = c; g.fillText(f.tag, p.x, y); g.beginPath(); g.moveTo(p.x - 6, y + 5); g.lineTo(p.x + 6, y + 5); g.lineTo(p.x, y + 12); g.fill(); if (f.bubble) bubble(g, p.x, y - 20, f.bubble); }
    g.restore();
    if (!this.demo) for (const f of this.fighters) if (f.live && !f.hidden && f.state !== 'dead' && f.state !== 'enter') { const sx = (f.x - cam.x) * cam.z + W / 2, sy = (f.y - 55 - cam.y) * cam.z + H / 2; if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) { const x = clamp(sx, 44, W - 44), y = clamp(sy, 44, H - 150), a = Math.atan2(sy - y, sx - x); g.save(); g.translate(x, y); ball(g, 0, 0, 26, f.tint); g.drawImage(f.portrait, -25, -25, 50, 50); g.rotate(a); g.fillStyle = f.tint; g.beginPath(); g.moveTo(42, 0); g.lineTo(30, -9); g.lineTo(30, 9); g.fill(); g.restore(); } }
    if (this.flash > 0 && !UI.calm) { g.fillStyle = `rgba(255,255,255,${this.flash * .7})`; g.fillRect(0, 0, W, H); }
  },
  speedlines(g, W, H) { const f = this.cine.f, cx = (f.x - this.cam.x) * this.cam.z + W / 2, cy = (f.y - 60 - this.cam.y) * this.cam.z + H / 2, r = seeded(9 + (this.tick >> 2)); g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(f.def.col, .3); for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 210 + r() * 190, w = .006 + r() * .018; g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.lineTo(Math.cos(a - w) * 1500, Math.sin(a - w) * 1500); g.lineTo(Math.cos(a + w) * 1500, Math.sin(a + w) * 1500); g.fill(); } g.restore(); glow(g, cx, cy, 420, f.def.col, .55); },
  clock(g, W, H) { const s = this.stop, k = Math.min(1, (s.max - s.n) / 14, s.n / 10), R = H * .43 * (.9 + k * .1); g.save(); g.fillStyle = `rgba(10,14,46,${.45 * k})`; g.fillRect(0, 0, W, H); g.translate(W / 2, H * .46); g.globalAlpha = k * .85; g.strokeStyle = '#ffe59a'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R * .93, 0, TAU); g.stroke(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, b = i % 5 ? .9 : .82; g.lineWidth = i % 5 ? 2 : 7; g.beginPath(); g.moveTo(Math.cos(a) * R * b, Math.sin(a) * R * b); g.lineTo(Math.cos(a) * R * .93, Math.sin(a) * R * .93); g.stroke(); } const a = (1 - s.n / s.max) * TAU - PI / 2; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * .76, Math.sin(a) * R * .76); g.stroke(); g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R * .5); g.stroke(); g.restore(); },
};
const SLOT_COL = ['#ff6b5e', '#4fb4ff', '#ffd24a', '#6fdf7a'], TEAM_COL = ['#ff6b5e', '#4fb4ff'];
function bubble(g, x, y, b) {
  const k = Math.min(1, b.t / 8); g.save(); g.globalAlpha = k; g.font = '700 17px Bahnschrift, "DIN Alternate", "Segoe UI", sans-serif'; g.textAlign = 'center'; const w = g.measureText(b.s).width + 26;
  g.beginPath(); g.roundRect(x - w / 2, y - 31, w, 31, 9); ink(g, 4); g.fillStyle = '#ffffff'; g.fill(); g.beginPath(); g.moveTo(x - 7, y - 1); g.lineTo(x, y + 9); g.lineTo(x + 7, y - 1); g.fill(); g.fillStyle = INK; g.fillText(b.s, x, y - 9); g.restore();
}

// Draws a still of a hero's head and shoulders for the HUD.
function portrait(f, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), s = newSkel(), h = f.def; solve(h.rig, f.stance, 1, s); const z = size / 72;
  g.translate(size / 2, size / 2); g.scale(z, z); g.translate(-s.head.x - 1, -s.head.y - 6); const live = f.live; f.live = false; h.look.back(g, s, f); h.look.body(g, s, f); drawOutfit(g, s, f); f.live = live; return c;
}
