'use strict';
// ── Saved progress and unlocks ──────────────────────────────────────────────
const Progress = {
  d: { wins: {}, total: 0, arcade: {}, pick: {} },
  load() { try { const s = JSON.parse(localStorage.getItem('rooftop-progress') || '{}'); for (const k in this.d) if (s[k] !== undefined && typeof s[k] === typeof this.d[k]) this.d[k] = s[k]; } catch { /* start fresh */ } },
  save() { try { localStorage.setItem('rooftop-progress', JSON.stringify(this.d)); } catch { /* storage is optional */ } },
  cleared() { return Object.keys(this.d.arcade).length; },
  secret() { return this.cleared() >= 2; },
  stage(s) { return !s.locked || this.cleared() >= 1; },
  playable(i) { const h = HEROES[i]; return !!h && !h.boss && (!h.secret || this.secret()); },
  roster() { return HEROES.map((_, i) => i).filter(i => this.playable(i)); },
  color(id, i) { const w = this.d.wins[id] || 0; return [true, w >= 1, w >= 3, !!this.d.arcade[id]][i]; },
  colorHint: ['', 'Win 1 match with this hero', 'Win 3 matches with this hero', 'Beat arcade mode with this hero'],
  outfit(k) { const t = this.d.total, best = Math.max(0, ...Object.values(this.d.arcade)); return { none: true, cape: t >= 3, party: t >= 8, top: t >= 15, crown: this.cleared() >= 1, halo: best >= 3 }[k]; },
  outfitHint: { none: '', cape: 'Win 3 matches in total', party: 'Win 8 matches in total', top: 'Win 15 matches in total', crown: 'Beat arcade mode with anyone', halo: 'Beat arcade mode on Hard or Expert' },
  look(id) { const p = this.d.pick[id] || {}, c = this.color(id, p.c || 0) ? p.c || 0 : 0, o = p.o && this.outfit(p.o) ? p.o : 'none'; return { c, o, style: COLORS[c].s }; },
  // Everything currently unlocked, so a win can report what is new.
  all() { const L = []; for (const h of HEROES) if (!h.boss) COLORS.forEach((c, i) => { if (i && this.color(h.id, i)) L.push(`${c.name} color for ${h.name}`); }); for (const k in OUTFITS) if (k !== 'none' && this.outfit(k)) L.push(`Outfit: ${OUTFITS[k].name}`); if (this.cleared() >= 1) L.push('New stage: The Penthouse'); if (this.secret()) L.push('Secret fighter: GLOAM'); return L; },
  earn(fn) { const was = new Set(this.all()); fn(); this.save(); return this.all().filter(x => !was.has(x)); },
  won(id) { return this.earn(() => { this.d.wins[id] = (this.d.wins[id] || 0) + 1; this.d.total++; }); },
  beat(id, level) { return this.earn(() => { this.d.arcade[id] = Math.max(this.d.arcade[id] || 0, level); }); },
};

