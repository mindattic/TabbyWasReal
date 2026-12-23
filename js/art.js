/* art.js — procedural collage: photos that forget, clippings, documents */
'use strict';
TW.ART = (() => {
  const { el, seeded } = TW;

  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- pixel sprites ---------- */
  function sprite(rows, pal, scale = 1) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    const c = cv(w * scale, h * scale), x = c.getContext('2d');
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      const col = pal[ch]; if (!col) return;
      x.fillStyle = col; x.fillRect(i * scale, j * scale, scale, scale);
    }));
    return c;
  }

  /* ---------- people ---------- */
  function person(x, ctx, px, base, ht, opts, r) {
    const headR = ht * (opts.child ? .13 : .095);
    const bodyW = ht * (opts.child ? .3 : .27);
    ctx.save();
    // body
    ctx.fillStyle = opts.c || '#556';
    ctx.beginPath();
    ctx.moveTo(px - bodyW * .45, base - ht + headR * 2.1);
    ctx.lineTo(px + bodyW * .45, base - ht + headR * 2.1);
    ctx.lineTo(px + bodyW * .55, base - ht * .45);
    ctx.lineTo(px + bodyW * .35, base);
    ctx.lineTo(px - bodyW * .35, base);
    ctx.lineTo(px - bodyW * .55, base - ht * .45);
    ctx.closePath(); ctx.fill();
    // arms
    ctx.strokeStyle = opts.c || '#556'; ctx.lineWidth = bodyW * .18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px - bodyW * .45, base - ht + headR * 2.4);
    if (opts.reach) ctx.lineTo(px + opts.reach, base - ht * .55); else ctx.lineTo(px - bodyW * .62, base - ht * .5);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + bodyW * .45, base - ht + headR * 2.4);
    if (opts.reachR) ctx.lineTo(px + opts.reachR, base - ht * .5); else ctx.lineTo(px + bodyW * .62, base - ht * .5);
    ctx.stroke();
    // head — the faces never come out right
    const hy = base - ht + headR;
    ctx.fillStyle = opts.hair || '#3a2a1a';
    ctx.beginPath(); ctx.arc(px, hy - headR * .1, headR * 1.12, 0, Math.PI * 2); ctx.fill();
    ctx.filter = 'blur(' + Math.max(1, headR * .35) + 'px)';
    ctx.fillStyle = opts.skin || '#d9a98a';
    ctx.beginPath(); ctx.ellipse(px + (r() - .5) * headR * .4, hy + headR * .15, headR * .75, headR * .85, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(40,20,10,.35)';
    ctx.fillRect(px - headR * .5, hy, headR, headR * .2);
    ctx.filter = 'none';
    ctx.restore();
  }

  // the man in the back of the photograph. nobody in particular, with his back to us.
  function passerby(ctx, px, base, ht) {
    person(0, ctx, px, base, ht * .74, { c: '#3b4550', hair: '#4a3524', skin: '#4a3524' }, Math.random);
  }

  /* ---------- scenes ---------- */
  const SCENES = {
    falls(c, w, h, r) {
      let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fb3c4'); g.addColorStop(1, '#d6dde0');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#3d5a3a'; c.fillRect(0, h * .3, w, h * .12);
      c.fillStyle = '#eef4f6'; c.fillRect(0, h * .4, w, h * .25);
      for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${r() * .6})`; c.fillRect(r() * w, h * .4 + r() * h * .25, 1 + r() * 2, 6 + r() * 20); }
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, h * .6, w, h * .08);
      c.fillStyle = '#6b6f68'; c.fillRect(0, h * .72, w, h * .28);
      c.fillStyle = '#2a2a2a'; c.fillRect(0, h * .72, w, 3);
      for (let x = 0; x < w; x += 14) c.fillRect(x, h * .64, 2, h * .08);
      c.fillRect(0, h * .64, w, 2);
    },
    hotel(c, w, h, r) {
      c.fillStyle = '#3a2e22'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#5c4a35'; c.fillRect(0, h * .62, w, h * .38);
      let g = c.createRadialGradient(w * .85, h * .3, 2, w * .85, h * .3, w * .5);
      g.addColorStop(0, 'rgba(255,200,120,.7)'); g.addColorStop(1, 'rgba(255,200,120,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#7a3b2c'; c.fillRect(w * .05, h * .58, w * .35, h * .2); c.fillRect(w * .55, h * .58, w * .35, h * .2);
      c.fillStyle = '#e8dcc0'; c.fillRect(w * .05, h * .55, w * .1, h * .05); c.fillRect(w * .55, h * .55, w * .1, h * .05);
      c.fillStyle = '#88a8ff'; c.globalAlpha = .6; c.fillRect(w * .44, h * .4, w * .09, h * .08); c.globalAlpha = 1;
    },
    yard(c, w, h, r) {
      c.fillStyle = '#a9c0d6'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#5f8a46'; c.fillRect(0, h * .55, w, h * .45);
      c.fillStyle = '#c9b58a'; for (let x = 0; x < w; x += 10) c.fillRect(x, h * .4, 6, h * .17);
      c.fillRect(0, h * .45, w, 3);
      c.fillStyle = '#8b6b4a'; c.fillRect(w * .7, h * .1, w * .25, h * .35);
      c.fillStyle = '#5a3a2a'; c.beginPath(); c.moveTo(w * .67, h * .12); c.lineTo(w * .825, 0); c.lineTo(w * .98, h * .12); c.fill();
    },
    birthday(c, w, h, r) {
      c.fillStyle = '#d8c27a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c9a75a'; for (let x = 0; x < w; x += 18) c.fillRect(x, 0, 8, h * .6);
      c.fillStyle = '#7a5a3a'; c.fillRect(0, h * .68, w, h * .32);
      c.fillStyle = '#f2ece0'; c.fillRect(w * .4, h * .58, w * .2, h * .1);
      c.fillStyle = '#e04a7a'; c.fillRect(w * .4, h * .58, w * .2, h * .025);
      for (let i = 0; i < 10; i++) { c.fillStyle = '#fff'; c.fillRect(w * .42 + i * w * .017, h * .52, 2, h * .06); c.fillStyle = '#ffd040'; c.fillRect(w * .42 + i * w * .017 - 1, h * .5, 4, 4); }
    },
    car(c, w, h, r) {
      c.fillStyle = '#4a3a30'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#9db0bd'; c.fillRect(w * .1, h * .1, w * .8, h * .38);
      c.fillStyle = '#6b8a5a'; c.fillRect(w * .1, h * .36, w * .8, h * .12);
      c.fillStyle = '#5a2a22'; c.fillRect(0, h * .55, w, h * .45);
    },
    school(c, w, h, r) {
      const g = c.createRadialGradient(w / 2, h * .4, 5, w / 2, h * .4, w * .7);
      g.addColorStop(0, '#7d9ab8'); g.addColorStop(1, '#2c3a52'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${r() * .08})`; c.beginPath(); c.arc(r() * w, r() * h, r() * 30, 0, 7); c.fill(); }
    },
    arcade(c, w, h, r) {
      c.fillStyle = '#0a0812'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        const x = i * w / 6 + 4;
        c.fillStyle = '#16121e'; c.fillRect(x, h * .18, w / 6 - 8, h * .82);
        c.fillStyle = ['#f0f', '#0ff', '#ff0', '#f40', '#4f4', '#44f'][i]; c.globalAlpha = .5; c.fillRect(x + 4, h * .3, w / 6 - 16, h * .2); c.globalAlpha = 1;
      }
      c.fillStyle = '#c01070'; c.globalAlpha = .4; c.fillRect(0, 0, w, h * .08); c.globalAlpha = 1;
    },
    beach(c, w, h, r) {
      c.fillStyle = '#b9cbd8'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#5d7f95'; c.fillRect(0, h * .4, w, h * .2);
      c.fillStyle = '#ddc9a0'; c.fillRect(0, h * .6, w, h * .4);
    },
    street(c, w, h, r) {
      c.fillStyle = '#141824'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a2622'; c.fillRect(0, h * .3, w * .4, h * .5); c.fillRect(w * .6, h * .25, w * .4, h * .55);
      c.fillStyle = '#e8c070'; c.fillRect(w * .08, h * .4, w * .08, h * .08); c.fillRect(w * .7, h * .38, w * .08, h * .08);
      c.fillStyle = '#333'; c.fillRect(0, h * .8, w, h * .2);
      const g = c.createRadialGradient(w * .5, h * .2, 2, w * .5, h * .2, h * .7); g.addColorStop(0, 'rgba(255,210,140,.6)'); g.addColorStop(1, 'rgba(255,210,140,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.fillRect(w * .49, h * .2, 3, h * .6);
    },
    void(c, w, h, r) { c.fillStyle = '#ddd8cc'; c.fillRect(0, 0, w, h); },
  };

  /* ---------- the photograph ---------- */
  // people: [{child, c, hair, ht, missing:'blank'|'scratch'|'burn'|'flare'|'smear'|'empty'|'turned', tall}]
  function photo(o = {}) {
    const W = o.w || 220, H = o.h || 160, pad = 12, bot = o.caption ? 40 : 30;
    const r = seeded(o.seed || 7);
    const c = cv(W + pad * 2, H + pad + bot), x = c.getContext('2d');
    x.fillStyle = o.frame || '#f2efe6'; x.fillRect(0, 0, c.width, c.height);
    const p = cv(W, H), px = p.getContext('2d');
    (SCENES[o.scene] || SCENES.void)(px, W, H, r);
    const people = o.people || [];
    const n = people.length;
    people.forEach((pp, i) => {
      const cx = W * ((i + 1) / (n + 1)) + (r() - .5) * 10;
      const ht = H * (pp.ht || (pp.child ? .45 : .78));
      const base = H * (pp.base || .97);
      if (pp.tall) { passerby(px, cx, H * .7, H * .62); return; }
      if (pp.missing === 'empty') return;
      if (pp.missing === 'cut') return; // cut out after grading
      person(i, px, cx, base, ht, pp, r);
      if (pp.missing === 'turned') { px.fillStyle = pp.hair || '#3a2a1a'; px.beginPath(); px.arc(cx, base - ht + ht * .13, ht * .14, 0, 7); px.fill(); }
      if (pp.missing === 'scratch') {
        px.strokeStyle = 'rgba(255,255,255,.95)'; px.lineWidth = 1.3;
        for (let k = 0; k < 60; k++) { px.beginPath(); const sx = cx + (r() - .5) * ht * .35, sy = base - ht + r() * ht * .4; px.moveTo(sx, sy); px.lineTo(sx + (r() - .5) * 22, sy + (r() - .5) * 22); px.stroke(); }
      }
      if (pp.missing === 'smear') { // pulled upward, out of the frame
        for (let k = 0; k < 18; k++) px.drawImage(p, cx - ht * .2, base - ht, ht * .4, ht, cx - ht * .2, base - ht - k * 4, ht * .4, ht);
        const g = px.createLinearGradient(0, 0, 0, base); g.addColorStop(0, 'rgba(255,255,240,.9)'); g.addColorStop(1, 'rgba(255,255,240,0)');
        px.fillStyle = g; px.fillRect(cx - ht * .22, 0, ht * .44, base);
      }
      if (pp.missing === 'flare') {
        const g = px.createRadialGradient(cx, base - ht * .7, 1, cx, base - ht * .7, ht * .55);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,250,230,.9)'); g.addColorStop(1, 'rgba(255,240,200,0)');
        px.fillStyle = g; px.fillRect(0, 0, W, H);
      }
      if (pp.missing === 'burn') {
        const by = base - ht * .7;
        const g = px.createRadialGradient(cx, by, 1, cx, by, ht * .4);
        g.addColorStop(0, '#000'); g.addColorStop(.55, '#1a0a00'); g.addColorStop(.75, '#7a3a08'); g.addColorStop(1, 'rgba(160,90,20,0)');
        px.fillStyle = g; px.beginPath(); px.arc(cx, by, ht * .4, 0, 7); px.fill();
      }
      pp._cx = cx; pp._ht = ht; pp._base = base;
    });
    if (o.tall) passerby(px, W * (o.tallX || .9), H * .62, H * .55 * (o.tallS || 1));
    // grading: faded 1980s drugstore print
    px.globalCompositeOperation = 'multiply';
    px.fillStyle = o.tint || '#f0d6a8'; px.fillRect(0, 0, W, H);
    px.globalCompositeOperation = 'screen';
    let g = px.createRadialGradient(W * (r() < .5 ? 0 : 1), 0, 2, W * .5, 0, W * .9);
    g.addColorStop(0, 'rgba(255,120,40,.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    px.fillStyle = g; px.fillRect(0, 0, W, H);
    px.fillStyle = 'rgba(60,60,80,.12)'; px.fillRect(0, 0, W, H);
    px.globalCompositeOperation = 'source-over';
    g = px.createRadialGradient(W / 2, H / 2, W * .2, W / 2, H / 2, W * .75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
    px.fillStyle = g; px.fillRect(0, 0, W, H);
    // cut-outs (scissors) after grading so they're clean paper-white
    people.forEach((pp, i) => {
      if (pp.missing !== 'cut') return;
      const cx = W * ((i + 1) / (n + 1)), ht = H * (pp.ht || (pp.child ? .45 : .78)), base = H * (pp.base || .97);
      px.fillStyle = o.frame || '#f2efe6';
      px.beginPath(); px.arc(cx, base - ht + ht * .13, ht * .15, 0, 7); px.fill();
      px.beginPath(); px.moveTo(cx - ht * .17, base - ht * .72); px.lineTo(cx + ht * .17, base - ht * .72); px.lineTo(cx + ht * .2, base); px.lineTo(cx - ht * .2, base); px.fill();
    });
    // grain
    const id = px.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const nn = (r() - .5) * 38; d[i] += nn; d[i + 1] += nn; d[i + 2] += nn; }
    px.putImageData(id, 0, 0);
    // memory erosion
    if (o.eaten) {
      for (let k = 0; k < o.eaten * 40; k++) {
        px.fillStyle = r() < .5 ? '#f2efe6' : '#e9e4d6';
        px.fillRect(r() * W, r() * H, 4 + r() * 30 * o.eaten, 2 + r() * 10);
      }
    }
    if (o.blur) { x.filter = `blur(${o.blur}px)`; }
    x.drawImage(p, pad, pad);
    x.filter = 'none';
    if (o.date !== false) {
      x.fillStyle = 'rgba(255,140,40,.85)'; x.font = 'bold 11px "Courier New", monospace';
      x.fillText(o.date || "'86 6 3", pad + W - 64, pad + H - 8);
    }
    if (o.caption) {
      x.fillStyle = o.capColor || '#1d2f8f'; x.font = '15px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
      x.fillText(o.caption, pad + 4, pad + H + 26);
    }
    return c;
  }

  /* ---------- text filler for clippings ---------- */
  const CORPUS = ('the family said that the boy had been under considerable strain since the trip and that doctors were confident ' +
    'that with rest and the right treatment the episodes would pass the motor inn confirmed that four guests ' +
    'were never registered only three no report was filed with niagara county a spokesperson said there is no record of any child ' +
    'by that name the hotel has since been renovated and the room in question no longer exists according to staff the visitor ' +
    'numbers at the falls reached a record high that summer witnesses described a light above the water that some mistook for ' +
    'fireworks others for a reflection a gentleman who declined to give his name told reporters that everyone is accounted for ' +
    'everyone is accounted for the school district confirmed enrolment figures were unchanged and that class photographs from that ' +
    'year show no empty seat the arcade owner said the cabinet had been in storage since he bought the lot and he did not know who ' +
    'painted it black he said he would not plug it in again').split(' ');
  function filler(n, r) { let s = ''; for (let i = 0; i < n; i++) s += CORPUS[(r() * CORPUS.length) | 0] + (r() < .08 ? '. ' : ' '); return s.charAt(0).toUpperCase() + s.slice(1) + '.'; }

  function halftone(src, w, h) {
    const c = cv(w, h), x = c.getContext('2d');
    const t = cv(w, h), tx = t.getContext('2d'); tx.drawImage(src, 0, 0, w, h);
    const d = tx.getImageData(0, 0, w, h).data;
    x.fillStyle = '#e8e1cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#111';
    const s = 3;
    for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) {
      const k = (j * w + i) * 4, l = (d[k] + d[k + 1] + d[k + 2]) / 765;
      const rad = (1 - l) * s * .72; if (rad > .2) { x.beginPath(); x.arc(i + s / 2, j + s / 2, rad, 0, 7); x.fill(); }
    }
    return c;
  }

  /* ---------- newspaper clipping ---------- */
  function clip(o) {
    const r = seeded(o.seed || 3);
    const d = el('div', 'piece clip');
    if (o.width) d.style.width = o.width + 'px';
    d.innerHTML = `<div class="mast">${o.paper || 'The Niagara Frontier Courier'}</div><div class="dt">${o.date || ''}</div>` +
      `<h3>${o.head}</h3>${o.sub ? `<h4>${o.sub}</h4>` : ''}<div class="cols"></div><div class="torn"></div>`;
    const cols = d.querySelector('.cols');
    if (o.photo) cols.appendChild(halftone(photo(o.photo), 140, 100));
    const p = el('p'); p.style.margin = 0;
    p.textContent = (o.body ? o.body + ' ' : '') + filler(o.words || 70, r);
    cols.appendChild(p);
    return d;
  }

  /* ---------- typed document ---------- */
  function doc(o) {
    const d = el('div', 'piece doc');
    if (o.width) d.style.width = o.width + 'px';
    d.innerHTML = `<div class="dh">${o.head}</div>${o.body}` + (o.stamp ? `<div class="stamp">${o.stamp}</div>` : '');
    return d;
  }

  function note(text, cls = '') { const d = el('div', 'piece note ' + cls); d.innerHTML = text; return d; }

  function ransom(text, size = 36) {
    const d = el('div', 'piece ransom noshadow');
    const fonts = ['Impact', 'Georgia', '"Times New Roman"', '"Courier New"', '"Arial Black"', 'Verdana', '"Comic Sans MS"', '"Old English Text MT"'];
    const bgs = ['#fff', '#111', '#e8e1cc', '#f2d77a', '#c00', '#fff', '#dde', '#000'];
    [...text].forEach(ch => {
      if (ch === ' ') { d.appendChild(el('span', '', '&nbsp;')).style.boxShadow = 'none'; return; }
      const s = el('span'); s.textContent = ch;
      const b = TW.pick(bgs); s.style.background = b;
      s.style.color = (b === '#111' || b === '#000' || b === '#c00') ? '#fff' : '#111';
      s.style.fontFamily = TW.pick(fonts);
      s.style.fontSize = (size * (.75 + Math.random() * .6)) + 'px';
      s.style.transform = `rotate(${(Math.random() - .5) * 16}deg)`;
      d.appendChild(s);
    });
    return d;
  }

  function scrawl(text, n = 30) { const d = el('div', 'piece scrawl'); d.textContent = Array(n).fill(text).join(' '); return d; }
  function bigword(text, size = 90) { const d = el('div', 'piece bigword'); d.style.fontSize = size + 'px'; d.innerHTML = text; return d; }
  function img(src, w, cls = '') {
    const d = el('div', 'piece imgpiece ' + cls); const i = new Image(); i.src = src; i.style.width = w + 'px'; d.appendChild(i);
    i.onerror = () => { d.remove(); };
    return d;
  }

  /* ---------- crayon drawing: a girl with no face ---------- */
  function crayon(o = {}) {
    const W = o.w || 220, H = o.h || 260, r = seeded(o.seed || 11);
    const c = cv(W, H), x = c.getContext('2d');
    x.fillStyle = '#f7f4ea'; x.fillRect(0, 0, W, H);
    const wob = (f) => { x.beginPath(); f(); x.stroke(); };
    x.lineWidth = 3; x.lineCap = 'round';
    const line = (pts, col) => { x.strokeStyle = col; x.beginPath(); pts.forEach((p, i) => { const jx = p[0] + (r() - .5) * 3, jy = p[1] + (r() - .5) * 3; i ? x.lineTo(jx, jy) : x.moveTo(jx, jy); }); x.stroke(); };
    // sun
    x.strokeStyle = '#f0c020'; wob(() => x.arc(W * .85, H * .12, 16, 0, 7));
    // two kids
    const kid = (cx, s, col, face) => {
      x.strokeStyle = '#222'; wob(() => x.arc(cx, H * .45, 18 * s, 0, 7));
      if (face) { x.fillStyle = '#222'; x.fillRect(cx - 7 * s, H * .44, 3, 3); x.fillRect(cx + 4 * s, H * .44, 3, 3); wob(() => x.arc(cx, H * .46, 8 * s, .3, 2.8)); }
      else { x.fillStyle = '#111'; for (let k = 0; k < 140; k++) { x.fillRect(cx + (r() - .5) * 30 * s, H * .45 + (r() - .5) * 30 * s, 2, 2); } }
      line([[cx, H * .45 + 18 * s], [cx - 20 * s, H * .78], [cx + 20 * s, H * .78], [cx, H * .45 + 18 * s]], col);
      line([[cx - 8 * s, H * .78], [cx - 10 * s, H * .92]], '#222'); line([[cx + 8 * s, H * .78], [cx + 10 * s, H * .92]], '#222');
      line([[cx - 12 * s, H * .6], [cx - 34 * s, H * .55]], '#222'); line([[cx + 12 * s, H * .6], [cx + 34 * s, H * .55]], '#222');
    };
    kid(W * .3, 1.15, '#2050d0', true);
    kid(W * .68, .9, '#e04080', false);
    x.fillStyle = '#c00'; x.font = '16px "Comic Sans MS", cursive';
    x.fillText(o.label || 'ME', W * .2, H * .99); x.fillText(o.label2 || 'TABBY', W * .55, H * .99);
    // something above them
    if (o.light) { x.strokeStyle = '#f2c020'; for (let k = 0; k < 5; k++) wob(() => x.ellipse(W * .68, H * .12, 30 + k * 4, 8 + k, 0, 0, 7)); line([[W * .62, H * .16], [W * .55, H * .3]], '#f2c020'); line([[W * .74, H * .16], [W * .8, H * .3]], '#f2c020'); }
    return c;
  }

  /* ---------- forum avatars ---------- */
  function avatar(seed, kind) {
    const r = seeded(seed), c = cv(16, 16), x = c.getContext('2d');
    if (kind === 'angel') {
      x.fillStyle = '#000'; x.fillRect(0, 0, 16, 16);
      x.fillStyle = '#f2d77a'; x.fillRect(5, 1, 6, 1); x.fillRect(4, 2, 1, 1); x.fillRect(11, 2, 1, 1);
      x.fillStyle = '#ddd'; x.fillRect(6, 4, 4, 4); x.fillStyle = '#f00'; x.fillRect(7, 5, 2, 1);
      x.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { x.fillRect(1 + i, 6 + i, 3, 1); x.fillRect(12 - i, 6 + i, 3, 1); }
      x.fillStyle = '#88a'; x.fillRect(6, 8, 4, 6);
      return c;
    }
    if (kind === 'blank') { x.fillStyle = '#ccc'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#eee'; x.beginPath(); x.arc(8, 6, 3, 0, 7); x.fill(); x.fillRect(4, 10, 8, 6); return c; }
    const h = (r() * 360) | 0;
    x.fillStyle = `hsl(${h},40%,25%)`; x.fillRect(0, 0, 16, 16);
    x.fillStyle = `hsl(${(h + 180) % 360},60%,60%)`;
    for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) if (r() < .45) { x.fillRect(i, j, 1, 1); x.fillRect(15 - i, j, 1, 1); }
    return c;
  }

  /* ---------- the disk ---------- */
  // a 3½" floppy: black plastic, a metal shutter, a typed label with a little angel drawn in ballpoint
  function floppy(o = {}) {
    const W = o.w || 240, k = W / 240, H = Math.round(250 * k), c = cv(W, H), x = c.getContext('2d');
    x.scale(k, k);
    x.fillStyle = '#18181a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(226, 0); x.lineTo(240, 14); x.lineTo(240, 250); x.lineTo(0, 250); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, 0, 240, 3);
    // the metal shutter
    const g = x.createLinearGradient(52, 0, 172, 0); g.addColorStop(0, '#9a9ea4'); g.addColorStop(.5, '#d8dce0'); g.addColorStop(1, '#8a8e94');
    x.fillStyle = g; x.fillRect(52, 0, 120, 82);
    x.fillStyle = '#2a2a2c'; x.fillRect(128, 12, 26, 58);
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(52, 80, 120, 2);
    // write-protect window, density hole
    x.fillStyle = '#000'; x.fillRect(12, 226, 14, 12); x.fillRect(214, 226, 14, 12);
    // label
    x.save(); x.translate(120, 172); x.rotate(-.015);
    x.fillStyle = '#f3efe3'; x.fillRect(-100, -66, 200, 132);
    x.fillStyle = '#9ab'; for (let i = 0; i < 4; i++) x.fillRect(-100, -30 + i * 20, 200, .6);
    x.fillStyle = '#111'; x.textAlign = 'center'; x.font = 'bold 16px "Courier New", monospace';
    x.fillText(o.title || 'RAPTURE RAIDERS', 0, -40);
    x.font = '10px "Courier New", monospace'; x.fillText(o.sub || '', 0, -16); if (o.sub2) x.fillText(o.sub2, 0, 2);
    if (!o.noAngel) { x.strokeStyle = '#1d3a9a'; x.lineWidth = 1.1; x.beginPath(); x.arc(70, 20, 4, 0, 7); x.moveTo(70, 24); x.lineTo(70, 38); x.moveTo(70, 27); x.quadraticCurveTo(56, 12, 52, 32); x.moveTo(70, 27); x.quadraticCurveTo(84, 12, 88, 32); x.stroke(); }
    if (o.note) { x.fillStyle = '#2a2a6a'; x.font = 'italic 14px "Segoe Print", "Comic Sans MS", cursive'; x.fillText(o.note, -20, 50); }
    x.restore();
    return c;
  }
  // a console cartridge. A real one is charcoal with a printed label and the gold seal. The pale one is the bootleg:
  // dishwater grey, thin plastic, mould flash on the seams, an empty square where the seal goes, a typed label.
  function cartridge(o = {}) {
    const W = o.w || 230, k = W / 230, H = Math.round(250 * k), c = cv(W, H), x = c.getContext('2d');
    x.scale(k, k);
    const pale = !!o.pale, body = pale ? '#aaa69c' : '#3b3936', rib = pale ? '#9c988d' : '#2e2c2a';
    x.fillStyle = body; x.fillRect(12, 0, 206, 232); x.fillRect(30, 232, 170, 18);
    x.fillStyle = rib; for (let i = 0; i < 5; i++) x.fillRect(28, 10 + i * 8, 174, 4);
    x.fillStyle = pale ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'; x.fillRect(12, 0, 4, 232);
    if (pale) { // flash along the seams, a slight warp, a sink mark
      x.fillStyle = '#bdb9ae'; for (let y = 4; y < 228; y += 7) { x.fillRect(9, y, 3 + (y * 7) % 3, 2); x.fillRect(218, y + 3, 2 + (y * 5) % 3, 2); }
      x.fillStyle = 'rgba(0,0,0,.08)'; x.beginPath(); x.ellipse(170, 214, 26, 6, .1, 0, 7); x.fill();
      x.strokeStyle = '#8f8b80'; x.lineWidth = 1; x.strokeRect(150, 52, 30, 18); // where the seal goes
    } else { // the gold seal
      x.fillStyle = '#d8b04a'; x.beginPath(); x.ellipse(165, 61, 16, 10, 0, 0, 7); x.fill();
      x.fillStyle = '#6a4a0a'; x.font = 'bold 6px Arial'; x.textAlign = 'center'; x.fillText('TESTED', 165, 60); x.fillText('SEAL', 165, 67);
    }
    // label
    x.save(); x.translate(115, 150); x.rotate(pale ? -.025 : 0);
    if (pale) {
      x.fillStyle = '#f3efe3'; x.fillRect(-84, -64, 168, 128);
      x.fillStyle = '#111'; x.textAlign = 'center'; x.font = 'bold 15px "Courier New", monospace';
      x.fillText(o.title || 'RAPTURE', 0, -30); x.fillText(o.title ? '' : 'RAIDERS', 0, -12);
      x.strokeStyle = '#1d3a9a'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 14, 5, 0, 7); x.moveTo(0, 19); x.lineTo(0, 40);
      x.moveTo(0, 24); x.quadraticCurveTo(-20, 4, -28, 30); x.moveTo(0, 24); x.quadraticCurveTo(20, 4, 28, 30); x.stroke();
      x.strokeStyle = '#c9a227'; x.beginPath(); x.ellipse(0, 4, 8, 2.5, 0, 0, 7); x.stroke();
      if (o.sub) { x.fillStyle = '#111'; x.font = '9px "Courier New", monospace'; x.fillText(o.sub, 0, 56); }
    } else {
      const lg = x.createLinearGradient(0, -64, 0, 64); lg.addColorStop(0, '#2a6ac8'); lg.addColorStop(1, '#0a2a5a');
      x.fillStyle = lg; x.fillRect(-84, -64, 168, 128);
      x.fillStyle = '#f8f0d0'; x.textAlign = 'center'; x.font = 'bold 18px Georgia, serif'; x.fillText(o.title || 'CHECKERS', 0, -26);
      x.fillStyle = '#c00'; x.fillRect(-36, -8, 72, 40); x.fillStyle = '#111';
      for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(-36 + i * 9, -8 + j * 10, 9, 10);
      x.fillStyle = '#f8f0d0'; x.font = '9px Arial'; x.fillText('HOME VIDEO ARCADE', 0, 50);
    }
    x.restore();
    if (!pale && o.sub) { x.fillStyle = '#e8e8f8'; x.font = 'italic 12px "Segoe Print", "Comic Sans MS", cursive'; x.textAlign = 'center'; x.fillText(o.sub, 115, 228); }
    return c;
  }


  /* ---------- the storeroom & the black cabinet ---------- */
  function cabinet(x, X, Y, s, lit) {
    x.save(); x.translate(X, Y); x.scale(s, s);
    x.fillStyle = '#050505';
    x.beginPath(); x.moveTo(0, 0); x.lineTo(150, 0); x.lineTo(150, 120); x.lineTo(170, 200); x.lineTo(150, 260); x.lineTo(150, 480); x.lineTo(0, 480); x.lineTo(0, 260); x.lineTo(-20, 200); x.lineTo(0, 120); x.closePath(); x.fill();
    // drips of spray paint
    x.fillStyle = '#0d0d0d'; for (let i = 0; i < 14; i++) { const dx = 6 + i * 10; x.fillRect(dx, 470, 3, 10 + (i * 37) % 30); }
    x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 2; x.strokeRect(2, 2, 146, 476);
    // screen
    x.fillStyle = '#000'; x.fillRect(14, 30, 122, 150);
    if (lit) {
      const g = x.createLinearGradient(0, 30, 0, 180); g.addColorStop(0, '#2a1a00'); g.addColorStop(.5, '#f8b800'); g.addColorStop(1, '#2a6a22');
      x.fillStyle = g; x.fillRect(20, 36, 110, 138);
      x.fillStyle = '#fff'; x.font = 'bold 13px "Courier New"'; x.textAlign = 'center';
      x.fillText('RAPTURE', 75, 70); x.fillText('RAIDERS', 75, 86);
      x.fillStyle = '#fcfcfc'; x.fillRect(70, 120, 10, 10); x.fillRect(58, 124, 10, 3); x.fillRect(82, 124, 10, 3);
      x.fillStyle = '#f878f8'; x.font = '10px "Courier New"'; x.fillText('2P', 112, 48);
      x.fillStyle = '#fff'; x.fillText('CREDIT 9', 75, 166); x.textAlign = 'left';
      const glow = x.createRadialGradient(75, 105, 10, 75, 105, 160); glow.addColorStop(0, 'rgba(248,184,0,.25)'); glow.addColorStop(1, 'rgba(248,184,0,0)');
      x.fillStyle = glow; x.fillRect(-120, -60, 400, 400);
    }
    // control panel
    x.fillStyle = '#0a0a0a'; x.fillRect(-20, 200, 190, 40);
    x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(30, 214, 8, 0, 7); x.fill();
    x.fillStyle = '#202020'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(80 + i * 22, 218, 6, 0, 7); x.fill(); }
    // coin door, taped
    x.fillStyle = '#0b0b0b'; x.fillRect(45, 330, 60, 80); x.fillStyle = 'rgba(200,190,150,.35)'; x.fillRect(38, 360, 74, 12);
    x.restore();
  }
  function storeroom(o = {}) {
    const W = 1280, H = 800, c = cv(W, H), x = c.getContext('2d'), r = seeded(o.seed || 66);
    x.fillStyle = '#0c0b0a'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#16130f'; x.fillRect(0, 600, W, 200);
    // a bare bulb
    const g = x.createRadialGradient(640, 40, 5, 640, 40, 700); g.addColorStop(0, 'rgba(255,220,160,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fff2c8'; x.beginPath(); x.arc(640, 40, 6, 0, 7); x.fill();
    // ghosts under drop cloths
    const ghost = (X, w, h) => {
      x.fillStyle = '#9c968a';
      x.beginPath(); x.moveTo(X, 640); x.bezierCurveTo(X - 10, 640 - h * .6, X + 10, 640 - h, X + w * .3, 640 - h); x.lineTo(X + w * .7, 640 - h - 10);
      x.bezierCurveTo(X + w, 640 - h, X + w + 10, 640 - h * .5, X + w + 12, 640); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(X + 10 + k * w / 6, 640 - h + 20); x.quadraticCurveTo(X + k * w / 6 + r() * 20, 640 - h / 2, X + 6 + k * w / 6, 640); x.stroke(); }
    };
    ghost(60, 170, 420); ghost(260, 160, 400); ghost(880, 170, 430); ghost(1070, 160, 390);
    cabinet(x, 560, 150, 1, true);
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, W, H);
    cabinet(x, 560, 150, 1, true);
    return c;
  }

  /* ---------- a rough map of the lower 48 ---------- */
  const USA = [[.05,.18],[.13,.1],[.27,.12],[.45,.14],[.6,.16],[.66,.22],[.72,.17],[.79,.2],[.87,.14],[.93,.1],[.96,.17],[.9,.27],[.86,.36],[.84,.48],[.8,.6],[.84,.8],[.8,.84],[.74,.66],[.64,.68],[.55,.72],[.5,.9],[.44,.84],[.38,.7],[.3,.72],[.22,.62],[.12,.56],[.06,.44],[.03,.3]];
  function map(o = {}) {
    const W = o.w || 640, H = o.h || 380, c = cv(W, H), x = c.getContext('2d'), r = seeded(9);
    x.fillStyle = '#e4dcc4'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(80,110,150,.25)'; x.lineWidth = 1;
    for (let i = 0; i < W; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    for (let j = 0; j < H; j += 32) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    x.fillStyle = '#d2c7a4'; x.strokeStyle = '#5a4a30'; x.lineWidth = 2;
    x.beginPath(); USA.forEach((p, i) => { const px = p[0] * W, py = p[1] * H; i ? x.lineTo(px + (r() - .5) * 4, py + (r() - .5) * 4) : x.moveTo(px, py); }); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#5a4a30'; x.font = 'italic 14px Georgia'; x.fillText('ROADS I HAVE DRIVEN TO NOT FIND HER', 16, H - 14);
    return c;
  }

  // slots for real photographs (docs/PHOTO_PROMPTS.md). drop assets/photos/gen/<id>.jpg in and it replaces the mock-up.
  function real(id, fallback, o = {}) {
    const wrap = document.createElement('div'); wrap.className = 'realph'; wrap.appendChild(fallback);
    const im = new Image(); im.onload = () => {
      const w = o.w || fallback.width || 260; im.style.width = w + 'px'; im.className = 'realimg';
      const fr = document.createElement('div'); fr.className = 'ph70 solo'; const box = document.createElement('div'); box.className = 'ph70-im'; box.style.height = 'auto';
      box.appendChild(im); if (o.date !== false) { const d = document.createElement('b'); d.className = 'ph70-date'; d.textContent = o.date || "'87 6 3"; box.appendChild(d); }
      fr.appendChild(box); if (o.caption) { const c = document.createElement('figcaption'); c.textContent = o.caption; fr.appendChild(c); }
      fallback.replaceWith(fr); wrap.dispatchEvent(new Event('swap', { bubbles: true })); // bigger than the stand-in: whoever placed it places it again
    };
    if ((TW.GEN || []).includes(id)) im.src = 'assets/photos/gen/' + id + '.jpg';
    return wrap;
  }
  /* the second controller, wound up, with a rubber band round it */
  function coiled() {
    const c = cv(380, 240), g = c.getContext('2d'); g.lineCap = 'round';
    const rr = (x, y, w, h, q) => { g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath(); };
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.fillStyle = '#bdb8ad'; rr(30, 60, 320, 130, 10); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#26262a'; rr(42, 78, 296, 98, 6); g.fill();
    g.fillStyle = '#0f0f12'; g.fillRect(62, 118, 50, 17); g.fillRect(78, 102, 17, 50);
    g.fillStyle = '#8c2b26'; for (const x of [276, 312]) { g.beginPath(); g.arc(x, 136, 13, 0, 7); g.fill(); }
    for (let i = 0; i < 9; i++) { const x = 142 + i * 11 + Math.sin(i * 2.3) * 3; g.strokeStyle = '#08080a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 52); g.quadraticCurveTo(x + 7, 124, x - 2, 198); g.stroke(); g.strokeStyle = '#3a3a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 2, 54); g.quadraticCurveTo(x + 5, 124, x - 4, 196); g.stroke(); }
    g.strokeStyle = '#7d5a34'; g.lineWidth = 9; g.beginPath(); g.moveTo(126, 112); g.quadraticCurveTo(190, 104, 252, 114); g.stroke(); g.beginPath(); g.moveTo(126, 134); g.quadraticCurveTo(190, 142, 252, 131); g.stroke();
    g.strokeStyle = '#b98a55'; g.lineWidth = 3; g.beginPath(); g.moveTo(127, 110); g.quadraticCurveTo(190, 102, 251, 112); g.stroke(); g.beginPath(); g.moveTo(127, 132); g.quadraticCurveTo(190, 140, 251, 129); g.stroke();
    return c;
  }
  /* the doctor's cards. what Andy is shown, and what is on the card when the doctor looks: the same ink, folded. */
  function inkblot(i, hers) {
    const W = 460, H = 340, c = cv(W, H), g = c.getContext('2d'), r = seeded(71 + i * 13), k = cv(W, H), q = k.getContext('2d');
    const blob = (x, y, a, b, t = 0) => { q.beginPath(); q.ellipse(x, y, a, b, t, 0, 7); q.fill(); };
    const line = (w, ...p) => { q.lineWidth = w; q.beginPath(); p.forEach(([x, y], n) => n ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); };
    q.fillStyle = q.strokeStyle = '#000'; q.lineCap = q.lineJoin = 'round';
    if (!hers) {
      for (let n = 0; n < 17; n++) { const y = 50 + r() * 240, x = 3 + r() * (n < 6 ? 34 : 128), a = 9 + r() * 30, b = 7 + r() * 24, t = r() * 3; blob(W / 2 + x, y, a, b, t); blob(W / 2 - x, y, a, b, -t); }
    } else if (i === 0) { // standing, the rabbit by its ear
      blob(222, 88, 25, 28); blob(192, 98, 9, 20, .5); blob(252, 98, 9, 20, -.5); q.beginPath(); q.moveTo(210, 112); q.lineTo(234, 112); q.lineTo(268, 218); q.quadraticCurveTo(222, 232, 176, 218); q.closePath(); q.fill();
      line(12, [213, 126], [188, 158], [180, 186]); line(12, [232, 126], [264, 152], [284, 176]); line(13, [208, 220], [206, 286], [196, 291]); line(13, [237, 220], [239, 286], [250, 291]);
      line(7, [284, 176], [290, 198]); blob(292, 211, 12, 13); blob(293, 238, 12, 19); line(7, [299, 203], [312, 216]); line(6, [287, 252], [283, 268]); line(6, [299, 252], [304, 267]);
    } else if (i === 1) { // on the floor, from behind
      blob(220, 108, 28, 31); blob(187, 122, 9, 23, .4); blob(253, 122, 9, 23, -.4); q.beginPath(); q.moveTo(196, 142); q.quadraticCurveTo(220, 130, 246, 142); q.quadraticCurveTo(274, 200, 268, 252); q.lineTo(174, 252); q.quadraticCurveTo(168, 200, 196, 142); q.fill();
      blob(168, 250, 40, 15, -.12); blob(276, 250, 42, 15, .12); line(12, [250, 160], [288, 200], [282, 226]); q.fillRect(272, 216, 44, 17); line(8, [316, 224], [344, 236], [352, 206], [380, 214], [398, 250], [428, 246]);
    } else { // on her toes at the rail
      blob(196, 82, 24, 27); blob(172, 100, 9, 21, .7); q.beginPath(); q.moveTo(186, 106); q.lineTo(211, 106); q.lineTo(232, 200); q.lineTo(160, 206); q.closePath(); q.fill();
      line(11, [206, 122], [246, 136], [268, 130]); line(11, [190, 122], [238, 148], [262, 138]); line(12, [184, 204], [180, 260], [188, 280]); line(12, [208, 202], [206, 260], [214, 280]);
      line(9, [258, 142], [420, 130]); line(6, [264, 206], [420, 200]); for (const x of [272, 318, 364, 410]) line(7, [x, 138], [x + 2, 284]);
    }
    for (let n = 0; n < 34; n++) { const x = r() * W, y = 26 + r() * 288, a = .6 + r() * 3.6; blob(x, y, a, a); if (!hers) blob(W - x, y, a, a); } // spatter
    g.fillStyle = '#efeadc'; g.fillRect(0, 0, W, H);
    const e = cv(W, H), z = e.getContext('2d'); z.filter = 'blur(5px)'; z.drawImage(k, 0, 0); // ink creeps into paper: soften, then find the edge again
    const d = z.getImageData(0, 0, W, H), D = d.data; for (let n = 0; n < W * H; n++) { const x = n % W, y = n / W | 0, m = hers ? x : Math.min(x, W - 1 - x), w = Math.sin(m * .21 + y * .13) * 16 + Math.sin(m * .067 - y * .19) * 18, a = D[n * 4 + 3] + w; D[n * 4] = 14; D[n * 4 + 1] = 13; D[n * 4 + 2] = 18; D[n * 4 + 3] = a < 96 ? 0 : a < 150 ? (a - 96) * 4 : 216 + Math.min(39, (a - 150) * .4); }
    z.filter = 'none'; z.putImageData(d, 0, 0); g.drawImage(e, 0, 0);
    g.strokeStyle = 'rgba(90,80,60,.35)'; g.strokeRect(.5, .5, W - 1, H - 1); if (!hers) { g.fillStyle = 'rgba(90,80,60,.16)'; g.fillRect(W / 2 - .5, 0, 1, H); }
    g.fillStyle = '#6b6455'; g.font = '13px Georgia'; g.fillText(['I', 'II', 'III'][i], 14, 24);
    return c;
  }
  /* Dad's office: brown stripes, and what is under the corner of them */
  function wallpaper(q = 1) { // q: how far it has been peeled, 0 to 1
    const W = 460, H = 360, c = cv(W, H), g = c.getContext('2d');
    g.fillStyle = '#e9cfe6'; g.fillRect(0, 0, W, H);
    const uni = (x, y, k, col, mane) => { // one unicorn, trotting
      g.save(); g.translate(x, y); g.scale(k, Math.abs(k)); g.fillStyle = g.strokeStyle = col; g.lineCap = 'round';
      g.beginPath(); g.ellipse(0, 0, 21, 11, 0, 0, 7); g.fill();
      g.lineWidth = 5; for (const [a, b, d] of [[-15, -19, 25], [-9, -5, 26], [11, 9, 26], [16, 24, 21]]) { g.beginPath(); g.moveTo(a, 4); g.lineTo(b, d); g.stroke(); }
      g.lineWidth = 10; g.beginPath(); g.moveTo(16, -4); g.lineTo(26, -20); g.stroke();
      g.beginPath(); g.ellipse(32, -23, 10, 5.5, .45, 0, 7); g.fill();
      g.fillStyle = '#f6e27a'; g.beginPath(); g.moveTo(27, -28); g.lineTo(36, -45); g.lineTo(32, -26); g.fill();
      g.strokeStyle = mane; g.lineWidth = 5; g.beginPath(); g.moveTo(22, -29); g.quadraticCurveTo(10, -20, 11, -6); g.stroke(); g.beginPath(); g.moveTo(-20, -4); g.quadraticCurveTo(-36, -4, -32, 15); g.stroke();
      g.restore();
    };
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const x = 40 + i * 92 + (j % 2) * 46, y = 44 + j * 82, p = (i + j) % 2; uni(x, y, p ? 1 : -1, p ? '#8a55b4' : '#e0609c', p ? '#e0609c' : '#8a55b4'); }
    g.fillStyle = 'rgba(120,80,40,.16)'; g.fillRect(0, 0, W, H); // old paste
    const edge = [[0, 150], [70, 172], [128, 160], [190, 214], [246, 236], [262, 300], [318, H]].map(([x, y]) => [x * (.1 + .9 * q), H - (H - y) * (.1 + .9 * q)]);
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H); [...edge].reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath();
    g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.shadowOffsetX = -4; g.shadowOffsetY = 6; g.fillStyle = '#8b7250'; g.fill(); g.shadowColor = 'transparent'; g.clip();
    for (let x = 0; x < W; x += 34) { g.fillStyle = '#6f583a'; g.fillRect(x, 0, 14, H); g.fillStyle = '#a58a62'; g.fillRect(x + 20, 0, 2, H); }
    g.restore();
    g.fillStyle = '#d9ccb2'; g.beginPath(); edge.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); [...edge].reverse().forEach(([x, y], i) => g.lineTo(x + (16 + (i % 2) * 9) * (.4 + q), y - (20 + (i % 3) * 7) * (.4 + q))); g.closePath(); g.fill(); // the back of it, curling
    return c;
  }

  return { real, storeroom, sprite, photo, clip, doc, note, ransom, scrawl, bigword, img, crayon, avatar, cartridge, floppy, map, halftone, cv, person, passerby, coiled, wallpaper, inkblot };
})();
