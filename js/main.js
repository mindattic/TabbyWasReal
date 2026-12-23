/* main.js — boot */
'use strict';
(() => {
  const { $, AU, VN, sleep } = TW;
  const save = TW.save.load();

  /* ---------- grain ---------- */
  const gc = $('#grain'), gg = gc.getContext('2d');
  gc.width = 200; gc.height = 120;
  (function grain() {
    const id = gg.createImageData(200, 120), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    gg.putImageData(id, 0, 0);
    setTimeout(() => requestAnimationFrame(grain), 50);
  })();

  VN.init(); TW.Forum.init();
  setTimeout(() => TW.Stage.load(), 300); // the 3D engine is big: fetch it while they read the gate

  let busy = false;
  TW.main = {
    async playPage(n) {
      if (busy) return; busy = true;
      AU.init(); AU.stopMusic();
      VN.show('novel'); VN.clear(); VN.fx('none');
      try { await TW.Motel.evening(n, TW.STORY.parts[n - 1]); }
      catch (e) { console.error(e); }
      TW.save.markRead(n);
      AU.stopMusic(1); AU.setDrone(.15, 2000);
      VN.hideText(); VN.clear(); VN.fx('none');
      busy = false;
      TW.Forum.index();
      // jump straight to the thread
      const row = [...document.querySelectorAll('.f-title')].find(e => e.textContent === 'Tabby Was Real');
      if (row) row.closest('tr').click();
    },
  };

  /* ---------- gate ---------- */
  const inp = $('#gate-name');
  const clean = s => String(s).replace(/[<>&{}"'`]/g, ''); // the name goes into markup in the forum and the finale
  if (save.name) save.name = clean(save.name);
  if (save.name) {
    inp.value = save.name;
    if (save.done) document.querySelector('.gate-line').innerHTML = `Welcome back, ${save.name}.`;
  }
  // index.html#raiders: just the game
  if (/raiders/.test(location.hash)) { $('#gate').classList.remove('active'); const again = () => TW.Heaven.title({ quit: 'Back to the board' }).then(() => { VN.show('gate-none'); $('#gate').classList.add('active'); $('#game').classList.remove('active'); }); again(); }
  async function enter() {
    const name = clean(inp.value || '').trim().slice(0, 16) || 'guest';
    TW.playerName = name; TW.save.set('name', name);
    if (TW.Browser.detach()) return; // it has a window of its own now
    TW.Browser.trap();
    AU.init(); AU.setDrone(.15, 3000); AU.sfx('staticlong');
    $('#gate').classList.remove('active');
    VN.show('forum');
    TW.Forum.index();
  }
  $('#gate-go').onclick = enter;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') enter(); });
  if (TW.Browser.own && save.name) { enter(); addEventListener('pointerdown', () => AU.init(), { once: true }); addEventListener('keydown', () => AU.init(), { once: true }); } // sound has to wait for a press
  else inp.focus();
})();
