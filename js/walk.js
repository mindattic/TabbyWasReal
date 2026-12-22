/* walk.js — the places you go through.
   Running dreams, the walkway to the vending machine, and the car. All of them are on rails and the camera does the
   looking: it finds the photograph, the door, the man at the end of the hall, and it looks over its own shoulder when
   he would. The player's whole job is to keep going (hold any key, or the mouse). Nothing can be missed or failed. */
'use strict';
TW.Walk = (() => {
  const { AU, clamp, lerp } = TW, ST = TW.Stage;
  const $ = s => document.querySelector(s);
  let held = false;
  addEventListener('pointerdown', () => { held = true; }); addEventListener('pointerup', () => { held = false; }); addEventListener('blur', () => { held = false; });
  const going = () => { const k = TW.keys, p = TW.pollPad(); return held || k.ArrowUp || k.ArrowRight || k.ArrowLeft || k.w || k.d || k.a || k[' '] || k.Enter || (p && (p.u || p.r || p.fire || p.jump)); };

  /* ---------- the dreams ---------- */
  const SETS = {
    hall: { name: 'HOTEL HALLWAY', wall: '#a8873a', stripe: '#7d5f22', floor: '#7a1a1a', ceil: '#3a2a18', light: '#ffc878', fog: '#120a05', end: '#dfeaff', w: 1.35, speed: 3, step: 3.6 },
    hospital: { name: 'WARD 3 EAST', wall: '#a9b9a5', stripe: '#8fa58b', floor: '#7d877b', ceil: '#a8b2a6', light: '#e4fff0', fog: '#5d6a60', end: '#ffffff', w: 1.6, speed: 2.1, step: 4.4, gloss: 1 },
    mall: { name: 'LOWER LEVEL', wall: '#211d30', stripe: '#171422', floor: '#34343e', ceil: '#0a0a10', light: '#9a78ff', fog: '#05040b', end: '#140e28', w: 2.5, speed: 3.2, step: 5.2, gloss: 1 },
    jungle: { name: 'THE WOODS BEHIND THE HOUSE', wall: null, floor: '#1c2410', ceil: null, light: '#b8d8a0', fog: '#0a160c', end: '#eaffd0', w: 1.9, speed: 3.2, step: 2.6, gloss: 1 },
  };
  const STORES = ['NOVELTY BARN', 'GOODIE RECORDS', 'BOOK NOOK', 'TOYS-N-THINGS', 'ORANGE JULIA', 'RADIO HUT'];

  function corridor(scene, name, L) {
    const S = SETS[name], { B } = ST, C = c => ST.col(c), far = [];
    scene.fogMode = B.Scene.FOGMODE_EXP2; scene.fogDensity = name === 'hospital' ? .055 : .085; scene.fogColor = C(S.fog); scene.clearColor = C(S.fog).toLinearSpace().toColor4(1);
    const len = L + 24, mid = len / 2 - 8;
    const floorT = ST.paint(scene, 256, 256, (g, w, h) => {
      g.fillStyle = S.floor; g.fillRect(0, 0, w, h);
      if (name === 'hall') { g.strokeStyle = '#c89a3a'; g.lineWidth = 6; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 128, 128); g.lineTo(i * 128 + 64, 0); g.lineTo(i * 128 + 128, 128); g.lineTo(i * 128 + 64, 256); g.closePath(); g.stroke(); } }
      else if (name === 'jungle') ST.speckle(g, w, h, 5000, ['#2c3a16', '#3a2c14', '#10160a']);
      else { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); ST.speckle(g, w, h, 900, ['rgba(255,255,255,.1)', 'rgba(0,0,0,.15)']); }
    }, S.w * (name === 'jungle' ? 5 : 1), len / 1.6);
    ST.plane(scene, S.w * (name === 'jungle' ? 14 : 2), len, 0, 0, mid, ST.mat(scene, { tex: floorT, spec: .2 }), 0, Math.PI / 2);
    if (S.ceil) ST.plane(scene, S.w * 2, len, 0, 2.6, mid, ST.mat(scene, { c: S.ceil }), 0, Math.PI / 2);
    if (S.wall) {
      const wt = ST.paint(scene, 256, 256, (g, w, h) => {
        g.fillStyle = S.wall; g.fillRect(0, 0, w, h); g.fillStyle = S.stripe;
        for (let x = 0; x < w; x += 64) g.fillRect(x, 0, name === 'hall' ? 26 : 2, h);
        g.fillStyle = 'rgba(30,15,5,.55)'; g.fillRect(0, h - 14, w, 14); if (name === 'hospital') { g.fillStyle = '#5a6a5a'; g.fillRect(0, h * .62, w, 10); }
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(.3, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }, len / 1.6, 1);
      for (const s of [-1, 1]) far.push(ST.plane(scene, len, 2.6, s * S.w, 1.3, mid, ST.mat(scene, { tex: wt, spec: .05 }), s * Math.PI / 2));
    }
    ST.plane(scene, S.w * (name === 'jungle' ? 8 : 2), name === 'jungle' ? 9 : 2.6, 0, 1.3, L + 7, Object.assign(ST.mat(scene, { flat: true, glow: S.end }), { fogEnabled: name !== 'hospital' }));

    // what the walls are made of
    const R = TW.seeded(name.length * 77), face = [];
    if (name === 'jungle') {
      const bark = ST.mat(scene, { c: '#3a2816' }), leaf = ST.mat(scene, { c: '#2a5a24' });
      const trunk = B.MeshBuilder.CreateCylinder('t', { diameterTop: .22, diameterBottom: .4, height: 6, tessellation: 9 }, scene); trunk.material = bark; trunk.setEnabled(false);
      const bush = B.MeshBuilder.CreateIcoSphere('l', { radius: 1, subdivisions: 2 }, scene); bush.material = leaf; bush.setEnabled(false);
      for (let z = -6; z < L + 8; z += S.step * .55) for (const s of [-1, 1]) {
        const x = s * (S.w + .3 + R() * 2.6), t = trunk.createInstance('t'); t.position.set(x, 2.7, z + R()); t.rotation.z = (R() - .5) * .16;
        const b = bush.createInstance('b'); b.position.set(s * (S.w + .5 + R()), .2 + R() * .3, z + R()); b.scaling.set(.8 + R() * .5, .4 + R() * .5, .8);
        const c = bush.createInstance('c'); c.position.set(x * .75, 4.3 + R(), z); c.scaling.set(1.9, .7, 1.7);
      }
    } else {
      for (let i = 0; i < 6; i++) face.push(ST.mat(scene, { spec: .12, tex: ST.paint(scene, 256, 512, (g, w, h) => {
        if (name === 'hall') {
          g.fillStyle = '#5a3418'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a200c'; g.fillRect(28, 70, w - 56, 170); g.fillRect(28, 275, w - 56, 200);
          g.fillStyle = '#d8b04a'; g.beginPath(); g.arc(w - 26, 270, 11, 0, 7); g.fill(); g.font = 'bold 44px Georgia'; g.textAlign = 'center'; g.fillText(String(303 + i * 7), w / 2, 50);
          if (i === 3) { g.fillStyle = '#ffe9b0'; g.fillRect(0, h - 8, w, 8); }
        } else if (name === 'hospital') {
          g.fillStyle = '#dfe7df'; g.fillRect(0, 0, w, h); g.fillStyle = '#39453c'; g.fillRect(70, 90, 116, 130); g.fillStyle = '#111'; g.font = '30px "Courier New"'; g.textAlign = 'center'; g.fillText('ROOM ' + (301 + i), w / 2, 60);
          if (i === 4) { g.fillStyle = '#e8f0e8'; g.fillRect(74, 94, 108, 122); g.fillStyle = '#16201a'; g.fillRect(112, 120, 30, 96); }
        } else {
          g.fillStyle = '#09090d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3a44'; g.lineWidth = 4; for (let y = 90; y < h; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
          g.fillStyle = ['#ff50ff', '#50ffff', '#ffff60', '#ff6060'][i % 4]; g.font = 'bold 28px Verdana'; g.textAlign = 'center'; g.fillText(i % 3 === 1 ? STORES[i].replace(/[AEIOU]/g, '\u2588') : STORES[i], w / 2, 56, w - 16);
        }
      }), glow: name === 'mall' ? '#777777' : undefined }));
      const dw = name === 'mall' ? 3.6 : .95, dh = name === 'mall' ? 2.4 : 2.05; let n = 0;
      for (let z = -4; z < L + 5; z += S.step) for (const s of [-1, 1]) far.push(ST.plane(scene, dw, dh, s * (S.w - .015), dh / 2, z + (s > 0 ? S.step / 2 : 0), face[(n++ * 5) % 6], s * Math.PI / 2));
      const strip = ST.mat(scene, { flat: true, glow: S.light });
      for (let z = 0; z < L + 5; z += S.step * 1.5) ST.box(scene, name === 'hall' ? .3 : .22, .04, name === 'hall' ? .3 : 1.3, 0, 2.58, z, strip);
    }
    const A = new B.HemisphericLight('a', ST.v3(0, 1, 0), scene); A.intensity = name === 'hospital' ? .62 : .24; A.specular = B.Color3.Black(); A.groundColor = C(S.fog);
    const lights = [0, 1].map(() => { const l = new B.PointLight('l', ST.v3(0, 2.3, 0), scene); l.diffuse = C(S.light); l.intensity = name === 'hospital' ? .55 : .85; l.range = 11; return l; });
    return { S, far, lights };
  }

  // every colour the hardware can't show, rounded to one it can
  function crush(scene, cam) {
    const { B } = ST;
    B.Effect.ShadersStore.crushFragmentShader = 'precision highp float;varying vec2 vUV;uniform sampler2D textureSampler;uniform float n;void main(){vec3 c=texture2D(textureSampler,vUV).rgb;vec3 q=floor(c*n+.5)/n;gl_FragColor=vec4(n>30.?c:q*1.08,1.);}';
    const p = new B.PostProcess('crush', 'crush', ['n'], null, 1, cam); const o = { n: 64 };
    p.onApply = e => e.setFloat('n', o.n); return o;
  }

  function run(host, o) {
    const cap = $('#run-cap'), hud = $('#run-hud'), hint = $('#run-hint');
    const lines = (o.lines || []).slice(), mems = o.memories || ['her shoes', 'her laugh', 'the song she hummed'];
    const clear = () => { cap.innerHTML = hud.textContent = hint.textContent = ''; };
    clear();
    if (!ST.ok) return (async () => { for (const l of lines) { cap.innerHTML = l[1]; cap.style.opacity = 1; await TW.sleep(3600); } clear(); return { collected: 0 }; })();
    return new Promise(resolve => {
      const name = SETS[o.set] ? o.set : 'hall', L = (o.goal || 6000) / 85;
      const cur = ST.mount(host, scene => {
        const { B } = ST, W = corridor(scene, name, L), S = W.S;
        const cam = new B.FreeCamera('c', ST.v3(0, 1.32, 0), scene); cam.fov = 1.0; cam.minZ = .05; cam.maxZ = 90; cam.inputs.clear();
        const pipe = ST.lens(scene, cam, { bloom: .45, th: .5 }), cr = crush(scene, cam);
        // him in the glass, and the shape next to him. old mirrors double things.
        const me = ST.person(scene, name === 'hospital' || name === 'mall' ? 'man' : 'boy', 'stand'), her = ST.person(scene, 'girl', 'stand');
        const men = [ST.visitor(scene), ST.visitor(scene)];
        men.forEach(m => m.wings.forEach(w => { w.scaling.x = .02; }));
        const seen = [];                       // the camera's list: where it looks, and from where to where
        // photographs, hung in the air at the height of a child's face
        const photos = [], count = Math.min(6, Math.max(3, mems.length));
        for (let i = 0; i < count; i++) {
          const z = L * (i + .7) / (count + .4), x = (i % 2 ? 1 : -1) * Math.min(1, S.w * .55);
          const ph = TW.ART.photo({ seed: i * 9 + (o.seed || 1), scene: ['falls', 'hotel', 'yard', 'birthday', 'car', 'beach'][i % 6], people: [{ child: true, c: '#b03a2a' }, { child: true, c: '#d07aa0', missing: ['cut', 'smear', 'burn', 'flare', 'turned'][i % 5] }], w: 160, h: 120, date: false });
          const p = ST.plane(scene, .46, .38, x, 1.3, z, ST.mat(scene, { flat: true, glow: '#d8d2c4', tex: ST.paint(scene, 192, 160, (g, w, h) => g.drawImage(ph, 0, 0, w, h)) }), x > 0 ? .5 : -.5);
          photos.push({ p, z, got: false }); seen.push({ a: z - 5.5, b: z - .9, at: p.position, w: .85 });
        }
        // glass
        let tex = null; const panes = [];
        if (name === 'jungle') { // standing water
          tex = ST.mirror(scene, ST.v3(0, 1, 0), ST.v3(0, .02, 0), [], [me, her], 512, 10); tex.clearColor = ST.col('#4a6a4a').toColor4(1);
          [.34, .72].forEach(k => { const d = B.MeshBuilder.CreateDisc('d', { radius: 1.5, tessellation: 40 }, scene); d.rotation.x = Math.PI / 2; d.scaling.y = 1.8; d.position.set(.15, .02, L * k); panes.push({ m: d, z: L * k }); seen.push({ a: L * k - 4, b: L * k - .8, at: ST.v3(.1, -.3, L * k + .5), w: 1, slow: .4 }); });
        } else {
          tex = ST.mirror(scene, ST.v3(-1, 0, 0), ST.v3(S.w - .04, 0, 0), W.far.filter(m => m.position.x < 0), [me, her], 1024, name === 'hall' ? 4 : 12);
          tex.clearColor = ST.col(S.fog).toColor4(1);
          [.27, .5, .82].forEach(k => {
            const z = L * k, w = name === 'hall' ? 1 : 1.9, h = name === 'hall' ? 1.5 : 1.3;
            ST.box(scene, .03, h + .1, w + .1, S.w - .02, 1.3, z, ST.mat(scene, { c: '#1a120a', spec: .3 }));
            panes.push({ m: ST.plane(scene, w, h, S.w - .04, 1.3, z, null, Math.PI / 2), z }); seen.push({ a: z - 1.9, b: z + .3, at: ST.v3(S.w, 1.25, z), w: 1, slow: .38 });
          });
        }
        const gm = new B.StandardMaterial('mirrorglass', scene); gm.diffuseColor = B.Color3.Black(); gm.reflectionTexture = tex; if (name === 'jungle') tex.level = .4; gm.specularColor = B.Color3.White().scale(name === 'jungle' ? 0 : .5); gm.specularPower = 300; gm.fogEnabled = false; if (name === 'jungle') gm.alpha = .85;
        panes.forEach(p => { p.m.material = gm; });

        const w0 = o.warpFrom || 0, st = { z: 0, v: 0, t: 0, step: 0, yaw: 0, pitch: 0, turn: 0, cap: 0, got: 0, idle: 0, hiPx: 1 };
        const look = ST.v3(0, 1.3, 10);
        const say = (h, s) => { cap.innerHTML = h; cap.style.opacity = 1; st.cap = s; };
        const followAt = o.followAt || 9;
        return { camera: cam, state: st, her, me, update(dt) {
          st.t += dt;
          const prog = clamp(st.z / L, 0, 1), warp = o.warpFrom == null ? clamp(prog * 1.2 - .1, 0, 1) : clamp(w0 + prog * (1 - w0), 0, 1);
          // what is worth looking at right now
          let best = null; for (const s of seen) if (st.z >= s.a && st.z <= s.b && (!best || s.w > best.w)) best = s;
          // over the shoulder, once, when he starts keeping pace
          const tb = st.t - followAt, back = tb > 0 && tb < 2.6 ? Math.sin(clamp(tb / 2.6, 0, 1) * Math.PI) : 0;
          const on = going(); st.idle = on ? 0 : st.idle + dt;
          const want = S.speed * (o.drag || 1) * (on ? (best && best.slow || 1) * (1 - back * .5) : .34); // let go of everything and it still takes you there
          st.v = ST.toward(st.v, want, 3, dt); st.z += st.v * dt;
          const f0 = Math.sin(st.step); st.step += st.v * dt * 2.1; if (f0 > 0 && Math.sin(st.step) <= 0 && st.v > 1) AU.sfx('thump');
          cam.position.set(Math.sin(st.step * .5) * .035, 1.32 + Math.abs(Math.sin(st.step * .5)) * .045, st.z);

          if (best) look.copyFrom(best.at); else look.set(Math.sin(st.t * .4) * .5, 1.25 + Math.sin(st.t * .3) * .08, st.z + 7);
          const dx = look.x - cam.position.x, dy = look.y - cam.position.y, dz = Math.max(.05, look.z - cam.position.z);
          st.yaw = ST.toward(st.yaw, clamp(Math.atan2(dx, dz), -1.45, 1.45), 2.6, dt); st.pitch = ST.toward(st.pitch, -Math.atan2(dy, Math.hypot(dx, dz)), 2.6, dt);
          cam.rotation.set(st.pitch * (1 - back), st.yaw * (1 - back) + ST.ease(back) * 2.85, Math.sin(st.step * .5) * .008);

          // he is behind you after that. further on he is also ahead of you.
          men[0].show(tb > -.2 ? 1 : 0); men[0].root.position.set(.3, 0, st.z - 5.2); men[0].root.rotation.y = 0; men[0].rim(ST.col(S.light), .5);
          men[1].show(warp > .5 && prog < .93 ? 1 : 0); men[1].root.position.set(-S.w * .6, 0, Math.max(men[1].z || 0, men[1].z = Math.ceil((st.z + 5) / 17) * 17)); men[1].root.rotation.y = Math.PI; men[1].rim(ST.col(S.light), .5);

          // the reflections: him always. her on the second one, less on the third, never on the first.
          const pi = panes.findIndex(p => Math.abs(p.z - st.z) < 4.5), depth = pi < 0 ? 0 : clamp(1.6 - Math.abs(panes[pi].z - st.z) * .4, 0, 1);
          me.root.position.set(0, 0, st.z); me.root.rotation.y = .25; me.echo = 1; me.neck.rotation.y = st.yaw * .5;
          her.root.position.set(-.45, 0, st.z + .42); her.root.rotation.y = .1; her.echo = pi === 1 ? depth * .92 : pi === 2 ? depth * .35 : 0;
          if (name === 'jungle' && pi >= 0) { me.echo = 0; her.echo = depth * (pi ? .9 : .45); her.root.position.set(.12, 0, panes[pi].z + 1.5); her.root.rotation.y = Math.PI; } // someone on the far side of the water, only in the water
          for (const m of [me, her]) { m.root.rotation.z = Math.sin(st.step) * .035; m.rim(ST.col(S.light), .25); }

          W.lights.forEach((l, i) => { l.position.z = (Math.floor(st.z / 5.4) + i + .4) * 5.4; l.intensity = (name === 'hospital' ? .55 : .85) * (Math.random() < .015 ? .3 : 1); });
          for (const q of photos) {
            q.p.position.y = 1.3 + Math.sin(st.t * 1.6 + q.z) * .04;
            if (!q.got && st.z > q.z - 1.1) { q.got = true; st.got++; q.fade = 1; AU.sfx(warp > .5 ? 'pickup' : 'bell'); say(`<span class="mem">${mems[(st.got - 1) % mems.length]}</span>`, 3); }
            if (q.fade > 0) { q.fade -= dt * 1.6; q.p.visibility = Math.max(0, q.fade); q.p.position.y += (1 - q.fade) * .3; }
          }
          while (lines.length && prog >= lines[0][0] && (st.cap < 1.2 || prog >= lines[0][0] + .08)) { say(lines.shift()[1], 4.5); AU.sfx('type'); }
          st.cap -= dt; if (st.cap < .6) cap.style.opacity = clamp(st.cap / .6, 0, 1);

          // and the world turns into a game around you, and it always was one
          const n = 1 + Math.round(Math.pow(warp, 1.3) * 7); ST.pixel(n); cr.n = warp < .4 ? 64 : lerp(9, 3, (warp - .4) / .6);
          pipe.bloomWeight = .45 * (1 - warp * .6); cap.classList.toggle('bit', warp > .5);
          hud.textContent = warp > .45 ? `1P ANDY    MEMORIES ${String(st.got).padStart(2, '0')}    TIME ${String(Math.max(0, 86 - (st.t | 0))).padStart(3, '0')}\n${S.name}` : '';
          hint.textContent = o.hint !== false && (st.t < 6 || st.idle > 4) ? 'hold any key to keep going' : '';
          if (st.z >= L) { AU.sfx('static'); clear(); ST.unmount(); resolve({ collected: st.got }); }
        } };
      });
      if (!cur) resolve({ collected: 0 });
    });
  }

  /* ---------- sets that stand behind the text ---------- */
  let bd = null;
  function endBackdrop() { if (bd && ST.current === bd) ST.unmount(); bd = null; }
  function backdrop(host, kind, o) { bd = ST.ok ? ST.mount(host, kind === 'drive' ? drive(o) : walkway(o)) : null; return bd; }

  /* The walkway, room 12 to the vending machine. You walk while you read. The glass on the machine is very clean. */
  const walkway = o => scene => {
    const { B } = ST, n = o.n || 1, END = 11.5;
    scene.fogMode = B.Scene.FOGMODE_EXP2; scene.fogDensity = .035; scene.fogColor = ST.col('#0b1220'); scene.clearColor = ST.col('#0b1220').toLinearSpace().toColor4(1);
    const cam = new B.FreeCamera('c', ST.v3(0, 1.55, 0), scene); cam.fov = .95; cam.minZ = .05; cam.inputs.clear(); ST.lens(scene, cam, { bloom: .5, th: .5 });
    const real = [], keep = m => (real.push(m), m), conc = ST.mat(scene, { tex: ST.paint(scene, 256, 256, (g, w, h) => { g.fillStyle = '#6a665e'; g.fillRect(0, 0, w, h); ST.speckle(g, w, h, 3000, ['#7c786e', '#54504a']); }, 2, 10), spec: .3 });
    keep(ST.plane(scene, 3, 24, .4, 0, 6, conc, 0, Math.PI / 2));
    const wall = keep(ST.plane(scene, 24, 2.8, 1.5, 1.4, 6, ST.mat(scene, { tex: ST.paint(scene, 256, 256, ST.TEX.plaster, 8, 1), c: '#c8a080' }), Math.PI / 2)); wall.metadata = 1;
    keep(ST.plane(scene, 3, 24, .4, 2.8, 6, ST.mat(scene, { c: '#4a4038' }), 0, Math.PI / 2));
    const white = ST.mat(scene, { c: '#b8b0a0' }), door = i => ST.mat(scene, { spec: .2, tex: ST.paint(scene, 128, 256, (g, w, h) => { g.fillStyle = '#2f5a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1c3838'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#d8c080'; g.font = 'bold 34px Georgia'; g.textAlign = 'center'; g.fillText('12', w / 2, 70); g.beginPath(); g.arc(w - 20, 138, 6, 0, 7); g.fill(); }) });
    const dm = door(); // every one of them
    for (let i = 0; i < 4; i++) {
      keep(ST.plane(scene, .92, 2.05, 1.48, 1.03, 1.2 + i * 3.1, dm, Math.PI / 2));
      const lit = i !== 1; keep(ST.plane(scene, 1.15, 1, 1.48, 1.4, 2.6 + i * 3.1, ST.mat(scene, lit ? { flat: true, glow: i === 2 ? '#c89048' : '#6a4a20' } : { c: '#0a0a0e', spec: 1, pow: 200 }), Math.PI / 2));
      ST.box(scene, .05, .05, 24, -1, 1, 6, white); keep(ST.box(scene, .06, 2.8, .06, -1, 1.4, i * 3.4, white));
    }
    ST.plane(scene, 9, 14, -7, -.4, 7, ST.mat(scene, { flat: true, glow: '#1f6f86', tex: ST.paint(scene, 256, 256, (g, w, h) => { g.fillStyle = '#c8f0ff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 14 + Math.random() * 20, 0, 5); g.stroke(); } }, 2, 3) }), 0, Math.PI / 2);
    // the lot behind you, under its one light. you never turn round to see it; the glass does.
    keep(ST.plane(scene, 9, 6, 0, 1.6, -4, ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * .5, 8, w / 2, h * .5, w * .6); gr.addColorStop(0, '#ffe2b0'); gr.addColorStop(.5, '#a8743c'); gr.addColorStop(1, '#1a1410'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }))).applyFog = false;
    const pool = new B.PointLight('p', ST.v3(-3.4, .4, 6), scene); pool.diffuse = ST.col('#58c8e8'); pool.range = 12;
    const bulb = new B.PointLight('b', ST.v3(.6, 2.5, 3), scene); bulb.diffuse = ST.col('#ffc070'); bulb.intensity = .7; bulb.range = 8;
    const amb = new B.HemisphericLight('a', ST.v3(0, 1, 0), scene); amb.intensity = .22; amb.specular = B.Color3.Black();
    // the machine. every button is TaB.
    ST.box(scene, 1.15, 2, .8, .45, 1, END + .42, ST.mat(scene, { c: '#3a1420', spec: .4 }));
    ST.plane(scene, .98, 1.5, .45, 1.15, END, ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 256, 384, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8466e'); gr.addColorStop(1, '#7a1f3c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffe4ec'; g.font = 'bold 84px Georgia'; g.textAlign = 'center'; g.fillText('TaB', w / 2, 110);
      for (let i = 0; i < 10; i++) { g.fillStyle = '#f4d0dc'; g.fillRect(28 + (i % 2) * 108, 160 + (i >> 1) * 42, 92, 28); g.fillStyle = '#a02048'; g.font = 'bold 18px Georgia'; g.fillText(i === 7 ? 'B4' : 'TaB', 74 + (i % 2) * 108, 181 + (i >> 1) * 42); }
    }) }));
    const mach = new B.PointLight('m', ST.v3(.45, 1.2, END - .7), scene); mach.diffuse = ST.col('#ff7a9a'); mach.range = 5;
    const me = ST.person(scene, 'man', 'stand'), her = ST.person(scene, 'girl', 'stand');
    const tex = ST.mirror(scene, ST.v3(0, 0, -1), ST.v3(0, 0, END - .02), real, [me, her], 512, 5);
    const g = ST.plane(scene, .98, 1.5, .45, 1.15, END - .02, ST.glassMat(scene, tex, .9, 300)); g.material.alphaMode = B.Constants.ALPHA_COMBINE; g.material.alpha = .5; tex.clearColor = ST.col('#7a5a68').toColor4(1);
    const look = ST.v3(0, 1.4, 8), at = ST.v3(), st = { t: 0 };
    return { camera: cam, state: st, her, me, update(dt) {
      const t = st.t += dt, k = ST.ease(clamp(t / 15, 0, 1)), z = lerp(0, END - 1.75, k), step = Math.sin(t * 5) * (k > 0 && k < 1 ? 1 : 0);
      cam.position.set(lerp(0, .42, k), 1.55 + step * .012, z);
      // door, pool, that window, the machine
      if (t < 2.5) at.set(1.4, 1.5, 2.2); else if (t < 6.5) at.set(-4, .3, z + 6); else if (t < 9.5) at.set(1.5, 1.4, z + 3); else at.set(.45 + Math.sin(t * .2) * .06, 1.32, END);
      look.x = ST.toward(look.x, at.x, 1.5, dt); look.y = ST.toward(look.y, at.y, 1.5, dt); look.z = ST.toward(look.z, at.z, 1.5, dt); cam.setTarget(look);
      pool.intensity = .8 + Math.sin(t * 1.7) * .12 + Math.sin(t * 2.9) * .08; bulb.position.z = z + 1.5; mach.intensity = .8 + (Math.random() < .02 ? -.5 : 0);
      me.root.position.set(cam.position.x, 0, z - .1); me.echo = 1; me.rim(mach.diffuse, .35);
      her.root.position.set(cam.position.x + .36, 0, z - .35); her.rim(mach.diffuse, .3);
      her.echo = clamp(Math.sin(t * .33 - 5.2) * 1.5, 0, 1) * Math.min(.95, .35 + n * .1) * (k > .9 ? 1 : 0);
    } };
  };

  /* The car. The windshield fogs, and someone the size of a child is where the fog isn't. The wipers take her with the
     fog and the fog brings her back. No one is in the car to cast it; it could as easily be a smear from a sleeve. */
  function fogShader() {
    const S = ST.B.Effect.ShadersStore; if (S.fogglassVertexShader) return;
    S.fogglassVertexShader = 'precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec4 q;void main(){q=worldViewProjection*vec4(position,1.);gl_Position=q;}';
    S.fogglassFragmentShader = `precision highp float;varying vec4 q;uniform sampler2D road,shape;uniform float t,wipe,amt,echo,asp;uniform vec3 tint;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*9.)*.08;}
      vec3 blur(sampler2D s,vec2 u,float r){vec3 c=vec3(0.);for(int i=0;i<16;i++){float a=float(i)*2.399,d=sqrt((float(i)+.5)/16.)*r;c+=texture2D(s,u+vec2(cos(a)/asp,sin(a))*d).rgb;}return c/16.;}
      void main(){
        vec2 u=q.xy/q.w*.5+.5,p=vec2(u.x*asp,u.y);
        float cloud=fbm(p*3.+vec2(0.,t*.01));
        float fog=amt*(.62+.6*cloud);
        // droplets: little lenses, a few of them running
        vec2 off=vec2(0.);float wet=0.;
        for(int k=0;k<2;k++){float sc=k==0?26.:13.;vec2 g=p*sc;g.y+=k==0?0.:t*.22*step(.8,h(vec2(floor(g.x),3.)))*3.;vec2 id=floor(g),f=fract(g)-.5;float r=h(id+float(k)*7.);vec2 c=(vec2(h(id+1.7),h(id+9.2))-.5)*.6;float d=length((f-c)*vec2(1.,.8)),m=smoothstep(.2*r,.08*r,d)*step(.62,r);off+=(f-c)*m*.16;wet=max(wet,m);}
        // the wiper: how long since it passed here
        if(wipe>=0.){vec2 d=p-vec2(asp*.42,-.12);float a=atan(d.y,d.x)/3.1416,since=wipe-(1.-a)*.9,l=length(d);if(since>0.&&l<.98&&l>.2)fog*=1.-exp(-since*.32)*.96;}
        // her
        vec2 wob=vec2(n(p*9.)-.5,n(p*9.+5.)-.5)*.022;
        float her=blur(shape,u+wob,.028).r*smoothstep(.05,.75,echo+cloud*.35*step(.01,echo));
        fog*=1.-.8*her*step(.01,echo);fog=clamp(fog,0.,1.);
        vec3 sharp=texture2D(road,u-off).rgb,soft=blur(road,u-off,.012+.085*fog);
        vec3 c=mix(sharp,soft*.85+tint*(.10+.12*cloud)+blur(road,vec2(.5,.45),.4)*.22,fog);
        c*=1.-.35*her*step(.01,echo);c+=wet*soft*.35;
        gl_FragColor=vec4(pow(c,vec3(1.55)),1.);
      }`;
  }
  const drive = o => scene => {
    const { B } = ST, rear = !!o.rear; fogShader();
    const cam = new B.FreeCamera('c', ST.v3(rear ? 0 : -.32, 1.2, 0), scene); cam.fov = .85; cam.minZ = .05; cam.maxZ = 400; cam.inputs.clear();
    scene.fogMode = B.Scene.FOGMODE_EXP2; scene.fogDensity = rear ? .008 : .02; scene.fogColor = ST.col(rear ? '#b86a3a' : '#070a12');
    const out = [], add = m => (out.push(m), m);
    const sky = add(ST.plane(scene, 600, 170, 0, 60, 200, ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 1024, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h), c = rear ? ['#2a2448', '#a8503a', '#ffc070'] : ['#02030a', '#070c1a', '#1c2440']; c.forEach((x, i) => gr.addColorStop([0, .5, .82][i], x)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      if (!rear) for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .7})`; g.fillRect(Math.random() * w, Math.random() * h * .7, 1.5, 1.5); }
      g.fillStyle = rear ? '#3a1c28' : '#030409'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * .8 - Math.abs(Math.sin(x * .013) * 26 + Math.sin(x * .041) * 11)); g.lineTo(w, h); g.fill();
    }) }))); sky.applyFog = false;
    const gt = ST.paint(scene, 256, 256, (g, w, h) => { g.fillStyle = rear ? '#7a4a2c' : '#14120e'; g.fillRect(0, 0, w, h); ST.speckle(g, w, h, 2500, rear ? ['#5a3420', '#8c5a34'] : ['#1f1b14', '#0b0a08']); }, 40, 40);
    add(ST.plane(scene, 400, 400, 0, -.02, 190, ST.mat(scene, { flat: true, glow: '#ffffff', tex: gt }), 0, Math.PI / 2));
    const rt = ST.paint(scene, 256, 512, (g, w, h) => { g.fillStyle = rear ? '#4a4040' : '#1a1a1e'; g.fillRect(0, 0, w, h); ST.speckle(g, w, h, 3000, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.2)']); g.fillStyle = '#d8b040'; g.fillRect(w / 2 - 4, 0, 8, h * .42); g.fillStyle = '#c8c8c0'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); }, 1, 34);
    add(ST.plane(scene, 7.6, 400, rear ? 1.9 : -1.9, 0, 190, ST.mat(scene, { flat: true, glow: rear ? '#ffffff' : '#9a948a', tex: rt }), 0, Math.PI / 2));
    const pm = ST.mat(scene, { flat: true, glow: rear ? '#2a1820' : '#0c0c10' }), poles = [];
    for (let i = 0; i < 9; i++) { poles.push(add(ST.box(scene, .16, 7, .16, 7.5, 3.5, i * 22, pm)), add(ST.box(scene, 1.6, .12, .12, 7.5, 6.4, i * 22, pm))); }
    const lamp = (c, x) => { const s = ST.ball(scene, x, .75, 0, .17, .17, .17); s.material = ST.mat(scene, { flat: true, glow: c }); s.applyFog = false; return add(s); };
    const onc = rear ? [lamp('#fff6d8', -.6), lamp('#fff6d8', .6)] : [lamp('#fff6d8', -4.4), lamp('#fff6d8', -3.2)], tail = [lamp('#ff2418', -.6), lamp('#ff2418', .6)];

    const rtt = (name, list, size) => { const r = new B.RenderTargetTexture(name, size, scene, false); r.renderList = list; r.clearColor = new B.Color4(0, 0, 0, 1); scene.customRenderTargets.push(r); return r; };
    const world = { meshes: out, echo: 1 }, road = rtt('road', out, { ratio: .75 }); ST.ghosted(road, [world]);
    const her = ST.person(scene, 'girl', 'sit'), wm = ST.mat(scene, { flat: true, glow: '#ffffff' }); wm.fogEnabled = false; her.meshes.forEach(m => { m.material = wm; });
    her.root.position.set(rear ? .42 : .3, rear ? .7 : .66, rear ? 1.6 : 1.25); her.root.rotation.y = Math.PI - .2;
    const shape = rtt('shape', her.meshes, 512); ST.ghosted(shape, [her]);

    const gm = new B.ShaderMaterial('fogglass', scene, 'fogglass', { attributes: ['position'], uniforms: ['worldViewProjection', 't', 'wipe', 'amt', 'echo', 'asp', 'tint'], samplers: ['road', 'shape'] });
    gm.setTexture('road', road); gm.setTexture('shape', shape); gm.setColor3('tint', ST.col(rear ? '#ffb880' : '#8a9ab8')); gm.backFaceCulling = false;
    ST.plane(scene, 8, 5, 0, 1.2, 1.3, gm);
    // the inside of the car: only edges
    const dk = ST.mat(scene, { c: '#050506' }); dk.fogEnabled = false; const trim = [];
    const solid = m => { m.material = dk; trim.push(m); return m; };
    solid(ST.box(scene, 4, .5, .5, 0, rear ? .62 : .6, 1.05, dk)); solid(ST.box(scene, 4, .2, .3, 0, 1.79, 1.05, dk));
    for (const s of [-1, 1]) { const p = solid(ST.box(scene, .13, 1.7, .1, s * 1.02, 1.2, 1.1, dk)); p.rotation.z = s * .3; }
    if (!rear) {
      const w = B.MeshBuilder.CreateTorus('wheel', { diameter: .44, thickness: .03, tessellation: 40 }, scene); w.position.set(-.32, .86, .72); w.rotation.x = -1.15; solid(w);
      solid(ST.box(scene, .28, .075, .03, .16, 1.62, .95, dk));
      const dash = ST.plane(scene, .2, .022, -.32, .865, .795, ST.mat(scene, { flat: true, glow: '#2a7a50' })); dash.material.fogEnabled = false;
    } else if (!TW.save.get('done')) { // on the shelf
      [[0, 0, .055, .05, .05], [.0, .075, .038, .036, .036], [-.016, .14, .01, .045, .012], [.025, .12, .03, .012, .012]].forEach(q => solid(ST.ball(scene, -.42 + q[0], .91 + q[1], .95, q[2], q[3], q[4])));
    }
    const pipe = ST.lens(scene, cam, { bloom: .6, th: .45 }), cr = crush(scene, cam);
    const st = { t: 0, carZ: 120, wipe: 6 }, sp = rear ? -26 : 27;
    return { camera: cam, state: st, her, update(dt) {
      const t = st.t += dt;
      rt.vOffset += sp * dt / (400 / 34); gt.vOffset += sp * dt / 10;
      for (const p of poles) { p.position.z -= sp * dt; if (p.position.z < -6) p.position.z += 198; if (p.position.z > 192) p.position.z -= 198; }
      st.carZ -= (rear ? 9 : 62) * dt; if (st.carZ < -160) st.carZ = 190; const z = Math.max(-5, st.carZ);
      onc.forEach(l => { l.position.z = z; }); tail.forEach(l => { l.position.z = rear ? -9 : 46 + Math.sin(t * .2) * 9; });
      const near = clamp(1 - z / 60, 0, 1) * (z > 0 ? 1 : 0);
      cam.position.y = 1.2 + Math.sin(t * 7.3) * .0022 + Math.sin(t * 2.1) * .003; cam.setTarget(ST.v3(cam.position.x * .6 + Math.sin(t * .22) * .05, 1.16 + Math.sin(t * .17) * .02, 2)); // it watches the road, and drifts
      st.wipe += dt; if (st.wipe > 15) st.wipe = 0;
      gm.setFloat('t', t); gm.setFloat('wipe', rear ? -1 : st.wipe); gm.setFloat('asp', ST.engine.getAspectRatio(cam)); gm.setFloat('amt', rear ? .62 : .8);
      const e = rear ? clamp(Math.sin(t * .4 - .9) * 1.4, 0, 1) : clamp(Math.sin((st.wipe - 4) / 11 * Math.PI) * 1.4, 0, 1);
      her.echo = 1; her.neck.rotation.set(0, Math.sin(t * .3) * .25, Math.sin(t * .23) * .1); // the shape turns its head
      gm.setFloat('echo', e * (rear ? .8 : .9) * (1 - near * .8)); st.echo = e; // headlights, and there is nothing there but glass
      if (o.pixAt != null) { const k = clamp((t - o.pixAt) / (o.pixDur || 6), 0, 1); ST.pixel(1 + Math.round(k * 9)); cr.n = k < .35 ? 64 : lerp(8, 3, k); pipe.bloomWeight = .6 * (1 - k); }
    } };
  };

  return { run, backdrop, endBackdrop };
})();
