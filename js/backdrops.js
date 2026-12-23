/* backdrops.js — what lies behind the papers when Andy isn't in a room: a cork board, a table, rain on a window,
   the pills, the red dark, the gold. Painted at 1280x720. Each is (g, w, h, t, opts) and draws a whole frame. */
'use strict';
TW.Backdrops = (() => {
  const W = 1280, H = 720, TAU = Math.PI * 2, made = {};
  const layer = (key, fn, w = W, h = H) => { if (!made[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); made[key] = c; } return made[key]; };
  const edges = (g, k, c = '0,0,0') => { const q = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .62); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(1, `rgba(${c},${k})`); g.fillStyle = q; g.fillRect(0, 0, W, H); };
  const soft = (rgb, r) => layer('s' + rgb + r, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(.5, `rgba(${rgb},.35)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, w, w); }, r * 2, r * 2);

  const cork = g => g.drawImage(layer('cork', q => {
    const R = TW.seeded(8); q.fillStyle = '#93683c'; q.fillRect(0, 0, W, H);
    for (let i = 0; i < 15000; i++) { const x = R() * W, y = R() * H, a = 1 + R() * 5, k = R(); q.fillStyle = k < .4 ? `rgba(66,38,16,${.15 + R() * .4})` : k < .8 ? `rgba(206,160,104,${.12 + R() * .4})` : `rgba(140,92,48,.6)`; q.beginPath(); q.ellipse(x, y, a, a * (.4 + R() * .6), R() * 3, 0, 7); q.fill(); if (k < .12) { q.fillStyle = 'rgba(240,206,156,.25)'; q.fillRect(x - a * .5, y + a * .5, a, 1); } }
    for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H; q.fillStyle = 'rgba(20,10,4,.75)'; q.beginPath(); q.arc(x, y, 1.6, 0, 7); q.fill(); q.fillStyle = 'rgba(240,200,150,.35)'; q.beginPath(); q.arc(x + .8, y + 1.4, 1.4, 0, 7); q.fill(); } // where other things were pinned
    for (const [x, y, w, h, r] of [[120, 90, 210, 150, -.04], [880, 380, 180, 240, .05], [560, 60, 150, 110, .02]]) { q.save(); q.translate(x, y); q.rotate(r); q.fillStyle = 'rgba(255,220,170,.07)'; q.fillRect(0, 0, w, h); q.restore(); }
    edges(q, .6, '24,12,4');
  }), 0, 0);

  const paper = (g, w, h, t, o) => g.drawImage(layer('paper' + (o.color || ''), q => {
    const R = TW.seeded(19); q.fillStyle = o.color || '#cfc5ab'; q.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { const x = R() * W, y = R() * H, a = R() * TAU, l = 3 + R() * 12; q.strokeStyle = R() < .5 ? 'rgba(90,66,34,.09)' : 'rgba(255,252,238,.16)'; q.lineWidth = .6 + R() * .7; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + .7) * l * 1.6, y + Math.sin(a + .7) * l * 1.6); q.stroke(); }
    for (const [x, d] of [[W / 3, 1], [W * 2 / 3, -1]]) { const s = q.createLinearGradient(x - 40, 0, x + 40, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(.49, `rgba(70,48,20,${d > 0 ? .13 : .02})`); s.addColorStop(.5, 'rgba(255,255,245,.35)'); s.addColorStop(.51, `rgba(70,48,20,${d > 0 ? .02 : .13})`); s.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = s; q.fillRect(x - 40, 0, 80, H); } // it was folded in three
    for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, r = 30 + R() * 130; q.globalAlpha = .05; q.drawImage(soft('110,74,26', 128), x - r, y - r, r * 2, r * 2); } q.globalAlpha = 1;
    q.save(); q.translate(1040, 560); q.lineWidth = 7; for (let i = 0; i < 60; i++) { q.strokeStyle = `rgba(96,56,18,${.05 + R() * .09})`; q.beginPath(); q.arc((R() - .5) * 3, (R() - .5) * 3, 84 + R() * 4, i * .11, i * .11 + .3 + R() * .3); q.stroke(); } q.restore(); // a cup
    edges(q, .34, '60,36,10');
  }), 0, 0);

  /* rain on a window at night, with streetlights a long way behind it */
  let drops = null, rainT = 0; const R0 = TW.seeded(3);
  const rain = (g, w, h, t) => {
    const dt = Math.min(.05, t > rainT ? t - rainT : t); rainT = t; // t starts again from zero with each new scene
    g.drawImage(layer('rain', q => {
      const s = q.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#05080d'); s.addColorStop(.6, '#0c141d'); s.addColorStop(1, '#0a0d10'); q.fillStyle = s; q.fillRect(0, 0, W, H); const R = TW.seeded(44); q.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 34; i++) { const x = R() * W, y = H * .42 + R() * H * .3, r = 14 + R() * 52, c = ['255,176,92', '255,206,140', '190,214,255', '255,84,60'][R() * 4 | 0]; q.fillStyle = `rgba(${c},${.05 + R() * .13})`; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.strokeStyle = `rgba(${c},.08)`; q.lineWidth = 2; q.stroke(); }
      q.globalCompositeOperation = 'source-over'; edges(q, .6);
    }), 0, 0);
    if (!drops) drops = [...Array(230)].map(() => ({ x: R0() * W, y: R0() * H, r: 1.4 + Math.pow(R0(), 3) * 8, v: 0, w: R0() * 9 }));
    for (const d of drops) {
      const run = d.r > 5; if (run) { d.w -= dt; if (d.w < 0) { d.v = 60 + d.r * 24; if (Math.random() < 1.8 * dt) { d.v = 0; d.w = Math.random() * 3; } } else d.v = 0; d.y += d.v * dt; d.x += d.v ? Math.sin(d.y * .05 + d.r) * 21 * dt : 0; if (d.y > H + 20) { d.y = -20; d.x = Math.random() * W; d.w = Math.random() * 6; } }
      if (d.v) { const s = g.createLinearGradient(0, d.y - 130, 0, d.y); s.addColorStop(0, 'rgba(190,212,236,0)'); s.addColorStop(1, 'rgba(190,212,236,.16)'); g.fillStyle = s; g.fillRect(d.x - d.r * .6, d.y - 130, d.r * 1.2, 130); }
      const l = d.v ? 1.5 : 1.12; g.fillStyle = 'rgba(8,12,18,.6)'; g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * l, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(214,226,240,.4)'; g.beginPath(); g.ellipse(d.x, d.y + d.r * .42 * l, d.r * .72, d.r * .4, 0, 0, 7); g.fill(); if (d.r > 2.5) { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(d.x - d.r * .3, d.y - d.r * .42 * l, d.r * .17, 0, 7); g.fill(); }
    }
  };

  /* one more each time you look */
  const KIND = [['#f7f5ec', 0], ['#e9a4b4', 1], ['#ffdf82', 2], ['#bcd4f8', 1]];
  const pill = (c, k) => layer('pill' + c + k, (g, w) => {
    g.translate(w / 2, w / 2); g.save(); g.shadowColor = 'rgba(30,30,24,.55)'; g.shadowBlur = 16; g.shadowOffsetX = 7; g.shadowOffsetY = 10; g.fillStyle = c; g.beginPath(); if (k === 1) g.roundRect(-46, -17, 92, 34, 17); else g.arc(0, 0, k ? 24 : 28, 0, 7); g.fill(); g.restore();
    g.save(); g.beginPath(); if (k === 1) g.roundRect(-46, -17, 92, 34, 17); else g.arc(0, 0, k ? 24 : 28, 0, 7); g.clip(); if (k === 1) { g.fillStyle = '#f8f6f0'; g.fillRect(0, -20, 50, 40); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-1, -20, 2, 40); }
    const s = g.createLinearGradient(-20, -26, 16, 28); s.addColorStop(0, 'rgba(255,255,255,.75)'); s.addColorStop(.35, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(60,40,40,.34)'); g.fillStyle = s; g.fillRect(-60, -60, 120, 120); if (k !== 1) { g.strokeStyle = 'rgba(80,70,60,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, 0); g.lineTo(30, 0); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-30, 2.5); g.lineTo(30, 2.5); g.stroke(); } g.restore();
  }, 140, 140);
  const pills = (g, w, h, t) => {
    g.drawImage(layer('counter', q => { const R = TW.seeded(2), s = q.createLinearGradient(0, 0, W, H); s.addColorStop(0, '#d3d6d0'); s.addColorStop(1, '#a5aaa6'); q.fillStyle = s; q.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { q.fillStyle = ['rgba(90,96,92,.22)', 'rgba(255,255,255,.35)', 'rgba(160,140,110,.25)'][i % 3]; q.beginPath(); q.arc(R() * W, R() * H, .6 + R() * 1.8, 0, 7); q.fill(); } edges(q, .55, '20,26,24'); }), 0, 0);
    const R = TW.seeded(77), n = Math.min(120, 5 + t * 2.4); for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, a = R() * TAU, [c, k] = KIND[R() * 4 | 0], q = Math.min(1, (n - i) * .9), z = 1 + (1 - q) * .8; g.save(); g.globalAlpha = q; g.translate(x, y - (1 - q) * 60); g.rotate(a); g.scale(z, z); g.drawImage(pill(c, k), -70, -70); g.restore(); }
  };

  /* asleep */
  const dark = (g, w, h, t, o) => {
    g.fillStyle = '#030001'; g.fillRect(0, 0, W, H); const r = o.r || 120, s = soft(`${r},${r * .04 | 0},${r * .05 | 0}`, 256); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const q = 330 + i * 46 + Math.sin(t * .5 + i) * 60, x = W / 2 + Math.sin(t * .23 + i * 1.7) * 430, y = H / 2 + Math.cos(t * .31 + i * 2.1) * 210; g.globalAlpha = .13 + Math.sin(t * .8 + i * 2) * .05; g.drawImage(s, x - q, y - q * .7, q * 2, q * 1.4); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; edges(g, .9);
  };

  /* the Golden Kingdom */
  const gold = (g, w, h, t) => {
    g.drawImage(layer('gold', q => { const s = q.createRadialGradient(W / 2, H * .3, 10, W / 2, H * .3, W * .72); s.addColorStop(0, '#fffbe6'); s.addColorStop(.14, '#ffe9a0'); s.addColorStop(.42, '#d8962a'); s.addColorStop(.75, '#5a3206'); s.addColorStop(1, '#170a00'); q.fillStyle = s; q.fillRect(0, 0, W, H); }), 0, 0);
    g.save(); g.translate(W / 2, H * .3); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + t * .02 * (i % 2 ? 1 : -1), b = .025 + Math.sin(i * 7.3 + t * .4) * .014, s = g.createRadialGradient(0, 0, 30, 0, 0, 820); s.addColorStop(0, 'rgba(255,240,190,.17)'); s.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = s; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - b) * 900, Math.sin(a - b) * 900); g.lineTo(Math.cos(a + b) * 900, Math.sin(a + b) * 900); g.fill(); }
    for (let k = 0; k < 4; k++) { const n = 34 + k * 14, rx = 150 + k * 125, ry = rx * .3; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * (.05 - k * .008) * (k % 2 ? -1 : 1), x = Math.cos(a) * rx, y = Math.sin(a) * ry + k * 34, z = (3 + k * 1.6) * (1 + Math.sin(a) * .35); g.fillStyle = `rgba(255,246,214,${.5 - k * .09})`; g.beginPath(); g.arc(x, y - z * 1.7, z * .5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y - z); g.lineTo(x + z * .7, y + z * 2.2); g.lineTo(x - z * .7, y + z * 2.2); g.fill(); g.beginPath(); g.moveTo(x, y - z * .6); g.quadraticCurveTo(x + z * 2.4, y - z * 2.6, x + z * 2, y + z); g.quadraticCurveTo(x, y + z * .4, x - z * 2, y + z); g.quadraticCurveTo(x - z * 2.4, y - z * 2.6, x, y - z * .6); g.fill(); } } // they go round it. rank after rank.
    g.restore();
    const c = soft('255,226,160', 256); for (let i = 0; i < 12; i++) { const x = ((i * 223 + t * (6 + i % 4 * 3)) % (W + 600)) - 300, y = H * .84 + (i % 3) * 44, r = 190 + (i % 4) * 50; g.globalAlpha = .2; g.drawImage(c, x - r, y - r * .4, r * 2, r * .8); } g.globalAlpha = 1; edges(g, .45, '30,12,0');
  };
  return { W, H, draw: { cork, paper, rain, pills, void: dark, gold }, still: { cork: 1, paper: 1 } };
})();
