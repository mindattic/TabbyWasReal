/* shmup.js — RAPTURE RAIDERS, the engine
   Two fallen angels, and the way up. FIRE shoots, held down. LOCK, near one of the great ships, makes it yours: you stand on
   its hull behind a turret that fills the sky, and it takes what was meant for you, until it starts to flash. LOCK again
   lets go. BOMB is for when you are out of ideas. js/controls.js reads the hands; js/heaven.js has the five stages. */
'use strict';
TW.Raiders = (() => {
  const { AU, ART, clamp, rand } = TW;

  /* ---------- sprites ---------- */
  const P1 = [
    '.......hh.......',
    '......hvvh......',
    '......hhhh......',
    'W....bbccbb....W',
    'WW..bbbccbbb..WW',
    'WWW.bbcCCcbb.WWW',
    '.WWWbbcCCcbbWWW.',
    '..WWWbbccbbWWW..',
    '...WWbbbbbbWW...',
    '....WWbbbbWW....',
    '.....bb..bb.....',
    '.....g....g.....',
    '....ff....ff....',
    '.....f....f.....'];
  const CHERUB = [ // a baby's face, curls, a halo and wings. there is no mistaking what you are shooting at.
    '.......gggggg.......',
    '......g......g......',
    '.......gggggg.......',
    '....................',
    'WW.....yyyyyy.....WW',
    'WWWW..yysyysyy..WWWW',
    'WbWWWyyssssssyyWWWbW',
    'WWbWWyskssssksyWWbWW',
    '.WWbWWskssssksWWbWW.',
    '.WWWWWrssssssrWWWWW.',
    '..WWbWsssmmsssWbWW..',
    '...WWW.ssssss.WWW...',
    '....WWwwwwwwwwWW....',
    '......wwwwwwww......',
    '.......wwwwww.......',
    '........s..s........'];
  function pals(mode) {
    const nes = mode === 'nes';
    return {
      p1: { h: '#fcfcfc', v: '#f83800', b: nes ? '#0078f8' : '#5a8cff', c: '#3cbcfc', C: '#fcfcfc', W: '#fcfcfc', g: '#7c7c7c', f: '#fca044' },
      p2: { h: '#fcfcfc', v: '#000000', b: nes ? '#f878f8' : '#ff8ad8', c: '#fcc4fc', C: '#fcfcfc', W: '#fcfcfc', g: '#7c7c7c', f: '#fca044' },
      cherub: { W: '#fcfcfc', b: '#a4c8fc', g: '#f8d800', y: '#f8b800', s: '#fcd8a8', r: '#f87858', m: '#a80020', k: '#000000', w: '#e8e8fc' },
      cherubR: { W: '#f8a0a0', b: '#d83030', g: '#f83800', y: '#782020', s: '#fcd8a8', r: '#f83800', m: '#500010', k: '#c80000', w: '#a80020' },
    };
  }

  /* ---------- the rolling Earth (Axelay-style drum) ---------- */
  function makeGround(mode, W, kind) {
    const TW_ = 512, TH = 512, c = ART.cv(TW_, TH), x = c.getContext('2d'), r = TW.seeded(kind === 'dream' ? 33 : 5);
    if (kind === 'dream') {
      // the ground is made of family photographs
      x.fillStyle = '#2a2018'; x.fillRect(0, 0, TW_, TH);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
        const ph = ART.photo({ seed: i * 7 + j * 13 + 1, scene: TW.pick(['falls', 'hotel', 'yard', 'birthday', 'car', 'beach']),
          people: [{ c: '#556' }, { c: '#835' }, { child: true, c: '#258' }, { child: true, c: '#c47', missing: TW.pick(['cut', 'smear', 'burn', 'flare', 'empty']) }],
          w: 100, h: 74, date: false, tall: r() < .3 });
        x.save(); x.translate(i * 128 + 64, j * 102 + 50); x.rotate((r() - .5) * .5); x.drawImage(ph, -62, -50); x.restore();
      }
      return c;
    }
    // farmland & cloud cover seen from the edge of heaven
    const fields = mode === 'nes' ? ['#00a800', '#58d854', '#005800', '#ac7c00', '#887000'] : ['#3d7a32', '#6aa84a', '#2a5a22', '#a08040', '#7a6a2a', '#8ab060'];
    for (let j = 0; j < TH; j += 32) for (let i = 0; i < TW_; i += 32) {
      x.fillStyle = fields[(r() * fields.length) | 0]; x.fillRect(i, j, 32, 32);
      if (r() < .3) { x.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 32; k += 4) x.fillRect(i, j + k, 32, 1); }
    }
    x.fillStyle = mode === 'nes' ? '#0058f8' : '#2a5ab0';
    x.beginPath(); let rx = r() * TW_; x.moveTo(rx, 0);
    for (let j = 0; j <= TH; j += 16) { rx += (r() - .5) * 40; x.lineTo(rx, j); } x.lineTo(rx + 12, TH);
    for (let j = TH; j >= 0; j -= 16) x.lineTo(rx + 12 + Math.sin(j) * 4, j); x.fill();
    x.fillStyle = mode === 'nes' ? '#bcbcbc' : '#c8c0b0';
    for (let k = 0; k < 6; k++) { const tx = r() * TW_, ty = r() * TH; for (let q = 0; q < 14; q++) x.fillRect(tx + (r() - .5) * 30, ty + (r() - .5) * 30, 3, 3); }
    // clouds
    for (let k = 0; k < 30; k++) {
      const cx = r() * TW_, cy = r() * TH, cr = 10 + r() * 30;
      x.fillStyle = mode === 'nes' ? '#fcfcfc' : 'rgba(255,255,255,.85)';
      for (let q = 0; q < 6; q++) { x.beginPath(); x.arc(cx + (r() - .5) * cr * 2, cy + (r() - .5) * cr * .6, cr * (.4 + r() * .5), 0, 7); x.fill(); }
    }
    return c;
  }

  function drawDrum(g, tex, W, H, scroll, horizon, tint) {
    const tw = tex.width, th = tex.height;
    const R = 240;
    for (let y = horizon; y < H; y++) {
      const s = (y - horizon) / (H - horizon);       // 0 at horizon, 1 at bottom
      const sinphi = clamp(1 - s, 0, .999);
      const phi = Math.asin(sinphi);
      const v = ((scroll - R * phi * 1.6) % th + th) % th;
      const wf = .5 + .5 * Math.cos(phi);           // narrower near the horizon
      const sw = Math.min(tw, W / wf);
      g.drawImage(tex, (tw - sw) / 2, v | 0, sw, 1, 0, y, W, 1);
    }
    // haze toward the edge of heaven
    const gr = g.createLinearGradient(0, horizon, 0, horizon + (H - horizon) * .5);
    gr.addColorStop(0, tint || 'rgba(255,220,140,.9)'); gr.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = gr; g.fillRect(0, horizon, W, (H - horizon) * .5);
  }

  /* ---------- carrier names ---------- */
  // the twelve authorities and seven powers of Yaldabaoth (Apocryphon of John)
  const NAMES = ['ATHOTH', 'HARMAS', 'KALILA', 'YABEL', 'ADONAIOU', 'CAIN', 'ABEL', 'ABRISENE', 'YOBEL', 'ARMOUPIEEL', 'MELCHEIR', 'BELIAS',
    'ELOAIOU', 'ASTAPHAIOS', 'YAO', 'SABAOTH', 'ADONIN', 'SABBEDE'];

  /* =====================================================================
     create(canvas, opts)
       opts.mode: 'nes' | 'arcade' | 'dream'
       opts.script: array of [time, fn(game)]
       opts.p2: true for Tabby
       opts.onEnd(result)
     ===================================================================== */
  /* Apple ][ hi-res: six colours, pixels in pairs, colour that bleeds sideways. Everything renders as the
     8-bit game and is then crushed down to what a 1977 machine could show. */
  const APAL = [[0, 0, 0], [255, 255, 255], [20, 245, 60], [255, 68, 253], [255, 106, 60], [20, 207, 255]];
  function appleize(g, W, H, t) {
    const im = g.getImageData(0, 0, W, H), d = im.data;
    for (let y = 0; y < H; y++) {
      const blank = (y & 1) && (y % 4 === 3);
      for (let x = 0; x < W; x += 2) {
        const i = (y * W + x) * 4;
        let r = (d[i] + d[i + 4]) >> 1, gg = (d[i + 1] + d[i + 5]) >> 1, b = (d[i + 2] + d[i + 6]) >> 1;
        const lum = r * .3 + gg * .59 + b * .11;
        let c;
        if (lum < 40) c = APAL[0]; else if (lum > 200 && Math.max(r, gg, b) - Math.min(r, gg, b) < 60) c = APAL[1];
        else { let best = 1e9; c = APAL[2]; for (let k = 2; k < 6; k++) { const q = APAL[k], e = (q[0] - r) ** 2 + (q[1] - gg) ** 2 + (q[2] - b) ** 2; if (e < best) { best = e; c = q; } } }
        const f = blank ? .55 : 1;
        for (const o of [0, 4]) { d[i + o] = c[0] * f; d[i + o + 1] = c[1] * f; d[i + o + 2] = c[2] * f; }
      }
    }
    g.putImageData(im, 0, 0);
  }

  function create(canvas, opts) {
    const apple = opts.mode === 'apple';
    TW.pressed = {}; // a 'p' typed at the gate must not start the game paused
    const mode = apple ? 'nes' : opts.mode;
    const moves = Object.assign({ cling: true }, opts.moves || {});
    let W = mode === 'nes' ? 256 : 240, H = mode === 'nes' ? 240 : 320; const R = opts.full ? 2 : 1; // full: the whole window is the screen, whatever its shape, drawn twice as fine
    if (opts.full) [W, H] = shape();
    canvas.width = W * R; canvas.height = H * R;
    const g = canvas.getContext('2d', { willReadFrequently: opts.mode === 'apple' }); g.imageSmoothingEnabled = false; g.setTransform(R, 0, 0, R, 0, 0);
    fit();
    // an upright phone gets a tall field, a wide screen a wide one; past about 4:3 the sides are left alone
    function room() { const t = TW.device === 'touch', up = innerHeight > innerWidth; return [innerWidth - (t && !up ? 280 : 0), innerHeight - (t && up ? 150 : 0)]; }
    function shape() { const [w, h] = room(), a = clamp(w / h, .5, 1.78); return a < .75 ? [240, Math.round(240 / a)] : [Math.round(320 * a), 320]; }
    function fit() {
      if (opts.full) {
        const [w, h] = shape(), [rw, rh] = room(); if (w !== W || h !== H) { const ow = W, oh = H; W = w; H = h; canvas.width = W * R; canvas.height = H * R; g.imageSmoothingEnabled = false; g.setTransform(R, 0, 0, R, 0, 0); if (typeof S_ === 'object' && S_) for (const l of [S_.player ? [S_.player] : [], S_.p2 ? [S_.p2] : [], S_.enemies, S_.carriers, S_.bullets, S_.items]) for (const o of l) { o.x *= W / ow; if (o.y > H - 14) o.y = H - 14; } }
        const k = Math.min(rw / W, rh / H); canvas.style.width = W * k + 'px'; canvas.style.height = H * k + 'px'; return;
      }
      const sc = Math.max(.5, Math.min((innerWidth - (innerWidth < 700 ? 60 : 80)) / W, (innerHeight - (innerHeight < 500 ? 90 : 170)) / H)); // (flat screen only)
      canvas.style.width = (W * sc) + 'px'; canvas.style.height = (H * sc) + 'px';
    }
    addEventListener('resize', fit); addEventListener('hands', fit);

    let S_ = null; const PAL = pals(mode);
    const spr = {
      p1: [0, 1].map(f => ART.sprite(P1.map(r => f ? r.replace(/f/g, '.').replace(/\.\.\.\.\.g\.\.\.\.g/, '.....g....g') : r), PAL.p1)),
      p2: [0, 1].map(f => ART.sprite(P1, PAL.p2)),
      cherub: ART.sprite(CHERUB, PAL.cherub), cherubR: ART.sprite(CHERUB, PAL.cherubR),
    };
    const tex = opts.full ? null : makeGround(mode, W, opts.ground);
    const stars = Array.from({ length: 70 }, () => ({ x: rand(W), y: rand(H), z: rand(.2, 1) }));

    let hi = 31986; // blocked site data makes localStorage throw
    try { hi = +(localStorage.getItem('rr-hi') || hi); } catch (e) {}
    const S = {
      t: 0, frame: 0, drawn: 0, scroll: 0, running: true, paused: false, control: 1,
      score: 0, hi, lives: opts.lives || 3, credits: opts.credits == null ? 9 : opts.credits,
      player: null, p2: null, enemies: [], carriers: [], bullets: [], shots: [], fx: [], texts: [],
      dim: 0, white: 0, flash: 0, caption: '', banner: null, horizon: mode === 'nes' ? 46 : 70, shake: 0,
      script: (opts.script || []).slice().sort((a, b) => a[0] - b[0]), si: 0, flags: {}, waitFor: null,
      items: [], nova: null, title: opts.title ? 5 : 0, groundTint: null, hideHud: false, noDeath: !!opts.noDeath,
    };
    S_ = S;
    const caption = document.getElementById('game-caption');
    let waits = []; // the scripted scenes wait on S.t, so PAUSE and a hidden tab hold them
    const release = ready => { waits = waits.filter(w => !ready(w) || void w.r()); };

    function newPlayer(isP2) {
      return { x: isP2 ? W * .65 : W * .4, y: H - 40, vx: 0, vy: 0, w: 10, h: 10, isP2, alive: true, inv: 2, cling: null, cx: 0, cy: 0,
        cool: 0, jumpCool: 0, lostT: 0, snap: 0, bank: 0, pow: opts.pow || 1, gun: 'feather', bombs: 3, name: isP2 ? 'TABBY' : 'ANDY' };
    }
    S.player = newPlayer(false);
    if (opts.p2) S.p2 = newPlayer(true);

    /* ---------- spawners ---------- */
    const again = p => { const was = p.pow, gun = p.gun; Object.assign(p, newPlayer(p.isP2)); p.pow = Math.max(opts.pow || 1, was - 1); p.gun = gun; }; // you come back a little weaker
    const API = {
      S, get W() { return W; }, get H() { return H; }, g,
      cherub(x, o = {}) { S.enemies.push({ kind: 'cherub', x: x == null ? rand(20, W - 20) : x, y: -12, vx: o.vx || 0, vy: o.vy || rand(.6, 1.1), hp: o.hp || 3, t: 0, w: 18, h: 14, fire: o.fire || rand(70, 140), path: o.path || TW.pick(['sine', 'dive', 'straight']), red: o.red, score: 100 }); },
      ophan(x, o = {}) { S.enemies.push({ kind: 'ophan', x: x == null ? rand(40, W - 40) : x, y: -20, vy: .45, vx: 0, hp: o.hp || 26, t: 0, w: 26, h: 26, fire: 90, stop: o.stop || rand(50, 110), score: 800 }); },
      seraph(x, o = {}) { S.enemies.push({ kind: 'seraph', x: x == null ? W / 2 : x, y: -30, vy: .35, vx: 0, hp: o.hp || 60, t: 0, w: 34, h: 26, fire: 60, stop: o.stop || 70, score: 2000 }); },
      carrier(o = {}) {
        const w = o.w || (mode === 'nes' ? 70 : 76), h = o.h || 120;
        const c = ({ x: o.x == null ? rand(w / 2 + 13, W - w / 2 - 13) : o.x, y: -h / 2 - 4, w, h, vy: o.vy || .32, hp: o.hp || 40, max: o.hp || 40,
          name: o.name || TW.pick(NAMES), crit: 0, dead: false, plate: o.plate, special: o.special, immortal: o.immortal, onDeath: o.onDeath, onCling: o.onCling,
          windows: Array.from({ length: 8 }, () => TW.pick(['#f83800', '#0058f8', '#00a800', '#f8b800', '#a800a8'])), t: 0 });
        S.carriers.push(c); return c;
      },
      throne(o = {}) {
        S.enemies.push({ kind: 'throne', x: W / 2, y: -60, vy: .3, vx: 0, hp: o.hp || 900, max: o.hp || 900, t: 0, w: 90, h: 60, fire: 50, stop: 64, score: 50000, phase: 0 });
        S.flags.boss = true;
      },
      add(e) { S.enemies.push(Object.assign({ vx: 0, vy: 0, t: 0, fire: 80, score: 100, hp: 2, w: 16, h: 16 }, e)); return S.enemies[S.enemies.length - 1]; }, // an enemy with its own ai(e, api, dt) and draw(g, e, S)
      shot(x, y, a, spd, kind) { enemyShot(x, y, a, spd, kind); }, aim(e, spd, spread, n) { aimAt(e, spd, spread, n); }, target() { return target(); }, burst(x, y, n, col, big) { spawnFx(x, y, n, col, big); },
      item(x, y, kind) { S.items.push({ x: clamp(x, 14, W - 14), y, kind, t: 0, vx: .4 }); },
      load(script) { S.script = script.slice().sort((a, b) => a[0] - b[0]); S.si = 0; S.st = 0; S.waitFor = null; },
      step(dt) { update(dt); }, paint() { draw(); },
      say(text, ms = 3000) { if (!S.running) return; S.caption = text; caption.innerHTML = text; S.capUntil = ms ? S.t + ms / 1000 : Infinity; }, // ms 0: until replaced
      banner(text, ms = 2000, color) { S.banner = { text, until: S.t + ms / 1000, color }; },
      end(result) { if (!S.running) return; S.running = false; removeEventListener('resize', fit); removeEventListener('hands', fit); document.removeEventListener('visibilitychange', away); cancelAnimationFrame(S.raf); S.caption = ''; caption.innerHTML = ''; try { localStorage.setItem('rr-hi', S.hi | 0); } catch (e) {} release(() => true); setTimeout(() => opts.onEnd && opts.onEnd(result || {}), 30); },
      wait(pred) { S.waitFor = pred; },
      // resolves when pred() is true, after max ms of game time, or when the game ends
      until(pred, max = 20000) { return new Promise(r => { if (!S.running) return r(); waits.push({ pred, at: S.t + max / 1000, r }); }); },
      sleep(ms) { return API.until(() => false, ms); },
    };

    function spawnFx(x, y, n = 10, col, big) {
      for (let i = 0; i < n; i++) S.fx.push({ x, y, vx: rand(-1, 1) * (big ? 3 : 1.6), vy: rand(-1, 1) * (big ? 3 : 1.6), life: rand(20, big ? 60 : 36), col: col || TW.pick(['#fcfcfc', '#f8b800', '#f83800', '#fca044']), s: big ? rand(2, 5) : rand(1, 3) });
    }
    function enemyShot(x, y, ang, spd = 1.4, kind) { S.bullets.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: kind === 'big' ? 3 : 2, kind }); }
    function target() { // they all aim for you. if you're gone, they aim for her.
      const p = S.player.alive ? S.player : (S.p2 || S.player);
      return p;
    }
    function aimAt(e, spd, spread = 0, n = 1) {
      const p = target();
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      for (let i = 0; i < n; i++) enemyShot(e.x, e.y, a + (i - (n - 1) / 2) * spread, spd);
    }

    /* ---------- player control ---------- */
    function readInput(p) {
      if (p.isP2 && !opts.human2) return ai(p);
      const o = p.isP2 ? TW.Ctl.read(true) : hands, c = S.control;
      return { mx: c > .5 ? o.mx : 0, my: c > .5 ? o.my : 0, ax: o.ax, ay: o.ay, mouse: o.mouse, fire: c > .5 && o.fire, lock: c > .5 && o.lockHit, bomb: c > .5 && o.bombHit };
    }
    let hands = { mx: 0, my: 0, ax: 0, ay: 0 };
    // Tabby plays the way you remember her playing. You don't remember.
    function ai(p) {
      const o = { l: 0, r: 0, u: 0, d: 0, fire: 1, jump: 0 };
      if (S.flags.p2script) return S.flags.p2script(p, o);
      let tx = S.player.alive ? S.player.x + 30 : W / 2, ty = S.player.alive ? S.player.y : H - 50;
      const free = S.carriers.find(c => !c.dead && c.y > 30 && c.y < H - 60 && !c.crit && !(S.player.cling === c));
      if (free) { tx = free.x + (p.x < free.x ? -free.w / 2 : free.w / 2); ty = free.y + 10; }
      if (p.cling ? p.cling.crit > .6 : free && Math.abs(p.x - free.x) < free.w / 2 + 6 && Math.abs(p.y - free.y) < free.h / 2) o.lock = 1;
      if (tx < p.x - 3) o.l = 1; if (tx > p.x + 3) o.r = 1;
      if (ty < p.y - 3) o.u = 1; if (ty > p.y + 3) o.d = 1;
      return o;
    }

    function handleDead(p, dt) {
      p.lostT -= dt;
      if (p.lostT > 0 || p.gone) return;
      if (p.isP2 && !opts.human2) again(p);
      else if (S.lives > 0) { if (p.isP2) S.lives--; again(p); }
      else if (S.credits > 0 || S.noDeath) {
        S.credits = Math.max(0, S.credits - 1); S.lives = 3; S.score = S.score % 10; again(p);
        AU.sfx('coin'); API.banner(opts.continueText || 'CONTINUE', 1600);
        if (opts.onContinue) opts.onContinue(API);
      } else { API.end({ gameover: true }); }
      if (!p.isP2) dropFinger();
    }
    function dropFinger() { if (S.view === 'rear') { const q = proj(S.rp.x, S.rp.y, PZ); S.player.x = q.x; S.player.y = q.y; } }
    // the ship you could lock on to from here: you don't have to touch it, only be close
    const REACH = 30, reach = p => { if (!moves.cling || p.jumpCool > 0) return null; let b = null, bd = REACH; for (const c of S.carriers) { if (c.dead || c.crit > 1.2 || c.y + c.h / 2 < 20) continue; const d = Math.hypot(Math.max(0, Math.abs(p.x - c.x) - c.w / 2), Math.max(0, Math.abs(p.y - c.y) - c.h / 2)); if (d < bd) { bd = d; b = c; } } return b; };
    function bomb(p) {
      if (p.bombs <= 0 || S.nova) return; p.bombs--; p.inv = Math.max(p.inv, 1.6); S.nova = { x: p.x, y: p.y, t: 0 }; S.shake = 12; AU.sfx('boom'); AU.sfx('choir', .5);
    }
    function updatePlayer(p, dt) {
      if (!p.alive) { handleDead(p, dt); return; }
      const inp = readInput(p), mk = S.control < 1 && !p.isP2 ? S.control : 1;
      p.inv = Math.max(0, p.inv - dt); p.cool = Math.max(0, p.cool - dt); p.jumpCool = Math.max(0, p.jumpCool - dt); p.snap = Math.max(0, p.snap - dt * 6);
      const mx = (inp.mx != null ? inp.mx : (inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * mk, my = (inp.my != null ? inp.my : (inp.d ? 1 : 0) - (inp.u ? 1 : 0)) * mk;
      p.bank += (mx - p.bank) * .2; p.near = !p.cling && !p.isP2 ? reach(p) : null;
      if (inp.bomb) bomb(p);
      if (p.cling && (p.cling.dead || !S.carriers.includes(p.cling))) { p.cling = null; p.jumpCool = .3; }
      if (p.cling) {
        const c = p.cling; // walk about on the hull. you can't fall off it.
        p.cx = clamp(p.cx + mx * 1.3, -c.w / 2 + 6, c.w / 2 - 6); p.cy = clamp(p.cy + my * 1.3, -c.h / 2 + 8, c.h / 2 - 8);
        p.x += (c.x + p.cx - p.x) * (1 - p.snap * .85); p.y += (c.y + p.cy - p.y) * (1 - p.snap * .85);
        if (inp.lock || inp.jump) { p.cling = null; p.jumpCool = .3; p.vx = mx * 3; p.vy = my ? my * 3 : 2.2; p.inv = Math.max(p.inv, .35); AU.sfx('jump'); }
      } else {
        const n = p.isP2 && !opts.human2 ? 1.9 : 2.4, q = Math.hypot(mx, my) > 1 ? 1 / Math.hypot(mx, my) : 1; p.vx *= .82; p.vy *= .82;
        p.x = clamp(p.x + mx * n * q + p.vx, 8, W - 8); p.y = clamp(p.y + my * n * q + p.vy, opts.full ? 24 : S.horizon * .4 + 10, H - 12);
        const c = inp.lock && (p.isP2 ? reach(p) : p.near);
        if (c) { p.cling = c; p.cx = clamp(p.x - c.x, -c.w / 2 + 6, c.w / 2 - 6); p.cy = clamp(p.y - c.y, -c.h / 2 + 8, c.h / 2 - 8); p.snap = 1; p.aim = null; if (!p.isP2 || opts.human2) AU.sfx('cling'); if (c.onCling) c.onCling(p, c); }
        else if (inp.lock && !p.isP2) AU.sfx('hit', .4);
      }
      if (!inp.fire || p.cool > 0 || S.control <= .5 || S.flags.noFire) return;
      const half = p.isP2 && !opts.human2 ? .5 : 1;
      if (p.cling) { // the turret: seven barrels, and it goes where you point it. nobody pointing: it finds its own work.
        p.cool = .05; let want = -Math.PI / 2, free = true;
        if (Math.hypot(inp.ax || 0, inp.ay || 0) > .3) { want = Math.atan2(inp.ay, inp.ax); free = false; }
        else if (inp.mouse && !p.isP2) { const r = canvas.getBoundingClientRect(); if (r.width > 20) { want = Math.atan2(inp.mouse.y - r.top - p.y * r.height / H, inp.mouse.x - r.left - p.x * r.width / W); free = false; } }
        if (free) { let best = 1e9; for (const e of S.enemies) { if (e.dead || e.y < -10) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < best) { best = d; want = Math.atan2(e.y - p.y, e.x - p.x); } } }
        if (p.aim == null) p.aim = want; let da = want - p.aim; da = Math.atan2(Math.sin(da), Math.cos(da)); p.aim += da * .24; p.sweep = (p.sweep || 0) + .6;
        for (let i = 0; i < 7; i++) { const a = p.aim + (i - 3) * .125 + Math.sin(p.sweep) * .05; S.shots.push({ x: p.x + Math.cos(p.aim) * 12, y: p.y + Math.sin(p.aim) * 12, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, dmg: .8 * half, kind: 'can', p2: p.isP2 }); }
        p.muzzle = 2; if (!p.isP2 && (S.frame & 1)) AU.sfx('cannon');
      } else if (p.gun === 'light') { // straight up, and it goes through things
        p.cool = .085; const n = p.pow >= 4 ? 3 : p.pow >= 2 ? 2 : 1;
        for (let i = 0; i < n; i++) S.shots.push({ x: p.x + (i - (n - 1) / 2) * 7, y: p.y - 10, vx: 0, vy: -10, dmg: (1 + p.pow * .22) * half, kind: 'light', p2: p.isP2 });
        if (!p.isP2 && (S.frame % 2 === 0)) AU.sfx('shot');
      } else {
        p.cool = .1; const n = [2, 3, 4, 5, 7][p.pow - 1] || 2;
        for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (n < 3 ? .03 : .11); S.shots.push({ x: p.x + (i - (n - 1) / 2) * 5, y: p.y - 8, vx: Math.sin(a) * 7.4, vy: -Math.cos(a) * 7.4, dmg: .72 * half, kind: 'feather', p2: p.isP2 }); }
        if (!p.isP2 && (S.frame % 3 === 0)) AU.sfx('feather');
      }
    }

    function hurtPlayer(p) {
      if (!p.alive || p.inv > 0) return false;
      if (p.isP2 && !S.flags.p2mortal && !opts.human2) return false; // bullets pass through her. they always did.
      if (S.noDeath && !p.isP2 && S.flags.godmode) return false;
      if (p.cling && !p.isP2) p.cling.knocked = true; // off this hull by a hit, not by choice
      p.alive = false; p.lostT = 1.6; p.cling = null;
      spawnFx(p.x, p.y, 26, null, true); AU.sfx('die'); S.shake = 10;
      if (!p.isP2) S.lives--; if (opts.full && p.pow > 1) API.item(p.x, p.y - 30, p.gun);
      if (opts.onDeath) opts.onDeath(API, p);
      return true;
    }


    /* ---------- REAR VIEW: the part the cartridge could not do ----------
       There is no chip on that board that could draw this. It drew it anyway. */
    S.view = 'top'; S.r3 = []; S.r3b = []; S.r3s = []; S.rp = { x: 0, y: .55, vx: 0, vy: 0 }; S.flip = 0; S.rscroll = 0;
    API.rear = (sec, o = {}) => {
      S.view = 'rear'; S.rearEnd = S.t + sec; S.flip = 1; S.bullets = []; S.shots = []; S.enemies = [];
      S.carriers = []; S.player.cling = null; if (S.p2) S.p2.cling = null; S.rearSpawn = 1; S.rearOpts = o;
      S.rp.x = 0; S.rp.y = .55; dropFinger(); AU.sfx('reverse');
      if (o.say) API.say(o.say, 4000);
    };
    function toTop() { S.view = 'top'; S.flip = 1; S.r3 = []; S.r3b = []; S.r3s = []; AU.sfx('reverse'); S.player.x = W / 2; S.player.y = H - 40; dropFinger(); if (opts.onTop) opts.onTop(API); }
    const RF = () => W * 1.1, RCY = () => H * .38, PZ = 2.4;
    function cam() { return { x: S.rp.x * .3, y: S.rp.y * .1 }; }
    function proj(x, y, z) { const c = cam(), sc = RF() / Math.max(z, .4); return { x: W / 2 + (x - c.x) * sc, y: RCY() + (y - c.y) * sc, s: sc }; }

    function updateRear(dt) {
      const p = S.player, rp = S.rp;
      S.rscroll += 70 * dt;
      if (S.t > S.rearEnd && !S.r3.some(e => e.kind === 'eye')) { toTop(); return; }
      if (!p.alive) handleDead(p, dt);
      const inp = readInput(p);
      p.inv = Math.max(0, p.inv - dt); p.cool = Math.max(0, p.cool - dt);
      const mx = inp.mx, my = inp.my;
      rp.vx = rp.vx * .86 + mx * .011; rp.vy = rp.vy * .86 + my * .011;
      rp.x = clamp(rp.x + rp.vx, -1.1, 1.1); rp.y = clamp(rp.y + rp.vy, -.6, .95);
      const pp = proj(rp.x, rp.y, PZ); p.x = pp.x; p.y = pp.y;
      // spawns
      S.rearSpawn -= dt;
      if (S.t < S.rearEnd - 3 && S.rearSpawn <= 0) {
        S.rearSpawn = rand(.3, .75);
        const k = Math.random();
        if (k < .35) S.r3.push({ kind: 'pillar', x: rand(-1.6, 1.6), y: 0, z: 95, r: .16 });
        else if (k < .52) S.r3.push({ kind: 'ring', x: rand(-.7, .7), y: rand(-.45, .5), z: 95, r: .32 });
        else { const n = 2 + ((Math.random() * 4) | 0), bx = rand(-.7, .7), by = rand(-.5, .4);
          for (let i = 0; i < n; i++) S.r3.push({ kind: 'eye', x: bx + (i - n / 2) * .22, y: by + Math.sin(i) * .1, z: 95 + i * 7, r: .15, hp: 3, fire: rand(30, 90), t: rand(6) }); }
      }
      for (const e of S.r3) {
        e.z -= 48 * dt;
        if (e.kind === 'eye') {
          e.t += dt; e.x += Math.sin(e.t * 2) * .006; e.y += Math.cos(e.t * 1.6) * .004;
          e.fire -= 1;
          if (e.fire <= 0 && e.z > 18 && p.alive) { e.fire = rand(80, 150); const T = 1.5;
            S.r3b.push({ x: e.x, y: e.y, z: e.z, vx: (rp.x - e.x) / T, vy: (rp.y - e.y) / T, vz: (PZ - e.z) / T }); }
        }
        if (e.z < PZ + .6 && e.z > PZ - .6 && !e.passed && p.alive) {
          const dx = Math.abs(e.x - rp.x), dy = Math.abs(e.y - rp.y);
          if (e.kind === 'pillar' && dx < e.r + .07) { e.passed = true; hurtPlayer(p); }
          else if (e.kind === 'ring' && Math.hypot(dx, dy) < e.r) { e.passed = true; S.score += 500; AU.sfx('pickup'); spawnFx(p.x, p.y, 10, '#f8b800'); }
          else if (e.kind === 'eye' && Math.hypot(dx, dy) < e.r + .06) { e.passed = true; hurtPlayer(p); }
        }
      }
      S.r3 = S.r3.filter(e => e.z > .6 && !e.dead);
      for (const b of S.r3b) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        if (b.z <= PZ + .2 && !b.done) { b.done = true; if (Math.hypot(b.x - rp.x, b.y - rp.y) < .09 && p.alive) hurtPlayer(p); }
      }
      S.r3b = S.r3b.filter(b => b.z > PZ - 1.4);
      if (inp.fire && p.cool <= 0 && p.alive) { p.cool = .07; S.r3s.push({ x: rp.x - .06, y: rp.y + .02, z: PZ }, { x: rp.x + .06, y: rp.y + .02, z: PZ }); AU.sfx('cannon'); }
      for (const s of S.r3s) {
        s.z += 110 * dt;
        for (const e of S.r3) if (e.kind === 'eye' && !e.dead && Math.abs(s.z - e.z) < 5 && Math.hypot(s.x - e.x, s.y - e.y) < e.r) {
          s.dead = true; e.hp--; if (e.hp <= 0) { e.dead = true; S.score += 300; const q = proj(e.x, e.y, e.z); spawnFx(q.x, q.y, 14); AU.sfx('pop'); }
        }
      }
      S.r3s = S.r3s.filter(s => !s.dead && s.z < 100);
    }

    function drawRear() {
      const rp = S.rp, c = cam(), F = RF(), cy = RCY();
      g.save();
      g.translate(W / 2, H / 2); g.rotate(-rp.vx * 5); g.translate(-W / 2, -H / 2);
      // sky: the gate of the Pleroma, always on the horizon, never closer
      const sky = g.createLinearGradient(0, -40, 0, cy);
      sky.addColorStop(0, '#000'); sky.addColorStop(1, mode === 'dream' ? '#fff8e8' : '#f8b800');
      g.fillStyle = sky; g.fillRect(-60, -60, W + 120, cy + 60);
      for (const st of stars) { g.fillStyle = '#fcfcfc'; g.fillRect(st.x, st.y * .4, 1, 1); }
      g.strokeStyle = '#fcfcfc'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(W / 2 - c.x * 20, cy - 14, 22 + k * 7 + Math.sin(S.t * 2 + k) * 2, 6 + k * 2, 0, 0, 7); g.stroke(); }
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(W / 2 - c.x * 20, cy - 14, 9, 5, 0, 0, 7); g.fill();
      g.fillStyle = '#000'; g.beginPath(); g.arc(W / 2 - c.x * 20, cy - 14, 2.5, 0, 7); g.fill();
      // mode 7 floor
      const tw = tex.width, th = tex.height, Y0 = 1.1 - c.y;
      for (let y = Math.ceil(cy) + 1; y < H + 40; y++) {
        const z = Y0 * F / (y - cy);
        const v = (((S.rscroll * 2 + z * 26) % th) + th) % th;
        const sw = clamp(W * z / F * 26, 4, tw);
        const u = clamp(tw / 2 + c.x * 26 - sw / 2, 0, tw - sw);
        g.drawImage(tex, u, v | 0, sw, 1, -40, y, W + 80, 1);
      }
      const hz = g.createLinearGradient(0, cy, 0, cy + 40);
      hz.addColorStop(0, mode === 'dream' ? 'rgba(255,250,235,1)' : 'rgba(248,184,0,1)'); hz.addColorStop(1, 'rgba(248,184,0,0)');
      g.fillStyle = hz; g.fillRect(-60, cy, W + 120, 40);
      // things in the distance coming closer
      const all = S.r3.map(e => ({ e, z: e.z })).concat(S.r3b.map(b => ({ b, z: b.z }))).concat(S.r3s.map(s => ({ s, z: s.z })));
      all.sort((a, b) => b.z - a.z);
      for (const it of all) {
        if (it.e) {
          const e = it.e, q = proj(e.x, e.y, e.z), fog = clamp(1 - e.z / 95, 0, 1);
          g.globalAlpha = fog;
          if (e.kind === 'pillar') {
            const top = proj(e.x, -4, e.z), bot = proj(e.x, 1.1, e.z), w = Math.max(1, e.r * q.s);
            g.fillStyle = '#ac7c00'; g.fillRect(q.x - w, top.y, w * 2, bot.y - top.y);
            g.fillStyle = '#f8b800'; g.fillRect(q.x - w * .6, top.y, w * .5, bot.y - top.y);
            for (let k = 0; k < 6; k++) { const yy = proj(e.x, -3.5 + k * .8, e.z).y; g.fillStyle = '#fcfcfc'; g.fillRect(q.x - w * .3, yy, w * .6, Math.max(1, w * .3)); }
          } else if (e.kind === 'ring') {
            g.strokeStyle = '#f8b800'; g.lineWidth = Math.max(1, q.s * .04);
            g.beginPath(); g.ellipse(q.x, q.y, e.r * q.s, e.r * q.s, S.t, 0, 7); g.stroke();
            for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + S.t; g.fillStyle = '#fcfcfc'; const ex = q.x + Math.cos(a) * e.r * q.s, ey = q.y + Math.sin(a) * e.r * q.s, es = Math.max(1, q.s * .03); g.fillRect(ex - es, ey - es / 2, es * 2, es); }
          } else {
            const sz = e.r * q.s * 2;
            g.drawImage(spr.cherub, q.x - sz / 2, q.y - sz * .42, sz, sz * .84);
          }
          g.globalAlpha = 1;
        } else if (it.b) {
          const q = proj(it.b.x, it.b.y, it.b.z), r = Math.max(1, .045 * q.s);
          g.fillStyle = (S.frame & 4) ? '#f83800' : '#fcfcfc'; g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill();
        } else {
          const q = proj(it.s.x, it.s.y, it.s.z), r = Math.max(1, .03 * q.s);
          g.fillStyle = '#3cbcfc'; g.fillRect(q.x - r / 2, q.y - r * 2, r, r * 3);
        }
      }
      // the Winged Avenger, from behind, the way you never saw it on that TV
      const p = S.player;
      if (p.alive && !(p.inv > 0 && (S.frame & 2))) {
        g.save(); g.translate(p.x, p.y); g.rotate(rp.vx * 7); g.scale(2.6, 2.6);
        g.drawImage(spr.p1[(S.frame >> 2) & 1], -8, -7);
        g.restore();
      }
      for (const f of S.fx) { g.fillStyle = f.col; g.fillRect(f.x, f.y, f.s, f.s); }
      g.restore();
    }

    function kill(e) {
      if (e.dead) return; e.dead = true; S.score += e.score; const big = e.boss || e.kind === 'throne'; spawnFx(e.x, e.y, big ? 120 : 16, null, e.kind !== 'cherub');
      for (let i = 0; i < (big ? 40 : 7); i++) S.fx.push({ x: e.x + rand(-e.w, e.w) * .3, y: e.y, vx: rand(-1.4, 1.4), vy: rand(-.6, .8), life: rand(50, 90), col: i % 3 ? '#fcfcfc' : '#f83800', s: 3, feather: 1 }); // feathers
      AU.sfx(e.score <= 200 ? 'pop' : 'boom'); if (big) { S.flags.boss = false; S.flags.bossDead = true; S.flash = 1; S.shake = 20; S.bullets = []; }
      if (e.drop) API.item(e.x, e.y, e.drop); if (e.onDeath) e.onDeath(API, e);
    }

    /* ---------- update ---------- */
    function update(dt) {
      S.t += dt; S.frame++; { const was = hands.pauseHit; hands = TW.Ctl.read(); hands.pauseHit = hands.pauseHit || was; }
      if (S.nova) { const n = S.nova; n.t += dt; if (n.t > .25 && !n.hit) { n.hit = 1; S.bullets = []; for (const e of S.enemies) { e.hp -= e.boss ? 45 : 30; e.flash = 4; if (e.hp <= 0) kill(e); } } if (n.t < .9) S.bullets = S.bullets.filter(b => Math.hypot(b.x - n.x, b.y - n.y) > n.t * 500); else S.nova = null; }
      // muzzle and hit flashes last so many steps, however often the picture is drawn
      for (const p of [S.player, S.p2]) if (p && p.muzzle > 0) p.muzzle--;
      for (const c of S.carriers) if (c.hit > 0) c.hit--;
      for (const e of S.enemies) if (e.flash > 0) e.flash--;
      if (S.caption && S.t >= S.capUntil) caption.innerHTML = S.caption = ''; // on game time, so PAUSE keeps it up
      release(w => w.pred() || S.t >= w.at);
      S.scroll += (mode === 'nes' ? 38 : 46) * dt * (S.flags.scrollMul == null ? 1 : S.flags.scrollMul);
      // script
      if (S.waitFor) { if (S.waitFor(API)) S.waitFor = null; else S.scriptHold = (S.scriptHold || 0) + dt; }
      if (!S.waitFor) {
        S.st = (S.st || 0) + dt;
        while (S.si < S.script.length && S.script[S.si][0] <= S.st) { const fn = S.script[S.si++][1]; fn(API); if (S.waitFor) break; }
      }
      S.flip = Math.max(0, S.flip - dt * 1.4);
      if (S.view === 'rear') {
        updateRear(dt);
        for (const f of S.fx) { f.x += f.vx; f.y += f.vy; f.life--; }
        S.fx = S.fx.filter(f => f.life > 0);
        S.shake = Math.max(0, S.shake - 1); S.flash = Math.max(0, S.flash - dt * 2);
        if (S.score > S.hi) S.hi = S.score;
        if (opts.onUpdate) opts.onUpdate(API, dt);
        return;
      }
      for (const s of stars) { s.y += s.z * .3; if (s.y > S.horizon + 20) { s.y = 0; s.x = rand(W); } }
      updatePlayer(S.player, dt);
      if (S.p2) updatePlayer(S.p2, dt);

      // carriers: the great golden ships
      for (const c of S.carriers) {
        if (c.frozen) continue;
        c.t += dt; c.y += c.vy * (S.flags.scrollMul == null ? 1 : S.flags.scrollMul);
        if (c.hp <= c.max * .22 && !c.crit && !c.immortal) { c.crit = .001; }
        if (c.crit) {
          c.crit += dt;
          if ((S.frame & 3) === 0) AU.sfx('alarm');
          if (c.crit > 2.1) {
            c.dead = true; spawnFx(c.x, c.y, 60, null, true); AU.sfx('boom'); S.shake = 14; S.flash = .5;
            for (const p of [S.player, S.p2]) if (p && p.cling === c) { p.cling = null; hurtPlayer(p); }
            if (c.onDeath) c.onDeath(API);
          }
        }
      }
      for (const c of S.carriers) if (c.y >= H + c.h) c.dead = true; // scrolled away: let anyone still holding on go
      S.carriers = S.carriers.filter(c => !c.dead);

      for (const c of S.carriers) if (c.guns && !c.crit && S.player.cling !== c && !(S.p2 && S.p2.cling === c) && c.y > 0 && c.y < H * .6) { c.gt = (c.gt == null ? 60 : c.gt) - 1; if (c.gt <= 0) { c.gt = c.guns; for (const sx of [-1, 1]) aimAt({ x: c.x + sx * c.w * .4, y: c.y + c.h * .2 }, 1.5); } }
      for (const q of S.items) { q.t += dt; q.y += .42; q.x += q.vx; if (q.x < 12 || q.x > W - 12) q.vx *= -1; if (q.kind !== 'bomb' && q.t % 6 < dt) q.kind = q.kind === 'light' ? 'feather' : 'light';
        for (const p of [S.player, S.p2]) if (p && p.alive && !q.dead && Math.hypot(p.x - q.x, p.y - q.y) < 17) { q.dead = true; S.score += 1000; AU.sfx('pickup'); if (q.kind === 'bomb') p.bombs = Math.min(6, p.bombs + 1); else { if (p.gun === q.kind || p.pow < 2) p.pow = Math.min(5, p.pow + 1); p.gun = q.kind; } } }
      S.items = S.items.filter(q => !q.dead && q.y < H + 12);
      // enemies
      for (const e of S.enemies) {
        e.t += dt;
        if (e.ai) e.ai(e, API, dt);
        else if (e.kind === 'cherub') {
          if (e.path === 'sine') { e.x += Math.sin(e.t * 2) * 1.1; e.y += e.vy; }
          else if (e.path === 'dive') { const p = target(); e.y += e.vy * (e.t > 1.4 ? 2.2 : .6); if (e.t > 1.2 && e.t < 1.4) e.vx = Math.sign(p.x - e.x) * .9; e.x += e.vx; }
          else { e.y += e.vy; e.x += e.vx; }
          e.fire -= 1; if (e.fire <= 0 && e.y < H * .7) { aimAt(e, mode === 'nes' ? 1.5 : 1.8); e.fire = rand(80, 150); }
        } else if (e.kind === 'ophan') {
          if (e.y < e.stop) e.y += e.vy; else e.x += Math.sin(e.t) * .4;
          e.fire -= 1; if (e.fire <= 0) { const n = 10; for (let i = 0; i < n; i++) enemyShot(e.x, e.y, i / n * Math.PI * 2 + e.t, 1.1); aimAt(e, 1.6); e.fire = 95; }
          if (e.t > 18) e.y += 1;
        } else if (e.kind === 'seraph') {
          if (e.y < e.stop) e.y += e.vy; else e.x = W / 2 + Math.sin(e.t * .6) * (W * .3);
          e.fire -= 1; if (e.fire <= 0) { aimAt(e, 1.6, .22, 5); e.fire = 70; }
          if (e.t > 22) e.y += 1;
        } else if (e.kind === 'throne') {
          if (e.y < e.stop) e.y += e.vy; else e.x = W / 2 + Math.sin(e.t * .4) * 30;
          e.fire -= 1;
          const ph = e.hp < e.max * .4 ? 2 : e.hp < e.max * .7 ? 1 : 0;
          if (e.fire <= 0) {
            if (ph === 0) { aimAt(e, 1.6, .18, 5); e.fire = 55; }
            else if (ph === 1) { for (let i = 0; i < 16; i++) enemyShot(e.x, e.y + 10, i / 16 * Math.PI * 2 + e.t * .5, 1.2); aimAt(e, 2, .1, 3); e.fire = 60; }
            else { for (let i = 0; i < 7; i++) enemyShot(e.x + (i - 3) * 10, e.y + 20, Math.PI / 2 + Math.sin(e.t * 3 + i) * .6, 1.6, 'big'); aimAt(e, 2.2); e.fire = 34; }
          }
          if (Math.random() < .006 + ph * .004) API.cherub(rand(20, W - 20), { path: 'dive' });
        }
      }

      // player shots
      for (const s of S.shots) {
        s.x += s.vx; s.y += s.vy;
        for (const e of S.enemies) {
          if (e.dead) continue;
          if (Math.abs(s.x - e.x) < e.w / 2 && Math.abs(s.y - e.y) < e.h / 2) {
            if (e.shut) { s.dead = true; if ((S.frame & 7) === 0) AU.sfx('hit', .3); break; }
            if (s.through === e) continue; e.hp -= s.dmg; if (s.kind === 'light' && !e.boss) s.through = e; else s.dead = true; e.flash = 2;
            if (opts.full && s.dead) S.fx.push({ x: s.x, y: s.y, vx: rand(-1, 1), vy: rand(0, 1.4), life: 8, col: '#fff2c0', s: 2 });
            if (e.hp <= 0) {
              kill(e);
            } else if ((S.frame & 3) === 0) AU.sfx('hit', .5);
            break;
          }
        }
      }
      S.shots = S.shots.filter(s => !s.dead && s.y > -10 && s.y < H + 10 && s.x > -10 && s.x < W + 10);
      S.enemies = S.enemies.filter(e => !e.dead && !e.gone && e.y < H + 50);

      // enemy bullets: aimed at you, landing on the ship that holds you
      for (const b of S.bullets) {
        b.x += b.vx; b.y += b.vy;
        let hitShip = false;
        for (const c of S.carriers) {
          if (c.dead) continue;
          const holding = (S.player.cling === c) || (S.p2 && S.p2.cling === c);
          if (!holding) continue;
          if (Math.abs(b.x - c.x) < c.w / 2 && Math.abs(b.y - c.y) < c.h / 2) {
            // the bullet was meant for you. the ship takes it instead.
            const p = S.player.cling === c ? S.player : S.p2;
            if (Math.hypot(b.x - p.x, b.y - p.y) > 7) { if (!c.immortal) c.hp -= 1; b.dead = true; hitShip = true; spawnFx(b.x, b.y, 3, '#f8b800'); c.hit = 2; }
            break;
          }
        }
        if (hitShip) continue;
        for (const p of [S.player, S.p2]) {
          if (!p || !p.alive) continue;
          const d = Math.hypot(b.x - p.x, b.y - p.y);
          if (d < 3 + b.r) { if (hurtPlayer(p)) b.dead = true; }
        }
      }
      S.bullets = S.bullets.filter(b => !b.dead && b.y > -10 && b.y < H + 10 && b.x > -10 && b.x < W + 10);
      // collisions with bodies
      for (const e of S.enemies) if (!e.ghost) for (const p of [S.player, S.p2]) if (p && p.alive && !p.cling && Math.abs(p.x - e.x) < e.w / 2 && Math.abs(p.y - e.y) < e.h / 2) hurtPlayer(p);

      for (const f of S.fx) { f.x += f.vx; f.y += f.vy; f.life--; }
      S.fx = S.fx.filter(f => f.life > 0);
      S.shake = Math.max(0, S.shake - 1); S.flash = Math.max(0, S.flash - dt * 2);
      if (S.score > S.hi) S.hi = S.score;
      if (opts.onUpdate) opts.onUpdate(API, dt);
    }

    /* ---------- render ---------- */
    function draw() {
      if (S.view === 'rear') { drawRear(); post(); return; }
      g.save();
      if (S.shake) g.translate((Math.random() - .5) * S.shake, (Math.random() - .5) * S.shake);
      if (opts.ground2) opts.ground2(g, API); else {
      // the sky above the sky
      g.fillStyle = mode === 'dream' ? '#0a0604' : '#000'; g.fillRect(-10, -10, W + 20, H + 20);
      for (const s of stars) {
        g.fillStyle = s.z > .7 ? '#fcfcfc' : '#7c7c7c'; g.fillRect(s.x | 0, s.y | 0, 1, 1);
      }
      // gate of heaven glow at the very top
      const gr = g.createLinearGradient(0, 0, 0, S.horizon);
      gr.addColorStop(0, mode === 'dream' ? 'rgba(255,255,255,.25)' : 'rgba(248,184,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, S.horizon);
      drawDrum(g, tex, W, H, S.scroll, S.horizon, S.groundTint);
      if (mode === 'arcade') { // parallax cloud layer
        g.globalAlpha = .35; g.fillStyle = '#fff';
        for (let i = 0; i < 6; i++) { const y = ((S.scroll * 1.7 + i * 70) % (H + 60)) - 30; g.beginPath(); g.ellipse((i * 97) % W, y, 40, 10, 0, 0, 7); g.fill(); }
        g.globalAlpha = 1;
      }
      }
      // carriers
      for (const c of S.carriers) if (opts.ark) opts.ark(g, c, API); else drawCarrier(c);
      if (S.player.near && S.player.alive) { const p = S.player, c = p.near, x = clamp(p.x, c.x - c.w / 2, c.x + c.w / 2), y = clamp(p.y, c.y - c.h / 2, c.y + c.h / 2), q = 9 + Math.sin(S.t * 12) * 1.5; g.strokeStyle = '#7cf8ff'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, y, q, i * 1.571 + .35, i * 1.571 + 1.2); g.stroke(); } txt('LOCK', x, y - 14, '#7cf8ff', 'center'); }
      // enemies
      for (const e of S.enemies) drawEnemy(e);
      for (const q of S.items) { const c = { feather: '#f83828', light: '#38a8f8', bomb: '#f8d020' }[q.kind]; g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x, q.y, 8.5 + Math.sin(q.t * 6), 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(q.x, q.y, 7, 0, 7); g.fill(); txt(q.kind === 'bomb' ? 'B' : q.kind === 'light' ? 'L' : 'F', q.x, q.y + 3, '#fff', 'center', 9); }
      // shots
      for (const s of S.shots) {
        if (opts.full && s.kind !== 'light') { const a = Math.atan2(s.vy, s.vx), can = s.kind === 'can'; g.save(); g.translate(s.x, s.y); g.rotate(a); g.fillStyle = s.p2 ? 'rgba(170,110,255,.5)' : can ? 'rgba(255,190,60,.5)' : 'rgba(255,90,30,.5)'; g.beginPath(); g.ellipse(-2, 0, 9, 3.2, 0, 0, 7); g.fill(); g.fillStyle = s.p2 ? '#e8d0ff' : can ? '#fff6c8' : '#ffd890'; g.beginPath(); g.ellipse(0, 0, 6, 1.5, 0, 0, 7); g.fill(); g.restore(); continue; }
        if (s.kind === 'light') { g.fillStyle = s.p2 ? '#f8a0ff' : '#58c8ff'; g.fillRect(s.x - 2, s.y - 9, 4, 18); g.fillStyle = '#fff'; g.fillRect(s.x - .8, s.y - 9, 1.6, 18); continue; }
        if (s.kind === 'can') {
          const l = 1 / Math.hypot(s.vx, s.vy);
          g.strokeStyle = s.p2 ? '#f878f8' : '#3cbcfc'; g.lineWidth = 3; g.beginPath(); g.moveTo(s.x - s.vx * l * 7, s.y - s.vy * l * 7); g.lineTo(s.x, s.y); g.stroke();
          g.strokeStyle = s.p2 ? '#fcc4fc' : '#fcfcfc'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s.x - s.vx * l * 5, s.y - s.vy * l * 5); g.lineTo(s.x + s.vx * l * 2, s.y + s.vy * l * 2); g.stroke();
        }
        else { g.fillStyle = '#fcfcfc'; g.fillRect(s.x - 1, s.y - 3, 3, 5); g.fillStyle = '#bcbcbc'; g.fillRect(s.x - 2, s.y, 1, 3); g.fillRect(s.x + 2, s.y, 1, 3); }
      }
      // players
      for (const p of [S.p2, S.player]) if (p && p.alive && !p.hidden) drawPlayer(p);
      // enemy bullets — NES flicker when there are too many
      let n = 0;
      for (const b of S.bullets) {
        n++; if (opts.full) { const r = b.r + 1.6; g.fillStyle = '#2a0010'; g.beginPath(); g.arc(b.x, b.y, r + 1, 0, 7); g.fill(); g.fillStyle = b.kind === 'big' ? '#ff9a20' : '#ff3058'; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, r * .5, 0, 7); g.fill(); continue; }
        if (mode === 'nes' && S.bullets.length > 24 && ((n + S.drawn) & 1)) continue;
        g.fillStyle = (S.frame & 4) ? '#f83800' : '#fcfcfc';
        g.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        g.fillStyle = '#f8b800'; g.fillRect(b.x - 1, b.y - 1, 2, 2);
      }
      for (const f of S.fx) { g.fillStyle = f.col; if (opts.full) { g.globalAlpha = Math.min(1, f.life / 18); g.beginPath(); if (f.feather) g.ellipse(f.x, f.y, f.s * 1.5, f.s * .5, f.life * .09, 0, 7); else g.arc(f.x, f.y, f.s * .8, 0, 7); g.fill(); g.globalAlpha = 1; } else g.fillRect(f.x, f.y, f.s, f.s); }
      if (S.nova) { const n = S.nova, r = n.t * 480; g.strokeStyle = `rgba(255,240,200,${1 - n.t})`; g.lineWidth = 14 * (1 - n.t) + 2; g.beginPath(); g.arc(n.x, n.y, r, 0, 7); g.stroke(); g.fillStyle = `rgba(255,120,40,${.35 * (1 - n.t)})`; g.fill(); }
      g.restore();

      post();
    }
    function post() {
      if (opts.ru) glow();
      if (apple) appleize(g, W, H, S.t);
      if (opts.onDraw) opts.onDraw(API, g);
      if (!S.hideHud) drawHud();
      if (S.banner && S.t < S.banner.until) {
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, H / 2 - 14, W, 26);
        txt(S.banner.text, W / 2, H / 2 + 3, S.banner.color || '#fcfcfc', 'center');
      }
      if (S.flash) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
      if (S.dim) { g.fillStyle = `rgba(0,0,0,${S.dim})`; g.fillRect(0, 0, W, H); }
      if (S.white) { g.fillStyle = `rgba(255,250,235,${S.white})`; g.fillRect(0, 0, W, H); }
      if (S.flip > 0) { // the picture tears when the view changes
        for (let i = 0; i < 26; i++) { const y = Math.random() * H, h = 1 + Math.random() * 8; g.drawImage(canvas, 0, y * R, W * R, h * R, (Math.random() - .5) * 60 * S.flip, y, W, h); }
        g.fillStyle = `rgba(255,255,255,${S.flip * .4})`; for (let i = 0; i < 300 * S.flip; i++) g.fillRect(Math.random() * W, Math.random() * H, 2, 1);
      }
    }

    function txt(s, x, y, col = '#fcfcfc', align = 'left', size = 8) {
      g.font = `${size}px "Courier New", monospace`; g.textAlign = align; g.fillStyle = '#000';
      g.fillText(s, x + 1, y + 1); g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left';
    }
    // the board in the black cabinet is the same game with more light in it
    const lit = document.createElement('canvas'); lit.width = W >> 2; lit.height = H >> 2;
    function glow() {
      const l = lit.getContext('2d'); l.globalCompositeOperation = 'copy'; l.drawImage(canvas, 0, 0, W * R, H * R, 0, 0, lit.width, lit.height); l.globalCompositeOperation = 'multiply'; l.drawImage(lit, 0, 0); // only what is already bright
      g.save(); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .18; g.drawImage(lit, 0, 0, W, H);
      g.globalAlpha = .05; g.fillStyle = '#ffe2a0'; for (let i = 0; i < 5; i++) { const x = W * (i / 4) + Math.sin(S.t * .25 + i * 2) * 26; g.beginPath(); g.moveTo(x - 4, -4); g.lineTo(x + 8, -4); g.lineTo(x + 62, H); g.lineTo(x - 14, H); g.fill(); }
      g.restore();
    }
    const RU = { '1P ': '1 \u0418\u0413\u0420 ', 'HI ': '\u0420\u0415\u041a ', '2P': '2 \u0418\u0413\u0420', CANNON: '\u041f\u0423\u0428\u041a\u0410', 'CREDIT ': '\u041a\u0420\u0415\u0414\u0418\u0422 ', PAUSE: '\u041f\u0410\u0423\u0417\u0410' }, L = s => opts.ru ? RU[s] || s : s;
    function pad6(n) { return String(Math.floor(n)).padStart(6, '0'); }
    function drawHud() {
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, 12);
      txt(L('1P ') + pad6(S.score), 9, 10, '#fcfcfc');
      txt(L('HI ') + pad6(S.hi), W / 2, 9, '#f8b800', 'center');
      if (S.p2 || S.flags.p2label) txt((S.flags.p2label || L('2P')) + (S.p2 && S.p2.gone ? ' ------' : ' ' + pad6(S.score * .7 + 1986)), W - 9, 10, '#f878f8', 'right');
      // lives as little wings
      for (let i = 0; i < Math.max(0, S.lives); i++) { g.fillStyle = '#fcfcfc'; g.fillRect(4 + i * 9, H - 9, 3, 2); g.fillRect(8 + i * 9, H - 9, 3, 2); g.fillRect(6 + i * 9, H - 10, 2, 4); }
      const p = S.player;
      if (opts.full) { for (let i = 0; i < p.bombs; i++) { g.fillStyle = '#f8d020'; g.beginPath(); g.arc(8 + i * 9, H - 17, 3, 0, 7); g.fill(); } for (let i = 0; i < 5; i++) { g.fillStyle = i < p.pow ? p.gun === 'light' ? '#38a8f8' : '#f83828' : 'rgba(255,255,255,.18)'; g.fillRect(W - 8 - (5 - i) * 7, H - 9, 5, 4); } }
      if (p.cling && p.cling.crit) txt('LET GO', p.x, p.y + 20, (S.frame & 4) ? '#f83800' : '#fcfcfc', 'center', 9);
      if (p.cling) txt(L('CANNON'), W / 2, H - 4, (S.frame & 8) ? '#f8b800' : '#fcfcfc', 'center');
      if (S.credits != null && mode === 'arcade') txt(L('CREDIT ') + S.credits, opts.full ? W - 4 : 4, H - 14, '#7c7c7c', opts.full ? 'right' : 'left');
      // boss bar
      const b = S.enemies.find(e => e.kind === 'throne' || e.boss);
      if (b) { if (b.name) txt(b.name, W / 2, 28, '#f8e0a0', 'center'); g.fillStyle = '#400'; g.fillRect(20, 16, W - 40, 3); g.fillStyle = '#f8b800'; g.fillRect(20, 16, (W - 40) * b.hp / b.max, 3); }
    }

    function drawPlayer(p) {
      if (p.inv > 0 && (S.frame & 2)) return;
      if (opts.angel) return opts.angel(g, p, API);
      const sp = p.isP2 ? spr.p2[0] : spr.p1[(S.frame >> 2) & 1];
      if (p.cling) { // braced against the hull, the turret bolted through her hands
        g.save(); g.translate(p.x, p.y); g.rotate(p.cx < 0 ? -.25 : .25); g.drawImage(sp, -8, -7); g.restore();
        const a = p.aim == null ? -Math.PI / 2 : p.aim;
        g.save(); g.translate(p.x, p.y); g.rotate(a + Math.PI / 2);
        g.fillStyle = '#7c7c7c'; g.fillRect(-2, -13, 4, 10); g.fillStyle = '#bcbcbc'; g.fillRect(-1, -13, 1, 10);
        g.fillStyle = '#f8b800'; g.fillRect(-3, -4, 6, 3);
        if (p.muzzle > 0) { g.fillStyle = (S.drawn & 1) ? '#fcfcfc' : '#fca044'; g.beginPath(); g.arc(0, -15, 3 + (S.drawn & 1) * 2, 0, 7); g.fill(); }
        g.restore();
      } else g.drawImage(sp, (p.x - 8) | 0, (p.y - 7) | 0);
      if (!p.isP2) { g.fillStyle = (S.frame & 4) ? '#fcfcfc' : '#f83800'; g.fillRect((p.x - 1) | 0, (p.y - 1) | 0, 2, 2); } // your heart: the only part they can hit
      g.strokeStyle = '#f8b800'; g.beginPath(); g.ellipse(p.x, p.y - 10, 4, 1.2, 0, 0, 7); g.stroke();
      if (p.isP2 && S.flags.p2tag) txt(S.flags.p2tag, p.x, p.y + 16, '#f878f8', 'center');
    }

    function drawCarrier(c) {
      const x = c.x - c.w / 2, y = c.y - c.h / 2;
      const flashing = c.crit && ((S.frame >> 1) & 1);
      const gold = flashing ? '#fcfcfc' : (c.hit ? '#fcfcfc' : (mode === 'nes' ? '#f8b800' : '#d8a830'));
      const dark = flashing ? '#f83800' : (mode === 'nes' ? '#ac7c00' : '#8a6418');
      // spires
      g.fillStyle = dark;
      for (let i = 0; i < 3; i++) { const sx = x + c.w * (.2 + i * .3); g.beginPath(); g.moveTo(sx - 6, y + 14); g.lineTo(sx, y - 10 - (i === 1 ? 10 : 0)); g.lineTo(sx + 6, y + 14); g.fill(); }
      // a cross on every spire: it is a cathedral, and it flies
      g.fillStyle = gold;
      for (let i = 0; i < 3; i++) { const sx = x + c.w * (.2 + i * .3), sy = y - 18 - (i === 1 ? 10 : 0); g.fillRect(sx - 1, sy, 2, 10); g.fillRect(sx - 3, sy + 3, 6, 2); }
      // hull
      g.fillStyle = gold; g.fillRect(x, y + 10, c.w, c.h - 20);
      g.beginPath(); g.moveTo(x, y + c.h - 10); g.lineTo(c.x, y + c.h + 8); g.lineTo(x + c.w, y + c.h - 10); g.fill();
      g.fillStyle = dark; g.fillRect(x + 3, y + 14, c.w - 6, 2); g.fillRect(x + 3, y + c.h - 16, c.w - 6, 2);
      for (let k = 0; k < 6; k++) g.fillRect(x + 2, y + 20 + k * 14, 2, 8), g.fillRect(x + c.w - 4, y + 20 + k * 14, 2, 8);
      // stained glass
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
        const wx = x + 10 + j * (c.w - 26), wy = y + 24 + i * 18;
        g.fillStyle = flashing ? '#fcfcfc' : c.windows[i * 2 + j];
        g.fillRect(wx, wy + 3, 6, 9); g.fillRect(wx + 1, wy + 1, 4, 2);
      }
      // rose window / eye
      g.fillStyle = flashing ? '#f83800' : '#fcfcfc'; g.beginPath(); g.arc(c.x, y + c.h * .55, 9, 0, 7); g.fill();
      g.fillStyle = c.special ? '#f878f8' : '#0058f8'; g.beginPath(); g.arc(c.x, y + c.h * .55, 5, 0, 7); g.fill();
      g.fillStyle = '#000'; g.fillRect(c.x - 1, y + c.h * .55 - 1, 2, 2);
      // name plate
      g.fillStyle = '#000'; g.fillRect(x + 4, y + c.h - 30, c.w - 8, 10);
      txt(c.name, c.x, y + c.h - 22, c.special ? '#f878f8' : '#f8b800', 'center', 7);
      // engines
      if ((S.frame >> 1) & 1) { g.fillStyle = '#fca044'; g.fillRect(c.x - 6, y - 2, 3, 4); g.fillRect(c.x + 3, y - 2, 3, 4); }
      if (c.crit) txt('!', c.x, y + 4, (S.frame & 4) ? '#f83800' : '#fcfcfc', 'center', 10);
    }

    function drawEnemy(e) {
      const fl = e.flash > 0;
      if (e.draw) return e.draw(g, e, API);
      if (e.kind === 'cherub') { g.drawImage(e.red ? spr.cherubR : spr.cherub, (e.x - 10) | 0, (e.y - 8) | 0); if (fl) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(e.x - 5, e.y - 4, 10, 8); } return; }
      if (e.kind === 'ophan') { // wheel within a wheel, full of eyes
        g.save(); g.translate(e.x, e.y);
        for (let ring = 0; ring < 2; ring++) {
          g.strokeStyle = fl ? '#fff' : '#f8b800'; g.lineWidth = 2;
          g.beginPath(); g.ellipse(0, 0, 13, ring ? 13 : 5, e.t * (ring ? 1 : -1.3), 0, 7); g.stroke();
          for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI * 2 + e.t * (ring ? 1 : -1.3);
            const ex = Math.cos(a) * 13, ey = Math.sin(a) * (ring ? 13 : 5);
            g.fillStyle = '#fcfcfc'; g.fillRect(ex - 2, ey - 1, 4, 3); g.fillStyle = '#000'; g.fillRect(ex - .5, ey - .5, 1.5, 1.5);
          }
        }
        g.restore(); return;
      }
      if (e.kind === 'seraph') { // six wings
        g.save(); g.translate(e.x, e.y); g.scale(1.3, 1.3);
        const flap = Math.sin(e.t * 6) * .3;
        g.fillStyle = fl ? '#fff' : '#fcfcfc';
        for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(-.6 + k * .6 + flap); g.fillRect(2, -2, 18, 4); g.fillRect(8, -4, 10, 2); g.restore(); }
        g.fillStyle = '#f83800'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
        g.fillStyle = '#fcfcfc'; g.fillRect(-3, -1, 6, 2); g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2);
        g.restore(); return;
      }
      if (e.kind === 'throne') {
        g.save(); g.translate(e.x, e.y);
        // halo
        g.strokeStyle = '#f8b800'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -34, 40, 8, 0, 0, 7); g.stroke();
        // the serpent body: Yaldabaoth, lion-faced, coiled beneath his throne
        for (let k = 14; k >= 0; k--) {
          const sx = Math.sin(e.t * 1.6 + k * .55) * (10 + k * 2.2), sy = 26 + k * 7, r = 15 - k * .7;
          g.fillStyle = k % 2 ? '#ac7c00' : '#f8b800'; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill();
          g.fillStyle = '#000'; g.fillRect(sx - 2, sy - 1, 4, 2);
        }
        // wings
        g.fillStyle = '#fcfcfc';
        for (let k = 0; k < 9; k++) for (const s of [-1, 1]) g.fillRect(s > 0 ? 34 + k * 4 : -38 - k * 4, -20 + k * 3 + Math.sin(e.t * 2 + k) * 2, 4, 26 - k * 2);
        // the mane
        for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2 + Math.sin(e.t + k) * .05, l = 40 + Math.sin(e.t * 3 + k) * 4;
          g.fillStyle = k % 2 ? '#f83800' : '#f8b800'; g.beginPath(); g.moveTo(Math.cos(a - .12) * 22, Math.sin(a - .12) * 22); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + .12) * 22, Math.sin(a + .12) * 22); g.fill(); }
        // the face of a lion
        g.fillStyle = fl ? '#fff' : '#f8b800'; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill();
        g.fillStyle = '#ac7c00'; g.fillRect(-10, 8, 20, 12); g.fillStyle = '#000'; g.fillRect(-6, 10, 12, 4);
        g.fillStyle = '#fcfcfc'; for (let k = -2; k <= 2; k++) g.fillRect(k * 4 - 1, 16, 2, 4 + (k % 2 ? 0 : 3));
        // the eye
        const p = target(); const ang = Math.atan2(p.y - e.y, p.x - e.x);
        g.fillStyle = '#fcfcfc'; g.beginPath(); g.ellipse(0, -6, 16, 9, 0, 0, 7); g.fill();
        g.fillStyle = e.hp < e.max * .4 ? '#a80020' : '#0058f8'; g.beginPath(); g.arc(Math.cos(ang) * 6, -6 + Math.sin(ang) * 3, 6.5, 0, 7); g.fill();
        g.fillStyle = '#000'; g.beginPath(); g.arc(Math.cos(ang) * 7, -6 + Math.sin(ang) * 4, 3, 0, 7); g.fill();
        g.restore(); return;
      }
    }

    // the title screen says plainly what the game is
    function drawTitle() {
      const q = 5 - S.title; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      const gr = g.createLinearGradient(0, 0, 0, H * .7); gr.addColorStop(0, '#fcd868'); gr.addColorStop(1, 'rgba(0,0,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI + q * .04; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2 + Math.cos(a) * 400, Math.sin(a) * 400); g.lineTo(W / 2 + Math.cos(a + .11) * 400, Math.sin(a + .11) * 400); g.fill(); }
      const big = (s, y, z, c) => { g.font = `bold ${z}px Impact, "Arial Black", sans-serif`; g.textAlign = 'center'; g.fillStyle = '#500010'; g.fillText(s, W / 2 + 2, y + 2); g.fillStyle = c; g.fillText(s, W / 2, y); g.textAlign = 'left'; };
      if (opts.ru) { big('ВОСХИЩЕНИЕ', 66, 36, '#f83800'); big('НАЛЁТЧИКИ', 104, 36, '#fcfcfc'); } else { big('RAPTURE', 66, 44, '#f83800'); big('RAIDERS', 106, 44, '#fcfcfc'); }
      for (const [x, y] of [[34, 128], [W - 54, 128], [16, 170], [W - 36, 170]]) g.drawImage(spr.cherub, x, (y + Math.sin(q * 3 + x) * 3) | 0);
      g.drawImage(spr.p1[0], W / 2 - 24, 142, 32, 28); g.drawImage(spr.p2[0], W / 2 + 2, 150, 32, 28);
      txt(opts.ru ? 'ШТУРМУЙ ВРАТА НЕБА' : 'STORM THE GATES OF HEAVEN', W / 2, 126, '#fcfcfc', 'center', 10);
      txt(opts.ru ? 'СБИВАЙ АНГЕЛОВ' : 'SHOOT DOWN THE ANGELS', W / 2, 194, '#f8b800', 'center', 10);
      if ((q * 3 | 0) & 1) txt(opts.ru ? '2 ИГРОКА' : opts.p2 ? '2 PLAYERS' : '1 PLAYER', W / 2, 214, '#fcfcfc', 'center', 10);
      txt(opts.ru ? 'КРЕДИТ 9' : '(C)1986 LADDERTOP', W / 2, 232, '#bcbcbc', 'center'); if (opts.ru) glow();
    }

    /* ---------- loop ---------- */
    // the game moves in 60 Hz steps whatever the screen's rate: none on an early frame, several on a late one
    function pause() { if (S.paused || !S.running) return; S.paused = true; TW.pauseMenu(opts).then(r => { S.paused = false; last = 0; TW.Ctl.clear(); if (r === 'quit') API.end({ quit: true }); }); }
    function away() { if (document.hidden && !S.title) pause(); }
    document.addEventListener('visibilitychange', away);
    const STEP = 1 / 60, DUE = STEP * .6; // due a little past half a step, so neither 60 nor 120 Hz sits on the edge
    let last = 0, acc = 0;
    function loop(now) {
      if (!S.running) return;
      S.raf = requestAnimationFrame(loop);
      const dt = last ? Math.min(.05, (now - last) / 1000) : STEP; last = now; // capped: a stall is not made up
      if (S.title > 0) { S.title -= dt; TW.pressed = {}; drawTitle(); return; } // a pause pressed during the title must not be kept
      if (S.paused) hands = TW.Ctl.read(); if (hands.pauseHit && !S.paused) pause(); hands.pauseHit = 0;
      if (S.paused) { acc = 0; draw(); g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(0, 0, W, H); return; }
      acc += dt;
      if (acc < DUE) return; // nothing has moved, so the last picture still stands
      do { update(STEP); acc -= STEP; } while (S.running && acc >= DUE);
      S.drawn++; draw();
    }
    S.raf = requestAnimationFrame(loop);
    return API;
  }

  // the pause screen, the same everywhere the game is played
  TW.pauseMenu = o => new Promise(res => {
    const w = TW.el('div', 'ovl on ctl pm', `<div class="ovl-win"><h2>PAUSE</h2><button class="ovl-x pm-b">Keep playing</button><button class="pm-c pm-b">Controls</button>${o.full ? '<button class="pm-q pm-b">Quit</button>' : ''}</div>`), end = r => { w.remove(); res(r); };
    w.querySelector('.ovl-x').onclick = () => end(); w.querySelector('.pm-c').onclick = () => TW.Ctl.settings(); if (o.full) w.querySelector('.pm-q').onclick = () => end('quit'); document.body.appendChild(w);
  });

  return { create, NAMES };
})();
