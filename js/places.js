/* places.js — the other places in Andy's story, built from the same kit as Room 12 (room.js) and walked the same way.
   The Silver Bells Chapel: the lot at night with the building across it, and the inside. Nothing here is explained. */
'use strict';
(() => {
  const { lerp } = TW, ST = TW.Stage, RM = TW.Room, FG = TW.Figures, H_EYE = 1.55, TAU = Math.PI * 2, { SETS, NEEDS } = RM;
  // what every place needs before anything is put in it
  function begin(scene, clear) {
    const B = ST.B, K = RM.kit(scene); K.scene = scene; scene.clearColor = ST.col(clear || '#000000').toLinearSpace().toColor4(1); scene.ambientColor = B.Color3.Black();
    const cam = new B.FreeCamera('eye', ST.v3(0, H_EYE, 0), scene); cam.minZ = .04; cam.maxZ = 90; cam.inputs.clear();
    const lamp = (x, y, z, c, i, r) => { const l = new B.PointLight('l', ST.v3(x, y, z), scene); l.diffuse = ST.col(c); l.intensity = i; l.range = r; return l; };
    const sky = (i, c, g) => { const a = new B.HemisphericLight('a', ST.v3(0, 1, 0), scene); a.intensity = i; a.diffuse = ST.col(c); a.groundColor = ST.col(g); a.specular = B.Color3.Black(); return a; };
    // a painted cut-out standing in the room, turned to you
    const seen = {}, card = (key, make, tall, x, y, z) => { // each picture is painted once, however many wear it
      const t = seen[key] = seen[key] || (() => { const q = new B.DynamicTexture('c', make(), scene, true, B.Texture.TRILINEAR_SAMPLINGMODE); q.hasAlpha = true; q.update(); q.anisotropicFilteringLevel = 8; return q; })(), c = t.getSize();
      const m = new B.StandardMaterial('c', scene); m.disableLighting = true; m.diffuseTexture = t; m.emissiveColor = B.Color3.White(); m.specularColor = B.Color3.Black(); m.useAlphaFromDiffuseTexture = true; m.transparencyMode = 3; m.alphaCutOff = .4; m.backFaceCulling = false;
      const p = B.MeshBuilder.CreatePlane('c', { width: tall * c.width / c.height, height: tall }, scene); p.material = m; p.position.set(x, y + tall / 2, z); p.billboardMode = B.Mesh.BILLBOARDMODE_Y; return p;
    };
    return { B, K, cam, lamp, sky, card };
  }

  /* ---------- the chapel, inside ---------- */
  NEEDS.chapel = ['dirty_carpet', 'painted_plaster_wall', 'ceiling_interior', 'velour_velvet', 'walnut_veneer', 'white_stucco', 'asphalt_02', 'brass_candleholders', 'brass_goblets', 'glass_angel'];
  const inside = o => scene => {
    const { B, K, cam, lamp, sky, card } = begin(scene, '#050303'), W = 6.4, D = 9.2, H = 2.95, hw = W / 2, live = Object.assign({}, o), full = !!o.full, R = TW.seeded(5), flat = Math.PI / 2;
    const white = K.M('#d8d2c6', { rough: .45 }), brass = K.M('#c09a4c', { metal: .85, rough: .28 }), wood = ST.surface(scene, 'walnut_veneer', 1, 1, { rough: .4, c: '#9a6c48' }), groove = K.M('#a8a094', { rough: .7 });
    const pink = (u, v) => ST.surface(scene, 'painted_plaster_wall', u, v, { c: '#d9a8a4', bright: 1.15, rough: .8 }); // white, once
    K.plane(W, D, 0, 0, D / 2, ST.surface(scene, 'dirty_carpet', 5, 7, { c: '#8a7c70', bright: 1, rough: .95 }), 0, flat); K.plane(W, D, 0, H, D / 2, ST.surface(scene, 'ceiling_interior', 5, 7, { c: '#e6dccc', bright: 1.9 }), 0, flat);
    for (const s of [-1, 1]) {
      K.plane(D, H, s * hw, H / 2, D / 2, pink(5, 1.6), flat); K.box(.03, .86, D, s * (hw - .015), .43, D / 2, white); K.box(.05, .05, D, s * (hw - .025), .88, D / 2, white);
      for (let i = 0; i < 46; i++) K.box(.012, .8, .012, s * (hw - .034), .43, .1 + i * .2, groove);
    }
    K.plane(W, H, 0, H / 2, 0, pink(3.5, 1.6)); K.plane(W, H, 0, H / 2, D, pink(3.5, 1.6)); K.box(W, .86, .03, 0, .43, D - .015, white); K.box(W, .05, .05, 0, .88, D - .025, white);
    const run = ST.surface(scene, 'velour_velvet', 1.5, 9, { c: '#c0506e', rough: .9 }); run.albedoTexture = null; K.plane(1.15, D - 1.5, 0, .008, (D - 1.5) / 2, run, 0, flat);

    // the window. there is no bulb.
    const wy = 1.92; K.box(1.32, 1.86, .05, 0, wy, D - .02, wood); const wm = K.M('#000000', { rough: .3 }); K.plane(1.1, 1.7, 0, wy, D - .05, wm);
    K.waits.push(FG.angel().then(c => { const t = new B.DynamicTexture('win', c, scene, true); t.update(); wm.emissiveTexture = t; wm.emissiveColor = ST.col('#dcdcdc').toLinearSpace(); }));

    // an arch of plastic flowers over the altar
    const ay = 1.45, ar = 1.32, az = D - .75, arch = [...Array(29)].map((_, i) => { const a = Math.PI * i / 28; return [-Math.cos(a) * ar, ay + Math.sin(a) * ar * .92, az]; });
    for (const q of [-.09, .09]) K.tube([[-ar, 0, az + q], ...arch.map(p => [p[0], p[1], p[2] + q]), [ar, 0, az + q]], .016, white);
    const eye = K.M('#e8c860', { rough: .7 }), petals = c => { const M = K.M(c, { rough: .55 }), m = [...Array(5)].map((_, i) => { const p = K.ball(Math.cos(i * TAU / 5) * .032, Math.sin(i * TAU / 5) * .032, 0, .05, .034, .016, M); p.rotation.z = i * TAU / 5; return p; }); m.push(K.ball(0, 0, -.006, .022, .022, .02, eye)); const g = B.Mesh.MergeMeshes(m, true, true, undefined, false, true); g.isVisible = false; return g; };
    const fl = ['#e8a8bc', '#f0ece4', '#d06c8c'].map(petals), leaf = K.ball(0, 0, 0, .09, .035, .012, K.M('#3c6a40', { rough: .6 })); leaf.isVisible = false;
    const spray = (x, y, z, n, s) => { for (let i = 0; i < n; i++) { const f = (R() < .3 ? leaf : fl[(R() * 3) | 0]).createInstance('f'); f.position.set(x + (R() - .5) * s, y + (R() - .5) * s, z + (R() - .5) * s); f.rotation.set((R() - .5) * 1.4, (R() - .5) * 1.4, R() * 6); f.scaling.setAll((.9 + R() * .9) * (f.sourceMesh === leaf ? .09 : 1)); if (f.sourceMesh === leaf) f.scaling.multiplyInPlace(ST.v3(1, .4, .15)); } };
    leaf.scaling.setAll(1); arch.forEach(p => spray(p[0], p[1], p[2] - .04, 11, .24)); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) spray(s * ar, .2 + i * .28, az, 8, .2);

    // the altar
    const cz = D - .95, linen = K.M('#e6dfd2', { rough: .9 }); K.box(1.7, .9, .56, 0, .45, cz, linen); K.curtain(-.88, .88, .04, .93, cz - .3, linen, 2);
    for (const s of [-1, 1]) { const c = K.curtain(-.3, .3, .04, .93, 0, linen, s + 4); c.rotation.y = flat; c.position.set(s * .88, 0, cz); K.model('brass_candleholders', .72, 'y', s * .66, .96, cz, s * .4, /_03/); }
    K.box(1.82, .03, .66, 0, .945, cz, linen); K.model('brass_goblets', .19, 'y', 0, .96, cz - .08); const flames = [-1, 1].map(s => lamp(s * .66, 1.72, cz - .25, '#ffc070', .4, 3));

    // the hymn board
    K.box(.62, .92, .05, -2.25, 1.75, D - .03, wood);
    K.plane(.52, .8, -2.25, 1.75, D - .06, K.M('#ffffff', { rough: .7, tex: ST.paint(scene, 260, 400, (g, w, h) => {
      g.fillStyle = '#1c120b'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9bf7c'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.fillText('HYMNS', w / 2, 44);
      (o.hymn ? ['PS 91', '11', '12', 'RV 8:1'] : ['', '', '', '']).forEach((s, i) => { const y = 70 + i * 80; g.fillStyle = '#0d0805'; g.fillRect(16, y, w - 32, 66); if (s) { g.fillStyle = '#ece5d2'; g.fillRect(40, y + 5, w - 80, 56); g.fillStyle = '#16110c'; g.font = 'bold 44px Georgia'; g.fillText(s, w / 2, y + 49); } });
    }) }));

    // the register, open on its stand
    const rx = -2.35, rz = 4.9; K.lathe([[0, 0], [.17, 0], [.17, .02], [.06, .05], [.025, .1], [.02, .5], [.04, .56], [.02, .62], [.02, .98]], rx, 0, rz, brass);
    const top = new B.TransformNode('book', scene); top.position.set(rx, 1.03, rz); top.rotation.set(-.42, -flat, 0);
    const page = K.M('#ffffff', { rough: .9, tex: ST.paint(scene, 768, 540, (g, w, h) => {
      g.fillStyle = '#efe6d0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(60,30,10,.25)'; g.fillRect(w / 2 - 5, 0, 10, h); g.strokeStyle = 'rgba(60,60,90,.35)'; for (let i = 0; i < 13; i++) { g.beginPath(); g.moveTo(24, 90 + i * 34); g.lineTo(w - 24, 90 + i * 34); g.stroke(); }
      g.strokeStyle = '#20264a'; g.lineWidth = 2; const hand = (x, y, n) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { x += 5 + R() * 5; g.quadraticCurveTo(x - 3, y - 4 - R() * 16, x, y - R() * 4); if (R() < .12) { x += 12; g.moveTo(x, y); } } g.stroke(); };
      for (let i = 0; i < 11; i++) { hand(34, 116 + i * 34, 16 + R() * 12); hand(w / 2 + 34, 116 + i * 34, 12 + R() * 14); } g.fillStyle = '#2a1a10'; g.font = 'bold 25px Georgia'; g.fillText('REGISTER OF', 34, 56); g.fillText('RECEIVINGS', w / 2 + 34, 56);
    }) });
    [K.box(.56, .015, .4, 0, 0, 0, brass), K.box(.52, .03, .36, 0, .022, 0, K.M('#4a1a18', { rough: .6 })), K.skin(28, 2, (u, v) => [(u - .5) * .5, .044 + Math.sin(Math.pow(Math.abs(u - .5) * 2, .6) * Math.PI) * .022, (v - .5) * .34], page)].forEach(m => { m.parent = top; });

    // the font: a birdbath, brimming
    const fx = 2.15, fz = 6.9; K.lathe([[0, 0], [.24, 0], [.25, .05], [.15, .1], [.08, .2], [.075, .5], [.1, .64], [.2, .72], [.36, .78], [.41, .85], [.4, .88], [.35, .85], [0, .8]], fx, 0, fz, ST.surface(scene, 'white_stucco', 3, 2, { c: '#cfc8bc', bright: 1 })); K.cyl(.37, .004, fx, .862, fz, K.M('#f6f4ec', { rough: .08 }));

    // folding chairs, and who is in them
    const metal = K.M('#c9c5bc', { rough: .4, metal: .2 }), parts = [K.box(.4, .025, .38, 0, .45, 0, metal), K.box(.42, .2, .018, 0, .74, -.145, metal), K.tube([[-.2, .1, .15], [.2, .1, .15]], .009, metal), K.tube([[-.19, .1, -.13], [.19, .1, -.13]], .009, metal)];
    for (const s of [-1, 1]) parts.push(K.tube([[s * .21, 0, .2], [s * .21, .45, -.02], [s * .21, .86, -.2]], .011, metal), K.tube([[s * .19, 0, -.22], [s * .19, .44, .16]], .011, metal));
    const chair = B.Mesh.MergeMeshes(parts, true); chair.material = metal; metal.backFaceCulling = false; chair.isVisible = false; const tract = K.M('#d8c890', { rough: .9 }), people = [];
    for (let r = 0; r < 4; r++) for (const s of [-1, 1]) for (let c = 0; c < 3; c++) {
      const x = s * (.95 + c * .62), z = 6.1 - r, held = r === 0 && s === 1 && c === 0, k = chair.createInstance('ch'); k.position.set(x, 0, z); k.rotation.y = (R() - .5) * .08;
      if (!full && !held) K.box(.13, .17, .01, x, .72, z - .162, tract);
      if (held) K.plane(.34, .19, x, .74, z - .158, K.M('#ffffff', { rough: .9, tex: ST.paint(scene, 240, 136, (g, w, h) => { g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = 'bold 36px Georgia'; g.textAlign = 'center'; g.fillText('RESERVED', w / 2, 56); if (full) { g.fillStyle = '#d0508c'; g.font = 'bold 44px "Comic Sans MS", "Segoe Print"'; g.fillText('2P', w / 2 + 6, 112); } }) }));
      if (full && !held) { const v = (r * 5 + c * 2 + (s > 0 ? 3 : 0)) % 7, a = card('b' + v, () => FG.sitter(v, 0), 1.02, x, .4, z - .02), b = card('f' + v, () => FG.sitter(v, 1), 1.02, x, .4, z - .02); b.setEnabled(false); people.push([a, b, r * 6 + c + s]); }
    }
    const min = card('walt', FG.walt, 1.88, .1, 0, D - 1.62); min.stands = true;

    // light: pink and fluorescent, and the window
    const a = sky(.5, '#ffe6dc', '#a07a70'), key = lamp(0, 2.5, 3.4, '#ffeadc', .5, 9), win = lamp(0, 1.9, D - 1.1, '#fff4dc', .8, 8), beam = new B.SpotLight('b', ST.v3(0, 2.2, D - .3), ST.v3(0, -.42, -1), 1.7, 2, scene); beam.diffuse = ST.col('#ffe8c8'); beam.range = 9; win.specular.scaleInPlace(.3);
    const sh = new B.ShadowGenerator(1024, beam); sh.usePercentageCloserFiltering = true; sh.bias = .004; sh.normalBias = .02; sh.darkness = .35; scene.meshes.forEach(m => { if (!m.isAnInstance) m.receiveShadows = true; }); chair.instances.forEach(m => sh.addShadowCaster(m));
    for (const x of [-1.4, 1.4]) { K.box(.3, .06, 1.3, x, H - .03, 3.2, white); K.plane(.24, 1.22, x, H - .066, 3.2, K.M('#000000', { glow: '#fff0e0' }), 0, -flat); }
    const pipe = ST.lens(scene, cam, { bloom: .4, th: .8 }); pipe.imageProcessing.exposure = 0;

    const area = full ? [[-.5, .5, .7, 6.6], [-hw + .2, -2.55, .7, D - .5], [-hw + .2, hw - .2, .7, 2.6], [2.55, hw - .2, .7, 6.2]] : [[-hw + .2, hw - .2, .5, D - .4]];
    const solids = [[-2.5, -.68, 2.9, 6.4], [.68, 2.5, 2.9, 6.4], [rx - .28, rx + .28, rz - .28, rz + .28], [fx - .42, fx + .42, fz - .42, fz + .42], [-1.1, 1.1, D - 1.5, D]];
    const who = RM.body(scene, cam, { area, solids, start: [0, 1.3, 0], view: full ? { from: [.5, 1.75, 1.1], at: [-.05, 1.35, D], fov: .86 } : { from: [-.55, 1.6, 1.5], at: [.05, 1.32, D], fov: .84 }, shots: {
      font: { from: [fx - .55, 1.62, fz - .75], at: [fx + .02, .84, fz], fov: .62, reach: 2.8 }, register: { from: [rx + .62, 1.66, rz], at: [rx, 1.03, rz], fov: .6, reach: 2.8 },
      pew: { from: [-.42, 1.2, 4.35], at: [-.98, .68, 4.95], spot: [-.9, .8, 4.9], fov: .55, reach: 2.4 }, window: { from: [0, 1.55, D - 3.1], at: [0, 1.95, D], reach: 4.6, fov: .62, on() { min.stands = false; }, off() { min.stands = true; } },
      hymn: { from: [-2.1, 1.65, D - 1.7], at: [-2.25, 1.75, D], reach: 3.2, fov: .62 }, reserved: { from: [.35, 1.35, 5.1], at: [.95, .6, 6.05], reach: 2.6, fov: .55 }, crowd: { from: [-2.85, 1.62, 3], at: [.6, 1.02, 5.3], spot: [-.95, 1.1, 5], reach: 3, fov: .92 },
    } });
    const st = { ready: false, fade: 0, dark: live.dark ? 1 : 0 }; Promise.all(K.waits).then(() => scene.whenReadyAsync()).then(() => { st.ready = true; });
    return { camera: cam, body: who, opts: live, state: st, K, scene, takes: q => !q.out && !!q.full === full, dispose() { who.dispose(); }, update(dt, t) {
      who.update(dt, t); st.fade = ST.toward(st.fade, st.ready ? 1 : 0, 2, dt); st.dark = ST.toward(st.dark, live.dark ? 1 : 0, 1.4, dt); const d = 1 - st.dark * .72; pipe.imageProcessing.exposure = st.fade * 1.25;
      a.intensity = .5 * d; key.intensity = .5 * d * (.93 + Math.sin(t * 9) * .03 + Math.sin(t * 23) * .025); beam.intensity = 1.6 * (.6 + d * .4); flames.forEach((l, i) => { l.intensity = .45 + Math.sin(t * 11 + i * 2) * .05; });
      min.setEnabled(!!live.walt && min.stands); min.material.emissiveColor.set(d * .92 + .05, d * .9 + .05, d * .88 + .05); min.scaling.y = 1 + Math.sin(t * 1.1) * .002;
      const T = !!live.turned; for (const [p, q, i] of people) { p.setEnabled(!T); q.setEnabled(T); const lit = (.5 + (p.position.z - 3) * .075) * d; for (const m of [p, q]) { m.material.emissiveColor.set(lit * 1.02, lit * .95, lit * .88); m.rotation.z = T ? 0 : Math.sin(t * .5 + i * 1.7) * .012; } }
    } };
  };

  /* ---------- the lot ---------- */
  // a brown wagon, wood on the sides, lights off
  function wagon(K, scene) {
    const n = new ST.B.TransformNode('wagon', scene), add = m => { m.parent = n; return m; }, L = 5, paint = K.M('#3e2616', { rough: .22, metal: .3 }), wood = ST.surface(scene, 'walnut_veneer', 3, .5, { c: '#b07c4c', bright: 1.2, rough: .35 }), glass = K.M('#0a0e14', { rough: .06 }), chrome = K.M('#b8bcc0', { metal: .9, rough: .2 }), rub = K.M('#0a0a0b', { rough: .9 });
    const P = (x, p) => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return lerp(p[i - 1][1], p[i][1], ST.ease((x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]))); return p[p.length - 1][1]; };
    const hood = [[0, .55], [.02, .78], [.32, .92], [.95, .93], [1, .6]], roof = [[.3, .92], [.44, 1.4], [.62, 1.45], [.93, 1.4], [.985, .92]], q = x => Math.sign(x) * Math.pow(Math.abs(x), .28), sect = (h0, h, w, a) => [q(Math.cos(a)) * w, lerp(h0, h, (q(Math.sin(a)) + 1) / 2)];
    add(K.skin(50, 40, (u, v) => { const [z, y] = sect(.32, P(u, hood), .9 * (1 - .12 * Math.pow(Math.abs(u - .5) * 2, 6)), v * TAU); return [(u - .5) * L, y, z]; }, paint)); for (const e of [0, 1]) add(K.box(.04, .42, 1.5, (e - .5) * (L - .12), .56, 0, paint));
    add(K.skin(40, 40, (u, v) => { const x = lerp(.3, .985, u), [z, y] = sect(.86, P(x, roof), .78, v * TAU); return [(x - .5) * L, y, z * (1 - Math.max(0, y - .95) * .24)]; }, glass));
    add(K.skin(30, 16, (u, v) => { const x = lerp(.43, .945, u); return [(x - .5) * L, P(x, roof) + .012 - Math.pow(Math.abs(v - .5) * 2, 6) * .05, (v - .5) * 1.42]; }, paint));
    for (const s of [-1, 1]) {
      for (const x of [.44, .58, .72, .86, .93]) { const b = add(K.box(.05, .5, .025, (x - .5) * L + (x < .5 ? -.12 : 0), 1.14, s * .715, paint)); b.rotation.x = s * -.16; if (x < .5) b.rotation.z = -.55; }
      add(K.box(3.7, .3, .02, .3, .66, s * .9, wood)); for (const y of [.5, .82]) add(K.box(3.8, .025, .03, .3, y, s * .9, chrome));
      for (const x of [-1.55, 1.45]) { add(K.cyl(.33, .22, x, .33, s * .8, rub)).rotation.x = Math.PI / 2; add(K.cyl(.19, .235, x, .33, s * .8, chrome)).rotation.x = Math.PI / 2; }
      add(K.box(.05, .13, .34, -L / 2 + .06, .68, s * .56, K.M('#c8ccd0', { rough: .1 }))); add(K.box(.1, .13, 1.76, s * (L / 2 - .01), .45, 0, chrome));
    }
    const p = K.M('#d88aa0', { rough: 1, glow: '#4a2430' }); for (const [y, a, b] of [[1.02, .13, .13], [1.13, .1, .1], [1.24, .025, .12]]) add(K.ball(1.98, y, .3, a, b, a, p)); add(K.ball(1.98, 1.22, .36, .025, .1, .025, p)); // small and pink, against the back glass, facing backward
    return n;
  }
  const outside = o => scene => {
    const { B, K, cam, lamp, sky, card } = begin(scene, '#070a14'), live = Object.assign({}, o), Z = 12, W = 7, H = 2.9, D = 5, flat = Math.PI / 2; scene.fogMode = B.Scene.FOGMODE_EXP2; scene.fogDensity = .022; scene.fogColor = ST.col('#0a0e1a').toLinearSpace();
    const stucco = (u, v) => ST.surface(scene, 'white_stucco', u, v, { c: '#e4ddd2', bright: .95 }), trim = K.M('#8a8478', { rough: .7 }), dark = K.M('#1a1412', { rough: .8 }), roofM = K.M('#33302e', { rough: .9 }), gold = K.M('#d0a040', { metal: .8, rough: .3 }), line = K.M('#9a9684', { rough: .5 });
    K.plane(56, 56, 0, 0, 14, ST.surface(scene, 'asphalt_02', 14, 14, { bright: .85, rough: .24 }), 0, flat); for (let i = 0; i < 8; i++) K.box(.1, .006, 4.2, -9.6 + i * 2.7, .003, 6.2, line);
    K.plane(W, H, 0, H / 2, Z, stucco(6, 2.5)); for (const s of [-1, 1]) K.plane(D, H, s * W / 2, H / 2, Z + D / 2, stucco(4, 2.5), flat);
    const gable = new B.Mesh('g', scene), vd = new B.VertexData(); Object.assign(vd, { positions: [-W / 2, H, Z, W / 2, H, Z, 0, H + 1.5, Z], indices: [0, 1, 2, 0, 2, 1], normals: [0, 0, -1, 0, 0, -1, 0, 0, -1], uvs: [0, 0, 6, 0, 3, 1.5] }); vd.applyToMesh(gable); gable.material = stucco(1, 1);
    for (const s of [-1, 1]) { const len = Math.hypot(W / 2 + .35, 1.65), ry = -s * Math.atan2(1.5, W / 2); K.box(len, .12, D + .8, s * (W / 4 + .1), H + .73, Z + D / 2 - .2, roofM).rotation.z = ry; K.box(len, .2, .06, s * (W / 4 + .1), H + .7, Z - .6, trim).rotation.z = ry; }
    // a steeple made of plywood
    K.box(1.1, 1.5, 1.1, 0, H + 2, Z + .7, stucco(1, 1)); K.lathe([[.86, 0], [0, 1.9]], 0, H + 2.75, Z + .7, roofM, 4).rotation.y = Math.PI / 4; K.box(.05, .7, .05, 0, H + 4.9, Z + .7, gold); K.box(.38, .05, .05, 0, H + 5, Z + .7, gold); K.plane(.5, .8, 0, H + 2.05, Z + .14, dark); for (let i = 0; i < 6; i++) K.box(.54, .03, .05, 0, H + 1.72 + i * .13, Z + .12, trim).rotation.x = .5;
    // the door, and windows lit from nothing
    const wood = ST.surface(scene, 'walnut_veneer', 1, 1, { c: '#8a5a38', rough: .4 }), pane = K.M('#000000', { rough: .2, glow: '#fff6e0', tex: ST.paint(scene, 128, 224, (g, w, h) => { const c = ['#f6e8b8', '#e8b8c0', '#c0d0f0', '#d8f0c8']; for (let y = 0; y < 7; y++) for (let x = 0; x < 4; x++) { g.fillStyle = c[(x * 3 + y * 5) % 4]; g.fillRect(x * 32, y * 32, 32, 32); } g.strokeStyle = '#1a140c'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }) });
    for (const s of [-1, 1]) { K.box(.56, 2.1, .06, s * .29, 1.05, Z - .03, wood); K.box(.3, .7, .03, s * .29, 1.45, Z - .06, dark); K.box(.3, .5, .03, s * .29, .5, Z - .06, dark); K.ball(s * .06, 1.02, Z - .1, .05, .05, .05, gold); K.box(.1, 2.2, .14, s * .64, 1.1, Z - .04, trim); K.box(.94, 1.5, .1, s * 2.1, 1.5, Z - .03, trim); K.plane(.78, 1.34, s * 2.1, 1.5, Z - .09, pane); }
    K.box(1.4, .12, .16, 0, 2.18, Z - .04, trim); K.box(1.9, .12, .9, 0, .06, Z - .45, K.M('#7c786e', { rough: .9 }));
    // the neon. one letter is out.
    const sign = K.plane(5.6, .78, 0, 2.72, Z - .72, ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 1400, 196, (g, w, h) => {
      g.fillStyle = '#140c12'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2430'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.font = 'italic bold 104px Georgia'; const s = 'Silver Bells Chape', x = (w - g.measureText(s + 'l').width) / 2;
      g.shadowColor = '#ff5aa8'; g.shadowBlur = 26; g.strokeStyle = '#ff8ac4'; g.lineWidth = 7; g.strokeText(s, x, 112); g.shadowBlur = 6; g.strokeStyle = '#ffe4f2'; g.lineWidth = 2.5; g.strokeText(s, x, 112); g.shadowBlur = 0; g.strokeStyle = '#4a2438'; g.lineWidth = 5; g.strokeText('l', x + g.measureText(s).width, 112);
      g.font = 'bold 34px Arial'; g.fillStyle = '#ffd0a0'; g.shadowColor = '#ff9040'; g.shadowBlur = 14; g.textAlign = 'center'; g.fillText('OPEN 24 HRS   \u00b7   NO WAITING', w / 2, 168);
    }) })); K.box(5.7, .86, .1, 0, 2.72, Z - .66, dark); for (const s of [-1, 1]) K.box(.05, .05, .7, s * 2.4, 2.85, Z - .35, trim);
    // the drive-up window, like a bank
    const dx = 4.75, px = dx - 1.75, pz = Z - 1.6, steel = K.M('#6a6e72', { metal: .6, rough: .35 }); K.box(2.4, 2.5, 3, dx, 1.25, Z + 1.6, stucco(2, 2)); K.box(2.9, .1, 1.7, dx, 2.56, Z - .3, trim); for (const s of [-1, 1]) K.box(.08, 2.5, .08, dx + s * 1.3, 1.25, Z - 1.05, trim);
    K.box(1.3, .95, .08, dx, 1.5, Z + .08, steel); const booth = K.M('#000000', { glow: '#ffc478', rough: 1 }); K.plane(1.14, .8, dx, 1.5, Z + .03, booth); for (let i = 0; i < 9; i++) K.box(.014, .8, .02, dx - .5 + i * .125, 1.5, Z + .02, dark); K.box(1.3, .05, .3, dx, 1, Z - .02, steel);
    K.plane(2.3, .36, dx, 2.3, Z - 1.1, ST.mat(scene, { flat: true, glow: '#a8a0a0', tex: ST.paint(scene, 640, 100, (g, w, h) => { g.fillStyle = '#e8dcd4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0306c'; g.textAlign = 'center'; g.font = 'italic bold 50px "Segoe Script", Georgia'; g.fillText('Confessions', w / 2, 50); g.font = 'bold 20px Georgia'; g.fillText('DRIVE UP \u00b7 PLEASE HAVE YOUR SINS READY', w / 2, 84); }) }));
    K.box(.09, 1.15, .09, px, .57, pz, trim); K.box(.34, .4, .2, px, 1.28, pz, K.M('#b0aca0', { rough: .5 })); for (let i = 0; i < 5; i++) K.box(.24, .014, .02, px, 1.18 + i * .045, pz - .105, dark); K.box(.02, .02, .02, px + .11, 1.43, pz - .1, K.M('#000000', { glow: '#ff3020' })); // the speaker
    // the machine, on the left: the only light he trusts
    const vx = -6.6; K.box(1.05, 1.95, .8, vx, .98, Z - 1, K.M('#5a1428', { rough: .3 })); K.plane(.92, 1.35, vx, 1.2, Z - 1.41, ST.mat(scene, { flat: true, glow: '#d8d8d8', tex: ST.paint(scene, 256, 360, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#f0587e'); q.addColorStop(1, '#8a2444'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe8f0'; g.font = 'italic bold 96px Georgia'; g.textAlign = 'center'; g.fillText('TaB', w * .42, 130); g.fillStyle = '#2a0a14'; g.fillRect(w * .78, 16, w * .18, h - 32); }) }));
    K.box(4.5, 3, 5, -8.6, 1.5, Z + 2.2, ST.surface(scene, 'white_stucco', 3, 2, { c: '#c88868', bright: .9 })); K.box(5, .16, 6, -8.4, 3.05, Z + 1.8, roofM);
    // the town, behind
    for (let i = 0; i < 5; i++) K.box(.12, 7, .12, -14 + i * 8, 3.5, Z + 12, dark); const far = K.M('#0b0d14', { rough: 1 }), lit = K.M('#000000', { glow: '#a87838' }); for (const [x, h] of [[-9, 5], [2, 7], [10, 4], [18, 6]]) { K.box(7, h, 3, x, h / 2, Z + 17, far); for (let i = 0; i < 4; i++) K.plane(.4, .55, x - 2.4 + i * 1.5, 1 + ((i * 7 + h) % Math.max(1, h - 2)), Z + 15.45, lit); }
    sky(.3, '#8a9cc8', '#2c2830'); const neon = lamp(0, 2.6, Z - 2.2, '#ff5aa4', 1.5, 10), bl = lamp(dx, 1.6, Z - 1.2, '#ffb870', 1.1, 6); lamp(vx, 1.3, Z - 2.6, '#ff80a0', .9, 6); for (const s of [-1, 1]) lamp(s * 2.1, 1.4, Z - 1.4, '#fff0d8', .5, 4);
    const drop = ST.paint(scene, 16, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(200,220,255,0)'); q.addColorStop(1, 'rgba(210,228,255,.8)'); g.clearRect(0, 0, w, h); g.fillStyle = q; g.fillRect(7, 0, 2, h); }); drop.hasAlpha = true;
    const rain = new B.ParticleSystem('rain', 1500, scene); Object.assign(rain, { particleTexture: drop, emitter: ST.v3(0, 7, 6), minEmitBox: ST.v3(-9, 0, -5), maxEmitBox: ST.v3(9, 0, 9), direction1: ST.v3(-.5, -9, 0), direction2: ST.v3(-.5, -9, 0), minEmitPower: 1, maxEmitPower: 1.25, minLifeTime: .78, maxLifeTime: .78, emitRate: 1800, minSize: 1, maxSize: 1, minScaleX: .1, maxScaleX: .1, minScaleY: .5, maxScaleY: .5, color1: new B.Color4(.5, .6, .75, .3), color2: new B.Color4(.5, .6, .75, .3), billboardMode: B.ParticleSystem.BILLBOARDMODE_Y, preWarmCycles: 60 }); rain.start();
    const car = wagon(K, scene); car.position.set(-14, 0, Z - 3.1); car.rotation.y = Math.PI; car.setEnabled(false);
    const pipe = ST.lens(scene, cam, { bloom: .5, th: .7 }); pipe.imageProcessing.exposure = 0;
    const lot = { from: [-1.6, 1.62, 1.2], at: [.6, 2.3, Z], fov: .8 }, atBooth = { from: [px - .9, 1.62, pz - 2.2], at: [dx - .1, 1.5, Z], fov: .8 }, close = { from: [dx - .35, 1.55, Z - .95], at: [dx, 1.5, Z], fov: .7 }, behind = { from: [dx + 1.2, 1.55, Z - 1.4], at: [-1.6, .75, Z - 3.4], fov: .85 };
    const view = () => live.wagon ? behind : live.dark ? close : live.booth ? atBooth : lot, V = Object.assign({}, view());
    const who = RM.body(scene, cam, { area: [[-6, 6, .8, Z - 1.1]], solids: [[px - .2, px + .2, pz - .2, pz + .2]], start: [-1.6, 1.4, .13], view: V, shots: { chapel: { from: [0, 1.6, Z - 3], at: [0, 1.35, Z], spot: [0, 1.6, Z - .4], reach: 7.5, fov: .75 } } });
    const face = card('reader', FG.reader, .84, dx, 1.08, Z + .026); face.billboardMode = 0; face.scaling.x = 1.36; face.visibility = 0;
    const st = { ready: false, fade: 0, dark: 0, car: 0 }; scene.whenReadyAsync().then(() => { st.ready = true; });
    return { camera: cam, body: who, opts: live, state: st, K, scene, takes: q => !!q.out, dispose() { who.dispose(); }, update(dt, t) {
      Object.assign(V, view()); who.update(dt, t); st.fade = ST.toward(st.fade, st.ready ? 1 : 0, 2, dt); st.dark = ST.toward(st.dark, live.dark ? 1 : 0, 1.4, dt); pipe.imageProcessing.exposure = st.fade * 1.6;
      const b = Math.random() < .03 ? .35 : 1, e = 1 - st.dark; neon.intensity = 1.5 * b; sign.material.emissiveColor.set(b, b, b);
      bl.diffuse.set(lerp(.28, 1, e), lerp(.5, .72, e), lerp(1, .44, e)); bl.intensity = 1.1 + Math.sin(t * 3) * .08; booth.emissiveColor.set(lerp(.05, 1, e), lerp(.12, .56, e), lerp(.32, .2, e)); // the light in the window goes blue: somebody reading a screen
      face.visibility = live.dark ? st.dark : 0; face.setEnabled(face.visibility > .01); face.position.x = dx + Math.sin(t * .4) * .012; const g = .5 + Math.sin(t * 5.3) * .05; face.material.emissiveColor.set(g, g, g);
      car.setEnabled(!!live.wagon); if (live.wagon) { st.car = Math.min(1, st.car + dt / 6); car.position.x = lerp(-13, .4, 1 - Math.pow(1 - st.car, 3)); }
    } };
  };
  SETS.chapel = o => o.out ? outside(o) : inside(o);
})();
