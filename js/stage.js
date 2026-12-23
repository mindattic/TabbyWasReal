/* stage.js — the rooms, in three dimensions (Babylon.js).
   The game Andy plays is still a flat little picture. It is shown on real glass, in a real room, and the glass
   shows the room back.

   Two rules hold everywhere in this file:
   1. The camera does the looking. It is always directed; the player is never asked to aim it.
   2. The room and the glass never agree about Tabby. In 1987 she is sitting right there and the glass does not show
      her. Afterwards the glass shows her and the room does not: `ghosted()` meshes are switched on while a reflection
      is being rendered and off again before the room is, so nothing stands where the reflection says she is.
      Every sighting also has a boring explanation (a coat on a chair, his own shape, fog). Nothing in the game may
      confirm or rule out that she was real, and no line of text may mention what the glass shows.
      She is a silhouette. She never has a face. */
'use strict';
TW.Stage = (() => {
  const { clamp, lerp } = TW;
  let B, engine, canvas, loading, current = null, failed = false;

  /* ---------- the engine: one canvas, moved to whichever screen needs it ---------- */
  function load() {
    if (loading) return loading;
    loading = new Promise(res => {
      script('lib/babylon.js').then(() => script('lib/babylon.gltf.js')).then(() => pack(['walnut_veneer', 'dirty_carpet', 'Television_01'])).then(() => {
        try {
          B = window.BABYLON;
          canvas = document.createElement('canvas'); canvas.id = 'stagecv';
          engine = new B.Engine(canvas, true, { preserveDrawingBuffer: false, stencil: false, audioEngine: false });
          addEventListener('resize', () => { if (current) { const n = px; px = 0; pixel(n || 1); } });
          res(true);
        } catch (e) { console.warn('no WebGL: flat screens only', e); failed = true; res(false); } // no WebGL is final
      }, () => { loading = null; res(false); }); // a file that didn't arrive: the next call asks again
    });
    return loading;
  }
  const scripts = {};
  function script(src) {
    return scripts[src] = scripts[src] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete scripts[src]; s.remove(); no(new Error(src)); }; document.head.appendChild(s); });
  }
  // packed models and textures (tools/pack_3d.py). a page opened from disk can't fetch files, so they come as scripts.
  const pack = names => Promise.all(names.map(n => script(`assets/3d/${n}.js`)));
  // puts a packed model in the scene, `size` metres along `axis`, standing on y = 0, centred. resolves to a parent node.
  async function model(scene, name, size, axis = 'y', pick) { // pick: keep only the meshes whose name matches
    await pack([name]);
    const r = await B.SceneLoader.ImportMeshAsync('', '', 'data:' + TW.PACK[name], scene, null, '.gltf');
    const n = new B.TransformNode(name, scene); r.meshes[0].parent = n;
    if (pick) r.meshes = r.meshes.filter(m => { if (!m.getTotalVertices() || pick.test(m.name)) return true; m.dispose(); return false; });
    const b = r.meshes[0].getHierarchyBoundingVectors(true), k = size ? size / (b.max[axis] - b.min[axis]) : 1;
    r.meshes[0].position.subtractInPlace(v3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2));
    n.scaling.setAll(k); n.meshes = r.meshes.filter(m => m.getTotalVertices() > 0); n.box = { x: (b.max.x - b.min.x) * k, y: (b.max.y - b.min.y) * k, z: (b.max.z - b.min.z) * k };
    return n;
  }
  // a photographed surface: colour, bump and roughness, tiled u by v
  function surface(scene, name, u = 1, v = 1, o = {}) {
    const P = TW.PACK[name], m = new B.PBRMaterial(name, scene), t = (d, k) => { const x = new B.Texture(d, scene); x.uScale = u; x.vScale = v; x.anisotropicFilteringLevel = 8; if (k != null) x.level = k; return x; };
    m.albedoTexture = t(P.d); if (o.c) m.albedoColor = col(o.c).toLinearSpace(); if (P.n) m.bumpTexture = t(P.n, o.bump || 1);
    m.usePhysicalLightFalloff = false; m.metallic = 0; m.roughness = o.rough == null ? .85 : o.rough; if (o.bright) m.albedoColor.scaleInPlace(o.bright);
    m.maxSimultaneousLights = 6; return m;
  }
  // make(scene) builds a set and returns { camera, update(dt, t) }
  function mount(host, make) {
    unmount();
    if (failed || !engine) return null;
    host.prepend(canvas); canvas.style.display = 'block';
    pixel(1);
    const scene = new B.Scene(engine);
    scene.clearColor = new B.Color4(0, 0, 0, 1);
    scene.skipPointerMovePicking = true; scene.detachControl();
    let set;
    try { set = make(scene); } catch (e) { console.error(e); scene.dispose(); canvas.style.display = 'none'; return null; }
    const cur = current = { scene, set, t: 0 };
    engine.runRenderLoop(() => {
      if (current !== cur || !canvas.clientWidth) return;
      const dt = Math.min(.05, engine.getDeltaTime() / 1000); cur.t += dt;
      set.update(dt, cur.t);
      if (current !== cur) return; // update() may have ended the scene
      const c = set.camera, f = c && c.fov; if (c && !set.framed) c.fov = widen(f, engine.getRenderWidth() / engine.getRenderHeight());
      scene.render(); if (c) c.fov = f;
    });
    return cur;
  }
  function unmount() {
    if (!current) return;
    engine.stopRenderLoop(); const c = current; current = null;
    c.scene.dispose(); canvas.style.display = 'none';
  }
  // one screen pixel becomes n: how a place turns into a game
  let px = 0, pw = 0, ph = 0;
  // a lens is measured top to bottom. on a tall screen it opens up, so the sides of the room are still there.
  const widen = (f, asp) => asp >= 1.45 ? f : 2 * Math.atan(Math.tan(f / 2) * Math.pow(1.45 / asp, .6));
  function pixel(n) {
    if (n === px && canvas.clientWidth === pw && canvas.clientHeight === ph) return;
    px = n; pw = canvas.clientWidth; ph = canvas.clientHeight; // sharp on a phone's dense screen, affordable on a 4K one
    const q = clamp(Math.sqrt(2.6e6 / Math.max(1, pw * ph)), .6, Math.min(2.2, devicePixelRatio || 1));
    engine.setHardwareScalingLevel(n > 1 ? n : 1 / q); engine.resize();
    canvas.classList.toggle('pix', n > 1);
  }

  /* ---------- helpers ---------- */
  const v3 = (x, y, z) => new B.Vector3(x, y, z);
  const col = h => B.Color3.FromHexString(h);
  const ease = k => k * k * (3 - 2 * k);
  const toward = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

  function paint(scene, w, h, fn, rx = 1, ry = 1) {
    const t = new B.DynamicTexture('paint', { width: w, height: h }, scene, true);
    fn(t.getContext(), w, h); t.update();
    t.wrapU = t.wrapV = 1; /* a painted texture clamps unless told */ t.uScale = rx; t.vScale = ry; t.anisotropicFilteringLevel = 8;
    return t;
  }
  function mat(scene, o = {}) {
    const m = new B.StandardMaterial('m', scene);
    m.diffuseColor = col(o.c || '#ffffff'); m.specularColor = B.Color3.White().scale(o.spec || 0); m.specularPower = o.pow || 32;
    if (o.tex) m.diffuseTexture = o.tex;
    if (o.glow) { m.emissiveColor = col(o.glow); if (o.tex) m.emissiveTexture = o.tex; if (o.flat) m.disableLighting = true; }
    m.maxSimultaneousLights = 5;
    return m;
  }
  function box(scene, w, h, d, x, y, z, m) {
    const b = B.MeshBuilder.CreateBox('b', { width: w, height: h, depth: d }, scene);
    b.position.set(x, y, z); b.material = m; return b;
  }
  function plane(scene, w, h, x, y, z, m, ry = 0, rx = 0) {
    const p = B.MeshBuilder.CreatePlane('p', { width: w, height: h, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
    p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.material = m; return p;
  }
  const speckle = (g, w, h, n, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
  const TEX = {
    panel(g, w, h) { // motel wood paneling
      g.fillStyle = '#5c3c20'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '30,14,4' : '150,100,55'},.13)`; g.fillRect(Math.random() * w, 0, 1 + Math.random() * 3, h); }
      g.fillStyle = '#1c0f06'; for (let x = 0; x < w; x += w / 4) g.fillRect(x, 0, 5, h);
    },
    carpet(g, w, h) { g.fillStyle = '#4b2c1c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, ['#6a4128', '#33190e', '#7c5530']); },
    plaster(g, w, h) { g.fillStyle = '#8d8064'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['rgba(60,45,25,.25)', 'rgba(220,205,170,.2)']); },
  };

  /* ---------- people. silhouettes: a black shape and the light that leaks around it ---------- */
  function shadowMat(scene) {
    const m = new B.StandardMaterial('sil', scene);
    m.diffuseColor = m.specularColor = B.Color3.Black(); m.emissiveColor = B.Color3.White(); m.disableLighting = true;
    const f = m.emissiveFresnelParameters = new B.FresnelParameters();
    f.bias = 0; f.power = .22; // (Babylon raises the facing ratio to this: small = a thin edge) f.leftColor = B.Color3.Black(); f.rightColor = B.Color3.Black();
    m.needDepthPrePass = true; // so that a fading body is one shape, not a heap of overlapping parts
    return m;
  }
  function merge(parts, m, parent) {
    const r = B.Mesh.MergeMeshes(parts, true, true); r.material = m; if (parent) r.parent = parent; return r;
  }
  const ball = (scene, x, y, z, rx, ry, rz) => { const s = B.MeshBuilder.CreateSphere('s', { diameter: 2, segments: 14 }, scene); s.scaling.set(rx, ry, rz); s.position.set(x, y, z); return s; };
  const limb = (scene, pts, r) => B.MeshBuilder.CreateTube('l', { path: B.Curve3.CreateCatmullRomSpline(pts.map(p => v3(...p)), 6).getPoints(), radius: r, tessellation: 12, cap: 3 }, scene);
  const loft = (scene, prof, flat) => { const l = B.MeshBuilder.CreateLathe('t', { shape: prof.map(p => v3(p[0], p[1], 0)), tessellation: 24, closed: true, cap: 3 }, scene); l.scaling.z = flat; return l; };

  // a tube whose thickness changes along its length: sleeves, shins
  const sleeve = (scene, pts, rs) => { const c = B.Curve3.CreateCatmullRomSpline(pts.map(p => v3(...p)), 8).getPoints(), n = c.length - 1;
    return B.MeshBuilder.CreateTube('l', { path: c, tessellation: 14, cap: 3, radiusFunction: i => { const q = i / n * (rs.length - 1), k = Math.min(rs.length - 2, Math.floor(q)); return lerp(rs[k], rs[k + 1], ease(q - k)); } }, scene); };
  /* kind: boy | girl | man; pose: sit | stand. origin at the floor, facing +z.
     clothes and hair, no joints: at this distance and in this light a person is an outline. */
  function person(scene, kind, pose) {
    const root = new B.TransformNode(kind, scene), m = shadowMat(scene), neck = new B.TransformNode('neck', scene);
    const sit = pose === 'sit', girl = kind === 'girl', man = kind === 'man', S = { boy: 1, girl: .84, man: 1.22 }[kind];
    const hip = sit ? .08 : .6, sh = hip + .4, wd = man ? 1.12 : 1;
    const prof = B.Curve3.CreateCatmullRomSpline([[.12, hip - .03], [.158, hip + .03], [.138, hip + .15], [.15, hip + .27], [.142, sh - .05], [.105, sh + .015], [.052, sh + .055], [.042, sh + .1], [.046, sh + .17]].map(q => v3(q[0] * wd, q[1], 0)), 6).getPoints().map(q => [q.x, q.y]);
    const parts = [loft(scene, [[.001, hip - .03], ...prof, [.001, sh + .17]], .66)];
    for (const s of [-1, 1]) {
      const X = s * wd;
      if (sit) {
        parts.push(sleeve(scene, [[X * .07, sh + .012, 0], [X * .15, sh - .03, 0], [X * .2, sh - .19, .04], [X * .13, sh - .27, .19], [X * .05, sh - .25, .27]], [.034, .056, .05, .036, .028]));
        parts.push(sleeve(scene, [[X * .06, .1, -.02], [X * .24, .13, .12], [X * .3, .1, .22], [X * .12, .06, .34], [-X * .08, .05, .3]], [.085, .08, .068, .052, .04]));
      } else {
        parts.push(sleeve(scene, [[X * .07, sh + .012, 0], [X * .15, sh - .03, 0], [X * .18, sh - .2, 0], [X * .172, sh - .42, .035]], [.034, .055, .045, .027]));
        parts.push(sleeve(scene, [[X * .07, hip + .05, 0], [X * .08, .32, .008], [X * .078, .05, 0]], [.085, .06, .046]), ball(scene, X * .078, .035, .045, .045, .035, .09));
      }
    }
    if (girl) parts.push(loft(scene, [[.001, hip + .16], [.13, hip + .16], [.16, hip + .02], [.205, hip - (sit ? .05 : .2)], [.001, hip - (sit ? .06 : .21)]], .85)); // a hem
    const body = merge(parts, m, root);
    neck.parent = root; neck.position.y = sh + .1;
    const k = man ? .86 : 1, head = [girl ? ball(scene, 0, .115, .03, .076, .1, .07) : ball(scene, 0, .115 * k, .012, .082 * k, .106 * k, .094 * k)];
    if (girl) { // a bob, a little wild on one side. slept on.
      head.push(loft(scene, B.Curve3.CreateCatmullRomSpline([[.02, .245], [.075, .225], [.11, .165], [.118, .1], [.13, .035], [.126, -.005]].map(q => v3(q[0], q[1], 0)), 5).getPoints().map(q => [Math.max(.001, q.x - (q.y > .24 ? .02 : 0)), q.y]).concat([[.001, -.005]]), .92));
      head.push(sleeve(scene, [[.1, .09, -.03], [.128, .035, -.03], [.155, .012, -.02]], [.03, .022, .003]), sleeve(scene, [[-.02, .225, -.02], [-.005, .25, -.03], [.03, .262, -.03]], [.02, .012, .002]));
      head[head.length - 3].position.z = -.02;
    } else {
      head.push(ball(scene, 0, .143 * k, -.012, .095 * k, .096 * k, .104 * k), ball(scene, 0, .085 * k, -.045, .07 * k, .075 * k, .062 * k));
      for (const s of [-1, 1]) head.push(ball(scene, s * .087 * k, .1 * k, .0, .012, .024, .017));
      [[-.05, .21, .02], [-.015, .228, -.03], [.03, .222, .0], [.055, .2, -.05]].forEach(([x, y, z], i) => head.push(sleeve(scene, [[x * k, y * k, z], [(x + .012) * k, (y + .02) * k, z], [(x + .034 + i * .004) * k, (y + .026) * k, z]], [.026, .016, .002])));
    }
    const hd = merge(head, m, neck);
    root.scaling.setAll(S);
    return {
      root, neck, body, head: hd, meshes: [body, hd], mat: m, seed: Math.random() * 9,
      rim(c, q = 1) { m.emissiveFresnelParameters.leftColor.copyFrom(c).scaleInPlace(q * .8); },
      show(a) { for (const q of this.meshes) { q.visibility = a; q.setEnabled(a > .004); } },
    };
  }

  // him. taller than the door. the place in the light where wings would be.
  function visitor(scene) {
    const root = new B.TransformNode('visitor', scene), m = shadowMat(scene);
    merge([loft(scene, [[.001, 0], [.17, 0], [.18, 1], [.2, 1.75], [.17, 1.86], [.045, 1.92], [.04, 2.1], [.001, 2.1]], .6), ball(scene, 0, 2.2, 0, .09, .135, .1),
      limb(scene, [[-.18, 1.8, 0], [-.24, 1.3, .02], [-.22, .78, .05]], .04), limb(scene, [[.18, 1.8, 0], [.24, 1.3, .02], [.22, .78, .05]], .04)], m, root);
    const wings = [-1, 1].map(s => {
      const w = B.MeshBuilder.CreateRibbon('w', { sideOrientation: B.Mesh.DOUBLESIDE, pathArray: [
        [[.1, 1.8], [.3, 2.35], [.62, 2.65], [.95, 2.45], [1.15, 1.9]], [[.1, 1.6], [.26, 1.7], [.55, 1.5], [.85, 1.0], [1.12, .5]],
      ].map(p => p.map(q => v3(s * q[0], q[1], -.08))) }, scene);
      w.material = m; w.parent = root; return w;
    });
    return { root, wings, meshes: root.getChildMeshes(), mat: m, rim() {}, show(a) { for (const q of this.meshes) q.visibility = a; } };
  }

  function coatOnChair(scene) {
    const root = new B.TransformNode('coat', scene), m = shadowMat(scene);
    const q = (w, h, d, x, y, z) => { const b = B.MeshBuilder.CreateBox('q', { width: w, height: h, depth: d }, scene); b.position.set(x, y, z); return b; };
    merge([q(.4, .05, .4, 0, .42, 0), q(.04, .42, .04, -.17, .21, .17), q(.04, .42, .04, .17, .21, .17), q(.4, .5, .04, 0, .68, -.18),
      loft(scene, [[.001, .3], [.2, .3], [.16, .7], [.13, .84], [.05, .9], [.001, .91]], .6), ball(scene, .01, .95, -.02, .085, .07, .08)], m, root);
    return { root, meshes: root.getChildMeshes(), mat: m };
  }

  /* ---------- reflections with nobody in front of them ---------- */
  // `only` meshes are enabled for the length of this one render target and no longer
  function ghosted(rtt, only) {
    const people = only.filter(Boolean);
    const all = people.flatMap(p => p.meshes);
    all.forEach(m => m.setEnabled(false));
    rtt.onBeforeRenderObservable.add(() => people.forEach(p => {
      const a = p.echo || 0; if (a <= .004) return;
      p.meshes.forEach(m => { m.setEnabled(true); m.visibility = a; m.computeWorldMatrix(true); });
    }));
    rtt.onAfterRenderObservable.add(() => all.forEach(m => m.setEnabled(false)));
  }
  function mirror(scene, normal, point, real, only, size = 512, blur = 0) {
    const t = new B.MirrorTexture('mirror', size, scene, true);
    t.mirrorPlane = B.Plane.FromPositionAndNormal(point, normal.scale(-1));
    t.renderList = real.concat(only.filter(Boolean).flatMap(p => p.meshes));
    if (blur) t.blurKernel = blur;
    ghosted(t, only);
    return t;
  }
  // glass adds light to what is behind it and takes nothing away
  function glassMat(scene, tex, level, pow = 420) {
    const m = new B.StandardMaterial('glass', scene);
    m.diffuseColor = B.Color3.Black(); m.specularColor = new B.Color3(1, .97, .9); m.specularPower = pow;
    m.reflectionTexture = tex; tex.level = level; m.alpha = .99; m.alphaMode = B.Constants.ALPHA_ADD; m.maxSimultaneousLights = 5;
    return m;
  }

  function lens(scene, cam, o = {}) {
    const p = new B.DefaultRenderingPipeline('lens', true, scene, [cam]);
    p.fxaaEnabled = true; p.bloomEnabled = true; p.bloomThreshold = o.th || .55; p.bloomWeight = o.bloom == null ? .4 : o.bloom; p.bloomKernel = 72; p.bloomScale = .5;
    p.imageProcessing.vignetteEnabled = true; p.imageProcessing.vignetteWeight = 2.2; p.imageProcessing.vignetteColor = new B.Color4(0, 0, 0, 0);
    return p;
  }

  /* ---------- the picture tube ---------- */
  function shaders() {
    const S = B.Effect.ShadersStore; if (S.tubeVertexShader) return;
    S.tubeVertexShader = 'precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 u;void main(){u=uv;gl_Position=worldViewProjection*vec4(position,1.);}';
    S.tubeFragmentShader = `precision highp float;varying vec2 u;uniform sampler2D pic;uniform vec2 res;uniform float t,round,wear;
      void main(){
        vec2 q=(floor(u*res)+.5)/res;
        vec3 c=texture2D(pic,q).rgb;
        c+=.10*wear*(texture2D(pic,q+vec2(1.6/res.x,0.)).rgb+texture2D(pic,q-vec2(1.6/res.x,0.)).rgb);
        float line=1.-.14*wear*(1.-cos(6.2831*(u.y*res.y)));
        float roll=1.+.03*sin(u.y*5.-t*2.2);
        vec2 e=abs(u-.5)*2.;float r=pow(pow(e.x,14.)+pow(e.y,14.),1./14.);
        float edge=mix(1.,smoothstep(1.,.965,r)*(1.-.35*pow(r,5.)),round);
        gl_FragColor=vec4(pow(c*line*roll*edge*1.04,vec3(2.2)),1.);      // the lens works in linear light
      }`;
  }
  function tube(scene, src, w, h, bulge, round, wear = 1) {
    shaders();
    const n = 24, pos = [], ind = [], uv = [], nor = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const a = i / n * 2 - 1, b = j / n * 2 - 1;
      pos.push(a * w / 2, b * h / 2, -bulge * (1 - a * a) * (1 - b * b) - bulge * .6 * (1 - (a * a + b * b) / 2)); uv.push(i / n, j / n);
      if (i < n && j < n) { const k = j * (n + 1) + i; ind.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); }
    }
    B.VertexData.ComputeNormals(pos, ind, nor);
    const vd = new B.VertexData(); vd.positions = pos; vd.indices = ind; vd.uvs = uv; vd.normals = nor;
    const mk = () => { const m = new B.Mesh('tube', scene); vd.applyToMesh(m); return m; };
    const pic = new B.DynamicTexture('pic', src, scene, false, B.Texture.NEAREST_SAMPLINGMODE);
    pic.wrapU = pic.wrapV = 0;
    const m = new B.ShaderMaterial('tube', scene, 'tube', { attributes: ['position', 'uv'], uniforms: ['worldViewProjection', 'res', 't', 'round', 'wear'], samplers: ['pic'] });
    m.setTexture('pic', pic); m.setVector2('res', new B.Vector2(src.width, src.height)); m.setFloat('round', round); m.setFloat('wear', wear); m.setFloat('t', 0); m.backFaceCulling = false;
    const screen = mk(); screen.material = m;
    const glass = mk(); glass.position.z = -.012;
    return { screen, glass, update(t) { pic.update(true); m.setFloat('t', t); } };
  }
  // what colour is the picture right now? that is the colour of the room.
  function sampler(src) {
    const c = TW.ART.cv(4, 4), g = c.getContext('2d', { willReadFrequently: true }), out = new B.Color3(0, 0, 0); let n = 0;
    return dt => {
      if (n++ % 4 === 0) {
        g.drawImage(src, 0, 0, 4, 4); const d = g.getImageData(0, 0, 4, 4).data; let r = 0, q = 0, b = 0;
        for (let i = 0; i < 64; i += 4) { r += d[i]; q += d[i + 1]; b += d[i + 2]; }
        sampler.v = [r / 4080, q / 4080, b / 4080];
      }
      const v = sampler.v; out.r = toward(out.r, v[0], 14, dt); out.g = toward(out.g, v[1], 14, dt); out.b = toward(out.b, v[2], 14, dt);
      return out;
    };
  }

  /* ---------- the sets the game is played in ---------- */
  const FLOOR = .3, EYE = 1.2;
  function furnish(scene, room, W, H) {
    const real = [], keep = m => (real.push(m), m);
    if (room === 'void') return real;
    const arcade = room === 'arcade';
    const wall = mat(scene, { tex: paint(scene, 512, 512, arcade ? (g, w, h) => { g.fillStyle = '#0c0a14'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#2a1a4a', '#123a4a', '#4a1a3a']); } : TEX.panel, 3, 1), spec: .06 });
    if (arcade) plane(scene, 9, 3.4, 0, 1.7, .62, wall); else plane(scene, 9, 3.4, 0, 1.7, 1.5, surface(scene, 'walnut_veneer', 5, 1.6, { rough: .5, bright: 1.5 }));
    const fl = plane(scene, 9, 8, 0, FLOOR, -2.4, !arcade ? surface(scene, 'dirty_carpet', 5, 5, { c: '#e0a848', bright: 3 }) : mat(scene, { tex: paint(scene, 512, 512, TEX.carpet, 5, 5), c: arcade ? '#4a4a8a' : '#ffffff' }), 0, Math.PI / 2); keep(fl);
    // behind you: only the glass ever sees this. a lit wall, a door, a hall.
    const back = keep(plane(scene, 9, 3.4, 0, 1.7, -5.2, mat(scene, { flat: true, glow: '#ffffff', tex: paint(scene, 512, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w * .66, h * .42, 10, w * .66, h * .42, w * .55);
      gr.addColorStop(0, arcade ? '#6a5a8a' : '#c8a468'); gr.addColorStop(.5, arcade ? '#2c2444' : '#6a4a28'); gr.addColorStop(1, '#140d08'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }) })));
    back.rotation.y = Math.PI;
    keep(box(scene, .82, 2.05, .04, -1.05, FLOOR + 1.02, -5.1, mat(scene, { flat: true, glow: arcade ? '#9ab0d8' : '#efdcae' })));
    keep(box(scene, .98, .07, .06, -1.05, FLOOR + 2.08, -5.08, mat(scene, { c: '#20140a' })));
    if (arcade) {
      const black = mat(scene, { c: '#0b0b0d', spec: .35, pow: 60 }), w = W + .3;
      for (const s of [-1, 1]) box(scene, .06, 2.6, .9, s * (w / 2), 1.2, .1, black);
      box(scene, w, .3, .4, 0, EYE + H / 2 + .24, -.12, black);
      box(scene, w, .04, .5, 0, EYE - H / 2 - .12, -.2, black).rotation.x = -.22;
      box(scene, w, 1, .3, 0, EYE - H / 2 - .66, -.2, black);
      plane(scene, w - .08, .24, 0, EYE + H / 2 + .24, -.33, mat(scene, { flat: true, glow: '#ffffff', tex: paint(scene, 512, 128, (g, x, y) => { g.fillStyle = '#120c04'; g.fillRect(0, 0, x, y); g.fillStyle = '#e8b030'; g.font = 'bold 50px Georgia'; g.textAlign = 'center'; g.fillText('RAPTURE RAIDERS', x / 2, 82, x - 30); }) }));
      ['#f83800', '#f8b800', '#3cbcfc'].forEach((c, i) => { const b = B.MeshBuilder.CreateCylinder('k', { diameter: .045, height: .03 }, scene); b.position.set(.1 + i * .08, EYE - H / 2 - .09, -.3); b.material = mat(scene, { c, glow: c, spec: .5 }); });
      box(scene, .014, .13, .014, -.17, EYE - H / 2 - .05, -.3, mat(scene, { c: '#777777', spec: .8 })); const kn = ball(scene, -.17, EYE - H / 2 + .02, -.3, .026, .026, .026); kn.material = mat(scene, { c: '#a00000', spec: 1 });
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { // the others. all of them are on.
        const x = s * (1.05 + i * .75); box(scene, .6, 1.9, .7, x, 1.15, .3, black);
        plane(scene, .4, .46, x, 1.35, -.06, mat(scene, { flat: true, glow: '#9a9a9a', tex: paint(scene, 64, 72, (g, w, h) => { const c = ['#5a3ac0', '#b03050', '#2a8a8a', '#907020'][i * 2 + (s > 0 ? 1 : 0)], q = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, 44); q.addColorStop(0, c); q.addColorStop(1, '#040308'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d8d8'; for (let j = 0; j < 14; j++) g.fillRect((j * 23) % w, (j * 17) % h, 2, 2); g.fillRect(16, 10, 32, 3); }) }));
      }
    } else {
      const dark = mat(scene, { c: '#17120e', spec: .3, pow: 50 }), chrome = mat(scene, { c: '#4c4a44', spec: .35, pow: 40 });
      // the set itself: a real one, stretched until its screen is the size of the picture
      model(scene, 'Television_01', 0).then(tv => {
        const K = W / 1.067; tv.rotation.y = Math.PI; tv.scaling.set(2.95 * K, 3.42, 2.4); tv.position.set(.183 * K, EYE - .9, .56);
        tv.meshes.forEach(m => { m.material.usePhysicalLightFalloff = false; m.material.maxSimultaneousLights = 6; });
      }).catch(() => {});
      box(scene, .37 * (W / 1.067), .11, .012, .815 * (W / 1.067), EYE + .515, -.06, dark); // tape over the maker's name
      box(scene, .4, .08, .28, -1.05, FLOOR + .05, -.1, mat(scene, { c: '#3a3a3a', spec: .3 })); // the console
      box(scene, .014, .014, .01, -.9, FLOOR + .06, -.245, mat(scene, { flat: true, glow: '#ff2010' }));
      for (const s of [-1, 1]) { const r = B.MeshBuilder.CreateTube('ear', { path: [v3(.1, EYE + H / 2 + .1, .5), v3(.1 + s * .45, EYE + H / 2 + .62, .56)], radius: .005 }, scene); r.material = chrome; }
      const bed = mat(scene, { c: room === 'motel99' ? '#6a5a40' : '#b8862a' }); // harvest gold
      keep(box(scene, 1.5, .4, 2, 1.5, .5, -3.4, bed)); if (room === 'hotel87') keep(box(scene, 1.5, .4, 2, -2.3, .5, -3.4, bed));
      const shade = B.MeshBuilder.CreateCylinder('shade', { diameterTop: .22, diameterBottom: .4, height: .3 }, scene); shade.position.set(1.16, 2.02, -3); shade.material = mat(scene, { flat: true, glow: '#ffdf9a' }); keep(shade);
      keep(box(scene, .05, 1.3, .05, 1.16, 1.2, -3, dark));
    }
    return real;
  }

  function play(cfg, src) {
    return scene => {
      const room = cfg.room || 'motel99', isVoid = room === 'void', arcade = room === 'arcade', kids = room === 'hotel87';
      const H = 1, W = src.width / src.height;
      const cam = new B.FreeCamera('cam', v3(0, EYE, -3), scene); cam.fov = .8; cam.minZ = .05; cam.maxZ = 60; cam.inputs.clear();
      const T = tube(scene, src, W, H, isVoid ? 0 : arcade ? .03 : .04, isVoid ? 0 : 1, .3); // easy on the wear: you have to be able to see what they are shooting at
      T.screen.position.y = EYE; T.glass.position.y = EYE;
      const real = furnish(scene, room, W, H), tint = sampler(src);

      // light: almost none of its own. the picture lights the room.
      const amb = new B.HemisphericLight('amb', v3(0, 1, -.3), scene); amb.intensity = isVoid ? 0 : .13; amb.diffuse = col(arcade ? '#8a80ff' : '#ffcf98'); amb.specular = B.Color3.Black();
      const glow = new B.PointLight('picture', v3(0, EYE, -.75), scene); glow.range = 6; glow.specular = B.Color3.Black();
      const lamp = new B.PointLight('lamp', v3(1.02, 2.12, -2.6), scene); lamp.diffuse = col(arcade ? '#6070c0' : '#ffb868'); lamp.specular = col('#fff0d0'); lamp.intensity = isVoid ? 0 : .5;
      const car = new B.PointLight('headlights', v3(-4, 2, -4), scene); car.diffuse = car.specular = col('#fff4dc'); car.intensity = 0; // someone pulling in

      // who is here
      // solid people, drawn (sprites.js). they sit beside the picture, never in front of it.
      const seat = W * .3 + .24, seatY = isVoid ? .47 : EYE - .52;
      const andy = TW.Sprites.make(scene, kids || isVoid ? 'boy' : 'man', kids || isVoid ? .75 : .92);
      andy.root.position.set(-seat - (kids || isVoid ? 0 : .06), kids || isVoid ? seatY : seatY - .1, -.68); andy.root.rotation.y = -.12;
      const tab = kids || isVoid ? TW.Sprites.make(scene, 'girl', .72) : null;
      if (tab) { tab.root.position.set(seat, seatY, -.7); tab.root.rotation.y = .12; }
      // what the glass and the floor see of him: only a shape
      const andyBack = person(scene, kids || isVoid ? 'boy' : 'man', arcade ? 'stand' : 'sit'); andyBack.root.position.set(-seat, .54, -.68); andyBack.echo = 1;
      const ghost = person(scene, 'girl', kids || isVoid ? 'sit' : 'stand'), him = visitor(scene);
      const coat = coatOnChair(scene); coat.root.position.set(.42, FLOOR, -2.3);
      ghost.root.position.set(kids || isVoid ? seat : .42, kids || isVoid ? .54 : FLOOR, kids || isVoid ? -.68 : -2.3); ghost.root.rotation.y = kids || isVoid ? -.2 : -.1;

      let glassM, floorTex;
      if (isVoid) {
        T.glass.dispose(); [him, coat].forEach(q => q.meshes.forEach(m => m.setEnabled(false)));
        // nothing is holding the floor up. it is very clean. she is sitting on it, in it.
        const f = plane(scene, 40, 40, 0, .46, 8, null, 0, Math.PI / 2); f.alphaIndex = 1; // before the people on it
        floorTex = mirror(scene, v3(0, 1, 0), v3(0, .46, 0), [T.screen], [ghost, andyBack], 1024, 8);
        f.material = glassMat(scene, floorTex, .55); f.material.specularColor = B.Color3.Black(); f.material.alphaMode = B.Constants.ALPHA_COMBINE;
        const R = TW.seeded(12);
        for (let i = 0; i < 26; i++) { // the photographs
          const ph = TW.ART.photo({ seed: i * 5 + 2, scene: ['falls', 'hotel', 'yard', 'birthday', 'car', 'beach'][i % 6], people: [{ c: '#556' }, { child: true, c: '#258' }, { child: true, c: '#c47', missing: ['cut', 'smear', 'burn', 'flare'][i % 4] }], w: 128, h: 96, date: false });
          const t = paint(scene, 128, 110, (g, w, h) => g.drawImage(ph, 0, 0, w, h));
          const a = (i % 2 ? 1 : -1) * (.45 + R() * .75), d = 3 + R() * 7;
          const p = plane(scene, .6, .5, Math.sin(a) * d, .8 + R() * 3, Math.cos(a) * d - 1, mat(scene, { flat: true, glow: '#8a8478', tex: t }), a, (R() - .5) * .5);
          p.metadata = R() * 6; floorTex.renderList.push(p); scene.onBeforeRenderObservable.add(() => { p.position.y += Math.sin(performance.now() / 2600 + p.metadata) * .0006; p.rotation.z = Math.sin(performance.now() / 4000 + p.metadata) * .12; });
        }
      } else {
        const m = mirror(scene, v3(0, 0, -1), v3(0, EYE, 0), real, [ghost, him, coat, andyBack], 512, 3);
        glassM = T.glass.material = glassMat(scene, m, .2);
      }
      const pipe = lens(scene, cam, { bloom: isVoid ? .5 : .32, th: .6 });

      /* the one standing behind you: each time he shows up he is a little closer */
      const V = { next: 9 + Math.random() * 14, from: 0, len: 0, stage: 0 };
      const AT = [[-1.05, -4.9, 0], [-.85, -4, .25], [-.25, -3.3, .5], [.35, -2.7, .75], [0, -2, 1]];
      const st = { pres: kids ? 1 : 0, echo: 0, nod: 0, lean: 0, lean2: 0, carT: -8, sleep: 0, light: 0 };
      const target = v3(0, EYE, 0);

      return {
        camera: cam, framed: true, state: st, ghost, tab, andy, him,
        update(dt, t) {
          const S = TW.lastGame && TW.lastGame.S; if (!S) return;
          T.update(t);
          const c = tint(dt), F = S.flags, lum = (c.r + c.g + c.b) / 3;
          glow.diffuse.copyFrom(c); glow.intensity = isVoid ? 0 : 1.5;

          // Tabby. in 1987 she is here, and then she is less here. after that only the glass has her.
          st.pres = toward(st.pres, F.tabby != null ? F.tabby : kids ? 1 : 0, .45, dt);
          const wave = kids || isVoid ? 1 : clamp(Math.sin(t * .23 - 1.2) * 1.6 - .1, 0, 1);
          st.echo = toward(st.echo, (F.echo != null ? F.echo : cfg.echo || 0) * wave, .7, dt);
          const p1 = S.player, p2 = S.p2, k = TW.keys;
          if (S.control > .5 && !S.paused) st.lean = toward(st.lean, ((k.ArrowRight || k.d) ? 1 : 0) - ((k.ArrowLeft || k.a) ? 1 : 0), 5, dt); else st.lean = toward(st.lean, 0, 2, dt);
          st.lean2 = toward(st.lean2, p2 && p2.alive ? clamp((p2.x / src.width - .5) * 2, -1, 1) : 0, 2.5, dt);
          st.nod = toward(st.nod, kids ? 1 - S.control : 0, .9, dt); // he falls asleep. he always falls asleep.
          andy.root.rotation.z = -st.lean * .07 + st.nod * .16; andy.root.rotation.x = Math.sin(t * 1.3) * .008 + st.nod * .13;
          andy.neck.rotation.set(0, st.lean * .1, -st.lean * .09 + st.nod * .34 + Math.sin(t * .7) * .015); andy.neck.position.y = andy.neckY - st.nod * .02;
          andy.rim(c, .5 + lum * 1.1, .62 + lum * .7);
          for (const g of [tab, ghost]) if (g) {
            g.root.rotation.z = -st.lean2 * .1; g.root.rotation.x = Math.sin(t * 1.9 + 1) * .012;
            g.neck.rotation.set(g === tab ? 0 : Math.sin(t * .9) * .03 - .05, st.lean2 * .16, -st.lean2 * .12); // she leans with the ship
          }
          if (tab) { tab.show(st.pres); tab.rim(c, .5 + lum * 1.1, .62 + lum * .7); }
          // when there is enough light to be sure, it is only a coat
          const lit = clamp(car.intensity * 2.5, 0, 1);
          ghost.echo = kids ? clamp(1.15 - st.pres * 1.45, 0, 1) * (1 - (S.white || 0)) : isVoid ? st.echo * (1 - st.pres) : st.echo * (1 - lit);
          coat.echo = kids || isVoid || arcade ? 0 : lit;

          // him
          if (glassM) {
            if (t > V.next && !V.from) { V.from = t; V.len = 3.5 + Math.random() * 4; const n = TW.save.get('glass') || 0; V.stage = Math.min(4, n); TW.save.set('glass', n + 1); }
            let fa = 0;
            if (V.from) { const q = (t - V.from) / V.len; fa = q < .3 ? q / .3 : q > .8 ? Math.max(0, (1 - q) / .2) : 1; if (q >= 1) { V.from = 0; V.next = t + 18 + Math.random() * 30; } }
            if (S.paused && !V.from) fa = 1; // he is always there when you stop to look
            const P = AT[S.paused ? Math.max(V.stage, 2) : V.stage];
            him.root.position.set(P[0], FLOOR, P[1]); him.wings.forEach(w => { w.scaling.x = Math.max(.02, P[2]); }); him.echo = fa;
            // the darker the picture, the more of the room you can see in it
            glassM.reflectionTexture.level = toward(glassM.reflectionTexture.level, .1 + (1 - clamp(lum * 3, 0, 1)) * .16 + (S.dim || 0) * .75 + (S.paused ? .5 : 0) + fa * .06, 3, dt);
          }

          // someone's headlights come through the curtains and slide across the glass
          st.carT += dt; if (st.carT > 13) st.carT = -4 - Math.random() * 10;
          if (F.flashlight) { car.position.set(Math.sin(F.flashlight * 3) * 1.3, 1.6, -2.4); car.intensity = 1.6; } // "WHO'S BACK THERE?"
          else if (!isVoid && !arcade && st.carT > 0 && st.carT < 3.6) { const q = st.carT / 3.6; car.position.set(lerp(-3.2, 3.2, q), 1.75, -3.2); car.intensity = Math.sin(q * Math.PI) * .9; }
          else car.intensity = 0;
          lamp.intensity = isVoid ? 0 : .5 + (Math.random() < .01 ? -.25 : 0);

          // the camera: comes in from the doorway, sits down behind them, breathes. it backs away when he sleeps.
          st.sleep = toward(st.sleep, kids && S.control < .5 ? 1 : 0, .16, dt);
          st.light = toward(st.light, F.light ? 1 : 0, .5, dt);
          const near = (H / .7) / (2 * Math.tan(cam.fov / 2)) * Math.max(1, (engine.getAspectRatio(cam) < .8 ? .92 : 1.5) / (engine.getAspectRatio(cam) || 1.6)), high = engine.getAspectRatio(cam) < .8 ? .16 : 0; // an upright phone: closer, and up out of the way of the thumbs
          const inn = ease(clamp(t / 4.5, 0, 1)), d = lerp(near + 1.7, near, inn) + st.sleep * .75 + st.light * .35 + (isVoid ? .16 : 0);
          cam.position.set(Math.sin(t * .31) * .035 + st.lean * .015 + (1 - inn) * .5, EYE + .03 + Math.sin(t * .47) * .012 + (1 - inn) * .35 + st.sleep * .12, -d);
          target.set(st.lean * .008, EYE - .035 - st.sleep * .1 - (isVoid ? .06 : 0) - high, 0); cam.position.y -= high; cam.setTarget(target);
          if (S.shake) cam.position.x += (Math.random() - .5) * .006 * Math.min(4, S.shake);
          pipe.bloomWeight = (isVoid ? .5 : .32) + (S.white || 0) * .9;
        },
      };
    };
  }

  /* ---------- entry points for the game ---------- */
  function startGame(cfg) {
    const host = document.getElementById('game');
    const on = !!mount(host, play(cfg, document.getElementById('gamecv')));
    host.classList.toggle('in3d', on);
  }
  function stopGame() { document.getElementById('game').classList.remove('in3d'); unmount(); }

  return {
    load, pack, model, surface, mount, unmount, pixel, startGame, stopGame, person, visitor, mirror, ghosted, glassMat, lens, mat, box, plane, paint, ball, speckle, TEX, v3, col, ease, toward, merge,
    get B() { return B; }, get engine() { return engine; }, get canvas() { return canvas; }, get current() { return current; }, get ok() { return !!engine && !failed; },
  };
})();
