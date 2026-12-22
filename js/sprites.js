/* sprites.js — the people on the floor in front of the television, drawn from behind.
   Solid shapes, painted once per scene: a body and a head (so the head can nod and turn), and for each a second
   picture holding only the edge that catches the screen's light. They are never see-through, except while the room is
   letting go of one of them. Nobody has a face: you are always behind them. */
'use strict';
TW.Sprites = (() => {
  const W = 512, H = 640;
  const cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const path = d => new Path2D(d);

  /* outlines in a 512 x 640 box, seat on the floor at y = 600, neck joint at (256, 236) */
  const BODY = {
    boy: { // T-shirt, elbows out, knees out to the sides, sneakers tucked under
      legs: ['M176 470 C110 462 44 500 20 548 C6 580 26 604 66 606 L250 606 L262 540 Z', 'M336 470 C402 462 468 500 492 548 C506 580 486 604 446 606 L262 606 L250 540 Z'],
      arms: ['M134 330 C108 362 92 404 94 446 C96 474 118 486 142 474 C158 464 160 440 160 410 Z', 'M378 330 C404 362 420 404 418 446 C416 474 394 486 370 474 C354 464 352 440 352 410 Z'],
      torso: 'M226 214 C226 238 216 250 188 258 C150 268 124 286 112 324 C104 350 100 366 100 378 C116 392 136 394 152 386 C158 420 158 456 150 500 C146 536 152 566 160 584 C220 600 292 600 352 584 C360 566 366 536 362 500 C354 456 354 420 360 386 C376 394 396 392 412 378 C412 366 408 350 400 324 C388 286 362 268 324 258 C296 250 286 238 286 214 Z',
      top: ['#5a231d', '#2a0f0d'], leg: ['#27304a', '#10141f'], skin: ['#8a5a44', '#3b241a'], stripe: '#c9b99a' },
    girl: { // a nightshirt too big for her, pooled on the floor
      legs: ['M170 520 C110 516 66 540 52 572 C46 596 70 606 104 606 L250 606 Z', 'M342 520 C402 516 446 540 460 572 C466 596 442 606 408 606 L262 606 Z'],
      arms: ['M158 372 C134 398 118 432 118 466 C120 492 142 500 160 488 C176 476 178 452 180 428 Z', 'M354 372 C378 398 394 432 394 466 C392 492 370 500 352 488 C336 476 334 452 332 428 Z'],
      torso: 'M234 250 C234 276 226 288 204 296 C172 306 150 322 140 354 C132 380 128 398 126 414 C140 428 160 430 176 420 C178 452 168 486 152 520 C136 556 128 582 128 602 C210 612 302 612 384 602 C384 582 376 556 360 520 C344 486 334 452 336 420 C352 430 372 428 386 414 C384 398 380 380 372 354 C362 322 340 306 308 296 C286 288 278 276 278 250 Z',
      top: ['#7a4256', '#371b27'], leg: ['#8a5a44', '#3b241a'], skin: ['#94634c', '#41281d'] },
    man: { // twenty-four, shirt collar, tired shoulders
      legs: ['M160 540 C100 536 40 556 20 584 C14 600 30 606 60 606 L256 606 Z', 'M352 540 C412 536 472 556 492 584 C498 600 482 606 452 606 L256 606 Z'],
      arms: ['M92 330 C66 380 54 440 60 500 C66 540 104 548 124 520 C138 490 138 440 138 400 Z', 'M420 330 C446 380 458 440 452 500 C446 540 408 548 388 520 C374 490 374 440 374 400 Z'],
      torso: 'M222 206 C222 232 210 242 176 250 C122 262 88 288 74 336 C64 372 58 410 58 440 C80 456 108 458 128 448 C134 500 134 550 132 604 L380 604 C378 550 378 500 384 448 C404 458 432 456 454 440 C454 410 448 372 438 336 C424 288 390 262 336 250 C302 242 290 232 290 206 Z',
      top: ['#3c4652', '#191e25'], leg: ['#2b2a28', '#121211'], skin: ['#8a5a44', '#3b241a'], collar: '#4c5865' },
  };
  const HEAD = {
    boy: { skull: 'M256 66 C200 64 168 106 170 158 C172 200 196 232 228 240 L284 240 C316 232 340 200 342 158 C344 106 312 64 256 66 Z', ears: [[169, 166], [343, 166]], neck: 'M226 210 L286 210 L288 262 L224 262 Z', hair: '#2b1a10', lite: '#6a4528' },
    girl: { skull: 'M256 92 C196 88 156 130 152 186 C150 222 146 252 136 278 C162 292 196 296 232 292 L284 293 C320 296 350 290 374 280 C364 252 362 222 360 186 C356 130 316 88 256 92 Z', neck: 'M236 270 L276 270 L278 306 L234 306 Z', hair: '#3a2415', lite: '#8a6038' },
    man: { skull: 'M256 74 C204 72 176 108 178 156 C180 196 202 222 230 230 L282 230 C310 222 332 196 334 156 C336 108 308 72 256 74 Z', ears: [[177, 162], [335, 162]], neck: 'M220 200 L292 200 L296 262 L216 262 Z', hair: '#1f1510', lite: '#4a3422' },
  };

  function grad(g, a, y0, y1) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a[0]); q.addColorStop(1, a[1]); return q; }
  function body(kind) {
    const c = cv(), g = c.getContext('2d'), B = BODY[kind];
    const part = (d, fill, folds) => { const p = path(d); g.save(); g.fillStyle = fill; g.fill(p); g.clip(p); folds && folds(); g.restore(); };
    const fold = (d, w, a, light) => { g.strokeStyle = light ? `rgba(255,235,210,${a})` : `rgba(0,0,0,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.filter = `blur(${w / 3}px)`; g.stroke(path(d)); g.filter = 'none'; };
    B.legs.forEach((d, i) => part(d, grad(g, B.leg, 460, 610), () => { const s = i ? -1 : 1, x = i ? 512 : 0; fold(`M${x + s * 60} 560 C${x + s * 120} 530 ${x + s * 170} 530 ${x + s * 230} 560`, 12, .4); fold(`M${x + s * 90} 520 C${x + s * 130} 500 ${x + s * 160} 500 ${x + s * 190} 512`, 8, .07, 1); }));
    B.arms.forEach(d => part(d, grad(g, B.skin, 330, 500), () => fold(d, 16, .45)));
    part(B.torso, grad(g, B.top, 230, 600), () => {
      if (B.stripe) { g.globalAlpha = .34; g.strokeStyle = B.stripe; g.lineWidth = 15; for (let y = 330; y < 620; y += 54) { g.beginPath(); g.moveTo(80, y + 14); g.quadraticCurveTo(256, y - 14, 432, y + 14); g.stroke(); } g.globalAlpha = 1; }
      fold('M256 270 C252 360 254 460 256 590', 30, .3); // spine
      fold('M190 330 C206 372 212 410 204 450', 20, .26); fold('M322 330 C306 372 300 410 308 450', 20, .26); // shoulder blades
      fold('M160 390 C176 430 172 480 158 540', 16, .5); fold('M352 390 C336 430 340 480 354 540', 16, .5); // under the arms
      fold('M170 560 C210 540 236 556 256 574 C280 552 310 544 344 562', 9, .4); fold('M180 520 C214 508 240 520 262 534', 7, .3);
      fold('M150 300 C190 276 230 274 256 280 C286 274 322 276 362 300', 14, .07, 1);
      if (kind !== 'man') { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 5; g.beginPath(); const y = kind === 'girl' ? 292 : 254; g.moveTo(212, y); g.quadraticCurveTo(256, y + 20, 300, y); g.stroke(); }
    });
    if (B.collar) { g.fillStyle = B.collar; g.fill(path('M208 246 C230 230 282 230 304 246 L318 268 C284 252 228 252 194 268 Z')); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.stroke(path('M194 268 C228 252 284 252 318 268')); }
    return c;
  }
  function head(kind) {
    const c = cv(), g = c.getContext('2d'), D = HEAD[kind], B = BODY[kind], R = TW.seeded(kind.length * 31 + 5);
    g.fillStyle = grad(g, B.skin, 190, 280); g.fill(path(D.neck));
    for (const [x, y] of D.ears || []) { g.fillStyle = B.skin[0]; g.beginPath(); g.ellipse(x, y, 10, 20, x < 256 ? -.15 : .15, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + (x < 256 ? 3 : -3), y, 5, 12, 0, 0, 7); g.fill(); }
    g.fillStyle = D.hair; g.fill(path(D.skull));
    // hair: locks combed out from the crown, darker underneath, a few catching light
    const long = kind === 'girl', cx = 262, cy = long ? 122 : 112;
    const lock = (a, len, w, col, bend) => {
      const ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len * (long ? 1 : 1.05), mx = cx + Math.cos(a) * len * .55 + bend, my = cy + Math.sin(a) * len * .4 - 6, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
      g.fillStyle = col; g.beginPath(); g.moveTo(cx + nx * .5, cy + ny * .5); g.quadraticCurveTo(mx + nx, my + ny, ex, ey); g.quadraticCurveTo(mx - nx, my - ny, cx - nx * .5, cy - ny * .5); g.fill();
    };
    const dark = 'rgba(8,4,2,.5)';
    if (long) {
      g.save(); g.clip(path(D.skull));
      for (let i = 0; i < 150; i++) { const q = R(), x0 = cx + (q - .5) * 60, x1 = 130 + q * 250, col = R() < .25 ? D.lite : R() < .5 ? dark : D.hair; g.strokeStyle = col; g.globalAlpha = .3 + R() * .45; g.lineWidth = 1.5 + R() * 5; g.beginPath(); g.moveTo(x0, 100 + R() * 14); g.bezierCurveTo(cx + (q - .5) * 260, 120, x1 + (R() - .5) * 12, 200, x1 + (R() - .5) * 22, 300); g.stroke(); }
      g.restore(); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(6,3,1,.7)'; g.lineWidth = 3; g.stroke(path('M262 96 C258 106 262 118 256 132')); // the parting
      for (const [x, d] of [[142, -1], [150, -1], [366, 1], [356, 1], [372, 1]]) { g.strokeStyle = D.hair; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(path(`M${x} 250 C${x + d * 2} 272 ${x + d * 6} 282 ${x + d * (12 + R() * 14)} ${284 + R() * 10}`)); }
      g.lineWidth = 3; g.stroke(path('M250 94 C240 78 226 74 214 80')); g.stroke(path('M268 93 C280 80 288 80 298 86')); // slept on
    } else {
      for (let i = 0; i < 130; i++) { const a = -Math.PI * 1.02 + R() * Math.PI * 2, s = Math.sin(a), len = 1 / Math.hypot(Math.cos(a) / 84, s / (s < 0 ? 52 : 118)) + R() * 9; g.globalAlpha = .55 + R() * .4; lock(a, len, 4 + R() * 6, R() < .22 ? D.lite : R() < .5 ? '#0d0704' : D.hair, (R() - .5) * 22); }
      g.globalAlpha = 1;
      const tufts = kind === 'boy' ? [[-2.5, 72], [-2.05, 66], [-1.7, 62], [-1.35, 66], [-.95, 70], [-.6, 78]] : [[-2.2, 56], [-1.3, 54], [-.8, 60]];
      for (const [a, l] of tufts) lock(a, l, 13, D.hair, 10);
      for (let i = 0; i < 9; i++) { const x = 214 + i * 10.5; g.fillStyle = D.hair; g.beginPath(); g.moveTo(x - 8, 218); g.lineTo(x + (R() - .5) * 8, 240 + R() * 10); g.lineTo(x + 8, 218); g.fill(); } // the nape
    }
    return c;
  }
  // only the edge that faces the light: the shape, minus the same shape blurred inward
  function rim(src) {
    const c = cv(), g = c.getContext('2d');
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    const m = cv(), q = m.getContext('2d'); q.filter = 'blur(9px)'; q.drawImage(c, 0, 5); q.filter = 'none';
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2; i++) g.drawImage(m, 0, 0);
    return c;
  }

  /* in the scene: a node standing on the floor, `tall` metres for the whole picture */
  function make(scene, kind, tall) {
    const S = TW.Stage, B = S.B, root = new B.TransformNode('sprite-' + kind, scene), neck = new B.TransformNode('neck', scene);
    const w = tall * W / H, jointY = (606 - (kind === 'girl' ? 288 : 244)) / H * tall; neck.parent = root; neck.position.y = jointY;
    const meshes = [], rims = [], tex = (c, linear) => { const t = new B.DynamicTexture('s', c, scene, true, B.Texture.TRILINEAR_SAMPLINGMODE); t.hasAlpha = true; t.update(); t.anisotropicFilteringLevel = 8; return t; };
    [body(kind), head(kind)].forEach((c, i) => {
      for (const edge of [false, true]) {
        const p = B.MeshBuilder.CreatePlane(edge ? 'edge' : 'solid', { width: w, height: tall }, scene), m = new B.StandardMaterial('s', scene);
        m.disableLighting = true; m.emissiveColor = B.Color3.White(); m.specularColor = B.Color3.Black();
        const t = tex(edge ? rim(c) : c); m.diffuseTexture = t; m.opacityTexture = t; // unlit: diffuse x emissive colour
        if (edge) m.alphaMode = B.Constants.ALPHA_ADD;
        p.material = m; p.parent = i ? neck : root; p.position.set(0, tall / 2 - (H - 606) / H * tall - (i ? jointY : 0), -(i * 2 + edge) * .002); p.alphaIndex = 50 + i * 2 + edge;
        meshes.push(p); if (edge) rims.push(m); else p.metadata = m;
      }
    });
    return { root, neck, neckY: jointY, meshes,
      // light: the colour of the picture. `lit` is how much of the room reaches their backs.
      rim(c, k = 1, lit = .5) { rims.forEach(m => m.emissiveColor.copyFrom(c).scaleInPlace(k)); meshes.forEach(p => p.metadata && p.metadata.emissiveColor.set(lit, lit * .94, lit * .86)); },
      show(a) { meshes.forEach(p => { p.visibility = a; p.setEnabled(a > .004); }); } };
  }
  return { make, body, head };
})();
