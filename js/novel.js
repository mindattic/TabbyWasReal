/* novel.js — the visual novel / collage engine */
'use strict';
TW.VN = (() => {
  const { $, el, sleep, AU, clamp } = TW;
  let stage, collage, hot, tbox, tspk, ttext, chs, card, bgc, bgg;
  const pieces = {};
  const FAST = location.hash === '#fast'; // debug: instant text
  let bgMode = 'black', bgT = 0, bgOpts = {};

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  }

  function init() {
    stage = $('#novel'); collage = $('#collage'); hot = $('#hotspots'); tbox = $('#textbox');
    tspk = $('#speaker'); ttext = $('#text'); chs = $('#choices'); card = $('#chapter-card');
    bgc = $('#bgfx'); bgg = bgc.getContext('2d');
    bgc.width = 320; bgc.height = 180;
    requestAnimationFrame(bgLoop);
    // drag any piece around the board. rearrange the evidence. it won't help.
    let drag = null, ox = 0, oy = 0;
    collage.addEventListener('pointerdown', e => {
      const p = e.target.closest('.piece'); if (!p || p.dataset.nodrag) return;
      drag = p; const r = p.getBoundingClientRect(); ox = e.clientX - r.left; oy = e.clientY - r.top;
      p.classList.add('dragging'); p.style.zIndex = 20 + (++zTop); p.setPointerCapture(e.pointerId); e.stopPropagation();
    });
    collage.addEventListener('pointermove', e => {
      if (!drag) return;
      const sr = collage.getBoundingClientRect();
      drag.style.left = ((e.clientX - sr.left - ox) / sr.width * 100) + '%';
      drag.style.top = ((e.clientY - sr.top - oy) / sr.height * 100) + '%';
      if (strings.length) drawStrings();
    });
    collage.addEventListener('pointerup', () => { if (drag) { drag.classList.remove('dragging'); drag = null; } });
  }
  let zTop = 0;

  /* ---------- animated backgrounds (low-res, upscaled: everything is a little blurry) ---------- */
  function bg(mode, opts = {}) {
    bgMode = mode; bgOpts = opts; bgT = 0;
    stage.style.background = opts.color || '';
    stage.classList.toggle('paper', mode === 'paper');
  }
  const N = 320, M = 180;
  function bgLoop() {
    requestAnimationFrame(bgLoop);
    if (!stage.classList.contains('active')) return;
    bgT += 1 / 60;
    const g = bgg, t = bgT;
    switch (bgMode) {
      case 'black': g.fillStyle = '#000'; g.fillRect(0, 0, N, M); break;
      case 'static': {
        const id = g.createImageData(N, M), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const v = Math.random() * (bgOpts.bright || 160); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
        g.putImageData(id, 0, 0);
        if (bgOpts.roll) { g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, (t * 60) % M, N, 14); }
        break;
      }
      case 'falls': {
        g.fillStyle = '#7e8e98'; g.fillRect(0, 0, N, M);
        g.fillStyle = '#2a3a2a'; g.fillRect(0, 30, N, 18);
        for (let i = 0; i < 260; i++) { const x = (i * 37.7) % N, y = 48 + ((t * 70 + i * 13) % 110); g.fillStyle = `rgba(240,248,255,${.25 + (i % 5) * .1})`; g.fillRect(x, y, 2, 7); }
        g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 47 + t * 8) % N, 150 + Math.sin(t + i) * 6, 14, 0, 7); g.fill(); }
        break;
      }
      case 'tv': { // a dark hotel room lit by a television
        g.fillStyle = '#05060a'; g.fillRect(0, 0, N, M);
        const f = .5 + Math.random() * .25 + Math.sin(t * 9) * .1;
        const gr = g.createRadialGradient(N * .5, M * .45, 4, N * .5, M * .45, N * .7);
        gr.addColorStop(0, `rgba(110,140,255,${.55 * f})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, N, M);
        g.fillStyle = '#000'; g.fillRect(N * .05, M * .62, N * .38, M * .3); g.fillRect(N * .57, M * .62, N * .38, M * .3);
        g.fillStyle = `rgba(160,190,255,${f})`; g.fillRect(N * .44, M * .32, N * .12, M * .14);
        break;
      }
      case 'rain': {
        g.fillStyle = 'rgba(10,14,20,.35)'; g.fillRect(0, 0, N, M);
        g.strokeStyle = 'rgba(180,200,220,.4)';
        for (let i = 0; i < 80; i++) { const x = Math.random() * N, y = Math.random() * M; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 8); g.stroke(); }
        break;
      }
      case 'light': { // the light in the window. the bed is empty.
        g.fillStyle = '#020208'; g.fillRect(0, 0, N, M);
        const pulse = .6 + Math.sin(t * 2) * .2;
        const gr = g.createLinearGradient(0, 0, 0, M); gr.addColorStop(0, `rgba(255,255,235,${pulse})`); gr.addColorStop(1, 'rgba(255,255,235,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(N * .42, 0); g.lineTo(N * .58, 0); g.lineTo(N * .75, M); g.lineTo(N * .25, M); g.fill();
        for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(N * .35 + Math.random() * N * .3, (M - (t * 20 + i * 9) % M), 1, 1); }
        if (bgOpts.child) { const y = M * .8 - Math.min(t * 6, M * .7); g.fillStyle = '#000'; g.beginPath(); g.arc(N / 2, y - 12, 5, 0, 7); g.fill(); g.fillRect(N / 2 - 4, y - 7, 8, 16); }
        break;
      }
      case 'void': {
        g.fillStyle = `rgba(0,0,0,.08)`; g.fillRect(0, 0, N, M);
        for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${bgOpts.r || 120},0,0,.05)`; g.beginPath(); g.arc(N / 2 + Math.sin(t * .3 + i) * 80, M / 2 + Math.cos(t * .4 + i * 2) * 40, 40 + i * 9, 0, 7); g.fill(); }
        break;
      }
      case 'paper': g.fillStyle = bgOpts.color || '#cfc5ab'; g.fillRect(0, 0, N, M);
        for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(90,60,20,.03)'; g.beginPath(); g.arc((i * 97) % N, (i * 61) % M, 20 + (i % 7) * 6, 0, 7); g.fill(); }
        bgMode = 'still'; break;
      case 'cork': {
        g.fillStyle = '#9a7146'; g.fillRect(0, 0, N, M);
        for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(60,35,15,.5)' : 'rgba(200,160,110,.4)'; g.fillRect(Math.random() * N, Math.random() * M, 1, 1); }
        bgMode = 'still'; break;
      }
      case 'ward': {
        g.fillStyle = '#c9d3c6'; g.fillRect(0, 0, N, M);
        g.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < N; x += 16) g.fillRect(x, 0, 1, M); for (let y = 0; y < M; y += 16) g.fillRect(0, y, N, 1);
        const flick = Math.random() < .04 ? .5 : 0;
        g.fillStyle = `rgba(0,0,0,${flick})`; g.fillRect(0, 0, N, M);
        break;
      }
      case 'gold': { // the Golden Kingdom
        const gr = g.createRadialGradient(N / 2, M * .3, 5, N / 2, M * .3, N * .8);
        gr.addColorStop(0, '#fff6d0'); gr.addColorStop(.4, '#e8b030'); gr.addColorStop(1, '#2a1800');
        g.fillStyle = gr; g.fillRect(0, 0, N, M);
        g.strokeStyle = 'rgba(255,255,255,.4)';
        for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(N / 2, M * .3, 20 + i * 18 + Math.sin(t + i) * 3, 6 + i * 6, t * .1 * (i % 2 ? 1 : -1), 0, 7); g.stroke(); }
        break;
      }
      case 'pills': {
        g.fillStyle = 'rgba(240,240,236,.25)'; g.fillRect(0, 0, N, M);
        for (let i = 0; i < 3; i++) { const x = Math.random() * N, y = Math.random() * M; g.save(); g.translate(x, y); g.rotate(Math.random() * 3); g.fillStyle = TW.pick(['#f6f6f0', '#e8a0b0', '#ffe07a', '#c0d8ff']); g.fillRect(-6, -3, 12, 6); g.restore(); }
        break;
      }
      case 'stars': { g.fillStyle = '#000'; g.fillRect(0, 0, N, M); for (let i = 0; i < 90; i++) { g.fillStyle = '#fff'; g.fillRect((i * 53 + t * (1 + i % 3) * 8) % N, (i * 31) % M, 1, 1); } break; }
      case 'still': break;
    }
  }

  /* ---------- pieces ---------- */
  function add(id, node, o = {}) {
    if (pieces[id]) pieces[id].remove();
    let p = node;
    if (node instanceof HTMLCanvasElement) { p = el('div', 'piece'); p.appendChild(node); if (o.w) { node.style.width = o.w + 'px'; } }
    if (!p.classList.contains('piece')) p.classList.add('piece');
    p.style.left = (o.x == null ? 30 : o.x) + '%';
    p.style.top = (o.y == null ? 20 : o.y) + '%';
    p.style.transform = `rotate(${o.r || 0}deg)` + (o.scale ? ` scale(${o.scale})` : '');
    p.style.setProperty('--r', (o.r || 0) + 'deg');
    p.style.zIndex = o.z || (10 + (++zTop));
    if (o.drift) p.classList.add('drift');
    if (o.twitch) p.classList.add('twitch');
    if (o.cls) o.cls.split(' ').forEach(c => p.classList.add(c));
    if (o.nodrag) p.dataset.nodrag = 1;
    if (o.tape) p.appendChild(el('div', 'tape'));
    if (o.opacity != null) p.style.opacity = o.opacity;
    if (o.width) p.style.width = o.width + 'px';
    p.classList.add('enter');
    collage.appendChild(p);
    pieces[id] = p;
    if (o.sfx !== false) AU.sfx(o.sfx || 'click');
    return p;
  }
  function get(id) { return pieces[id]; }
  function remove(id) { if (pieces[id]) { pieces[id].remove(); delete pieces[id]; } }
  function clear() { Object.keys(pieces).forEach(remove); collage.innerHTML = ''; strings = []; hot.innerHTML = ''; }
  // the memory is eaten: blurs, greys, goes.
  async function eat(id, ms = 1400) {
    const p = pieces[id]; if (!p) return;
    p.style.transition = `opacity ${ms}ms, filter ${ms}ms`;
    p.classList.add('eaten'); AU.sfx('reverse');
    await sleep(ms); remove(id);
  }

  /* ---------- red string ---------- */
  let strings = [], svg;
  function string(a, b) { strings.push([a, b]); drawStrings(); }
  function drawStrings() {
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'redstring'); }
    collage.appendChild(svg);
    svg.style.zIndex = 999;
    const sr = collage.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${sr.width} ${sr.height}`);
    svg.innerHTML = strings.map(([a, b]) => {
      const pa = pieces[a], pb = pieces[b]; if (!pa || !pb) return '';
      const ra = pa.getBoundingClientRect(), rb = pb.getBoundingClientRect();
      const x1 = ra.left + ra.width / 2 - sr.left, y1 = ra.top + 14 - sr.top, x2 = rb.left + rb.width / 2 - sr.left, y2 = rb.top + 14 - sr.top;
      const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 40;
      return `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" stroke="#b00" stroke-width="2" fill="none"/><circle cx="${x1}" cy="${y1}" r="5" fill="#d22"/><circle cx="${x2}" cy="${y2}" r="5" fill="#d22"/>`;
    }).join('');
  }

  /* ---------- text ---------- */
  function markup(s) {
    return s.replace(/\{z:([^}]*)\}/g, (m, a) => `<span class="z">${TW.zalgo(a, 3)}</span>`)
      .replace(/\{s:([^}]*)\}/g, '<s>$1</s>')
      .replace(/\{g:([^}]*)\}/g, '<span class="gold">$1</span>')
      .replace(/\{e:([^}]*)\}/g, '<span class="eatme">$1</span>')
      .replace(/\{name\}/g, TW.playerName || 'YOU');
  }
  function tokens(html) { const out = []; const re = /(<[^>]+>|&[a-z#0-9]+;|[\s\S])/g; let m; while ((m = re.exec(html))) out.push(m[1]); return out; }

  let advanceRes = null, skipping = false;
  function advance() { if (advanceRes) { const r = advanceRes; advanceRes = null; r(); } }
  function waitAdvance() { return new Promise(r => { advanceRes = r; }); }

  async function say(text, o = {}) {
    tbox.className = '';
    if (o.style) o.style.split(' ').forEach(c => tbox.classList.add(c));
    if (o.center) tbox.classList.add('center');
    tspk.textContent = o.who || '';
    tspk.style.display = o.who ? '' : 'none';
    const html = markup(text);
    const tk = tokens(html);
    ttext.innerHTML = '';
    $('#more').style.visibility = 'hidden';
    let buf = '', i = 0, done = false;
    const speed = FAST ? 0 : (o.speed || 22);
    const finish = () => { done = true; };
    advanceRes = finish;
    while (i < tk.length && !done) {
      buf += tk[i]; i++;
      if (tk[i - 1].length === 1 && tk[i - 1] !== ' ') {
        ttext.innerHTML = buf;
        if (i % 2 === 0) AU.sfx(o.style && o.style.includes('nightmare') ? 'key' : 'type', .5);
        const ch = tk[i - 1];
        await sleep(ch === '.' || ch === '?' || ch === '!' ? speed * 9 : ch === ',' ? speed * 4 : speed);
      }
    }
    ttext.innerHTML = html;
    advanceRes = null;
    // some words do not survive being read
    const eats = ttext.querySelectorAll('.eatme');
    if (eats.length) {
      await sleep(o.eatDelay || 900);
      eats.forEach(e => { e.style.transition = 'filter 1.2s, opacity 1.2s'; e.style.filter = 'blur(6px)'; e.style.opacity = '.15'; });
      AU.sfx('reverse');
      await sleep(1200);
      eats.forEach(e => { e.textContent = e.textContent.replace(/\S/g, '\u00a0'); e.style.borderBottom = '1px solid currentColor'; e.style.filter = ''; e.style.opacity = 1; });
    }
    if (o.auto) { await sleep(o.auto); return; }
    $('#more').style.visibility = 'visible';
    await waitAdvance();
    AU.sfx('click');
  }
  function hideText() { tbox.classList.add('hidden'); }

  function choose(opts, o = {}) {
    return new Promise(res => {
      chs.innerHTML = '';
      opts.forEach((t, i) => {
        const b = el('button', '', `<span class="k">${i + 1}.</span>${markup(t)}`);
        b.onclick = e => { e.stopPropagation(); chs.innerHTML = ''; removeEventListener('keydown', kh); AU.sfx('click'); res(i); };
        chs.appendChild(b);
      });
      const kh = e => { const n = +e.key; if (n >= 1 && n <= opts.length) chs.children[n - 1].click(); };
      addEventListener('keydown', kh);
    });
  }

  // hotspots: [{x,y,w,h,label,fn}] (percent). resolves after `need` are visited.
  function hotspots(list, need = list.length) {
    return new Promise(res => {
      hot.innerHTML = ''; let count = 0, busy = false; hideText();
      list.forEach(h => {
        const d = el('div', 'hot' + (h.cls ? ' ' + h.cls : ''), `<div class="lab">${h.label}</div>`);
        Object.assign(d.style, { left: h.x + '%', top: h.y + '%', width: h.w + '%', height: h.h + '%' });
        d.onclick = async e => {
          e.stopPropagation(); if (busy) { advance(); return; } if (d.classList.contains('done')) return;
          busy = true; d.classList.add('done'); AU.sfx('click');
          await h.fn();
          hideText(); busy = false; count++;
          if (count >= need) { hot.innerHTML = ''; res(); }
        };
        hot.appendChild(d);
      });
    });
  }

  const FX = ['shake', 'glitch', 'invert', 'blur', 'red', 'dim', 'breathe'];
  function fx(name, ms) {
    if (name === 'none') { FX.forEach(f => stage.classList.remove(f)); return; }
    stage.classList.remove(name); void stage.offsetWidth; stage.classList.add(name);
    if (ms) setTimeout(() => stage.classList.remove(name), ms);
  }
  function unfx(name) { stage.classList.remove(name); }

  // a frame you aren't sure you saw
  async function flash(src, ms = 70) {
    const s = $('#subliminal');
    if (src instanceof HTMLCanvasElement) src = src.toDataURL();
    if (src.startsWith('#')) { s.style.backgroundImage = 'none'; s.style.background = src; }
    else { s.style.background = '#000'; s.style.backgroundImage = `url(${src})`; s.style.backgroundSize = 'contain'; s.style.backgroundRepeat = 'no-repeat'; s.style.backgroundPosition = 'center'; }
    s.classList.add('on'); AU.sfx('static', .3);
    await sleep(ms); s.classList.remove('on');
  }

  async function chapter(n, t, d) {
    hideText(); clear();
    card.innerHTML = `<div class="n">${n}</div><div class="t">${t}</div><div class="d">${d || ''}</div>`;
    card.classList.remove('hidden'); card.style.opacity = 1;
    AU.sfx('thump');
    await sleep(FAST ? 200 : 2600);
    card.style.transition = 'opacity 1s'; card.style.opacity = 0;
    await sleep(1000); card.classList.add('hidden'); card.style.transition = '';
  }

  // click / key to advance
  addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && $('#novel').classList.contains('active') && !chs.children.length) { e.preventDefault(); advance(); } });
  document.addEventListener('click', e => { if ($('#novel').classList.contains('active') && !e.target.closest('.piece') && !e.target.closest('#choices') && !e.target.closest('.hot')) advance(); });

  return { init, show, bg, add, get, remove, clear, eat, string, drawStrings, say, hideText, choose, hotspots, fx, unfx, flash, chapter, advance, pieces };
})();
