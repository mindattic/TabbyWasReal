/* room.js — the two places you can walk around in: Room 12, and the walkway outside it.
   The mouse does everything. Move it: you look around. Hold the left button: you walk where you are looking, and your
   eyes come level again. Let go and stand still, and they settle on the nearest thing worth looking at. The right
   button or Space looks at that thing properly: the camera goes where a film would put it, or you pick the thing up
   and turn it over. Touch is the same thing with one stick at the bottom centre: push to walk, lean to turn, tap a thing to go
   and look at it. Arrows/WASD and a gamepad work too. Nothing has to be hunted for. */
'use strict';
TW.Room = (() => {
  const { AU, clamp, lerp } = TW, ST = TW.Stage, $ = s => document.querySelector(s);
  const H_EYE = 1.55, BODY = .2;
  let cur = null; // the set that is up now

  /* ---------- hands ---------- */
  const inp = { x: 0, down: false, dx: 0, dy: 0, moved: 0, inspect: false, click: false, touch: null, tap: null };
  const stick = TW.el('div', 'stick', '<i></i>'), knob = stick.firstChild; document.body.appendChild(stick); // one stick, bottom centre: push to walk, lean to turn
  const lean = e => { const b = stick.getBoundingClientRect(), R = b.width / 2, x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R, d = Math.max(1, Math.hypot(x, y)); inp.stick.x = x / d; inp.stick.y = y / d; knob.style.transform = `translate(${x / d * R * .62}px, ${y / d * R * .62}px)`; };
  const drop = () => { inp.stick = null; knob.style.transform = ''; stick.classList.remove('held'); };
  const showStick = on => { if (stick.on !== on) { stick.on = on; stick.classList.toggle('on', on); if (!on) drop(); } };
  const busyUI = e => e.target.closest && e.target.closest('.ovl, #choices, button, input');
  const press = e => { if (e.button === 2) inp.inspect = true; else if (e.button === 0) { inp.down = true; inp.moved = 0; inp.at = performance.now(); grab(); } };
  const lift = () => { if (inp.down) { inp.down = false; inp.click = performance.now() - inp.at < 300; } };
  addEventListener('pointerdown', e => {
    if (!cur || busyUI(e)) return;
    if (e.pointerType !== 'mouse') { // a finger or a pen
      const b = stick.getBoundingClientRect();
      if (stick.on && !inp.stick && Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < b.width * .85) { inp.stick = { id: e.pointerId, x: 0, y: 0 }; stick.classList.add('held'); lean(e); return; }
      if (!inp.touch) inp.touch = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, at: performance.now(), far: 0 };
      return;
    }
    press(e);
  });
  addEventListener('pointermove', e => {
    if (!cur) return;
    if (e.pointerType !== 'mouse') {
      if (inp.stick && inp.stick.id === e.pointerId) { lean(e); return; }
      const t = inp.touch; if (!t || t.id !== e.pointerId) return; const k = 620 / Math.min(innerWidth, innerHeight); // the same swipe turns you the same amount on any screen
      inp.dx += (e.clientX - t.px) * k * 1.1; inp.dy += (e.clientY - t.py) * k * 1.1;
      t.px = e.clientX; t.py = e.clientY; t.far = Math.max(t.far, Math.hypot(t.px - t.x, t.py - t.y)); return;
    }
    // a second button pressed or let go while another is held comes as a move, not a down or an up
    if (e.button === 0 && !(e.buttons & 1)) lift(); else if ((e.button === 0 || e.button === 2 && e.buttons & 2) && !busyUI(e)) press(e);
    if (!cur.set.body.wants) return;
    inp.dx += clamp(e.movementX, -150, 150); inp.dy += clamp(e.movementY, -150, 150); inp.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    inp.x = document.pointerLockElement ? 0 : (e.clientX / innerWidth - .5) * 2;
  });
  const up = e => {
    if (e.pointerType !== 'mouse') {
      if (inp.stick && inp.stick.id === e.pointerId) { drop(); return; }
      const t = inp.touch; if (!t || t.id !== e.pointerId) return; inp.touch = null;
      if (e.type === 'pointerup' && t.far < 14 && performance.now() - t.at < 350) { inp.inspect = true; inp.tap = [t.px / innerWidth * 2 - 1, 1 - t.py / innerHeight * 2]; }
      return;
    }
    if (e.type === 'pointercancel') inp.down = false; else if (!(e.buttons & 1)) lift(); // the last button up may be the right one
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('contextmenu', e => { if (cur) e.preventDefault(); });
  document.addEventListener('pointerleave', () => { inp.x = 0; }); addEventListener('blur', () => { inp.x = 0; inp.down = false; });
  // once they have pressed the button, keep the cursor out of the way while they walk. (if the browser says no, the screen's edges turn you)
  let locked = false;
  function grab() { const c = document.getElementById('stagecv'); if (!cur || !cur.set.body.wants || !c || document.pointerLockElement) return; try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); locked = true; } catch (e) {} }
  const release = () => { if (document.pointerLockElement) document.exitPointerLock(); };
  const still = () => { inp.down = false; inp.pad = true; /* a button still held from the last page is not a new press */ inp.x = 0; inp.dx = inp.dy = 0; inp.inspect = inp.click = false; inp.tap = null; TW.pressed = {}; };
  function hands() { // -> forward, sideways, turn (-1..1), eye movement
    const k = TW.keys, dead = (v, d, r) => Math.sign(v) * clamp((Math.abs(v) - d) / r, 0, 1);
    let f = inp.down ? 1 : 0, t = Math.abs(inp.x) > .86 ? Math.sign(inp.x) * (Math.abs(inp.x) - .86) / .14 : 0, sd = 0;
    if (inp.stick) { const dz = (v, d) => Math.sign(v) * clamp((Math.abs(v) - d) / (.95 - d), 0, 1); f = -dz(inp.stick.y, .18); t = dz(inp.stick.x, .22); t *= Math.abs(t) * .4 + .6; }
    if (k.ArrowUp || k.w) f = 1; if (k.ArrowDown || k.s) f = -1; if (k.a) sd = -1; if (k.d) sd = 1; if (k.ArrowLeft) t = -1; if (k.ArrowRight) t = 1; inp.keys = f || t;
    const pad = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean); let hx = inp.dx * .0026, hy = inp.dy * .0024;
    if (pad) {
      const a = pad.axes, A = pad.buttons[0] && pad.buttons[0].pressed; f = f || -dead(a[1] || 0, .2, .7); t = t || dead(a[0] || 0, .25, .7) || dead(a[2] || 0, .25, .7); // one stick is enough. the other one turns you too.
      const pb = i => pad.buttons[i] && pad.buttons[i].pressed; if (pb(12)) f = 1; if (pb(13)) f = -1; if (pb(14)) t = -1; if (pb(15)) t = 1;
      if (A && !inp.pad) inp.inspect = true; inp.pad = A;
    }
    if (TW.consume(' ') || TW.consume('Enter')) inp.inspect = true;
    inp.dx = inp.dy = 0;
    const o = { f, t, sd, hx, hy, inspect: inp.inspect, click: inp.click, tap: inp.tap }; inp.inspect = inp.click = false; inp.tap = null; return o;
  }

  /* ---------- the one behind the eyes ----------
     area: rectangles you may stand in (their union). solids: furniture. shots: where the camera goes for each thing. */
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function body(scene, cam, P) {
    const B = ST.B, me = { x: P.start[0], z: P.start[1], yaw: P.start[2], hp: 0, idle: 0, hold: 0, step: 0, foot: 0 };
    const lab = TW.el('div', 'look hidden'); $('#novel').appendChild(lab);
    let mode = 'view', list = [], focus = null, done = null, tween = null, held = null, shownFor = null;
    cam.rotationQuaternion = new B.Quaternion(); const q = new B.Quaternion();
    const free = (x, z) => P.area.some(a => x > a[0] && x < a[1] && z > a[2] && z < a[3]) && !P.solids.some(s => x > s[0] - BODY && x < s[1] + BODY && z > s[2] - BODY && z < s[3] + BODY);
    const HOW = () => TW.prompt({ mouse: 'hold the left button to walk &middot; move to turn', keys: 'arrows to walk and turn', pad: 'left stick walks and turns', touch: 'push the stick to walk &middot; tap a thing to look at it' });
    const tell = () => say(held.o.label || 'turn it over', TW.prompt({ mouse: 'move to turn it &middot; space to put it back', keys: 'arrows turn it &middot; space puts it back', pad: 'stick turns it &middot; A puts it back', touch: 'drag to turn it &middot; tap to put it back' }));
    let moved = 0;
    const say = (s, k) => { const id = s && s + k; if (id === shownFor) return; shownFor = id; lab.classList.toggle('hidden', !s); if (s) lab.innerHTML = `<b>${s}</b><i>${k}</i>`; };
    const aim = (from, to) => { const d = to.subtract(from); return [Math.atan2(d.x, d.z), -Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
    const eyes = () => ST.v3(me.x, H_EYE + Math.sin(me.step * 2) * .014, me.z);
    function fly(pos, yaw, pitch, fov, ms) {
      if (tween) tween.end();
      return new Promise(res => { tween = { t: 0, ms: ms / 1000, p0: cam.position.clone(), q0: cam.rotationQuaternion.clone(), f0: cam.fov, p1: pos, q1: B.Quaternion.RotationYawPitchRoll(yaw, pitch, 0), f1: fov, end() { tween = null; res(); } }; });
    }
    const home = () => fly(eyes(), me.yaw, me.hp, .95, 800);
    async function inspect(s) {
      const sh = P.shots[s.k]; mode = 'shot'; say(null); release(); AU.sfx('click');
      if (sh) { const a = ST.v3(...sh.from), b = ST.v3(...sh.at), [y, p] = aim(a, b); await fly(a, y, p, sh.fov || .7, 1100); }
      s.done = true; if (sh && sh.on) sh.on();
      await s.fn();
      TW.VN.hideText(); if (sh && sh.off) sh.off();
      if (list.filter(e => e.done).length >= list.need) { const d = done; done = null; mode = 'view'; release(); d(); return; }
      await home(); me.idle = 0; me.hold = 1.2; still(); mode = 'walk'; if (locked) grab();
    }
    return {
      me, get mode() { return mode; }, get wants() { return !!held || mode === 'walk' && !tween; }, next: () => { const s = list.find(e => !e.done); return s && s.k; }, dispose() { lab.remove(); showStick(false); }, go: k => { const s = list.find(e => e.k === k); if (s && mode === 'walk') inspect(s); },
      walk(spots, need) { list = spots; list.need = need; TW.VN.hideText(); return new Promise(r => { done = r; home().then(() => { still(); me.idle = 0; me.hold = 2; mode = 'walk'; if (locked) grab(); }); }); },
      // put something in the player's hands. it turns with the mouse, and goes back when they are finished with it.
      pick(node, meshes, o = {}) {
        return new Promise(res => {
          const L = new B.HemisphericLight('hand', ST.v3(.3, 1, -.8), scene); L.intensity = o.light || 1.1; L.groundColor = ST.col('#5a5048'); L.includedOnlyMeshes = meshes;
          node.parent = cam; node.position.set(0, -.55, o.dist || .5); node.rotationQuaternion = null; node.rotation.set(0, o.yaw || 0, 0);
          meshes.forEach(m => { m.renderingGroupId = 1; }); still(); AU.sfx('click');
          held = { node, L, t: 0, vy: 0, y: o.y || 0, res() { L.dispose(); if (o.keep) { node.parent = null; } else node.dispose(false, true); held = null; say(null); res(); } };
          held.o = o; tell();
        });
      },
      update(dt, t) {
        showStick(TW.device === 'touch' && mode === 'walk' && !held && !tween);
        if (held) tell();
        const h = mode === 'walk' || held ? hands() : null;
        if (held) {
          held.t += dt; const n = held.node; n.position.y = ST.toward(n.position.y, held.y, 5, dt);
          n.rotation.y -= h.hx * 1.8; n.rotation.x = clamp(n.rotation.x - h.hy * 1.5, -1, 1); n.rotation.y -= h.t * dt * 2; if (TW.device === 'keys' || TW.device === 'pad') n.rotation.x = clamp(n.rotation.x + h.f * dt * 1.6, -1, 1);
          if (held.t > .5 && h.inspect) { AU.sfx('click'); held.res(); TW.pressed = {}; }
        }
        if (tween) {
          tween.t += dt; const k = ST.ease(clamp(tween.t / tween.ms, 0, 1));
          B.Vector3.LerpToRef(tween.p0, tween.p1, k, cam.position); B.Quaternion.SlerpToRef(tween.q0, tween.q1, k, cam.rotationQuaternion); cam.fov = lerp(tween.f0, tween.f1, k);
          if (k >= 1) tween.end(); return;
        }
        if (mode === 'view') { // the room, standing behind the text
          if (!P.view) return; const a = ST.v3(...P.view.from), [y, p] = aim(a, ST.v3(...P.view.at));
          if (!me.seen) { me.seen = 1; cam.position.copyFrom(a); cam.fov = P.view.fov || .95; }
          cam.position.x = ST.toward(cam.position.x, a.x, 1.6, dt); cam.position.y = ST.toward(cam.position.y, a.y + Math.sin(t * .7) * .008, 1.6, dt); cam.position.z = ST.toward(cam.position.z, a.z, 1.6, dt); cam.fov = ST.toward(cam.fov, P.view.fov || .95, 1.6, dt);
          B.Quaternion.RotationYawPitchRollToRef(y + Math.sin(t * .13) * .05, p + Math.sin(t * .19) * .015, 0, q); B.Quaternion.SlerpToRef(cam.rotationQuaternion, q, me.seen++ < 2 ? 1 : 1 - Math.exp(-dt * 1.6), cam.rotationQuaternion); return;
        }
        if (mode !== 'walk') return;
        // walk
        const moving = Math.abs(h.f) + Math.abs(h.sd) > .02;
        me.vf = ST.toward(me.vf || 0, h.f * (h.f < 0 ? .9 : 1.7), 7, dt); me.vs = ST.toward(me.vs || 0, h.sd * 1.2, 7, dt); me.vt = ST.toward(me.vt || 0, h.t * 1.7, 8, dt);
        me.yaw += h.hx + me.vt * dt; const S = Math.sin(me.yaw), C = Math.cos(me.yaw), dx = (S * me.vf + C * me.vs) * dt, dz = (C * me.vf - S * me.vs) * dt;
        for (const a of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.5, -1.5]) { // bumping into something turns the step aside, it doesn't stop it
          const c = Math.cos(a), q = Math.sin(a), ax = (dx * c + dz * q) * c, az = (dz * c - dx * q) * c, m = a && 1 / Math.max(.45, c) * .6 || 1;
          if (free(me.x + ax * m, me.z + az * m)) { me.x += ax * m; me.z += az * m; break; }
        }
        me.step += Math.hypot(me.vf, me.vs) * dt * 2.6; if (Math.floor(me.step / Math.PI) !== me.foot) { me.foot = Math.floor(me.step / Math.PI); AU.sfx('step', .25); }
        // eyes. you only ever turn; up and down looks after itself (below).
        const looking = Math.abs(h.hx) + Math.abs(h.t) > 0;
        if (looking) me.hold = .9;
        me.hold -= dt; me.idle = moving ? 0 : me.idle + dt; me.lost = moving || looking || focus ? 0 : (me.lost || 0) + dt;
        const e = eyes(); let best = null, bs = 9;
        for (const s of list) {
          const sh = P.shots[s.k]; if (!sh) continue; const w = ST.v3(...(sh.spot || sh.at)), [y, p] = aim(e, w), d = B.Vector3.Distance(w, e), off = Math.abs(wrap(y - me.yaw));
          const sc = d + off * 1.3 + (s.done ? 2.2 : 0) - (focus && focus.s === s ? .35 : 0); if (d < (sh.reach || 2.5) && off < 1.25 && sc < bs) { bs = sc; best = { s, y, p }; }
        }
        focus = best;
        // the old way: if a level line the way you face runs over or under something, the eyes tilt to it. nothing there, they come level.
        const settle = best && !looking && me.idle > .35 && me.hold <= 0; let tilt = 0, bk = 0;
        for (const k in P.shots) {
          const sh = P.shots[k], w = ST.v3(...(sh.spot || sh.at)), [y, p] = aim(e, w), hd = Math.hypot(w.x - e.x, w.z - e.z), win = clamp(.32 + .4 / hd, .4, .9), n = clamp((win - Math.abs(wrap(y - me.yaw))) / (win * .6), 0, 1) * clamp((5.5 - hd) / 1.5, 0, 1);
          if (n / (.6 + hd) > bk) { bk = n / (.6 + hd); tilt = p * n; }
        }
        me.hp = ST.toward(me.hp, clamp(settle ? best.p : tilt, -.9, .9), settle ? 2.4 : 3.2, dt);
        if (moving && !looking && best && !best.s.done && Math.abs(wrap(best.y - me.yaw)) < .55) me.yaw += wrap(best.y - me.yaw) * (1 - Math.exp(-dt * 1.3)); // roughly in line is near enough: the walk bends toward it
        if (settle) me.yaw += wrap(best.y - me.yaw) * (1 - Math.exp(-dt * 2.4));
        else if (!best && me.lost > 3) { // standing there with nothing in reach: the eyes drift, slowly, toward the nearest thing still to see
          let n = null, nd = 1e9; for (const s of list) { const sh = P.shots[s.k]; if (!sh || s.done) continue; const w = ST.v3(...(sh.spot || sh.at)), d = B.Vector3.Distance(w, e); if (d < nd) { nd = d; n = w; } }
          if (n) me.yaw += clamp(wrap(aim(e, n)[0] - me.yaw) * 1.1, -.6, .6) * clamp((me.lost - 3) / 1.5, 0, 1) * dt;
        }
        cam.position.copyFrom(e); B.Quaternion.RotationYawPitchRollToRef(me.yaw, me.hp, me.vt * -.006, cam.rotationQuaternion); cam.fov = ST.toward(cam.fov, .95, 3, dt);
        if (moving) moved += dt; const how = moved < .7 && me.idle + moved < 40 || me.lost > 3;
        say(best ? best.s.label : how ? ' ' : null, best ? TW.prompt({ mouse: 'right click or space', keys: 'space', pad: 'A', touch: 'tap it' }) + (how ? '<br>' + HOW() : '') : HOW());
        if (h.inspect) { // a tap means the thing under the finger, wherever it is in the room. otherwise, the thing you are looking at.
          let hit = null, near = .4; const m = h.tap && scene.getTransformMatrix(), asp = innerWidth / innerHeight;
          if (h.tap) for (const s of list) { const sh = P.shots[s.k]; if (!sh) continue; const w = ST.v3(...(sh.spot || sh.at)); if (B.Vector3.Distance(w, e) > (sh.reach || 2.5) * 1.9 || Math.abs(wrap(aim(e, w)[0] - me.yaw)) > 1.3) continue; const n = B.Vector3.TransformCoordinates(w, m), d = Math.hypot((n.x - h.tap[0]) * Math.max(1, asp) / Math.max(1, 1 / asp), n.y - h.tap[1]) + (s.done ? .1 : 0); if (d < near) { near = d; hit = s; } }
          if (hit || best) inspect(hit || best.s);
        }
      },
    };
  }

  /* ---------- things ---------- */
  function kit(scene) {
    const B = ST.B, M = (c, o = {}) => { const m = new B.PBRMaterial('p', scene); m.albedoColor = ST.col(c).toLinearSpace(); m.metallic = o.metal || 0; m.roughness = o.rough == null ? .6 : o.rough; m.usePhysicalLightFalloff = false; m.maxSimultaneousLights = 6; if (o.tex) { m.albedoTexture = o.tex; } if (o.glow) { m.emissiveColor = ST.col(o.glow).toLinearSpace(); if (o.tex) m.emissiveTexture = o.tex; } if (o.a) m.alpha = o.a; return m; };
    const K = { M, box: (w, h, d, x, y, z, m) => ST.box(scene, w, h, d, x, y, z, m), plane: (w, h, x, y, z, m, ry, rx) => ST.plane(scene, w, h, x, y, z, m, ry, rx), waits: [],
      lathe(pts, x, y, z, m, seg = 28) { const l = B.MeshBuilder.CreateLathe('l', { shape: pts.map(p => ST.v3(p[0], p[1], 0)), tessellation: seg }, scene); l.position.set(x, y, z); m.backFaceCulling = false; m.twoSidedLighting = true; l.material = m; return l; },
      cyl(r, h, x, y, z, m, r2) { const c = B.MeshBuilder.CreateCylinder('c', { diameterBottom: r * 2, diameterTop: (r2 == null ? r : r2) * 2, height: h, tessellation: 24 }, scene); c.position.set(x, y, z); c.material = m; return c; },
      tube(path, r, m) { const c = B.MeshBuilder.CreateTube('t', { path: path.map(p => ST.v3(...p)), radius: r, tessellation: 10, cap: 3 }, scene); c.material = m; return c; },
      ball(x, y, z, a, b, c, m) { const s = B.MeshBuilder.CreateSphere('s', { segments: 20, diameter: 1 }, scene); s.scaling.set(a, b, c); s.position.set(x, y, z); s.material = m; return s; },
      // a surface from f(u, v) -> [x, y, z], u and v in 0..1
      skin(nu, nv, f, m, ru = 1, rv = 1) {
        const pos = [], ind = [], uv = [], nor = [], vd = new B.VertexData(), k = new B.Mesh('skin', scene); m.backFaceCulling = false; m.twoSidedLighting = true;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...f(i / nu, j / nv)); uv.push(i / nu * ru, j / nv * rv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; ind.push(a, a + 1, b, a + 1, b + 1, b); } }
        B.VertexData.ComputeNormals(pos, ind, nor); for (let i = 1; i < nor.length; i += 3) if (m.up && nor[i] < 0) { nor[i - 1] *= -1; nor[i] *= -1; nor[i + 1] *= -1; }
        Object.assign(vd, { positions: pos, indices: ind, normals: nor, uvs: uv }); vd.applyToMesh(k); k.material = m; return k;
      },
      model(name, size, axis, x, y, z, ry = 0, pick) { const p = ST.model(scene, name, size, axis, pick).then(n => { n.position.set(x, y, z); n.rotation.y = ry; n.meshes.forEach(m => { m.material.usePhysicalLightFalloff = false; m.material.maxSimultaneousLights = 6; }); return n; }).catch(e => { console.warn(name, e); return null; }); K.waits.push(p); return p; },
      curtain(x0, x1, y0, y1, z, m, seed = 1) { return K.skin(70, 12, (u, v) => [lerp(x0, x1, u), lerp(y1, y0, v), z + Math.sin(u * 46 + seed) * (.022 + v * .014) + Math.sin(u * 17 + seed * 3) * .016 * v], m, 2, 2); },
    };
    return K;
  }
  // a made bed: head at x0, running toward +x, centred on z
  function bed(K, scene, x0, z, w, len, top, spread, o = {}) {
    const wood = o.wood, sheet = K.M('#c9c0ac', { rough: .9 }), side = K.M('#8f8878', { rough: .95 });
    if (o.head !== false) { K.box(.05, .62, w + .06, x0 + .03, .72, z, wood); K.box(.07, .05, w + .1, x0 + .035, 1.04, z, wood); }
    if (o.base !== false) K.box(len - .06, top - .3, w - .06, x0 + len / 2 + .04, (top - .3) / 2 + .06, z, K.M('#2a2018', { rough: .9 }));
    K.box(len - .02, .24, w - .02, x0 + len / 2 + .03, top - .13, z, side);
    const drop = o.drop == null ? top - .1 : o.drop, hw = w / 2, seed = x0 * 7 + z * 13;
    const cloth = spread; cloth.up = true;
    K.skin(60, 64, (u, v) => { // u along the bed (head to foot), v across it
      const a = .42 + u * (len - .42 + drop), b = (v - .5) * 2 * (hw + drop), oa = Math.max(0, a - len), ob = Math.max(0, Math.abs(b) - hw), over = Math.max(oa, ob);
      const wr = (Math.sin(a * 9 + b * 4 + seed) + Math.sin(a * 4 - b * 11 + seed) * .7 + Math.sin(a * 23 + b * 17) * .3) * .004, f = Math.sin((oa > ob ? b : a) * 21 + seed) * .018 * Math.min(1, over * 3);
      const dent = o.dent ? -.05 * Math.exp(-((a - 1.05) ** 2) / .16 - (b ** 2) / .03) : 0;
      return [x0 + Math.min(a, len) + (oa ? .035 + f : 0), top + (o.dent ? .055 : .02) + wr + dent - over, z + clamp(b, -hw, hw) + (ob ? Math.sign(b) * (.03 + f) : 0)];
    }, cloth, len, w);
    K.skin(6, 30, (u, v) => [x0 + .38 + u * .16, top + .034 + Math.sin(u * 3.1) * .012, z + (v - .5) * (w + .05)], sheet); // the sheet, turned down
    const n = w > 1.2 ? 2 : 1; for (let i = 0; i < n; i++) {
      const pz = z + (n === 2 ? (i - .5) * w * .5 : 0), pw = Math.min(.68, w * .46 + (n === 1 ? .26 : 0));
      K.skin(24, 32, (u, v) => { const a = u * Math.PI * 2, c = (v - .5) * 2, r = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(c), 3.2)), .42); return [x0 + .25 + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .75) * .2 * (.8 + .2 * r), top + .11 + Math.sin(a) * .085 * r + Math.sin(c * 5 + i) * .006, pz + c * pw / 2]; }, sheet);
    }
  }
  function rabbit(K) { // hers. pink, one ear chewed flat.
    const p = K.M('#c9788c', { rough: 1 }), q = K.M('#e0b0b8', { rough: 1 }), k = K.M('#0a0808', { rough: .2 }), m = [];
    m.push(K.ball(0, .1, 0, .15, .19, .13, p), K.ball(0, .24, -.01, .125, .12, .115, p), K.ball(0, .1, -.05, .1, .13, .06, q), K.ball(0, .225, -.065, .05, .036, .03, q), K.ball(.035, .26, -.055, .014, .016, .01, k), K.ball(-.035, .26, -.055, .014, .016, .01, k), K.ball(0, .238, -.082, .014, .01, .01, k));
    for (const s of [-1, 1]) { m.push(K.ball(s * .085, .12, -.04, .05, .11, .05, p), K.ball(s * .055, .025, -.08, .06, .05, .12, p)); const e = K.ball(s * .045, s < 0 ? .37 : .33, .01, .045, s < 0 ? .17 : .13, s < 0 ? .025 : .008, p); e.rotation.z = s < 0 ? .12 : -.75; if (s > 0) e.position.x = .09; m.push(e); }
    const n = new ST.B.TransformNode('rabbit', K.scene); m.forEach(x => { x.parent = n; }); n.meshes = m; return n;
  }
  // an actual carton of milk: gable top, four printed sides, one of them hers. one verse, printed out in full.
  function carton(scene, c, n) {
    const { B } = ST, blank = clamp((n - 3) / 4, 0, 1), S = 256, V = 460;
    const t = ST.paint(scene, S * 4, 768, (g, w, h) => {
      g.fillStyle = '#efeade'; g.fillRect(0, 0, w, h); const blue = '#1d4c9c';
      g.fillStyle = blue; g.fillRect(0, 0, w, 220); g.fillRect(0, h - 46, w, 46); g.fillStyle = '#d8433a'; g.fillRect(0, 226, w, 9);
      const C = (s, x, y, f, col, mx) => { g.font = f; g.fillStyle = col; g.textAlign = 'center'; g.fillText(s, x, y, mx || 230); };
      const wrapT = (s, x, y, f, col, lh, mw) => { g.font = f; g.fillStyle = col; g.textAlign = 'center'; let l = ''; for (const wd of s.split(' ')) { if (g.measureText(l + wd).width > mw) { g.fillText(l.trim(), x, y); l = ''; y += lh; } l += wd + ' '; } g.fillText(l.trim(), x, y); return y; };
      for (const i of [0, 2]) { const x = S * i + S / 2; // the front, twice
        C('FARM FRESH', x, 160, 'bold 34px Arial', '#efeade'); C('MILK', x, 340, '900 92px "Arial Black", Arial', blue); C('VITAMIN D ADDED', x, 380, 'bold 19px Arial', '#333');
        g.fillStyle = '#7aa84a'; g.beginPath(); g.ellipse(x, 640, 150, 90, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 548, 52, 28, 0, 0, 7); g.ellipse(x + 52, 534, 18, 15, 0, 0, 7); g.fill(); g.fillRect(x - 40, 560, 10, 34); g.fillRect(x + 28, 560, 10, 34); g.fillStyle = '#222'; g.beginPath(); g.ellipse(x - 14, 542, 18, 12, .4, 0, 7); g.ellipse(x + 26, 554, 12, 9, 0, 0, 7); g.fill();
        C('ONE QUART (946 mL)', x, 690, 'bold 19px Arial', '#333'); }
      const x = S + S / 2; // have you seen me
      C('MISSING', x, 282, '900 44px "Arial Black", Arial', '#b81c14'); g.fillStyle = '#cfcabb'; g.fillRect(x - 74, 298, 148, 172);
      g.save(); g.beginPath(); g.rect(x - 74, 298, 148, 172); g.clip(); g.globalAlpha = 1 - blank * .93; g.filter = 'blur(2px)'; g.fillStyle = '#6d6a63'; g.beginPath(); g.ellipse(x, 372, 38, 46, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 42, 362); g.quadraticCurveTo(x - 50, 420, x - 40, 428); g.lineTo(x + 40, 428); g.quadraticCurveTo(x + 50, 420, x + 42, 362); g.fill(); g.beginPath(); g.ellipse(x, 486, 66, 50, 0, 0, 7); g.fill(); g.restore();
      ['TABITHA S. HANSON', 'AGE 7   4\'0"', 'LAST SEEN JUNE 3 1987', c.town || 'NIAGARA FALLS, N.Y.'].forEach((s, i) => C(s, x, 502 + i * 27, 'bold 20px Arial', '#222', 236)); C('HAVE YOU SEEN ME?', x, 640, 'bold 23px Arial', '#b81c14'); C(c.exp, x, 690, 'bold 18px "Courier New"', '#333');
      const y = wrapT(c.verse, S * 3 + S / 2, 330, 'italic 25px Georgia', '#2a2a2a', 34, 208); C(c.ref, S * 3 + S / 2, y + 46, 'bold 21px Georgia', '#2a2a2a'); if (c.note) C(c.note, S * 3 + S / 2, 690, '27px "Segoe Print", "Comic Sans MS"', '#22306a');
    });
    // uv.v runs from the bottom: body to `yb`, then the gable folds in to a ridge
    const w = .072, yb = .19, yr = .245, yt = .268, m = new B.PBRMaterial('carton', scene); m.albedoTexture = t; m.metallic = 0; m.roughness = .45; m.backFaceCulling = false; m.usePhysicalLightFalloff = false;
    const pos = [], uv = [], ind = []; const quad = (a, b, c, d, u0, u1, v0, v1) => { const k = pos.length / 3; pos.push(...a, ...b, ...c, ...d); uv.push(u0, v0, u1, v0, u1, v1, u0, v1); ind.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const h = w / 2, C4 = [[-h, -h], [h, -h], [h, h], [-h, h]], vb = 1 - 220 / 768;
    for (let i = 0; i < 4; i++) {
      const a = C4[i], b = C4[(i + 1) % 4], u0 = i / 4, u1 = (i + 1) / 4, slope = i % 2 === 0;
      quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]], u0, u1, 0, vb);
      if (slope) { const z = a[1] * .04; quad([a[0], yb, a[1]], [b[0], yb, b[1]], [b[0], yr, z], [a[0], yr, z], u0, u1, vb, .93); quad([a[0], yr, z], [b[0], yr, z], [b[0], yt, z], [a[0], yt, z], u0, u1, .93, 1); }
      else quad([a[0], yb, a[1]], [b[0], yb, b[1]], [b[0] * .45, yr - .012, 0], [b[0] * .45, yr - .012, 0], u0, u1, vb, .9);
    }
    quad([-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h], 0, .05, 0, .02);
    const k = new B.Mesh('carton', scene), vd = new B.VertexData(), nor = []; B.VertexData.ComputeNormals(pos, ind, nor); Object.assign(vd, { positions: pos, indices: ind, normals: nor, uvs: uv }); vd.applyToMesh(k); m.twoSidedLighting = true; k.material = m; return k;
  }

  /* ---------- Room 12 ---------- */
  const BEDW = { king: 1.93, queen: 1.53, double: 1.37, single: .99, cot: .78, floor: .95, twin: .99 };
  function motel(o, R) {
    return scene => {
      const { B } = ST, K = kit(scene), lvl = o.lvl || 0, kid = lvl === 6, s = kid ? 1 : Math.min(lvl, 5), live = Object.assign({}, o);
      K.scene = scene; scene.clearColor = new B.Color4(0, 0, 0, 1); scene.ambientColor = B.Color3.Black();
      const W = kid ? 5 : 5.7 - s * .52, D = kid ? 5.8 : 6.5 - s * .6, H = 2.5 - s * .05, L = -W / 2, r = W / 2, bw = BEDW[R.bed], blen = R.bed === 'cot' ? 1.95 : 2.03;
      const cam = new B.FreeCamera('eye', ST.v3(0, 1.5, 1), scene); cam.minZ = .04; cam.maxZ = 40; cam.inputs.clear();
      // surfaces
      const age = s / 5, panel = ST.surface(scene, 'walnut_veneer', 1, 1, { rough: .42 }), gold = ST.surface(scene, 'dirty_carpet', W * .9, D * .9, { rough: .95, bump: 1.4 }), pop = ST.surface(scene, 'ceiling_interior', W * .7, D * .7, { c: '#e8dcc0', bright: 2.3 });
      const pile = kid ? '#c08a1c' : ['#c08a1c', '#b0801e', '#987022', '#7c5e26', '#604a24', '#483a20'][s]; // harvest gold, going brown
      gold.albedoTexture = ST.paint(scene, 512, 512, (g, w, h) => { g.fillStyle = pile; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.strokeStyle = Math.random() < .5 ? 'rgba(60,36,4,.28)' : 'rgba(255,214,110,.2)'; g.lineWidth = 1 + Math.random() * 1.5; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); } if (s >= 2 && !kid) for (let i = 0; i < s * 3; i++) { g.fillStyle = 'rgba(30,18,6,.09)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 50, 16 + Math.random() * 40, 0, 0, 7); g.fill(); } }, W * .6, D * .6);
      const walls = (w, x, z, ry) => { const m = panel.clone('w'); m.albedoTexture = panel.albedoTexture.clone(); m.albedoTexture.uScale = w / 1.2; m.albedoTexture.vScale = 1.4; m.bumpTexture = null; m.albedoColor = ST.col(['#c89868', '#bc9064', '#a88058', '#94704e', '#7c6046', '#64503c'][s]).toLinearSpace().scale(1.5);
        const p = K.plane(w, H, x, H / 2, z, m, ry); // grooves
        const gm = K.M('#1c1008', { rough: .9 }); const n = Math.round(w / .2); for (let i = 1; i < n; i++) { const a = (i / n - .5) * w, g = K.box(.007, H, .004, x + Math.cos(ry) * a, H / 2, z - Math.sin(ry) * a, gm); g.rotation.y = ry; } return p; };
      const real = [K.plane(W, D, 0, 0, D / 2, gold, 0, Math.PI / 2), K.plane(W, D, 0, H, D / 2, pop, 0, Math.PI / 2)];
      const has = R.bath !== 'none', bx = r - .95, bW = has ? (R.bath === 'toilet' ? 1.5 : 2.5) : 0, bD = R.bath === 'toilet' ? 1.5 : 2.3, dw = .82; // doorway centre, bathroom size
      real.push(walls(D, L, D / 2, Math.PI / 2), walls(D, r, D / 2, -Math.PI / 2), walls(W, 0, 0, 0));
      if (has) { const a = bx - dw / 2 - L, b = r - bx - dw / 2; real.push(walls(a, L + a / 2, D, 0), walls(b, r - b / 2, D, 0)); K.box(dw, H - 2.05, .02, bx, (H + 2.05) / 2, D, panel); } else { real.push(walls(W, 0, D, 0)); K.box(.86, 2.05, .012, bx, 1.02, D - .008, K.M('#2a1a0e', { rough: .7 })); }
      const wood = ST.surface(scene, 'walnut_veneer', 1, 1, { rough: .35, c: '#b08058', bright: 1 }), trim = K.M('#2a1a10', { rough: .5 }), brass = K.M('#b89048', { metal: .8, rough: .35 }), plastic = K.M('#d6cdb8', { rough: .5 }), grey = K.M('#6c6e6c', { rough: .5 });
      for (const [w, x, z, ry] of [[D, L + .01, D / 2, 1], [D, r - .01, D / 2, 1], [W, 0, .01, 0]]) { const b = K.box(w, .09, .02, x, .045, z, trim); if (ry) b.rotation.y = Math.PI / 2; }
      const solids = [], area = [[L + BODY, r - BODY, BODY, D - BODY]], shots = {};

      // the front wall: the window, with the parking lot in it, and the door
      const winW = Math.min(1.9, W * .4) + (kid ? .2 : 0), winH = 1.15 + s * .05, wx = L + .55 + winW / 2, wy = 1.42;
      const day = kid && !live.dark, view_ = ST.paint(scene, 512, 320, (g, w, h) => { // the parking lot, through wet glass
        const q = g.createLinearGradient(0, 0, 0, h); (day ? ['#c9cfd2', '#b4bab8', '#6f726c', '#5a5c58'] : ['#0a0e1a', '#131826', '#0c0e14', '#08090d']).forEach((c, i) => q.addColorStop([0, .5, .56, 1][i], c)); g.fillStyle = q; g.fillRect(0, 0, w, h);
        g.filter = 'blur(3px)'; g.fillStyle = day ? '#7f8478' : '#070a10'; g.fillRect(0, 128, w, 50); g.fillRect(60, 96, 150, 60); g.fillRect(330, 104, 120, 60); // across the road
        const spot = (x, y, rr, c) => { const s = g.createRadialGradient(x, y, 0, x, y, rr); s.addColorStop(0, c); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
        if (!day) { [[92, 124, '#ffb868'], [150, 126, '#ffcf90'], [370, 130, '#ffb060'], [420, 90, '#ffe2b0'], [250, 60, '#ffd9a0']].forEach(([x, y, c]) => spot(x, y, 24, c)); spot(476, 60, 90, 'rgba(255,60,110,.55)'); spot(476, 250, 80, 'rgba(255,60,110,.22)'); spot(250, 240, 60, 'rgba(255,200,130,.2)'); }
        for (const [x, c] of day ? [[40, '#7a5a3a'], [190, '#44536b'], [340, '#8a8c88']] : [[40, '#1c222c'], [190, '#241a1a'], [340, '#20242a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, 262); g.lineTo(x + 4, 226); g.lineTo(x + 28, 220); g.lineTo(x + 44, 196); g.lineTo(x + 92, 196); g.lineTo(x + 112, 222); g.lineTo(x + 128, 228); g.lineTo(x + 130, 262); g.fill(); g.fillStyle = day ? '#23282c' : '#0a0d12'; g.beginPath(); g.moveTo(x + 34, 220); g.lineTo(x + 48, 201); g.lineTo(x + 88, 201); g.lineTo(x + 104, 221); g.fill(); }
        g.filter = 'none'; });
      const pane = K.M('#000000', { glow: '#ffffff', tex: view_ }); pane.emissiveIntensity = day ? 1.5 : 1; K.plane(winW, winH, wx, wy, .012, pane);
      const wetT = ST.paint(scene, 256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const R_ = TW.seeded(8); for (let i = 0; i < 260; i++) { const x = R_() * w, y = R_() * h, l = 1 + R_() * R_() * 3; g.fillStyle = 'rgba(200,215,235,.38)'; g.beginPath(); g.ellipse(x, y, l * .7, l, 0, 0, 7); g.fill(); if (R_() < .13) { g.fillStyle = 'rgba(190,205,230,.14)'; g.fillRect(x - .7, y - 60 * R_(), 1.4, 60 * R_()); } } }), wetM = ST.mat(scene, { flat: true, glow: '#c8a890', tex: wetT }); wetT.hasAlpha = true; wetM.opacityTexture = wetT; if (!day) K.plane(winW, winH, wx, wy, .02, wetM);
      for (const q of [-1, 1]) K.box(.05, winH + .1, .05, wx + q * winW / 2, wy, .03, trim); K.box(winW + .1, .05, .05, wx, wy + winH / 2, .03, trim); K.box(winW + .1, .05, .09, wx, wy - winH / 2, .05, trim); K.box(.03, winH, .03, wx, wy, .03, trim);
      const orange = ST.surface(scene, 'velour_velvet', 1.5, 1, { c: '#d8742a', bright: 1.2 }); orange.albedoTexture = null; orange.albedoColor = ST.col(['#c86a22', '#bc6424', '#a45824', '#8a4c24', '#6c3e22', '#50301e'][s]).toLinearSpace(); orange.subSurface.isTranslucencyEnabled = false;
      K.curtain(wx - winW / 2 - .3, wx - winW / 2 + .12, .35, wy + winH / 2 + .14, .12, orange, 1); K.curtain(wx + winW / 2 - .12, wx + winW / 2 + .3, .35, wy + winH / 2 + .14, .12, orange, 5); K.tube([[wx - winW / 2 - .36, wy + winH / 2 + .15, .12], [wx + winW / 2 + .36, wy + winH / 2 + .15, .12]], .014, brass);
      const ac = [wx, .34, .13]; K.box(1.05, .4, .24, ...ac, plastic); for (let i = 0; i < 9; i++) K.box(.7, .012, .01, wx - .12, .2 + i * .034, .255, grey); K.box(.16, .1, .01, wx + .38, .44, .255, trim); solids.push([wx - .52, wx + .52, 0, .22]);
      const dx = r - .62, dm = ST.surface(scene, 'walnut_veneer', 1, 1.5, { c: '#a8704a', rough: .4, bright: 1.5 });
      K.box(.9, 2.05, .05, dx, 1.025, .02, dm); for (const q of [-1, 1]) K.box(.07, 2.12, .08, dx + q * .485, 1.06, .02, trim); K.box(1.04, .07, .08, dx, 2.09, .02, trim);
      K.plane(.2, .27, dx, 1.5, .05, K.M('#ffffff', { rough: .5, tex: ST.paint(scene, 200, 270, (g, w, h) => { g.fillStyle = '#ece6d2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a8272'; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#a01c18'; g.font = 'bold 17px Arial'; g.textAlign = 'center'; g.fillText('IN CASE OF FIRE', w / 2, 30); g.strokeStyle = '#333'; g.lineWidth = 2; g.strokeRect(24, 44, 152, 70); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(24 + i * 25, 60); g.lineTo(24 + i * 25, 114); g.stroke(); } g.fillStyle = '#a01c18'; g.beginPath(); g.arc(137, 88, 5, 0, 7); g.fill(); g.fillStyle = '#444'; for (let i = 0; i < 11; i++) g.fillRect(24, 130 + i * 11, 120 + (i * 37) % 34, 3); }) }), Math.PI);
      K.ball(dx - .36, .98, .1, .06, .06, .06, brass); K.cyl(.028, .03, dx - .36, 1.16, .06, brass).rotation.x = Math.PI / 2; K.box(.12, .03, .012, dx - .3, 1.38, .052, brass); K.box(.05, .05, .02, dx - .5, 1.38, .07, brass);
      for (let i = 0; i < 12; i++) { const u = i / 11, l = B.MeshBuilder.CreateTorus('link', { diameter: .021, thickness: .005, tessellation: 12 }, scene); l.position.set(lerp(dx - .27, dx - .49, u), 1.38 - Math.sin(u * Math.PI) * .05, .072); l.rotation.set(i % 2 ? Math.PI / 2 : 0, 0, .3); l.material = brass; } // on, from the inside

      // the bed or beds, heads against the left wall
      const quilt = ST.surface(scene, 'quatrefoil_jacquard_fabric', 2.2, 2.2, { rough: .9 }), tone = R.bed === 'cot' ? '#6a7058' : kid ? '#e0a828' : ['#c8602a', '#b8582a', '#a4502a', '#84482a', '#6a5038', '#8a8068'][s]; quilt.albedoTexture = null; quilt.albedoColor = ST.col(tone).toLinearSpace(); quilt.bumpTexture.level = 1.6;
      quilt.albedoTexture = ST.paint(scene, 256, 256, (g, w, h) => { g.fillStyle = tone; g.fillRect(0, 0, w, h); if (R.bed === 'cot' || R.bed === 'floor') { ST.speckle(g, w, h, 500, ['rgba(60,40,10,.25)']); return; } const c2 = kid ? ['#f0c860', '#a87818'] : ['#e8a040', '#6a2c14']; for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) { const x = i * 64 + (j % 2) * 32, y = j * 64; g.fillStyle = c2[1]; g.beginPath(); for (let k = 0; k < 8; k++) g.ellipse(x + Math.cos(k * .785) * 13, y + Math.sin(k * .785) * 13, 9, 4.5, k * .785, 0, 7); g.fill(); g.fillStyle = c2[0]; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }, 2, 2); quilt.albedoColor = B.Color3.White();
      const top = R.bed === 'floor' ? .26 : R.bed === 'cot' ? .46 : .6, z0 = lvl >= 3 && !kid ? .75 : 1.15, beds = [];
      for (let i = 0; i < R.beds; i++) {
        const z = z0 + bw / 2 + i * (bw + .62); beds.push(z);
        bed(K, scene, L, z, bw, blen, top, quilt, { wood, head: !['cot', 'floor'].includes(R.bed), base: !['cot', 'floor'].includes(R.bed), drop: R.bed === 'floor' ? .1 : R.bed === 'cot' ? .16 : null, dent: kid && i === 1 });
        if (R.bed === 'cot') K.model('old_bed_frame', 2.05, 'z', L + 1.02, 0, z, Math.PI / 2);
        solids.push(R.bed === 'floor' ? [L, L + blen - .1, z - bw / 2 + .1, z + bw / 2 - .1] : [L, L + blen + .06, z - bw / 2, z + bw / 2]);
      }
      const last = beds[beds.length - 1], sz = beds.length === 2 ? (beds[0] + beds[1]) / 2 : beds[0] + bw / 2 + .31, bedX = L + blen;
      // the nightstand: lamp, pills, phone, and the drawer
      const drawer = new B.TransformNode('drawer', scene), nh = .56; K.box(.4, .03, .5, L + .22, nh, sz, wood); for (const q of [-1, 1]) K.box(.38, nh, .02, L + .21, nh / 2, sz + q * .23, wood); K.box(.02, nh - .06, .46, L + .02, nh / 2, sz, wood); K.box(.38, .02, .46, L + .21, .12, sz, wood);
      [K.box(.02, .15, .44, L + .41, nh - .1, sz, wood), K.box(.34, .012, .42, L + .24, nh - .165, sz, trim), K.ball(L + .43, nh - .1, sz, .025, .025, .025, brass), K.box(.15, .035, .21, L + .27, nh - .135, sz, K.M('#4a1414', { rough: .4 })), K.box(.145, .025, .2, L + .275, nh - .135, sz, K.M('#d8c8a0', { rough: .9 }))].forEach(m => { m.parent = drawer; });
      solids.push([L, L + .44, sz - .26, sz + .26]);
      K.lathe([[0, 0], [.07, 0], [.075, .012], [.03, .03], [.045, .09], [.06, .15], [.04, .22], [.014, .25], [.014, .34]], L + .15, nh + .015, sz + .1, K.M('#8a4a24', { rough: .15 }));
      const shade = K.lathe([[.15, 0], [.095, .19]], L + .15, nh + .31, sz + .1, K.M('#d8b888', { rough: .9, glow: '#ffb860' })), lampP = ST.v3(L + .2, nh + .42, sz + .1);
      K.cyl(.02, .062, L + .3, nh + .046, sz - .05, K.M('#e07a1a', { rough: .15 })); K.cyl(.022, .016, L + .3, nh + .085, sz - .05, K.M('#f0f0ea', { rough: .4 })); K.plane(.036, .035, L + .322, nh + .045, sz - .05, K.M('#f4f0e4'), -Math.PI / 2);
      const ph = [K.box(.05, .022, .13, L + .32, nh + .027, sz - .16, K.M('#4a4c50', { rough: .4 })), K.box(.034, .004, .035, L + .32, nh + .04, sz - .135, K.M('#101408', { glow: '#7aa838' })), K.box(.036, .004, .055, L + .32, nh + .039, sz - .185, K.M('#c8c8c0'))]; K.cyl(.005, .035, L + .302, nh + .03, sz - .08, K.M('#202020')).rotation.x = Math.PI / 2;
      // over the beds: the falls
      const pz = beds.length === 2 ? sz : last, art = R.bed === 'floor' ? .85 : 1.15; ST.pack(['falls']).catch(() => {});
      K.model('fancy_picture_frame_01', art, 'x', L + .03, 1.4, pz, Math.PI / 2).then(n => { if (!n) return; if (kid) n.rotation.x = 0; n.meshes.filter(m => /canvas/.test(m.name)).forEach(m => { const c = new B.Texture(TW.PACK.falls, scene, false, false), k = new B.PBRMaterial('falls', scene); k.albedoTexture = c; k.metallic = 0; k.roughness = .4; k.usePhysicalLightFalloff = false; k.maxSimultaneousLights = 6; m.material = k; }); });

      // across from them: dresser, television, fridge
      const tw = Math.min(1.5, W * .27 + .1), tz = Math.min(D - 1.5, Math.max(1.7, D * .42)), dh = .66, dd = .46;
      K.model('vintage_wooden_drawer_01', tw, 'x', r - dd / 2 - .01, 0, tz, -Math.PI / 2).then(n => { if (n) n.scaling.set(tw / 1.715, dh / 1.091, dd / 1.007); });
      K.model('Television_01', .62, 'x', r - .27, dh, tz + .05, -Math.PI / 2);
      const noise = ST.paint(scene, 128, 96, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }), snow = ST.mat(scene, { flat: true, glow: '#ffffff', tex: noise }), tvx = r - .27 - .225; K.plane(.375, .3, tvx, dh + .27, tz + .05 + .064, snow, Math.PI / 2); K.box(.01, .036, .13, tvx - .02, dh + .426, tz - .19, trim);
      solids.push([r - dd, r, tz - tw / 2, tz + tw / 2]);
      if (live.apple || kid) { { // grey, two shades of it, with a door for the cartridge
          const cx = r - .33, cy = dh + .005, zc = tz - tw / 2 + .17, pale = K.M('#c4c2ba', { rough: .55 }), mid = K.M('#74747a', { rough: .55 }), ink = K.M('#17171a', { rough: .4 });
          K.box(.2, .03, .26, cx, cy + .015, zc, mid); K.box(.2, .032, .26, cx, cy + .047, zc, pale); K.box(.202, .004, .262, cx, cy + .031, zc, ink); K.box(.09, .004, .15, cx - .054, cy + .064, zc + .035, pale); K.box(.004, .024, .15, cx - .1005, cy + .047, zc + .035, mid); K.box(.006, .003, .06, cx - .1, cy + .06, zc + .035, ink);
          for (let i = 0; i < 7; i++) K.box(.08, .002, .004, cx + .045, cy + .0635, zc - .1 + i * .012, mid); for (const q of [-.095, -.065]) K.box(.006, .01, .022, cx - .101, cy + .017, zc + q, ink); for (const q of [.02, .075]) K.box(.004, .016, .034, cx - .1005, cy + .015, zc + q, ink);
          K.box(.085, .006, .012, cx - .054, cy + .063, zc + .118, mid); } K.box(.004, .005, .008, r - .432, dh + .042, tz - tw / 2 + .1, ST.mat(scene, { flat: true, glow: '#ff2414' })); for (const q of [0, 1]) { K.box(.1, .028, .06, r - .62 - q * .22, .02, tz - .25 + q * .38, K.M(q ? '#b8b4a8' : '#5c5e5c')); K.tube([[r - .43, dh + .02, tz - .3], [r - .5, dh - .02, tz - .3], [r - .5, .02, tz - .28], [r - .62 - q * .22, .02, tz - .25 + q * .38]], .005, trim); } }
      const fz = Math.min(D - .34, tz + tw / 2 + .34), fdoor = new B.TransformNode('fd', scene); // the mini fridge. it isn't plugged in.
      K.box(.5, .8, .02, r - .27, .42, fz + .24, plastic); K.box(.5, .8, .02, r - .27, .42, fz - .24, plastic); K.box(.5, .02, .48, r - .27, .82, fz, plastic); K.box(.5, .04, .48, r - .27, .03, fz, plastic); K.box(.02, .8, .46, r - .03, .42, fz, plastic); K.box(.4, .01, .44, r - .24, .5, fz, grey);
      fdoor.position.set(r - .53, 0, fz - .24); [K.box(.05, .8, .48, 0, .42, .24, plastic), K.box(.03, .22, .02, -.035, .6, .42, K.M('#a8a8a0', { metal: .8, rough: .3 }))].forEach(m => { m.parent = fdoor; }); solids.push([r - .55, r, fz - .25, fz + .25]);
      { const seal = K.M('#8c8a80', { rough: .7 }), chromeF = K.M('#b8b8b0', { metal: .8, rough: .25 }); for (const y of [.06, .78]) K.box(.012, .012, .46, r - .502, y, fz, seal); K.box(.5, .018, .5, r - .27, .838, fz, K.M('#6a4a2c', { rough: .4 })); for (const [a, b] of [[-.06, -.2], [-.06, .2], [-.46, -.2], [-.46, .2]]) K.cyl(.018, .02, r + a, .008, fz + b, trim); K.box(.004, .03, .1, -.027, .74, .1, chromeF).parent = fdoor; for (const y of [.3, .56]) K.box(.05, .05, .4, .05, y, .24, plastic).parent = fdoor; for (let i = 0; i < 9; i++) K.box(.38, .006, .006, r - .24, .507, fz - .2 + i * .05, chromeF); }
      const m0 = carton(scene, { verse: '', ref: '', exp: 'SELL BY JUN 03' }, 1); if (kid) m0.setEnabled(false); m0.position.set(r - .34, .512, fz - .06); m0.rotation.y = Math.PI / 2 + .2; // the one he made
      const cold = new B.PointLight('cold', ST.v3(r - .3, .78, fz), scene); cold.diffuse = ST.col('#dcecff'); cold.range = 1.6; cold.intensity = 0;

      // the rest of what is in a motel room
      const ivory = K.M('#d8d0b8', { rough: .45 }), glassy = K.M('#cfe0dc', { rough: .05, a: .28 }), black = K.M('#141414', { rough: .35 });
      const paper = (w, h, x, y, z, ry, rx, pw, ph, fn) => K.plane(w, h, x, y, z, K.M('#ffffff', { rough: .7, tex: ST.paint(scene, pw, ph, fn) }), ry, rx);
      K.lathe([[0, 0], [.17, 0], [.2, -.03], [.19, -.08], [.12, -.115], [0, -.125]], -.2, H, D * .48, K.M('#f0e4c4', { rough: .4, glow: kid ? '#50402a' : '#ffdca0' })); K.cyl(.045, .02, -.2, H - .13, D * .48, brass); K.cyl(.06, .03, .9, H - .015, D * .3, ivory); // ceiling light, smoke alarm
      K.box(.075, .115, .008, dx - .72, 1.2, .02, ivory); K.box(.01, .025, .014, dx - .72, 1.2, .028, ivory); for (const z of [.7, D - 1.3]) K.box(.008, .115, .075, L + .012, .32, z, ivory); K.box(.012, .09, .13, r - .014, 1.45, tz + tw / 2 + .28, ivory); // switch, outlets, thermostat
      const gz_ = tz - tw * .28 - .05; K.box(.03, .82, .62, r - .02, 1.5, gz_, wood); K.plane(.54, .74, r - .038, 1.5, gz_, K.M('#ffffff', { rough: .5, tex: ST.paint(scene, 270, 370, (g, w, h) => { g.fillStyle = '#e6dcbc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9d2a4'; g.fillRect(16, 60, w - 32, h - 90); g.fillStyle = '#7fa9b8'; g.beginPath(); g.moveTo(90, 60); g.bezierCurveTo(60, 150, 170, 180, 130, 250); g.bezierCurveTo(110, 290, 150, 310, 140, h - 30); g.lineTo(186, h - 30); g.bezierCurveTo(196, 300, 160, 280, 178, 240); g.bezierCurveTo(210, 170, 110, 140, 136, 60); g.fill(); g.strokeStyle = '#a8603a'; g.lineWidth = 2; for (const y of [96, 140, 196, 262, 306]) { g.beginPath(); g.moveTo(16, y); g.lineTo(w - 16, y + 14); g.stroke(); } for (const x of [44, 216, 240]) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 6, h - 30); g.stroke(); } g.fillStyle = '#3a2a1a'; g.textAlign = 'center'; g.font = 'bold 21px Georgia'; g.fillText('NIAGARA FALLS', w / 2, 30); g.font = '12px Georgia'; g.fillText('and vicinity', w / 2, 48); }) }), Math.PI / 2); // a map over the dresser
      K.lathe([[0, 0], [.075, 0], [.085, .15], [.092, .155], [.08, .012], [0, .012]], r - .28, dh + .003, tz + tw / 2 - .13, K.M('#6a3a22', { rough: .4 })); // ice bucket
      K.lathe([[0, .01], [.1, .01], [.125, .27], [.118, .27], [.095, .02]], r - .22, 0, tz - tw / 2 - .22, K.M('#5a4630', { rough: .7 })); // wastebasket
      { // the motel's phone, on the nightstand
        const px = L + .16, pz_ = sz - .13, tan = K.M('#b8a888', { rough: .4 }); K.skin(10, 6, (u, v) => { const a = lerp(-.095, .095, u), b = lerp(-.08, .08, v); return [px + b, nh + .017 + (.055 - (b + .08) * .2) * Math.min(1, 14 * Math.min(u, 1 - u, v, 1 - v)), pz_ + a]; }, tan);
        K.tube([[px - .045, nh + .085, pz_ - .1], [px - .045, nh + .098, pz_ - .07], [px - .045, nh + .1, pz_], [px - .045, nh + .098, pz_ + .07], [px - .045, nh + .085, pz_ + .1]], .017, tan); for (let i = 0; i < 12; i++) K.box(.013, .006, .013, px + .012 + (i / 3 | 0) * .018, nh + .058 - (i / 3 | 0) * .0035, pz_ - .022 + i % 3 * .022, K.M('#efe8d4'));
      }
      let clock = null;
      if (!kid) {
        const bz = tz - tw / 2 + .2; K.box(.24, .008, .34, r - .24, dh + .006, bz, K.M('#7a5232', { rough: .5 })); for (const q of [0, 1]) K.lathe([[.026, .002], [.033, .1], [.031, .1], [.024, .006]], r - .26, dh + .01, bz - .06 + q * .11, glassy); K.box(.07, .018, .045, r - .18, dh + .02, bz + .08, K.M('#e8e4da', { rough: .6 })); // a tray, two glasses, soap
        const tX = Math.min(wx + winW / 2 + .15, dx - 1.05), tZ = .72; K.cyl(.33, .025, tX, .72, tZ, wood); K.cyl(.028, .68, tX, .37, tZ, black); K.lathe([[0, .03], [.06, .03], [.22, .012], [.22, 0], [0, 0]], tX, 0, tZ, black); solids.push([tX - .28, tX + .28, tZ - .28, tZ + .28]); // a round table at the window: an ashtray, a folder from the tourist office
        K.lathe([[0, 0], [.055, 0], [.062, .022], [.054, .022], [.05, .008], [0, .008]], tX + .12, .733, tZ - .1, K.M('#8a5a2c', { rough: .1, a: .85 })); paper(.21, .28, tX - .1, .735, tZ + .02, .3, Math.PI / 2, 160, 214, (g, w, h) => { g.fillStyle = '#f2ecd8'; g.fillRect(0, 0, w, h); g.fillStyle = '#23508a'; g.fillRect(0, 0, w, 44); g.fillStyle = '#fff'; g.font = 'bold 21px Georgia'; g.textAlign = 'center'; g.fillText('NIAGARA', w / 2, 29); g.fillStyle = '#7da0b8'; g.fillRect(14, 56, w - 28, 74); g.fillStyle = '#e8f0f4'; g.fillRect(40, 70, 70, 60); g.fillStyle = '#777'; for (let i = 0; i < 6; i++) g.fillRect(14, 144 + i * 10, 100 + (i * 29) % 32, 3); });
        K.box(.08, .06, .17, L + .33, nh + .047, sz + .14, black); const face = (g, w, h) => { g.fillStyle = '#120404'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3018'; g.font = 'bold 34px "Courier New"'; g.textAlign = 'center'; g.fillText(live.time || '8:15', w / 2, 32); }, ct = ST.paint(scene, 128, 40, face); K.plane(.12, .036, L + .371, nh + .05, sz + .14, ST.mat(scene, { flat: true, glow: '#ffffff', tex: ct }), -Math.PI / 2); clock = () => { face(ct.getContext(), 128, 40); ct.update(); };
        const hz = D - 1.55; K.box(.02, .1, .62, L + .02, 1.72, hz, K.M('#3a2414', { rough: .4 })); for (const q of [-.22, 0, .22]) K.tube([[L + .03, 1.7, hz + q], [L + .08, 1.69, hz + q], [L + .09, 1.74, hz + q]], .007, brass); // his raincoat, on the hook
        K.skin(28, 26, (u, v) => { const w = .1 + .13 * Math.min(1, v * 4) + v * .05, a = (u - .5) * 2; return [L + .09 + (1 - a * a) * (.05 + .04 * v) + Math.sin(a * 14) * .009 * v, 1.71 - v * .98, hz + a * w]; }, K.M('#6d6248', { rough: .85 })); for (const s_ of [-1, 1]) K.tube([[L + .11, 1.58, hz + s_ * .2], [L + .13, 1.3, hz + s_ * .255], [L + .13, 1.02, hz + s_ * .25]], .045, K.M('#665b43', { rough: .85 }));
      }

      // what he brought
      if (!live.then) K.model('classic_laptop', .4, 'x', bedX - .52, top + .025, beds[0] + (kid ? 0 : -.1), Math.PI / 2 + .15);
      const fl = R.bed !== 'floor'; if (s <= 3) { K.model('vintage_suitcase', .62, 'x', L + .55, fl ? 0 : 0, D - .3, .06, /_01_/); solids.push([L + .2, L + .9, D - .45, D - .15]); }
      { const cX = kid ? wx + winW / 2 + .15 : Math.max(L + .55, wx - .1); K.model('mid_century_lounge_chair', 1.0, 'y', cX, 0, .8, kid ? .5 : -.5); solids.push([cX - .3, cX + .3, .45, 1.1]); }
      let rab = null; if (!kid && !live.then) { rab = rabbit(K); rab.position.set(L + .72, top + .03, last); rab.rotation.y = -1.9; rab.meshes.forEach(m => m.computeWorldMatrix(true)); }
      // the bathroom
      const L2 = new B.PointLight('bath', ST.v3(bx - bW * .2, 2.1, D + bD * .5), scene); L2.diffuse = ST.col(R.bath === 'toilet' ? '#d8f0c0' : '#e8fff4'); L2.range = 5; L2.intensity = has ? .55 : 0;
      let mir = null, me = null, her = null, water = null;
      if (has) {
        const x1 = r, x0 = r - bW, z1 = D + bD, mx = (x0 + x1) / 2, mz = D + bD / 2, tile = (u, v) => ST.surface(scene, 'long_white_tiles', u, v, { rough: .2, c: ['#e8f0e0', '#e0e0c8', '#c8c49c', '#b0aa80'][Math.min(3, s)] }), white = K.M('#e8e6dc', { rough: .12 }), chrome = K.M('#c8ccd0', { metal: 1, rough: .25 }); chrome.metallic = .6;
        real.push(K.plane(bW, bD, mx, .004, mz, ST.surface(scene, 'long_white_tiles', bW * 1.4, bD * 1.4, { rough: .25, c: '#7a9088' }), 0, Math.PI / 2), K.plane(bW, bD, mx, H - .02, mz, K.M('#b8b4a4'), 0, Math.PI / 2), K.plane(bD, H, x0, H / 2, mz, tile(bD, 2), Math.PI / 2), K.plane(bD, H, x1 - .004, H / 2, mz, tile(bD, 2), Math.PI / 2), K.plane(bW, H, mx, H / 2, z1, tile(bW, 2)));
        for (const [a, b] of [[x0, bx - dw / 2], [bx + dw / 2, x1]]) if (b > a) real.push(K.plane(b - a, H, (a + b) / 2, H / 2, D + .06, tile(b - a, 2)));
        for (const q of [-1, 1]) K.box(.06, 2.08, .14, bx + q * (dw / 2 + .01), 1.04, D + .02, trim); K.box(dw + .12, .06, .14, bx, 2.07, D + .02, trim);
        area.push([bx - dw / 2 + BODY - .04, bx + dw / 2 - BODY + .04, D - .4, D + .4], [x0 + BODY, x1 - BODY, D + .12 + BODY, z1 - BODY]);
        const sx = R.bath === 'toilet' ? x1 - .3 : x1 - .32, skz = z1 - .24, ty = R.bath === 'toilet' ? [x0 + .32, z1] : [bx - .55, z1]; // sink; toilet against the back wall
        K.lathe([[0, .0], [.1, .0], [.075, .2], [.07, .6], [.12, .72]], sx, 0, skz, white); K.lathe([[.03, .74], [.14, .76], [.21, .84], [.235, .85], [.225, .82], [.13, .72], [0, .7]], sx, 0, skz, white); K.tube([[sx, .84, z1 - .06], [sx, .95, z1 - .07], [sx, .95, z1 - .18], [sx, .9, z1 - .19]], .011, chrome); for (const q of [-1, 1]) K.cyl(.02, .04, sx + q * .1, .87, z1 - .06, chrome); solids.push([sx - .2, sx + .2, skz - .2, z1]);
        K.lathe([[0, 0], [.12, 0], [.11, .1], [.1, .2], [.17, .36], [.19, .39], [.15, .39], [.1, .28], [0, .24]], ty[0], 0, ty[1] - .42, white); K.box(.4, .34, .18, ty[0], .58, ty[1] - .11, white); K.box(.42, .03, .2, ty[0], .765, ty[1] - .11, white); const lid = K.cyl(.2, .025, ty[0], .41, ty[1] - .42, white); lid.scaling.z = 1.15; K.cyl(.01, .05, ty[0] - .14, .68, ty[1] - .21, chrome).rotation.z = 1.2; solids.push([ty[0] - .2, ty[0] + .2, ty[1] - .64, ty[1]]);
        const mw = .5; K.box(mw + .04, .64, .02, sx, 1.45, z1 - .012, chrome);
        if (R.bath === 'toilet') K.plane(mw, .6, sx, 1.45, z1 - .026, K.M('#e4e0d2', { rough: .8 })); // painted over. someone didn't want to be looked at.
        else {
          me = ST.person(scene, 'man', 'stand'); her = ST.person(scene, 'girl', 'stand'); me.echo = 1;
          mir = ST.mirror(scene, ST.v3(0, 0, -1), ST.v3(0, 0, z1 - .026), real.slice(), [me, her], 512, 2); mir.clearColor = new B.Color4(.05, .04, .03, 1); const gm = new B.StandardMaterial('mirror', scene); gm.diffuseColor = B.Color3.Black(); gm.reflectionTexture = mir; mir.level = .8; gm.specularColor = B.Color3.Black(); K.plane(mw, .6, sx, 1.45, z1 - .026, gm);
        }
        K.box(.36, .07, .07, sx, 1.86, z1 - .05, K.M('#000000', { glow: '#f4fff0' }));
        if (R.bath !== 'toilet') { // along the left wall
          const tx = x0 + .4, tl = Math.min(1.5, bD - .3), tzc = D + .1 + tl / 2 + .06, hw = .38, hl = tl / 2, hT = R.bath === 'tub' ? .56 : .14, ring = (k, y) => u => { const a = u * Math.PI * 2, p = x => Math.sign(x) * Math.pow(Math.abs(x), .32); return [tx + p(Math.cos(a)) * hw * k, y, tzc + p(Math.sin(a)) * (hl - hw * (1 - k))]; };
          const prof = [[1, 0], [1, hT], [.98, hT + .02], [.84, hT + .015], [.8, hT - .04], [.66, .1], [.0, .085]]; K.skin(64, 6, (u, v) => { const p = prof[Math.round(v * 6)]; return ring(p[0], p[1])(u); }, white);
          if (R.bath === 'tub') { water = K.plane(hw * 1.62, tl - .16, tx, hT - .1, tzc, K.M('#5a8a86', { rough: .05, a: .8 }), 0, Math.PI / 2); K.tube([[x0 + .02, hT + .22, tzc], [x0 + .14, hT + .22, tzc], [x0 + .15, hT + .16, tzc]], .018, chrome);
            if (kid) for (const q of [0, 1]) { const y = hT - .06, z = tzc - .2 + q * .34, c = K.M('#f4c820', { rough: .3 }); K.ball(tx + q * .1, y, z, .09, .06, .07, c); K.ball(tx + .03 + q * .1, y + .05, z, .05, .05, .05, c); K.ball(tx + .06 + q * .1, y + .045, z, .025, .012, .025, K.M('#e07018')); } }
          else { K.curtain(0, tl + .04, .1, 2.02, 0, K.M('#cfc8ac', { rough: .6 }), 3).position.set(0, 0, 0); const c = scene.meshes[scene.meshes.length - 1]; c.rotation.y = -Math.PI / 2; c.position.set(x0 + .82, 0, D + .08); K.tube([[x0 + .82, 2.03, D + .06], [x0 + .82, 2.03, D + .1 + tl + .1]], .012, chrome); const line = K.box(.004, .05, tl, x0 + .8, .16, tzc, K.M('#5a3c14', { a: .5 })); line.isVisible = true; }
          solids.push([x0, x0 + .82, D, tzc + hl]);
        }
        shots.bath = R.bath === 'toilet' ? { from: [bx, 1.55, D - .25], at: [sx - .1, 1.3, z1], spot: [bx, 1.35, D + .2], fov: .9 } : { from: [bx + .15, 1.6, D + .1], at: [x0 + .5, .6, D + 1.1], spot: [bx, 1.2, D + .5], fov: 1.05 };
      }

      // light. tonight: the ceiling fixture and the lamp, the sign through the window, and every so often somebody's headlights.
      const amb = new B.HemisphericLight('a', ST.v3(0, 1, 0), scene); amb.groundColor = ST.col('#6a4c30'); amb.diffuse = ST.col('#ffe8cc'); amb.specular = B.Color3.Black();
      const sun = new B.SpotLight('win', ST.v3(wx, wy + .25, -1.1), ST.v3(.12, -.28, 1), 2.4, 1.1, scene); sun.diffuse = ST.col(day ? '#f2f4f2' : '#ff6a90'); sun.range = 14;
      const glow = new B.PointLight('glow', ST.v3(wx, wy, .7), scene); glow.diffuse = ST.col(day ? '#eef0ee' : '#8090c0'); glow.range = 5.5; glow.specular = ST.col('#888888');
      const lamp = new B.PointLight('lamp', lampP, scene); lamp.diffuse = ST.col('#ffb060'); lamp.range = 4.5;
      const top_ = new B.PointLight('ceil', ST.v3(-.2, H - .35, D * .48), scene); top_.diffuse = ST.col('#ffdcae'); top_.range = 9; const cars = new B.SpotLight('cars', ST.v3(wx, 1.1, -2.2), ST.v3(0, .12, 1), 1.3, 3, scene); cars.diffuse = ST.col('#fff0cc'); cars.range = 13; cars.intensity = 0;
      const tvl = new B.PointLight('tv', ST.v3(tvx - .3, dh + .3, tz), scene); tvl.diffuse = ST.col('#a8c8ff'); tvl.range = 3;
      const sh = new B.ShadowGenerator(1024, sun); sh.usePercentageCloserFiltering = true; sh.bias = .004; sh.normalBias = .02; sh.darkness = .25;
      const skip = new Set(real); scene.meshes.forEach(m => { m.receiveShadows = true; if (!skip.has(m) && m.position.z > .3) sh.addShadowCaster(m, false); });
      const people = [me, her].filter(Boolean).flatMap(p => p.meshes); people.forEach(m => sh.removeShadowCaster(m));
      const pipe = ST.lens(scene, cam, { bloom: .35, th: .85 }); pipe.imageProcessing.exposure = 0;

      // 1987: Mom in the morning; and in the dream, whoever that is
      const mk = card(scene), mom = live.mom ? mk('mom', TW.Figures.mom, 1.66, bedX + .32, 0, beds[0]) : null; if (mom) solids.push([bedX + .1, bedX + .54, beds[0] - .22, beds[0] + .22]);
      if (live.then) Object.assign(shots, {
        herbed: { from: [bedX + .75, 1.55, last - .5], at: [L + .95, top, last], reach: 2.8, fov: .8 }, cart: { from: [r - 1.15, dh + .5, tz - tw / 2 + .1], at: [r - .33, dh + .03, tz - tw / 2 + .17], reach: 2.4, fov: .5 },
        suitcase: { from: [bedX + .2, 1.3, D - 1.0], at: [L + .6, .25, D - .3], reach: 2.8, fov: .7 }, mom: { from: [bedX + 1.15, 1.5, beds[0] + 1.5], at: [bedX + .2, 1.05, beds[0]], spot: [bedX + .32, 1.3, beds[0]], reach: 2.6, fov: .8 },
      });
      const view = live.then && live.dark ? { from: [bedX - .5, 1.12, last - .1], at: [r - .3, dh + .16, tz + .1], fov: .82 } : { from: [r - .55, 1.6, D - .4], at: [L + .9, .85, D * .3], fov: 1.0 };
      // where a film would put the camera
      Object.assign(shots, {
        window: { from: [wx + .35, 1.5, 2.1 - s * .12], at: [wx, wy, 0], reach: 3, fov: .8 },
        door: { from: [dx - .75, 1.25, 1.35], at: [dx - .1, 1.12, 0], fov: .75, reach: 2.6 },
        fridge: { from: [r - 1.45, .95, fz - .25], at: [r - .3, .52, fz], spot: [r - .4, .7, fz], fov: .7, on() { fdoor.goal = -1.9; cold.goal = .7; }, off() { fdoor.goal = 0; cold.goal = 0; } },
        drawer: { from: [L + 1.15, 1.15, sz + .06], at: [L + .28, nh - .06, sz], spot: [L + .4, nh - .1, sz], fov: .6, on() { drawer.goal = .2; }, off() { drawer.goal = 0; } },
        phone: { from: [L + .72, nh + .42, sz - .14], at: [L + .3, nh + .02, sz - .12], spot: [L + .32, nh + .1, sz - .2], fov: .55 },
        laptop: { from: [bedX + .3, top + .62, beds[0] - .1], at: [bedX - .55, top + .13, beds[0] - .1], fov: .62 },
        tv: { from: [r - 1.55, dh + .36, tz + .1], at: [r - .3, dh + .25, tz + .05], fov: .62 },
        rabbit: { from: [L + 1.45, top + .5, last - .55], at: [L + .72, top + .15, last], fov: .6 },
      });
      const who = body(scene, cam, { area, solids, shots, start: [Math.min(r - 1, bedX + .55), D - .75, Math.PI + .25], view });
      const st = { ready: false, fade: 0, dark: live.dark ? 1 : 0, tv: 0, n: 0 };
      Promise.all(K.waits).then(ns => { ns.forEach(n => n && n.meshes.forEach(m => { m.receiveShadows = true; sh.addShadowCaster(m, false); })); return scene.whenReadyAsync(); }).then(() => { st.ready = true; });
      const V3 = ST.v3(), rabS = rab;
      return { camera: cam, body: who, opts: live, lvl, state: st, K, scene,
        rabbit: rabS, dispose() { who.dispose(); },
        update(dt, t) {
          who.update(dt, t); st.fade = ST.toward(st.fade, st.ready ? 1 : 0, 2.2, dt); st.dark = ST.toward(st.dark, live.dark ? 1 : 0, 1.4, dt); const d = 1 - st.dark;
          pipe.imageProcessing.exposure = st.fade * 1.3;
          if (kid) { amb.intensity = .67 * (.3 + d * .7); sun.intensity = 1.5 * (.12 + d * .88); glow.intensity = .8 * (.2 + d * .8); pane.emissiveIntensity = day ? 1.4 : .55 + d * .8; top_.intensity = 0; }
          else { const buzz = Math.random() < .015 ? .4 : 1, lap = t % 19, u = lap / 3.6; amb.intensity = .42 * (.35 + d * .65); top_.intensity = .8 * d; sun.intensity = .32 * buzz; glow.intensity = .16; cars.intensity = u < 1 ? Math.sin(u * Math.PI) * 1.5 : 0; cars.position.x = wx + lerp(-3, 3, u); cars.direction.x = lerp(.9, -.9, u); wetT.vOffset = t * .012; if (clock && st.at !== live.time) { st.at = live.time; clock(); } }
          lamp.intensity = (s >= 4 && Math.random() < .03 ? .3 : 1) * .95 * d * (1 - age * .45); shade.material.emissiveIntensity = lamp.intensity;
          const on = live.tvOn !== false && !kid || live.dark && live.tvOn !== false; st.tv = ST.toward(st.tv, on ? 1 : 0, 5, dt); tvl.intensity = st.tv * (.35 + Math.random() * .12) * (1 + st.dark * .8);
          if (mom) { mom.material.emissiveColor.set(.62, .6, .56); mom.rotation.z = Math.sin(t * .9) * .008; }
          if (st.n++ % 3 === 0) { const g = noise.getContext(); if (st.tv > .05) { const im = g.createImageData(128, 96), q = im.data; for (let i = 0; i < q.length; i += 4) { const v = Math.random() * 190 * st.tv; q[i] = v * .85; q[i + 1] = v * .95; q[i + 2] = v; q[i + 3] = 255; } g.putImageData(im, 0, 0); } else { g.fillStyle = '#050706'; g.fillRect(0, 0, 128, 96); } noise.update(); }
          drawer.position.x = ST.toward(drawer.position.x, drawer.goal || 0, 5, dt); fdoor.rotation.y = ST.toward(fdoor.rotation.y, fdoor.goal || 0, 4, dt); cold.intensity = ST.toward(cold.intensity, cold.goal || 0, 5, dt);
          if (water) water.position.y += Math.sin(t * 3) * .00008;
          if (me) { // the glass over the sink. it is not always wrong.
            me.root.position.set(cam.position.x, 0, cam.position.z - .1); her.root.position.set(cam.position.x - .42, 0, cam.position.z - .5); me.rim(L2.diffuse, .25); her.rim(L2.diffuse, .25);
            her.echo = clamp(Math.sin(t * .29) * 1.6 - .5, 0, 1) * .85; mir.refreshRate = cam.position.z > D - 1.2 ? 1 : 60;
          }
        } };
    };
  }

  /* ---------- the walkway ---------- */
  function walkway(o) {
    return scene => {
      const { B } = ST, K = kit(scene), n = o.n || 1, END = 13; K.scene = scene;
      const night = '#0c1422'; scene.fogMode = B.Scene.FOGMODE_EXP2; scene.fogDensity = .028; scene.fogColor = ST.col(night).toLinearSpace(); scene.clearColor = ST.col(night).toLinearSpace().toColor4(1);
      const cam = new B.FreeCamera('eye', ST.v3(0, 1.5, 1), scene); cam.minZ = .04; cam.maxZ = 90; cam.inputs.clear();
      const X = 1.35, E = -1.25, white = K.M('#b8b09c', { rough: .6 }), trim = K.M('#3a2c20', { rough: .6 }), brass = K.M('#b89048', { metal: .7, rough: .35 }), real = [];
      real.push(K.plane(X - E, 18, (X + E) / 2, 0, 6.5, ST.surface(scene, 'concrete_floor_worn_001', 1.6, 11, { bright: 2.2, rough: .5 }), 0, Math.PI / 2));
      const stucco = ST.surface(scene, 'white_stucco', 12, 2, { c: '#c88868', bright: 1.1 }); real.push(K.plane(18, 2.9, X, 1.45, 6.5, stucco, Math.PI / 2)); K.box(.02, .22, 18, X - .008, .11, 6.5, trim);
      real.push(K.plane(X - E + .5, 18, (X + E) / 2 - .25, 2.7, 6.5, K.M('#5a5044', { rough: .9 }), 0, Math.PI / 2)); K.box(.06, .26, 18, E - .5, 2.72, 6.5, white); K.plane(3.4, 2.9, .2, 1.45, -2.4, stucco);
      K.box(.12, .14, 18, E - .06, -.03, 6.5, K.M('#8a8478', { rough: .9 }));
      // the doors: 12 at this end, then 11, 10 and 9
      const dt_ = ST.paint(scene, 256, 512, (g, w, h) => { g.fillStyle = '#23605e'; g.fillRect(0, 0, w, h); for (const [y, q] of [[40, 190], [260, 210]]) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 7; g.strokeRect(36, y, w - 72, q); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; g.strokeRect(42, y + 6, w - 84, q - 12); } ST.speckle(g, w, h, 900, ['rgba(0,0,0,.12)', 'rgba(255,255,255,.05)']); }), dmat = K.M('#ffffff', { rough: .35, tex: dt_ });
      const num = no => K.M('#ffffff', { rough: .3, tex: ST.paint(scene, 96, 64, (g, w, h) => { g.fillStyle = '#c8a050'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1008'; g.font = 'bold 50px Georgia'; g.textAlign = 'center'; g.fillText(no, w / 2, 49); }) }), sill = K.M('#a89c84', { rough: .7 });
      const lamps = [], drape = g => { const m = K.M('#000000', { glow: g }); return m; };
      for (let i = 0; i < 4; i++) {
        const z = .9 + i * 3.1; K.box(.05, 2.05, .9, X - .01, 1.03, z, dmat); for (const q of [-1, 1]) K.box(.09, 2.12, .07, X - .02, 1.06, z + q * .485, trim); K.box(.09, .07, 1.04, X - .02, 2.09, z, trim); K.plane(.17, .11, X - .042, 1.62, z, num(12 - i), Math.PI / 2); K.ball(X - .08, .98, z - .35, .06, .06, .06, brass); K.box(.5, .015, .75, X - .3, .008, z, K.M('#2a2620', { rough: 1 }));
        const wz = z + 1.55, lit = i !== 1; K.box(.09, .06, 1.42, X - .03, .92, wz, sill); K.box(.07, .05, 1.36, X - .02, 2.02, wz, sill); for (const q of [-1, 0, 1]) K.box(.06, 1.08, .045, X - .02, 1.47, wz + q * .66, sill);
        if (lit) { const c = K.skin(60, 2, (u, v) => [X - .012 + Math.sin(u * 52) * .006, lerp(2, .95, v), wz - .65 + u * 1.3], drape(i === 2 ? '#b87830' : '#5a3a14')); c.isVisible = true; } else K.plane(1.3, 1.06, X - .012, 1.47, wz, K.M('#07080c', { rough: .05 }), Math.PI / 2);
        K.model('exterior_aircon_unit', .72, 'x', X - .2, .16, wz, Math.PI / 2, i % 2 ? /rusted/ : /unit_primitive/);
        K.model('industrial_wall_lamp', .3, 'y', X - .06, 2.12, z + .74, Math.PI / 2); const l = new B.PointLight('l', ST.v3(X - .35, 2.2, z + .74), scene); l.diffuse = ST.col('#ffb868'); l.range = 6; l.intensity = i === 1 ? .35 : 1.1; lamps.push(l); K.plane(.14, .2, X - .125, 2.27, z + .74, ST.mat(scene, { flat: true, glow: i === 1 ? '#8a5a28' : '#ffe0a8' }), Math.PI / 2);
        K.box(.09, 2.7, .09, E, 1.35, i * 3.3 - .4, white);
      }
      for (const y of [.5, .98]) K.box(.04, .04, 10.6, E, y, 5.2 + .1, white); for (let i = 0; i < 66; i++) K.box(.016, .48, .016, E, .74, .1 + i * .16, white);
      K.model('plastic_monobloc_chair_01', .82, 'y', .98, 0, 5.05, Math.PI / 2 + .3); K.model('metal_trash_can', .85, 'y', -.85, 0, 10.9, .6, /can(?!_rust)/);
      // the lot, the rain, the sign, the pool
      const wet = ST.surface(scene, 'asphalt_02', 10, 10, { bright: .8, rough: .28 }); K.plane(40, 40, -21, -.12, 8, wet, 0, Math.PI / 2);
      for (let i = 0; i < 7; i++) K.box(4.4, .004, .1, -4.4, -.115, -3 + i * 2.7, K.M('#8a8a80', { rough: .4 }));
      const auto = (x, z, c, wagon) => { // a parked car, nose to the walkway (+x)
        const A = 4.5, B_ = .86, paintM = K.M(c, { metal: .35, rough: .22 }), gl = K.M('#0a0f16', { rough: .04, metal: .3 }), st = (u, a) => { let i = 0; while (i < a.length - 2 && u > a[i + 1][0]) i++; const p = a[i], q = a[i + 1], k = clamp((u - p[0]) / (q[0] - p[0]), 0, 1); return lerp(p[1], q[1], k * k * (3 - 2 * k)); };
        const deck = [[0, .62], [.03, .82], [.2, .9], [.72, .92], [.96, .78], [1, .55]], roof = wagon ? [[0, .84], [.05, 1.36], [.55, 1.42], [.74, .9], [1, .9]] : [[0, .88], [.16, .9], [.32, 1.36], [.55, 1.38], [.73, .9], [1, .9]];
        const shell = (hF, w0, w1, m, u0, u1, y0) => K.skin(44, 18, (u, v) => { const U = lerp(u0, u1, u), a = v * Math.PI, h = hF(U), e = Math.min(1, Math.min(U, 1 - U) * 16) * .1 + .9, p = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .28), y = lerp(y0, h, Math.pow(Math.sin(a), .3)); return [x - A / 2 + U * A, y - .12, z + p * lerp(w0, w1, clamp((y - y0) / .8, 0, 1)) * e]; }, m);
        shell(u => st(u, deck), B_, B_ * .94, paintM, 0, 1, .24); shell(u => st(u, roof) - .02, B_ * .92, B_ * .66, gl, wagon ? .03 : .17, .735, .84); shell(u => st(u, roof), B_ * .66, B_ * .6, paintM, wagon ? .05 : .31, .56, wagon ? 1.33 : 1.3);
        for (const u of [.19, .8]) for (const q of [-1, 1]) { K.cyl(.31, .2, x - A / 2 + u * A, .19, z + q * (B_ - .1), K.M('#0c0c0d', { rough: .8 })).rotation.x = Math.PI / 2; K.cyl(.17, .21, x - A / 2 + u * A, .19, z + q * (B_ - .1), K.M('#8c9094', { metal: .7, rough: .3 })).rotation.x = Math.PI / 2; }
        for (const q of [-1, 1]) { K.box(.04, .13, .26, x + A / 2 - .06, .53, z + q * .58, K.M('#cfd6da', { rough: .08 })); K.box(.04, .12, .3, x - A / 2 + .03, .55, z + q * .58, K.M('#5a0a0a', { rough: .15 })); } K.box(.08, .13, 1.6, x + A / 2 - .02, .32, z, K.M('#8c9094', { metal: .6, rough: .3 }));
      };
      auto(-4.4, 1.0, '#27466b'); auto(-4.5, 6.4, '#5d5f60', true); auto(-4.35, 9.1, '#6a2320');
      const sx = -7, sz = o.arrive ? -9 : 21; for (const q of [-1.3, 1.3]) K.box(.16, 5, .16, sx + q * .5, 2.4, sz + q, trim); const face = ST.paint(scene, 512, 320, (g, w, h) => { g.fillStyle = '#0c0a16'; g.fillRect(0, 0, w, h); ['#f83848', '#f89030', '#f8e048', '#48d868', '#38a8f8', '#a858f8'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 11; g.shadowColor = c; g.shadowBlur = 14; g.beginPath(); g.arc(w / 2, 200, 178 - i * 17, Math.PI, 0); g.stroke(); }); g.shadowBlur = 16; g.textAlign = 'center'; g.shadowColor = g.fillStyle = '#ffd0e0'; g.font = 'bold 64px Georgia'; g.fillText('RAINBOW', w / 2, 236); g.font = 'bold 34px Georgia'; g.fillText('MOTOR  INN', w / 2, 278); g.shadowColor = g.fillStyle = '#ff5040'; g.font = 'bold 22px Arial'; g.fillText('VACANCY', w / 2, 308); });
      const sg = K.plane(4.6, 2.9, sx, 5.2, sz, ST.mat(scene, { flat: true, glow: '#ffffff', tex: face }), o.arrive ? Math.PI + .35 : -.3); sg.applyFog = false; const neon = new B.PointLight('neon', ST.v3(sx + 1, 3.4, sz + (o.arrive ? 2 : -2)), scene); neon.diffuse = ST.col('#ff6090'); neon.range = 15;
      const pz = 3.4, px = -9.2; K.plane(5, 7, px, -.1, pz, ST.mat(scene, { flat: true, glow: '#2a8aa0', tex: ST.paint(scene, 256, 256, (g, w, h) => { g.fillStyle = '#7ad0e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8ffff'; g.lineWidth = 2.5; g.filter = 'blur(1px)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 12 + Math.random() * 18, 0, 5); g.stroke(); } }, 2, 3) }), 0, Math.PI / 2); for (const [w, d, x, z] of [[5.6, .3, 0, 3.6], [5.6, .3, 0, -3.6], [.3, 7.4, 2.65, 0], [.3, 7.4, -2.65, 0]]) K.box(w, .08, d, px + x, -.07, pz + z, sill);
      const pool = new B.PointLight('pool', ST.v3(px + 1, .8, pz), scene); pool.diffuse = ST.col('#50c0e0'); pool.range = 11; for (let i = 0; i < 26; i++) K.box(.02, 1.1, .02, px + 3.4, .45, pz - 4 + i * .32, trim); K.box(.03, .03, 8.2, px + 3.4, 1, pz, trim);
      const drop = ST.paint(scene, 16, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(200,220,255,0)'); q.addColorStop(1, 'rgba(210,228,255,.8)'); g.clearRect(0, 0, w, h); g.fillStyle = q; g.fillRect(7, 0, 2, h); }); drop.hasAlpha = true;
      const rain = new B.ParticleSystem('rain', 1600, scene); rain.particleTexture = drop; rain.emitter = ST.v3(-5.6, 6, 6); rain.minEmitBox = ST.v3(-4.5, 0, -8); rain.maxEmitBox = ST.v3(3.6, 0, 9); rain.direction1 = rain.direction2 = ST.v3(-.4, -9, 0); rain.minEmitPower = 1; rain.maxEmitPower = 1.25; rain.minLifeTime = rain.maxLifeTime = .7; rain.emitRate = 2000; rain.minSize = rain.maxSize = 1; rain.minScaleX = rain.maxScaleX = .1; rain.minScaleY = rain.maxScaleY = .5; rain.color1 = rain.color2 = new B.Color4(.5, .6, .75, .35); rain.billboardMode = B.ParticleSystem.BILLBOARDMODE_Y; rain.preWarmCycles = 60; rain.start();
      // the end of the walkway: ice, and TaB
      const red = K.M('#5a1428', { rough: .3 }), steel = K.M('#8a8e90', { metal: .5, rough: .4 }); real.push(K.plane(X - E, 2.8, (X + E) / 2, 1.4, END + .86, stucco)); const vx = .62;
      for (const q of [-1, 1]) K.box(.05, 1.92, .8, vx + q * .5, .98, END + .42, red); K.box(1.05, .06, .8, vx, 1.95, END + .42, red); K.box(1.05, .1, .8, vx, .06, END + .42, trim); K.box(.98, .42, .04, vx, .32, END + .04, red); K.box(.6, .2, .02, vx - .1, .3, END + .012, trim);
      const front = ST.paint(scene, 512, 720, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#f0587e'); q.addColorStop(1, '#8a2444'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe8f0'; g.font = 'italic bold 190px Georgia'; g.textAlign = 'center'; g.fillText('TaB', w * .4, 260); g.font = '26px Georgia'; g.fillText('one crazy calorie', w * .4, 310); g.fillStyle = '#2a0a14'; g.fillRect(w * .78, 30, w * .19, h - 60); for (let i = 0; i < 9; i++) { g.fillStyle = '#f8d8e2'; g.fillRect(w * .79, 50 + i * 52, w * .17, 40); g.fillStyle = '#a02048'; g.font = 'bold 25px Georgia'; g.fillText(i === 6 ? 'B4' : 'TaB', w * .875, 79 + i * 52); } g.fillStyle = '#999'; g.fillRect(w * .82, 560, w * .11, 12); g.fillStyle = '#ddd'; g.fillRect(w * .82, 600, w * .11, 40); });
      K.plane(.95, 1.36, vx, 1.24, END + .02, ST.mat(scene, { flat: true, glow: '#d8d8d8', tex: front }));
      K.box(.95, 1.5, .7, -.6, .78, END + .46, steel); K.box(.8, .5, .03, -.6, 1.12, END + .1, K.M('#3a3e42', { rough: .5 })); K.plane(.9, .24, -.6, 1.66, END + .1, ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 256, 64, (g, w, h) => { g.fillStyle = '#b8e0f8'; g.fillRect(0, 0, w, h); g.fillStyle = '#184878'; g.font = '900 54px Arial'; g.textAlign = 'center'; g.fillText('ICE', w / 2, 52); }) }));
      const mach = new B.PointLight('m', ST.v3(vx - .1, 1.3, END - .7), scene); mach.diffuse = ST.col('#ff80a0'); mach.range = 5;
      const back = ST.plane(scene, 40, 16, 0, 1.6, -6, ST.mat(scene, { flat: true, glow: '#ffffff', tex: ST.paint(scene, 256, 256, (g, w, h) => { const q = g.createRadialGradient(w / 2, h * .5, 8, w / 2, h * .5, w * .6); q.addColorStop(0, '#ffe2b0'); q.addColorStop(.5, '#a8743c'); q.addColorStop(1, '#1a1410'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); back.applyFog = false; back.setEnabled(false); // only the glass sees this
      const me = ST.person(scene, 'man', 'stand'), her = ST.person(scene, 'girl', 'stand'), ghostBack = { meshes: [back], echo: 1 }, gz = END + .005;
      const tex = ST.mirror(scene, ST.v3(0, 0, -1), ST.v3(0, 0, gz), real, [ghostBack, me, her], 512, 4); tex.clearColor = ST.col('#7a5a68').toColor4(1); const g = K.plane(.95, 1.36, vx, 1.24, gz, ST.glassMat(scene, tex, .9, 300)); g.material.alphaMode = B.Constants.ALPHA_COMBINE; g.material.alpha = .42;
      const amb = new B.HemisphericLight('a', ST.v3(0, 1, 0), scene); amb.intensity = .34; amb.diffuse = ST.col('#a8b8e0'); amb.groundColor = ST.col('#40342c'); amb.specular = B.Color3.Black();
      const pipe = ST.lens(scene, cam, { bloom: .4, th: .75 }); pipe.imageProcessing.exposure = 0;
      const arrive = !!o.arrive, who = body(scene, cam, {
        area: [[E + BODY, .48, -1.9, END - .85]], solids: [ /* a clear lane: chairs and air conditioners are outside it */ [.7, X, 4.7, 5.4], [-1.2, -.5, 10.5, 11.3], ...[0, 1, 2, 3].map(i => [X - .36, X, 2.05 + i * 3.1, 2.85 + i * 3.1])],
        shots: { machine: { from: [vx - .28, 1.42, END - 1.55], at: [vx + .02, 1.22, END], reach: 3.4, fov: .8 }, room12: { from: [X - 1.35, 1.45, .35], at: [X, 1.32, .95], reach: 3.2, fov: .8 } },
        start: arrive ? [-.2, 9.4, Math.PI] : [.2, .9, 0], view: arrive ? { from: [-.75, 1.55, 9.6], at: [.7, 1.35, 1], fov: .95 } : { from: [-.2, 1.55, .7], at: [.1, 1.3, 9], fov: .95 } });
      const st = { ready: false, fade: 0 }; Promise.all(K.waits).then(() => { st.ready = true; });
      return { camera: cam, body: who, opts: o, state: st, K, scene, me, her, dispose() { who.dispose(); }, update(dt, t) {
        who.update(dt, t); st.fade = ST.toward(st.fade, st.ready ? 1 : 0, 2.2, dt); pipe.imageProcessing.exposure = st.fade * 1.7;
        pool.intensity = .7 + Math.sin(t * 1.7) * .1; neon.intensity = .9 + (Math.random() < .02 ? -.5 : 0); mach.intensity = .7 + (Math.random() < .02 ? -.4 : 0); lamps[1].intensity = Math.random() < .06 ? .05 : .4;
        const c = cam.position; me.root.position.set(c.x, 0, c.z - .1); me.echo = 1; me.rim(mach.diffuse, .35); her.root.position.set(c.x + .38, 0, c.z - .35); her.rim(mach.diffuse, .3);
        her.echo = clamp(Math.sin(t * .33 - 1.2) * 1.5, 0, 1) * Math.min(.95, .35 + n * .1) * (c.z > 9.5 ? 1 : 0); tex.refreshRate = c.z > 7 ? 1 : 30;
      } };
    };
  }

  /* ---------- the way in ---------- */
  const PACKS = ['walnut_veneer', 'dirty_carpet', 'ceiling_interior', 'quatrefoil_jacquard_fabric', 'velour_velvet', 'long_white_tiles', 'white_stucco', 'concrete_floor_worn_001', 'asphalt_02', 'falls', 'Television_01', 'vintage_wooden_drawer_01', 'classic_laptop', 'fancy_picture_frame_01', 'mid_century_lounge_chair', 'vintage_suitcase', 'old_bed_frame', 'exterior_aircon_unit', 'industrial_wall_lamp', 'plastic_monobloc_chair_01', 'metal_trash_can'];
  // a painted cut-out standing in a room, turned to you
  const card = scene => { const seen = {}, { B } = ST; return (key, make, tall, x, y, z) => { // each picture is painted once, however many wear it
      const t = seen[key] = seen[key] || (() => { const q = new B.DynamicTexture('c', make(), scene, true, B.Texture.TRILINEAR_SAMPLINGMODE); q.hasAlpha = true; q.update(); q.anisotropicFilteringLevel = 8; return q; })(), c = t.getSize();
      const m = new B.StandardMaterial('c', scene); m.disableLighting = true; m.diffuseTexture = t; m.emissiveColor = B.Color3.White(); m.specularColor = B.Color3.Black(); m.useAlphaFromDiffuseTexture = true; m.transparencyMode = 3; m.alphaCutOff = .4; m.backFaceCulling = false;
      const p = B.MeshBuilder.CreatePlane('c', { width: tall * c.width / c.height, height: tall }, scene); p.material = m; p.position.set(x, y + tall / 2, z); p.billboardMode = B.Mesh.BILLBOARDMODE_Y; return p;
    }; };
  // js/backrooms.js adds the rest: SETS[kind](o) -> scene => set, NEEDS[kind] -> the packs it is made of
  const SETS = { motel, walkway }, NEEDS = {};
  const load = async kind => (await ST.load()) && ST.pack(NEEDS[kind] || PACKS).then(() => true, () => false);
  // mounts (or, if the same room is already up, only dims and lights it)
  function mount(host, kind, o, R) {
    if (cur && ST.current === cur.at && cur.kind === kind && kind === 'motel' && cur.set.lvl === (o.lvl || 0) && !!cur.set.opts.apple === !!o.apple) { const k = cur.set.opts; delete k.dark; delete k.tvOn; Object.assign(k, o); return cur.at; }
    if (cur && ST.current === cur.at && cur.kind === kind && cur.set.takes && cur.set.takes(o)) { const k = cur.set.opts; Object.keys(k).forEach(q => delete k[q]); Object.assign(k, o); return cur.at; }
    end(); const at = ST.mount(host, SETS[kind](o, R)); if (!at) return null;
    cur = { at, kind, set: at.set }; document.body.classList.add('fps'); return at;
  }
  function end() { if (!cur) return; release(); cur.set.dispose(); if (ST.current === cur.at) ST.unmount(); cur = null; document.body.classList.remove('fps'); }
  const here = kind => !!cur && ST.current === cur.at && cur.kind === kind;
  const walk = (spots, need) => cur.set.body.walk(spots, need == null ? spots.length : need);
  const milk = (c, n) => { const m = carton(cur.set.scene, c, n), k = new ST.B.TransformNode('hand', cur.set.scene); m.parent = k; m.position.y = -.13; k.scaling.setAll(1.15); return cur.set.body.pick(k, [m], { label: 'a carton of milk', yaw: -Math.PI / 2 + .5, dist: .5, light: 1.6 }); };
  const holdRabbit = () => { const r = cur.set.rabbit; if (!r) return Promise.resolve(); const p = r.position.clone(), y = r.rotation.y; return cur.set.body.pick(r, r.meshes, { label: 'the rabbit', dist: .55, y: -.17, keep: true, light: 1 }).then(() => { r.position.copyFrom(p); r.rotation.set(0, y, 0); r.meshes.forEach(m => { m.renderingGroupId = 0; }); }); };
  const ready = async kind => { if (!await load(kind)) return false; if (!here(kind)) TW.VN.retry(kind); for (let i = 0; i < 160 && !here(kind); i++) await TW.sleep(50); return here(kind); }; // the download takes as long as it takes. the limit is only for the mount
  return { SETS, NEEDS, kit, body, card, ready, load, mount, end, here, walk, milk, holdRabbit, get cur() { return cur; } };
})();