// ── Stories ─────────────────────────────────────────────────────────────────
const TALES = {
  kiln: ['Kilnheart has kept the old foundry warm for a hundred winters. This morning there was a letter bolted to the door, and it was not a birthday card.', 'The foundry fires roar again. Kilnheart hangs the bent hatch over the door as a welcome sign, and every family on the block comes up to get warm.'],
  vellum: ['Vellum once wrote every promise this city ever made. Now somebody is crossing them out, one rooftop at a time, in very expensive ink.', 'Vellum takes the deed to the city, folds it into a paper crane, and lets the wind have it. Nobody has owned the sky since.'],
  loft: ['Loft learned to fly on these roofs. Tomorrow there is a fence around every single one, and a sign that says NO KITES.', 'The fence comes down before lunch. By sunset there are four hundred kites up there, and Loft is somewhere above all of them.'],
  thistle: ['They paved the woods, so Thistlewick moved to the rooftops. Now they want to pave those as well. Thistlewick has started sharpening the roses.', 'The Penthouse makes an excellent greenhouse. Thistlewick waters it every evening and has almost forgiven the lawnmower. Almost.'],
  tock: ['Tock has danced on top of the clock tower at noon for ninety years without missing a beat. The wreckers are booked for eleven fifty-nine.', 'The tower strikes twelve. Below, the whole street stops to look up, and Tock, for the first time ever, takes a second bow.'],
  perigee: ['From the observatory, Perigee has seen how this ends in most of the nearby futures. There is one good one. It involves a great deal of punching.', 'With the city lights turned down for one night, everyone finally sees the stars. Something up there waves back. Perigee pretends to be surprised.'],
  sunder: ['A lighthouse is only worth keeping if there is somebody to guide home. The Landlord wants the lamp room for a hot tub.', 'Sunder mends the lantern with gold thread and hangs it on the tallest roof in the city. No one has been lost in the fog since.'],
  isobar: ['Every storm Isobar ever chased has blown toward the same building. Isobar does not believe in luck, but does believe in air pressure.', 'The Penthouse becomes a weather station. The forecast is taped to the elevator each morning, and it is right nearly half the time.'],
  fathom: ['Fathom came up from the deep to find out what the banging was. It was wrecking balls. Fathom has decided, politely, that it will stop.', 'The rooftop pool is open to everyone now. The lifeguard is four inches long and takes the job extremely seriously.'],
  vitrine: ['Vitrine was hired to steal the deed to the city. Then Vitrine read it, and saw their own address on page nine.', 'The deed is gone, the safe is empty, and nobody can say who did it. Five different witnesses describe the same person in five places at once.'],
  clatter: ['The junkyard is not junk. It is parts. Try telling that to someone who throws away a whole neighborhood.', 'Clatter builds a playground out of nine wrecking balls and a private elevator. The slide is four floors tall. There is a line around the block.'],
  regalia: ['Regalia has ruled the city for years, and the only problem is that nobody has noticed. Now some building in a suit claims to own the place. There can be only one unelected ruler of this city.', 'Regalia moves the throne into the Penthouse and passes a first and only law: everyone may do as they please. It is, by some distance, the most popular thing any ruler has ever done.'],
  cornice: ['Cornice sat on the corner of the old bank for three hundred years and never complained once. This morning somebody taped a demolition notice to their face.', 'The bank stays. Cornice climbs back to the same corner, folds both wings, and shuts their eyes. The pigeons have left a little space on each side, as a mark of respect.'],
  tumble: ['The laundromat on Ninth is being turned into a parking garage. The regulars signed a petition. The third washer from the left decided to deliver it in person.', 'The laundromat is open all night again. The third washer from the left is free to use, never eats a sock, and has a medal taped above the coin slot.'],
  oompah: ['The parade has gone down Main Street every spring since anyone can remember. This year the street has been sold, and there is a fence where the music goes.', 'The parade goes up the stairs instead, forty floors of it, and comes out on the roof still in time. It can be heard in three neighboring cities.'],
  rerun: ['Rerun has watched this city from a shop window for forty years, and has seen every kind of villain. This one is not even original. Rerun already knows how it ends.', 'That is not how it ended last time. Rerun plays the whole thing back twice, then a third time, just for the good part. Nobody changes the channel.'],
  skep: ['There are nine hives on nine rooftops, and sixty thousand bees who would like a word with the person who ordered the wrecking ball.', 'The Penthouse garden is in flower by June. There is honey on every doorstep in the building, and one small jar, unlabeled, on the way to wherever landlords go.'],
  proof: ['Proof was meant to be tomorrow morning\'s bread. Then the bakery got a letter, the ovens went cold, and somebody had to get up early and do something about it.', 'The ovens are lit by four and the line is out the door by six. Proof works the counter now, a little bigger every day, and gives away the ends for free.'],
  parcel: ['There is one letter in the bag that Parcel has not been able to deliver. It is addressed to the owner of the city, top floor, and there are a great many people in the way.', 'Delivered, signed for, and only four minutes late. Inside the envelope is a single line in very neat writing: this was never yours. Parcel tips the cap and starts the afternoon round.'],
  scoop: ['The cart has been rolling downhill since the summer before last. Scoop has made peace with that. What Scoop will not accept is running out of hill.', 'It turns out that if you hit a building hard enough, the cart stops. Scoop parks in the shade, hands out four hundred free cones, and looks at the brakes for a while. Then takes them off again.'],
  gloam: ['An umbrella and a raincoat were left on a roof, and nobody ever came back for them. If the roof goes, how would anybody know where to look?', 'Someone does come back, years later, in the rain. The coat fits. The umbrella opens. For one evening, there is somebody home.'],
};
const ROUND_NAMES = ['ROUND ONE', 'ROUND TWO', 'TEAM UP', 'SURPRISE DELIVERY', 'FACE YOURSELF', 'THE TOP FLOOR'];
const Arcade = {
  on: false, r: 0, ladder: [], hero: 0, tries: 0,
  start(hero) {
    if (hero < 0) hero = pick(Progress.roster()); const L = UI.level, lo = Math.max(1, L - 1), hi = L > 1 ? Math.min(4, L + 1) : 1,   // the last two fights step up, except on Easy
       foes = HEROES.map((_, i) => i).filter(i => i !== hero && !HEROES[i].boss && !HEROES[i].secret).sort(() => Math.random() - .5);
    Object.assign(this, { on: true, r: 0, hero, tries: 0, level: L, ladder: [
      { foes: [foes[0]], stage: 0, level: lo }, { foes: [foes[1]], stage: 1, level: lo }, { ally: foes[2], foes: [foes[3], foes[4]], stage: 2, level: L, events: true },
      { foes: [foes[5]], stage: 0, level: L, items: true }, { foes: [hero], stage: 1, level: hi, mirror: true, events: true }, { foes: [BOSS], stage: 3, level: hi, boss: true },
    ] });
    this.story(HEROES[hero].name, TALES[HEROES[hero].id][0], [[hero, 0]], [['Begin', () => this.versus()], ['Back', () => UI.select('arcade')]]);
  },
  look() { return Progress.look(HEROES[this.hero].id); },
  story(title, text, cast, buttons, kicker = 'THE STORY SO FAR', extra = '') {
    $('#sKick').textContent = kicker; $('#sTitle').textContent = title; $('#sTitle').style.color = HEROES[cast[0][0]].col; $('#sText').textContent = text; $('#sExtra').innerHTML = extra; $('#sDots').innerHTML = this.ladder.map((_, i) => `<i class="${i < this.r ? 'done' : i === this.r ? 'now' : ''}"></i>`).join('');
    const box = $('#sButtons'); box.innerHTML = ''; buttons.forEach(([n, fn], i) => { const b = el('button', 'btn' + (i ? '' : ' main'), n); b.onclick = () => { Snd.play('ui'); fn(b); }; if (!i) b.dataset.first = 1; box.append(b); });
    UI.cast(cast); if (!M.demo) UI.attract(); UI.paused = false; UI.show('story');
  },
  versus() {
    const R = this.ladder[this.r], F = R.foes.map(i => HEROES[i]), me = HEROES[this.hero], names = F.map(h => h.name).join(' & ');
    const text = R.boss ? 'The elevator doors open on the very last floor. "You are late with the rent," says a voice like a slamming door.' : R.mirror ? 'The windows are so clean up here that your reflection steps right out of one. It does not look friendly.' : R.ally ? `${HEROES[R.ally].name} is heading the same way, and has decided you could use a hand.` : `${names} is not letting anybody past without a fight. "${STYLE[F[0].id].say}"`;
    this.story(me.name + ' vs ' + names, text, [[this.hero, 0], ...(R.ally !== undefined ? [[R.ally, 0]] : []), ...R.foes.map(i => [i, 1])], [['Fight', () => this.fight()], ['Quit arcade', () => this.quit()]], `${ROUND_NAMES[this.r]}  ·  ${STAGES[R.stage].name}`);
    if (R.boss) Snd.say('landlord');
  },
  fight() {
    const R = this.ladder[this.r], k = this.look(), boss = !!R.boss;
    const slots = [{ hero: this.hero, human: true, team: 0, style: k.style, outfit: k.o, stocks: 3 }]; if (R.ally !== undefined) slots.push({ hero: R.ally, team: 0, stocks: 2, level: Math.max(2, R.level), tag: 'ALLY' });
    for (const h of R.foes) slots.push({ hero: h, team: 1, stocks: boss && R.level < 2 ? 1 : 2, level: R.level, style: R.mirror ? (k.style === 'night' ? 'gold' : 'night') : 0, tag: boss ? 'BOSS' : 'CPU' });
    UI.launch({ slots, stage: R.stage, level: R.level, stocks: 2, teams: true, items: !!R.items, events: !!R.events, arcade: true });
  },
  done(won) {
    if (!won) { this.tries++; this.story('Knocked down', 'You hit the awning, bounce twice, and land in a cart of oranges. The elevator is still working.', [[this.hero, 0]], [['Try again', () => this.fight()], ['Quit arcade', () => this.quit()]], ROUND_NAMES[this.r]); return; }
    const id = HEROES[this.hero].id, fresh = Progress.won(id); this.r++;
    if (this.r < this.ladder.length) { this.versus(); if (fresh.length) $('#sExtra').innerHTML = unlockHtml(fresh); return; }
    fresh.push(...Progress.beat(id, this.level)); this.on = false; Snd.say('champion');
    this.story(HEROES[this.hero].name, TALES[id][1], [[this.hero, 0, 'win']], [['Title screen', () => UI.title()], ['Play again', () => UI.select('arcade')], ['Wardrobe', () => UI.wardrobe(this.hero)], ...(SITE.url ? [['Challenge a friend', b => Share.send(Share.champion(id, this.level, this.tries), b)]] : [])], this.tries ? `CHAMPION  ·  ${this.tries} ${this.tries === 1 ? 'retry' : 'retries'}` : 'CHAMPION  ·  NEVER BEATEN', unlockHtml(fresh));
  },
  quit() { this.on = false; UI.title(); },
};
const unlockHtml = L => L.length ? '<b>UNLOCKED</b>' + L.map(x => `<span>${x}</span>`).join('') : '';

