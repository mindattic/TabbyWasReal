/* corridors.js — what the four dreams are made of: the hotel hallway, Ward 3 East, the mall after closing, the woods.
   Walking them is walk.js. This only builds them, out of the same surfaces as the rooms he is awake in. */
'use strict';
TW.Corridors = (() => {
  const { lerp } = TW, ST = TW.Stage, flat = Math.PI / 2;
  const NEEDS = {
    hall: ['velour_velvet', 'decrepit_wallpaper', 'walnut_veneer', 'ceiling_interior'],
    hospital: ['floor_tiles_06', 'painted_plaster_wall', 'ceiling_interior', 'wheelchair_01', 'painted_wooden_chair_01'],
    mall: ['interior_tiles', 'painted_metal_shutter', 'painted_plaster_wall', 'potted_plant_04'],
    jungle: ['forest_leaves_03', 'bark_brown_02', 'fern_02', 'shrub_04'],
  };
  const STORES = ['NOVELTY BARN', 'GOODIE RECORDS', 'BOOK NOOK', 'TOYS-N-THINGS', 'ORANGE JULIA', 'RADIO HUT'], H = 2.6;

  function build(scene, S, name, L) {
    const { B } = ST, K = TW.Room.kit(scene), C = c => ST.col(c), R = TW.seeded(name.length * 77), far = [], len = L + 24, mid = len / 2 - 8, wild = name === 'jungle';
    scene.fogMode = B.Scene.FOGMODE_EXP2; scene.fogDensity = { hospital: .05, jungle: .075, mall: .07, hall: .075 }[name]; scene.fogColor = C(S.fog).toLinearSpace(); scene.clearColor = C(S.fog).toLinearSpace().toColor4(1); scene.ambientColor = B.Color3.Black();
    // one box, as many times as it is needed
    const many = (m, src) => { const b = src || B.MeshBuilder.CreateBox('b', { size: 1 }, scene); b.material = m; b.isVisible = false; return (w, h, d, x, y, z, rz = 0) => { const i = b.createInstance('i'); i.scaling.set(w, h, d); i.position.set(x, y, z); i.rotation.z = rz; return i; }; };
    const wall = m => { for (const s of [-1, 1]) far.push(K.plane(len, H, s * S.w, H / 2, mid, m, s * flat)); };
    const plate = (text, bg, fg) => K.M('#ffffff', { rough: .3, tex: ST.paint(scene, 128, 64, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = 'bold 46px Georgia'; g.textAlign = 'center'; g.fillText(text, w / 2, 48); }) });
    // the end. you don't get there.
    K.plane(S.w * (wild ? 8 : 2), wild ? 9 : H, 0, wild ? 3 : H / 2, L + 7, Object.assign(ST.mat(scene, { flat: true, glow: S.end }), { fogEnabled: name !== 'hospital' }));
    const doors = f => { let n = 0; for (let z = -4; z < L + 5; z += S.step) for (const s of [-1, 1]) f(s, z + (s > 0 ? S.step / 2 : 0), (n++ * 5) % 6); };

    if (name === 'hall') {
      const rug = ST.surface(scene, 'velour_velvet', 3, len, { rough: .95, bump: 1.4 }); rug.albedoTexture = ST.paint(scene, 512, 512, (g, w, h) => { // somebody chose this
        g.fillStyle = '#7a1616'; g.fillRect(0, 0, w, h); for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) { const x = i * 256 + (j & 1) * 128, y = j * 256 + 128; for (const [r, c] of [[118, '#c0922e'], [100, '#4e0c10'], [72, '#a85a1c'], [50, '#7a1616'], [24, '#d8ae4a']]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * Math.PI / 3) * r * 1.08, y + Math.sin(k * Math.PI / 3) * r); g.fill(); } } ST.speckle(g, w, h, 14000, ['rgba(0,0,0,.16)', 'rgba(255,220,160,.07)']);
      }, S.w * 1.3, len / 2); K.plane(S.w * 2, len, 0, 0, mid, rug, 0, flat);
      K.plane(S.w * 2, len, 0, H, mid, ST.surface(scene, 'ceiling_interior', 2, len / 1.6, { c: '#c8a878' }), 0, flat); wall(ST.surface(scene, 'decrepit_wallpaper', len / 1.7, 1.5, { c: '#f0c878', bright: 1.5 }));
      const wood = ST.surface(scene, 'walnut_veneer', 1, 1, { c: '#8a5a38', rough: .4 }), slab = ST.surface(scene, 'walnut_veneer', 1, 1, { c: '#b87c50', rough: .35, bright: 1.2 }), brass = K.M('#c8a050', { metal: .7, rough: .3 }), W = many(wood), D = many(slab), knob = many(brass, B.MeshBuilder.CreateSphere('k', { diameter: 1, segments: 10 }, scene)), glow = many(K.M('#000000', { glow: '#ffe2a0' })), shade = many(K.M('#d8b080', { glow: '#e8a858', rough: .9 }), B.MeshBuilder.CreateCylinder('c', { diameterBottom: 1, diameterTop: .6, height: 1, tessellation: 20 }, scene)), num = [...Array(6)].map((_, i) => plate(String(303 + i * 7), '#c8a050', '#1a1008'));
      for (const s of [-1, 1]) { W(.03, .95, len, s * (S.w - .015), .475, mid); W(.06, .05, len, s * (S.w - .03), .96, mid); W(.05, .14, len, s * (S.w - .025), .07, mid); W(.05, .08, len, s * (S.w - .025), H - .04, mid); for (let z = -6; z < L + 8; z += .6) W(.045, .7, .05, s * (S.w - .02), .5, z); }
      doors((s, z, i) => { const x = s * (S.w - .035); D(.05, 2.05, .92, x, 1.025, z); for (const q of [-1, 1]) W(.12, 2.12, .08, x, 1.06, z + q * .5); W(.12, .09, 1.08, x, 2.1, z); for (const [y, h] of [[1.5, .8], [.55, .7]]) { W(.02, h, .66, x - s * .02, y, z); D(.03, h - .07, .59, x - s * .024, y, z); } knob(.06, .06, .06, x - s * .07, 1, z - .38); K.plane(.2, .1, x - s * .042, 1.78, z, num[i], s * flat); if (i === 3) glow(.012, .02, .86, x - s * .03, .012, z); // somebody is up
        const sz = z + S.step / 2; knob(.05, .16, .05, s * (S.w - .02), 1.62, sz); shade(.17, .17, .17, s * (S.w - .11), 1.75, sz); });
    } else if (name === 'hospital') {
      K.plane(S.w * 2, len, 0, 0, mid, ST.surface(scene, 'floor_tiles_06', 2, len / 1.6, { c: '#c0cab8', bright: 1.1, rough: .2 }), 0, flat); K.plane(S.w * 2, len, 0, H, mid, ST.surface(scene, 'ceiling_interior', 2.6, len / 1.2, { c: '#dde6d8', bright: 1.6 }), 0, flat); wall(ST.surface(scene, 'painted_plaster_wall', len / 1.5, 1.7, { c: '#bccdb6', bright: 1.1, rough: .6 }));
      const low = many(K.M('#87a088', { rough: .4 })), rail = many(K.M('#59685c', { rough: .45 })), cream = many(K.M('#d4d8ca', { rough: .4 })), steel = many(K.M('#b8bcbc', { metal: .7, rough: .3 })), tube = many(K.M('#000000', { glow: '#eefff4' })), num = [...Array(6)].map((_, i) => plate(String(301 + i), '#2f4a40', '#eef4ea'));
      const pane = K.M('#0c1210', { rough: .06 }), lit = ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 128, 160, (g, w, h) => { g.fillStyle = '#e6f2e8'; g.fillRect(0, 0, w, h); g.filter = 'blur(4px)'; g.fillStyle = '#18221c'; g.beginPath(); g.ellipse(64, 34, 13, 19, 0, 0, 7); g.fill(); g.fillRect(46, 56, 36, 110); }) }); // through the wired glass, one of them has a visitor
      for (const s of [-1, 1]) { low(.012, 1.05, len, s * (S.w - .006), .525, mid); rail(.07, .13, len, s * (S.w - .045), .98, mid); rail(.02, .12, len, s * (S.w - .012), .06, mid); }
      doors((s, z, i) => { const x = s * (S.w - .05); cream(.06, 2.05, 1.0, x, 1.025, z); for (const q of [-1, 1]) rail(.13, 2.12, .07, x, 1.06, z + q * .535); rail(.13, .08, 1.14, x, 2.09, z); K.plane(.3, .5, x - s * .034, 1.5, z - .2, i === 4 ? lit : pane, s * flat); steel(.012, .24, .92, x - s * .034, .16, z); steel(.05, .03, .14, x - s * .06, 1.02, z + .38); K.plane(.24, .12, s * (S.w - .012), 1.7, z + .76, num[i], s * flat); });
      for (let z = 0; z < L + 5; z += S.step * 1.5) { cream(.34, .05, 1.36, 0, H - .025, z); tube(.09, .02, 1.26, -.07, H - .055, z); tube(.09, .02, 1.26, .07, H - .055, z); }
      ST.model(scene, 'wheelchair_01', .95).then(n => [.13, .44, .66, .9].forEach((k, i) => { const c = i ? n.instantiateHierarchy() : n; const s = i % 2 ? 1 : -1; c.position.set(s * (S.w - .5), 0, L * k); c.rotation.y = s * 1.2 + i; })).catch(() => {});
      ST.model(scene, 'painted_wooden_chair_01', .88).then(n => [.2, .36, .58, .78].forEach((k, i) => { const c = i ? n.instantiateHierarchy() : n; c.position.set(-(S.w - .35), 0, L * k + 1.3); c.rotation.y = flat; })).catch(() => {});
    } else if (name === 'mall') {
      K.plane(S.w * 2, len, 0, 0, mid, ST.surface(scene, 'interior_tiles', 4, len / 1.3, { c: '#8c8ca4', bright: 1.1, rough: .12 }), 0, flat); K.plane(S.w * 2, len, 0, H, mid, K.M('#08080c', { rough: 1 }), 0, flat); wall(ST.surface(scene, 'painted_plaster_wall', len / 2, 1.6, { c: '#4c4660', rough: .7 }));
      const col = many(K.M('#5a5470', { rough: .4 })), dark = many(K.M('#0c0c12', { rough: .5 })), chrome = many(K.M('#a0a0b0', { metal: .8, rough: .25 })), bench = many(K.M('#5c3c26', { rough: .5 })), tube = many(K.M('#000000', { glow: '#8a68ff' })), gate = ST.surface(scene, 'painted_metal_shutter', 1.6, 1.1, { c: '#8c8ca0', rough: .4 });
      const neon = STORES.map((s, i) => ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 768, 128, (g, w, h) => { const c = ['#ff50ff', '#50ffff', '#ffff60', '#ff6060'][i % 4]; g.fillStyle = '#0a0a10'; g.fillRect(0, 0, w, h); g.font = 'bold 76px Verdana'; g.textAlign = 'center'; g.lineWidth = 6; const t = i % 3 === 1 ? s.replace(/[AEIOU]/g, ' ') : s; g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = 24; g.strokeText(t, w / 2, 92, w - 40); g.shadowBlur = 0; g.lineWidth = 2; g.strokeStyle = '#fff'; g.strokeText(t, w / 2, 92, w - 40); }) })); // the vowels are out
      doors((s, z, i) => { const x = s * (S.w - .02); far.push(K.plane(3.7, 2.0, x, 1.0, z, gate, s * flat)); dark(.14, .5, 4.0, s * (S.w - .07), 2.26, z); K.plane(3.0, .44, s * (S.w - .145), 2.26, z, neon[i], s * flat); chrome(.05, .06, 3.7, s * (S.w - .05), .03, z); for (const q of [-1, 1]) col(.34, H, .42, s * (S.w - .17), H / 2, z + q * 2.18); });
      for (let z = 0; z < L + 5; z += S.step * 1.5) { dark(.3, .06, 1.7, 0, H - .03, z); tube(.12, .02, 1.6, 0, H - .065, z); }
      for (let i = 0, z = 4; z < L; z += S.step * 1.5, i++) { const x = (i % 2 ? 1 : -1) * (S.w - .75); for (const q of [-.13, 0, .13]) bench(.11, .04, 1.3, x + q, .43, z); for (const q of [-.5, .5]) chrome(.36, .4, .04, x, .21, z + q); }
      ST.model(scene, 'potted_plant_04', 1.25).then(n => { for (let i = 0, z = 5.3; z < L; z += S.step * 1.5, i++) { const c = i ? n.instantiateHierarchy() : n; c.position.set((i % 2 ? 1 : -1) * (S.w - .75), 0, z); c.rotation.y = i * 2; } }).catch(() => {});
    } else {
      const g = K.skin(24, 120, (u, v) => { const x = (u - .5) * S.w * 14, z = v * len - 8, k = Math.min(1, Math.max(0, Math.abs(x) - 1.2) / 2); return [x, k * (Math.sin(x * 1.3 + z * .6) * .12 + Math.sin(z * 1.1 - x) * .1 + k * .12) - .001, z]; }, Object.assign(ST.surface(scene, 'forest_leaves_03', 1, 1, { c: '#8c9c78', bright: .95, rough: .75, bump: 1.3 }), { up: true }), S.w * 7, len / 2); g.receiveShadows = false;
      const bark = ST.surface(scene, 'bark_brown_02', 2, 5, { c: '#a89078', bright: .9, rough: .9, bump: 1.6 }), forms = [0, 1, 2].map(k => { const a = R() * 6, m = K.skin(18, 14, (u, v) => { const t = u * Math.PI * 2, r = (lerp(.24, .11, v) + Math.pow(1 - v, 9) * .22 * (1 + Math.sin(t * 5 + a) * .5)) * (1 + Math.sin(t * 3 + a + v * 4) * .08), b = Math.sin(v * 3 + a) * .16 * v; return [Math.cos(t) * r + b, v * 7 - .1, Math.sin(t) * r + Math.cos(v * 4 + a) * .1 * v]; }, bark); m.isVisible = false; return m; });
      for (let z = -6; z < L + 8; z += S.step * .36) for (const s of [-1, 1]) { const t = forms[(R() * 3) | 0].createInstance('t'), k = .7 + R() * .8; t.position.set(s * (S.w + .35 + Math.pow(R(), 1.4) * 5.5), 0, z + R()); t.scaling.set(k, 1, k); t.rotation.set((R() - .5) * .1, R() * 6, (R() - .5) * .14); if (R() < .5) { const b = forms[0].createInstance('br'); b.position.set(t.position.x, 1.8 + R() * 2, t.position.z); b.scaling.set(.18, .22 + R() * .15, .18); b.rotation.set((R() - .5) * 1.2, 0, s * (.7 + R() * .5)); } }
      const strew = (n, count, f) => { for (let i = 0; i < count; i++) { const c = i ? n.instantiateHierarchy() : n; f(c, i); } }, k0 = (n, k) => { const q = n.base = n.base || n.scaling.x; return q * k; };
      ST.model(scene, 'fern_02', .55).then(n => { const q = n.scaling.x; strew(n, 90, c => { const s = R() < .5 ? -1 : 1; c.position.set(s * (S.w + .1 + Math.pow(R(), 1.5) * 4), 0, R() * (L + 10) - 4); c.rotation.y = R() * 6; c.scaling.setAll(q * (.7 + R() * .9)); }); }).catch(() => {});
      ST.model(scene, 'shrub_04', 1.1).then(n => { const q = n.scaling.x; strew(n, 60, c => { const s = R() < .5 ? -1 : 1; c.position.set(s * (S.w + .7 + R() * 3.6), -.05, R() * (L + 10) - 4); c.rotation.y = R() * 6; c.scaling.setAll(q * (.8 + R() * 1.1)); }); }).catch(() => {});
      const roof = many(K.M('#0c180a', { rough: 1 }), B.MeshBuilder.CreateIcoSphere('l', { radius: 1, subdivisions: 2 }, scene)); for (let z = -4; z < L + 8; z += 1.5) roof(2.6 + R(), .6, 1.7, (R() - .5) * 7, 5.4 + R(), z);
    }
    const A = new B.HemisphericLight('a', ST.v3(0, 1, 0), scene); A.intensity = { hospital: .75, hall: .7, mall: .75, jungle: 1.15 }[name]; A.diffuse = C(S.light); A.specular = B.Color3.Black(); A.groundColor = C({ hospital: '#8a988c', hall: '#5a3a20', mall: '#2c2848', jungle: '#28381c' }[name]);
    const lights = [0, 1].map(() => { const l = new B.PointLight('l', ST.v3(0, 2.3, 0), scene); l.diffuse = C(S.light); l.range = 11; l.specular.scaleInPlace(.5); return l; });
    return { S, far, lights };
  }
  return { NEEDS, build };
})();
