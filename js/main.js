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
      try { await TW.Motel.night(n, TW.STORY.pages[n - 1]); }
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
    async finale() {
      if (busy) return; busy = true;
      AU.init();
      try { await TW.STORY.finale(); } catch (e) { console.error(e); }
      busy = false;
      document.body.style.transition = 'filter 3s'; document.body.style.filter = 'blur(6px) grayscale(1)';
      await sleep(2500);
      document.body.style.filter = '';
      TW.Forum.index();
    },
  };

  /* ---------- gate ---------- */
  const inp = $('#gate-name');
  const clean = s => String(s).replace(/[<>&{}"'`]/g, ''); // the name goes into markup in the forum and the finale
  if (save.name) save.name = clean(save.name);
  if (save.name) {
    inp.value = save.name;
    if (save.done) {
      document.querySelector('.gate-line').innerHTML = `Welcome back, ${save.name}.`;
      document.querySelectorAll('.gate-line')[3].innerHTML = 'status: <span class="warn">PARTIAL &mdash; 1 user could not be remembered. who is andy?</span>';
    }
  }
  let away = false;
  // index.html#raiders: just the game
  if (/raiders/.test(location.hash)) { $('#gate').classList.remove('active'); const again = () => TW.Heaven.title({ quit: 'Back to the board' }).then(() => { VN.show('gate-none'); $('#gate').classList.add('active'); $('#game').classList.remove('active'); }); again(); }
  async function enter() {
    const name = clean(inp.value || '').trim().slice(0, 16) || 'guest';
    TW.playerName = name; TW.save.set('name', name);
    if (TW.Browser.detach()) { away = true; return; } // it has a window of its own now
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

  /* ---------- typing her name anywhere ---------- */
  let typed = '';
  addEventListener('keydown', e => {
    if (away || document.activeElement === inp || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-7);
    if (typed === 'tabitha' || typed.endsWith('tabby')) {
      typed = ''; TW.save.set('typed', 1);
      AU.init(); AU.sfx('choir', .8);
      const c = TW.ART.photo({ seed: Date.now() % 999, scene: 'falls', people: [TW.STORY.TAB('flare')], w: 300, h: 220, caption: 'still here', date: "'86 6 3" });
      VN.flash(c.toDataURL(), 140);
    }
  });

  // sometimes, the page forgets one word
  setInterval(() => {
    if (!$('#forum').classList.contains('active') || Math.random() > .25) return;
    const ps = [...document.querySelectorAll('#forum .post .body p')];
    const p = TW.pick(ps); if (!p || p.querySelector('*')) return;
    const words = p.textContent.split(' '); if (words.length < 4) return;
    const i = (Math.random() * words.length) | 0;
    const keep = words[i];
    words[i] = '\u2588'.repeat(keep.length);
    p.textContent = words.join(' ');
    setTimeout(() => { words[i] = keep; p.textContent = words.join(' '); }, 1400);
  }, 4000);
})();