// ── Practice room ───────────────────────────────────────────────────────────
const Practice = {
  dummy: 0, full: true, heal: true, hero: 0, last: 0,
  start(hero) {
    if (hero < 0) hero = pick(Progress.roster()); this.hero = hero; const k = Progress.look(HEROES[hero].id); let d; do d = pick(Progress.roster()); while (d === hero);
    UI.launch({ slots: [{ hero, human: true, style: k.style, outfit: k.o }, { hero: d, tag: 'DUMMY' }], stage: Progress.stage(STAGES[UI.stage]) ? UI.stage : 0, level: 2, stocks: 99, practice: true }); this.apply(); this.list();
  },
  apply() { const f = M.fighters[1]; if (f && M.cfg.practice) f.brain = this.dummy === 2 ? new Brain(UI.level) : { think: q => { const i = newInput(); if (Math.abs(q.x) > M.hw - 40 || q.state === 'ledge') { i.x = -sign(q.x); if (q.state === 'ledge') i.jump = q.st > 30; else if (!q.gnd && q.vy > 2 && M.tick % 20 < 3) { if (q.jumps < 2) i.jump = true; else { i.spc = true; i.y = -1; } } } else if (this.dummy === 1) { i.jump = M.tick % 110 < 4; i.x = Math.sin(M.tick * .02) > 0 ? .5 : -.5; } return i; } };
    $('#pDummy').textContent = 'Dummy: ' + ['Stands still', 'Moves around', 'Fights back'][this.dummy]; $('#pFull').textContent = 'Always full bar: ' + (this.full ? 'On' : 'Off'); $('#pHeal').textContent = 'Dummy heals: ' + (this.heal ? 'On' : 'Off'); },
  list() {
    const h = HEROES[this.hero], T = Touch.on, s = UI.simple, A = T ? 'Attack' : 'F', Sp = T ? 'Special' : 'E', J = T ? 'Jump' : 'W';
    const rows = s ? [['jab', 'Combo', `${A} ×3, up close`], ['side', 'Strong hit', `${A}, a step away`], ['up', 'Upward hit', `${A}, rival above`], ['fair', 'Air hit', `${J}, then ${A}`], ['s', h.specials[1], `${Sp}, up close`], ['n', h.specials[0], `${Sp}, far away`], ['u', h.specials[2], T ? `Up + ${Sp}` : `W + ${Sp}`], ['sig', h.sigName, `${Sp}, full bar`]]
      : [['jab', 'Combo', `${A} ×3`], ['side', 'Strong hit', `← → + ${A}`], ['up', 'Upward hit', `↑ + ${A}`], ['down', 'Low hit', `↓ + ${A}`], ['fair', 'Air hit', `${J}, then → + ${A}`], ['n', h.specials[0], Sp], ['s', h.specials[1], `← → + ${Sp}`], ['u', h.specials[2], `↑ + ${Sp}`], ['sig', h.sigName, T ? 'Signature' : 'T']];
    $('#pMoves').innerHTML = rows.map(([k, n, how]) => `<div data-m="${k}"><b>${n}</b><span>${how}</span></div>`).join('');
  },
  step() {
    const [a, b] = M.fighters; if (this.full && a.sigT <= 0) a.meter = 100; if (b.state === 'hurt') this.last = M.tick; if (this.heal && b.pct > 0 && M.tick - this.last > 200) { b.pct = Math.max(0, b.pct - 3); }
    const m = a.move; if (m !== this.shown) { this.shown = m; let k = m ? m.slot || Object.keys(a.def.moves).find(q => a.def.moves[q] === m) : ''; if (/^jab/.test(k)) k = 'jab'; if (/air$/.test(k)) k = k === 'uair' && !UI.simple ? 'fair' : 'fair'; for (const d of $('#pMoves').children) d.classList.toggle('lit', d.dataset.m === k); }
  },
  click(w) { if (w === 'dummy') this.dummy = (this.dummy + 1) % 3; if (w === 'full') this.full = !this.full; if (w === 'heal') this.heal = !this.heal; if (w === 'reset') { M.fighters[1].pct = 0; M.fighters[0].pct = 0; } this.apply(); if (document.activeElement) document.activeElement.blur(); },
};
