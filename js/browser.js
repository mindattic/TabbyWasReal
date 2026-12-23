/* browser.js — the window the board is read in.
   Three jobs. (1) On a computer the game opens in a bare window of its own, with no Back button to hit by accident; where
   that can't be had (phones, blocked pop-ups) it runs in the page. (2) A 1999 browser is drawn around the board, with its
   own Back, Forward, Reload, Home, bookmarks and an address box; the pages behind them are in web.js. (3) The real Back (button, gesture,
   mouse button or Alt+Left) works that browser instead of leaving. It is only caught once the capture is open, never at
   the gate, and closing the tab or window always works. */
'use strict';
TW.Browser = (() => {
  const { $, el } = TW;
  const HOME = { k: 'board' }, DRAFT = { k: 'draft' };
  const own = /[?&]w\b/.test(location.search); // this is the bare window
  let bar, page, status, hist = [], at = -1;

  /* ---------- the bare window ---------- */
  let win = null;
  const url = () => location.href.split(/[?#]/)[0] + '?w' + location.hash;
  function detach() { // -> true if the game now has a window of its own
    if (own || matchMedia('(pointer: coarse)').matches) return false;
    try { win = window.open(url(), 'rrtruthers', `popup=yes,left=0,top=0,width=${screen.availWidth},height=${screen.availHeight}`); } catch (e) { win = null; }
    if (!win) return false;
    const g = $('#gate .gate-inner');
    g.innerHTML = `<div class="gate-line">The capture is open in its own window.</div><div class="gate-line dim">Leave this one where it is, or close it.</div><br><button id="gate-front">BRING IT TO THE FRONT</button> <button id="gate-here">OPEN IT HERE INSTEAD</button>`;
    $('#gate-front').onclick = () => { if (win && !win.closed) win.focus(); else win = window.open(url(), 'rrtruthers', `popup=yes,left=0,top=0,width=${screen.availWidth},height=${screen.availHeight}`); };
    $('#gate-here').onclick = () => { if (win && !win.closed) win.close(); location.href = url(); };
    return true;
  }

  const MARKS = [['board', 'RR Truther Board'], ['inn', 'Rainbow Motor Inn'], ['find', 'Lodestar'], ['cords', 'Cords'], ['knots', 'bracelets'], ['you', '']];

  /* ---------- the browser ---------- */
  const same = (a, b) => a && b && a.k === b.k && a.id === b.id && (a.q || '') === (b.q || '');
  const web = (k, q) => { TW.AU.sfx('click'); go(k === 'board' || k === 'bookmarks' ? HOME : { k, q }); };
  const cur = () => hist[at];
  // it was saved with somebody's history still in it: until it is used, Forward is lit on the board before you have been anywhere
  const ahead = () => hist[at + 1] || (cur() && cur().k === 'board' && !TW.save.get('draft') ? DRAFT : null);
  const canBack = () => at > 0 || !!cur() && cur().k !== 'board';
  function draw(top) {
    const c = cur(); let title, where, pg = null;
    if (TW.Web.PAGES[c.k]) {
      pg = TW.Web.page(c.k, c.q); page.innerHTML = ''; const w = el('div', 'f-wrap'); w.appendChild(el('div', 'nb-page nv-page ' + pg.cls, pg.html)); page.appendChild(w); title = pg.title; where = pg.addr;
    } else { title = TW.Forum.render(c); where = 'http://rr-truthers.freeforums.[redacted]/board' + (c.k === 'thread' ? '?topic=' + c.id : ''); }
    TW.Web.wire(page, pg, web);
    page.scrollTop = top || 0; document.title = title;
    if (c.k === 'draft') TW.save.set('draft', 1);
    $('.nb-back', bar).disabled = !canBack(); $('.nb-fwd', bar).disabled = !ahead();
    $('.nb-loc input', bar).value = where;
    const m = $('.nb-marks', bar); m.innerHTML = '';
    for (const [k, t] of [...MARKS, ...TW.Web.found().map(k => [k, TW.Web.PAGES[k].title])]) { if (TW.Web.PAGES[k] && !TW.Web.open(k)) continue; const b = el('button', c.k === k ? 'on' : ''); b.textContent = t || TW.playerName || 'guest'; b.onclick = () => web(k); m.appendChild(b); }
    status.innerHTML = `<span>Document: Done</span><span>Internet Archive Scraper v1.3 &middot; retrieved <b>October 31, 2019</b></span><span>objects remembered: <b>${TW.save.d.done ? '6/9' : '7/9'}</b></span>`;
  }
  const keep = () => { if (cur()) cur().top = page.scrollTop; };
  function go(e) {
    keep(); if (!same(cur(), e)) { hist = hist.slice(0, at + 1); hist.push({ ...e }); at++; } draw();
  }
  function step(d) {
    keep();
    if (d < 0) { if (at > 0) at--; else if (canBack()) { hist.unshift({ ...HOME }); at = 0; } else return; }
    else { const n = ahead(); if (!n) return; if (!hist[at + 1]) hist.push({ ...n }); at++; }
    TW.AU.sfx('click'); draw(cur().top);
  }
  const back = () => step(-1), forward = () => step(1);

  /* ---------- the real Back ----------
     Browsers skip history entries made without a press, so a few spare ones are laid down on each press and used up one
     per Back. The state holds how deep we are, which is how Back and Forward are told apart. */
  const DEEP = 12; let on = false, depth = 0, last = 0;
  const spare = () => { if (!on) return; try { while (depth < DEEP) history.pushState({ tw: depth + 1 }, ''), depth++; } catch (e) {} };
  function hw(d) { const t = performance.now(); if (t - last < 60) return; last = t; if (d < 0) TW.back(); else if (!document.querySelector('.ovl, .osk') && $('#forum').classList.contains('active')) forward(); }
  function trap() {
    if (on) return; on = true; const s = history.state;
    if (s && s.tw != null) depth = s.tw; else try { history.replaceState({ tw: 0 }, ''); } catch (e) {}
    addEventListener('popstate', e => { const n = e.state && e.state.tw; if (n == null) return; const d = n - depth; depth = n; if (d < 0) hw(-1); });
    for (const n of ['pointerup', 'keydown', 'click']) addEventListener(n, spare, true);
    spare();
    addEventListener('keydown', e => {
      const l = e.key === 'BrowserBack' || e.altKey && e.key === 'ArrowLeft' || e.metaKey && e.key === '[', r = e.key === 'BrowserForward' || e.altKey && e.key === 'ArrowRight' || e.metaKey && e.key === ']';
      if (l || r) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) hw(l ? -1 : 1); }
    }, true);
    for (const n of ['mousedown', 'mouseup', 'auxclick']) addEventListener(n, e => { if (e.button !== 3 && e.button !== 4) return; e.preventDefault(); e.stopPropagation(); if (n === 'mouseup') hw(e.button === 3 ? -1 : 1); }, true);
  }

  function init() {
    const f = $('#forum');
    bar = el('div', 'nb', `<div class="nb-tools"><button class="nb-back"><i>&#9664;</i><span>Back</span></button><button class="nb-fwd"><i>&#9654;</i><span>Forward</span></button><button class="nb-re"><i>&#8635;</i><span>Reload</span></button><button class="nb-home"><i>&#8962;</i><span>Home</span></button><div class="nb-loc"><b>Location:</b><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Location"></div></div><div class="nb-marks"></div>`);
    page = el('div'); page.id = 'forum-page'; status = el('div', 'nb-status'); f.append(bar, page, status);
    $('.nb-back', bar).onclick = back; $('.nb-fwd', bar).onclick = forward;
    $('.nb-re', bar).onclick = () => { TW.AU.sfx('click'); keep(); draw(cur().top); }; $('.nb-home', bar).onclick = () => { TW.AU.sfx('click'); go(HOME); };
    TW.Web.typing($('.nb-loc input', bar), (k, q) => { $('.nb-loc input', bar).blur(); web(k, q); });
    return page;
  }
  return { init, go, back, forward, detach, trap, own, HOME };
})();
