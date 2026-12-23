/* novel.js — the visual novel / collage engine */
'use strict';
TW.VN = (() => {
  const { $, el, sleep, AU, clamp } = TW;
  let stage, collage, hot, tbox, tspk, ttext, chs, card, bgc, bgg;
  const pieces = {};
  const FAST = location.hash === '#fast'; // debug: instant text
  let bgMode = 'black', bgT = 0, bgOpts = {}, bgMs = 0;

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
    let drag = null, ox = 0, oy = 0, sx = 0, sy = 0, far = 0;
    collage.addEventListener('pointerdown', e => {
      const p = e.target.closest('.piece'); if (!p || p.dataset.nodrag) return;
      drag = p; ox = sx = e.clientX; oy = sy = e.clientY; far = 0;
      p.classList.add('dragging'); p.style.zIndex = 20 + (++zTop); p.setPointerCapture(e.pointerId); e.stopPropagation();
    });
    collage.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - ox, dy = e.clientY - oy; far = Math.max(far, Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy)); if (far < 8) return; // a jittery finger is still a tap
      if (drag === upP) drag.home.dragged = true; // moved while held up: it goes down where it was left
      drag.moved = true; drag.style.left = parseFloat(drag.style.left) + dx + 'px'; drag.style.top = parseFloat(drag.style.top) + dy + 'px'; ox = e.clientX; oy = e.clientY;
      if (strings.length) drawStrings();
    });
    const drop = () => { if (!drag) return; const p = drag; p.classList.remove('dragging'); drag = null; if (far < 8) { if (upP === p) settle(); else hold(p); } }; // a tap holds it up to read
    collage.addEventListener('pointerup', drop); collage.addEventListener('pointercancel', drop);
    collage.addEventListener('animationend', e => { if (e.animationName === 'pieceIn' && strings.length) drawStrings(); }); // pins go on once the paper has landed
    addEventListener('resize', () => { const up = upP; upP = null; Object.values(pieces).forEach(p => { p.moved = false; place(p); }); if (up) hold(up); placeHot(); setTimeout(() => { placeHot(); if (strings.length) drawStrings(); }, 400); }); // again once the pictures have finished moving
  }
  let zTop = 0;

  /* ---------- animated backgrounds (low-res, upscaled: everything is a little blurry) ---------- */
  /* the falls: real footage, crushed to 320x180, and wrong. the water stalls. sometimes it climbs. */
  let vid = null, vidUp = null, pixc = null, pixx = null, readable = true; // false once a frame may not be read back (opened from file://)
  const CLIPS = { wall: 'assets/found/video/falls_rainbow.webm', view: 'assets/found/video/falls_viewer.webm', crowd: 'assets/found/video/falls_railing_home.webm', up: 'assets/video/falls_up.webm' };
  function mkVid(src) { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = src; return v; }
  function startVideo(o) {
    const src = o.src || CLIPS[o.clip || 'wall'];
    if (!vid) vid = mkVid(src); else if (!vid.src.endsWith(src)) vid.src = src;
    if (!vidUp) vidUp = mkVid(CLIPS.up);
    vid.playbackRate = o.rate || .8; vid.play().catch(() => {});
    if ((o.freak || 0) > .3) vidUp.play().catch(() => {});
  }
  function stopVideo() { if (vid) vid.pause(); if (vidUp) vidUp.pause(); }
  const V_ = { hold: 0, holdUntil: 0, up: 0, upUntil: 0 };
  function cover(g, v, N, M, dx = 0) {
    const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return false;
    const sc = Math.max(N / vw, M / vh), w = vw * sc, h = vh * sc;
    g.drawImage(v, (N - w) / 2 + dx, (M - h) / 2, w, h); return true;
  }
  const BD = TW.Backdrops; let flat = false, lost = null; // no WebGL, or its files never arrived: draw the room the old way. lost: the bg() call to repeat if they do
  function bg(mode, opts = {}) {
    // 'drive', 'walkway' and 'motel' are 3D sets. without WebGL they fall back to footage, or the flat drawing of the room.
    const host = $('#bgfx-wrap'), now = () => bgMode === mode && bgOpts === opts; flat = false; lost = null;
    if (mode !== 'drive') TW.Walk.endBackdrop(); if (!TW.Room.SETS[mode] && !opts.keep) TW.Room.end();
    // keep: a tape plays over the room without taking it down, so the walk is still there afterwards
    const room = $('#stagecv'); if (room) room.style.visibility = opts.keep ? 'hidden' : ''; if (TW.Room.cur) document.body.classList.toggle('fps', !opts.keep);
    // a dream or the game has the 3D canvas while the novel is away: a set that arrives late waits for the novel, if it is still wanted
    const due = async () => { while (now() && !stage.classList.contains('active')) await sleep(100); return now(); };
    if (mode === 'drive') TW.Stage.load().then(async () => { if (await due() && !TW.Walk.backdrop(host, mode, opts)) { bgMode = 'video'; startVideo(opts); } });
    else if (mode === 'walkway') TW.Room.load().then(async ok => { if (await due() && !(ok && TW.Room.mount(host, mode, opts))) { bgMode = 'video'; startVideo(opts); lost = [mode, opts]; } });
    else if (mode !== 'motel' && TW.Room.SETS[mode]) TW.Room.load(mode).then(async ok => { if (await due() && !(ok && TW.Room.mount(host, mode, opts))) { flat = true; lost = [mode, opts]; } });
    else if (mode === 'motel') TW.Room.load().then(async ok => { if (await due() && !(ok && TW.Room.mount(host, mode, opts, TW.Motel.ROOMS[opts.lvl || 0]))) { flat = true; lost = [mode, opts]; } });
    if (mode === 'falls' || mode === 'video') startVideo(opts); else stopVideo();
    const big = BD.draw[mode] ? [BD.W, BD.H] : [N, M]; if (bgc.width !== big[0]) [bgc.width, bgc.height] = big;
    bgMode = mode; bgOpts = opts; bgT = 0; V_.holdUntil = 0;
    stage.style.background = opts.color || '';
    stage.classList.toggle('paper', mode === 'paper');
  }
  const retry = mode => { if (lost && lost[0] === mode) bg(...lost); };
  const N = 320, M = 180;
  function bgLoop(ms) {
    requestAnimationFrame(bgLoop);
    const dt = Math.min(.05, (ms - bgMs) / 1000); bgMs = ms; // by the clock, not the frame: a 144 Hz screen is no faster
    if (!stage.classList.contains('active')) return;
    bgT += dt;
    const g = bgg, t = bgT; if (!flat && TW.Room.SETS[bgMode]) { g.fillStyle = '#000'; g.fillRect(0, 0, N, M); return; }
    if (BD.draw[bgMode]) { BD.draw[bgMode](g, BD.W, BD.H, t, bgOpts); if (BD.still[bgMode]) bgMode = 'still'; return; }
    switch (bgMode) {
      case 'drive': case 'walkway':
      case 'black': g.fillStyle = '#000'; g.fillRect(0, 0, N, M); break;
      case 'static': {
        const id = g.createImageData(N, M), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const v = Math.random() * (bgOpts.bright || 160); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
        g.putImageData(id, 0, 0);
        if (bgOpts.roll) { g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, (t * 60) % M, N, 14); }
        break;
      }
      case 'motel': if (flat) TW.Motel.draw(g, N, M, t, bgOpts); else { g.fillStyle = '#000'; g.fillRect(0, 0, N, M); } break;
      case 'chapel': if (flat) TW.Chapel.draw(g, N, M, t, bgOpts); else { g.fillStyle = '#000'; g.fillRect(0, 0, N, M); } break;
      case 'video': // real footage that forgets it is real: the pixels get bigger until it is a game
        if (vid && vid.readyState > 1 && cover(g, vid, N, M)) {
          const k = bgOpts.pixAt == null ? 0 : clamp((t - bgOpts.pixAt) / (bgOpts.pixDur || 6), 0, 1);
          if (k > 0) {
            const q = Math.max(8, Math.round(N / (1 + k * 9)) ), qm = Math.round(q * M / N);
            if (!pixc) { pixc = document.createElement('canvas'); pixx = pixc.getContext('2d'); }
            pixc.width = q; pixc.height = qm; pixx.drawImage(bgc, 0, 0, q, qm);
            if (k > .35 && readable) try { const im = pixx.getImageData(0, 0, q, qm), d = im.data, lv = k > .7 ? 3 : 5; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = Math.round(d[i + j] / 255 * lv) * (255 / lv); pixx.putImageData(im, 0, 0); } catch { readable = false; } // the squares and the tint stay, only the flat colours go
            g.imageSmoothingEnabled = false; g.drawImage(pixc, 0, 0, N, M); g.imageSmoothingEnabled = true;
          }
          if (bgOpts.tint) { g.fillStyle = bgOpts.tint; g.fillRect(0, 0, N, M); }
        } else { g.fillStyle = '#000'; g.fillRect(0, 0, N, M); }
        break;
      case 'falls': {
        const fr = bgOpts.freak || 0;
        // stutter: the footage freezes, as if the tape caught
        if (t > V_.holdUntil && Math.random() < (.004 + fr * .01) * 60 * dt) { V_.holdUntil = t + .2 + Math.random() * (.4 + fr); vid && vid.pause(); }
        if (V_.holdUntil && t > V_.holdUntil) { V_.holdUntil = 0; vid && vid.play().catch(() => {}); }
        // and sometimes the water goes back up
        const goingUp = fr > .3 && (Math.sin(t * .37) > .985 - fr * .1);
        const src = goingUp && vidUp && vidUp.readyState > 1 ? vidUp : vid;
        if (src && src.readyState > 1 && cover(g, src, N, M)) {
          // chroma ghost, slightly late
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = .12 + fr * .1; cover(g, src, N, M, 2 + fr * 4);
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
          // grade: bleached, cold, the colour of a print left in a window for thirty years
          g.fillStyle = `rgba(${goingUp ? '90,20,20' : '20,40,60'},${.25 + fr * .15})`; g.fillRect(0, 0, N, M);
          // something pulled upward out of the mist: a vertical smear where a person was
          if (fr > .2) { const sx = (N * .62 + Math.sin(t * .2) * 30) | 0; g.globalAlpha = .35 * fr; g.drawImage(bgc, sx, 90, 6, 60, sx - 1, 0, 8, 150); g.globalAlpha = 1; }
          // the man at the rail
          if (bgOpts.tall) { const k = .4 + .6 * Math.max(0, Math.sin(t * .3)); g.fillStyle = `rgba(5,5,8,${.55 * k})`; const tx = N * (bgOpts.tallX || .84); g.fillRect(tx - 3, 86, 6, 36); g.beginPath(); g.arc(tx, 83, 3.4, 0, 7); g.fill(); }
          if (goingUp) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, (t * 140) % M, N, 3); }
          break;
        }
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
      case 'light': { // the light in the window. the bed is empty.
        g.fillStyle = '#020208'; g.fillRect(0, 0, N, M);
        const pulse = .6 + Math.sin(t * 2) * .2;
        const gr = g.createLinearGradient(0, 0, 0, M); gr.addColorStop(0, `rgba(255,255,235,${pulse})`); gr.addColorStop(1, 'rgba(255,255,235,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(N * .42, 0); g.lineTo(N * .58, 0); g.lineTo(N * .75, M); g.lineTo(N * .25, M); g.fill();
        for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(N * .35 + Math.random() * N * .3, (M - (t * 20 + i * 9) % M), 1, 1); }
        if (bgOpts.child) { const y = M * .8 - Math.min(t * 6, M * .7); g.fillStyle = '#000'; g.beginPath(); g.arc(N / 2, y - 12, 5, 0, 7); g.fill(); g.fillRect(N / 2 - 4, y - 7, 8, 16); }
        break;
      }
      case 'ward': {
        g.fillStyle = '#c9d3c6'; g.fillRect(0, 0, N, M);
        g.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < N; x += 16) g.fillRect(x, 0, 1, M); for (let y = 0; y < M; y += 16) g.fillRect(0, y, N, 1);
        const flick = Math.random() < .04 ? .5 : 0;
        g.fillStyle = `rgba(0,0,0,${flick})`; g.fillRect(0, 0, N, M);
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
    settle(); p.o = o; p.style.left = (o.x == null ? 30 : o.x) + '%';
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
    const again = () => { if (pieces[id] !== p) return; (upP === p ? hold : place)(p); setTimeout(() => { placeHot(); if (strings.length) drawStrings(); }, 500); }; // its size changed: lay it out, then measure what sits on it
    p.addEventListener('swap', again); p.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', again); });
    place(p); if (TW.fit.compact && p.matches('.doc, .clip, .note')) hold(p); // small screens: read it first, then it goes on the board
    if (o.sfx !== false) AU.sfx(o.sfx || 'click');
    return p;
  }
  /* the board was laid out at 1280 x 720. everything on it grows and shrinks with the window and stays inside it. */
  let upP = null, upSaid = 0;
  function place(p) {
    const o = p.o; if (p.moved || !o || p.matches('.fullbg, .mapfit')) return;
    const W = collage.clientWidth, H = collage.clientHeight, w = p.offsetWidth, h = p.offsetHeight, own = o.scale || 1, s = Math.min(TW.fit.s, W * .94 / w / own, H * .94 / h / own), lost = TW.fit.compact ? H * .74 : H;
    const cw = w * s * own, ch = h * s * own, x = (o.x == null ? 30 : o.x) / 100 * W + w * s * (1 - own) / 2, y = (o.y == null ? 20 : o.y) / 100 * H * (lost / H) + h * s * (1 - own) / 2;
    p.style.scale = s; p.style.zIndex = p.z = p.z || p.style.zIndex;
    p.style.left = Math.max(W * .02, Math.min(x, W * .98 - cw)) + cw / 2 - w / 2 + 'px'; p.style.top = Math.max(H * .015, TW.fit.compact || ch > H * .8 ? Math.min(y, Math.max(lost, ch) - ch) : y) + ch / 2 - h / 2 + 'px';
  }
  function hold(p) { // up close, above the words
    if (upP && upP !== p) settle(); if (p.matches('.fullbg, .mapfit') || p.dataset.nodrag) return; if (upP !== p) p.home = { left: p.style.left, top: p.style.top, scale: p.style.scale }; upP = p; upSaid = 0; p.z = p.z || p.style.zIndex;
    const W = collage.clientWidth, H = collage.clientHeight, w = p.offsetWidth, h = p.offsetHeight, room = H * (TW.fit.compact ? .7 : .78), s = Math.min(W * .95 / w, room / h, TW.fit.t * 1.45);
    p.classList.add('up'); p.style.zIndex = 998; p.style.scale = s; p.style.left = (W - w) / 2 + 'px'; p.style.top = Math.max(room - h * s, 0) / 2 + H * .015 + h * s / 2 - h / 2 + 'px';
  }
  function settle() { const p = upP; if (!p) return; upP = null; p.classList.remove('up'); p.style.zIndex = p.z;
    if (p.moved) { const h = p.home; p.style.scale = h.scale; if (!h.dragged) { p.style.left = h.left; p.style.top = h.top; } } else place(p); // a dragged paper is never laid out again, only put back
    if (strings.length) setTimeout(drawStrings, 400); }
  function get(id) { return pieces[id]; }
  function remove(id) { if (pieces[id]) { if (upP === pieces[id]) upP = null; pieces[id].remove(); delete pieces[id]; } }
  function clear() { TW.Vig.close(); Object.keys(pieces).forEach(remove); collage.innerHTML = ''; strings = []; hot.innerHTML = ''; }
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
    svg.style.zIndex = 997; // over the board, under a paper held up (998)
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
    if (upP && upSaid++) settle();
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
      settle(); chs.innerHTML = '';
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
  // {on: id} measures from that picture instead of from the window, wherever the picture has ended up.
  let spots = [];
  function placeHot() {
    const W = hot.clientWidth, H = hot.clientHeight;
    for (const [h, d] of spots) {
      const p = h.on && pieces[h.on], c = p && p.getBoundingClientRect(), q = p ? [c.left + h.x / 100 * c.width, c.top + h.y / 100 * c.height, h.w / 100 * c.width, h.h / 100 * c.height] : [h.x / 100 * W, h.y / 100 * H, h.w / 100 * W, h.h / 100 * H];
      const mw = Math.max(q[2], 34), mh = Math.max(q[3], 34); Object.assign(d.style, { left: q[0] - (mw - q[2]) / 2 + 'px', top: q[1] - (mh - q[3]) / 2 + 'px', width: mw + 'px', height: mh + 'px' });
    }
  }
  function hotspots(list, need = list.length) {
    settle(); spots = [];
    return new Promise(res => {
      hot.innerHTML = ''; let count = 0, busy = false; hideText();
      list.forEach(h => {
        const d = el('div', 'hot' + (h.cls ? ' ' + h.cls : ''), `<div class="lab">${h.label}</div>`);
        spots.push([h, d]);
        d.onclick = async e => {
          e.stopPropagation(); if (busy) { advance(); return; } if (d.classList.contains('done')) return;
          busy = true; d.classList.add('done'); AU.sfx('click');
          await h.fn();
          hideText(); busy = false; count++;
          if (count >= need) { hot.innerHTML = ''; res(); }
        };
        hot.appendChild(d);
      });
      placeHot(); setTimeout(placeHot, 500);
    });
  }

  const FX = ['shake', 'glitch', 'invert', 'blur', 'red', 'dim', 'breathe'];
  function fx(name, ms) {
    if (name === 'none') { FX.forEach(f => stage.classList.remove(f)); return; }
    stage.classList.remove(name); void stage.offsetWidth; stage.classList.add(name);
    if (ms) setTimeout(() => stage.classList.remove(name), ms);
  }
  function unfx(name) { if (!name) return fx('none'); stage.classList.remove(name); }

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
  addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && $('#novel').classList.contains('active') && !chs.children.length) { e.preventDefault(); if (!e.repeat) advance(); } });
  document.addEventListener('click', e => { if ($('#novel').classList.contains('active') && !e.target.closest('.piece') && !e.target.closest('#choices') && !e.target.closest('.hot')) advance(); });

  return { init, show, bg, retry, add, get, remove, clear, eat, string, drawStrings, say, hideText, choose, hotspots, fx, unfx, flash, chapter, advance, pieces, get waiting() { return !!advanceRes; } };
})();
