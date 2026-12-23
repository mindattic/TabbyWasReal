/* glass.js — the bathroom mirror, when the water has been running hot.
   Somebody wrote on it with a finger, before. You only see it when it fogs: a verse with one word gone and, under it, where
   the verse is, written the way kids write on a calculator: the letters are numbers and the numbers are letters. The whole
   King James is in the nightstand drawer. You can write the word back in, or leave it. Nothing depends on it. */
'use strict';
TW.Glass = (() => {
  const { AU, el, clamp } = TW;
  // the blank is _ and `ran` is a word that runs down the glass once the answer is in
  const GLASS = {
    1: { verse: 'can a maid _ her ornaments, or a bride her attire?', ref: 'J3R3M14H  Z:EZ', word: 'forget', end: 'I wrote it in with my finger. There is more of that verse, but it isn\'t on the glass. <i>Yet my people have forgotten me days without number.</i>' },
    2: { verse: 'the maid is not _ but sleepeth', ref: 'M477H3W  g:ZA', word: 'dead', ran: 'not', end: 'I wrote it in with my finger. The glass was already running. By the time I had found a towel, one of the other words was gone.' },
    7: { verse: 'I shall go to him, but he shall not _ to me', ref: 'Z  54MU3L  IZ:ZE', word: 'return', end: 'It is what David says about his child. I knew the word. I looked it up anyway, so that I could say that I had looked it up.' },
  };
  const has = n => !!GLASS[n], solved = n => !!TW.save.get('glass' + n);

  function open(n, bible) {
    const q = GLASS[n], tall = innerHeight > innerWidth, W = tall ? 640 : 960, H = tall ? 860 : 620;
    return new Promise(res => {
      const o = el('div', 'ovl glass', `<div class="ovl-win" style="--ar:${W / H};aspect-ratio:${W}/${H}"><canvas width="${W}" height="${H}"></canvas><input class="gl-in" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="the missing word"><div class="gl-bar"><button class="gl-go">write it in</button><button class="gl-bib">the Bible in the drawer</button></div><button class="ovl-x">leave it</button></div>`);
      const cv = o.querySelector('canvas'), g = cv.getContext('2d'), inp = o.querySelector('.gl-in'), F = document.createElement('canvas'); F.width = W; F.height = H; const f = F.getContext('2d');
      let done = solved(n), t = 0, inkT = done ? 1 : 0, ranT = done ? 1 : 0, miss = 0, last = performance.now(), up = true;
      if (done) o.classList.add('solved');

      // what is behind the fog: tiles, the light over the sink, and shapes. (there is a towel on the hook.)
      const back = document.createElement('canvas'); back.width = W; back.height = H;
      { const b = back.getContext('2d'), sky = b.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2e362f'); sky.addColorStop(1, '#141713'); b.fillStyle = sky; b.fillRect(0, 0, W, H);
        b.strokeStyle = 'rgba(20,24,20,.5)'; b.lineWidth = 3; for (let x = 0; x < W; x += 74) { b.beginPath(); b.moveTo(x, 0); b.lineTo(x, H); b.stroke(); } for (let y = 0; y < H; y += 74) { b.beginPath(); b.moveTo(0, y); b.lineTo(W, y); b.stroke(); }
        const l = b.createRadialGradient(W / 2, -20, 10, W / 2, -20, W * .3); l.addColorStop(0, 'rgba(255,250,225,.5)'); l.addColorStop(1, 'rgba(255,250,225,0)'); b.fillStyle = l; b.fillRect(0, 0, W, H);
        const who = (x, y, s) => { b.fillStyle = '#0b0c0b'; b.beginPath(); b.ellipse(x, y, 62 * s, 80 * s, 0, 0, 7); b.fill(); b.beginPath(); b.ellipse(x, y + 250 * s, 165 * s, 170 * s, 0, 0, 7); b.fill(); };
        b.filter = 'blur(16px)'; who(W * .56, H * .42, 1.15); if (n !== 1) who(W * .24, H * .74, .62); b.filter = 'none'; }

      // the wet on it, always the same drops
      const drops = Array.from({ length: 520 }, () => [Math.random() * W, Math.random() * H, .6 + Math.random() * Math.random() * 3.4]), wob = Array.from({ length: 200 }, () => [(Math.random() - .5) * .12, (Math.random() - .5) * 7]);

      // lay the writing out: every letter where a finger put it
      const face = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive', big = tall ? 62 : 68, words = q.verse.split(' '), glyphs = [], runs = []; let blank = null;
      f.font = `bold ${big}px ${face}`; const sp = big * .42, lineH = big * 1.5, rows = [[]]; let x = 0; const bw = f.measureText(q.word).width + big * 1.1, wide = w => w === '_' ? bw : f.measureText(w).width;
      for (const w of words) { if (x + wide(w) > W * .86 && rows[rows.length - 1].length) { rows.push([]); x = 0; } rows[rows.length - 1].push(w); x += wide(w) + sp; }
      const top = H * (tall ? .4 : .39) - (rows.length - 1) * lineH / 2; let k = 0;
      const put = (s, px, y, size, tag) => { f.font = `bold ${size}px ${face}`; for (const ch of s) { const cw = f.measureText(ch).width, w = wob[k++ % wob.length]; if (ch !== ' ') { glyphs.push({ ch, x: px, y: y + w[1], a: w[0], size, tag }); if (Math.random() < .3) runs.push({ x: px + cw * (.3 + Math.random() * .4), y: y + size * .05, len: 30 + Math.random() * 120, w: 2 + Math.random() * 2.5, tag }); } px += cw; } return px; };
      rows.forEach((r, i) => { f.font = `bold ${big}px ${face}`; let px = (W - r.reduce((s, w) => s + wide(w) + sp, -sp)) / 2; const y = top + i * lineH;
        for (const w of r) { f.font = `bold ${big}px ${face}`; if (w === '_') { blank = { x: px, y, w: bw }; const ww = f.measureText(q.word).width; put(q.word, px + (bw - ww) / 2, y, big, 'ink'); px += bw + sp; } else px = put(w, px, y, big, w === q.ran ? 'ran' : 0) + sp; } });
      { const s = big * .94; f.font = `bold ${s}px ${face}`; put(q.ref, (W - f.measureText(q.ref).width) / 2, top + rows.length * lineH + big * .45, s, 0); }
      Object.assign(inp.style, { left: blank.x / W * 100 + '%', width: blank.w / W * 100 + '%', top: (blank.y - big * 1.02) / H * 100 + '%', height: big * 1.35 / H * 100 + '%' });

      function draw() {
        const fog = clamp(t / 3.4, 0, 1), seen = clamp((t - 1.4) / 2.6, 0, 1);
        f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1; f.clearRect(0, 0, W, H);
        const c = f.createRadialGradient(W / 2, H / 2, H * .15, W / 2, H / 2, W * .72); c.addColorStop(0, 'rgba(188,198,194,.9)'); c.addColorStop(1, 'rgba(216,224,220,.98)'); f.fillStyle = c; f.fillRect(0, 0, W, H);
        for (const [dx, dy, r] of drops) { f.fillStyle = r > 2.4 ? 'rgba(120,134,128,.5)' : 'rgba(244,250,247,.4)'; f.beginPath(); f.arc(dx, dy, r, 0, 7); f.fill(); }
        // a finger takes the fog away
        const alpha = tag => tag === 'ink' ? inkT : tag === 'ran' ? 1 - ranT : 1; f.globalCompositeOperation = 'destination-out'; f.shadowColor = '#000'; f.lineCap = 'round';
        for (const p of glyphs) { const a = alpha(p.tag) * seen; if (a <= 0) continue; f.save(); f.globalAlpha = a * .92; f.shadowBlur = 7; f.translate(p.x, p.y); f.rotate(p.a); f.font = `bold ${p.size}px ${face}`; f.fillText(p.ch, 0, 0); f.lineWidth = 3; f.strokeText(p.ch, 0, 0); f.restore(); }
        f.shadowBlur = 0; if (!done) { f.globalAlpha = seen * .7; f.lineWidth = 6; f.beginPath(); f.moveTo(blank.x + 8, blank.y + big * .2); f.quadraticCurveTo(blank.x + blank.w / 2, blank.y + big * .27, blank.x + blank.w - 8, blank.y + big * .18); f.stroke(); }
        for (const r of runs) { const a = r.tag === 'ran' ? seen : alpha(r.tag) * seen, l = r.len * clamp((t - 3) / 14, 0, 1) + (r.tag === 'ran' ? ranT * 260 : 0); if (a <= 0 || l < 1) continue; f.globalAlpha = a * .75; f.lineWidth = r.w; f.beginPath(); f.moveTo(r.x, r.y); f.lineTo(r.x, r.y + l); f.stroke(); }
        g.globalAlpha = 1; g.drawImage(back, 0, 0); g.globalAlpha = fog; g.drawImage(F, miss > 0 ? Math.sin(miss * 60) * 5 : 0, 0); g.globalAlpha = 1;
      }
      (function loop(now) { if (!up) return; requestAnimationFrame(loop); const dt = clamp(((now || last) - last) / 1000, 0, .05); last = now || last; t += dt; miss = Math.max(0, miss - dt); if (done) { inkT = Math.min(1, inkT + dt / .9); if (inkT >= 1) ranT = Math.min(1, ranT + dt / 4); } draw(); })();

      const close = () => { up = false; o.remove(); res(done); };
      const write = () => {
        if (done) return; const v = inp.value.trim().toLowerCase().replace(/[^a-z]/g, ''); if (!v) { inp.focus(); return; }
        if (v !== q.word) { miss = .4; inp.value = ''; AU.sfx('static', .3); return; } // it runs, and it is blank again
        done = true; inp.blur(); inp.value = ''; o.classList.add('solved'); AU.sfx('bell', .5); TW.save.set('glass' + n, 1); setTimeout(() => { if (up) close(); }, q.ran ? 7000 : 3600);
      };
      inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') write(); else if (e.key === 'Escape') close(); };
      o.querySelector('.gl-go').onclick = write; o.querySelector('.ovl-x').onclick = close; o.querySelector('.gl-bib').onclick = () => bible();
      for (const k of ['pointerdown', 'click']) o.addEventListener(k, e => e.stopPropagation());
      document.body.appendChild(o); setTimeout(() => o.classList.add('on'), 20); AU.sfx('staticlong', .4);
    });
  }

  // the bathroom, on the nights when there is hot water
  async function visit(n, bible) {
    const V = TW.VN, q = GLASS[n]; if (!q) return;
    if (!solved(n) && await V.choose([n === 2 ? '(run the shower hot)' : '(run the water hot)', '(turn off the light)'])) return;
    if (!solved(n)) await V.say(n === 1 ? 'I ran it as hot as it would go and stood there with my clothes on. The mirror went white from the edges in. Somebody had written on it, before.' : n === 2 ? 'I took a shower. I got out and the mirror was white, and there was writing on it. A finger leaves something behind on glass. You can\'t see it until it fogs.' : 'The mirror fogged. I didn\'t have to wait. I knew there would be writing.');
    V.hideText(); const was = solved(n), ok = await open(n, bible);
    await V.say(ok ? (was ? 'The word was still there.' : q.end) : 'One word is gone out of the middle of it, and the line underneath isn\'t a word at all, unless the letters are numbers and the numbers are letters. I left it. It isn\'t my handwriting. It isn\'t anyone\'s, on glass.');
  }
  return { has, solved, open, visit };
})();
