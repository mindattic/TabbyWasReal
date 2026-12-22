/* figures.js — the painted things in the chapel: Walt, the congregation, and the angel in the window.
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

  /* Walt, front on. The window is behind him, so what you mostly get is the tuxedo and the bottom half of a smile. */
  const walt = () => canvas(512, 1280, g => {
    cloth(g, 'M188 700 C182 860 186 1040 178 1226 L250 1232 C254 1080 254 930 256 800 C258 930 258 1080 262 1232 L334 1226 C326 1040 330 860 324 700 Z', '#5f7f9f', '#2c4058', 700, 1230,
      [['M222 760 L214 1220', 10, .3], ['M290 760 L298 1220', 10, .3], ['M256 780 L256 1230', 14, .5], ['M196 960 C210 970 230 968 246 956', 9, .3], ['M268 956 C284 968 304 970 318 958', 9, .3], ['M196 720 L186 1220', 5, .5], ['M316 720 L328 1220', 5, .5]]);
    oval(g, 212, 1242, 46, 18, '#0c0c0e'); oval(g, 300, 1242, 46, 18, '#0c0c0e');
    cloth(g, 'M118 372 C88 470 82 600 100 716 L148 724 C146 620 156 500 172 420 Z', '#86a9cb', '#4a6886', 370, 720, [['M126 420 C112 520 112 620 124 710', 14, .3], ['M106 560 C120 572 140 570 152 556', 9, .35]]);
    cloth(g, 'M394 372 C424 470 430 600 412 716 L364 724 C366 620 356 500 340 420 Z', '#86a9cb', '#4a6886', 370, 720, [['M386 420 C400 520 400 620 388 710', 14, .3], ['M406 560 C392 572 372 570 360 556', 9, .35]]);
    g.fillStyle = '#e9e4da'; g.fillRect(104, 712, 44, 14); g.fillRect(364, 712, 44, 14); oval(g, 126, 752, 21, 34, '#8b6552'); oval(g, 386, 752, 21, 34, '#8b6552');
    cloth(g, 'M208 296 C160 312 122 330 114 378 C120 470 140 560 146 640 C148 700 150 760 146 800 C210 822 302 822 366 800 C362 760 364 700 366 640 C372 560 392 470 398 378 C390 330 352 312 304 296 Z', '#8fb2d4', '#527292', 300, 810,
      [['M160 360 C176 480 170 640 160 790', 22, .28], ['M352 360 C336 480 342 640 352 790', 22, .28], ['M150 660 C190 676 230 680 256 676', 10, .25], ['M256 676 C300 682 330 676 362 660', 10, .25], ['M140 340 C180 322 210 316 230 316', 12, .16, 1]]);
    cloth(g, 'M216 300 L256 600 L296 300 C280 312 232 312 216 300 Z', '#f3efe6', '#bdb6a8', 300, 600, [['M238 330 L252 580', 5, .28], ['M274 330 L260 580', 5, .28], ['M256 330 L256 590', 4, .3]]);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(110,130,160,.6)'; g.lineWidth = 3; g.beginPath(); const y = 340 + i * 24, w = 26 - i * 2.4; g.moveTo(256 + s * 5, y); g.quadraticCurveTo(256 + s * w * .6, y + 13, 256 + s * w, y + 2); g.stroke(); } // ruffles
    for (const s of [-1, 1]) cloth(g, `M${256 + s * 40} 298 C${256 + s * 78} 330 ${256 + s * 88} 380 ${256 + s * 72} 420 C${256 + s * 50} 480 ${256 + s * 20} 540 ${256 + s * 4} 604 C${256 + s * 14} 500 ${256 + s * 24} 400 ${256 + s * 40} 298 Z`, '#3c5674', '#22344a', 300, 600, [[`M${256 + s * 60} 340 C${256 + s * 66} 390 ${256 + s * 44} 470 ${256 + s * 10} 580`, 5, .25, 1]]); // satin lapels
    oval(g, 256, 640, 6, 6, '#1c2836'); oval(g, 256, 700, 6, 6, '#1c2836');
    g.fillStyle = '#f4f2ea'; g.fillRect(300, 430, 62, 36); g.fillStyle = '#a03028'; g.fillRect(300, 430, 62, 9); g.fillStyle = '#222'; g.textAlign = 'center'; g.font = 'bold 17px Arial'; g.fillText('WALT', 331, 455); g.font = '7px Arial'; g.fillText('RECEIVING', 331, 463);
    // neck, bow tie, head
    cloth(g, 'M224 236 L288 236 L296 304 C276 320 236 320 216 304 Z', '#7d5746', '#523528', 236, 312);
    g.fillStyle = '#10131a'; g.fill(new Path2D('M256 312 L212 294 L212 336 Z M256 312 L300 294 L300 336 Z')); oval(g, 256, 314, 10, 10, '#10131a');
    const f = g.createLinearGradient(0, 90, 0, 270); f.addColorStop(0, '#2c1f1b'); f.addColorStop(.5, '#553c31'); f.addColorStop(.75, '#8c6552'); f.addColorStop(1, '#6b4a3b');
    g.fillStyle = f; g.fill(new Path2D('M256 82 C206 82 186 122 188 168 C190 222 222 268 256 268 C290 268 322 222 324 168 C326 122 306 82 256 82 Z')); oval(g, 187, 176, 9, 20, '#4a3329'); oval(g, 325, 176, 9, 20, '#4a3329');
    g.filter = 'blur(6px)'; oval(g, 232, 164, 20, 13, 'rgba(12,8,7,.85)'); oval(g, 280, 164, 20, 13, 'rgba(12,8,7,.85)'); g.fillStyle = 'rgba(12,8,7,.35)'; g.fillRect(200, 100, 112, 52);
    g.filter = 'blur(2px)'; g.strokeStyle = 'rgba(30,14,10,.6)'; g.lineWidth = 4; g.stroke(new Path2D('M250 172 C246 190 244 200 252 204 C260 206 266 204 266 200')); g.filter = 'none';
    g.fillStyle = '#e8ded0'; g.fill(new Path2D('M226 220 C240 234 272 234 286 220 C278 240 234 240 226 220 Z')); g.strokeStyle = 'rgba(40,16,12,.8)'; g.lineWidth = 2.5; g.stroke(new Path2D('M218 214 C236 232 276 232 294 214'));
    g.strokeStyle = 'rgba(40,20,14,.35)'; g.stroke(new Path2D('M210 196 C206 210 208 220 214 228 M302 196 C306 210 304 220 298 228'));
    cloth(g, 'M186 160 C180 96 212 62 258 62 C306 62 332 96 326 160 C318 130 304 112 282 108 C250 102 218 108 202 122 C194 134 190 146 186 160 Z', '#9a938a', '#4c4640', 62, 160, [['M204 118 C224 86 270 78 304 104', 6, .25, 1], ['M212 100 C240 78 280 78 306 96', 4, .3]]);
    // the light behind him gets round the edges
    const e = canvas(512, 1280, q => { q.drawImage(g.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff2d8'; q.fillRect(0, 0, 512, 1280); const m = canvas(512, 1280, z => { z.filter = 'blur(7px)'; z.drawImage(g.canvas, 0, 3); }); q.globalCompositeOperation = 'destination-out'; q.drawImage(m, 0, 0); q.drawImage(m, 0, 0); });
    g.globalCompositeOperation = 'source-atop'; g.drawImage(e, 0, 0);
  });

  /* The congregation, seated, from behind: a bathrobe, and a white surplice over it. `face`: they have turned round. */
  const ROBE = ['#6a7a94', '#94685a', '#74866a', '#a8927c', '#7c6480'], HAIR = ['#2b1a10', '#8a8680', '#5a3a20', '#d0ccc4', '#1a1512'];
  const LONG = 'M200 50 C146 50 126 96 128 146 C130 196 126 226 122 254 C160 270 240 270 278 254 C274 226 270 196 272 146 C274 96 254 50 200 50 Z', SHORT = 'M200 54 C150 54 132 98 136 142 C140 188 166 220 200 222 C234 220 260 188 264 142 C268 98 250 54 200 54 Z';
  const sitter = (i, face) => canvas(400, 620, g => {
    const R = TW.seeded(i * 97 + 11), wide = 1 + (i % 3 - 1) * .06, hair = HAIR[i % 5], long = i % 2 === 0;
    g.translate(200, 0); g.scale(wide, 1); g.translate(-200, 0);
    cloth(g, 'M130 236 C82 250 54 292 48 352 C40 440 44 540 40 616 L360 616 C356 540 360 440 352 352 C346 292 318 250 270 236 Z', ROBE[i % 5], '#1e1c20', 236, 616, [['M74 330 C88 420 80 520 76 610', 18, .4], ['M326 330 C312 420 320 520 324 610', 18, .4]]);
    cloth(g, 'M142 240 C104 254 84 288 80 338 C74 410 84 480 78 540 C150 556 250 556 322 540 C316 480 326 410 320 338 C316 288 296 254 258 240 Z', '#cfc9ba', '#8d877a', 240, 550,
      [['M130 300 C140 390 128 470 120 540', 14, .22], ['M200 270 C196 380 204 470 200 546', 16, .22], ['M270 300 C260 390 272 470 280 540', 14, .22], ['M160 280 C166 380 158 470 156 540', 8, .14], ['M240 280 C234 380 242 470 246 540', 8, .14], ['M104 290 C150 262 250 262 296 290', 12, .2, 1]]);
    g.strokeStyle = 'rgba(70,64,54,.6)'; g.lineWidth = 5; g.stroke(new Path2D('M146 246 C172 262 228 262 254 246'));
    cloth(g, 'M170 180 L230 180 L238 252 C220 264 180 264 162 252 Z', '#8a6250', '#5a3c2e', 180, 256);
    if (!face) {
      if (i % 5 === 1 || i % 5 === 3) { // bald on top
        cloth(g, 'M200 58 C150 58 134 100 138 142 C142 190 166 216 200 218 C234 216 258 190 262 142 C266 100 250 58 200 58 Z', '#94705c', '#6a4a3a', 60, 218);
        cloth(g, 'M138 130 C136 180 160 216 200 220 C240 216 264 180 262 130 C250 156 230 160 200 160 C170 160 150 156 138 130 Z', hair, '#3c3834', 120, 220, [['M150 150 C160 190 180 208 200 212', 5, .2, 1]]);
      } else {
        cloth(g, long ? LONG : SHORT, hair, '#0e0a08', 50, 260); g.lineCap = 'round';
        for (let k = 0; k < 90; k++) { const a = (R() - .5) * 130, y = long ? 262 : 214 - Math.abs(a) * .5; g.strokeStyle = R() < .3 ? 'rgba(255,225,190,.16)' : 'rgba(0,0,0,.3)'; g.lineWidth = 1 + R() * 2.4; g.beginPath(); g.moveTo(200 + a * .25, 62 + R() * 12); g.quadraticCurveTo(200 + a * 1.15, 110, 200 + a * (long ? 1.08 : .8), y - R() * 14); g.stroke(); }
      }
      oval(g, 134, 150, 7, 17, '#80594a'); oval(g, 266, 150, 7, 17, '#80594a');
      return;
    }
    // patient. like people at a wedding who know something about the groom.
    cloth(g, long ? LONG : 'M200 52 C148 52 132 96 134 140 L266 140 C268 96 252 52 200 52 Z', hair, '#0e0a08', 50, 250);
    cloth(g, 'M200 78 C160 78 146 112 148 150 C150 196 176 228 200 228 C224 228 250 196 252 150 C254 112 240 78 200 78 Z', '#c4a892', '#8a6a58', 80, 228);
    g.filter = 'blur(5px)'; oval(g, 180, 142, 14, 10, 'rgba(40,22,16,.65)'); oval(g, 220, 142, 14, 10, 'rgba(40,22,16,.65)'); g.filter = 'blur(1.2px)';
    for (const s of [-1, 1]) { oval(g, 200 + s * 20, 144, 9, 4.5, '#d8ccc0'); oval(g, 200 + s * 20, 144, 4.6, 4.6, '#100c0a'); g.strokeStyle = 'rgba(50,28,20,.8)'; g.lineWidth = 2.4; g.stroke(new Path2D(`M${200 + s * 30} 140 C${200 + s * 24} 136 ${200 + s * 16} 136 ${200 + s * 10} 141`)); }
    g.strokeStyle = 'rgba(80,46,36,.5)'; g.lineWidth = 3; g.stroke(new Path2D('M198 150 C194 168 192 174 200 177 C206 177 208 174 207 172'));
    g.strokeStyle = 'rgba(92,40,34,.75)'; g.lineWidth = 3.4; g.stroke(new Path2D('M182 197 C192 203 208 203 218 196')); g.filter = 'none';
  });

  /* The lightbox: the cherub from a real window, given a robe, two hands and a cup. */
  const angel = async () => {
    const im = new Image(); im.src = TW.PACK.glass_angel; await im.decode();
    return canvas(720, 1120, (g, w, h) => {
      const R = TW.seeded(41), cols = ['#1f3f8a', '#8a2230', '#b98a22', '#226a4a', '#57308a', '#2a6a96', '#9a4a1c']; g.fillStyle = '#0a0806'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const cx = x * 90 + (y % 2) * 45 + 45, cy = y * 74 + 20; g.fillStyle = cols[(R() * 7) | 0]; g.globalAlpha = .75 + R() * .25; g.beginPath(); g.moveTo(cx, cy - 70); g.lineTo(cx + 42, cy); g.lineTo(cx, cy + 70); g.lineTo(cx - 42, cy); g.fill(); }
      g.globalAlpha = 1;
      const pane = (d, a, b) => { const p = new Path2D(d), q = g.createLinearGradient(0, 420, 0, 1080); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fill(p); g.strokeStyle = '#0c0906'; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(p); };
      pane('M250 560 C190 680 150 860 120 1080 L330 1080 C320 880 320 720 330 560 Z', '#5a68b8', '#28307a'); pane('M470 560 C530 680 570 860 600 1080 L390 1080 C400 880 400 720 390 560 Z', '#5a68b8', '#28307a');
      pane('M330 560 C320 720 320 900 330 1080 L390 1080 C400 900 400 720 390 560 Z', '#d8d0b4', '#9a906e');
      pane('M250 560 C220 640 230 700 300 740 L330 700 C300 660 300 620 320 570 Z', '#7a86d0', '#4a55a0'); pane('M470 560 C500 640 490 700 420 740 L390 700 C420 660 420 620 400 570 Z', '#7a86d0', '#4a55a0');
      // the head and the wings are the photograph
      const c = canvas(760, 470, q => { q.drawImage(im, im.width * .1, im.height * .3, im.width * .8, im.height * .46, 0, 0, 760, 330); q.globalCompositeOperation = 'destination-in'; const m = q.createRadialGradient(380, 150, 60, 380, 150, 380); m.addColorStop(0, '#000'); m.addColorStop(.82, '#000'); m.addColorStop(1, 'transparent'); q.fillStyle = m; q.fillRect(0, 0, 760, 470); });
      g.filter = 'brightness(1.45) saturate(1.35)'; g.drawImage(c, -70, 270, 860, 532); g.filter = 'none';
      pane('M286 716 C300 690 332 690 344 720 L340 760 L300 762 Z', '#e8c8a0', '#c89a74'); pane('M434 716 C420 690 388 690 376 720 L380 760 L420 762 Z', '#e8c8a0', '#c89a74');
      pane('M304 690 L416 690 C416 750 392 786 370 794 L372 840 L402 862 L318 862 L348 840 L350 794 C328 786 304 750 304 690 Z', '#ffd860', '#c08a18'); oval(g, 360, 692, 50, 11, '#fffbe8');
      for (let i = 0; i < 1600; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; g.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 5); }
      const arch = new Path2D('M10 1110 L10 350 C10 150 170 10 360 10 C550 10 710 150 710 350 L710 1110 Z'); g.globalCompositeOperation = 'destination-in'; g.fill(arch); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#0c0906'; g.lineWidth = 16; g.stroke(arch);
    });
  };
  /* Through the grille: somebody very close, lit by a screen, reading. Out of focus. It could be anybody. */
  const reader = () => canvas(512, 512, g => {
    g.fillStyle = '#03060d'; g.fillRect(0, 0, 512, 512); g.translate(256, 0); g.scale(.7, 1); g.translate(-256, 0); g.filter = 'blur(20px)';
    const q = g.createRadialGradient(256, 400, 30, 256, 290, 250); q.addColorStop(0, '#9cc4ff'); q.addColorStop(.45, '#4a78c4'); q.addColorStop(1, '#0a1630'); g.fillStyle = q; g.beginPath(); g.ellipse(256, 280, 138, 196, 0, 0, 7); g.fill();
    g.fillStyle = '#050a16'; g.beginPath(); g.ellipse(256, 92, 172, 74, 0, 0, 7); g.fill(); g.fillRect(84, 90, 44, 250); g.fillRect(384, 90, 44, 250);
    g.filter = 'blur(9px)'; oval(g, 200, 252, 34, 17, 'rgba(6,14,34,.9)'); oval(g, 312, 252, 34, 17, 'rgba(6,14,34,.9)'); oval(g, 256, 344, 22, 9, 'rgba(10,20,46,.7)'); oval(g, 256, 398, 42, 10, 'rgba(14,20,50,.85)'); oval(g, 256, 312, 12, 36, 'rgba(190,220,255,.35)'); oval(g, 196, 326, 34, 24, 'rgba(180,212,255,.22)'); oval(g, 316, 326, 34, 24, 'rgba(180,212,255,.22)');
    g.filter = 'blur(3px)'; for (const x of [200, 312]) { g.strokeStyle = 'rgba(4,8,20,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 26, 256); g.quadraticCurveTo(x, 268, x + 26, 256); g.stroke(); g.fillStyle = 'rgba(200,225,255,.55)'; g.fillRect(x - 7, 262, 14, 3); } g.filter = 'none';
  });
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
  /* Somebody small, against the light. */
  const small = () => canvas(256, 640, g => {
    g.fillStyle = '#030305'; g.beginPath(); g.ellipse(128, 104, 62, 74, 0, 0, 7); g.fill(); g.fill(new Path2D('M68 92 C54 190 62 250 78 270 L178 270 C194 250 202 190 188 92 Z M96 200 C62 226 52 300 44 520 L212 520 C204 300 194 226 160 200 Z M52 250 C30 330 26 400 34 452 L54 452 C56 390 64 330 76 280 Z M204 250 C226 330 230 400 222 452 L202 452 C200 390 192 330 180 280 Z M88 510 L84 628 L116 628 L118 510 Z M138 510 L140 628 L172 628 L168 510 Z'));
  });
  return { canvas, walt, sitter, angel, reader, mom, small };
})();
