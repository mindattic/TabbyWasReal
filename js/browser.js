/* browser.js — the window the board is read in.
   Three jobs. (1) On a computer the game opens in a bare window of its own, with no Back button to hit by accident; where
   that can't be had (phones, blocked pop-ups) it runs in the page. (2) A 1999 browser is drawn around the board, with its
   own Back, Forward, Reload, Home and bookmarks, and a few saved pages behind them. (3) The real Back (button, gesture,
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

  /* ---------- the pages that came with it ---------- */
  const read = () => TW.save.d.read || [];
  const PAGES = {
    draft: { title: 'Post a new topic', url: 'rr-truthers.freeforums.[redacted]/post?draft=1', html: () => `
      <h2>Post a new topic</h2><p class="nb-small">Posting as: <i>(not signed in)</i> &middot; Board: General Discussion</p>
      <div class="nb-field"><b>Subject</b><span>does anyone remember</span></div>
      <div class="nb-field nb-tall"><b>Message</b><span>sorry if this is the wrong place for this. i only left the room for two minutes and</span></div>
      <p class="nb-small">This draft was saved automatically. It was not sent.</p>` },
    inn: { title: 'Rainbow Motor Inn - Guest Book', url: 'www.rainbowmotorinn.invalid/guests.htm', html: () => {
      const again = TW.save.get('guests'); if (!again) TW.save.set('guests', 1); else if (again === 1) TW.save.set('guests', 2);
      return `<h2>Rainbow Motor Inn</h2><p class="nb-small">Niagara Falls, N.Y. &middot; Color TV &middot; Phones &middot; 5 min. to the Falls &middot; We are copying our old guest books onto the World Wide Web!</p><h3>1987</h3>
      <p><b>May 30.</b> Very clean. Ice machine is loud. <i>D. &amp; P., Erie, Pa.</i></p>
      <p><b>June 1.</b> The gentleman at the desk was so patient with my mother. <i>Ruth, Oshawa, Ont.</i></p>
      <p><b>June 4.</b> The ${again ? 'three' : 'four'} of us had a nice time in spite of the weather. Thank you for the extra towels. <i>L. Hanson, Worcester, Mass.</i>${again ? ' <span class="nb-small">(typing error corrected, front desk)</span>' : ''}</p>
      <p><b>June 6.</b> Found a child's sock behind the heater. Left it at the desk. <i>Room 12</i></p>
      <p class="nb-small">1988 to follow when Donna has time.</p>`; } },
    cords: { title: "Vern's Cord Page", url: 'members.cordpage.invalid/~vern/', need: 1, html: () => `
      <h2>Vern's Cord Page</h2><p>Extension cords, lamp cords, telephone cords, game controller cords. How to put them away so they last.</p>
      <ol><li>Coil it loose, the way it wants to go.</li><li>Don't wind it around the thing it belongs to. That breaks it where it goes in.</li><li><b>Never use a rubber band.</b> In a warm room a rubber band goes hard in about two years and sticks to the cord.</li></ol>
      <h3>Letters</h3><p>People write to tell me theirs did it in one night. It didn't. What happens is that nobody had looked at it for a long time, and they remember it as yesterday.</p><p class="nb-small">You are visitor number 000213.</p>` },
    knots: { title: 'Friendship Bracelets for Beginners', url: 'www.knotsandfloss.invalid/bracelet.html', need: 3, html: () => `
      <h2>Friendship Bracelets for Beginners</h2><p>You need six strands of floss, about as long as your arm. It is easiest with two people: one makes the knots and one holds the end. If there is nobody to hold the end, tape it to a table.</p>
      <p>You don't make one for yourself. You make it for somebody, and they wear it until it falls off.</p>
      <h3>Questions</h3><p><b>Q.</b> I found one I finished when I was seven. I can't think who it was for. <b>A.</b> That happens to everybody. Put it in a drawer.</p><p><b>Q.</b> It's tied. It's the size of a wrist. <b>A.</b> Then they gave it back.</p>` },
    you: { title: () => TW.playerName || 'guest', url: () => 'members.freeforums.[redacted]/~' + encodeURIComponent((TW.playerName || 'guest').toLowerCase()), need: 5, html: () => `
      <h2>This page is not in the capture</h2><p>The scraper followed a link to a page called <b>${TW.playerName || 'guest'}</b>. It kept the link. It did not keep the page.</p>
      <p>Pages that link here: <b>1</b><br>Of those, still available: <b>0</b></p><p class="nb-small">This is normal. Most pages are not kept.</p>` },
  };
  const MARKS = [['board', 'RR Truther Board'], ['inn', 'Rainbow Motor Inn'], ['cords', 'Cords'], ['knots', 'bracelets'], ['you', '']];
  const val = v => typeof v === 'function' ? v() : v;

  /* ---------- the browser ---------- */
  const same = (a, b) => a && b && a.k === b.k && a.id === b.id;
  const cur = () => hist[at];
  // it was saved with somebody's history still in it: until it is used, Forward is lit on the board before you have been anywhere
  const ahead = () => hist[at + 1] || (cur() && cur().k === 'board' && !TW.save.get('draft') ? DRAFT : null);
  const canBack = () => at > 0 || !!cur() && cur().k !== 'board';
  function draw(top) {
    const c = cur(), P = PAGES[c.k]; let title, where;
    if (P) {
      page.innerHTML = ''; const w = el('div', 'f-wrap'); w.appendChild(el('div', 'nb-page', P.html())); page.appendChild(w); title = val(P.title); where = val(P.url);
    } else { title = TW.Forum.render(c); where = 'rr-truthers.freeforums.[redacted]/board' + (c.k === 'thread' ? '?topic=' + c.id : ''); }
    page.scrollTop = top || 0; document.title = title;
    if (c.k === 'draft') TW.save.set('draft', 1);
    $('.nb-back', bar).disabled = !canBack(); $('.nb-fwd', bar).disabled = !ahead();
    $('.nb-loc span', bar).textContent = 'http://' + where;
    const m = $('.nb-marks', bar); m.innerHTML = '';
    for (const [k, t] of MARKS) { if (PAGES[k] && PAGES[k].need && !read().includes(PAGES[k].need)) continue; const b = el('button', c.k === k ? 'on' : ''); b.textContent = t || TW.playerName || 'guest'; b.onclick = () => { TW.AU.sfx('click'); go({ k }); }; m.appendChild(b); }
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
    bar = el('div', 'nb', `<div class="nb-tools"><button class="nb-back"><i>&#9664;</i><span>Back</span></button><button class="nb-fwd"><i>&#9654;</i><span>Forward</span></button><button class="nb-re"><i>&#8635;</i><span>Reload</span></button><button class="nb-home"><i>&#8962;</i><span>Home</span></button><div class="nb-loc"><b>Location:</b><span></span></div></div><div class="nb-marks"></div>`);
    page = el('div'); page.id = 'forum-page'; status = el('div', 'nb-status'); f.append(bar, page, status);
    $('.nb-back', bar).onclick = back; $('.nb-fwd', bar).onclick = forward;
    $('.nb-re', bar).onclick = () => { TW.AU.sfx('click'); keep(); draw(cur().top); }; $('.nb-home', bar).onclick = () => { TW.AU.sfx('click'); go(HOME); };
    return page;
  }
  return { init, go, back, forward, detach, trap, own, HOME };
})();
