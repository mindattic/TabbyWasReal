/* vignettes.js — small scenes from the year after, painted live on one canvas over the page.
   Some only play. In the others there is one thing to do: hold (mouse, finger, any key, A). Nothing can be missed or failed,
   and if nobody holds, it happens anyway, slowly.
   Nothing that is only in the glass is ever mentioned in the text, and nobody has a face. */
'use strict';
TW.Vig = (() => {
  const { clamp } = TW, PI = Math.PI, ease = q => q * q * (3 - 2 * q), mix = (a, b, q) => a + (b - a) * q;
  let cur = null;
  const blob = (g, x, y, a, b, t = 0) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); };
  const path = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
  const round = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const wash = (g, a, y0, b, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };

  /* a girl on a bus seat, facing away from us toward the far window. o: { coat, hair, tails, w } */
  function rider(g, x, y, k, o, t) {
    g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
    const sway = Math.sin(t * 1.7 + (o.p || 0)) * 1.4; g.rotate(sway * .006);
    g.strokeStyle = o.leg || '#c9a184'; g.lineWidth = 17; for (const s of [-1, 1]) { path(g, [s * 16 + 24, 58], [s * 16 + 62, 70], [s * 16 + 64 + Math.sin(t * 2.1 + s + (o.p || 0)) * 7, 122]); g.stroke(); }
    g.fillStyle = '#e8e4da'; for (const s of [-1, 1]) blob(g, s * 16 + 70 + Math.sin(t * 2.1 + s + (o.p || 0)) * 7, 128, 15, 8);
    g.fillStyle = wash(g, o.coat, -60, o.coat2, 80); g.beginPath(); g.moveTo(-26, -46); g.quadraticCurveTo(0, -62, 28, -46); g.quadraticCurveTo(46, 10, 60, 66); g.lineTo(-40, 72); g.quadraticCurveTo(-44, 0, -26, -46); g.fill();
    g.strokeStyle = o.coat2; g.lineWidth = 17; path(g, [18, -34], [40, 8], [58 + (o.hand || 0), 34]); g.stroke(); g.fillStyle = '#d3a98b'; blob(g, 62 + (o.hand || 0), 36, 8, 7);
    g.fillStyle = '#c99f82'; g.fillRect(-8, -66, 18, 18); g.fillStyle = o.hair; blob(g, 2, -88, 30, 33);
    if (o.tails) { for (const s of [-1, 1]) { blob(g, s * 31 + 2, -76 + Math.sin(t * 1.7) * 1.5, 10, 23, -s * .35); } g.fillStyle = '#e25a93'; for (const s of [-1, 1]) blob(g, s * 27 + 2, -94, 5, 5); }
    else { blob(g, -20, -62, 12, 30, .3); g.fillStyle = '#f0d060'; blob(g, -14, -88, 6, 5); }
    g.restore();
  }
  const MAYA = { coat: '#4d7fa8', coat2: '#2e5273', hair: '#2b1c14', p: 0 }, HER = { coat: '#cf6f98', coat2: '#93425f', hair: '#6d482b', tails: true, p: 2 };
  function bench(g, x, y, w) {
    g.fillStyle = '#1c2a22'; round(g, x - w / 2 - 6, y - 112, w + 12, 200, 16); g.fill(); g.fillStyle = wash(g, '#46664f', y - 110, '#2a4032', y + 60); round(g, x - w / 2, y - 106, w, 170, 14); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { path(g, [x - w / 2 + w * i / 6, y - 98], [x - w / 2 + w * i / 6, y + 54]); g.stroke(); }
    g.fillStyle = wash(g, '#547a60', y + 50, '#2c4535', y + 96); round(g, x - w / 2 - 8, y + 50, w + 24, 44, 12); g.fill();
  }
  function street(g, t) { // what goes by outside, late in the day
    g.fillStyle = wash(g, '#68708c', -420, '#d59a74', 120); g.fillRect(-1500, -900, 3000, 1100); g.fillStyle = '#4a4650'; g.fillRect(-1500, 120, 3000, 900);
    const run = (gap, v, f) => { const o = (t * v) % gap; for (let i = Math.floor(-1300 / gap); i < 1300 / gap; i++) { const n = i + Math.floor(t * v / gap); f(i * gap - o + gap, Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1); } };
    run(270, 90, (x, r) => { g.fillStyle = `rgb(${72 + r * 30 | 0},${62 + r * 18 | 0},${72 + r * 14 | 0})`; g.fillRect(x - 85, -20 - r * 40, 170, 160 + r * 40); path(g, [x - 100, -18 - r * 40], [x, -92 - r * 50], [x + 100, -18 - r * 40]); g.fillStyle = '#3f3843'; g.fill(); if (r > .35) { g.fillStyle = 'rgba(255,214,140,.85)'; g.fillRect(x - 40, 26 - r * 20, 26, 32); } });
    run(420, 330, (x, r) => { g.fillStyle = '#2b2730'; g.fillRect(x, -420, 13, 640); g.fillStyle = 'rgba(48,40,46,.9)'; blob(g, x + 130 + r * 60, -120, 90, 130); g.fillRect(x + 124 + r * 60, -20, 14, 220); });
  }
  const frame = (g, x, y, w, h, r, col, light) => { // everything but a hole, so the view sits behind it
    g.fillStyle = col; g.beginPath(); g.rect(-1600, -1600, 3200, 3200); g.moveTo(x + r, y); g.arcTo(x, y, x, y + h, r); g.arcTo(x, y + h, x + w, y + h, r); g.arcTo(x + w, y + h, x + w, y, r); g.arcTo(x + w, y, x, y, r); g.closePath(); g.fill('evenodd');
    g.strokeStyle = light; g.lineWidth = 9; round(g, x, y, w, h, r); g.stroke();
  };

  // the black cabinet from the front: the screen, the drips, the coin door
  function cabinet(g, q, t, fits, st = {}) {
    const lit = fits && q >= 1; g.fillStyle = '#0d0c0b'; g.fillRect(-1600, -1600, 3200, 3200); g.fillStyle = '#191613'; g.fillRect(-1600, 300, 3200, 1400);
    g.fillStyle = '#c9c2b2'; for (const s of [-1, 1]) { g.globalAlpha = .13; round(g, s * 470 - 120, -230, 240, 540, 70); g.fill(); } g.globalAlpha = 1; // the others, under their sheets
    g.fillStyle = '#060606'; round(g, -210, -330, 420, 680, 14); g.fill(); g.strokeStyle = '#1d1d1f'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = '#151517'; g.lineCap = 'round'; for (let i = 0; i < 17; i++) { const x = -196 + i * 24.5, l = 30 + (i * 53) % 130; g.lineWidth = 3 + i % 3; path(g, [x, -320], [x, -320 + l]); g.stroke(); path(g, [x + 9, 118], [x + 9, 118 + l * .8]); g.stroke(); }
    const w = 300, h = 236, x = -150, y = -268, on = clamp(fits ? 1 : t / 2.2, 0, 1), a = on * (.92 + .08 * Math.sin(t * 31)); // the tube warms up
    g.save(); round(g, x, y, w, h, 20); g.clip(); g.fillStyle = '#020304'; g.fillRect(x, y, w, h); g.globalAlpha = a;
    const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#fcd868'); s.addColorStop(.34, '#b06a50'); s.addColorStop(1, '#0a0a3c'); g.fillStyle = s; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,244,200,.17)'; for (let i = 0; i < 11; i++) { const b = i / 11 * PI + t * .05; path(g, [0, y - 10], [Math.cos(b) * 420, y + Math.sin(b) * 420], [Math.cos(b + .12) * 420, y + Math.sin(b + .12) * 420]); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 6; i++) blob(g, x + ((i * 91 + t * (9 + i * 3)) % (w + 120)) - 60, y + 186 + (i % 3) * 18, 56, 13);
    const word = (tx, ty, z, c) => { g.font = `bold ${z}px Impact, "Arial Black", sans-serif`; g.textAlign = 'center'; g.fillStyle = '#500010'; g.fillText(tx, 2, ty + 2); g.fillStyle = c; g.fillText(tx, 0, ty); };
    word('ВОСХИЩЕНИЕ', y + 84, 42, '#f83800'); word('НАЛЁТЧИКИ', y + 126, 42, '#fcfcfc'); if (lit) word('КРЕДИТ 9', y + 178, 22, '#f8b800'); else if ((t * 1.6 | 0) & 1) word('ОПУСТИТЕ МОНЕТУ', y + 168, 19, '#fcfcfc'); if (!lit) word('15 КОП.', y + 200, 18, '#f8b800'); else if ((t * 2 | 0) & 1) word('2 ИГРОКА', y + 206, 19, '#f878f8');
    g.globalAlpha = .16; g.fillStyle = '#000'; for (let i = 0; i < h; i += 4) g.fillRect(x, y + i, w, 2); g.restore();
    const gl = g.createRadialGradient(0, -130, 90, 0, -100, 520); gl.addColorStop(0, `rgba(255,190,110,${.2 * a})`); gl.addColorStop(1, 'rgba(255,190,110,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gl; g.fillRect(-700, -640, 1400, 1200); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#101011'; path(g, [-222, -8], [222, -8], [246, 74], [-246, 74]); g.fill(); for (const px of [-120, 70]) { g.fillStyle = '#28282b'; blob(g, px, 34, 17, 8); g.fillStyle = '#070707'; g.fillRect(px - 4, -4, 8, 36); blob(g, px, -8, 13, 13); g.fillStyle = '#2a2a2d'; blob(g, px + 52, 36, 13, 7); } // two of everything
    g.fillStyle = '#0c0c0d'; round(g, -92, 112, 184, 170, 8); g.fill(); g.strokeStyle = '#26262a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2b2b2f'; round(g, -20, 132, 40, 58, 5); g.fill(); g.fillStyle = '#000'; g.fillRect(-2.5, 141, 5, 39); g.fillStyle = '#000'; round(g, -34, 222, 68, 40, 6); g.fill(); g.strokeStyle = '#34343a'; g.stroke();
    // the coin, held edge-on to the slot
    const sil = c => { g.fillStyle = c; }, near = ease(clamp(q / .55, 0, 1)), jam = !fits && q > .55 ? Math.sin(t * 34) * 2.2 : 0, r = fits ? 18.6 : 23;
    if (!(fits && q > .92)) { const cx = mix(86, fits ? 0 : 7, near) + jam, cy = mix(214, 160, near), sq = mix(.85, .15, near), sink = fits ? ease(clamp((q - .55) / .37, 0, 1)) : 0;
      g.save(); g.beginPath(); g.rect(-600, -600, 1200, 1200); g.clip(); g.globalAlpha = 1 - sink; sil('#6f7276'); blob(g, cx + 2, cy + 1, r * sq + 1.5, r); sil('#b9bdc2'); blob(g, cx, cy, r * sq, r); g.strokeStyle = 'rgba(60,62,66,.6)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, r * sq * .8, r * .8, 0, 0, 7); g.stroke(); g.globalAlpha = 1; g.restore();
      g.fillStyle = '#c79a7d'; const o = sink * 6; g.save(); g.translate(cx + r * sq + 7 + o, cy + 4); g.rotate(-.55); round(g, -7, -11, 66, 21, 10); g.fill(); g.fillStyle = '#b98a6d'; round(g, -2, 8, 76, 23, 11); g.fill(); g.fillStyle = '#e6c9b4'; blob(g, 2, -3, 6, 6); g.fillStyle = '#39414f'; round(g, 52, -22, 210, 74, 20); g.fill(); g.restore(); }
  }
  // plaster in a jar lid, under a desk lamp
  function mould(g, q, t, metal, st) {
    g.fillStyle = '#4a3626'; g.fillRect(-1600, -1600, 3200, 3200); g.strokeStyle = 'rgba(20,12,6,.3)'; g.lineWidth = 3; for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(-1600, i * 58); g.bezierCurveTo(-500, i * 58 + 20, 400, i * 58 - 22, 1600, i * 58 + 8); g.stroke(); }
    const L = g.createRadialGradient(-60, -60, 40, -60, -40, 620); L.addColorStop(0, 'rgba(255,226,160,.5)'); L.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = L; g.fillRect(-1600, -1600, 3200, 3200);
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(g, 12, 34, 232, 226); g.fillStyle = '#a58a3f'; blob(g, 0, 20, 226, 220); g.fillStyle = '#cfae59'; blob(g, 0, 16, 220, 213); g.fillStyle = '#e9e4d8'; blob(g, 0, 16, 204, 198); g.fillStyle = 'rgba(120,110,90,.2)'; for (let i = 0; i < 46; i++) blob(g, Math.cos(i * 2.4) * (130 + i * 1.4), 16 + Math.sin(i * 2.4) * (126 + i * 1.4), 2 + i % 3, 2 + i % 2);
    const R = 108; g.fillStyle = '#a39b8a'; blob(g, 0, 14, R + 3, R + 3); g.fillStyle = '#c9c2b2'; blob(g, 0, 18, R, R); // the hollow
    const face = (c, r) => { g.fillStyle = g.strokeStyle = c; g.save(); g.translate(0, 18); g.scale(-r / 108, r / 108); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.stroke(); g.textAlign = 'center'; g.font = 'bold 86px Georgia'; g.fillText('15', 0, 16); g.font = 'bold 21px Georgia'; g.fillText('КОПЕЕК', 0, 42); g.fillText('1961', 0, 70); g.restore(); }; // backwards, the way a mould is
    face('rgba(110,102,86,.75)', R);
    const f = ease(q), set = metal ? 0 : clamp((st.after || 0) / 3.4, 0, 1), r = R * f * (1 - .085 * ease(set));
    if (f > 0) { if (metal) { const m = g.createLinearGradient(-R, -R, R, R); m.addColorStop(0, '#8b9097'); m.addColorStop(.42 + Math.sin(t * .8) * .06, '#f4f6f8'); m.addColorStop(.6, '#a2a7ad'); m.addColorStop(1, '#6d7278'); g.fillStyle = m; } else g.fillStyle = `rgba(${mix(250, 214, set)},${mix(250, 206, set)},${mix(246, 176, set)},${mix(.96, .5, set)})`; blob(g, 0, 18, r, r); if (q >= 1) face(metal ? 'rgba(70,74,80,.6)' : `rgba(110,102,86,${.5 * set})`, r); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 18, Math.max(1, r - 5), 3.5, 4.5); g.stroke(); }
    if (q > 0 && q < 1) { g.strokeStyle = metal ? '#dfe3e7' : '#fbfaf5'; g.lineCap = 'round'; g.lineWidth = 9 + Math.sin(t * 17) * 1.5; path(g, [70, -230], [6, 14]); g.stroke(); }
    if (q < 1) { g.save(); g.translate(78, -248); g.rotate(q > 0 ? -.5 : -.15); if (metal) { g.fillStyle = '#26262a'; round(g, 20, -16, 300, 24, 10); g.fill(); g.fillStyle = '#3b3b41'; blob(g, 0, 0, 74, 46); g.fillStyle = '#c9ced4'; blob(g, -4, 2, 58, 32); } else { g.fillStyle = '#f0ede4'; round(g, 4, -80, 96, 210, 20); g.fill(); g.fillStyle = '#2f62a8'; g.fillRect(4, -20, 96, 80); g.fillStyle = '#d9672f'; path(g, [4, 100], [-26, 20], [30, 60]); g.fill(); } g.restore(); }
  }

  const SCENES = {
    /* leaving. the back window of the wagon. */
    wagon: { len: 13, draw(g, q, t) {
      const far = ease(clamp(q / .82, 0, 1)), k = mix(1.25, .1, Math.pow(far, .55)), bend = ease(clamp((q - .58) / .34, 0, 1)), hx = bend * 260, hy = -6;
      g.fillStyle = wash(g, '#aab4bd', -420, '#d9d6cb', 0); g.fillRect(-1600, -1000, 3200, 1010); g.fillStyle = '#6c7566'; g.fillRect(-1600, 0, 3200, 900);
      g.fillStyle = '#55565a'; path(g, [hx - 5, hy], [hx + 7, hy], [420, 900], [-420, 900]); g.fill(); g.strokeStyle = '#c9b45a'; g.lineWidth = 7; g.setLineDash([46, 60]); g.lineDashOffset = t * 210; path(g, [hx + 1, hy + 4], [0, 900]); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(hx, hy); g.scale(k, k); // the motel: one long wall of doors
      g.fillStyle = '#7d6a58'; g.fillRect(-560, -190, 900, 200); g.fillStyle = '#4c3e36'; g.fillRect(-585, -212, 950, 28); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-560, -184, 900, 26);
      for (let i = 0; i < 7; i++) { const x = -530 + i * 126, ours = i === 4; g.fillStyle = ours ? '#3f7d63' : '#41695a'; g.fillRect(x, -138, 46, 148); g.fillStyle = '#d8cfb4'; g.fillRect(x + 17, -118, 12, 9); g.fillStyle = '#23282c'; g.fillRect(x + 60, -124, 50, 66); g.fillStyle = 'rgba(214,190,140,.5)'; g.fillRect(x + 62, -122, 46, 62); }
      g.fillStyle = '#51463e'; g.fillRect(404, -330, 14, 340); g.fillStyle = '#b8483c'; round(g, 340, -420, 150, 104, 14); g.fill(); g.fillStyle = '#f2e6c4'; for (const y of [-392, -364, -340]) g.fillRect(362, y, 106 - (y + 392) * .8, 9); g.restore();
      const cover = ease(clamp((q - .7) / .24, 0, 1)); g.fillStyle = '#39452f'; for (let i = 0; i < 9; i++) { const x = hx + 460 - cover * 610 + i * 74, s = 66 + (i % 3) * 22; blob(g, x, hy - 28 - (i % 2) * 14, s, s * .72); } // trees
      frame(g, -330, -190, 660, 360, 54, '#17120f', '#3b2d22'); g.fillStyle = '#5b3f28'; g.fillRect(-1600, 214, 3200, 34); g.fillStyle = '#20180f'; g.fillRect(-1600, 248, 3200, 1400);
      const br = .5 + .5 * Math.sin(t * 1.25), br2 = .5 + .5 * Math.sin(t * 1.62 + 1.1), fog = (x, y, r, a) => { const f = g.createRadialGradient(x, y, 2, x, y, r); f.addColorStop(0, `rgba(238,242,244,${a})`); f.addColorStop(.6, `rgba(232,238,240,${a * .55})`); f.addColorStop(1, 'rgba(232,238,240,0)'); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
      g.save(); round(g, -326, -186, 652, 352, 50); g.clip(); fog(-40, 92, 84, .5 + br * .34); fog(118, 132, 52, .26 + br2 * .3); // breath on the glass
      g.fillStyle = 'rgba(236,240,242,.2)'; for (const s of [-1, 1]) { blob(g, -40 + s * 122, 78, 19, 22); for (let i = 0; i < 4; i++) blob(g, -40 + s * 122 - 16 + i * 11, 44 + Math.abs(i - 1.5) * 5, 5, 17); } g.restore();
      return q;
    } },
    /* Dad's office, the corner by the baseboard. */
    peel: { hold: 'peel it back', need: 3.6, len: 1.8, draw(g, q) {
      const c = TW.ART.wallpaper(q); g.fillStyle = '#7f6747'; g.fillRect(-1600, -1600, 3200, 3200); for (let x = -1598; x < 1600; x += 34 * 1.5) { g.fillStyle = '#6f583a'; g.fillRect(x + 1.5, -1600, 21, 3200); }
      g.save(); g.scale(1.5, 1.5); g.drawImage(c, 0, 0, c.width, 8, -230, -1200, c.width, 1004); g.drawImage(c, -230, -200); g.restore();
      g.fillStyle = wash(g, '#e6dcc6', 236, '#b8ab90', 330); g.fillRect(-1600, 236, 3200, 96); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-1600, 236, 3200, 5); g.fillStyle = '#6d5c44'; g.fillRect(-1600, 332, 3200, 1400);
    } },
    /* the front room. */
    mantel: { len: 6.5, draw(g, q, t) {
      g.translate(mix(130, -130, ease(q)), 30); g.fillStyle = '#b7a57e'; g.fillRect(-1700, -1700, 3400, 3400); g.fillStyle = 'rgba(120,95,55,.16)'; for (let x = -1700; x < 1700; x += 62) g.fillRect(x, -1700, 24, 3400);
      g.fillStyle = '#8b4f3a'; g.fillRect(-330, 40, 660, 420); g.strokeStyle = 'rgba(40,20,14,.45)'; g.lineWidth = 3; for (let r = 0; r < 14; r++) { path(g, [-330, 40 + r * 30], [330, 40 + r * 30]); g.stroke(); for (let c = 0; c < 8; c++) { const x = -330 + c * 80 + (r % 2) * 40; path(g, [x, 40 + r * 30], [x, 70 + r * 30]); g.stroke(); } }
      g.fillStyle = '#120d0b'; g.fillRect(-190, 150, 380, 330); g.fillStyle = wash(g, '#7a5332', 0, '#4a301c', 44); g.fillRect(-390, 0, 780, 44); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(-390, 0, 780, 5);
      const F = [[-352, 92, 118], [-268, 74, 96], [-196, 100, 128], [-108, 66, 86], [-50, 78, 104]];
      F.forEach(([x, w, h], i) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 7, -h + 5, w, h); g.fillStyle = ['#3a2a1c', '#8c7440', '#2c2320', '#8c7440', '#4d3524'][i]; g.fillRect(x, -h, w, h); g.fillStyle = '#c8b48f'; g.fillRect(x + 9, -h + 9, w - 18, h - 18); g.save(); g.beginPath(); g.rect(x + 9, -h + 9, w - 18, h - 18); g.clip(); // in each: people on the left of it
        for (let n = 0; n < (i === 2 ? 3 : i % 2 ? 1 : 2); n++) { const px = x + 24 + n * 19, s = n === 2 ? .7 : 1; g.fillStyle = ['#46546a', '#8a5a4a', '#5f7a56'][n]; blob(g, px, -6, 12 * s, h * .42 * s); g.fillStyle = '#5a4030'; blob(g, px, -h * .5 * s - 4, 8 * s, 9 * s); } g.restore(); });
      const d = g.createLinearGradient(40, 0, 380, 0); d.addColorStop(0, 'rgba(255,244,214,0)'); d.addColorStop(.5, 'rgba(255,244,214,.34)'); d.addColorStop(1, 'rgba(255,244,214,.1)'); g.fillStyle = d; g.fillRect(40, -260, 350, 262); // the clean half, in the sun
      g.fillStyle = 'rgba(90,70,40,.22)'; for (const [x, w, h] of [[92, 86, 112], [214, 74, 96]]) g.fillRect(x, -h - 46, w, h); // where the paper hasn't faded
      for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(255,250,230,.5)'; blob(g, 60 + (i * 71 + t * 9) % 320, -240 + (i * 47 + t * 6) % 236, 1.4, 1.4); }
    } },
    /* the back room. the quarter won't go; the coin will. */
    quarter: { w: 470, hold: 'try a quarter', need: 2.2, len: 1.6, draw(g, q, t) { cabinet(g, q, t, false); } },
    coin: { w: 470, hold: 'let go of it', need: 2.6, len: 3, draw(g, q, t, st) { cabinet(g, q, t, true, st); } },
    /* his desk in the dorm. */
    glue: { w: 540, hold: 'fill it', need: 3, len: 4, draw(g, q, t, st) { mould(g, q, t, false, st); } },
    pour: { w: 540, hold: 'pour it', need: 3, len: 4, draw(g, q, t, st) { mould(g, q, t, true, st); } },
    /* the school bus. he is looking out of his own window. */
    bus: { hold: 'turn around', need: 1.5, len: 6, back: true, draw(g, q, t, st) {
      const e = ease(q), W = 1500, bump = Math.sin(t * 7) * 1.2 + Math.sin(t * 2.3) * 1.6; g.translate(-e * W, bump); if (q > .95) st.seen = 1;
      if (e < .98) { // the glass
        g.save(); g.beginPath(); g.rect(-760, -1600, 1520, 3200); g.clip(); street(g, t);
        g.save(); round(g, -350, -260, 700, 440, 34); g.clip(); g.globalAlpha = .5; g.fillStyle = 'rgba(22,28,30,.42)'; g.fillRect(-400, -300, 800, 520); g.globalAlpha = .62; g.scale(-1, 1); bench(g, -10, 90, 330); // the other side of the bus, backwards, in the window
        rider(g, -96, 62, 1.02, MAYA, t); if (!st.seen) { g.globalAlpha = .56; rider(g, 48, 72, .98, HER, t); }
        g.restore(); g.globalAlpha = 1; g.strokeStyle = 'rgba(225,232,240,.35)'; g.lineWidth = 2; for (let i = 0; i < 15; i++) { const x = -330 + (i * 97) % 660, y = -250 + ((i * 61 + t * (18 + i % 5 * 7)) % 420); path(g, [x, y], [x + 7, y + 15]); g.stroke(); }
        frame(g, -350, -260, 700, 440, 34, '#8d8f86', '#cfd0c6'); g.fillStyle = '#b9bbb0'; g.fillRect(-350, -62, 700, 12); g.fillStyle = '#6d7068'; g.fillRect(-760, 240, 1520, 1400); g.restore();
      }
      if (e > .02) { // across the aisle
        g.save(); g.translate(W, 0); g.beginPath(); g.rect(-740, -1600, 1480, 3200); g.clip(); street(g, -t); frame(g, -300, -300, 600, 290, 30, '#9b9d92', '#d2d3c9'); g.fillStyle = '#6d7068'; g.fillRect(-740, 210, 1480, 1500); g.fillStyle = '#55584f'; g.fillRect(-740, 300, 1480, 1500);
        bench(g, 10, 108, 380); g.fillStyle = 'rgba(0,0,0,.16)'; blob(g, 100, 172, 66, 13); // the vinyl is still pressed down beside her
        rider(g, -100, 70, 1.12, Object.assign({}, MAYA, { hand: 6 + Math.sin(t * 2.4) * 3 }), t);
        const a = t * 1.7; g.save(); g.translate(-22 + Math.sin(t * 2.4) * 3, 112); g.lineWidth = 6; ['#e25a93', '#8a55b4', '#f0d060'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.ellipse(0, i * 4, 19, 9 + Math.sin(a) * 3, .2, 0, 7); g.stroke(); }); g.restore();
        g.fillStyle = '#d3a98b'; blob(g, -38 + Math.sin(t * 2.4) * 3, 116, 9, 8); g.restore();
      }
      if (q > .02 && q < .98) { g.fillStyle = `rgba(20,20,24,${.5 * Math.sin(q * PI)})`; g.fillRect(-1600 + e * W, -1600, 3200, 3200); } // the turn of a head
    } },
  };

  function close() { if (!cur) return; cancelAnimationFrame(cur.raf); cur.c.remove(); cur.hint.remove(); cur = null; }
  /* plays one and resolves. the picture stays up behind the words until close() or the next page clears it. */
  function play(name) {
    close(); TW.VN.show('novel'); TW.VN.hideText();
    const S = SCENES[name], host = TW.$('#novel'), c = document.createElement('canvas'), hint = document.createElement('div'), g = c.getContext('2d');
    c.className = 'vig'; hint.className = 'vig-hint'; host.append(c, hint);
    const me = cur = { c, hint, raf: 0 }; let q = 0, t = 0, last = 0, after = 0, idle = 0, done = false, let0 = false; const st = {};
    return new Promise(resolve => {
      const step = now => {
        if (cur !== me) return resolve();
        const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
        const w = host.clientWidth, h = host.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
        const going = TW.going(); if (!going) let0 = true; // a button still held from the last page doesn't count
        if (S.hold) {
          const on = going && let0; idle = on ? 0 : idle + dt;
          q = clamp(q + (on ? dt / S.need : idle > 9 ? dt / (S.need * 3) : S.back && !st.seen ? -dt / S.need : 0), 0, 1); if (q >= 1) after += dt;
          hint.textContent = q < 1 && t > .8 && !on ? TW.prompt({ mouse: 'hold the button to ', touch: 'hold the screen to ', keys: 'hold any key to ', pad: 'hold A to ' }) + S.hold : '';
        } else { q = clamp(q + dt / S.len, 0, 1); if (q >= 1) after = S.len; }
        const k = Math.min(Math.max(w / 1280, h / 720), w / (S.w || 700)) * d; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.save(); g.setTransform(k, 0, 0, k, c.width / 2, c.height * .46); st.after = after; S.draw(g, q, t, st); g.restore();
        g.setTransform(1, 0, 0, 1, 0, 0); const v = g.createRadialGradient(c.width / 2, c.height * .46, Math.min(c.width, c.height) * .3, c.width / 2, c.height / 2, Math.hypot(c.width, c.height) * .56); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.66)'); g.fillStyle = v; g.fillRect(0, 0, c.width, c.height);
        if (t < 1) { g.fillStyle = `rgba(0,0,0,${1 - t})`; g.fillRect(0, 0, c.width, c.height); }
        if (!done && after >= (S.hold ? S.len : .01)) { done = true; hint.remove(); resolve(); }
        me.raf = requestAnimationFrame(step);
      };
      me.raf = requestAnimationFrame(step);
    });
  }
  return { play, close, SCENES };
})();
