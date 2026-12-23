/* backrooms.js — the rest of Andy's rooms: the one from 1987, by night and in the morning; Ward 3 East;
   and the storeroom behind the arcade. Same kit and same walking as Room 12 (room.js). */
'use strict';
(() => {
  const { lerp } = TW, ST = TW.Stage, RM = TW.Room, FG = TW.Figures, { SETS, NEEDS } = RM, TAU = Math.PI * 2, H_EYE = 1.55, flat = Math.PI / 2;

  // what every place needs before anything is put in it
  function begin(scene, clear) {
    const B = ST.B, K = RM.kit(scene); K.scene = scene; scene.clearColor = ST.col(clear || '#000000').toLinearSpace().toColor4(1); scene.ambientColor = B.Color3.Black();
    const cam = new B.FreeCamera('eye', ST.v3(0, H_EYE, 0), scene); cam.minZ = .04; cam.maxZ = 90; cam.inputs.clear();
    const lamp = (x, y, z, c, i, r) => { const l = new B.PointLight('l', ST.v3(x, y, z), scene); l.diffuse = ST.col(c); l.intensity = i; l.range = r; return l; };
    const sky = (i, c, g) => { const a = new B.HemisphericLight('a', ST.v3(0, 1, 0), scene); a.intensity = i; a.diffuse = ST.col(c); a.groundColor = ST.col(g); a.specular = B.Color3.Black(); return a; };
    // a painted cut-out standing in the room, turned to you
    const card = RM.card(scene);
    return { B, K, cam, lamp, sky, card };
  }

  /* ---------- the motel room, June 1987 ---------- */
  const then = o => { const q = Object.assign({ lvl: 6, then: true, dark: true }, o); return SETS.motel(q, TW.Motel.ROOMS[q.lvl]); };
  SETS.tv = o => then(o);

  /* ---------- a hospital room ---------- */
  NEEDS.ward = ['painted_plaster_wall', 'floor_tiles_06', 'ceiling_interior', 'velour_velvet', 'wheelchair_01', 'painted_wooden_chair_01'];
  SETS.ward = o => scene => {
    const { B, K, cam, lamp, sky } = begin(scene, '#0a0d0b'), W = 4.6, D = 5, H = 2.7, hw = W / 2, live = Object.assign({}, o);
    const steel = K.M('#b4b8b8', { metal: .7, rough: .35 }), cream = K.M('#c8c8b8', { rough: .5 }), dark = K.M('#1c201e', { rough: .6 }), sheet = K.M('#dfe2dc', { rough: .95 });
    const wall = (u, v) => ST.surface(scene, 'painted_plaster_wall', u, v, { c: '#b4c6b0', bright: 1.1, rough: .7 }), low = K.M('#7d9480', { rough: .5 }), rail = K.M('#5c6e60', { rough: .5 });
    K.plane(W, D, 0, 0, D / 2, ST.surface(scene, 'floor_tiles_06', 3, 3.3, { c: '#c4ccbc', bright: 1.1, rough: .28 }), 0, flat); K.plane(W, D, 0, H, D / 2, ST.surface(scene, 'ceiling_interior', 4, 4, { c: '#dfe4d8', bright: 1.7 }), 0, flat);
    for (const s of [-1, 1]) { K.plane(D, H, s * hw, H / 2, D / 2, wall(4, 2), flat); K.box(.012, 1.1, D, s * (hw - .006), .55, D / 2, low); K.box(.05, .12, D, s * (hw - .03), 1.02, D / 2, rail); }
    K.plane(W, H, 0, H / 2, 0, wall(3.6, 2)); K.plane(W, H, 0, H / 2, D, wall(3.6, 2)); K.box(W, 1.1, .012, 0, .55, D - .006, low);
    // the window. it doesn't open.
    const wx = -.75, wy = 1.6, pane = K.M('#000000', { glow: '#c4d4e4' }); K.plane(1.5, 1.25, wx, wy, D - .02, pane); for (const s of [-1, 1]) { K.box(.06, 1.35, .08, wx + s * .78, wy, D - .04, cream); K.box(1.62, .06, .1, wx, wy + s * .66, D - .05, cream); }
    for (let i = 0; i < 24; i++) K.box(1.48, .004, .044, wx, wy - .6 + i * .052, D - .07, cream).rotation.x = .55; for (const s of [-1, 1]) K.box(.004, 1.24, .004, wx + s * .5, wy, D - .1, cream); K.tube([[wx + .68, wy + .6, D - .11], [wx + .69, wy, D - .11], [wx + .68, wy - .25, D - .11]], .004, cream);
    // the bed, against the right wall, and somebody has got up out of it
    const bz = 3.1, bl = 2.02, bw = .92, top = .68, x0 = hw - .12 - bl, x1 = hw - .12; const q = K.M('#a9b8b4', { rough: .95 }); q.bumpTexture = ST.surface(scene, 'velour_velvet', 3, 3).bumpTexture;
    K.box(bl, .15, bw, (x0 + x1) / 2, top - .1, bz, sheet); K.box(bl + .04, .05, bw + .04, (x0 + x1) / 2, top - .21, bz, steel);
    K.skin(40, 26, (u, v) => { const x = lerp(x0 - .015, x1 - .62, u), e = (v - .5) * 2, r = Math.max(0, Math.abs(e) - .84) / .16; return [x, top + .012 + Math.sin(u * 9 + v * 4) * .007 + Math.sin(v * 13 + u * 3) * .006 - r * r * .26 + Math.max(0, u - .86) * .4 * (1 - r), bz + e * (bw / 2 + .045) - Math.sign(e) * r * .02 * Math.sin(u * 30)]; }, q);
    K.skin(24, 20, (u, v) => { const a = v * TAU, w = Math.pow(Math.max(0, Math.sin(u * Math.PI)), .3), c = Math.cos(a), s = Math.sin(a); return [x1 - .27 + c * .19 * w, top + .075 + s * .075 * w - (s > 0 ? Math.exp(-Math.pow((u - .5) * 5, 2)) * .045 : 0), bz + (u - .5) * .62]; }, sheet);
    for (const [x, h] of [[x0 - .03, .95], [x1 + .03, 1.12]]) { K.tube([[x, .1, bz - bw / 2], [x, h, bz - bw / 2], [x, h + .04, bz], [x, h, bz + bw / 2], [x, .1, bz + bw / 2]], .018, steel); for (let i = 1; i < 5; i++) K.tube([[x, top - .2, bz - bw / 2 + i * bw / 5], [x, h, bz - bw / 2 + i * bw / 5]], .008, steel); for (const s of [-1, 1]) K.ball(x, .06, bz + s * bw / 2, .05, .06, .025, dark); }
    for (const s of [-1, 1]) { const y = s > 0 ? top + .3 : top - .02; K.tube([[x0 + .5, y, bz + s * (bw / 2 + .04)], [x1 - .3, y, bz + s * (bw / 2 + .04)]], .012, steel); K.tube([[x0 + .5, y - .18, bz + s * (bw / 2 + .04)], [x1 - .3, y - .18, bz + s * (bw / 2 + .04)]], .012, steel); for (let i = 0; i < 4; i++) { const x = lerp(x0 + .5, x1 - .3, i / 3); K.tube([[x, y, bz + s * (bw / 2 + .04)], [x, y - .32, bz + s * (bw / 2 + .04)]], .009, steel); } }
    // the curtain on its track, half pulled
    const cur = ST.surface(scene, 'velour_velvet', 2, 1, { c: '#8fb0a4', rough: .95 }); cur.albedoTexture = null; cur.albedoColor = ST.col('#8fb0a4').toLinearSpace(); K.curtain(x0 - .1, x0 + .85, .35, 2.2, bz + .78, cur, 3); K.tube([[x0 - .3, 2.24, bz + .78], [hw, 2.24, bz + .78]], .012, steel);
    // the drip
    const ix = x1 - .5, iz = bz - .72; K.tube([[ix, .05, iz], [ix, 2, iz]], .011, steel); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; K.tube([[ix, .1, iz], [ix + Math.cos(a) * .24, .04, iz + Math.sin(a) * .24]], .01, steel); } K.tube([[ix - .1, 1.94, iz], [ix, 2, iz], [ix + .1, 1.94, iz]], .006, steel);
    K.ball(ix - .1, 1.78, iz, .065, .13, .022, K.M('#dfe8ea', { rough: .1, a: .55 })); K.tube([[ix - .1, 1.65, iz], [ix - .12, 1.3, iz + .03], [ix - .2, .9, iz + .16], [ix - .3, top + .04, bz - .3]], .003, K.M('#e8eeee', { rough: .2 }));
    // the machines
    const mx = x1 - .2, mz = bz + .62, scr = ST.paint(scene, 256, 192, () => {}), sm = ST.mat(scene, { flat: true, glow: '#ffffff', tex: scr }), box = [K.box(.34, .28, .3, mx, 1.42, mz, cream), K.box(.4, .03, .36, mx, 1.26, mz, steel), K.box(.05, 1.25, .05, mx, .63, mz, steel), K.box(.4, .3, .32, mx, .8, mz, cream)], sp = K.plane(.25, .2, mx - .176, 1.43, mz, sm, flat); box.push(sp); for (let i = 0; i < 4; i++) box.push(K.ball(mx - .205, .74 + (i % 2) * .1, mz - .08 + (i >> 1) * .14, .016, .016, .016, dark));
    const green = lamp(mx - .5, 1.4, mz - .1, '#50ff90', 0, 2.4);
    K.box(.3, .2, .1, 1.35, 2.02, D - .06, cream); K.box(.42, .32, .012, -1.98 + .35, 1.62, .02, cream); // nothing on either of them
    K.model('wheelchair_01', .95, 'y', -1.55, 0, 3.35, Math.PI * .78); K.model('painted_wooden_chair_01', .88, 'y', .15, 0, 3.95, 2.7);
    K.plane(.56, .44, -hw + .02, 1.75, 2.5, K.M('#ffffff', { rough: .6, tex: ST.paint(scene, 512, 400, (g, w, h) => { g.fillStyle = '#e9e6d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a4a40'; g.font = 'bold 44px Arial'; g.textAlign = 'center'; g.fillText('WARD 3 EAST', w / 2, 70); g.font = '30px Arial'; ['TODAY IS', '', 'YOUR NURSE IS', ''].forEach((s, i) => g.fillText(s, w / 2, 140 + i * 62)); g.strokeStyle = '#8a958a'; g.lineWidth = 2; for (const y of [212, 336]) { g.beginPath(); g.moveTo(90, y); g.lineTo(w - 90, y); g.stroke(); } }) }), -flat);
    // light
    const tube = K.M('#000000', { glow: '#eafff0' }); for (const z of [1.5, 3.4]) { K.box(.2, .05, 1.25, 0, H - .03, z, cream); K.plane(.15, 1.18, 0, H - .06, z, tube, 0, -flat); }
    const a = sky(.6, '#e8f4e8', '#6a7a6c'), l1 = lamp(0, 2.35, 1.5, '#e4fff0', .6, 7), l2 = lamp(0, 2.35, 3.4, '#e4fff0', .7, 7); l1.specular.scaleInPlace(.4); l2.specular.scaleInPlace(.4);
    const sun = new B.SpotLight('w', ST.v3(wx, 2.1, D + .6), ST.v3(.1, -.5, -1), 1.6, 3, scene); sun.diffuse = ST.col('#b8ccec'); sun.range = 8; sun.intensity = .8;
    const down = new B.SpotLight('d', ST.v3(-.3, 2.6, 2.4), ST.v3(.15, -1, .15), 2.6, 1, scene); down.diffuse = ST.col('#e4fff0'); down.intensity = .7; down.range = 6; const sh = new B.ShadowGenerator(1024, down); sh.usePercentageCloserFiltering = true; sh.bias = .004; sh.normalBias = .02; sh.darkness = .2;
    const cast = m => { m.receiveShadows = true; if (m.position.y < 2.3 || !m.position.y) sh.addShadowCaster(m, false); }; scene.meshes.forEach(cast);
    const pipe = ST.lens(scene, cam, { bloom: .3, th: .85 }); pipe.imageProcessing.exposure = 0;
    const who = RM.body(scene, cam, { area: [[-hw + .3, hw - .3, .3, D - .3]], solids: [], start: [-1.2, .6, .3], view: { from: [-1.35, 1.42, .45], at: [.55, .95, 3.6], fov: .92 }, shots: {} });
    const st = { ready: false, fade: 0, on: live.off ? 0 : 1, n: 0, x: 0 }; Promise.all(K.waits).then(ns => { ns.forEach(n => n && n.meshes && n.meshes.forEach(cast)); return scene.whenReadyAsync(); }).then(() => { st.ready = true; });
    const g = scr.getContext(); g.fillStyle = '#020604'; g.fillRect(0, 0, 256, 192); scr.update();
    return { camera: cam, body: who, opts: live, state: st, K, scene, takes: () => true, dispose() { who.dispose(); }, update(dt, t) {
      who.update(dt, t); st.fade = ST.toward(st.fade, st.ready ? 1 : 0, 2, dt); pipe.imageProcessing.exposure = st.fade * 1.15;
      const f = Math.sin(t * .37) > .93 && Math.random() < .3 ? .45 : 1; l2.intensity = .7 * f; tube.emissiveIntensity = .7 + f * .3; a.intensity = .5 + f * .06;
      const m = !!live.machines; box.forEach(b => b.setEnabled(m)); st.on = ST.toward(st.on, live.off ? 0 : 1, .9, dt); green.intensity = m ? st.on * .5 : 0; sm.emissiveColor.set(st.on, st.on, st.on);
      if (m && st.on > .02) for (st.n += dt * 30; st.n >= 1; st.n--) { // the trace, thirty steps a second
        const x = st.x, nx = (x + 3) % 256, y = q => { const p = (q % 86) / 86; return 80 - (p > .4 && p < .44 ? 44 : p >= .44 && p < .48 ? -18 : p > .6 && p < .7 ? 8 : 0); }; g.fillStyle = '#020604'; g.fillRect(x, 0, 16, 192); g.lineWidth = 3; g.strokeStyle = '#5cff98'; g.beginPath(); g.moveTo(x, y(x)); g.lineTo(x + 3, y(x + 3)); g.stroke();
        g.strokeStyle = '#ffe070'; g.beginPath(); g.moveTo(x, 146 + Math.sin(x * .074) * 14); g.lineTo(x + 3, 146 + Math.sin((x + 3) * .074) * 14); g.stroke(); st.x = nx < 3 ? 0 : nx; scr.update();
      }
    } };
  };

  /* ---------- the storeroom ---------- */
  NEEDS.store = ['concrete_floor_worn_001', 'painted_plaster_wall', 'velour_velvet', 'walnut_veneer', 'painted_metal_shutter', 'metal_trash_can'];
  // a cabinet: its side is one outline, walked round and closed onto its middle
  const SIDE = [[-.4, 0], [-.4, 1.78], [-.3, 1.86], [.26, 1.86], [.36, 1.78], [.3, 1.58], [.1, 1.5], [-.02, 1.06], [.4, .92], [.42, .84], [.3, .78], [.3, 0], [-.4, 0]];
  const edge = u => { const k = Math.min(SIDE.length - 1.0001, u * (SIDE.length - 1)), i = k | 0; return [lerp(SIDE[i][0], SIDE[i + 1][0], k - i), lerp(SIDE[i][1], SIDE[i + 1][1], k - i)]; };
  function cabinet(K, scene, m) {
    const n = new ST.B.TransformNode('cab', scene), add = x => { x.parent = n; return x; }, N = (SIDE.length - 1) * 4, w = .33; m.backFaceCulling = false;
    for (let i = 0; i < SIDE.length - 1; i++) { if (i === 6) continue; const [a, b] = [SIDE[i], SIDE[i + 1]]; if (i === 0) continue; add(K.skin(1, 1, (u, v) => [(v - .5) * 2 * w, lerp(a[1], b[1], u), -lerp(a[0], b[0], u)], m)); } // front, top and underneath. the back is off.
    for (const s of [-1, 1]) add(K.skin(N, 1, (u, v) => { const e = edge(u); return [s * w, lerp(e[1], 1.0, v), -lerp(e[0], -.12, v)]; }, m));
    return n;
  }
  SETS.store = o => scene => {
    const { B, K, cam, lamp, sky } = begin(scene, '#040303'), W = 6.6, D = 7, H = 2.9, hw = W / 2, live = Object.assign({}, o), R = TW.seeded(66);
    const block = (u, v) => { const m = ST.surface(scene, 'painted_plaster_wall', u, v, { c: '#8c8474', bright: 1, rough: .9 }); return m; }, dark = K.M('#1a1816', { rough: .8 }), steel = K.M('#6c6c6a', { metal: .6, rough: .5 }), board = K.M('#7a6040', { rough: .95 });
    K.plane(W, D, 0, 0, D / 2, ST.surface(scene, 'concrete_floor_worn_001', 3, 3.2, { bright: 1.5, rough: .7 }), 0, flat); K.plane(W, D, 0, H, D / 2, K.M('#2a2622', { rough: 1 }), 0, flat);
    for (const s of [-1, 1]) K.plane(D, H, s * hw, H / 2, D / 2, block(4, 1.7), flat); K.plane(W, H, 0, H / 2, 0, block(4, 1.7)); K.plane(W, H, 0, H / 2, D, block(4, 1.7));
    for (const [x, y, r] of [[-1.6, 2.72, .06], [-1.38, 2.76, .035], [2.1, 2.7, .08]]) K.tube([[x, y, 0], [x, y, D]], r, steel); K.plane(2.2, 2.3, 1.5, 1.15, .02, ST.surface(scene, 'painted_metal_shutter', 1, 1, { c: '#8a8678', rough: .5 }), Math.PI); // the way out to the loading dock, down
    // what they put over things
    const cloth = K.M('#a39c8c', { rough: 1 }); cloth.backFaceCulling = false; cloth.bumpTexture = ST.surface(scene, 'velour_velvet', 3, 4).bumpTexture;
    const solids = [], drape = (x, z, ry, w, d, h, s) => {
      const n = new B.TransformNode('d', scene); n.position.set(x, 0, z); n.rotation.y = ry; const sq = a => { const c = Math.cos(a), q = Math.sin(a), p = v => Math.sign(v) * Math.pow(Math.abs(v), .34); return [p(c), p(q)]; };
      K.skin(120, 34, (u, v) => { const a = u * TAU, [cx, cz] = sq(a), k = v < .2 ? v / .2 : 1, f = v < .2 ? 0 : (v - .2) / .8, fold = (Math.sin(a * 9 + s) * .5 + Math.sin(a * 17 + s * 2.3) * .32 + Math.sin(a * 4 + s) * .4) * .055 * Math.pow(f, .8), out = 1 + f * .16;
        return [cx * (w * out * k + fold), (v < .2 ? h + Math.sin(a * 3 + s) * .015 * k - Math.pow(k, 8) * .03 - (1 - k) * .012 : lerp(h - .03, .02 + Math.max(0, Math.sin(a * 5 + s)) * .06, Math.pow(f, .95))) + (cz < 0 && v < .3 ? 0 : 0), cz * (d * out * k + fold)]; }, cloth).parent = n;
      const r = Math.max(w, d) * 1.05; solids.push([x - r, x + r, z - r, z + r]);
    };
    [[-2.75, 6.3, .1], [-1.8, 6.4, -.08], [2.72, 6.3, .06], [1.85, 6.42, -.1], [-2.8, 4.85, 1.5], [-2.78, 3.75, 1.62], [-2.8, 2.5, 1.5], [2.8, 4.9, -1.52], [2.78, 3.7, -1.6]].forEach(([x, z, r], i) => drape(x, z, r, .36, .44, 1.62 + (i * 37 % 5) * .07, i * 1.9)); drape(2.6, 2.4, .3, .55, .8, .95, 4);
    // the one that isn't covered
    const tar = K.M('#0a0a0b', { rough: .32 }); tar.bumpTexture = ST.surface(scene, 'velour_velvet', .4, .5).bumpTexture; tar.bumpTexture.level = 1.4; const cab = cabinet(K, scene, tar); cab.position.set(.15, 0, 5.1); cab.rotation.y = .34; const put = m => { m.parent = cab; return m; };
    const scr = ST.paint(scene, 384, 320, () => {}), sm = ST.mat(scene, { flat: true, glow: '#ffffff', tex: scr }), s0 = put(K.plane(.54, .46, 0, 1.29, -.05, sm)); s0.rotation.x = .27; { const t = K.lathe([[.0, .3], [.07, .3], [.08, .2], [.27, .03], [.3, .012]], 0, 1.29, -.04, K.M('#14130f', { rough: .35 })); t.rotation.x = Math.PI / 2 + .27; put(t); } // set back in the bezel, with the tube behind it
    put(K.box(.66, .06, .02, 0, 1.06, .0, tar)); for (const [x, c] of [[-.2, '#141414'], [.14, '#161616']]) { put(K.cyl(.008, .1, x, .97, -.2, steel)); put(K.ball(x, 1.03, -.2, .022, .022, .022, K.M(c, { rough: .2 }))); for (let i = 0; i < 2; i++) put(K.cyl(.017, .02, x + .08 + i * .05, .975 - .003, -.2, K.M('#1c1c1c', { rough: .3 }))); }
    put(K.box(.3, .42, .012, 0, .42, -.303, tar)); for (const s of [-1, 1]) put(K.box(.025, .06, .02, s * .06, .5, -.312, steel)); const tape = K.M('#a8a088', { rough: .35 }); for (const [y, r] of [[.5, .12], [.36, -.09], [.6, -.05]]) put(K.box(.42, .05, .006, 0, y, -.318, tape)).rotation.z = r;
    for (let i = 0; i < 26; i++) put(K.box(.006 + R() * .005, .1 + R() * .4, .003, (R() - .5) * .6, .62 - R() * .16, -.302, tar)); // done in a hurry
    // inside: a board, and one gold sticker
    const pcb = K.M('#ffffff', { rough: .5, tex: ST.paint(scene, 512, 640, (g, w, h) => {
      g.fillStyle = '#12402a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f7a4c'; g.lineWidth = 2; for (let i = 0; i < 130; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { if (k % 2) x += (R() - .5) * 170; else y += (R() - .5) * 170; g.lineTo(x, y); } g.stroke(); }
      for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const x = 40 + i * 118, y = 36 + j * 84, big = i === 1 && j === 3; if (i === 2 && j === 3) continue; const cw = big ? 170 : 88, ch = big ? 62 : 40; g.fillStyle = '#c8c8c0'; for (let k = 0; k < cw / 11; k++) { g.fillRect(x + k * 11 + 3, y - 5, 4, 6); g.fillRect(x + k * 11 + 3, y + ch - 1, 4, 6); } g.fillStyle = '#121212'; g.fillRect(x, y, cw, ch); g.strokeStyle = 'rgba(190,190,190,.75)'; g.lineWidth = 1.5; if (!big) for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(x + R() * cw, y + 4); g.lineTo(x + R() * cw, y + ch - 4); g.stroke(); }
        if (big) { const q = g.createRadialGradient(x + 85, y + 28, 4, x + 85, y + 31, 34); q.addColorStop(0, '#fff2a0'); q.addColorStop(1, '#c89018'); g.fillStyle = q; g.beginPath(); g.arc(x + 85, y + 31, 28, 0, 7); g.fill(); g.fillStyle = '#7a4c08'; g.beginPath(); g.arc(x + 85, y + 18, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 85, y + 22); g.lineTo(x + 97, y + 50); g.lineTo(x + 73, y + 50); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + 85, y + 27); g.quadraticCurveTo(x + 85 + s * 22, y + 8, x + 85 + s * 23, y + 36); g.fill(); } } }
    }) }); put(K.plane(.5, .62, 0, 1.02, .3, pcb, Math.PI)); put(K.box(.62, .04, .5, 0, .66, .08, board)); put(K.box(.62, .02, .55, 0, .04, .05, dark)); for (let i = 0; i < 7; i++) put(K.tube([[-.2 + i * .06, .74, .3], [-.22 + i * .05, .62, .36], [-.1 + i * .03, .4, .3], [-.05 + i * .02, .1, .2]], .005, K.M(['#a02020', '#d0b020', '#2040a0', '#208040', '#d0d0d0', '#101010', '#a05010'][i], { rough: .5 })));
    const p = K.box(.62, 1.5, .02, 1.02, .74, 6.62, tar); p.rotation.x = .16; // the panel, leaned on the wall
    K.tube([[.15, .1, 5.5], [.5, .012, 5.9], [1.2, .012, 6.6], [1.4, .3, D - .02]], .008, dark); solids.push([-.32, .62, 4.65, 5.55]);
    // odds and ends
    K.box(.5, .4, .4, -1.1, .2, .5, board); K.box(.44, .34, .42, -1.12, .57, .52, board).rotation.y = .2; K.box(.6, .45, .5, -1.8, .23, .55, board).rotation.y = -.15; solids.push([-2.2, -.8, 0, .85]); K.model('metal_trash_can', .6, 'y', .05, 0, .45, .4); solids.push([-.25, .35, .1, .75]);
    // one bulb, and the screen
    const bx = -.35, bz = 3.3, bulb = K.M('#000000', { glow: '#fff0c8' }); K.tube([[bx, H, bz], [bx, 2.42, bz]], .005, dark); K.cyl(.022, .06, bx, 2.4, bz, dark); K.ball(bx, 2.33, bz, .035, .045, .035, bulb);
    const a = sky(.16, '#c8b090', '#2a241c'), hang = new B.SpotLight('h', ST.v3(bx, 2.36, bz), ST.v3(0, -1, .06), 3, .6, scene); hang.diffuse = ST.col('#ffd89a'); hang.intensity = 1.5; hang.range = 7; const fill = lamp(bx, 2.1, bz, '#ffd49a', .45, 6), gl = lamp(.0, 1.25, 4.35, '#ffb838', .8, 3);
    const sh = new B.ShadowGenerator(1024, hang); sh.usePercentageCloserFiltering = true; sh.bias = .004; sh.normalBias = .02; sh.darkness = .12; scene.meshes.forEach(m => { m.receiveShadows = true; if (m.material !== bulb && !/plane/i.test(m.name)) sh.addShadowCaster(m, false); });
    const pipe = ST.lens(scene, cam, { bloom: .45, th: .75 }); pipe.imageProcessing.exposure = 0;
    const who = RM.body(scene, cam, { area: [[-hw + .25, hw - .25, .6, D - .4]], solids, start: [.5, .95, 0], view: { from: [.55, 1.6, .8], at: [.0, 1.15, 5], fov: .92 }, shots: {
      sheets: { from: [-1.15, 1.5, 2.6], at: [-2.6, .95, 4.6], spot: [-2.4, 1.1, 4.3], reach: 3, fov: .85 }, black: { from: [-.2, 1.5, 3.72], at: [.12, 1.12, 5.05], spot: [.05, 1.3, 4.8], reach: 3, fov: .72 },
      panel: { from: [.92, 1.45, 6.22], at: [.27, .98, 5.35], spot: [.35, 1, 5.55], reach: 1.9, fov: .85 },
    } });
    const st = { ready: false, fade: 0, n: 0 }; Promise.all(K.waits).then(() => scene.whenReadyAsync()).then(() => { st.ready = true; });
    const g = scr.getContext(), title = t => { // the same title he saw in 1987
      const q = g.createLinearGradient(0, 0, 0, 320); q.addColorStop(0, '#1a1000'); q.addColorStop(.5, '#c88a00'); q.addColorStop(1, '#1c4a18'); g.fillStyle = q; g.fillRect(0, 0, 384, 320); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'bold 50px "Courier New"'; g.fillText('RAPTURE', 192, 104); g.fillText('RAIDERS', 192, 150);
      g.fillRect(182, 206, 20, 20); g.fillRect(150, 212, 28, 7); g.fillRect(206, 212, 28, 7); g.font = 'bold 26px "Courier New"'; g.fillText('CREDIT 9', 192, 292); if (t % 1.1 < .6) { g.fillStyle = '#ff80ff'; g.fillText('2P', 344, 36); } g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < 320; y += 4) g.fillRect(0, y, 384, 1.6); scr.update();
    }; title(0);
    return { camera: cam, body: who, opts: live, state: st, K, scene, dispose() { who.dispose(); }, update(dt, t) {
      who.update(dt, t); st.fade = ST.toward(st.fade, st.ready ? 1 : 0, 2, dt); pipe.imageProcessing.exposure = st.fade * 2.1; if (st.n++ % 8 === 0) title(t);
      const f = Math.random() < .015 ? .5 : 1; hang.intensity = 1.5 * f; fill.intensity = .45 * f; bulb.emissiveIntensity = f; gl.intensity = .75 + Math.sin(t * 13) * .05; a.intensity = .16;
    } };
  };
})();
