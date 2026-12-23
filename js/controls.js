/* controls.js — how Rapture Raiders is held.
   Left stick (or d-pad, or keys) flies. Right stick (or mouse, or the drag on FIRE) aims the turret while you are locked on
   to a ship. Three buttons: FIRE, LOCK, BOMB; and PAUSE. Every key and button can be changed, and the choice is kept.
   On a touch screen there is a stick under the left thumb and buttons under the right. */
'use strict';
TW.Ctl = (() => {
  const { el } = TW, KEY = 'rr-controls';
  const ACTS = [['up', 'Up'], ['down', 'Down'], ['left', 'Left'], ['right', 'Right'], ['fire', 'Fire'], ['lock', 'Lock on / let go'], ['bomb', 'Bomb'], ['pause', 'Pause']];
  const DEF = () => ({
    keys: { up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], fire: ['KeyZ', 'Space'], lock: ['KeyX', 'ShiftLeft'], bomb: ['KeyC', 'KeyB'], pause: ['KeyP', 'Escape'] },
    pad: { up: [12], down: [13], left: [14], right: [15], fire: [0, 7], lock: [2, 5], bomb: [1, 4], pause: [9] },
  });
  let map = DEF();
  try { const m = JSON.parse(localStorage.getItem(KEY)); if (m && m.keys && m.pad) for (const w of ['keys', 'pad']) for (const [a] of ACTS) if (Array.isArray(m[w][a])) map[w][a] = m[w][a]; } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {} };

  const down = new Set(), hits = {}, mouse = { fire: 0, lock: 0, bomb: 0, x: 0, y: 0, at: -1e9 }, touch = { x: 0, y: 0, ax: 0, ay: 0, fire: 0, lock: 0, bomb: 0 };
  const playing = () => document.getElementById('game').classList.contains('active') && !document.querySelector('.ovl');
  const hit = a => { hits[a] = 1; };
  let listen = null; // the settings screen waiting for a key or a button
  addEventListener('keydown', e => {
    if (listen) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) listen('keys', e.code); return; }
    if (!playing()) return;
    const a = ACTS.find(([k]) => map.keys[k].includes(e.code)); if (!a) return;
    e.preventDefault(); if (!e.repeat) { down.add(e.code); hit(a[0]); }
  }, true);
  addEventListener('keyup', e => down.delete(e.code), true);
  const clear = () => { down.clear(); mouse.fire = mouse.lock = mouse.bomb = 0; Object.assign(touch, { x: 0, y: 0, ax: 0, ay: 0, fire: 0, lock: 0, bomb: 0 }); for (const k in hits) delete hits[k]; };
  addEventListener('blur', clear);

  const BTN = ['fire', 'bomb', 'lock'];
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || !playing() || e.target.closest('button') || !BTN[e.button]) return; mouse[BTN[e.button]] = 1; hit(BTN[e.button]); }, true);
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && BTN[e.button]) mouse[BTN[e.button]] = 0; }, true);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = performance.now(); } }, true);
  addEventListener('contextmenu', e => { if (document.getElementById('game').classList.contains('active')) e.preventDefault(); });

  /* ---------- pads: the first one plays; a second one is the second player ---------- */
  const was = [{}, {}], DZ = .22;
  const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected !== false);
  const curve = (x, y) => { const m = Math.hypot(x, y); if (m < DZ) return [0, 0]; const k = Math.min(1, (m - DZ) / (1 - DZ - .08)) / m; return [x * k, y * k]; };
  function readPad(i) {
    const p = pads()[i], o = { mx: 0, my: 0, ax: 0, ay: 0, fire: 0, lock: 0, bomb: 0, pause: 0, on: !!p }, w = was[i]; if (!p) return o;
    const b = a => map.pad[a].some(n => p.buttons[n] && (p.buttons[n].pressed || p.buttons[n].value > .4));
    [o.mx, o.my] = curve(p.axes[0] || 0, p.axes[1] || 0); [o.ax, o.ay] = curve(p.axes[2] || 0, p.axes[3] || 0);
    if (b('left')) o.mx = -1; if (b('right')) o.mx = 1; if (b('up')) o.my = -1; if (b('down')) o.my = 1;
    for (const a of ['fire', 'lock', 'bomb', 'pause']) { const d = b(a); o[a] = d ? 1 : 0; o[a + 'Hit'] = d && !w[a]; w[a] = d; }
    return o;
  }
  (function wait() { // a button pressed for the settings screen
    requestAnimationFrame(wait); if (!listen) return; const p = pads()[0]; if (!p) return;
    const n = p.buttons.findIndex(b => b.pressed); if (n < 0) { listen.free = true; return; } if (listen.free) listen('pad', n);
  })();

  /* what the hands are doing: mx,my fly (0 to 1 each way), ax,ay aim, fire is held, lockHit and bombHit are presses */
  function read(second) {
    if (second) return readPad(1);
    const o = readPad(0), k = a => map.keys[a].some(c => down.has(c));
    if (!playing()) { clear(); return Object.assign(o, { mx: 0, my: 0, fire: 0, lockHit: 0, bombHit: 0, pauseHit: 0 }); }
    if (k('left')) o.mx = -1; if (k('right')) o.mx = o.mx === -1 && k('left') ? 0 : 1; if (k('up')) o.my = -1; if (k('down')) o.my = k('up') ? 0 : 1;
    if (touch.x || touch.y) { o.mx = touch.x; o.my = touch.y; } if (touch.ax || touch.ay) { o.ax = touch.ax; o.ay = touch.ay; }
    const m = Math.hypot(o.mx, o.my); if (m > 1) { o.mx /= m; o.my /= m; }
    o.fire = o.fire || k('fire') || mouse.fire || touch.fire ? 1 : 0;
    for (const a of ['lock', 'bomb', 'pause']) { o[a + 'Hit'] = o[a + 'Hit'] || hits[a] ? 1 : 0; delete hits[a]; }
    o.mouse = performance.now() - mouse.at < 2500 ? mouse : null;
    return o;
  }

  /* ---------- under two thumbs ---------- */
  const g = document.getElementById('game'), ui = el('div', '', '<div class="tp-l"><i></i></div><button class="tp-p" data-a="pause">II</button><button class="tp-b" data-a="bomb">BOMB</button><button class="tp-k" data-a="lock">LOCK</button><button class="tp-f" data-a="fire">FIRE</button>');
  ui.id = 'thumbs'; g.appendChild(ui); const L = ui.querySelector('.tp-l'), knob = L.firstChild, ids = {};
  g.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || e.target.closest('.ovl')) return; e.preventDefault(); const a = e.target.dataset && e.target.dataset.a;
    if (a) { hit(a); if (a in touch) touch[a] = 1; ids[e.pointerId] = { a, x: e.clientX, y: e.clientY }; e.target.classList.add('dn'); if (e.target.setPointerCapture) try { e.target.setPointerCapture(e.pointerId); } catch (x) {} return; }
    if (e.clientX > innerWidth * .6 || Object.values(ids).some(q => q.s)) return;
    ids[e.pointerId] = { s: 1, x: e.clientX, y: e.clientY }; L.style.left = e.clientX + 'px'; L.style.top = e.clientY + 'px'; L.classList.add('on');
  });
  addEventListener('pointermove', e => {
    const q = ids[e.pointerId]; if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y, m = Math.hypot(dx, dy);
    if (q.s) { const r = 46, k = m > r ? r / m : 1; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; [touch.x, touch.y] = m < 5 ? [0, 0] : [dx * k / r, dy * k / r]; if (m > r * 1.6) { q.x += dx * (1 - r * 1.6 / m); q.y += dy * (1 - r * 1.6 / m); L.style.left = q.x + 'px'; L.style.top = q.y + 'px'; } }
    else if (q.a === 'fire') [touch.ax, touch.ay] = m > 16 ? [dx / m, dy / m] : [0, 0];
  });
  const up = e => { const q = ids[e.pointerId]; if (!q) return; delete ids[e.pointerId]; if (q.s) { touch.x = touch.y = 0; L.classList.remove('on'); knob.style.transform = ''; } else { if (q.a in touch) touch[q.a] = 0; if (q.a === 'fire') touch.ax = touch.ay = 0; ui.querySelectorAll('.dn').forEach(b => b.dataset.a === q.a && b.classList.remove('dn')); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);

  /* ---------- names, and the screen where they are changed ---------- */
  const NAME = { Space: 'Space', ArrowUp: '\u2191', ArrowDown: '\u2193', ArrowLeft: '\u2190', ArrowRight: '\u2192', Escape: 'Esc', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', ControlLeft: 'L Ctrl', ControlRight: 'R Ctrl', AltLeft: 'L Alt', AltRight: 'R Alt', Enter: 'Enter', Backspace: 'Backspace', Tab: 'Tab' };
  const kn = c => NAME[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num '), PADN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3', 'D-pad \u2191', 'D-pad \u2193', 'D-pad \u2190', 'D-pad \u2192'], pn = n => PADN[n] || 'Button ' + n;
  const label = a => TW.device === 'pad' ? map.pad[a].map(pn)[0] : TW.device === 'touch' ? a.toUpperCase() : map.keys[a].map(kn)[0];
  function settings() {
    return new Promise(res => {
      const o = el('div', 'ovl on ctl', '<div class="ovl-win"><h2>CONTROLS</h2><p class="ctl-s">Left stick flies. Right stick or mouse aims the turret when you are locked on.<br>Mouse: left button fires, right button locks, wheel button bombs.</p><div class="ctl-t"></div><p class="ctl-m">&nbsp;</p><button class="ctl-d">Put them back</button> <button class="ovl-x">Done</button></div>'), t = o.querySelector('.ctl-t'), msg = o.querySelector('.ctl-m');
      const draw = () => {
        t.innerHTML = '<b></b><b>Keyboard</b><b>Gamepad</b>';
        for (const [a, n] of ACTS) {
          t.appendChild(el('span', '', n));
          for (const w of ['keys', 'pad']) { const b = el('button', '', map[w][a].map(w === 'keys' ? kn : pn).join(' or ') || '\u2014'); b.dataset.a = w + a; b.onclick = () => ask(w, a, b); t.appendChild(b); }
        }
      };
      const ask = (w, a, b) => {
        if (listen) return; b.textContent = w === 'keys' ? 'press a key' : 'press a button'; b.classList.add('ask'); msg.textContent = w === 'pad' && !pads().length ? 'No gamepad found. Press any button on it first.' : 'Esc leaves it as it was.';
        const done = () => { listen = null; msg.innerHTML = '&nbsp;'; draw(); const q = t.querySelector(`[data-a="${w + a}"]`); if (q) q.focus(); };
        setTimeout(() => { listen = (kind, code) => {
          if (kind === 'keys' && code === 'Escape' && a !== 'pause') return done(); if (kind !== w) return;
          for (const [x] of ACTS) if (x !== a && map[w][x].includes(code)) { map[w][x] = map[w][x].filter(c => c !== code); if (!map[w][x].length) map[w][x] = [map[w][a][0]]; } // the two trade places
          map[w][a] = [code]; keep(); TW.AU.sfx('click'); done();
        }; }, 150);
      };
      o.querySelector('.ctl-d').onclick = () => { if (listen) return; map = DEF(); keep(); draw(); };
      o.querySelector('.ovl-x').onclick = () => { if (listen) return; o.remove(); clear(); res(); };
      draw(); document.body.appendChild(o);
    });
  }
  return { read, settings, label, clear, pads, get map() { return map; }, get listening() { return !!listen; } };
})();
