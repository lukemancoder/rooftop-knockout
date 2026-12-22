'use strict';
// ── Sharing and friend challenges ───────────────────────────────────────────
// A challenge link carries only a hero and a difficulty. Both are looked up in
// the game's own lists, so nothing typed into a link is ever shown or run.
const LEVELS = ['', 'Easy', 'Normal', 'Hard', 'Expert'];
const Share = {
  name: id => HEROES.find(h => h.id === id).name.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()),
  // What each Share button sends.
  game: () => ({ text: `Rooftop Knockout: ${HEROES.length - 1} odd heroes and one very angry landlord. It's free and there's nothing to install.`, q: '' }),
  match() {
    const w = M.winner, me = M.fighters.find(f => f.human >= 0), won = me.team === w.team, id = won ? me.def.id : w.def.id, n = Share.name(id), lv = M.cfg.level;
    return { text: won ? `I won as ${n} on ${LEVELS[lv]} in Rooftop Knockout. Can you beat ${n}?` : `${n} just knocked me off a roof in Rooftop Knockout. Can you beat them?`, q: `?vs=${id}&lv=${lv}` };
  },
  champion: (id, lv, tries) => ({ text: `I beat The Landlord as ${Share.name(id)} on ${LEVELS[lv]}${tries ? '' : ' without losing a fight'} in Rooftop Knockout. Can you?`, q: `?arcade=${id}&lv=${lv}` }),
  // Phones get their own share menu. Everywhere else the message is copied, ready to paste.
  async send({ text, q }, btn) {
    const url = SITE.url + q;
    if (Touch.on && navigator.share) { try { await navigator.share({ title: 'Rooftop Knockout', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const ok = await this.copy(text + ' ' + url), was = btn.dataset.was || btn.textContent; btn.dataset.was = was; btn.textContent = ok ? 'Copied! Now paste it' : 'Could not copy';
    clearTimeout(btn.timer); btn.timer = setTimeout(() => { btn.textContent = was; delete btn.dataset.was; }, 2600);
  },
  async copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* blocked here, so use the older way */ }
    const t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed either */ } t.remove(); return ok;
  },
  // Someone opened a challenge link: show it before the title screen.
  open() {
    const p = new URLSearchParams(location.search), at = k => HEROES.findIndex(h => h.id === p.get(k) && !h.boss), foe = at('vs'), champ = at('arcade'); if (foe < 0 && champ < 0) return;
    const lv = clamp(Math.round(+p.get('lv')) || 2, 1, 4), who = this.name(HEROES[foe < 0 ? champ : foe].id), later = ['Not now', () => UI.title()], kick = 'YOU HAVE BEEN CHALLENGED';
    try { history.replaceState(null, '', location.pathname); } catch { /* opened as a file */ } Arcade.ladder = [];
    if (foe >= 0) Arcade.story('Beat ' + who, `A friend wants to see if you can knock ${who} off the roof on ${LEVELS[lv]}. Pick any hero you like.`, [[foe, 0]], [['Accept', () => { const s = UI.slots; UI.level = lv; UI.teams = false; UI.sel = 0; s[0].kind = 'human'; s[1] = { kind: 'cpu', hero: foe, team: 1 }; s[2].kind = s[3].kind = 'off'; UI.select('versus'); }], later], kick);
    else Arcade.story('Beat The Landlord', `A friend did it as ${who} on ${LEVELS[lv]}. Six fights stand between you and the top floor. Pick your hero.`, [[BOSS, 0]], [['Accept', () => { UI.level = lv; UI.select('arcade'); }], later], kick);
  },
};
