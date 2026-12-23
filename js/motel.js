/* motel.js — THE RAINBOW MOTOR INN, NIAGARA FALLS, N.Y.
   Andy is writing his post from a motel room. The window is only white. The door is locked and chained
   from the inside, and he did not chain it. Every night the room is a little worse,
   and every night the game is a little better. Nobody checks out. Is this purgatory? Don't ask the desk. */
(function () {
  const TW = window.TW, { $, el, sleep, AU, clamp } = TW;

  /* ---------------- the room, drawn at 320x180 ---------------- */
  const ROOMS = [
    { name: 'Room 12', beds: 2, bed: 'king', bath: 'tub', desc: 'Two king beds. A bathroom with a hot tub, God help me. Wood paneling. Harvest gold carpet. A painting of the falls over the beds. It is painted from out in the middle of the river, where there is nowhere to stand.' },
    { name: 'Room 12', beds: 2, bed: 'queen', bath: 'shower', desc: 'Two queen beds. I am almost sure there were two kings. The tub is a shower now, with a curtain that has a brown line along the bottom.' },
    { name: 'Room 12', beds: 1, bed: 'double', bath: 'toilet', desc: 'One bed. The bathroom is a toilet and a sink in a closet. I looked behind the door for the other bed. That is a strange place to look for a bed.' },
    { name: 'Room 12', beds: 1, bed: 'single', bath: 'toilet', roaches: 5, desc: 'A single bed. The first roach came out from under the fridge while I was looking at it. It did not run. It waited until I looked away.' },
    { name: 'Room 12', beds: 1, bed: 'cot', bath: 'none', roaches: 16, desc: 'A cot. There is no bathroom door anymore, only paneling where it was. The ceiling has a stain shaped like a wing.' },
    { name: 'Room 1 2', beds: 1, bed: 'floor', bath: 'none', roaches: 40, desc: 'A mattress on the floor. I can touch both walls if I lie across it. The roaches are on the ceiling now, all facing the window.' },
    { name: 'Room 12', beds: 2, bed: 'twin', bath: 'tub', child: true, desc: 'Two little beds. A harvest gold bedspread. A grey game console hooked up to the television. I know this room. I have always known this room.' },
  ];
  const N = 320, M = 180;
  function geo(lvl) {
    const s = Math.min(lvl, 5), R = ROOMS[lvl] || ROOMS[0];
    const bw = R.child ? 190 : 210 - s * 22, bh = 86 - s * 5, bx = (N - bw) / 2, by = 30 + s * 4;
    return { s, R, bw, bh, bx, by, fy: by + bh,
      win: { x: bx + bw * .08, y: by + bh * .16, w: bw * .3, h: bh * .46 },
      tv: { x: bx + bw * .64, y: by + bh * .44, w: 30, h: 22 },
      fridge: { x: bx + bw * .64 + 34, y: by + bh * .6, w: 18, h: by + bh - (by + bh * .6) },
      door: { x: N - 46 + s * 4, y: by + 6, w: 34 - s * 2, h: bh + 34 },
      bath: { x: 10 + s * 2, y: by + 10, w: 30, h: bh + 20 },
      stand: { x: N / 2 + 46, y: by + bh + 8, w: 22, h: 26 },
      bed: { x: N / 2 - 70, y: by + bh + 6, w: 120, h: 50 },
      phone: { x: N / 2 + 44, y: by + bh - 4, w: 10, h: 11 },
    };
  }
  const roachSeed = Array.from({ length: 60 }, (_, i) => ({ x: (i * 97) % N, y: 20 + (i * 53) % 160, a: i * 1.3, sp: .2 + (i % 5) * .15, ceil: i % 3 === 0 }));

  // the pink rabbit: the one thing of hers. It sits on the far bed on night 1 and night 7, and nowhere after the end.
  function rabbit(g, x, y) {
    g.fillStyle = '#e8a8c0'; g.fillRect(x + 2, y - 9, 2, 6); g.fillRect(x + 6, y - 9, 2, 6); // ears
    g.fillRect(x + 1, y - 4, 8, 6); g.fillRect(x, y + 1, 10, 6); // head, body
    g.fillStyle = '#f8d8e4'; g.fillRect(x + 3, y + 2, 4, 4); g.fillStyle = '#2a1a1a'; g.fillRect(x + 3, y - 2, 1, 1); g.fillRect(x + 6, y - 2, 1, 1);
  }
  function draw(g, Nn, Mn, t, o) {
    const lvl = o.lvl || 0, G = geo(lvl), R = G.R, { bx, by, bw, bh, fy } = G, dark = o.dark ? .55 : 0;
    // ceiling, side walls, floor
    g.fillStyle = R.child ? '#3a3020' : ['#3a2c1c', '#362a1c', '#30261a', '#2c2418', '#262016', '#201a12'][G.s]; g.fillRect(0, 0, N, M);
    g.fillStyle = '#4a3a26'; g.beginPath(); g.moveTo(0, 0); g.lineTo(bx, by); g.lineTo(bx, fy); g.lineTo(0, M); g.fill();
    g.beginPath(); g.moveTo(N, 0); g.lineTo(bx + bw, by); g.lineTo(bx + bw, fy); g.lineTo(N, M); g.fill();
    g.fillStyle = R.child ? '#9a7a2a' : ['#a8862e', '#9c7a2a', '#8a6c28', '#786026', '#5e4c22', '#4a3c1c'][G.s]; // harvest gold, going brown
    g.beginPath(); g.moveTo(0, M); g.lineTo(bx, fy); g.lineTo(bx + bw, fy); g.lineTo(N, M); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 14; i++) g.fillRect(0, fy + i * 7 + 2, N, 1);
    g.fillStyle = '#dcd4bc'; g.beginPath(); g.moveTo(0, 0); g.lineTo(bx, by); g.lineTo(bx + bw, by); g.lineTo(N, 0); g.fill(); // ceiling tiles
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 1; i < 6; i++) g.fillRect(0, by * i / 6, N, 1);
    // back wall: wood paneling
    g.fillStyle = '#6a4a2a'; g.fillRect(bx, by, bw, bh);
    for (let i = 0; i < bw; i += 7) { g.fillStyle = (i / 7) % 2 ? '#5e4226' : '#72502c'; g.fillRect(bx + i, by, 6, bh); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(bx + i + 6, by, 1, bh); }
    // stains: a wing on the ceiling
    if (G.s >= 2) { g.fillStyle = `rgba(90,70,30,${.15 * (G.s - 1)})`; g.beginPath(); g.ellipse(N / 2 + 20, by * .6, 30 + G.s * 6, 8 + G.s * 2, -.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(N / 2 - 10, by * .7, 18 + G.s * 4, 5 + G.s, .3, 0, 7); g.fill(); }
    if (G.s >= 3) { g.fillStyle = 'rgba(30,20,10,.4)'; for (let i = 0; i < G.s * 4; i++) g.fillRect(bx + (i * 37) % bw, by + bh - 6 - (i * 13) % 30, 3, 8 + i % 6); }
    // painting of the falls
    const pw = 46, px = bx + bw * .4, py = by + 10;
    g.fillStyle = '#8a6a30'; g.fillRect(px - 2, py - 2, pw + 4, 24); g.fillStyle = '#7e93a0'; g.fillRect(px, py, pw, 20);
    g.fillStyle = '#eef'; for (let i = 0; i < 9; i++) g.fillRect(px + 8 + i * 3, py + 6 + ((t * 20 + i * 5) % 12), 2, 3);
    if (lvl === 6) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(px + 30, py + 4, 2, 10); }
    // the window: nothing but white. it is too bright to look at.
    const W_ = G.win, fl = .9 + Math.sin(t * 1.7) * .05;
    const bloom = g.createRadialGradient(W_.x + W_.w / 2, W_.y + W_.h / 2, 4, W_.x + W_.w / 2, W_.y + W_.h / 2, 60 + G.s * 18);
    bloom.addColorStop(0, `rgba(255,255,250,${fl})`); bloom.addColorStop(1, 'rgba(255,250,235,0)');
    g.fillStyle = '#fffef8'; g.fillRect(W_.x, W_.y, W_.w, W_.h);
    g.fillStyle = '#c06a1c'; g.fillRect(W_.x - 7, W_.y - 4, 7, W_.h + 10); g.fillRect(W_.x + W_.w, W_.y - 4, 7, W_.h + 10);
    // door: locked, deadbolt, and the chain on, from the inside
    const D = G.door;
    g.fillStyle = '#5a3a1e'; g.beginPath(); g.moveTo(D.x, D.y + 6); g.lineTo(D.x + D.w, D.y); g.lineTo(D.x + D.w, D.y + D.h + 10); g.lineTo(D.x, D.y + D.h); g.fill();
    g.fillStyle = '#c8b060'; g.fillRect(D.x + 5, D.y + D.h * .5, 3, 3); g.fillRect(D.x + 5, D.y + D.h * .4, 3, 2);
    g.strokeStyle = '#d8d0b0'; g.lineWidth = 1; g.beginPath(); g.moveTo(D.x + 4, D.y + D.h * .32); for (let i = 0; i < 6; i++) g.lineTo(D.x + 6 + i * 3, D.y + D.h * .33 + (i % 2) * 2); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(D.x + 2, D.y + D.h, D.w - 4, 1); // light under the door
    g.fillStyle = '#ddd'; g.font = '5px monospace'; g.fillText('12', D.x + D.w / 2 - 3, D.y + 16);
    // the bathroom doorway on the left wall
    const B = G.bath;
    if (R.bath !== 'none') {
      g.fillStyle = '#1a1612'; g.beginPath(); g.moveTo(B.x, B.y); g.lineTo(B.x + B.w, B.y + 8); g.lineTo(B.x + B.w, B.y + B.h - 6); g.lineTo(B.x, B.y + B.h); g.fill();
      g.fillStyle = '#7a9a8a';
      if (R.bath === 'tub') { g.fillRect(B.x + 4, B.y + B.h - 22, 22, 10); g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 4; i++) g.fillRect(B.x + 8 + i * 4, B.y + B.h - 30 - ((t * 8 + i * 5) % 14), 2, 4); }
      else if (R.bath === 'shower') { g.fillStyle = '#c8c0a0'; g.fillRect(B.x + 6, B.y + 14, 16, B.h - 30); g.fillStyle = '#6a5a30'; g.fillRect(B.x + 6, B.y + B.h - 18, 16, 2); }
      else { g.fillStyle = '#d8d8d0'; g.fillRect(B.x + 10, B.y + B.h - 22, 10, 12); }
    } else { g.fillStyle = '#4a3a26'; g.fillRect(B.x, B.y + 4, B.w, B.h - 4); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(B.x + 1, B.y + 6, B.w - 2, B.h - 8); }
    // dresser, television, and (after the first night) the console
    const T = G.tv;
    g.fillStyle = '#4a2e16'; g.fillRect(T.x - 6, T.y + T.h, T.w + 30, fy - T.y - T.h);
    g.fillStyle = '#3a3a34'; g.fillRect(T.x, T.y, T.w, T.h);
    const tvg = o.tvOn !== false ? .5 + Math.random() * .3 : .05;
    g.fillStyle = `rgba(150,190,200,${tvg})`; g.fillRect(T.x + 3, T.y + 3, T.w - 10, T.h - 6);
    if (o.apple) { g.fillStyle = '#d6ccb0'; g.fillRect(T.x - 4, T.y + T.h - 7, 24, 7); g.fillStyle = '#b8ae90'; g.fillRect(T.x - 2, T.y + T.h - 3, 20, 2); g.fillStyle = '#c8bea0'; g.fillRect(T.x + 20, T.y + T.h - 8, 12, 8); g.fillStyle = '#222'; g.fillRect(T.x + 22, T.y + T.h - 5, 8, 1); }
    // mini fridge
    const F = G.fridge; g.fillStyle = '#d8d0c0'; g.fillRect(F.x, F.y, F.w, F.h); g.fillStyle = '#888'; g.fillRect(F.x + F.w - 4, F.y + 4, 2, 6);
    // the bed(s)
    const nb = R.beds, bdw = { king: 96, queen: 84, double: 92, single: 64, cot: 56, floor: 70, twin: 54 }[R.bed], bdh = R.bed === 'floor' ? 26 : 40;
    for (let i = 0; i < nb; i++) {
      const x0 = nb === 2 ? N / 2 - bdw - 12 + i * (bdw + 24) : N / 2 - bdw / 2 - 20, y0 = fy + 8 - (R.bed === 'floor' ? -10 : 0);
      if (R.bed !== 'floor' && R.bed !== 'cot') { g.fillStyle = '#3a2412'; g.fillRect(x0, y0 - 14, bdw, 16); }
      g.fillStyle = R.bed === 'cot' ? '#5a6050' : R.bed === 'floor' ? '#8a8270' : (R.child ? '#c8a030' : ['#b4602a', '#a4582a', '#94502a', '#7a4a2a'][Math.min(3, G.s)]);
      g.fillRect(x0, y0, bdw, bdh); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < bdw; k += 8) g.fillRect(x0 + k, y0, 3, bdh);
      g.fillStyle = '#e8e0cc'; g.fillRect(x0 + 6, y0 + 3, bdw * .34, 7); if (bdw > 70) g.fillRect(x0 + bdw * .56, y0 + 3, bdw * .34, 7);
      if (i === 1 && (o.lvl === 0 || R.child) && !TW.save.get('done')) rabbit(g, R.child ? x0 + 8 : x0 + bdw * .66, y0 + 2); // hers. on the first night and the last.
      if (R.child && i === 1) { g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x0 + bdw / 2, y0 + 20, 14, 6, 0, 0, 7); g.fill(); } // someone lay here
    }
    // nightstand, pills
    const S_ = G.stand; g.fillStyle = '#4a2e16'; g.fillRect(S_.x, S_.y, S_.w, S_.h); g.fillStyle = '#2a1a0c'; g.fillRect(S_.x + 2, S_.y + 8, S_.w - 4, 1);
    g.fillStyle = '#e07a1a'; g.fillRect(S_.x + 6, S_.y - 7, 5, 7); g.fillStyle = '#fff'; g.fillRect(S_.x + 6, S_.y - 8, 5, 2);
    g.fillStyle = '#e8d8a0'; g.fillRect(S_.x + 13, S_.y - 3, 6, 3); // the laptop is on the bed; this is the Gideon Bible's drawer
    g.fillStyle = '#8a8c88'; g.fillRect(S_.x, S_.y - 8, 4, 8); g.fillStyle = '#9ac87a'; g.fillRect(S_.x + 1, S_.y - 7, 2, 2); // the cell phone
    // the light: from the window only. everything else is dimmer every night.
    g.globalCompositeOperation = 'lighter'; g.fillStyle = bloom; g.fillRect(0, 0, N, M); g.globalCompositeOperation = 'source-over';
    const dim = .08 + G.s * .07 + dark;
    const vg = g.createRadialGradient(N / 2, M / 2, 40, N / 2, M / 2, 220); vg.addColorStop(0, `rgba(0,0,0,${dim * .4})`); vg.addColorStop(1, `rgba(0,0,0,${Math.min(.9, dim + .35)})`);
    g.fillStyle = vg; g.fillRect(0, 0, N, M);
    // roaches. they move when you are not looking (when the text is going).
    const nr = R.roaches || 0;
    for (let i = 0; i < nr; i++) {
      const r = roachSeed[i], tt = t * r.sp, x = (r.x + Math.cos(r.a + tt) * 30 + tt * 4) % N, y = r.ceil && G.s >= 5 ? (r.y * .15) : fy + ((r.y + Math.sin(r.a + tt) * 10) % (M - fy));
      g.fillStyle = '#1a0e06'; g.save(); g.translate(x, y); g.rotate(r.a + tt); g.fillRect(-2, -1, 4, 2); g.fillRect(-3, 0, 1, 1); g.restore();
    }
    // the hum of the ice machine, made visible: a faint roll bar like old video
    g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(0, (t * 22) % M, N, 8);
  }
  function pct(r) { return { x: r.x / N * 100, y: r.y / M * 100, w: r.w / N * 100, h: r.h / M * 100 }; }

  /* ---------------- overlays: the desktop, the drawer, the fridge ---------------- */
  function overlay(cls, html) {
    return new Promise(res => {
      const o = el('div', 'ovl ' + cls, `<div class="ovl-win">${html}<button class="ovl-x">close</button></div>`);
      document.body.appendChild(o);
      const close = () => { o.remove(); res(o._result); };
      o.querySelector('.ovl-x').onclick = close; o._close = close;
      o.addEventListener('pointerdown', e => e.stopPropagation());
      o.addEventListener('click', e => e.stopPropagation()); // a click in here is not a click on the story
      setTimeout(() => o.classList.add('on'), 20);
      if (o._init) o._init();
      overlay.last = o;
    });
  }

  // the Gideon Bible: the whole King James, all 66 books. Loaded only when you open the drawer.
  function loadKJV() {
    if (TW.KJV) return Promise.resolve(TW.KJV);
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'assets/bible/kjv.js'; s.onload = () => res(TW.KJV); s.onerror = rej; document.head.appendChild(s); });
  }
  function words(t) { return t.split(/\s+/).map(w => w.replace(/[^A-Za-z']/g, '')).filter(Boolean); }

  /* Puzzles nudge, they never stump. This is a creepypasta, not a puzzle game: every answer means something in the
     story, and the longer a puzzle stays open (wrong tries count extra), the more of it is pencilled in, until the
     answer itself is there. Time is kept per puzzle across nights, so closing and reopening doesn't reset it. */
  // A generated photograph (assets/photos/gen, listed in manifest.js), or nothing when it hasn't been made.
  const hasGen = id => (TW.GEN || []).includes(id);
  function snap(id, o, place) { if (!hasGen(id)) return false; TW.VN.add(id, TW.ART.real(id, document.createElement('canvas'), o), place); return true; }

  const NUDGE = {
    zip: [[0, 'Password hint: <i>her day</i>'],
      [75, 'The day she went. Day first, two digits each, the way Dad wrote dates. Army habit.'],
      [170, 'June 3, 1987. Day, then month, then year.'],
      [280, 'Somebody scratched it into the plastic under the trackpad, in a kid\'s careful numbers: <b>03 06 87</b>']],
    garage: [[0, 'Password hint: <i>what he sold everything he had for</i>'],
      [75, 'The milk carton said <i>for the garage</i>. One word of the verse is rubbed away. The Gideon Bible in the drawer has all of it.'],
      [170, 'Matthew 13:46. Count to the seventh word.'],
      [280, 'In the margin of the drawer Bible, one word is circled so hard the pen went through: <b>pearl</b>']],
    fly: [[50, 'Under it, in pencil: <i>one number too many. book chapter:verse:WORD. count to the word.</i>'],
      [150, 'Type each one into the look-up box above, exactly as written. Read the highlighted word.'],
      [300, 'Somebody already did it, lightly, under each number: <b>ASK &middot; HIS &middot; MOTHER &middot; WHERE &middot; THEY WENT</b>']],
  };
  function nudge(key, host, extra) {
    const steps = NUDGE[key]; if (!steps || !host) return { miss() {} };
    const box = el('div', 'nudge'); host.appendChild(box);
    const T = () => (TW.save.get('nudge') || {})[key] || 0;
    const add = sec => { const d = Object.assign({}, TW.save.get('nudge')); d[key] = (d[key] || 0) + sec; TW.save.set('nudge', d); };
    let shown = -1;
    const draw = () => {
      const t = T(); let n = -1; steps.forEach((st, i) => { if (t >= st[0]) n = i; });
      if (n === shown) return; shown = n;
      box.innerHTML = steps.slice(0, n + 1).map(st => `<p>${st[1]}</p>`).join('') + (extra && n === steps.length - 1 ? extra() : '');
      if (n > 0) AU.sfx('click');
    };
    const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); if (!document.hidden) { add(1); draw(); } }, 1000);
    draw();
    return { miss() { add(40); draw(); } };
  }
  function lookup(ref) { // "Song of Solomon 5:2:21" -> word
    const m = String(ref).trim().match(/^(.+?)\s+(\d+):(\d+)(?::(\d+))?$/); if (!m || !TW.KJV) return null;
    const name = m[1].toLowerCase().replace(/\./g, ''), bk = TW.KJV.find(b => b[0].toLowerCase() === name || b[0].toLowerCase().startsWith(name));
    if (!bk) return null; const ch = bk[1][+m[2] - 1]; if (!ch) return null; const v = ch[+m[3] - 1]; if (!v) return null;
    return { book: bk[0], c: +m[2], v: +m[3], text: v, word: m[4] ? (words(v)[+m[4] - 1] || '') : null, wi: m[4] ? +m[4] : 0 };
  }
  async function bible(counted) {
    const p = overlay('bible', `<div class="bib-head">THE HOLY BIBLE<br><small>Placed by The Gideons</small></div>
      <div class="bib-nav"><select class="bib-b"></select><select class="bib-c"></select><input class="bib-ref" placeholder="look up: Book 1:2:3"><button class="bib-go">find</button></div>
      <div class="bib-text"><div class="bib-cols">opening the drawer&hellip;</div></div>
      <div class="bib-fly">Inside the front cover, in ballpoint, not Andy's handwriting:<br><i>Matthew 7:7:1 &middot; Matthew 2:13:26 &middot; Matthew 2:13:27 &middot; Judges 19:26:21 &middot; Matthew 2:13:3 &middot; Daniel 6:18:4</i></div>`);
    const o = overlay.last; AU.sfx('click');
    await loadKJV().catch(() => null);
    const tx = o.querySelector('.bib-text'), cols = tx.firstElementChild, sb = o.querySelector('.bib-b'), sc = o.querySelector('.bib-c');
    if (!TW.KJV) { cols.textContent = 'The pages are stuck together.'; return p; }
    TW.KJV.forEach((b, i) => sb.appendChild(new Option(b[0], i)));
    const fillC = () => { sc.innerHTML = ''; TW.KJV[sb.value][1].forEach((_, i) => sc.appendChild(new Option('Chapter ' + (i + 1), i))); };
    const show = (bi, ci, hv, hw) => {
      const b = TW.KJV[bi]; sb.value = bi; fillC(); sc.value = ci;
      cols.innerHTML = `<h3>${b[0].toUpperCase()} ${ci + 1}</h3>` + b[1][ci].map((v, i) => {
        let h = v; if (hv === i + 1 && hw) { let n = 0; h = v.split(/(\s+)/).map(w => (/\S/.test(w) && ++n === hw) ? `<mark>${w}</mark>` : w).join(''); }
        return `<p${hv === i + 1 ? ' class="hv"' : ''}><sup>${i + 1}</sup> ${h}</p>`; }).join('');
      const hvEl = tx.querySelector('.hv'); if (hvEl) hvEl.scrollIntoView({ block: 'center' }); else tx.scrollTop = 0;
    };
    sb.onchange = () => show(+sb.value, 0); sc.onchange = () => show(+sb.value, +sc.value);
    o.querySelector('.bib-go').onclick = () => {
      const r = lookup(o.querySelector('.bib-ref').value); if (!r) { AU.sfx('static'); return; }
      const bi = TW.KJV.findIndex(b => b[0] === r.book); show(bi, r.c - 1, r.v, r.wi);
      if (r.wi && !r.word) { cols.insertAdjacentHTML('afterbegin', '<p class="bib-none">[there is no word there. the verse ends.]</p>'); TW.save.set('noword', 1); }
    };
    o.querySelector('.bib-ref').onkeydown = e => { if (e.key === 'Enter') o.querySelector('.bib-go').click(); e.stopPropagation(); };
    nudge('fly', o.querySelector('.bib-fly'));
    show(...(counted === true ? [3, 0] : [18, 90])); // it falls open to Psalm 91. "He shall give his angels charge over thee." on night 6, to Numbers: everybody is counted
    return p;
  }

  // the mini fridge: a carton of milk. you take it out and turn it round. one side is a missing child, one is a verse.
  const CARTONS = [
    { night: 1, ref: 'Song of Solomon 5:2', verse: 'I sleep, but my heart waketh: it is the voice of my beloved that knocketh.' },
    { night: 4, ref: 'Matthew 13:46', verse: 'Who, when he had found one ______ of great price, went and sold all that he had, and bought it.', note: 'for the garage' },
    { night: 6, ref: 'Genesis 4:9', verse: 'Where is Abel thy brother? And he said, I know not.' },
  ];
  async function fridge(n) {
    const c = Object.assign({ exp: 'SELL BY JUN 03' }, CARTONS.filter(q => q.night <= n).pop());
    if (TW.Room.here('motel')) return TW.Room.milk(c, n);
    AU.sfx('click');
    return overlay('fridge', `<div class="fr-in"><div class="carton"><div class="ct-front">FARM<br>FRESH<br><b>MILK</b><small>${c.exp}</small></div>
      <div class="ct-side"><b>MISSING</b><div class="ct-sil" style="opacity:${clamp(1 - (n - 3) / 4, .07, 1)}"></div>TABITHA S. HANSON<br>AGE 7 &middot; 4'0"<br>LAST SEEN<br>JUNE 3 1987<br>NIAGARA FALLS, N.Y.<br><small>HAVE YOU SEEN ME?</small></div>
      <div class="ct-back"><div>${c.verse}<br><br>${c.ref}${c.note ? '<br><br><i>' + c.note + '</i>' : ''}</div></div></div></div>`);
  }

  // the phone: a grey candy-bar cell phone, the kind with the snake game. No service since Batavia.
  const PHONE = {
    1: [['NO SERVICE', '', 'Menu      Names'], 'No service since Batavia. This is a city. There ought to be service. I called home on the motel phone. Mae was asleep. Junie was asleep. I asked my wife to go and look anyway.'],
    2: [['1 MISSED CALL', 'HOME', '3:00A'], 'One missed call from home at three in the morning. I called back on the motel phone. My wife said nobody called. She said I sounded far away. She asked who I had with me. I said it was the television. The television was off.'],
    3: [['1 MESSAGE', 'FROM: 2P', 'ITS YOUR TURN'], 'A text message. Nobody I know sends text messages. You have to press the 9 four times to get a Z.'],
    4: [['VOICEMAIL: 1', '', '(0:41)'], 'Forty-one seconds of a television in another room. A title screen. Two kids laughing at the same time.'],
    5: [['SNAKE', 'HI SCORE', '0603'], 'The high score on the snake game is 0603. I have never played the snake game.'],
    6: [['NAMES', 'HOME  MIKE H.', 'TABBY'], 'There is a name in my phone I did not put there. It has no number. When I press call, something rings in this room.'],
    7: [['NO SERVICE', 'SAT JUN 3', '12:00A'], 'The phone says Saturday, June 3rd. A phone gets the date from the tower. It hasn\'t found a tower since Batavia.'],
  };
  async function phone(n) {
    const [lcd, line] = PHONE[n] || PHONE[1];
    AU.sfx('key');
    overlay('phone', `<div class="ph"><div class="ph-ear"></div><div class="ph-lcd"><div class="ph-bars">${n === 7 ? '&#9608;&#9608;&#9608;&#9608;' : n === 2 ? '&#9608;' : ''}</div>${lcd.map(l => `<div>${l || '&nbsp;'}</div>`).join('')}</div><div class="ph-keys">${'1 2 3 4 5 6 7 8 9 * 0 #'.split(' ').map(k => `<span>${k}</span>`).join('')}</div></div>`);
    await TW.VN.say(line);
  }
  // the laptop. desktop work.
  // June 3, 1987, however a tired person types it. Day-first is the clue; the other orders are forgiven.
  const ZIPOK = ['030687', '03061987', '060387', '06031987', '3687', '361987', '6387', '631987', 'june31987', '3june1987', 'jun31987', '3jun1987'];
  const DESK = {
    notes: `NOTES.TXT\n\nthings that are true:\n- the door is chained from the inside. I did not chain it.\n- the window is white. not fog. white. it is warm when you put your hand on it.\n- the phone rings the front desk. the front desk is this room. I can hear it ring in here.\n- I checked in on June 2. it is still June 2.\n- 30 pills in the bottle. I take one a night. it still says 30.\n- the email says Saturday, June 3. June 3 is a Thursday this year. I came anyway.\n- I came five days early. I don't know what I thought I would do with five days.\n\nthings I am not sure are true:\n- she was real\n- I was thirteen\n- I was the older one\n- there are two of every room and I am in the wrong one`,
    mail: `From: LTS <gm@laddertop.invalid>\nTo: andyhanson74\nSubject: RE: RE: the 1.0\nDate: May 9, 1999\n\nYes. The 1.0. Gone gold June 3rd, 1986, on a 3 1/2. Not the cart, not the cabinet.\nThe master. The one every other disk was copied from.\n\nWe will hand it to you ourselves.\nRainbow Motor Inn, Niagara Falls, N.Y. Room 12. Saturday, June 3rd. Midnight.\n\nCome alone. Come on time.\nYou were always early.\n\n- P. & W.`,
    readme: `READ ME FIRST.TXT\n\nThis disk is the property of LADDERTOP SOFTWARE, Tonawanda N.Y.\nDO NOT COPY. DO NOT FINISH.\nIf found please return to Mrs. D. Kowal.\nShe will say she does not know us. That is all right.\n\n- P. & W.`,
  };
  // the bookmarks on the laptop. Free home pages, 1994-1999: tiled stars, hit counters, a ring of sites that link
  // to each other. Most of the ring is gone. Some of it was never there.
  const RING = n => `<p class="w-ring">This site is a member of the <b>Lost Siblings Ring</b><br>[<a data-go="ring">&lt;&lt; prev</a>] [<a data-go="ring">list sites</a>] [<a data-go="${n >= 5 ? 'tabby' : 'ring'}">next &gt;&gt;</a>]</p>`;
  const WEB = {
    bookmarks: n => ({ url: 'file:///C|/NETVOY/BOOKMARK.HTM', cls: 'w-plain', html: `<h3>Bookmarks for andyhanson74</h3><ul class="w-bm">
      <li><a data-go="shrine">~*~ The RAPTURE RAIDERS Shrine ~*~</a></li>
      <li><a data-go="ring">Lost Siblings Ring - site list</a></li>
      <li><a data-go="laddertop">Laddertop Software Online</a></li>
      <li><span class="w-dead">RR Truther Board (archived)</span> <small>(already open in another window)</small></li>
      ${n >= 5 ? '<li><a data-go="tabby">tabbys page!!!</a> <small class="w-me">I did not bookmark this.</small></li>' : ''}</ul>` }),
    shrine: n => ({ url: 'http://www.starhaven.com/Area51/Nebula/7734/', cls: 'w-stars', html: `
      <marquee scrollamount="4">WELCOME TO MY RAPTURE RAIDERS SHRINE!!! &nbsp;&nbsp; ~ GOD IS WATCHING ~ &nbsp;&nbsp; sign my guestbook!!!</marquee>
      <h1 class="w-rainbow">~*~ RAPTURE RAIDERS ~*~</h1><div class="w-uc">UNDER CONSTRUCTION</div>
      <p>Hi! Im Kyle and Im 13 and this is my page about the BEST GAME EVER that nobody has heard of. I got it at a swap meet in 1994. Its for the old grey console, my dad had one in the garage.</p>
      <p class="w-blink">!!! if your cartridge has a SEAL on it then its a FAKE !!!</p>
      <h3>CHEATS (not tested)</h3><ul><li>Title screen: hold UP and press 2P START. something happens. im not going to say what.</li><li>If the ship starts flashing LET GO. my sister made that rule.</li><li>Stage 2 password: CHURCH (doesnt work for me)</li></ul>
      <h3>HIGH SCORES</h3><p>1. JEN ... 9,999,990<br>2. KYL ... 412,300</p>
      <p>my sister plays 2P. shes better than me. dont tell her i said that.</p>
      <p class="w-small">Last updated: March 3, 1996. I will update more soon!!!</p>
      <p class="w-update">UPDATE May 1996: does anyone remember my sister. her name is Jenny. she got the high score. please sign my guestbook if you remember her. my mom says i made her up for the page.</p>
      <p><a data-go="gb">Sign my Guestbook!</a> &nbsp; <a data-go="gb">View my Guestbook</a></p>
      <p class="w-counter">You are visitor # <b>000412</b></p>${RING(n)}<p class="w-small">Best viewed with NetVoyager 3.0 at 800x600</p>` }),
    gb: n => ({ url: 'http://guestbook.starhaven.com/view?u=7734', cls: 'w-stars', html: `<h2>Kyles Guestbook</h2><div class="w-gb">
      <p><b>RaiderFan</b> - 11/2/95<br>cool page!!! i never heard of this game</p>
      <p><b>jen</b> - 12/9/95<br>kyle its my turn</p>
      <p><b>kyle</b> - 4/11/96<br>who wrote that</p>
      <p><b>lostboy_ohio</b> - 5/9/96<br>i remember my brother. i dont remember your sister. im sorry. i wish i did</p>
      ${n >= 3 ? '<p><b>andyhanson74</b> - 6/2/99<br>I remember her.</p><p class="w-me">I have never been to this guestbook. That is my handle. That is ' + (n < 7 ? 'tonight' : 'last night') + '\'s date.</p>' : ''}</div><p><a data-go="shrine">back to the shrine</a></p>` }),
    ring: n => ({ url: 'http://ring.starhaven.com/lostsibs/list.html', cls: 'w-plain', html: `<h2>The Lost Siblings Ring</h2><p><i>For anyone who had a brother or sister that nobody else remembers.</i><br>Ringmaster: <span class="w-dead">(none)</span> &nbsp; Sites: 7</p><ol class="w-sites">
      <li><span class="w-dead">Remembering Danny</span> <small>404 Not Found</small></li>
      <li><a data-go="shrine">Kyles Rapture Raiders Shrine</a></li>
      <li><span class="w-dead">my sister Corinne (1983)</span> <small>This site has been removed</small></li>
      <li><span class="w-dead">Twins of Plainfield</span> <small>404 Not Found</small></li>
      <li><a data-go="laddertop">Laddertop Software Online</a> <small class="w-me">why is this in here</small></li>
      <li><span class="w-dead">mikes archive</span> <small>This page is no longer available</small></li>
      <li>${n >= 5 ? '<a data-go="tabby">tabbys page!!!</a>' : '<span class="w-dead">(no title)</span> <small>Not yet</small>'}</li></ol><p class="w-small">Join the ring! E-mail the ringmaster.</p>` }),
    laddertop: n => ({ url: 'http://www.starhaven.com/SiliconValley/Lab/1986/', cls: 'w-grey', html: `<center><h1>LADDERTOP SOFTWARE</h1><p><i>Games For The Thinking Family since 1985</i></p><hr>
      <p><b>Welcome to the World Wide Web!</b></p></center>
      <p><b>RAPTURE RAIDERS</b> &mdash; Kestrel 48 disk, console cartridge. 1 or 2 players. <b>SOLD OUT.</b><br>Please do not write to us asking for more copies. Every copy is spoken for.</p>
      <p>Mrs. Kowal says hello. She says she does not know us. That is all right.</p>
      <p>E-mail: <u>gm@laddertop.invalid</u></p><hr><center><p class="w-counter">Visitors: <b>000000</b></p><p class="w-small">This page was made on a Kestrel 48.<br>Last updated: June 3, 1986</p></center>${RING(n)}` }),
    tabby: n => ({ url: 'http://members.seraphfire.net/~tabby/', cls: 'w-pink', html: `<h1 class="w-rainbow">~*~ TABBYS PAGE ~*~</h1>
      <p>HI!!!! my name is TABITHA but evrybody calls me TABBY. i am 7 and a HALF.</p>
      <p>my brother is ANDY he is 13. he is the BEST at games. i am player 2.</p>
      <p>my favrite things:<br>&hearts; pink snowballs<br>&hearts; my rabbit (one of his ears is flat)<br>&hearts; staying up late<br>&hearts; saving andys place</p>
      <p class="w-blink">ANDY IF YOU ARE READING THIS ITS YOUR TURN</p>
      <p><a data-go="tgb">Sign my guestbook!!!</a></p><p class="w-counter">You are visitor # <b>000001</b></p>
      <p class="w-small">Last updated: tomorrow</p>${RING(n)}` }),
    tgb: n => ({ url: 'http://members.seraphfire.net/~tabby/guestbook.html', cls: 'w-pink', html: `<h2>tabbys guestbook</h2><div class="w-gb">
      <p><b>andyhanson74</b> - 6/3/99<br>I'm coming.</p></div><p class="w-me">${n < 7 ? 'It is not June 3rd yet. I didn\'t write that.' : 'It has been June 3rd for less than a minute. I didn\'t write that.'} I am going to write it.</p><p><a data-go="tabby">back</a></p>` }),
  };
  function browser(open, n, page = 'bookmarks') {
    const pg = WEB[page](n);
    open('NetVoyager - [' + pg.url + ']', `<div class="nv"><div class="nv-bar"><button data-go="bookmarks">Bookmarks</button> Location: <input class="nv-url" value="${pg.url}" readonly></div><div class="nv-page ${pg.cls}">${pg.html}</div><div class="nv-status">Document: Done &nbsp; (28.8 Kbps)</div></div>`);
    const w = overlay.last.querySelector('.nv');
    w.querySelectorAll('[data-go]').forEach(a => a.onclick = () => { AU.sfx('click'); browser(open, n, a.dataset.go); });
    if (page === 'tgb') TW.save.set('tabbypage', 1);
  }
  // the laptop has to be restarted sometimes. The power-on screen goes by too fast to read, and some of what it says
  // is only there for a tenth of a second before the right words are printed over it.
  const booted = new Set();
  const ODD = ['She never existed.', 'Nobody remembers.', 'It is your turn.', 'Save her place.', 'Do not finish.', 'WHAT IS TAKEN UP IS NOT REMEMBERED', 'Saturday.'];
  function post(o, n) {
    const scr = el('div', 'bios', ''); o.querySelector('.ovl-win').appendChild(scr);
    const line = t => { const d = document.createElement('div'); d.textContent = t || '\u00a0'; scr.appendChild(d); return d; };
    const flash = async (t, real, ms = 90) => { const d = line(t); d.className = 'bios-odd'; await sleep(ms); d.className = ''; d.textContent = real; };
    return (async () => {
      AU.sfx('click');
      line('Halcyon Modular BIOS v4.51PG, An Energy Star Ally'); line('Copyright (C) 1984-95, Halcyon Software, Inc.'); line('');
      await sleep(260); line('NOTESTAR 486/88  BIOS REV 1.06'); line('');
      await sleep(160); line('Main Processor   : 88MHz CPU');
      const mem = line('Memory Testing   : 0K');
      for (let k = 0; k <= 16384; k += 1024) { mem.textContent = 'Memory Testing   : ' + k + 'K'; await sleep(28); }
      mem.textContent += ' OK'; await sleep(120);
      if (n >= 2) await flash('Memory Testing   : 0K  ' + ODD[(n - 1) % ODD.length], 'Shadow RAM       : Enabled', 80);
      line(''); await sleep(140);
      line('Detecting HDD Primary Master  ... 1600 Megabytes HDD'); await sleep(170);
      await flash('Detecting HDD Primary Slave   ... TABITHA S. HANSON', 'Detecting HDD Primary Slave   ... None', 110);
      await sleep(120); await flash('Detecting Floppy Drive A      ... 720K, 3.5 in.  GOLD MASTER 06/03/86', 'Detecting Floppy Drive A      ... 1.44M, 3.5 in.', n >= 3 ? 150 : 90); await sleep(100);
      await flash('Detecting Floppy Drive B      ... 1.2M, 5.25 in.  KESTREL 48', 'Detecting Floppy Drive B      ... None', n >= 4 ? 160 : 90);
      await sleep(90); line('Keyboard ...................... OK');
      await flash('Player 2 ...................... NOT FOUND', 'Mouse ......................... Detected', 120);
      line(''); line('Plug and Play BIOS Extension v1.0A'); await sleep(150);
      await flash('She never existed.', 'Verifying DMI Pool Data ........ Update Success', 70);
      await sleep(160); await flash('Restoring session of 06/03/1987 ...', 'Starting Halcyon Desktop 4.0 ...', n >= 6 ? 200 : 100);
      const foot = el('div', 'bios-foot', 'Press DEL to enter SETUP'); scr.appendChild(foot);
      await sleep(700); scr.classList.add('off'); await sleep(250); scr.remove();
    })();
  }
  // 1999 on a 28.8 modem: PagerPal (the messenger everybody had) and IRC. 2P is always online.
  const CHAT = {
    1: [['2P', 'hi andy'], ['2P', 'youre early'], ['2P', 'you were always early']],
    2: [['2P', 'are you still awake'], ['andyhanson74', 'who is this'], ['2P', 'you know who']],
    3: [['2P', 'did you take them'], ['2P', 'you dont have to'], ['2P', 'i saved your place']],
    4: [['2P', 'do you still have the rabbit'], ['andyhanson74', 'no'], ['2P', 'yes you do']],
    5: [['2P', 'mae is 2 right'], ['2P', 'thats a good age'], ['2P', 'thats how old i was in the birthday picture. the one with the gap']],
    6: [['2P', 'saturday'], ['2P', 'dont be late'], ['2P', 'you were never late']],
    7: [['2P', 'im outside']],
  };
  const PALS = n => [['2P', 'on'], ...(n >= 2 ? [['deb_tulsa', 'on']] : []), ...(n >= 4 ? [['ladder_kid_77', 'on']] : []), ['mikehauser1777', 'away'], ['lostboy_ohio', 'off']];
  const PALTALK = {
    deb_tulsa: [['deb_tulsa', 'andy are you ok. mike says you drove to the falls'], ['deb_tulsa', 'nobody goes back to the falls'], ['deb_tulsa', 'call your wife']],
    ladder_kid_77: [['ladder_kid_77', 'i got the floor plan of the kowal garage from the county'], ['ladder_kid_77', '12 ft x 12 ft. one window. one door'], ['ladder_kid_77', 'what size is your room']],
    mikehauser1777: [['*** away message', 'DONT ANSWER 2P. -m']],
    lostboy_ohio: [['*** lostboy_ohio is offline', 'last seen: 03/09/1994']],
  };
  function pager(open, n, who = null) {
    const list = PALS(n).map(([u, st]) => `<div class="pp-pal ${st}" data-u="${u}"><i></i>${u}${st === 'away' ? ' <small>(away)</small>' : ''}</div>`).join('');
    const log = (who ? PALTALK[who] : CHAT[n] || []).map(([u, t]) => `<p><b class="${u === 'andyhanson74' ? 'me' : ''}">${u}:</b> ${t}</p>`).join('');
    open('PagerPal #6031987', `<div class="pp"><div class="pp-list"><div class="pp-head">Online</div>${list}</div><div class="pp-chat"><div class="pp-head">${who || '2P'}</div><div class="pp-log">${log}</div><input class="pp-in" placeholder="type a message" readonly></div></div>`);
    AU.sfx('pickup');
    overlay.last.querySelectorAll('.pp-pal').forEach(e => e.onclick = () => { AU.sfx('click'); pager(open, n, e.dataset.u === '2P' ? null : e.dataset.u); });
  }
  const IRCLOG = {
    1: [['k_brennan', 'anyone heard from andy'], ['wurlitzer', 'he said he was driving to niagara falls'], ['xXmidnightriderXx', 'lol honeymoon'], ['*', 'andyhanson74 (andy@dialup.rainbow-motor-inn) has joined #rapture-raiders']],
    2: [['nightclerk', 'andy what room are you in'], ['nightclerk', 'dont tell me. 12'], ['sethian_77', 'the receivers keep rooms. a room is a cup you can sleep in']],
    3: [['wurlitzer', 'andy is the disk 3.5 or 5.25'], ['k_brennan', 'not this again'], ['wurlitzer', 'just answer him']],
    4: [['sethian_77', 'andy do NOT finish it'], ['xXmidnightriderXx', 'let him finish it lol'], ['*', 'mikehauser1777 sets mode: +b xXmidnightriderXx'], ['*', 'xXmidnightriderXx has joined #rapture-raiders']],
    5: [['*', '2P (2P@0.0.0.0) has joined #rapture-raiders'], ['2P', 'hi'], ['k_brennan', 'who is 2P'], ['2P', 'andy knows'], ['*', 'mikehauser1777 sets mode: +b 2P'], ['*', '2P (2P@0.0.0.0) has joined #rapture-raiders']],
    6: [['k_brennan', 'saturday'], ['wurlitzer', 'saturday'], ['nightclerk', 'saturday'], ['sethian_77', 'saturday'], ['mikehauser1777', 'andy get out of the room']],
    7: [['*', 'Cannot join #rapture-raiders (+i): invite only'], ['*', '2P invites you to join #room12']],
  };
  function irc(open, n) {
    const t = i => '[23:' + String(41 + i * 3).padStart(2, '0') + ']';
    const lines = (IRCLOG[n] || []).map(([u, m], i) => u === '*' ? `<p class="irc-sys">${t(i)} *** ${m}</p>` : `<p>${t(i)} &lt;<b class="nick${u.length % 5}">${u}</b>&gt; ${m}</p>`).join('');
    const nicks = ['@mikehauser1777', 'andyhanson74', 'k_brennan', 'nightclerk', 'sethian_77', 'wurlitzer', 'xXmidnightriderXx', ...(n >= 5 ? ['2P'] : [])];
    open('IRC - irc.starhaven.net', `<div class="irc"><div class="irc-topic">#rapture-raiders: DO NOT FINISH THE GAME | FAQ on the board | no ROM requests | andy we know where you are</div><div class="irc-main"><div class="irc-log">${lines}</div><div class="irc-nicks">${nicks.join('<br>')}</div></div><input class="irc-in" value="${n === 7 ? '/join #room12' : ''}" readonly></div>`);
  }
  async function desktop(n) {
    const unlocked = TW.save.get('zip') ? ' unlocked' : '', garage = TW.save.get('garage') ? ' unlocked' : '';
    const files = [
      ['links', 'Links.htm', 'htm'], ['pager', 'PagerPal', 'ppic'], ['irc', 'IRC', 'ircic'], ['notes', 'NOTES.TXT', 'txt'], ['mail', 'RE_ the 1.0.eml', 'txt'], ['post', 'tabby_was_real_DRAFT.txt', 'txt'], ['zip', 'photos.zip', 'zip' + unlocked],
      ...(n >= 4 ? [['garage', 'garage/', 'dir' + garage]] : []), ...(n >= 2 ? [['readme', 'READ ME FIRST.TXT', 'txt']] : []), ['trash', 'Trash', 'trash'],
    ];
    const p = overlay('desk', `<div class="dk-bar"><span class="dk-begin">Begin</span><div class="dk-menu hidden"><div data-m="restart">Restart...</div><div class="off">Shut Down...</div></div> <span class="dk-task">tabby_was_real_DRAFT.txt</span> <span class="dk-clock">&#9742; 28.8 &nbsp; ${n < 7 ? 'Wed Jun 2 11:5' + (8 - (n % 2)) + ' PM' : 'Sat Jun 3 12:00 AM'}</span></div>
      <div class="dk-icons">${files.map(f => `<div class="dk-ic ${f[2]}" data-id="${f[0]}"><i></i><span>${f[1]}</span></div>`).join('')}</div>
      <div class="dk-win hidden"><div class="dk-title"></div><div class="dk-body"></div></div>`);
    const o = overlay.last, win = o.querySelector('.dk-win'), wt = o.querySelector('.dk-title'), wb = o.querySelector('.dk-body');
    const open = (title, html) => { win.classList.remove('hidden'); wt.textContent = title; wb.innerHTML = html; };
    const pw = (id, title, ok, onOk) => {
      open(title, `<p>"${title}" is protected. Enter password:</p><input class="dk-pw" type="password" autocomplete="off"><button class="dk-ok">OK</button><p class="dk-msg"></p>`);
      const inp = wb.querySelector('.dk-pw'); inp.focus();
      const hint = nudge(id, wb);
      const go = () => { const v = inp.value.trim().toLowerCase().replace(/[^a-z0-9]/g, ''); if (ok(v)) { AU.sfx('pickup'); TW.save.set(id, 1); onOk(); } else { AU.sfx('static'); hint.miss(); wb.querySelector('.dk-msg').textContent = v === 'lionman' ? 'Password accepted.' : 'Incorrect password.'; if (v === 'lionman') setTimeout(() => { if (inp.isConnected) wb.innerHTML = '<p class="dk-msg">0 items. 0 bytes.<br>(it works for everybody once)</p><p class="dk-msg">The real archive doesn\'t open for a name. It opens for a day. Her day.</p>'; }, 1200); } };
      wb.querySelector('.dk-ok').onclick = go; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
    };
    if (!booted.has(n)) { booted.add(n); post(o, n); }
    const menu = o.querySelector('.dk-menu');
    o.querySelector('.dk-begin').onclick = () => { AU.sfx('click'); menu.classList.toggle('hidden'); };
    menu.querySelector('[data-m=restart]').onclick = () => { menu.classList.add('hidden'); win.classList.add('hidden'); post(o, n); };
    o.querySelectorAll('.dk-ic').forEach(ic => ic.onclick = () => {
      AU.sfx('click'); const id = ic.dataset.id;
      if (id === 'links') browser(open, n);
      else if (id === 'pager') pager(open, n);
      else if (id === 'irc') irc(open, n);
      else if (id === 'notes' || id === 'readme' || id === 'mail') open({ notes: 'NOTES.TXT', readme: 'READ ME FIRST.TXT', mail: 'RE: RE: the 1.0' }[id], `<pre>${DESK[id]}</pre>`);
      else if (id === 'post') open('tabby_was_real_DRAFT.txt', `<pre>My name is Andrew James Hanson. I am 25 years old.\n(I am 24. I am 25 at midnight Saturday. I keep writing 25.)\nI am an actuary. I price death for a living.\n\n[${TW.save.d.read ? TW.save.d.read.length : 0} of 7 pages written]\n\nI have been writing this for ${n} night${n > 1 ? 's' : ''}.\nI keep writing it from the beginning.</pre>`);
      else if (id === 'trash') open('Trash', `<p>1 item</p><p class="dk-file">tabitha.txt &nbsp; <small>0 bytes &middot; modified June 3, 1987</small></p><p class="dk-msg">The file is empty but it uses 12 years of disk space.</p>`);
      else if (id === 'zip') { if (TW.save.get('zip')) gallery(open); else pw('zip', 'photos.zip', v => ZIPOK.includes(v), () => gallery(open)); }
      else if (id === 'garage') { if (TW.save.get('garage')) garageDir(open); else pw('garage', 'garage', v => v === 'pearl' || v === 'pearls' || v === 'thepearl', () => garageDir(open)); }
    });
    return p;
  }
  // photos.zip: real photographs. LOC public domain, aged in the browser, with a date and sometimes a visitor.
  const PHOTOS = [
    ['../found/photos/motel_room_3.jpg', "'87 6 2", 'Room 12. the first night. two beds.'],
    ['souvenir.jpg', "'87 6 3", 'the gift shop, up the street from the falls. it was here. it is a parking garage now.'],
    ['motel.jpg', "'87 6 2", 'twin cottages. one of them is ours.'],
    ['motel2.jpg', "'87 6 2", 'the office. Dad went in. he was gone a long time for one key.'],
    ['falls1900.jpg', "'87 6 2", 'the falls, the night we got in. on the left, the way I remember. it is the only picture that has them there.'],
    ['arcade_out.jpg', "'92 10 30", 'Galaxy Games was not here. something was.'],
    ['arcade_in2.jpg', "'92 10 30", 'the back corner.'],
    ['arcade_in.jpg', "'90 7 4", 'the kiddie rides. somebody is still sitting in the yellow car.'],
    ['mall.jpg', "'92 10 31", 'the mall, the day after.'],
    ['corridor.jpg', "'88 1 9", 'the hallway outside Dr. Ellison\'s office. it was never this long.'],
    ['../found/photos/playground_empty.jpg', "'87 6 5", 'the school playground. she was in the first grade. there is no first grade class photo with her in it.'],
    ['../found/photos/motel_room_6.jpg', "'99 6 2", 'Room 12. tonight.'],
  ];
  function gallery(open) {
    const tall = (TW.save.get('glass') || 0) + 2;
    open('photos.zip \u2014 ' + PHOTOS.length + ' items', `<div class="gal">${PHOTOS.map((p, i) => `<figure class="ph70" style="--r:${(i % 3 - 1) * 2}deg"><div class="ph70-im"><img src="assets/photos/${(TW.GEN || []).includes(p[0].replace(/\.jpg$/, '')) ? 'gen/' : ''}${p[0]}" loading="lazy">${i % 3 === 2 || i >= 7 ? `<span class="ph70-tall" style="--x:${70 + (i * 7) % 20}%;--s:${Math.min(1.8, .35 + tall * .12 + i * .06)}"></span>` : ''}<b class="ph70-date">${p[1]}</b></div><figcaption>${p[2]}</figcaption></figure>`).join('')}</div>
      <p class="dk-msg">there is somebody in the back of most of these. there is somebody in the back of most photographs.</p>`);
  }
  function garageDir(open) {
    open('garage/', `<div class="gar">
      <div class="g-doc"><b>LADDERTOP SOFTWARE</b><br>"Games For The Thinking Family"<br>RR #2, Tonawanda, New York<br><br>RAPTURE RAIDERS &mdash; $14.95<br>KESTREL 48 disk &middot; console cartridge &middot; 1 or 2 players<br><br><i>"The angels are not your friends."</i><br><small>mimeographed flyer, 1986. found folded in the Gideon Bible at Matthew 2.</small></div>
      <div class="g-doc letter">Peter &mdash;<br><br>I found the printouts in the garage. I read what you and Wesley wrote about the angels. I prayed over every page. I want you to understand I am not angry. I am afraid.<br><br>Our Lady did not send the angels to guard us. You are right about that and it is the worst thing you have ever been right about. They are not watching over. They are watching.<br><br>I burned the disks in the driveway. All but the ones you already sold. God forgive you. God forgive me for buying you the computer.<br><br>&mdash; Mom<br><small>(St. Amelia's bulletin paper. June 4, 1986.)</small></div>
      <div class="g-doc census"><b>1990 CENSUS &mdash; ENUMERATOR NOTE</b><br>Address: RR #2 Tonawanda<br>Respondent: KOWAL, Dolores, 58<br>Household: 1<br><br><i>Resp. states she has no children. Garage door painted over from inside. Holy water font by every door. Resp. offered me milk.</i></div>
      ${hasGen('garage') ? '<div class="g-doc"><img src="assets/photos/gen/garage.jpg" style="width:100%"><br><small>GARAGE.JPG, 1985. Petey was nineteen that year and Wes was twenty. Neither of them is in this picture. The boy at the keyboard is about thirteen. The man standing behind him is not anyone. He is not in any other photo, and he is older than the garage. The Sacred Heart is hung where you\'d hang a level. The holy-water font by the door to the house is full. Nobody has filled it in thirteen years.</small></div>' : ''}
      ${hasGen('dolores') ? '<div class="g-doc"><img src="assets/photos/gen/dolores.jpg" style="width:100%"><br><small>MOM.JPG. Dolores, praying to the screen. On the back, Petey\'s handwriting: "she says she is praying FOR it. she is praying TO it."</small></div>' : ''}
      ${hasGen('kestrel') ? '<div class="g-doc"><img src="assets/photos/gen/kestrel.jpg" style="width:100%"><br><small>Polaroid tucked in the flyer: a Kestrel 48 on a workbench. On the back: "serial 0603. the first one."</small></div>' : ''}
      <div class="g-doc"><img src="assets/found/photos/angel_stained_glass.jpg" style="width:100%"><br><small>St. Amelia's, Tonawanda. The window Petey copied the sprite from. In the glass the angel is holding a cup.</small></div>
      <div class="g-doc">ROSTER &mdash; SUNY BUFFALO, FALL 1985<br>Intro to Computing (CS 113)<br><br>... KOVACS, M.<br>&#9608;&#9608;&#9608;&#9608;&#9608;, &#9608;&#9608;&#9608;&#9608;&#9608;<br>KRAUSE, D.<br>... AMBERG, L.<br>&#9608;&#9608;&#9608;&#9608;&#9608;&#9608;&#9608;&#9608;, W.<br>ANDERS, J.<br><br><small>two names have been removed so neatly the list closed up around them.</small></div>
    </div>`);
  }

  /* ---------------- the game in the room: better every night ---------------- */
  const VERS = {
    2: { mode: 'apple', moves: { cling: false }, len: 50, label: 'v1.0  3.5 DISK', p2: false },
    3: { mode: 'apple', moves: { cling: true }, len: 55, label: 'v1.1  3.5 DISK (the disk was warm)', p2: false },
    4: { mode: 'nes', moves: { cling: true }, len: 60, label: 'v2.0  8-BIT', p2: 'ghost' },
    5: { mode: 'nes', moves: { cling: true }, len: 60, label: 'v2.1  8-BIT + 2P', p2: true },
    6: { mode: 'arcade', moves: { cling: true }, len: 65, label: 'v3.0  16-BIT', p2: true, rear: true },
  };
  function motelGame(n) {
    const v = VERS[n]; if (!v) return null;
    const script = [[0, a => { a.banner('RAPTURE RAIDERS  ' + v.label.split('  ')[0], 2400); a.say(n === 2 ? 'Only the feathers. It fires by itself.' : n === 3 ? 'It let me hold on tonight. It hadn\'t, last night.' : n === 4 ? 'Colours. Eight bits. A Kestrel can\'t do this. It did this.' : n === 5 ? 'Player 2 was already in when I pressed start.' : 'Sixteen bits. It is beautiful. The room is so small.', 4200); }]];
    for (let t = 3; t < v.len - 6; t += 2.2) script.push([t, a => { a.cherub(null, { red: Math.random() < .3 }); if (t > 15 && Math.random() < .5) a.cherub(null); }]);
    if (v.moves.cling) for (let t = 6; t < v.len - 10; t += 11) script.push([t, a => a.carrier({ hp: 34 })]);
    for (let t = 18; t < v.len - 8; t += 14) script.push([t, a => a.ophan()]);
    if (n >= 5) script.push([v.len * .5, a => a.seraph()]);
    if (v.rear) script.push([22, a => { a.rear(16, { say: 'It turned around. It looked behind us. Like the back window of the car.' }); a.wait(x => x.S.view === 'top'); }]);
    if (v.p2 === 'ghost') script.push([20, a => { a.S.flags.p2label = '2P'; a.say('2P is counting up. Nobody is holding the other controller.', 4000); }]);
    script.push([v.len - 4, a => { a.banner(n < 6 ? 'TO BE CONTINUED' : 'SEE YOU TOMORROW, ANDY', 3000, '#f878f8'); }]);
    script.push([v.len, a => a.end({ done: true })]);
    return { mode: v.mode, room: 'motel99', echo: [0, 0, 0, .35, .6, .8, 1][n], music: v.mode === 'arcade' ? 'arcade' : 'nes', moves: v.moves, p2: !!v.p2 && v.p2 !== 'ghost', noDeath: true, credits: 99, script,
      help: v.moves.cling ? undefined : 'that is all it does. tonight.' };
  }

  /* ---------------- dreams, if he skips the pills. if he takes them he sleeps, and wakes up with something of his own (REST). neither is truer. ---------------- */
  const REST = ['I slept nine hours. While I was shaving I remembered the smell of her hair when it was wet. I didn\'t dream it. I was only shaving.',
    'I slept. I woke up humming, and I got two notes further than I ever have.',
    'I slept straight through. My hands were steady in the morning. I wrote her name on the motel notepad, just to see, and for once I spelled it without thinking.',
    'I slept. When I woke up there was a clear minute, before I knew where I was, when I was somebody\'s brother and it wasn\'t sad at all.',
    'I slept, and in the morning I could do sums again. I worked out how old she would be. Nineteen. In twelve years I had never done that one.',
    'I slept. I woke up on the left side with all the blanket on the right side. That is where my wife sleeps.'];
  const DREAMS = [
    { bg: ['falls', { clip: 'up', rate: .6, freak: .9 }], soft: 'water. a lot of water. going the wrong way.', lines: ['I am at the rail and the falls are going up.', 'All of it, the whole river, lifting off the rocks into the white.', 'A red coat is folded on the rail. It is very small. It is dry.', 'Somebody behind me says, "You\'re on my side, Andy." I don\'t turn around. In the dream you never turn around.'] },
    { bg: ['motel', { lvl: 0, dark: true }], soft: 'a hallway. doors.', lines: ['A motel hallway with no end. Every door is 12.', 'Behind one of them, two kids are playing a game and laughing at the same time, the way you only laugh with a sibling.', 'I knock. The laughing stops. The game keeps going.', 'A man\'s voice on the other side, very gentle: "Is it your turn?"'] },
    { bg: ['video', { src: 'assets/found/video/road_rear_2.webm', pixAt: 4, pixDur: 6, tint: 'rgba(255,160,60,.12)' }], soft: 'the back seat. the road.', lines: ['The back seat of the wagon. Vinyl hot on the backs of my legs. Dad\'s mustache in the mirror.', 'The seat next to me is warm. There is a dent in it. There is a pink rabbit in the dent, with one ear chewed flat.', 'I hold it the whole way home so it won\'t fall out the back.', 'The license plate on the car behind us says <b>030687</b>. It follows us the whole way home.', 'The road out the back window turns into squares. Then it\'s a game. Then I\'m the one driving away.'] },
    { bg: ['static', { bright: 50, roll: true }], soft: 'an arcade. dark.', lines: ['An arcade where every cabinet is black.', 'At every one of them the same girl is standing on a milk crate to reach, with her back to me.', 'I go down the row and say her name at each one. Nobody turns around. They all say, "In a minute."', 'I put a quarter up on the glass, to hold my place.'] },
    { bg: ['gold', {}], soft: 'light. a cup.', lines: ['The people from behind the counter are standing in the white with a cup.', 'They are not unkind. They are so patient.', '"Drink," the nearest one says, "and you will stop being so tired."', 'There is a line of people behind me, and everybody in it is holding somebody\'s hand.'] },
    { bg: ['tv', {}], soft: 'my girls. a TV.', lines: ['My daughters are on the floor in front of a television in a room I have never been in.', 'Mae has the first controller. The second controller is moving by itself.', 'Junie says, "She says you can have a turn after."', 'I try to say don\'t finish it. My mouth is full of milk.'] },
  ];
  /* the other guests. they come out at night, when everyone is supposed to be asleep, and talk about him. */
  const pill = n => { const v = (TW.save.get('pillNights') || {})[n]; return v === undefined ? (TW.save.get('lastTook') ? 0 : 1) : v; }; // that night's answer: 0 took it, 1 didn't
  const WHISPER = {
    1: ['Later. Through the wall, from the room that should be empty. Everyone else is supposed to be asleep.', '\u2014 is that him?', '\u2014 he\'s early.', '\u2014 they\'re always early. don\'t let him hear you say it.'],
    2: () => ['Two voices on the walkway, right outside the window.', pill(1) === 0 ? '\u2014 he took it last night. he slept like a baby.' : '\u2014 he didn\'t take it last night. he heard us.', '\u2014 does he know why he came?', '\u2014 he thinks it\'s for the disk.'],
    3: ['\u2014 Walt shouldn\'t have said his middle name.', '\u2014 she used to say it like that. Andrew James. when he was in trouble.', '\u2014 hush. he\'s at the wall.'],
    4: ['Footsteps on the walkway. They stop outside my door. Two people, whispering the way parents whisper after the kids are in bed.', '\u2014 how old is he now?', '\u2014 twenty-four. twenty-five on saturday.', '\u2014 and she\'s still seven.', '\u2014 keep your voice down.'],
    5: () => ['\u2014 he ate the pink one.', '\u2014 he wasn\'t supposed to eat the pink one. that one was hers.', pill(4) === 0 ? '\u2014 it\'s all right. he took his pill. he won\'t remember it.' : [1, 2, 3].every(i => pill(i)) ? '\u2014 he\'s awake. he\'s been awake every night.' : '\u2014 he was awake last night. he heard us.'],
    6: ['Nobody is supposed to be awake. Everybody is awake. I can hear them in every room, very quietly, all at once, saying the same thing.', '\u2014 Saturday.', '\u2014 Saturday.', '\u2014 does she know he\'s coming?', '\u2014 she\'s the one who asked for him.'],
    7: ['Nobody whispered tonight. Every room was quiet. That was worse.', 'At midnight someone knocked twice, exactly on time. Saturday, June 3rd. I was early. I have always been early.', 'I didn\'t open the door. I was afraid it would be him. I was more afraid it would be her, still seven, and that I wouldn\'t know her.'],
  };
  async function whispers(n) {
    const w = WHISPER[n]; if (!w) return;
    AU.setDrone(.2, 1500);
    for (const l of (typeof w === 'function' ? w() : w)) await TW.VN.say(l, l[0] === '\u2014' ? { style: 'nightmare whisper', center: true } : {});
  }

  /* the vending machine: the only thing the chain comes off for. dinner, and somebody who already knows him. */
  const VEND = [
    { eat: 'The chain was off when I went out for dinner. It is only ever off for the vending machine. Dinner was peanut butter crackers and a can of TaB. I didn\'t know they still made TaB. The machine is full of it.',
      who: 'THE WOMAN BY THE ICE MACHINE', talk: ['"You\'re early, Andy."', 'I hadn\'t told anyone my name. I hadn\'t signed anything. The key was already in the door when I pulled in.', '"He won\'t be here till Saturday. You know that. You were always early. Even to your own birthday."', 'She looked at the space next to me. "Just the one key, this time?"'] },
    { eat: 'Dinner: a honey bun and a TaB. B4 was empty. B4 is the pink coconut ones. I didn\'t buy them.',
      who: 'A MAN IN A BOEING JACKET', talk: ['"Every month I load the navigation database into a 747 off floppy disks. Three and a half inch. The plane doesn\'t know where anything is until somebody puts the disk in."', '"Yours is a three and a half too. It\'s older than it looks. The older ones remember more." He looked at my hands like the disk should be in them.', '"Twenty-four. You look older. You look like you\'re waiting for somebody to catch up."'] },
    { eat: 'Corn nuts and a TaB. I ate them sitting on the curb by the pool like a kid.',
      who: 'RETIRED FAA, ROOM 9', talk: ['"Air traffic control still ran flight data off floppies the year I retired. Nobody upgrades a thing that\'s keeping people in the air."', '"Nobody upgrades a thing that\'s keeping somebody out of it, either."', 'He said goodnight to me by my first and middle name. Nobody uses my middle name. Tabby used it when she wanted to get me in trouble.', 'It was Walt. He had taken off the powder-blue tuxedo and put on a cardigan. He didn\'t mention the chapel and I didn\'t either. The name tag was still pinned to the cardigan. RECEIVING.'] },
    { eat: 'A sleeve of powdered donuts and a TaB. Every button on the soda machine is TaB now.',
      who: 'A NURSE, ROOM 4', talk: ['"In Norway the patient lists came up to the ward on floppy disks. One week there was a girl on the list nobody on the ward remembered admitting."', '"The disk remembered her. We had to take it on faith that the disk was right. You\'d understand. You\'re an actuary. You believe in lists."', 'I never told her what I do.'] },
    { eat: 'The machine took my dollar and dropped a pink coconut snowball from B4. I didn\'t press B4. I ate it anyway. It tasted like a birthday party in a basement.',
      who: 'A MAN WHO DRIVES THE TRAIN', talk: ['"I run the Worcester line, into South Station. The dispatch computer still loads the schedule off floppies. You ride in on Thursdays. Third car. You always stand."', '"You\'ve got two girls."', '"You\'re sure it\'s two?"'] },
    { eat: 'Just ice from the ice machine. I\'m not hungry here anymore.',
      who: 'A MACHINIST, NO ROOM NUMBER', talk: ['"The machines on our line still run off disks older than me. You don\'t throw a disk out. You don\'t know everything that\'s on it."', '"You find out what was on it when it\'s gone."', '"There was a kid out here before you. Wanted to know what a quarter was worth now."', 'There are always kids around an ice machine.', '"Somebody comes for every disk eventually, Andy. Saturday. Midnight. Try not to be early."'] },
    { eat: 'Nobody at the vending machine. One thing left in it: B4. Already paid for. I left it for her.',
      pool: true, talk: ['They were all out by the pool. The woman from the ice machine, the man in the Boeing jacket, the nurse, the man who drives the train. Bathrobes. Slippers. All of them looking at my window.', 'Nobody said anything. I wanted them to whisper. Whispering would have meant there was still something left to keep from me.'] },
  ];
  // is the walkable set up? (waits for it, however slow the download. false: no WebGL, use the flat one)
  const up3d = kind => TW.Room.ready(kind);
  async function vending(n) {
    const V = TW.VN, v = VEND[n - 1]; if (!v) return;
    V.clear(); V.bg('walkway', { n, src: 'assets/found/video/motel_pool_dusk.webm', tint: 'rgba(20,30,60,.35)' }); AU.sfx('click');
    const eat = async () => {
      if (snap('vending', { date: "'99 6 2", w: 220 }, { x: 64, y: 8, r: -3, tape: true })) await sleep(300);
      await V.say(v.eat);
      V.remove('vending');
      if (v.pool && snap('guests_pool', { date: "'99 6 3", caption: 'I took it from the doorway', w: 270 }, { x: 46, y: 6, r: 3, tape: true })) AU.sfx('thump');
      for (const l of v.talk) await V.say(l, l[0] === '"' && v.who ? { who: v.who } : {});
      V.remove('guests_pool');
    };
    if (await up3d('walkway')) await TW.Room.walk([{ k: 'machine', label: 'the vending machine', fn: eat }]); else await eat();
  }

  /* one answer per night: a night played again replaces its answer. an old save has only the two totals. */
  function count(n, c) {
    const S = TW.save, K = ['took', 'skipped'], by = S.get('pillNights') || {}, was = by[n];
    const add = (k, v) => S.set(k, (S.get(k) || 0) + v);
    if (was !== undefined) { add(K[was], -1); add(K[c], 1); }
    else if (!S.d.read.includes(n)) add(K[c], 1);
    else if (!S.get(K[c]) && S.get(K[1 - c])) { add(K[1 - c], -1); add(K[c], 1); } // already in a total, unknown which
    by[n] = c; S.set('pillNights', by);
  }

  async function pills(n) {
    const V = TW.VN;
    V.clear(); V.bg('motel', { lvl: n - 1, dark: true, apple: n > 1, tvOn: false });
    const left = 30;
    V.add('rx', TW.ART.doc({ head: 'RAINBOW PHARMACY &middot; Rx 0603871', width: 250, body: `HANSON, ANDREW J.<br><b>HALOPERIDOL 5 MG</b><br>TAKE ONE (1) TABLET BY MOUTH AT BEDTIME<br>QTY: ${left} &nbsp; REFILLS: &infin;<br><br><span style="color:#a00;font-weight:bold">DON'T FORGET YOUR PILLS.</span><br><span class="hand">${n === 1 ? 'I didn\'t bring these.' : n < 5 ? 'still 30.' : 'still 30. it was always 30.'}</span>` }), { x: 34, y: 18, r: -3, tape: true });
    await V.say(n === 1 ? 'There is a bottle on the nightstand with my name on it. My dose. My pharmacy\'s label, except the pharmacy is in Niagara Falls, and it closed in 1988.' : 'The bottle. Thirty pills. There are always thirty.');
    await whispers(n);
    const c = await V.choose(['Take your pills.', 'Not tonight.']);
    TW.save.set('lastTook', c === 0 ? 1 : 0); count(n, c);
    V.remove('rx'); const D = DREAMS[(n - 1) % DREAMS.length];
    if (c === 0) {
      AU.sfx('click');
      await V.say('I took one. Then I lay down and the room got soft at the edges.', {});
      V.fx('blur', 4000); V.bg(D.bg[0], D.bg[1]);
      await V.say(D.soft, { style: 'nightmare', center: true });
      V.unfx(); V.bg('motel', { lvl: n - 1, dark: true, apple: n > 1, tvOn: false });
      await V.say(REST[(n - 1) % REST.length]);
    } else {
      await V.say('Not tonight. I want to see.');
      V.bg(D.bg[0], D.bg[1]); AU.setDrone(.9); V.fx('breathe');
      for (const l of D.lines) await V.say(l, { style: 'nightmare', center: true });
      V.unfx(); V.bg('motel', { lvl: n - 1, dark: true, apple: n > 1, tvOn: false });
      await V.say('In the morning there were thirty pills in the bottle and a taste in my mouth like I had taken one anyway.');
    }
    V.bg('black');
    await V.say('Don\'t forget your pills.', { style: 'nightmare', center: true, auto: 1600 });
  }

  /* the television: there is always a tape in the VCR. home movies of a family that is not his. or is. */
  const F = 'assets/found/video/';
  const TAPES = [
    [F + 'falls_railing_home.webm', 'A tape was already in the VCR. Label in Dad\'s handwriting: <i>FALLS 87</i>. A family at the railing, all backs, all silhouettes, and the water going over behind them. We never owned a movie camera. Everybody is at the rail, so I don\'t know who is holding it. I counted them. I counted them again.', 'Four. Then three. The tape didn\'t skip. I would have heard it skip.'],
    [F + 'birthday_cake.webm', 'Label: <i>ANDY 8</i>. A dark room. A cake. Kids leaning in around it, half in the dark. Somebody small at the end of the table is clapping a beat behind everyone else.'],
    [F + 'falls_viewer.webm', 'Label, in Dad\'s handwriting again: <i>LOOKOUT 6/2</i>. A man in a dark suit and a woman in a long coat, at one of those coin binoculars across from the falls. I have never seen either of them. She looks through it for the whole tape. He never looks at the water once.', 'Near the end he turns around and smiles at whoever has the camera, the way you smile at somebody else\'s kid.'],
    [F + 'garage_child.webm', 'Label, in a woman\'s handwriting: <i>PETEY \u2014 GARAGE \u2014 DO NOT TAPE OVER</i>. A little boy in front of big garage doors. Behind the doors something is humming, like a computer, years before there should be one.', 'He is holding something up to show whoever has the camera. You can see him say it. <i>Look what my sister made.</i> Everybody who ever knew Petey Kowal says he was an only child. I can\'t read lips.'],
    [F + 'field_lone_child.webm', 'No label. A field of flowers. Very far away, a child by herself. The camera zooms toward her for a long time and never gets any closer.'],
    [F + 'motel_dusk_1.webm', 'Label: <i>RM 12</i>. A motel at dusk, filmed from the parking lot. One window is lit white. It\'s this one. Someone is filming my window right now.', 'I got up and waved. On the tape nobody got up. It is a tape. It would have been a stranger thing if somebody had.'],
    [F + 'dusk_silhouette.webm', 'Label: <i>2P</i>. A boy against a grey sky, not moving. It\'s me. I know it\'s me because of how I\'m standing: like I\'m waiting for someone to catch up.', 'There is no sound on it. I know what the person holding the camera is humming. It isn\'t a real song.'],
  ];
  async function tape(n) {
    const V = TW.VN, list = (TW.Motel.TAPES || TAPES), t = list[(n - 1) % list.length];
    AU.sfx('click'); await sleep(200); AU.sfx('tvoff');
    V.bg('video', { src: t[0], tint: 'rgba(40,60,90,.28)', pixAt: n >= 5 ? 5 : null, pixDur: 8, keep: true }); V.fx('dim');
    await V.say(t[1]);
    if (t[2]) await V.say(t[2]);
    V.unfx(); V.bg('motel', { lvl: n - 1, apple: n > 1 });
  }

  /* ---------------- a night ---------------- */
  const INTRO = [
    'I remember the drive. I don\'t remember checking in. I remember the key: a green plastic diamond that says RAINBOW MOTOR INN, ROOM 12. I remember thinking the girls would love the hot tub. The girls are not here. I didn\'t tell them where I was going.',
    'I woke up in Room 12 again. It is not the same room. I wrote that down so I would know I noticed. I had slept all the way over on one side of the bed, the way you do when you are leaving space for somebody. I\'m married. It\'s a habit.',
    'Room 12. One bed. I asked at the office. The girl looked it up and said twelve has always been a single. I woke up with one arm hanging off the bed and the hand open. The hand was cold, except for the palm.',
    'There are roaches now. I counted the beds before I counted anything else. One. I have never once counted the beds in a motel and gotten the number I wanted.',
    'I asked myself the question tonight, out loud, so it would be real: is this a place you go after? Nobody answered. The ice machine answered.',
    'A mattress on the floor. The window is the biggest thing in the room. I keep trying to work out where she would sleep.',
    'I know this room. I am thirteen years old in this room. Two beds. One is made. One is still warm.',
  ];
  const SPOTS = (n, G) => [
    { k: 'window', r: G.win, label: 'the window', fn: async () => { AU.sfx('whine'); TW.VN.fx('invert', 120); await TW.VN.say(['White. Not fog. Not snow. Light, the way light is in a photograph that is all overexposed. It is warm against my palm.', 'There is a row of smudges low on the glass, where somebody has leaned a forehead to look out. They are at the height of my belt. A motel gets a lot of families.', 'The white is closer to the glass tonight. I put my ear against it. Somebody out there was counting, the way you count for hide and seek, slowly, and then skipping a few at the end. It could have been the ice machine.', 'I wrote TABBY on the glass with my finger. Later it said ANDY, and the letters were backward, the way they would be if you wrote them from outside. I have been tired enough to write my own name before.', 'I don\'t go near it anymore. There is a tapping on it, down low. Two, and then a wait. It is how you ask somebody if they\'re asleep without waking them up. Moths do that too.', 'If I stand very close it feels like being looked at by something enormous and kind. I asked it if she was cold. I don\'t know why that was the question.', 'It is morning out there. It is June 3rd out there. I can hear the falls. She never liked the noise.'][n - 1]);
      if (n === 1 && snap('motel_window', { date: "'99 6 2", w: 250 }, { x: 58, y: 6, r: 4, tape: true })) { await TW.VN.say('I took a picture of it with the old Instamatic from my bag. I don\'t own an Instamatic. The print came out of it already developed.'); await TW.VN.say('There was no one else in the room. There are two people in the print. They are looking at the window. They are dressed for 1987.'); TW.VN.remove('motel_window'); } } },
    { k: 'door', r: G.door, label: 'the door', fn: async () => { AU.sfx('knock'); await TW.VN.say(['Locked. Deadbolt. And the chain is on, from the inside. I did not put the chain on. I keep taking it off. I turn around and it\'s on.', 'Chain\'s on. Light under the door. A shadow in the light, two feet, close together, standing there. They aren\'t very big. Light from down the walkway makes everything the wrong size.', 'I asked through the door who was there. A man said, "Housekeeping," in a voice like someone reading the word off a card. Then, lower, to somebody beside him: "Not yet."', 'The chain is shorter. And there is a second one, low down, where a child could reach it. The screw holes are old. They have been painted over more than once.', 'Somebody pushed a drawing under the door. Crayon. A boy and a girl at a railing, holding hands. In this one it is the boy who is scribbled out. There are kids a few doors down. I have heard them.', 'The door is the same size. The room is not. I listened at it, and somebody on the other side was listening too. You can tell. It is a kind of quiet I have only ever heard from one person.', 'Dad\'s voice on the other side: "Andy, are you two up?" Two.'][n - 1]); } },
    { k: 'fridge', r: G.fridge, label: 'the mini fridge', fn: async () => { await fridge(n);
      if (n >= 3 && snap('milk_carton', { date: "'99 6 2", w: 220 }, { x: 60, y: 8, r: 3, tape: true })) { await TW.VN.say('I took a picture of the carton, so that somebody else would have seen her. In the photo that side is blank. On the carton it isn\'t. It could have been the flash.'); TW.VN.remove('milk_carton'); }
      await TW.VN.say(['A carton of milk, the kind with a missing kid on the side. For twelve years I have wanted one person to write her name down. Somebody did, all of it, with the initial. I put it back with that side to the wall.', 'The same carton. It says who she is and when she was seen. It doesn\'t say who reported her. Somebody has to report you. That is how you get on a carton.', 'There is less milk in it than there was last night. I haven\'t had a glass of milk since I was thirteen. The fridge isn\'t plugged in, so maybe it\'s the heat. It was ice cold.', 'Her picture is going. Her name is as black as the day it was printed. There was never much of a picture. I thought if it was anywhere, it would be there.', 'Four feet even, it says. I never told anybody how tall she was. I never knew. It is about average for seven. I looked it up.', 'It asks where his brother is, and he says he doesn\'t know. He knew. That is the whole story. I put the milk back.', 'There are two glasses next to the carton. One of them has been used and rinsed out and put back upside down, the way we were taught to. I live in a house with that rule. Anyone could have that rule.'][n - 1]); } },
    { k: 'drawer', r: G.stand, label: 'the nightstand drawer', fn: async () => { await bible(n === 6); await TW.VN.say(['A Gideon Bible. King James. It fell open to the Psalms. Somebody wrote in the front cover.', 'Under the Bible there is a motel notepad with the top sheet gone. Whoever used it pressed hard. I rubbed a pencil over it, the way we used to. A game of hangman, not finished. T _ _ _ Y. It could be TEDDY. It could be TOMMY. I tried to think of some more and then I stopped.', 'The handwriting inside the cover is a little more like mine every night. Under it, smaller, somebody has been practicing a capital T.', 'There is a baby tooth in the crease of the page, folded up in motel tissue. People leave all kinds of things in these drawers. I went around my own teeth with my tongue, which is a ridiculous thing to do at twenty-four.', 'There is a page in the front for the family. Births, marriages, deaths. Somebody wrote ANDREW, and a second name under it, and then went over the second name until the paper tore. I have stayed in a lot of motels. A motel Bible doesn\'t have that page.', 'It falls open by itself now. A book does that at the place where it has been held open the most. It was Numbers. It was the part where they count everybody.', 'The handwriting inside the cover is mine. I don\'t know which night it started being mine.'][n - 1]); } },
    { k: 'laptop', r: G.bed, label: 'my laptop', fn: async () => { await desktop(n); await TW.VN.say(n === 1 ? 'My laptop. I bought it new in 1995, for school, with two summers of warehouse money: eighty-eight megahertz, a sixteen-hundred-megabyte hard drive, a modem. Everybody at work has moved on to something faster. I kept this one. I know everything that is on it. I would know if anything changed. The motel phone takes the modem. It connects at 28.8. Only the board loads, and my bookmarks. My draft is open. I don\'t remember starting it.' : ['The draft is longer than I left it. Everywhere I had written "my sister" it says "Tabby." I suppose I would have changed that.', 'There is a sentence in the draft I don\'t remember. <i>He always let me win the first one.</i> I wrote "he." I must have been tired.', 'I searched the draft for the word "we." It stops on June 4th.', 'The cursor was at the end of a line I hadn\'t written. <i>ok now say something nice about me.</i> It sounds like me, at three in the morning. I sat there a long time. I couldn\'t think of anything I was sure of.', 'I read the whole draft from the top. If I didn\'t know him I wouldn\'t believe him. I would feel sorry for him. I would ask if there was somebody he could call.', 'The draft is finished. I didn\'t finish it.'][n - 2]); } },
    { k: 'tv', r: G.tv, label: 'the television', fn: async () => { await tape(n); } },
    { k: 'phone', r: G.phone, label: 'my cell phone', fn: async () => { await phone(n); } },
    ...(G.R.bath !== 'none' ? [{ k: 'bath', r: G.bath, label: 'the bathroom', fn: async () => { await TW.VN.say({ tub: n === 7 ? 'The tub has two rubber ducks in it. One is mine.' : 'The hot tub is running. I did not turn it on. The water is warm and smells like the river.', shower: 'The shower curtain moved when I came in, like someone had just stepped out from behind it. There were two toothbrushes in the glass over the sink. I brought one. The other is a child\'s, still in the wrapper. The desk leaves them out for families.', toilet: 'The mirror over the sink is painted over. White.' }[G.R.bath]); await TW.Glass.visit(n, bible); } }] : []),
  ];

  /* why he is here at all: a man on the board offered him the 1.0, and he drove out early */
  async function arrive() {
    const V = TW.VN;
    V.bg('drive', { src: 'assets/found/video/road_night_1.webm', tint: 'rgba(255,170,90,.2)' });
    await V.say('A man on the board said he had the 1.0. Not a bootleg. The gold master, on a three-and-a-half, the disk every other copy was made from. He said he would hand it to me himself, in Niagara Falls: Rainbow Motor Inn, Room 12, Saturday, June 3rd, midnight.');
    await V.say('There is no Saturday, June 3rd this year. I checked. I went anyway. I left Worcester five days early, told my wife it was a conference, and drove west in the rain: the Mass Pike, then the Thruway, the way Dad drove it in \'87.');
    if (snap('fog_drive', { date: false, caption: 'Route 20, to stay awake', w: 270 }, { x: 40, y: 8, r: -2, tape: true })) await V.say('Past Albany I got off the Thruway for a while and took the old road, to stay awake. I bought a disposable camera at a gas station in Cherry Valley and took one picture, to prove I was trying to feel something. There is a one-hour photo across from the motel. It is a picture of an empty road. I looked at it for a long time before I noticed I was looking for somebody. The date stamp says September. The leaves have started to turn.');
    await V.say('I am twenty-four years old. I turn twenty-five at midnight on Saturday, the same minute the disk is supposed to change hands. I have a wife and two little girls and a good job, and nothing in my life has felt like it meant anything since I was thirteen. I thought a long drive in the rain might do me some good.');
    V.remove('fog_drive');
    await V.say('The sign says RAINBOW MOTOR INN. That is the name on the receipt in Mom\'s album, in Dad\'s handwriting. I remember the Horseshoe Inn. I have always remembered the Horseshoe.');
    V.bg('walkway', { n: 1, arrive: true, src: 'assets/found/video/motel_pool_dusk.webm', tint: 'rgba(20,30,60,.35)' });
    if (await up3d('walkway')) await TW.Room.walk([{ k: 'room12', label: 'Room 12', fn: async () => { await V.say('Every door on the walkway said 12. Only one of them had a key in it.'); } }]);
  }

  /* what he knows about her. he writes it down every night so that he will have it, and every night it is worth a little less.
     each one fits, and each one has a dull reason not to. nothing here may settle whether she was real. */
  const KNOWN = [
    { list: ['she was seven', 'she was shorter than me', 'she hummed', 'she chewed the ear off that rabbit', 'she always took the second controller', 'when I was in trouble I was "Andrew James"'],
      say: ['Before I wrote anything else I made a list, so I would have it. Things I know about her.', 'Six things. I could tell you more than that about a woman who sat across from me on the train once.'] },
    { list: ['she was seven', 'she was shorter than me', 'she hummed', '<s>she chewed the ear off that rabbit</s> &nbsp;?', 'she always took the second controller', '"Andrew James"'],
      say: ['Mom told my wife once that I had a stuffed animal I chewed on until I was six. My wife thought it was sweet. Mom couldn\'t remember what kind.', 'I crossed it out. Then I sat there and tried to remember it the other way, with the ear in my own mouth. It took about a minute. It worked.'] },
    { list: ['she was seven', 'she was shorter than me', '<u>she hummed</u>', 'she always took the second controller', '"Andrew James"'],
      say: ['I hum it to Mae when she won\'t go down. My wife asked me where I got it. I said it was my mother\'s. My mother told her she had never heard it before in her life.', 'So it came from somebody. Or I made it up when I was small. People do. Children make up songs all the time, and then they forget who they were singing them to.'] },
    { list: ['she was seven', '<u>she was shorter than me</u>', 'she always took the second controller', '"Andrew James"'],
      say: ['There were two rows of pencil marks inside the pantry door in the old house. Mine goes up to when I was seventeen. The other one is a foot lower, and it stops in the spring of 1987.', 'The people before us had children. That is what the marks are. I have never been able to explain why both rows are in Mom\'s handwriting. I painted that door myself, when we sold the house. Two coats.'] },
    { list: ['<u>she was seven</u>', 'she always took the second controller', '"Andrew James"'],
      say: ['Mae says it. Tabby. She says it out the front window in the mornings, and she waves. I had to sit down on the stairs the first time.', 'There is a cat that comes across the yard. It\'s a striped one. That is what you call that kind of cat. My wife taught her the word.'] },
    { hand: true, list: ['he was 13', 'he was taller then me', 'he let me have the 2nd controler', 'he hummed', 'he said he would be right back'], head: 'things i know about andy',
      say: ['The list was on the pillow. It isn\'t my list.', 'It is on the motel\'s paper, in the motel\'s pencil. I was alone in the room. I have hardly slept in six nights, and I can write with my left hand if I go slowly. It comes out looking like a child\'s.', 'I read the last one again. I don\'t know who would know that. I know, and I\'m the one it\'s about.'] },
    { list: ['she'],
      say: ['I started the list again from the beginning. I got one word down.', 'It is a very short word. I looked at it until it didn\'t look like a word. It could be anyone. I have two daughters and a wife. It could be anyone.'] },
  ];
  async function known(n) {
    const V = TW.VN, k = KNOWN[n - 1]; if (!k) return;
    const note = TW.ART.note((k.head || 'things I know about her') + '<br><br>' + k.list.map((l, i) => (i + 1) + '. ' + l).join('<br>'), 'white'); note.style.width = '330px';
    if (k.hand) Object.assign(note.style, { font: '23px/1.45 "Comic Sans MS", "Chalkboard SE", cursive', color: '#66635e', letterSpacing: '1px' }); // blunt pencil, somebody small
    V.add('known', note, { x: 34, y: 6, r: k.hand ? 5 : -2, tape: !k.hand });
    for (const l of k.say) await V.say(l);
    V.remove('known');
  }

  async function night(n, page) {
    const V = TW.VN, G = geo(n - 1);
    await V.chapter('NIGHT ' + n, 'Rainbow Motor Inn', ROOMS[n - 1].name + ' \u2014 ' + ['two kings, hot tub', 'two queens, shower', 'one double', 'one single', 'one cot', 'one mattress', 'two twins'][n - 1]);
    V.clear(); V.bg('motel', { lvl: n - 1, apple: n > 1 }); AU.setDrone(.35 + n * .07); AU.stopMusic(1);
    if (n === 1) { await arrive(); V.bg('motel', { lvl: 0 }); }
    await V.say(INTRO[n - 1]);
    await V.say(ROOMS[n - 1].desc);
    const RAB = { 1: 'There is a stuffed rabbit on the other bed. Pink. One ear chewed flat. I didn\'t bring it. I know exactly how the chewed ear feels between your teeth, and I have never chewed on a rabbit.', 2: 'The rabbit is gone. I looked under both beds. I looked in the fridge, which is a crazy place to look. I looked twice.', 7: 'The rabbit is on the warm bed. The chewed ear is wet.' };
    if (RAB[n] && !TW.save.get('done')) await V.say(RAB[n]);
    await vending(n);
    if (TW.Chapel) await TW.Chapel.visit(n); // nights 2, 4, 6: a little farther than the machine
    V.bg('motel', { lvl: n - 1, apple: n > 1 });
    const sp = SPOTS(n, G).map(s => Object.assign(pct(s.r), { k: s.k, label: s.label, fn: s.fn, cls: 'motel' }));
    const need = Math.min(sp.length, n === 1 ? 4 : 2);
    if (await up3d('motel')) {
      if (TW.Room.cur.set.rabbit) sp.push({ k: 'rabbit', label: 'the rabbit', fn: TW.Room.holdRabbit });
      await TW.Room.walk(sp, need);
    } else await V.hotspots(sp, need);
    await known(n);
    await V.say(n === 1 ? 'So I did the only thing I could think of. I sat on the bed and opened the laptop and I started writing it down. All of it. From the beginning.' : 'I opened the laptop and kept writing.');
    await page();
    // back in the room
    V.show('novel'); V.clear(); V.bg('motel', { lvl: n - 1, apple: n > 1, dark: true });
    if (n === 1) {
      AU.sfx('knock'); await sleep(500); AU.sfx('knock');
      await V.say('Something slid under the door. A manila envelope, the old kind with the red string you wind around the button.');
      V.add('env', TW.ART.doc({ head: 'INTEROFFICE', width: 240, body: 'TO: <b>ANDY</b> &nbsp; RM 12<br>FROM: <s>LADDERTOP</s><br>DEPT: 2P<br><br><span class="hand">you dropped this</span>' }), { x: 8, y: 12, r: -6, tape: false, sfx: 'thump' });
      if (snap('envelope', { date: "'99 6 2", caption: 'before I touched it', w: 250 }, { x: 34, y: 40, r: -3, tape: true })) await V.say('I took a picture of it where it lay before I touched it. I wanted proof it came from outside. The print says it came from outside.');
      await V.say('Inside was a three-and-a-half-inch floppy disk. Black plastic, a metal shutter. A typed label. A little angel drawn on it in ballpoint.');
      V.add('fl', TW.ART.floppy({ title: 'RAPTURE RAIDERS', sub: 'v1.0 GOLD MASTER  (c) 1986 LTS', sub2: '720K', w: 220, note: 'legit copy' }), { x: 52, y: 10, r: 5 });
      await V.say('The 1.0. Gone gold on June 3rd, 1986, on a three-and-a-half, 720K, the kind of disk everybody was switching to that year. Every other master went into a coffee can in Dolores Kowal\'s driveway. This one didn\'t. It was supposed to change hands on Saturday, at midnight. It is Wednesday. Somebody in this motel knows my name, and knows I came early.');
      await V.say('It fit the drive in my laptop. When I looked up there was a game console hooked up to the television, the grey box, two controllers, the same as the one in Room 12 in 1987. I want to tell you it was there all along. I don\'t think it was there all along.');
    } else if (VERS[n]) {
      await V.say(['', '', 'The disk was in the drive when I came back from the bathroom. The light was on. It wanted me to play.', 'I played. I wasn\'t going to.', 'The game was better tonight. It has no right to be better. It is a disk. It cannot get better.', 'There was a second controller plugged into the laptop. I didn\'t bring a controller.', 'I played it again. It doesn\'t look like a 1987 game anymore. It doesn\'t look like anything that could run in this room.'][n]);
      await TW.STORY.game(motelGame(n));
      V.clear(); V.bg('motel', { lvl: n - 1, apple: true, dark: true });
      await V.say(['', '', 'Just feathers and that little sound. I died a lot. I kept putting in a quarter that isn\'t there.', 'When I held onto the ship it gave me a gun. I don\'t remember the gun on the cartridge. I remember it on the arcade.', 'Colours I have never seen a television make. The room got colder while I played.', 'She played well. She always played well.', 'When I looked up from the screen the room had gotten smaller. I watched it happen. The paneling slid.'][n]);
    }
    await pills(n);
  }

  /* the long drive home, seen out of the way-back. real road, real film. then it forgets it is real. */
  async function roadtrip() {
    const V = TW.VN;
    V.clear(); V.bg('drive', { rear: true, src: 'assets/found/video/road_rear_1.webm', pixAt: 7, pixDur: 6, tint: 'rgba(255,170,80,.12)' }); AU.setDrone(.5); AU.music('lullaby', { vol: .3, slow: 1.3 });
    await V.say('Eight hours in the way-back, facing backward, watching the road come out from under us and go away.');
    if (snap(TW.save.get('done') ? 'road_rear_empty' : 'road_rear', { date: "'87 6 4", caption: 'Mom took one out the back window', w: 260 }, { x: 6, y: 8, r: -4, tape: true })) await V.say('Mom took one picture out the back window. ' + (TW.save.get('done') ? 'There is nothing on the shelf. There was something on the shelf.' : 'The rabbit on the shelf is Tabby\'s. Nobody remembers whose rabbit it was. It\'s in the picture.'));
    await V.say('Facing backward you only ever see what you are leaving.');
    V.remove('road_rear'); V.remove('road_rear_empty');
    await V.say('Somewhere past Syracuse the road started to come apart into squares.', { auto: 2600 });
    await sleep(4200);
    await V.say('And then it was the game. The rear view. The part the hardware couldn\'t do.', { auto: 1800 });
    AU.stopMusic(.5);
    await TW.STORY.game({ mode: 'nes', room: 'void', echo: .7, noDeath: true, credits: 99, music: 'nes', moves: { cling: false },
      help: 'don\'t leave her behind',
      script: [[0, a => a.rear(20, { say: 'DON\'T LEAVE TABBY BEHIND' })], [10, a => a.say('Something small and pink was in the road behind us, getting smaller.', 4000)], [21, a => a.end({})]] });
  }

  TW.Motel = { ROOMS, TAPES, roadtrip, draw, geo, night, known, motelGame, bible, fridge, desktop, lookup, loadKJV };
})();
