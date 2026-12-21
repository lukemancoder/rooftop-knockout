'use strict';
// ── Touch controls ──────────────────────────────────────────────────────────
// A floating thumb stick on the left half and buttons on the right. Buttons
// press the same keys player 1 uses, so the fight code needs no special cases.
const Touch = {
  on: matchMedia('(pointer: coarse)').matches || /[?&]touch\b/.test(location.search),
  x: 0, y: 0, id: null,
  init() {
    if (!this.on) return;
    document.body.classList.add('touch');
    const zone = document.getElementById('stickZone'), base = document.getElementById('stick'), nub = base.firstElementChild, R = 46;
    let ox = 0, oy = 0;
    const move = e => {
      let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
      if (d > R) { ox += dx * (1 - R / d); oy += dy * (1 - R / d); dx *= R / d; dy *= R / d; base.style.left = ox + 'px'; base.style.top = oy + 'px'; }   // the stick follows a thumb that drifts
      nub.style.transform = `translate(${dx}px, ${dy}px)`;
      const x = dx / R, y = dy / R;
      this.x = Math.abs(x) < .28 ? 0 : clamp(x * 1.25, -1, 1);
      this.y = Math.abs(y) > .62 && Math.abs(y) > Math.abs(x) * 1.2 ? sign(y) : 0;    // only a clear push counts as up or down
    };
    const end = e => { if (e.pointerId !== this.id) return; this.id = null; this.x = this.y = 0; nub.style.transform = ''; base.classList.remove('held'); base.style.left = base.style.top = ''; };
    zone.addEventListener('pointerdown', e => { if (this.id !== null) return; this.id = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } ox = e.clientX; oy = e.clientY; base.style.left = ox + 'px'; base.style.top = oy + 'px'; base.classList.add('held'); move(e); });
    zone.addEventListener('pointermove', e => { if (e.pointerId === this.id) move(e); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, end);
    for (const b of document.querySelectorAll('#touch [data-key]')) {
      const code = b.dataset.key, off = () => { Keys.down.delete(code); b.classList.remove('held'); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } Keys.down.add(code); Keys.latch.add(code); b.classList.add('held'); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off);
    }
    // iPhone Safari: no pinch, long-press menu or bounce while playing.
    for (const n of ['gesturestart', 'contextmenu']) document.addEventListener(n, e => e.preventDefault());
    document.getElementById('touch').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  },
  release() { this.id = null; this.x = this.y = 0; Keys.down.clear(); for (const b of document.querySelectorAll('#touch .held')) b.classList.remove('held'); },
};
Touch.init();
