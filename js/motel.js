/* motel.js — Room 12 of the Rainbow Motor Inn, Niagara Falls, N.Y., on the evening of Thursday, June 3rd, 1999.
   Andy got here at six. The man with the disk gets off work at eleven. It is an ordinary motel room, it is the same room
   all evening, and nothing happens in it that couldn't: he looks at things, he waits, and between looking he writes. */
(function () {
  const TW = window.TW, { $, el, sleep, AU } = TW;

  // what js/room.js builds: 0 is tonight, 6 is the room they had in 1987
  const ROOMS = { 0: { name: 'Room 12', beds: 2, bed: 'queen', bath: 'shower' }, 6: { name: '1987', beds: 2, bed: 'queen', bath: 'tub', child: true } };

  /* ---------------- the room drawn flat, for a browser without WebGL ---------------- */
  const N = 320, M = 180, BOX = { window: [58, 44, 60, 44], tv: [196, 70, 32, 24], fridge: [236, 78, 22, 30], door: [272, 36, 34, 118], bath: [12, 40, 30, 112], drawer: [150, 112, 22, 26], laptop: [70, 116, 66, 36], phone: [150, 100, 14, 12], rabbit: [196, 110, 26, 18], milk: [236, 78, 22, 30] };
  function draw(g, n, m, t, o) {
    const kid = o.lvl === 6, dark = o.dark ? .55 : .12, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R('#2c2116', 0, 0, N, M); R('#d0c6a8', 0, 0, N, 26); R(kid ? '#9a7a2a' : '#8a6c30', 0, 108, N, M);
    for (let i = 0; i < N; i += 8) { R((i >> 3) % 2 ? '#5e4226' : '#6c4c2a', i, 26, 7, 82); }
    const [x, y, w, h] = BOX.window; R('#0a1020', x, y, w, h); R('rgba(255,170,90,.35)', x + 8, y + 20, 6, 3); R('rgba(255,90,120,.3)', x + 40, y + 12, 10, 5); for (let i = 0; i < 26; i++) R('rgba(190,205,230,.25)', x + (i * 23) % w, y + (t * 60 + i * 17) % h, 1, 3); R('#b8602a', x - 9, y - 4, 10, h + 14); R('#b8602a', x + w - 1, y - 4, 10, h + 14);
    R('#8a6a30', 150, 36, 40, 26); R('#7e93a0', 152, 38, 36, 22); R('#eef', 160, 44, 18, 14);
    R('#4a2e16', 188, 94, 46, 22); R('#33322e', ...BOX.tv); R(o.tvOn === false ? '#0b0d0c' : `rgba(150,180,210,${.5 + Math.random() * .2})`, 199, 73, 26, 18); R('#d8d0c0', ...BOX.fridge); R('#5a3a1e', ...BOX.door); R('#c8b060', 278, 92, 4, 4); g.fillStyle = '#e8d8a0'; g.font = '7px serif'; if (!kid) g.fillText('12', 285, 54);
    R('#171310', ...BOX.bath); for (const bx of [58, 180]) { R('#3a2412', bx, 100, 86, 14); R(kid ? '#c8a030' : '#a8562a', bx, 112, 86, 42); R('#e8e0cc', bx + 6, 108, 34, 8); } R('#4a2e16', ...BOX.drawer); R('#ffcf80', 154, 92, 12, 9);
    const v = g.createRadialGradient(160, 96, 30, 160, 90, 210); v.addColorStop(0, `rgba(0,0,0,${dark * .5})`); v.addColorStop(1, `rgba(0,0,0,${Math.min(.9, dark + .4)})`); g.fillStyle = v; g.fillRect(0, 0, N, M);
  }

  /* ---------------- the drawer, the fridge, the laptop ---------------- */
  function overlay(cls, html) {
    return new Promise(res => {
      const o = el('div', 'ovl ' + cls, `<div class="ovl-win">${html}<button class="ovl-x">close</button></div>`);
      document.body.appendChild(o);
      const close = () => { o.remove(); res(o._result); };
      o.querySelector('.ovl-x').onclick = close; o._close = close;
      o.addEventListener('pointerdown', e => e.stopPropagation());
      o.addEventListener('click', e => e.stopPropagation()); // a click in here is not a click on the story
      setTimeout(() => o.classList.add('on'), 20);
      if (o._init) o._init();
      overlay.last = o;
    });
  }

  // the Gideon Bible: the whole King James, all 66 books. Loaded only when you open the drawer.
  function loadKJV() {
    if (TW.KJV) return Promise.resolve(TW.KJV);
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'assets/bible/kjv.js'; s.onload = () => res(TW.KJV); s.onerror = rej; document.head.appendChild(s); });
  }
  function words(t) { return t.split(/\s+/).map(w => w.replace(/[^A-Za-z']/g, '')).filter(Boolean); }

  // a puzzle never stumps anybody: the longer it stays open (wrong tries count extra) the more of it is written in
  const NUDGE = { zip: [[0, 'Password hint: <i>her day</i>'], [45, 'The day she went. Day first, two digits each, the way Dad wrote dates.'], [110, 'June 3, 1987. Day, then month, then year.'], [180, '<b>03 06 87</b>']] };
  function nudge(key, host, extra) {
    const steps = NUDGE[key]; if (!steps || !host) return { miss() {} };
    const box = el('div', 'nudge'); host.appendChild(box);
    const T = () => (TW.save.get('nudge') || {})[key] || 0;
    const add = sec => { const d = Object.assign({}, TW.save.get('nudge')); d[key] = (d[key] || 0) + sec; TW.save.set('nudge', d); };
    let shown = -1;
    const draw = () => {
      const t = T(); let n = -1; steps.forEach((st, i) => { if (t >= st[0]) n = i; });
      if (n === shown) return; shown = n;
      box.innerHTML = steps.slice(0, n + 1).map(st => `<p>${st[1]}</p>`).join('') + (extra && n === steps.length - 1 ? extra() : '');
      if (n > 0) AU.sfx('click');
    };
    const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); if (!document.hidden) { add(1); draw(); } }, 1000);
    draw();
    return { miss() { add(40); draw(); } };
  }
  function lookup(ref) { // "Song of Solomon 5:2:21" -> word
    const m = String(ref).trim().match(/^(.+?)\s+(\d+):(\d+)(?::(\d+))?$/); if (!m || !TW.KJV) return null;
    const name = m[1].toLowerCase().replace(/\./g, ''), bk = TW.KJV.find(b => b[0].toLowerCase() === name || b[0].toLowerCase().startsWith(name));
    if (!bk) return null; const ch = bk[1][+m[2] - 1]; if (!ch) return null; const v = ch[+m[3] - 1]; if (!v) return null;
    return { book: bk[0], c: +m[2], v: +m[3], text: v, word: m[4] ? (words(v)[+m[4] - 1] || '') : null, wi: m[4] ? +m[4] : 0 };
  }
  async function bible() {
    const p = overlay('bible', `<div class="bib-head">THE HOLY BIBLE<br><small>Placed by The Gideons</small></div>
      <div class="bib-nav"><select class="bib-b"></select><select class="bib-c"></select><input class="bib-ref" placeholder="look up: Book 1:2:3"><button class="bib-go">find</button></div>
      <div class="bib-text"><div class="bib-cols">opening the drawer&hellip;</div></div>
      <div class="bib-fly">Inside the front cover, in ballpoint, in three different hands:<br><i>Carl &amp; Ruth, June '91</i><br><i>if your reading this go home to her</i><br><i>www.starhaven.com / Registry / Psalms 147:4:14</i></div>`);
    const o = overlay.last; AU.sfx('click');
    await loadKJV().catch(() => null);
    const tx = o.querySelector('.bib-text'), cols = tx.firstElementChild, sb = o.querySelector('.bib-b'), sc = o.querySelector('.bib-c');
    if (!TW.KJV) { cols.textContent = 'The pages are stuck together.'; return p; }
    TW.KJV.forEach((b, i) => sb.appendChild(new Option(b[0], i)));
    const fillC = () => { sc.innerHTML = ''; TW.KJV[sb.value][1].forEach((_, i) => sc.appendChild(new Option('Chapter ' + (i + 1), i))); };
    const show = (bi, ci, hv, hw) => {
      const b = TW.KJV[bi]; sb.value = bi; fillC(); sc.value = ci;
      cols.innerHTML = `<h3>${b[0].toUpperCase()} ${ci + 1}</h3>` + b[1][ci].map((v, i) => {
        let h = v; if (hv === i + 1 && hw) { let n = 0; h = v.split(/(\s+)/).map(w => (/\S/.test(w) && ++n === hw) ? `<mark>${w}</mark>` : w).join(''); }
        return `<p${hv === i + 1 ? ' class="hv"' : ''}><sup>${i + 1}</sup> ${h}</p>`; }).join('');
      const hvEl = tx.querySelector('.hv'); if (hvEl) hvEl.scrollIntoView({ block: 'center' }); else tx.scrollTop = 0;
    };
    sb.onchange = () => show(+sb.value, 0); sc.onchange = () => show(+sb.value, +sc.value);
    o.querySelector('.bib-go').onclick = () => {
      const r = lookup(o.querySelector('.bib-ref').value); if (!r) { AU.sfx('static'); return; }
      const bi = TW.KJV.findIndex(b => b[0] === r.book); show(bi, r.c - 1, r.v, r.wi);
      if (r.wi && !r.word) { cols.insertAdjacentHTML('afterbegin', '<p class="bib-none">[there is no word there. the verse ends.]</p>'); TW.save.set('noword', 1); }
    };
    o.querySelector('.bib-ref').onkeydown = e => { if (e.key === 'Enter') o.querySelector('.bib-go').click(); e.stopPropagation(); };
    show(18, 90); // it falls open where people open it. Psalm 91: "He shall give his angels charge over thee."
    return p;
  }

  // the milk. he made it himself, and he takes it with him.
  const CARTON = { exp: 'SELL BY JUN 03', ref: 'Song of Solomon 5:2', verse: 'I sleep, but my heart waketh: it is the voice of my beloved that knocketh.' };
  async function fridge() {
    if (TW.Room.here('motel')) return TW.Room.milk(CARTON, 1);
    AU.sfx('click');
    return overlay('fridge', `<div class="fr-in"><div class="carton"><div class="ct-front">FARM<br>FRESH<br><b>MILK</b><small>${CARTON.exp}</small></div>
      <div class="ct-side"><b>MISSING</b><div class="ct-sil"></div>TABITHA S. HANSON<br>AGE 7 &middot; 4'0"<br>LAST SEEN<br>JUNE 3 1987<br>NIAGARA FALLS, N.Y.<br><small>HAVE YOU SEEN ME?</small></div>
      <div class="ct-back"><div>${CARTON.verse}<br><br>${CARTON.ref}</div></div></div></div>`);
  }

  const ZIPOK = ['030687', '03061987', '060387', '06031987', '3687', '361987', '6387', '631987', 'june31987', '3june1987', 'jun31987', '3jun1987'];
  const DESK = {
    mail: `From: wkowal@starhaven.invalid\nTo: andyhanson74\nSubject: RE: RE: your posts\nDate: June 1, 1999\n\nAndy,\n\nThursday is fine. I get off at eleven and it is\n40 minutes with the bridge work, so call it\nmidnight. If I am late it is the bridge.\n\nGet the room and I will find you. I know the\nplace, my cousin had her reception there.\n\nIt is one disk. I don't want you to be let down.\n\nWes`,
    notes: `NOTES.TXT\n\nto ask him:\n- who made it\n- how many\n- how did my father end up with one\n- "what is taken up is not remembered"\n- did it ever do anything to anybody\n- do NOT ask him the last one like that\n\nto do:\n- call home by 8, girls' bedtime\n- tell her about the conference (what conference)\n- $400, envelope, inside pocket\n- eat something`,
  };
  // the browser on the laptop. The pages are in web.js: the board's browser has the same ones.
  const trail = { at: -1, list: [] };
  function browser(open, n, page = 'bookmarks', q = '', keep) {
    if (!keep) { trail.list = trail.list.slice(0, trail.at + 1); trail.list.push([page, q]); trail.at++; }
    const pg = TW.Web.page(page, q, { n, laptop: true });
    open('NetVoyager - [' + pg.url + ']', `<div class="nv"><div class="nv-bar"><button class="nv-back"${trail.at > 0 ? '' : ' disabled'}>Back</button><button data-go="bookmarks">Bookmarks</button> <span class="nv-lab">Location:</span> <input class="nv-url" value="${pg.url}" autocomplete="off" autocapitalize="off" spellcheck="false"></div><div class="nv-page ${pg.cls}">${pg.html}</div><div class="nv-status">Document: Done &nbsp; (28.8 Kbps)</div></div>`);
    const w = overlay.last.querySelector('.nv'), go = (p, s) => { AU.sfx('click'); browser(open, n, p, s); };
    TW.Web.wire(w, pg, go); TW.Web.typing(w.querySelector('.nv-url'), go, { n, laptop: true });
    w.querySelector('.nv-back').onclick = () => { if (trail.at < 1) return; AU.sfx('click'); trail.at--; browser(open, n, ...trail.list[trail.at], true); };
  }
  // drive A: the disk Deb sends to everybody who has been to Tulsa
  function floppy(open) {
    AU.sfx('key');
    open('3\u00bd Floppy (A:)', `<pre> Volume in drive A is THURSDAY\n Directory of A:\\\n\nREADME   TXT        388  01-11-99   9:14a\nADDRESS  TXT         52  01-11-99   9:20a\n        2 file(s)</pre><p><button data-f="0">README.TXT</button> <button data-f="1">ADDRESS.TXT</button></p><div class="fl-out"></div>`);
    const w = overlay.last.querySelector('.dk-body'), T = ['Hi hon, it\'s Deb. This is the phone list and the minutes, only my nephew says I put the wrong files on. The group has a page now. The address is in the other one. I wrote it the way the kids do so the robots that send the junk mail can\'t read it: 3 is an E, 4 is an A, 7 is a T, and so on.\n\nWe still put your chair out.', 'WWW.574RH4V3N.C0M/7HUR5D4Y/CH41R5/'];
    w.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { AU.sfx('key'); w.querySelector('.fl-out').innerHTML = `<pre style="white-space:pre-wrap">${T[b.dataset.f]}</pre>`; }; });
  }
  const PHOTOS = [
    ['../found/photos/motel_room_3.jpg', "'87 6 2", 'our room. two beds. Mom took one of every room we ever stayed in.'],
    ['souvenir.jpg', "'87 6 2", 'the gift shop up the street. I think she wanted a snow globe.'],
    ['motel.jpg', "'87 6 2", 'where we stayed. it is a parking garage now.'],
    ['falls1900.jpg', '', 'the falls. this one is a postcard. the one Dad took is in my wallet.'],
    ['arcade_in2.jpg', "'92 10 30", 'Galaxy Games, the back corner. the door is on the left.'],
    ['mall.jpg', "'92 10 31", 'the mall, the day after.'],
    ['corridor.jpg', "'88 1 9", 'the hallway outside Dr. Ellison\'s office. sixty-one tiles.'],
    ['../found/photos/playground_empty.jpg', "'87 9 14", 'the elementary school. I took this one through the fence.'],
  ];
  function gallery(open) {
    open('photos.zip \u2014 ' + PHOTOS.length + ' items', `<div class="gal">${PHOTOS.map((p, i) => `<figure class="ph70" style="--r:${(i % 3 - 1) * 2}deg"><div class="ph70-im"><img src="assets/photos/${(TW.GEN || []).includes(p[0].replace(/\.jpg$/, '')) ? 'gen/' : ''}${p[0]}" loading="lazy"><b class="ph70-date">${p[1]}</b></div><figcaption>${p[2]}</figcaption></figure>`).join('')}</div>
      <p class="dk-msg">Eight pictures. She isn't in any of them. I scanned them anyway, so there would be two copies.</p>`);
  }
  const CLOCK = ['6:12 PM', '6:12 PM', '7:20 PM', '8:15 PM', '9:05 PM', '10:10 PM', '10:55 PM', '11:52 PM'];
  async function desktop(n) {
    const files = [['links', 'Links.htm', 'htm'], ['mail', 'RE_ your posts.eml', 'txt'], ['notes', 'NOTES.TXT', 'txt'], ['post', 'tabby_was_real_DRAFT.txt', 'txt'], ['zip', 'photos.zip', 'zip' + (TW.save.get('zip') ? ' unlocked' : '')], ['floppy', '3\u00bd Floppy (A:)', 'flop']];
    const p = overlay('desk', `<div class="dk-bar"><span class="dk-begin">Begin</span> <span class="dk-task">tabby_was_real_DRAFT.txt</span> <span class="dk-clock">&#9742; 28.8 &nbsp; Thu Jun 3 ${CLOCK[n]}</span></div>
      <div class="dk-icons">${files.map(f => `<div class="dk-ic ${f[2]}" data-id="${f[0]}"><i></i><span>${f[1]}</span></div>`).join('')}</div>
      <div class="dk-win hidden"><div class="dk-title"></div><div class="dk-body"></div></div>`);
    const o = overlay.last, win = o.querySelector('.dk-win'), wt = o.querySelector('.dk-title'), wb = o.querySelector('.dk-body');
    const open = (title, html) => { win.classList.remove('hidden'); wt.textContent = title; wb.innerHTML = html; };
    const locked = () => {
      open('photos.zip', '<p>"photos.zip" is protected. Enter password:</p><input class="dk-pw" type="password" autocomplete="off"><button class="dk-ok">OK</button><p class="dk-msg"></p>');
      const inp = wb.querySelector('.dk-pw'), hint = nudge('zip', wb); inp.focus();
      const go = () => { if (ZIPOK.includes(inp.value.trim().toLowerCase().replace(/[^a-z0-9]/g, ''))) { AU.sfx('pickup'); TW.save.set('zip', 1); gallery(open); } else { AU.sfx('static'); hint.miss(); wb.querySelector('.dk-msg').textContent = 'Incorrect password.'; } };
      wb.querySelector('.dk-ok').onclick = go; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); };
    };
    const done = (TW.save.d.read || []).length;
    o.querySelectorAll('.dk-ic').forEach(ic => { ic.onclick = () => {
      AU.sfx('click'); const id = ic.dataset.id;
      if (id === 'links') { trail.list = []; trail.at = -1; browser(open, n); }
      else if (id === 'floppy') floppy(open);
      else if (id === 'zip') { if (TW.save.get('zip')) gallery(open); else locked(); }
      else if (id === 'post') open('tabby_was_real_DRAFT.txt', `<pre>My name is Andrew James Hanson. I am 25 years old.\n(as of today)\n\n[${done} of 7 parts written]</pre>`);
      else open(ic.querySelector('span').textContent, `<pre>${DESK[id]}</pre>`);
    }; });
    return p;
  }

  /* ---------------- the evening ---------------- */
  const say = (t, o) => TW.VN.say(t, o), all = (...l) => async () => { for (const s of l) await say(s); };
  const LAPTOP = n => ({ k: 'laptop', label: 'my laptop', fn: () => desktop(n) });
  // what he does before each part. see: things to look at (need: how many before he sits down to write)
  const HOURS = {
    1: { at: '6:12 PM', intro: ['Two queen beds. Wood paneling. A mini fridge, a television, a picture of the falls over the beds. It smells like carpet cleaner and other people\'s cigarettes. Thirty-nine dollars.', 'He gets off work at eleven. He said to figure on midnight. I have never been late for anything in my life, and I was not going to start with this.'], need: 3, see: n => [
      { k: 'door', label: 'the door', fn: async () => { AU.sfx('click'); await say('I put the chain on. Then I took it off, in case he came early. Then I put it back on.'); } },
      { k: 'window', label: 'the window', fn: all('The parking lot, and rain. My car, a van from Ohio, a pickup with a tarp. The sign goes on and off on the wet hoods.', 'You can hear the falls if the ice machine stops. It is six blocks away. It sounds like somebody left a tap running in another room.') },
      { k: 'fridge', label: 'the mini fridge', fn: async () => { await say('I put my milk in it.'); await fridge(); await say('I made it. A quart carton, a color copier and a glue stick, in 1995. I called the dairy that used to do the missing kids, and the lady said they\'d stopped years ago, and anyway they would need a police report.'); await say('I bring it with me, and I keep it in whatever refrigerator there is. I couldn\'t tell you why. It has had a lot of different milk in it.'); } },
      { k: 'drawer', label: 'the nightstand drawer', fn: async () => { await bible(); await say('A Gideon Bible, the King James. I grew up on it. I can still do the books in order in one breath. It makes me feel like I\'m in trouble.'); } },
      { k: 'rabbit', label: 'the rabbit', fn: async () => { await TW.Room.holdRabbit(); await say('It\'s Mae\'s. She\'s two. She put it in my bag so I wouldn\'t be lonely at the conference.'); await say('Pink, one flat ear. Tabby had one like it. Everybody had one like it. I bought this one, and I remember standing in the store holding it, and I don\'t remember deciding to.'); } }, LAPTOP(n)],
      out: 'I sat on the bed with the laptop on my knees. I had six hours. I thought I might as well write it down, all of it, from the beginning, so that when he asked me why I wanted the thing I would have an answer.' },
    2: { at: '7:20 PM', intro: ['I called home on the motel phone. Mae wanted to know if I had seen the big water yet. Junie breathed on me. My wife asked how the conference was, and I said it was fine, it was a lot of tables.', 'It\'s my birthday. She\'d hidden a card in my shaving kit. I am not good at being lied to, and I am very good at the other thing.'], need: 1, see: n => [
      { k: 'phone', label: 'my cell phone', fn: all('The company gave it to me in March. It has two bars if I stand by the window and none if I sit down.', 'I typed her name into it once, to see it in there with the others. It asked me for a number.') },
      { k: 'tv', label: 'the television', fn: all('Eleven channels. A ball game, a preacher, and nine kinds of weather. I turned it off.', 'You can see the room in it when it\'s off. The lamp, the beds, me. I looked at it longer than I had looked at the ball game.') }, LAPTOP(n)],
      out: 'I went back to the part I like least.' },
    3: { at: '8:15 PM', walk: true, intro: ['I took a shower, to use up half an hour.'], need: 1, see: n => [
      { k: 'bath', label: 'the bathroom', fn: async () => { await TW.Glass.visit(2, bible); } }, LAPTOP(n)],
      out: 'I dried my hair and kept going.' },
    4: { at: '9:05 PM', intro: ['The people in 11 came in. A mother, a father, a lot of bags, and a kid who had to be told twice not to jump on the bed.', 'I could hear the kid through the wall for a while. Not words. Then somebody said lights out, and the light on the wet cars outside their window went off.'], need: 1, see: n => [
      { k: 'window', label: 'the window', fn: all('Their car has a sunshade in the back with a cartoon dog on it. Three doors were open, and then they were all shut.', 'I counted them going in. Three. I know I shouldn\'t. It\'s a habit, like jiggling your keys.') },
      { k: 'drawer', label: 'the Bible', fn: async () => { await bible(); await say('My father could do whole chapters. He did the ninety-first Psalm at the table with his eyes shut and his hand flat on the oilcloth.'); } }, LAPTOP(n)],
      out: 'I turned the lamp down so it wouldn\'t shine on their curtain, and wrote the worst of it.' },
    5: { at: '10:10 PM', intro: ['Two hours. I have checked the clock against my watch and my watch against the laptop. They are all within a minute of each other. It\'s a good motel.', 'I started to think about what I would do if he didn\'t come. Then I started to think about what I would do if he did.'], need: 1, see: n => [
      { k: 'door', label: 'the door', fn: async () => { AU.sfx('step'); await say('Somebody walked past. I had my hand on the chain. They went on to the ice machine, and there was the sound of ice, and they came back.'); } },
      { k: 'phone', label: 'the phone', fn: all('I called the desk to ask if there were any messages. The man said no, sir. He said was I expecting somebody? I said yes.', '"Well, we\'re here all night," he said.') }, LAPTOP(n)],
      out: 'I wrote the next part fast. I have told it to myself enough times that it came out in sentences.' },
    6: { at: '10:55 PM', intro: ['It is raining harder. He\'ll be getting off about now.', 'I made the bed I had been sitting on. Then I put two glasses out, and that looked strange, so I put one back.'], need: 1, see: n => [
      { k: 'fridge', label: 'the mini fridge', fn: async () => { await fridge(); await say('I didn\'t want him to see it. I turned it so the cow was facing out.'); } },
      { k: 'window', label: 'the window', fn: all('Every set of headlights comes across the ceiling, over the picture, and down the wall. I have been watching them do it for five hours. None of them have been him.') }, LAPTOP(n)],
      out: 'There is not much left to tell. I wanted to have it finished before he knocked.' },
  };
  async function drive() {
    const V = TW.VN;
    V.bg('drive', { src: 'assets/found/video/road_night_1.webm', tint: 'rgba(255,170,90,.2)' }); AU.setDrone(.2, 1500);
    await say('June 3rd, 1999. A Thursday. I took the day off work, told my wife there was a conference in Buffalo, and drove west in the rain.');
    await say('A man was going to meet me at a motel in Niagara Falls around midnight and hand me a disk. The master copy of a video game. Not one of the copies. The one they were copied from.');
    await say('I am an actuary. I have a wife and two little girls. I drove four hundred miles for it, and I would have driven four thousand, because I had been looking for that game for twelve years.');
    await say('It took my sister. I know how that sounds. I don\'t mean that she went off with it. I mean that we played it, and I left the room, and when I came back there had never been a sister.');
    V.bg('walkway', { arrive: true, n: 1 }); AU.sfx('step');
    if (await TW.Room.ready('walkway')) await TW.Room.walk([{ k: 'room12', label: 'Room 12', fn: async () => { AU.sfx('key'); } }]);
    await say('I had asked for 12, and then I had to think of a reason. I said it was my lucky number. The motel we stayed in when I was a kid isn\'t here anymore. That was a 12, too.');
  }
  async function machine() { // down the walkway in a towel and a coat, for something to do
    const V = TW.VN; V.clear(); V.bg('walkway', { n: 4 });
    if (await TW.Room.ready('walkway')) await TW.Room.walk([{ k: 'machine', label: 'the pop machine', fn: async () => { AU.sfx('coin'); await sleep(500); AU.sfx('thump'); } }]);
    await say('I got a TaB. I didn\'t know they still made it. Mom drank it. I pressed the button for something else, twice, and then I pressed that.');
    await say('I got two. I noticed it when I was back at my door and couldn\'t get at my key.');
  }
  async function evening(n, part) {
    const V = TW.VN, H = HOURS[n]; V.clear();
    if (!H) return part();
    if (n === 1) await drive();
    const room = o => V.bg('motel', Object.assign({ lvl: 0, tvOn: false, time: H.at.slice(0, -3) }, o)); room(); AU.stopMusic(1); AU.setDrone(.22, 1500);
    await V.chapter(H.at, 'Rainbow Motor Inn, Room 12', 'Thursday, June 3rd, 1999');
    for (const l of H.intro) await say(l);
    if (H.walk) { await machine(); V.clear(); room(); }
    let see = H.see(n);
    if (await TW.Room.ready('motel')) { if (!TW.Room.cur.set.rabbit) see = see.filter(s => s.k !== 'rabbit'); await TW.Room.walk(see, H.need); }
    else await V.hotspots(see.filter(s => s.k !== 'rabbit').map(s => { const b = BOX[s.k]; return { x: b[0] / N * 100, y: b[1] / M * 100, w: b[2] / N * 100, h: b[3] / M * 100, label: s.label, fn: s.fn, cls: 'motel' }; }), Math.min(H.need, see.length));
    await say(H.out);
    await part();
  }

  TW.Motel = { ROOMS, HOURS, draw, evening, bible, fridge, desktop, lookup, loadKJV };
})();
