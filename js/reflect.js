/* The glass.
   A screen is a window and a mirror at the same time. When the picture goes dark you see the room behind you:
   your own shoulders, the lit doorway, and now and then something standing in it, taller than the frame,
   with the suggestion of wings folded down its back. Each time it shows up it is a little closer. */
(function () {
  const TW = window.TW;
  let cv, g, raf = 0, on = false, mode = 'nes', t0 = 0;
  const W = 120, H = 150; // drawn small and blurred: you only ever half-see it
  const R = { next: 0, showT: 0, showLen: 0, stage: 0, lean: 0 };

  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.id = 'reflect'; cv.width = W; cv.height = H;
    document.getElementById('cab').appendChild(cv);
    g = cv.getContext('2d');
  }
  function place() {
    const gc = document.getElementById('gamecv');
    cv.style.left = gc.offsetLeft + 'px'; cv.style.top = gc.offsetTop + 'px';
    cv.style.width = gc.offsetWidth + 'px'; cv.style.height = gc.offsetHeight + 'px';
  }

  // the figure: a backlit absence. head too small, shoulders too narrow, wings rising past the frame.
  function figure(x, y, s, wing, alpha) {
    g.save(); g.globalAlpha = alpha; g.fillStyle = '#000';
    g.beginPath(); g.ellipse(x, y - 52 * s, 5.2 * s, 6.6 * s, 0, 0, 7); g.fill(); // head
    g.fillRect(x - 2 * s, y - 46 * s, 4 * s, 5 * s); // neck, long
    g.beginPath(); // the suit: shoulders, then straight down forever
    g.moveTo(x - 10 * s, y - 40 * s); g.quadraticCurveTo(x, y - 44 * s, x + 10 * s, y - 40 * s);
    g.lineTo(x + 9 * s, y + 40 * s); g.lineTo(x - 9 * s, y + 40 * s); g.closePath(); g.fill();
    if (wing > 0) { // not wings. the place in the light where wings would be.
      for (const d of [-1, 1]) {
        g.beginPath(); g.moveTo(x + d * 8 * s, y - 38 * s);
        g.bezierCurveTo(x + d * (16 + 22 * wing) * s, y - (70 + 30 * wing) * s, x + d * (30 + 30 * wing) * s, y - (40 + 20 * wing) * s, x + d * (22 + 26 * wing) * s, y + 10 * s);
        g.bezierCurveTo(x + d * (18 + 10 * wing) * s, y - 8 * s, x + d * 14 * s, y - 24 * s, x + d * 8 * s, y - 30 * s);
        g.closePath(); g.globalAlpha = alpha * .8; g.fill();
      }
    }
    g.restore();
  }

  function frame(now) {
    if (!on) return;
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000, gm = TW.lastGame, S = gm && gm.S;
    place();
    g.clearRect(0, 0, W, H);
    // the room behind you: a dim lamp-lit wall and a doorway down a hall
    const dx = mode === 'arcade' ? 84 : 30, dw = 22;
    const room = g.createLinearGradient(0, 0, 0, H); room.addColorStop(0, '#1a1c22'); room.addColorStop(1, '#0a0a0c');
    g.fillStyle = room; g.fillRect(0, 0, W, H);
    const door = g.createLinearGradient(dx, 0, dx + dw, 0); door.addColorStop(0, '#6e6a58'); door.addColorStop(.5, '#a59f86'); door.addColorStop(1, '#6e6a58');
    g.fillStyle = door; g.fillRect(dx, 26, dw, 74);
    // the glare of a lamp on the glass
    const gl = g.createLinearGradient(0, 0, W, H); gl.addColorStop(.18, 'rgba(255,255,255,0)'); gl.addColorStop(.24, 'rgba(255,255,255,.22)'); gl.addColorStop(.3, 'rgba(255,255,255,0)');
    g.fillStyle = gl; g.fillRect(0, 0, W, H);

    // the visitor
    if (t > R.next && !R.showT) { R.showT = t; R.showLen = 3.5 + Math.random() * 4; R.stage = Math.min(4, (TW.save.get('glass') || 0)); TW.save.set('glass', (TW.save.get('glass') || 0) + 1); }
    let fa = 0;
    if (R.showT) {
      const k = (t - R.showT) / R.showLen;
      fa = k < .3 ? k / .3 : k > .8 ? Math.max(0, (1 - k) / .2) : 1;
      if (k >= 1) { R.showT = 0; R.next = t + 18 + Math.random() * 30; }
    }
    const paused = S && S.paused;
    if (paused && !R.showT) fa = Math.max(fa, .85); // it is always there when you stop to look
    if (fa > 0) {
      // stage 0: in the doorway. 1: in the room. 2: halfway. 3: at your shoulder. 4: wings open over you
      const st = paused ? Math.max(R.stage, 2) : R.stage;
      const P = [[dx + dw / 2, 92, .72, 0], [dx + dw / 2 + 12, 104, 1, .2], [62, 118, 1.35, .45], [86, 132, 1.8, .7], [60, 150, 2.4, 1]][st];
      figure(P[0], P[1], P[2], P[3], fa);
    }
    // your own head and shoulders, lit from the screen. you are the closest thing in the glass.
    g.save(); g.globalAlpha = .9;
    const me = g.createRadialGradient(W / 2, H - 20, 4, W / 2, H - 10, 60); me.addColorStop(0, '#2c2a2a'); me.addColorStop(1, 'rgba(10,10,12,0)');
    g.fillStyle = me; g.beginPath(); g.ellipse(W / 2, H - 58, 16, 20, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(W / 2, H + 6, 52, 34, 0, 0, 7); g.fill(); g.restore();

    // how much of it shows: barely, unless the picture is dark
    let vis = .1;
    if (S) vis += (S.dim || 0) * .35 + (paused ? .32 : 0) + (S.flags && S.flags.flashlight ? .2 : 0);
    if (fa > 0) vis += .06 * fa;
    cv.style.opacity = Math.min(.55, vis).toFixed(3);
  }

  TW.Reflect = {
    start(m) {
      ensure(); mode = m || 'nes'; on = true; t0 = performance.now();
      R.next = 9 + Math.random() * 14; R.showT = 0; cv.style.display = m === 'dream' ? 'none' : 'block';
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    },
    stop() { on = false; cancelAnimationFrame(raf); if (cv) cv.style.display = 'none'; },
  };
})();
