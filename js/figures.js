/* figures.js — painted people for the 3D rooms: Mom, in 1987.
   Drawn once onto a canvas and stood in the 3D room as solid cut-outs, like the children (sprites.js). */
'use strict';
TW.Figures = (() => {
  const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  // cloth, painted: a filled outline with soft folds inside it. folds: [path, width, strength, light?]
  function cloth(g, d, a, b, y0, y1, folds = []) {
    const p = new Path2D(d), q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b);
    g.save(); g.fillStyle = q; g.fill(p); g.clip(p); g.lineCap = 'round';
    for (const [f, w, k, light] of folds) { g.strokeStyle = light ? `rgba(255,245,225,${k})` : `rgba(0,0,0,${k})`; g.lineWidth = w; g.filter = `blur(${w / 3}px)`; g.stroke(new Path2D(f)); }
    g.filter = 'none'; g.restore();
  }
  const oval = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };

  /* Mom, from behind, with her new perm. She is packing. */
  const mom = () => canvas(420, 1240, g => {
    const R = TW.seeded(12);
    cloth(g, 'M140 640 C120 820 134 1000 142 1180 L200 1184 C204 1040 206 900 210 780 C214 900 216 1040 220 1184 L278 1180 C286 1000 300 820 280 640 Z', '#5b6c8c', '#33405a', 640, 1190, [['M210 700 L210 1180', 12, .4], ['M160 700 C156 860 164 1020 166 1170', 9, .2], ['M260 700 C264 860 256 1020 254 1170', 9, .2]]);
    oval(g, 172, 1202, 38, 16, '#e6e2d8'); oval(g, 248, 1202, 38, 16, '#e6e2d8');
    for (const s of [-1, 1]) cloth(g, `M${210 + s * 84} 320 C${210 + s * 128} 400 ${210 + s * 134} 480 ${210 + s * 112} 560 C${210 + s * 100} 600 ${210 + s * 60} 612 ${210 + s * 40} 600 L${210 + s * 56} 556 C${210 + s * 84} 520 ${210 + s * 70} 440 ${210 + s * 60} 400 Z`, '#cf8a78', '#8a5046', 320, 610, [[`M${210 + s * 104} 420 C${210 + s * 112} 480 ${210 + s * 104} 530 ${210 + s * 84} 580`, 10, .25]]);
    cloth(g, 'M172 290 C124 306 112 340 116 400 C122 500 128 600 132 690 C180 706 240 706 288 690 C292 600 298 500 304 400 C308 340 296 306 248 290 Z', '#dc9684', '#9a5c50', 290, 700, [['M150 380 C160 480 152 590 146 690', 14, .2], ['M270 380 C260 480 268 590 274 690', 14, .2], ['M210 330 C206 440 214 570 210 690', 12, .16], ['M134 560 C180 580 240 580 288 560', 10, .22], ['M140 330 C180 312 240 312 280 330', 12, .16, 1]]);
    cloth(g, 'M184 240 L236 240 L248 300 C228 312 192 312 172 300 Z', '#c09880', '#8a6450', 240, 304);
    for (let i = 0; i < 420; i++) { const a = R() * 7, d = Math.sqrt(R()), x = 210 + Math.cos(a) * d * 98, y = 168 + Math.sin(a) * d * 100, r = 8 + R() * 9, k = R(); g.fillStyle = k < .4 ? '#3c2414' : k < .8 ? '#54341c' : '#6e4826'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = `rgba(230,180,120,${.08 + (1 - y / 270) * .3})`; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r * .7, 3.4, 5.4); g.stroke(); }
  });
  return { canvas, mom };
})();
