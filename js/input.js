/* input.js — every screen size, and every way of holding on.
   Three jobs. (1) Measure the window and hand the stylesheet two numbers: --t, how big words are, and --s, how big the
   things on the board are. (2) Know which hands are on it: mouse, touch, keys or pad. The prompts follow the last one
   used. (3) Let the arrows or a gamepad reach everything a mouse can: move to a thing, press it, close it, scroll it,
   type a name with it. Walking about has its own hands (room.js), and so does the 1987 game (shmup.js). */
'use strict';
(() => {
  const { el, clamp } = TW, $ = s => document.querySelector(s), root = document.documentElement, body = document.body;

  /* ---------- the window ---------- */
  const fit = TW.fit = { s: 1, t: 1, compact: false };
  function measure() {
    const W = innerWidth, H = innerHeight, q = Math.min(W / 1280, H / 720);
    fit.compact = q < .8; fit.tall = H > W;
    fit.s = clamp(q, fit.compact ? .62 : .88, 2.4); fit.t = clamp(q, H < 500 ? .8 : .94, 2.4);
    root.style.setProperty('--t', fit.t.toFixed(3)); root.style.setProperty('--s', fit.s.toFixed(3));
    body.classList.toggle('compact', fit.compact); body.classList.toggle('tall', fit.tall); body.classList.toggle('low', H < 500);
  }
  measure(); addEventListener('resize', measure);

  /* ---------- whose hands ---------- */
  const KINDS = ['mouse', 'touch', 'keys', 'pad'];
  TW.device = '';
  function use(d) {
    if (TW.device === d) return; TW.device = d; KINDS.forEach(k => body.classList.toggle('by-' + k, k === d));
    if (d === 'mouse' || d === 'touch') pick(null); dispatchEvent(new Event('hands'));
  }
  TW.prompt = o => o[TW.device] || o.mouse; // { mouse, touch, keys, pad } -> the one to show
  let sel = null, px = -1, py = -1;
  addEventListener('pointerdown', e => use(e.pointerType === 'mouse' ? 'mouse' : 'touch'), true);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (Math.abs(e.clientX - px) + Math.abs(e.clientY - py) > 3 || e.movementX * e.movementX + e.movementY * e.movementY > 16) use('mouse'); px = e.clientX; py = e.clientY; }, true);

  /* ---------- what can be reached from here ---------- */
  const active = id => $(id).classList.contains('active');
  const walking = () => { const c = TW.Room && TW.Room.cur; return !!(c && c.set.body.wants); };
  const seen = e => { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const reach = r => [...r.querySelectorAll('*')].filter(e => (e.onclick || e.matches('button, input, select, a[href]')) && !e.disabled && !e.matches('.hot.done') && seen(e));
  function where() { // -> the panel on top, and whether a press only turns the page
    const up = [...document.querySelectorAll('.osk')].pop() || [...document.querySelectorAll('.ovl')].pop(); if (up) return { r: up };
    if (active('#gate')) return { r: $('#gate') }; if (active('#forum')) return { r: $('#forum') };
    if (!active('#novel') || walking()) return null;
    if ($('#choices').children.length) return { r: $('#choices') };
    if (TW.VN.waiting) return { page: true };
    return $('#hotspots').children.length ? { r: $('#hotspots') } : { page: true };
  }
  function pick(e) {
    if (sel) sel.classList.remove('sel'); sel = e; if (!e) return;
    e.classList.add('sel'); if (e.matches('input, select, button')) e.focus({ preventScroll: true }); else if (document.activeElement && document.activeElement !== body) document.activeElement.blur();
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  const scroller = r => [r, ...r.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
  // a long line on a small phone runs on below the text box: show the rest of it before the page turns
  const box = $('#textbox');
  const unread = () => TW.VN.waiting && $('#more').style.visibility === 'visible' && $('#text').getBoundingClientRect().bottom > box.getBoundingClientRect().bottom + 2;
  const leaf = dy => box.scrollBy({ top: dy * box.clientHeight * .8 }); // not smooth: a second press must see where the first one got to
  function turn() { if (unread()) return leaf(1); box.scrollTop = 0; TW.VN.advance(); }
  function move(dx, dy) {
    const w = where(); if (!w) return false; if (!w.r) { if (dy) leaf(dy); return !!dy; }
    const all = reach(w.r), sc = scroller(w.r); if (!all.includes(sel)) sel = null;
    if (sel && dx && sel.tagName === 'SELECT') { sel.selectedIndex = clamp(sel.selectedIndex + dx, 0, sel.options.length - 1); sel.onchange && sel.onchange(); return true; }
    if (!sel) { // the first thing on the screen
      const on = all.filter(e => { const q = e.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight; }), first = on.find(e => !e.matches('.ovl-x') && !e.closest('.nb')) || on[0];
      if (first) { pick(first); return true; } if (sc && dy) sc.scrollBy({ top: dy * innerHeight * .4, behavior: 'smooth' }); return true;
    }
    const a = sel.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
    for (const e of all) {
      if (e === sel || e.contains(sel)) continue; const b = e.getBoundingClientRect();
      const gapX = Math.max(0, b.left - a.right, a.left - b.right), gapY = Math.max(0, b.top - a.bottom, a.top - b.bottom), bx = b.left + b.width / 2 - ax, by = b.top + b.height / 2 - ay;
      if ((dx ? bx * dx : by * dy) <= 4 || (dx ? gapX < gapY * .5 && !gapX : gapY < gapX * .3 && !gapY)) continue;
      const s = dx ? Math.abs(bx) + gapY * 4 + Math.abs(by) * .3 : Math.abs(by) + gapX * 3 + Math.abs(bx) * .3; if (s < bs) { bs = s; best = e; }
    }
    // things to read come before things to press: turn the page a little if the next button is far down it
    if (dy && sc) {
      const q = best && best.getBoundingClientRect(), more = dy > 0 ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 4 : sc.scrollTop > 4;
      if (more && (!best || best.closest('.nb') || (sc.contains(best) && (dy > 0 ? q.top > innerHeight * 1.1 : q.bottom < -innerHeight * .1)))) { sc.scrollBy({ top: dy * innerHeight * .4, behavior: 'smooth' }); return true; }
    }
    if (best) { pick(best); TW.AU.sfx('key', .4); } return true;
  }
  function press() { // -> true if it did something
    const w = where(); if (!w) return false; if (w.page) { turn(); return true; }
    if (!sel || !w.r.contains(sel) || !seen(sel)) { move(0, 1); return true; }
    if (sel.matches('input')) { if (TW.device === 'pad' && !sel.readOnly) osk(sel); return true; }
    const s = sel; if (!s.matches('select')) { s.click(); if (!document.contains(s)) sel = null; } return true;
  }
  function back() { const w = where(); if (!w || !w.r) return; const x = w.r.querySelector('.ovl-x, .osk-x'); if (x) x.click(); else if (w.r.id === 'forum') TW.Browser.back(); }
  TW.back = back; // the real Back button does the same (browser.js)

  /* ---------- keys ---------- */
  const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || !e.isTrusted && !e.fromPad && e.key === undefined) return;
    if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) use('keys');
    const w = where(); if (!w) return; const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (w.page) { // novel.js also listens for Enter and space, so take them first while there is more to read
      if (DIR[e.key] && DIR[e.key][1] && box.scrollHeight > box.clientHeight) { leaf(DIR[e.key][1]); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { if (e.repeat) eat(); else if (!unread()) box.scrollTop = 0; else { leaf(1); eat(); } } // a held key does nothing: not even back to the top
      return;
    }
    const typing = document.activeElement && document.activeElement.tagName === 'INPUT';
    if (w.r) {
      if (DIR[e.key] && !(typing && DIR[e.key][0])) { move(...DIR[e.key]); return eat(); }
      if ((e.key === 'PageDown' || e.key === 'PageUp') && scroller(w.r)) { const sc = scroller(w.r); sc.scrollBy({ top: (e.key === 'PageDown' ? .8 : -.8) * Math.min(innerHeight, sc.clientHeight), behavior: 'smooth' }); return eat(); }
      if (e.key === 'Escape') { back(); return eat(); }
      if ((e.key === 'Enter' || e.key === ' ') && !typing) { if (!e.repeat) press(); return eat(); }
    }
  }, true);

  // a tap or a click is a press too (novel.js turns the page on any click that gets to it)
  addEventListener('click', e => {
    if (!active('#novel') || e.target.closest('.piece, #choices, .hot, .ovl, .osk')) return;
    if (unread()) { e.stopPropagation(); leaf(1); } else box.scrollTop = 0;
  }, true);

  /* ---------- pad ---------- */
  const was = {}, rep = { d: null, t: 0 };
  function poll(now) {
    requestAnimationFrame(poll);
    const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean); if (!p) return;
    const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = i => p.axes[i] || 0, hit = i => { const d = b(i), h = d && !was[i]; was[i] = d; return h; };
    if (p.buttons.some(q => q.pressed) || p.axes.slice(0, 4).some(a => Math.abs(a) > .4)) use('pad');
    const A = hit(0), Bk = hit(1), st = hit(9);
    if (st && active('#game')) TW.pressed.p = true;
    const w = where(); if (!w || active('#game') || active('#run')) { rep.d = null; return; }
    const dx = b(14) || ax(0) < -.5 ? -1 : b(15) || ax(0) > .5 ? 1 : 0, dy = dx ? 0 : b(12) || ax(1) < -.5 ? -1 : b(13) || ax(1) > .5 ? 1 : 0, d = dx || dy ? dx + ',' + dy : null;
    if (d !== rep.d) { rep.d = d; rep.t = now + 380; if (d) move(dx, dy); } else if (d && now > rep.t) { rep.t = now + 130; move(dx, dy); }
    if (Math.abs(ax(3)) > .25) { const sc = w.r ? scroller(w.r) : box; if (sc) sc.scrollTop += ax(3) * 14; }
    if (A || st) press(); if (Bk) back();
  }
  requestAnimationFrame(poll);
  // with keys or a pad there is always something selected, so that you can see where you are
  setInterval(() => { if (TW.device !== 'keys' && TW.device !== 'pad') return; const w = where(); if (!w || !w.r) { if (sel) pick(null); return; } if (!sel || !w.r.contains(sel) || !seen(sel)) { sel && sel.classList.remove('sel'); sel = null; if (reach(w.r).length && !(document.activeElement && w.r.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' && TW.device === 'keys')) move(0, 1); } }, 180);

  // a pad has no letters on it
  function osk(inp) {
    if ($('.osk')) return; const o = el('div', 'osk', '<div class="osk-win"><div class="osk-v"></div><div class="osk-k"></div></div>'), v = o.querySelector('.osk-v'), k = o.querySelector('.osk-k');
    const show = () => { v.textContent = (inp.type === 'password' ? '*'.repeat(inp.value.length) : inp.value) + '_'; }, end = () => { o.remove(); pick(inp); };
    const key = (t, fn, c) => { const q = el('button', c || '', t); q.onclick = () => { fn(); show(); TW.AU.sfx('key', .4); }; k.appendChild(q); };
    for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/~_') key(c, () => { if (inp.maxLength < 0 || inp.value.length < inp.maxLength) inp.value += c; });
    key('space', () => { inp.value += ' '; }, 'wide'); key('&#9003;', () => { inp.value = inp.value.slice(0, -1); }, 'wide');
    key('close', end, 'wide osk-x'); key('OK', () => { end(); inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }, 'wide');
    show(); body.appendChild(o); pick(k.firstChild);
  }

  // yes or no, in a box that every kind of hand can answer
  TW.ask = text => new Promise(res => {
    const o = el('div', 'ovl on ask', `<div class="ovl-win"><p>${text}</p><button class="ask-y">yes</button> <button class="ovl-x">no</button></div>`), end = v => { o.remove(); res(v); };
    o.querySelector('.ask-y').onclick = () => end(true); o.querySelector('.ovl-x').onclick = () => end(false); body.appendChild(o);
  });

  /* ---------- the 1987 game, under a thumb ----------
     Drag anywhere: the ship follows the finger. It fires by itself. */
  const T = TW.thumb = { on: false, dx: 0, dy: 0 };
  const g = $('#game'), pads = el('div', '', '<button data-k="pause">II</button>'); pads.id = 'thumbs'; g.appendChild(pads);
  let fid = null, lx = 0, ly = 0;
  g.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return; const k = e.target.dataset && e.target.dataset.k; e.preventDefault();
    if (k) { TW.pressed.p = true; return; }
    if (fid == null) { fid = e.pointerId; lx = e.clientX; ly = e.clientY; T.on = true; }
  });
  g.addEventListener('pointermove', e => { if (e.pointerId !== fid) return; T.dx += e.clientX - lx; T.dy += e.clientY - ly; lx = e.clientX; ly = e.clientY; });
  const off = e => { if (e.pointerId === fid) { fid = null; T.on = false; T.dx = T.dy = 0; } };
  addEventListener('pointerup', off); addEventListener('pointercancel', off);

  use(matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse');
})();
