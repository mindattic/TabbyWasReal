/* runner.js — the running dream.
   You run. The hall gets longer. The world turns into a video game around you,
   and you understand, the way you understand things in dreams, that it always was one. */
'use strict';
TW.Runner = (() => {
  const { clamp, lerp, AU } = TW;

  const SETS = {
    hall: { sky: '#2a1a10', wall: '#a8873a', wall2: '#8f6f2a', floor: '#7a1a1a', trim: '#4a2a12', feat: 'door', light: 'rgba(255,210,140,.25)', name: 'HOTEL HALLWAY' },
    hospital: { sky: '#cfd8cf', wall: '#b9c9b5', wall2: '#9fb59b', floor: '#8a9488', trim: '#5a6a5a', feat: 'ward', light: 'rgba(220,255,240,.35)', name: 'WARD 3 EAST' },
    mall: { sky: '#0a0a12', wall: '#2a2638', wall2: '#1c1a28', floor: '#3a3a44', trim: '#111', feat: 'store', light: 'rgba(120,80,200,.18)', name: 'LOWER LEVEL' },
    falls: { sky: '#9fb3c4', wall: '#e8eef0', wall2: '#c8d4d8', floor: '#6b6f68', trim: '#2a2a2a', feat: 'rail', light: 'rgba(255,255,255,.3)', name: 'OBSERVATION DECK' },
    jungle: { sky: '#0e2a12', wall: '#1d5a22', wall2: '#2e7a30', floor: '#3a2a12', trim: '#0a1a08', feat: 'tree', light: 'rgba(200,255,120,.12)', name: 'THE WOODS BEHIND THE HOUSE' },
    street: { sky: '#1a1d2a', wall: '#3a3530', wall2: '#2a2622', floor: '#222', trim: '#000', feat: 'house', light: 'rgba(255,200,120,.2)', name: 'ELM STREET? EMBER STREET?' },
  };

  function run(canvas, o) {
    return new Promise(resolve => {
      const W = 960, H = 540;
      canvas.width = W; canvas.height = H;
      const g = canvas.getContext('2d');
      const fit = () => { const sc = Math.min(innerWidth / W, innerHeight / H); canvas.style.width = W * sc + 'px'; canvas.style.height = H * sc + 'px'; };
      fit(); addEventListener('resize', fit);
      const off = document.createElement('canvas'), og = off.getContext('2d');
      const set = SETS[o.set] || SETS.hall;
      const goal = o.goal || 6000;
      const rnd = TW.seeded(o.seed || 99);
      // world objects
      const things = [];
      for (let x = 700; x < goal + 2000; x += 260 + rnd() * 380) {
        const r = rnd();
        if (r < .45) things.push({ x, kind: 'obst', h: 40 + rnd() * 30 });
        else if (r < .8) things.push({ x, kind: 'mem', y: 300 + rnd() * 60, got: false });
      }
      const mems = o.memories || ['her shoes', 'her laugh', 'the song she hummed'];
      let mi = 0;
      const lines = (o.lines || []).slice();
      let caption = '', capT = 0;
      const A = { x: 0, y: 0, vy: 0, vx: 0, phase: 0, ground: true, stumble: 0 };
      let t = 0, warp = 0, done = false, lastSide = '', shake = 0, collected = 0, flash = 0;
      const hint = o.hint !== false;

      function quantize(c, w, h, levels) {
        const id = c.getImageData(0, 0, w, h), d = id.data, st = 255 / (levels - 1);
        for (let i = 0; i < d.length; i += 4) { d[i] = Math.round(d[i] / st) * st; d[i + 1] = Math.round(d[i + 1] / st) * st; d[i + 2] = Math.round(d[i + 2] / st) * st; }
        c.putImageData(id, 0, 0);
      }

      function drawFeature(c, sx, i) {
        const base = 400;
        const m = n => ((i % n) + n) % n;
        if (set.feat === 'door') {
          c.fillStyle = '#5a3418'; c.fillRect(sx, base - 210, 90, 210);
          c.fillStyle = '#3a200c'; c.fillRect(sx + 8, base - 200, 74, 90); c.fillRect(sx + 8, base - 100, 74, 90);
          c.fillStyle = '#d8b04a'; c.beginPath(); c.arc(sx + 76, base - 105, 5, 0, 7); c.fill();
          c.fillStyle = '#d8b04a'; c.font = 'bold 16px Georgia'; c.fillText(String(300 + m(40) + (warp > .6 ? 666 - 300 : 0)).slice(0, 3), sx + 28, base - 220);
          if (m(5) === 3) { c.fillStyle = 'rgba(255,240,200,.8)'; c.fillRect(sx + 2, base - 4, 86, 4); } // light under one door
        } else if (set.feat === 'ward') {
          c.fillStyle = '#e8efe8'; c.fillRect(sx, base - 200, 110, 200); c.fillStyle = '#5a6a5a'; c.fillRect(sx + 30, base - 170, 50, 50);
          c.fillStyle = '#111'; c.font = '13px "Courier New"'; c.fillText('ROOM ' + (300 + i), sx + 18, base - 182);
          c.fillStyle = '#fff'; c.fillRect(sx + 34, base - 166, 42, 42); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(sx + 50, base - 160, 10, 28);
        } else if (set.feat === 'store') {
          c.fillStyle = '#111'; c.fillRect(sx, base - 230, 220, 230);
          c.strokeStyle = '#333'; for (let k = 0; k < 14; k++) { c.beginPath(); c.moveTo(sx, base - 230 + k * 16); c.lineTo(sx + 220, base - 230 + k * 16); c.stroke(); }
          const names = ['NOVELTY BARN', 'GOODIE RECORDS', 'BOOK NOOK', 'TOYS-N-THINGS', 'ORANGE JULIA', 'RADIO HUT'];
          c.fillStyle = ['#f0f', '#0ff', '#ff0', '#f44'][m(4)]; c.font = 'bold 18px Verdana'; c.fillText(names[m(names.length)].replace(/./g, (ch, k) => (warp > .5 && k % 3 === 1) ? '\u2588' : ch), sx + 10, base - 240);
        } else if (set.feat === 'rail') {
          c.fillStyle = set.trim; c.fillRect(sx, base - 70, 200, 6); for (let k = 0; k < 200; k += 20) c.fillRect(sx + k, base - 70, 4, 70);
        } else if (set.feat === 'tree') {
          c.fillStyle = '#2a1a0a'; c.fillRect(sx + 40, base - 300, 26, 300);
          c.fillStyle = m(2) ? '#1d6a22' : '#2e8a2a';
          for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(sx + 53 + Math.sin(k * 2.1) * 60, base - 300 + k * 20, 70, 26, Math.sin(k) * .5, 0, 7); c.fill(); }
          c.fillStyle = '#3a9a30'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(sx + k * 40, base - 20, 30, 50, -.4 + k * .2, 0, 7); c.fill(); }
        } else if (set.feat === 'house') {
          c.fillStyle = '#4a4038'; c.fillRect(sx, base - 180, 200, 180);
          c.fillStyle = '#2a2420'; c.beginPath(); c.moveTo(sx - 10, base - 180); c.lineTo(sx + 100, base - 260); c.lineTo(sx + 210, base - 180); c.fill();
          c.fillStyle = m(3) ? '#e8c070' : '#222'; c.fillRect(sx + 30, base - 140, 40, 40); c.fillRect(sx + 130, base - 140, 40, 40);
          c.fillStyle = '#fff'; c.font = '14px Georgia'; c.fillText(String(1986 - i * 2), sx + 80, base - 60);
        }
      }

      function drawAndy(c, x, y, ph, kidPixel) {
        c.save(); c.translate(x, y);
        const sw = Math.sin(ph), sw2 = Math.sin(ph + Math.PI);
        c.lineCap = 'round';
        const limb = (x0, y0, a, l, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.sin(a) * l, y0 + Math.cos(a) * l); c.stroke(); };
        const leg = A.ground ? .9 : .5;
        limb(0, -46, sw * leg, 46, '#223', 10); limb(0, -46, sw2 * leg, 46, '#334', 10);
        c.fillStyle = kidPixel ? '#d03030' : '#b03a2a'; c.fillRect(-12, -96, 24, 52);
        c.fillStyle = '#e8e0d0'; for (let k = 0; k < 3; k++) c.fillRect(-12, -88 + k * 16, 24, 5);
        limb(0, -90, sw2 * .9, 40, '#c8957a', 8); limb(0, -90, sw * .9, 40, '#b8856a', 8);
        c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(4, -112, 17, 0, 7); c.fill();
        c.fillStyle = '#d9a98a'; c.beginPath(); c.arc(8, -108, 13, 0, 7); c.fill();
        c.restore();
      }

      function drawTall(c, x, base, s = 1) {
        c.fillStyle = '#08080a'; c.fillRect(x - 14 * s, base - 250 * s, 28 * s, 250 * s);
        c.fillRect(x - 20 * s, base - 236 * s, 40 * s, 110 * s);
        c.fillStyle = '#f2ede4'; c.beginPath(); c.ellipse(x, base - 262 * s, 11 * s, 17 * s, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.fillRect(x - 2 * s, base - 236 * s, 4 * s, 40 * s);
      }

      function world(c) {
        const cam = A.x - 300;
        c.fillStyle = set.sky; c.fillRect(0, 0, W, H);
        // far wall
        c.fillStyle = set.wall; c.fillRect(0, 60, W, 340);
        c.fillStyle = set.wall2;
        const p1 = (cam * .6) % 64; for (let x = -p1; x < W; x += 64) c.fillRect(x, 60, 24, 340);
        // the hall stretches: features get closer together the further you run
        const spacing = lerp(320, 180, warp);
        const first = Math.floor(cam / spacing);
        for (let i = first - 1; i < first + W / spacing + 2; i++) drawFeature(c, i * spacing - cam + 40, i);
        // tall men in the background, watching, always facing you
        if (warp > .45 || o.tallEarly) for (let i = Math.floor(cam / 900); i < cam / 900 + 3; i++) { const tx = i * 900 + 500 - cam * .9; if (i % 2 === 0) drawTall(c, tx, 400, .7); }
        // floor
        c.fillStyle = set.floor; c.fillRect(0, 400, W, H - 400);
        c.fillStyle = set.trim; c.fillRect(0, 396, W, 6);
        c.fillStyle = 'rgba(0,0,0,.18)'; const fp = cam % 80; for (let x = -fp; x < W; x += 80) c.fillRect(x, 402, 3, H);
        // ceiling lights
        c.fillStyle = set.light; const lp = (cam * .8) % 300; for (let x = -lp; x < W + 300; x += 300) { c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 60, 60); c.lineTo(x + 160, 400); c.lineTo(x - 100, 400); c.fill(); }
        // things
        for (const th of things) {
          const sx = th.x - cam; if (sx < -100 || sx > W + 100) continue;
          if (th.kind === 'obst') {
            if (warp > .5) { c.fillStyle = '#c84c0c'; c.fillRect(sx, 400 - th.h, 44, th.h); c.fillStyle = '#000'; for (let k = 0; k < th.h; k += 11) c.fillRect(sx, 400 - th.h + k, 44, 2); c.fillRect(sx + 21, 400 - th.h, 2, th.h); }
            else { c.fillStyle = '#5a4a3a'; c.fillRect(sx, 400 - th.h, 50, th.h); c.fillStyle = '#3a2a1a'; c.fillRect(sx + 6, 400 - th.h + 6, 38, 4); c.fillStyle = '#222'; c.beginPath(); c.arc(sx + 10, 400, 7, 0, 7); c.arc(sx + 40, 400, 7, 0, 7); c.fill(); }
          } else if (th.kind === 'mem' && !th.got) {
            const bob = Math.sin(t * 3 + th.x) * 8;
            if (warp > .5) { c.fillStyle = '#f8b800'; c.fillRect(sx - 10, th.y + bob - 14, 20, 28); c.fillStyle = '#fff'; c.fillRect(sx - 4, th.y + bob - 8, 8, 16); }
            else { c.save(); c.translate(sx, th.y + bob); c.rotate(Math.sin(t + th.x) * .3); c.fillStyle = '#f2efe6'; c.fillRect(-18, -22, 36, 42); c.fillStyle = '#8a7a6a'; c.fillRect(-14, -18, 28, 26); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -6, 6, 0, 7); c.fill(); c.restore(); }
          }
        }
        // the one who keeps pace behind you
        if (t > (o.followAt || 9)) drawTall(c, 90 + Math.sin(t * .7) * 10, 400, 1);
        drawAndy(c, 300, 400 + A.y, A.phase, warp > .5);
      }

      function hud(c) {
        const a = clamp((warp - .4) * 3, 0, 1); if (a <= 0) return;
        c.globalAlpha = a; c.font = '22px "Courier New", monospace'; c.fillStyle = '#fff';
        c.fillText('1P ANDY', 30, 40); c.fillText('MEMORIES ' + String(collected).padStart(2, '0'), 300, 40);
        c.fillText('TIME ' + String(Math.max(0, 86 - (t | 0))).padStart(3, '0'), 640, 40);
        c.fillStyle = '#f8b800'; c.fillText(set.name, 30, 70);
        c.globalAlpha = 1;
      }

      let last = performance.now(), raf;
      function frame(now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
        // input: hold to run slowly; alternate ← → to really run
        const k = TW.keys;
        let push = 0;
        if (k.ArrowRight || k.d) push = .35;
        if (TW.consume('ArrowLeft') || TW.consume('a')) { if (lastSide !== 'L') { push += 3.2; lastSide = 'L'; } }
        if (TW.consume('ArrowRight') || TW.consume('d')) { if (lastSide !== 'R') { push += 3.2; lastSide = 'R'; } }
        if (A.stumble > 0) { A.stumble -= dt; push = 0; }
        // the dream drags at your legs
        A.vx = A.vx * .94 + push * (o.drag || 1) * 1.1;
        A.vx = Math.min(A.vx, 15);
        A.x += A.vx; A.phase += A.vx * .06 + .02;
        if ((TW.consume('ArrowUp') || TW.consume(' ') || TW.consume('w')) && A.ground) { A.vy = -15; A.ground = false; AU.sfx('jump'); }
        if (!A.ground) { A.vy += .8; A.y += A.vy; if (A.y >= 0) { A.y = 0; A.vy = 0; A.ground = true; AU.sfx('thump'); } }
        if (A.vx > 2 && A.ground && Math.sin(A.phase) > .97) AU.sfx('thump');
        for (const th of things) {
          const dx = th.x - A.x;
          if (th.kind === 'obst' && dx > -40 && dx < 30 && -A.y < th.h - 6 && !th.hit) { th.hit = true; A.vx = 0; A.stumble = .7; shake = 14; AU.sfx('hit'); }
          if (th.kind === 'mem' && !th.got && Math.abs(dx) < 34 && Math.abs((400 + A.y - 100) - th.y) < 90) {
            th.got = true; collected++; flash = .4; AU.sfx(warp > .5 ? 'pickup' : 'bell');
            caption = '<span class="mem">' + mems[mi++ % mems.length] + '</span>'; capT = 3.2;
          }
        }
        const prog = clamp(A.x / goal, 0, 1);
        warp = clamp(o.warpFrom == null ? prog * 1.25 - .1 : o.warpFrom + prog * (1 - o.warpFrom), 0, 1);
        while (lines.length && prog >= lines[0][0]) { caption = lines.shift()[1]; capT = 4.5; AU.sfx('type'); }
        capT -= dt;

        // render at falling resolution: the world loses detail as it turns into a game
        const res = lerp(1, .16, Math.pow(warp, .9));
        const ow = Math.max(80, (W * res) | 0), oh = Math.max(45, (H * res) | 0);
        if (off.width !== ow || off.height !== oh) { off.width = ow; off.height = oh; }
        og.setTransform(ow / W, 0, 0, oh / H, 0, 0);
        og.filter = warp < .2 ? `blur(${(1 - warp * 5) * 1.6}px)` : 'none';
        if (shake) { og.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake = Math.max(0, shake - 1); }
        world(og);
        og.filter = 'none'; og.setTransform(1, 0, 0, 1, 0, 0);
        if (warp > .45) quantize(og, ow, oh, warp > .8 ? 3 : 4);
        g.imageSmoothingEnabled = warp < .15;
        g.drawImage(off, 0, 0, W, H);
        // film when it's still "real"
        if (warp < .4) { g.fillStyle = `rgba(30,10,0,${.3 - warp * .7})`; g.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(Math.random() * W, 0, 1, H); } }
        hud(g);
        if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash})`; g.fillRect(0, 0, W, H); flash -= dt; }
        if (capT > 0 && caption) {
          g.globalAlpha = clamp(capT, 0, 1);
          g.font = (warp > .5 ? '26px "Courier New", monospace' : 'italic 30px Georgia, serif'); g.textAlign = 'center';
          g.fillStyle = '#000'; g.fillText(caption.replace(/<[^>]+>/g, ''), W / 2 + 2, H - 52 + 2);
          g.fillStyle = '#fff'; g.fillText(caption.replace(/<[^>]+>/g, ''), W / 2, H - 52);
          g.textAlign = 'left'; g.globalAlpha = 1;
        }
        if (hint && t < 7) { g.font = '16px "Courier New"'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText('RUN: tap \u2190 \u2192 \u2190 \u2192   JUMP: \u2191 / SPACE', 30, H - 16); }
        if (A.x >= goal || (o.time && t > o.time)) {
          done = true; removeEventListener('resize', fit);
          AU.sfx('static');
          resolve({ collected });
          return;
        }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    });
  }
  return { run };
})();
