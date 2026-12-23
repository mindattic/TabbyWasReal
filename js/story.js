/* story.js — "Tabby Was Real", posted by andyhanson74.  Pages 1–3 and the games. */
'use strict';
TW.STORY = (() => {
  const V = TW.VN, A = TW.ART, AU = TW.AU, sleep = TW.sleep, $ = TW.$;
  const say = (t, o) => V.say(t, o);
  const IMG = n => `assets/images/image${n}.png`;

  /* ---------- the family, as I remember it ---------- */
  const DAD = { c: '#4a5a3a', hair: '#2a1a0a' };
  const MOM = { c: '#8a3a5a', hair: '#6a3a10' };
  const ANDY = { child: true, c: '#b03a2a', hair: '#3a2a1a', ht: .5 };
  const TAB = m => ({ child: true, c: '#d07aa0', hair: '#7a5a3a', ht: .4, missing: m });

  // cherubs arrive one by one, on game time so PAUSE and a hidden tab hold the rest of the wave
  const wave = (a, n, gap, add) => { for (let i = 0; i < n; i++) a.sleep(i * gap).then(() => a.S.running && add(i)); };

  const fit = c => { c.style.width = `min(${c.width}px, 80vw)`; c.style.height = 'auto'; return c; }; // a drawing that has to be seen whole on a phone

  /* ---------- launchers ---------- */
  async function game(cfg) {
    await TW.Stage.load(); // instant once it has loaded; the title screens cover the first time
    return new Promise(res => {
      V.hideText(); V.show('game');
      $('#cab').className = cfg.mode;
      const only = (cfg.moves || {}).cling === false, more = cfg.help || (only ? 'it fires by itself' : 'it fires by itself &middot; fly into a golden ship to hold on &middot; steer off its edge to let go');
      const helpNow = () => { $('#game-help').innerHTML = TW.prompt({ mouse: 'ARROWS move &nbsp; <b>P</b> pause', keys: 'ARROWS move &nbsp; <b>P</b> pause', touch: 'drag anywhere to fly', pad: 'STICK move &nbsp; <b>START</b> pause' }) + '<br>' + more; };
      helpNow(); addEventListener('hands', helpNow);
      AU.setDrone(0, 800);
      AU.music(cfg.music || cfg.mode, { vol: 1 });
      TW.lastGame = TW.Raiders.create($('#gamecv'), Object.assign({}, cfg, {
        onEnd: r => { removeEventListener('hands', helpNow); TW.Stage.stopGame(); AU.stopMusic(1); V.show('novel'); AU.setDrone(.5, 2000); res(r); },
      }));
      TW.Stage.startGame(cfg);
    });
  }
  async function run(cfg) {
    V.hideText(); V.show('run');
    AU.music(cfg.music || 'lullaby', { vol: .5 });
    AU.sour(cfg.sour || 25);
    await TW.Stage.load();
    const r = await TW.Walk.run($('#run'), cfg);
    AU.stopMusic(1.5);
    V.show('novel');
    return r;
  }

  /* =========================================================
     RAPTURE RAIDERS (KNOCKOFF CARTRIDGE, 1987) — the birthday present
     ========================================================= */
  function apple1978() {
    // he puts his controller down and goes. she is still playing when the picture ends. nothing happens to her that anyone can see.
    async function placeSeq(a) {
      a.S.enemies = []; a.S.bullets = [];
      a.S.flags.quiet = true; a.S.player.inv = 999;
      a.banner('STAGE 2   THE GOLDEN KINGDOM', 3500, '#f8b800');
      for (const l of ['It was after midnight. Mom and Dad were asleep in the other bed.', 'I had needed to go to the bathroom since the Lion Man.', '"Don\'t let me die," I said, and I put my controller down on the carpet.', '<b>"I\'ll save your place,"</b> Tabby said. She didn\'t look round.']) { a.say(l, 3900); await a.sleep(4200); }
      a.end({});
    }
    return {
      mode: 'nes', title: true, room: 'hotel87', music: 'nes', p2: true, lives: 3, credits: 99, noDeath: true, continueText: '2P PRESSED START FOR YOU',
      script: [
        [0, a => { a.banner('STAGE 1   ABOVE THE FALLS', 2600); a.say('Tabby took the second controller. She always took the second of anything.', 4200); }],
        [2.5, a => { wave(a, 5, 300, i => a.cherub(40 + i * 44, { path: 'sine' })); }],
        [5, a => a.carrier({ x: 80 })],
        [6, a => a.say('You could barely shoot in open sky. You had to <b>hold on</b> to the big gold ships. Fly into one.', 5200)],
        [9, a => { for (let i = 0; i < 4; i++) a.cherub(null, { path: 'dive' }); }],
        [12, a => a.say('Holding on, the cannon woke up. Nobody had to press anything. To let go, you flew off the <b>edge</b>.', 5000)],
        [14, a => { a.carrier({ x: 180 }); a.ophan(120); }],
        [18, a => { wave(a, 6, 400, i => a.cherub(null, { path: TW.pick(['sine', 'dive']) })); }],
        [20, a => a.say('They never aimed at the ships. They aimed at <i>you</i>. The ship was just in the way.', 4800)],
        [23, a => { a.carrier({ x: 70 }); a.carrier({ x: 190, vy: .25 }); }],
        [25, a => a.say('When the ship started flashing you let go. That was the rule. Tabby made up the rule.', 4800)],
        [26, a => { a.ophan(60); a.ophan(200); }],
        [31, a => { for (let i = 0; i < 5; i++) a.cherub(null, { path: 'straight' }); }],
        [34, a => { a.rear(17, { say: 'And then the picture turned around.' }); a.wait(x => x.S.view === 'top'); }],
        [34.5, a => a.say('That machine could not do that. I have read the hardware manuals since. Two kilobytes of memory. It could not do that.', 5200)],
        [36, a => { a.carrier({ x: 128 }); a.seraph(); }],
        [42, a => { wave(a, 8, 350, i => a.cherub(null, { red: true, path: 'dive' })); }],
        [45, a => { a.carrier({ x: 60 }); a.carrier({ x: 200 }); }],
        [50, a => { a.banner('THE ALMIGHTY APPROACHES', 3000, '#f83800'); AU.sfx('choir'); }],
        [53, a => { a.throne(); a.say('The manual called him The Almighty. Tabby called him the Lion Man.', 5000); a.wait(x => x.S.flags.bossDead); }],
        [54, a => { placeSeq(a); }],
      ],
      onUpdate(a, dt) {
        const S = a.S;
        if (S.flags.boss) { S.bc = (S.bc || 2) - dt; if (S.bc <= 0 && S.carriers.length < 2) { a.carrier({ x: TW.pick([50, 128, 206]), vy: .22 }); S.bc = 6; } }
      },
    };
  }

  /* =========================================================
     the arcade board (1989) — the black cabinet
     ========================================================= */
  function arcade1987() {
    const S0 = { state: 0 };
    return {
      mode: 'arcade', ru: true, title: true, room: 'arcade', echo: .5, lives: 3, credits: 9, continueText: 'КРЕДИТ -1', music: 'arcade',
      help: 'steer off the edge of a ship to let go &mdash; I couldn\'t read the instructions.',
      script: [
        [0, a => { a.banner('ВОСХИЩЕНИЕ', 3000, '#f8b800'); a.say('It was the same game. It was the same game the way a photograph is the same as a face.', 5000); }],
        [3, a => { wave(a, 6, 250, i => a.cherub(30 + i * 36, { path: 'sine' })); }],
        [5, a => a.carrier({ x: 70 })],
        [8, a => { a.ophan(170); for (let i = 0; i < 4; i++) a.cherub(null, { path: 'dive' }); }],
        [11, a => a.carrier({ x: 170 })],
        [12, a => a.say('Better colors. Better sound. Like someone had finally finished it.', 4200)],
        [15, a => { a.seraph(); a.carrier({ x: 60 }); }],
        [21, a => { wave(a, 9, 260, i => a.cherub(null, { red: i % 2 === 0, path: TW.pick(['dive', 'sine']) })); }],
        [25, a => { a.rear(20, { say: 'The arcade board could do it too. That should have been a relief.' }); a.wait(x => x.S.view === 'top'); }],
        [26, a => a.say('The ships had names. On our hotel TV I had never been able to read them. I couldn\'t read them now, either.', 5000)],
        [27, a => { a.carrier({ x: 60, name: 'АТОФ' }); a.carrier({ x: 180, name: 'ЯО' }); a.ophan(120); }],
        [33, a => { a.seraph(60); a.seraph(180); }],
        [38, a => { a.carrier({ x: 120, name: 'САВАОФ' }); for (let i = 0; i < 6; i++) a.cherub(null, { path: 'dive', red: true }); }],
        [44, a => { a.carrier({ x: 70, name: 'ВЕЛИАЛ' }); a.carrier({ x: 170, name: 'АДОНИН' }); }],
        [50, a => {
          a.S.flags.quiet = true; a.S.enemies.forEach(e => { e.vy = -1; });
          AU.musicVol(.15, 4000);
          const t = a.carrier({ x: 120, name: 'ТАВИФА', special: true, immortal: true, vy: .2, hp: 40, h: 140 });
          a.S.tab = t;
          t.onCling = () => { t.knocked = false; if (S0.state === 0) { S0.state = 1; tabSeq(a, t); } };
          a.say('Then one more ship came down, slower than the others.', 5000);
        }],
      ],
      onUpdate(a, dt) {
        if (a.S.flags.flashlight) a.S.flags.flashlight += dt;
        const t = a.S.tab;
        if (t && S0.state === 0 && t.y > a.H * .78) { S0.state = 9; interrupt(a, 'never'); }
        if (t && S0.state === 2 && !t.crit && (t.dead || !a.S.carriers.includes(t))) { S0.state = 3; interrupt(a, a.S.player.cling === t ? 'held' : t.knocked ? 'shot' : 'let'); } // she sank away unflashing
        if (t && S0.state === 2 && t.crit > 1.35) { S0.state = 3; interrupt(a, a.S.player.cling === t ? 'held' : t.knocked ? 'shot' : 'let'); }
      },
      onDraw(a, g) {
        const f = a.S.flags.flashlight; if (!f) return;
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, a.W, a.H);
        const x = a.W * (.2 + Math.sin(f * 3) * .4), y = a.H * .45;
        const gr = g.createRadialGradient(x, y, 4, x, y, 90);
        gr.addColorStop(0, 'rgba(255,255,230,.95)'); gr.addColorStop(1, 'rgba(255,255,230,0)');
        g.fillStyle = gr; g.fillRect(0, 0, a.W, a.H);
      },
    };
    async function tabSeq(a, t) {
      a.S.enemies = []; a.S.bullets = [];
      a.S.flags.scrollMul = .4;
      a.say('The name plate said <span style="color:#f878f8">ТАВИФА</span>. I sounded it out. <i>Ta. Vi. Fa.</i>', 4200); await a.sleep(4400);
      a.say('Pink. Her color. I hadn\'t remembered she had a color until that second.', 4600); await a.sleep(4800);
      a.say('Then everything on the screen turned to look at me.', 3600);
      AU.musicVol(1, 500); AU.sour(60);
      (async () => { for (let i = 0; i < 14; i++) { if (i) await a.sleep(160); if (a.S.running) a.cherub(20 + (i * 47) % 200, { red: true, path: 'straight', vy: .5 }); } })();
      a.ophan(40); a.ophan(200);
      t.immortal = false; t.hp = t.max * .5;
      S0.state = 2;
      await a.until(() => t.crit > 0, 10000);
      if (S0.state !== 2) return; // she sank away first, and the scene has moved on
      if (!t.crit) t.crit = .001; // not shot enough (the guns were cleared, or you let go): she flashes anyway
      a.say('She started to flash. <b>You let go when they flash.</b> That was the rule.', 0);
    }
    async function interrupt(a, result) {
      t0(a);
      a.say('', 0);
      AU.stopMusic(); AU.sfx('knock');
      a.S.flags.flashlight = .001;
      await a.sleep(900);
      a.say('<b>"HEY. WHO\'S BACK THERE?"</b>', 0);
      AU.sfx('thump');
      await a.sleep(2600);
      a.end({ tabitha: result });
    }
    function t0(a) { const t = a.S.tab; if (t) { t.frozen = true; } a.S.control = 0; a.S.enemies = []; a.S.bullets = []; a.S.flags.scrollMul = 0; }
  }

  /* =========================================================
     the last game: the Kenoma — everyone you hold on to
     ========================================================= */
  function dream(people) {
    const lost = [];
    return {
      mode: 'dream', room: 'void', echo: .8, p2: true, ground: 'dream', lives: 3, credits: 99, noDeath: true, music: 'dream', continueText: 'SHE PRESSED START FOR YOU',
      help: 'everything you hold on to, they will shoot at',
      script: [
        [0, a => {
          a.S.p2.hidden = true; a.S.p2.x = -99; a.S.flags.p2label = '2P';
          a.S.flags.p2script = (p, o) => { o.fire = 0; return o; };
          a.banner('STAGE ?   THE KENOMA', 3200, '#fcfcfc');
          a.say('The ground was made of our photographs.', 4000);
        }],
        [4, a => a.say('The ships had names again. This time I knew every one of them.', 4400)],
        ...people.map((n, i) => [6 + i * 7, a => {
          a.carrier({ x: [70, 170, 120][i % 3], name: n, vy: .26, onDeath: () => { lost.push(n); a.say(`I can't remember who ${n} was.`, 3500); } });
          for (let k = 0; k < 3 + i; k++) a.cherub(null, { path: TW.pick(['dive', 'sine']), red: i > 3 });
          if (i % 2) a.ophan();
        }]),
        [6 + people.length * 7 + 2, a => { a.rear(16, { say: 'And the picture turned around one more time.' }); a.wait(x => x.S.view === 'top'); }],
        [6 + people.length * 7 + 4, a => {
          a.S.enemies = []; a.S.bullets = []; a.S.flags.quiet = true;
          a.S.p2.hidden = false; a.S.p2.gone = false; a.S.p2.x = a.W / 2; a.S.p2.y = 70; a.S.p2.alive = true; a.S.p2.inv = 0;
          a.S.flags.p2tag = 'TABBY'; a.S.flags.light = true; a.S.flags.noFire = true; a.S.flags.tabby = .9;
          AU.sfx('choir', 1.4);
          a.say('She was at the top of the screen. Exactly where I left her.', 0);
        }],
      ],
      onUpdate(a) {
        const p = a.S.player, q = a.S.p2;
        if (a.S.flags.light && p.alive && Math.hypot(p.x - q.x, p.y - q.y) < 16 && !a.S.flags.met) {
          a.S.flags.met = true; a.S.control = 0;
          const t0 = a.S.t;
          a.until(() => (a.S.white = Math.min(1, (a.S.t - t0) / 3)) >= 1, 3000).then(() => a.end({ lost }));
        }
      },
      onDraw(a, g) {
        if (!a.S.flags.light) return;
        const cx = a.S.p2.x;
        const gr = g.createLinearGradient(0, 0, 0, a.H);
        gr.addColorStop(0, 'rgba(255,255,240,.8)'); gr.addColorStop(1, 'rgba(255,255,240,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 14, 0); g.lineTo(cx + 14, 0); g.lineTo(cx + 60, a.H); g.lineTo(cx - 60, a.H); g.fill();
      },
    };
  }

  /* =========================================================
     PAGE 1 — June 3rd, 1987
     ========================================================= */
  async function page1() {
    await V.chapter('PAGE 1 OF 7', 'June 3rd, 1987', 'Niagara Falls, New York');
    V.bg('falls', { clip: 'view', rate: .8, freak: .08 }); AU.setDrone(.4); AU.music('lullaby', { vol: .5 });
    V.add('fam', A.real('falls_family', A.photo({ seed: 31, scene: 'falls', people: [DAD, MOM, ANDY, TAB('turned')], caption: 'the falls! \u2014 \'87', date: "'87 6 3", w: 260, h: 180 }), { caption: 'the falls! \u2014 \'87', date: "'87 6 3" }), { x: 6, y: 8, r: -5, tape: true, drift: true });
    await say('...on the morning of June 3rd we walked down to the falls before the tour buses came. It was my thirteenth birthday. The trip was my present, Dad said, and we drove it eight hours from Worcester, out the Mass Pike and the Thruway, in the wood-sided wagon with the cassette going. Dad took a picture with the Instamatic. In the picture Tabby has her back to the camera. She is looking at the water.');
    await say('I understand now that the trip was Dad\'s present to Dad. There is a racetrack at Fort Erie, over the bridge, half an hour from the falls, and that week the horses were running. He could have gone by himself. He called it a family vacation all the way there.');
    await say('I want to tell you what she looked like. I have tried for twelve years. I can tell you she was seven. I can tell you she was shorter than me. I can tell you that she was {e:there}.', { eatDelay: 1200 });
    await say('Every time I try to picture her face, it is like trying to look straight at the sun on the water. There is something there. You just can\'t look at it.');
    V.add('shop', A.photo({ seed: 5, scene: 'arcade', people: [{ tall: true }], w: 180, h: 130, caption: '?', date: "'87 6 3" }), { x: 62, y: 10, r: 6, tape: true });
    await say('After lunch Dad said he had one more present. He took me up the street from the falls to one of those tourist arcades, past the wax museum, to a gift shop between the change booth and a fudge counter. I have been back four times. That shop is not there. There is no gap where it was. The fudge counter is right up against the change booth.');
    await say('The man behind the counter was just a man. Brown hair. A windbreaker. I have tried to describe him to a lot of people, and they always wait for the rest of it. I remember thinking he was old. I was thirteen. Everybody was old.');
    await say('"For the birthday boy," he said, and he did not ring it up. Dad tried to pay. The man said it had already been paid for.', { who: '' });
    V.add('cart', A.real('bootleg_cart', A.cartridge({ pale: true, w: 230 }), { date: "'87 6 3", w: 380 }), { x: 30, y: 8, r: -3, sfx: 'thump' });
    await say('It was a game cartridge, for the grey box every kid I knew wanted that year. No box of its own. Just the cartridge, sealed in shrink wrap so tight it squeaked. On the back, a sticker printed in Chinese, and the only English on it: FOR USE IN TV GAME.');
    await say('Even at thirteen I could tell something was wrong with it. Every cartridge I had ever seen was charcoal grey. This one was paler, the grey of dishwater, and the plastic was thin enough to flex. There were little ridges along the seams where it had come out of the mold and nobody had trimmed it. It smelled like a new shower curtain.');
    await say('Every real one had the gold seal on the front, a little oval sticker that meant somebody, somewhere, had checked. This one had a square pressed into the plastic where the seal should go, and nothing in it.');
    await say('A white label, and somebody had typed two words on it, and drawn a little gold angel beside them in pen.');
    await say('{g:RAPTURE RAIDERS}');
    V.add('manual', A.img(IMG(2), 210, 'bw'), { x: 70, y: 40, r: 4, tape: true });
    V.add('manualtxt', A.doc({ head: 'INSTRUCTION BOOKLET', width: 260, body: '<p>Rise up as the Winged Avenger against the Golden Kingdom and reclaim the souls of your stolen family.</p><p>Do battle with a friend against the Almighty.</p><p style="font-size:9px">HOLD FAST TO THE GREAT SHIPS. LET GO WHEN THEY BURN.<br>WHAT IS TAKEN UP IS NOT REMEMBERED.</p>' }), { x: 4, y: 52, r: -2 });
    await say('The manual was black and white, eight pages, stapled, photocopied on paper so thin you could read the back through the front. The last line on the back cover said <i>WHAT IS TAKEN UP IS NOT REMEMBERED.</i> I thought that was cool. I was thirteen.');
    V.bg('tv'); V.eat('fam', 600); V.remove('shop');
    await sleep(600);
    V.add('room', A.photo({ seed: 77, scene: 'hotel', people: [], w: 280, h: 180, caption: 'room 3__', date: "'87 6 3" }), { x: 8, y: 10, r: 3, tape: true });
    await say('There was one of the grey boxes in the room, with two controllers wound up on top of it, hooked up to the motel TV with a little switch box and the screws. Wood paneling. A harvest gold bedspread. The TV was bolted to the dresser.');
    await say('Nobody\'s motel room had a video game in 1987. Nobody remembers that either.');
    await say('Mom, in her new perm, said one hour. She said it the way you say a thing you are not going to enforce. Then she went to find Dad, who had found a card game, and we were alone with it.');
    await say('Tabby tore the shrink wrap off with her teeth. Then she blew into the end of the cartridge, long and hard, the way you do when a game won\'t start. It had never been in anything. It had been sealed ten minutes before. I asked her why. She said, "So it knows us."');
    await say('Tabby took the second controller.', { style: 'letter' });
    const c = await V.choose(['PRESS START', 'PRESS START', 'PRESS START']);
    AU.stopMusic(); AU.sfx('start');
    V.clear();
    await game(apple1978());
    TW.save.set('nes', 1);
    V.clear(); V.bg('black'); AU.setDrone(.15);
    await say('I was gone two minutes. I washed my hands. I remember that because I usually didn\'t.');
    await say('I could hear the game through the door the whole time.');
    V.bg('tv', { dark: true }); await sleep(900);
    await say('When I came out the TV was on the title screen. My controller was on the carpet where I had put it down.');
    V.add('coil', fit(A.coiled()), { x: innerWidth < 700 ? 8 : 34, y: 14, r: -4, sfx: 'thump' });
    await say('The other one was on top of the console with its cord wound around it, tight, the way they come in the box. There was a rubber band around that. It was the kind that goes hard and sticks to things. It had been on there a long time.');
    await say('It looked like nobody had touched it the whole trip.');
    V.remove('coil');
    await say('I thought she was hiding. I said, "Very funny."');
    await say('I said it a few times.');
    V.clear();
    V.bg('black');
  }

  /* =========================================================
     PAGE 2 — Player Two
     ========================================================= */
  async function page2() {
    await V.chapter('PAGE 2 OF 7', 'Player Two', 'June 4th, 1987. Or it wasn\'t.');
    V.bg('tv', { dark: true }); AU.setDrone(.5);
    await say('I looked under both beds. I looked in the closet and in the tub. I looked on the walkway in my bare feet. Then I woke them up.');
    await say('"Andy," Dad said. "<i>Who?</i>"', { who: 'DAD' });
    await say('I screamed. I screamed until the people in the next room hit the wall. Dad went out and stood by the car. Mom held both my wrists and said I\'d had a bad dream, and I kept telling her I hadn\'t been asleep.');
    await say('I had not been asleep. I would like that written down somewhere. I was in the bathroom.');
    await say('Mom\'s version is that I woke up crying at seven in the morning. She told it the same way every time until she died.');
    V.bg('tv', { dark: false, mom: true }); await sleep(400);
    if (!TW.Stage.ok) V.add('room', A.photo({ seed: 77, scene: 'hotel', people: [], w: 360, h: 230, caption: 'room 3__', date: "'87 6 4" }), { x: 26, y: 6, r: -1, nodrag: true });
    await say('Then it was morning, and the TV was off, and Mom was packing.');
    await say('Look around. I did. I looked around for an hour. I want you to understand that I looked.');
    const spots = [
      { k: 'herbed', x: 26, y: 40, w: 22, h: 30, label: 'her bed', fn: async () => {
        await say('There were two beds. Mom and Dad\'s, and mine. I had been sleeping in the middle of mine. There had never been a cot. There had never been a third anything.');
        await say('I said "where is Tabby\'s bed" and Dad laughed, the way you laugh at something a kid says when you think they are doing a bit.'); } },
      { k: 'cart', x: 48, y: 34, w: 14, h: 18, label: 'the cartridge', fn: async () => {
        V.add('cart2', A.cartridge({ title: 'CHECKERS', sub: 'A.J.H.', w: 180 }), { x: 64, y: 26, r: 8, scale: .8 });
        await say('The console was still hooked up. The second controller still had the rubber band on it. The cartridge in the slot was not the pale one. It was Checkers, the one that came in the box with ours at home. It was at home. It was {e:at home}. I had left it at home.');
        await say('I turned it over. My initials were written on the back in ballpoint. A.J.H. In my handwriting. I didn\'t remember doing it.'); } },
      { k: 'suitcase', x: 2, y: 66, w: 22, h: 26, label: 'the suitcase', fn: async () => {
        V.add('tb', A.note('toothbrushes:<br>&#9679; Dad (green)<br>&#9679; Mom (white)<br>&#9679; me (blue)<br>&#9679;', 'lined'), { x: 4, y: 60, r: -6 });
        await say('Her clothes were not in the suitcase. There was no room where her clothes had been. Everything was packed tight, the way Mom always packed.');
        await say('I counted the toothbrushes. Three. I counted them again. Three.'); } },
      { k: 'window', x: 72, y: 8, w: 24, h: 30, label: 'the window', fn: async () => {
        V.add('win', A.real('rail_man', A.photo({ seed: 12, scene: 'falls', people: [], tall: true, tallX: .78, tallS: .6, w: 220, h: 150, date: "'87 6 4" }), { date: "'87 6 4" }), { x: 70, y: 52, r: 5, twitch: true });
        await say('From the window you could see the walkway along the gorge. There was a man at the rail in a windbreaker, with his back to the motel. There is always somebody at that rail.');
        await say('I thought it was the man from the shop. I couldn\'t have told you why. It was somebody\'s back.'); } },
      { k: 'mom', x: 72, y: 70, w: 20, h: 24, label: 'Mom', fn: async () => {
        await say('"Mom, where\'s Tabby?"', { who: 'ME' });
        await say('"Who\'s Tabby, sweetheart?"', { who: 'MOM' });
        await say('She said it kindly, the way you\'re kind to a kid who has a fever.');
        await say('Then she folded something on the bed. Nothing. She folded nothing in half, and in half again, small, the size of a child\'s shirt, and smoothed it flat with both hands and laid it in the corner of the suitcase where there was no room.');
        await say('She shut the lid and looked down at her hands for a while, the way you look at a pair of gloves somebody left at your house.'); } },
    ];
    await (await TW.Room.ready('tv') ? TW.Room.walk(spots) : V.hotspots(spots));
    V.fx('shake', 500);
    const c = await V.choose(['We can\'t leave without her', 'Search the hotel', 'Scream']);
    if (c === 2) await say('I screamed. Mom got up and closed the window, so that people wouldn\'t have to hear it.');
    await say('I ran.');
    await run({ set: 'hall', goal: 6400, seed: 7, followAt: 12, lines: [[.03, 'TABBY?'], [.18, 'The hallway was longer than it had been the night before.'], [.36, 'Every door was a 300-something. None of them were ours.'], [.55, 'I want you to know I was running as fast as I have ever run.'], [.75, 'The music came from behind every door at once.'], [.93, 'Dad caught me at the ice machine.']],
      memories: ['her shoes. sneakers? sandals. one of those.', 'the song she hummed (not a real song)', 'her coat. red? I want to say red.', 'the gap in her teeth (or was that me)', 'the way she said "Andy" like two words', 'that she was scared of the falls (the noise)'] });
    V.clear(); V.bg('rain'); AU.setDrone(.6);
    V.add('car', A.photo({ seed: 44, scene: 'car', people: [], w: 300, h: 180, caption: 'drive home', date: "'87 6 4" }), { x: 30, y: 8, r: -2 });
    await say('We checked out at ten. I was put in the way-back of the wagon. Blue, with the wood on the sides. (It was brown. Every photo of that car is brown. I remember blue.)');
    await TW.Vig.play('wagon');
    await say('I had my face pressed against the back window the whole way down that road. I thought that if I kept looking at the door she would have to come out.');
    TW.Vig.close();
    await say('I kept saying it. Dad pushed the cassette back in and turned it up. Mom turned around and held my hand over the seat and said I had a bad dream, honey, and it\'s okay, it\'s okay. I cried until I threw up. Dad pulled over for that. He was nice about it.');
    for (let i = 0; i < 3; i++) {
      await V.choose(['DON\'T LEAVE TABBY BEHIND']);
      V.fx('shake', 400); AU.sfx('thump');
      await say(['We left.', 'We crossed the bridge.', 'The falls got smaller in the back window until I couldn\'t tell which white thing was the falls and which was the sky.'][i]);
    }
    await TW.Motel.roadtrip();
    V.clear(); V.bg('rain');
    V.add('clip1', A.clip({ seed: 5, date: 'FRIDAY, JUNE 5, 1987', head: 'Two Tallies of Falls Visitors Fail to Agree', sub: 'Difference is one; "It is always something," says board', words: 80, photo: { seed: 2, scene: 'falls', people: [] } }), { x: 4, y: 40, r: -4, tape: true });
    V.add('clip2', A.clip({ seed: 8, paper: 'Daily Courier', date: 'JUNE 6, 1987', head: 'Fort Erie Results', sub: 'Track fast; favorites hold', words: 50 }), { x: 66, y: 46, r: 5 });
    await say('That fall I went to the library and read both papers for the whole week, on microfilm. Horse racing. Weather. Somebody had counted the people at the falls and somebody else had counted them again, and the two counts were different by one. They are always different. I paid a dime and copied it anyway.');
    await say('Neither paper mentions a missing girl, because there was no missing girl, because there was no girl.');
    await say('That is what everyone has been telling me since June 4th, 1987.', { style: 'letter' });
  }

  /* =========================================================
     PAGE 3 — Imaginary
     ========================================================= */
  async function page3() {
    await V.chapter('PAGE 3 OF 7', 'Imaginary', '1987 \u2013 1992');
    V.bg('paper', { color: '#b9a98a' }); AU.setDrone(.4);
    await say('When we got home I ran up the stairs. Her room was at the end of the hall, across from mine.');
    await say('It was Dad\'s office. It had his desk in it, and an adding machine, and a calendar from the year before. There was a mark on the carpet where the desk had always been.');
    await say('I asked them every day that summer. Some days I asked nicely. I looked for one sock. I went through the vacuum cleaner bag on the back porch with a fork.');
    await say('In August I was lying on the floor in there with my face against the baseboard, and one corner of the wallpaper had come up. Brown stripes.');
    await TW.Vig.play('peel');
    await say('Underneath it was purple and pink. Unicorns.');
    await say('Dad said it came with the house. He said the people before us must have had a little girl. That is the most ordinary thing in the world. He glued the corner down that night, and he did a good job.');
    await say('I kept a piece the size of a stamp. Years later I showed it to a man who sells old wallpaper. He said that one was in the stores from about 1978 to 1982. We bought the house in 1979.');
    TW.Vig.close();
    V.clear(); V.bg('paper', { color: '#a9b2a4' });
    await say('In September I waited at the fence of the elementary school for Maya. Maya was Tabby\'s best friend. She had slept over at our house. She had thrown up in our bathtub.');
    await V.choose(['"Maya, where\'s Tabby?"', '"You remember Tabby."']);
    await say('Maya looked at me with the jump rope in her hand.');
    await say('"I don\'t know Tabby or <i>you</i>, Booger Nose!"', { who: 'MAYA' });
    await say('She ran back to the others, and they all laughed.');
    await say('Tabby used to call me that. I had never heard it from anybody else. But seven-year-olds call everybody that.');
    await say('Maya rode my bus. She sat across the aisle.');
    await TW.Vig.play('bus');
    await say('Maya was by herself. She had one of those friendship bracelets, the kind you make for somebody, and she was turning it around and around and not looking at it.');
    await say('I asked her who gave it to her. She looked down, like I had told her there was a bug on her. "It\'s mine," she said. Everybody had them that year.');
    TW.Vig.close();
    V.clear(); V.bg('paper', { color: '#b9a98a' });
    await say('That was the fall I started to see the house. All of it was lopsided.');
    await TW.Vig.play('mantel');
    await say('There were five photographs on the mantel, and they were all on the left side. Mom dusted the right side every Saturday.');
    TW.Vig.close();
    V.add('album', A.photo({ seed: 71, scene: 'yard', people: [{ c: '#557' }, { child: true, c: '#4a7' }, { child: true, c: '#d07aa0', missing: 'cut' }], w: 250, h: 170, caption: 'Easter', date: "'86 3 30" }), { x: 5, y: 8, r: -4, tape: true });
    await say('In the album there were pages with four paper corners glued down and nothing between them. Mom said they fall out. I looked in the bottom of the box. They hadn\'t fallen out into there.');
    V.add('trophy', A.doc({ head: 'on my shelf', width: 220, body: '<div style="text-align:center"><b>ANDREW HANSON</b><br>SECOND PLACE<br>25 YD. BACKSTROKE<br>1986</div><br><span class="hand">i can\'t swim.</span>' }), { x: 40, y: 12, r: 3 });
    await say('There was a trophy on my shelf with my name on it. Second place, backstroke. I can\'t swim. Mom said I took lessons one summer, and cried, and quit, and they gave everybody a trophy.');
    V.add('fridge', A.clip({ seed: 23, paper: 'The Valley Herald', date: 'OCTOBER 12, 1986', head: 'Local First-Grader Wins Coloring Contest', sub: 'Judges praise unusual use of pink', words: 60, photo: { seed: 9, scene: 'yard', people: [{ child: true, c: '#d07aa0', missing: 'cut' }] } }), { x: 66, y: 8, r: -2, tape: true });
    await say('There was a clipping on the refrigerator with a square hole in it. Somebody had cut a coupon out of the other side. I was in sixth grade that year.');
    await say('There were four hooks by the back door and three coats. The coats were on the first three. When company came, they put their coats on a chair.');
    await say('I asked Mom why nobody used the last hook. She looked at it for quite a while. "It\'s only a hook, honey," she said.');
    V.clear(); V.bg('cork'); AU.setDrone(.45); AU.music('lullaby', { vol: .35 });
    V.add('crayon', A.crayon({ seed: 4 }), { x: 4, y: 6, r: -6, tape: true });
    await say('Mom kept everything I drew in second through fifth grade. I found the folder when we cleaned out the house after she passed. In every single drawing there is a girl next to me with her face scribbled out.');
    await say('I don\'t remember scribbling them out. I remember drawing her face. Every time.');
    await say('When we cleaned out her kitchen I found a black crayon in the junk drawer, behind the twist ties. Worn flat on one side, the way a crayon wears when you press very hard and very fast and don\'t look at what you\'re doing. Mom didn\'t draw. Mom never drew a thing in her life.');
    await say('I think she went through that folder at night. I think she never once knew she was doing it.');
    V.add('teach', A.note('Andrew is a bright boy but he is very distracted. He draws the same little girl in every margin. When I asked who she was, he said "the one who saved my place." \u2014 Mrs. K.', 'white'), { x: 30, y: 8, r: 3 });
    V.add('rec1', A.doc({ head: 'Registry of Vital Records', width: 300, stamp: 'NO RECORD', body: 'RE: Search for birth registration<br>Name: HANSON, Tabitha Samantha<br>DOB (approx): 1980<br>Parents: HANSON, R. / HANSON, L.<br><br>A search of the records has been conducted. <b>No registration was located.</b><br><br><span class="hand">i paid $14 for this. i was 15.</span>' }), { x: 62, y: 4, r: 4, tape: true });
    await say('By the time I was fifteen I had written to every office I could find. Birth registry. The school district. The hospital Mom said I was born in. The Niagara Falls police.');
    V.add('rec2', A.doc({ head: 'Niagara Falls Police Department \u2014 Records', width: 280, stamp: 'NIL', body: 'No occurrence report on file matching the dates and particulars provided.<br>No missing persons report on file.<br><br><s>Please do not</s>' }), { x: 60, y: 46, r: -3 });
    V.string('rec1', 'rec2'); V.string('crayon', 'rec1');
    await say('Everyone was very polite. Everyone found nothing. You can make a person crazy by being polite to them for long enough.');
    V.add('alb', A.real('birthday_gap', A.photo({ seed: 90, scene: 'birthday', people: [DAD, ANDY, TAB('cut'), MOM], w: 240, h: 160, caption: 'Andy 8!', date: "'82 6 3" }), { caption: 'Andy 8!', date: "'82 6 3" }), { x: 30, y: 44, r: 2, tape: true });
    V.string('alb', 'crayon');
    await say('There\'s a picture of my 8th birthday. Wood paneling, a cake, Dad\'s mustache. Dad, me, Mom. There is a chair between me and Mom with nobody in it. It is pulled up to the table. There is a plate in front of it. She would have been two.');
    await say('Count the hats. Dad has one on. I have one on. Mom has one on. The fourth one is sitting on the empty chair. Mom said they came in packs of four. They do. I have bought them for my girls.');
    await say('Look at Mom, though. She is smiling across the table. I always thought it was at me. To get to me you have to go through the chair.');
    V.clear(); V.bg('paper', { color: '#d9d3c0' });
    await say('Other things were wrong too, small things. The kind you can\'t take to anybody, because each one alone sounds like nothing.');
    const disc = [
      ['street', 'We lived on <b>Elm</b> Street. Every letter, every form, every Christmas card says <b>Ember</b> Street. I have never in my life heard anybody say "Ember Street" out loud.'],
      ['name', 'My middle name is James. My birth certificate says <b>Jameson</b>. Mom said it was always Jameson. Her handwriting in my baby book says James, crossed out.'],
      ['hotel', 'We stayed at the Horseshoe Inn. The receipt in the album says <b>Rainbow Motor Inn</b>. The receipt is in Dad\'s handwriting.'],
      ['falls', 'In my memory the Horseshoe Falls is on the left. In every photo from that trip it is on the <b>right</b>, the way you see it from Canada. None of us went over to Canada but Dad.'],
    ];
    let i = 0;
    for (const [id, t] of disc) { V.add(id, A.doc({ head: 'DISCREPANCY #' + (++i), body: t, width: 270 }), { x: 4 + (i % 2) * 48, y: 6 + Math.floor((i - 1) / 2) * 42, r: (i % 2 ? -3 : 3) }); await say(t.replace(/<[^>]+>/g, '')); }
    await say('Years later I found out there is a name for this. On the boards they call it sliding, after the TV show, like you slid one world over. They mean it half as a joke. I don\'t think it is a joke. I think sometimes a person wakes up one branch over. Everything is the same except for a couple of letters. And one little girl.');
    V.clear(); V.bg('ward'); AU.stopMusic(2);
    await say('When I was thirteen, the doctors stopped calling it grief.');
    V.add('chart', A.doc({ head: 'Psychiatric Consultation \u2014 HANSON, Andrew J.', width: 380, body:
      'Age 13. Referred by family physician.<br>Presenting: fixed, persistent belief in a younger sister ("Tabitha") whom parents state has never existed. Belief onset following family trip June 1987. Pt is otherwise bright, oriented, no hallucinations reported, no disorganization.<br><br>' +
      'Impression: Delusional disorder? r/o early-onset psychosis. Insight poor.<br>Plan: haloperidol 0.5 mg BID. Benztropine PRN for EPS. Family therapy.<br><br><span class="hand">i wasn\'t psychotic. i was right.</span>' }), { x: 4, y: 6, r: -1, tape: true });
    await say('I want to be careful here, because people read stories like this and they take the wrong thing from them. The doctors were not monsters. They were looking at a thirteen-year-old who would not stop insisting on a girl nobody else had ever seen, and they did what the book said.');
    V.clear(); V.bg('paper', { color: '#c9c6b8' });
    await say('One of them had a set of cards. He put them in front of me one at a time and asked what I saw.');
    V.add('card', fit(A.inkblot(0, true)), { x: innerWidth < 700 ? 8 : 30, y: 4, r: -1, nodrag: true });
    await say('It was Tabby. She was standing with the rabbit by its ear. It was done in black ink, and whoever did it was very good.');
    await V.choose(['"That\'s my sister."', '"Who drew this?"']);
    await say('He turned the card around and had a look at it himself.');
    V.remove('card'); V.add('card', fit(A.inkblot(0, false)), { x: innerWidth < 700 ? 8 : 30, y: 4, r: 1, nodrag: true });
    await say('"Some people see a bat," he said.', { who: 'THE DOCTOR' });
    V.remove('card');
    V.add('card', fit(A.inkblot(1, true)), { x: innerWidth < 700 ? 8 : 30, y: 4, r: -1, nodrag: true });
    await say('Tabby on the floor with her back to me and the controller in her lap. You could see the cord.');
    V.remove('card'); V.add('card', fit(A.inkblot(1, false)), { x: innerWidth < 700 ? 8 : 30, y: 4, r: 1, nodrag: true });
    await say('"Two bears, maybe? Take your time."', { who: 'THE DOCTOR' });
    V.remove('card');
    V.add('card', fit(A.inkblot(2, true)), { x: innerWidth < 700 ? 8 : 30, y: 4, r: -1, nodrag: true });
    await say('Tabby at the rail, up on her toes, to see over.');
    V.remove('card'); V.add('card', fit(A.inkblot(2, false)), { x: innerWidth < 700 ? 8 : 30, y: 4, r: 1, nodrag: true });
    await say('"There aren\'t any wrong answers, Andrew."', { who: 'THE DOCTOR' });
    V.remove('card');
    await say('I\'ve read about it since. An inkblot is the same on both sides. They put the ink down and they fold the paper, and that is the whole trick of it.');
    await say('The ones he showed me weren\'t the same on both sides.');
    await say('There were ten. I got as far as seven. Then I started saying bat.');
    V.clear(); V.bg('paper', { color: '#c8a98c' });
    V.add('tape', A.doc({ head: 'CASSETTE 3, SIDE A', width: 250, body: '<b>HANSON, A.</b><br>11/9/87<br><br>D. PELL, Certified Hypnotherapist<br>upstairs from Carpet Barn' }), { x: 32, y: 10, r: -2, tape: true });
    await say('Then there was a woman who did hypnosis, in an office over a carpet store. Her name was Mrs. Pell. She had a soft voice and a tape recorder, and she was lying. I was thirteen, and I knew it the way you know a floor is wet.');
    await say('"You\'re going down a staircase," she said. "There is a door at the bottom, and there is nobody behind it."', { who: 'MRS. PELL' });
    await say('I hadn\'t said anything yet.');
    await say('"And no rabbit," she said.', { who: 'MRS. PELL' });
    await say('I had never told her about a rabbit. It must have been in my chart. I sent away for my chart when I was grown. There isn\'t a rabbit in it. It goes from page four to page six, but charts do that.');
    await say('Mom kept the tapes. On every one you can hear her count me down from ten, and then there are forty minutes of nobody talking, and then she says, "Very good."');
    await say('I called her up in 1996. She was real. She had a certificate and a husband and a boat. She was so pleased to hear from me. She asked if I was sleeping, and then she asked if the two of us were keeping well.');
    await say('I said, "The two of who?"');
    await say('"Why, you and your mother," she said.', { who: 'MRS. PELL' });
    V.clear(); V.bg('ward');
    V.add('chart', A.doc({ head: 'Page 4 of 11', width: 250, body: 'Pt cooperative. Cards I&ndash;VI: single response, perseverative ("my sister"). Cards VII&ndash;X: "bat."<br><br>Some improvement.' }), { x: 4, y: 6, r: -1, tape: true });
    await say('But I want to tell you what it is like to be on an antipsychotic when you are not psychotic. Because nobody told me.');
    V.add('rx', A.doc({ head: 'Rx', width: 230, body: 'HALOPERIDOL 0.5MG<br>TAKE ONE TABLET TWICE DAILY<br>HANSON, ANDREW<br>REFILLS: 5<br><br>MAY CAUSE DROWSINESS' }), { x: 64, y: 8, r: 6, cls: 'twitch' });
    await say('The first thing is the sleep. Twelve, fourteen hours. You wake up and the day has already happened to somebody else.');
    await say('The second thing has a name. Akathisia. It\'s Greek. It means <i>not sitting</i>. Your body is tired and your legs want to run. Not to anywhere. Just away. You stand up and sit down and stand up. You walk the hallway.');
    await run({ set: 'hospital', goal: 5200, seed: 13, sour: 40, followAt: 99, warpFrom: .05, lines: [[.05, 'I walked the hall on Ward 3 East for most of a summer.'], [.25, 'Up and back. Up and back.'], [.45, 'A nurse called it the Haldol shuffle and then apologized.'], [.68, 'You can\'t run on it. You can\'t stop either.'], [.9, 'At the end of the hall there was a window. I never got to it.']],
      memories: ['her name. I wrote it on my arm in pen so I\'d keep it.', 'T. A. B. B. Y.', 'T A B _ Y', 'T _ _ _ Y', 'I wrote it again.'] });
    V.clear(); V.bg('pills'); AU.setDrone(.6);
    await say('The third thing is the worst one and it is the hardest to explain. The pills did not make me forget her.');
    await say('They made me <i>not mind</i>.');
    await say('I would sit in front of the TV for hours and feel her name the way your tongue finds the gap where a tooth used to be. It didn\'t hurt. That was the horror of it. Something was missing and it didn\'t hurt.');
    await say('Later, a different doctor, a decent one, said the thing that stays with me. She said: "These drugs are very good at turning the volume down. They can\'t tell which station you\'re on."');
    V.add('jaw', A.note('1999: my jaw still does a thing when I\'m tired. a sideways thing. my wife thinks it\'s a habit. the neurologist used a longer word.', 'lined'), { x: 60, y: 60, r: -4 });
    await say('By fourteen I said what they wanted. Imaginary friend. Grief over nothing. Outgrown. They tapered me off the spring I turned fifteen.');

    // Dad. June 1989.
    V.clear(); V.bg('rain'); AU.setDrone(.5);
    await say('Dad drank. I should say that plainly, because nobody in my family ever did. He drank and he gambled, and the two of them took turns being the reason for the other one.');
    await say('That is why it was Niagara Falls. I see it now. A family vacation is a thing you can say out loud at work. A week at the track is not.');
    V.add('crash', A.clip({ seed: 85, paper: 'The Valley Herald', date: 'SUNDAY, JUNE 4, 1989', head: 'Wrong-Way Driver Kills Family of Three', sub: 'Driver, 44, in critical condition; police say he had been drinking', words: 70 }), { x: 6, y: 8, r: -3, tape: true, sfx: 'thump' });
    await say('June 3rd, 1989. My fifteenth birthday. Dad took us to dinner and drank through it. At three in the morning he took the car out by himself. Nobody knows where he was going. He went through the light at Fifth and Chester at seventy miles an hour.');
    await say('The other car had a family in it. A father, a mother and a ten-year-old boy, coming home late from somewhere. All three of them died at the intersection.');
    await say('Mom kept saying it: a whole family. That poor whole family. And I thought, before I could stop myself, <i>no. A whole family is four.</i>');
    V.clear(); V.bg('ward', { machines: true }); AU.setDrone(.3);
    await say('Dad lasted two days. On the third morning the doctors asked us about the machines.');
    await say('Mom couldn\'t go in. I went in. I was fifteen and I held his hand, which I hadn\'t done since I was small enough to need to.');
    V.bg('ward', { machines: true, off: true });
    await say('They turned the machines off one at a time. It got very quiet, until there was only his breathing, and it was not a good sound.');
    await say('He opened his eyes. He found me. He squeezed my hand, hard, the way you squeeze to make somebody listen.');
    await say('"Take care of your mom..."', { who: 'DAD' });
    await sleep(1400);
    await say('"...and Tabby."', { who: 'DAD' });
    AU.setDrone(0, 800); V.fx('shake', 300);
    await say('Then the sound. The nurse told me later it has a name, the way akathisia has a name. I have never looked it up.', { style: 'nightmare', center: true });
    V.add('note85', A.note('6/6/89 &nbsp; 7:14 AM<br><br>he said her name.<br>he KNEW.', 'lined'), { x: 60, y: 10, r: 4, tape: true });
    await say('Two years. Every doctor, every office, every polite letter. And the only person who ever said her name back to me said it with his last breath. And he was the one who took us to Niagara Falls.');
    await say('I told Mom what he said. She held my face in both her hands and said he was very confused at the end, honey. He was on so much medicine.');
    await say('She didn\'t ask me who Tabby was. She had asked that every time for two years. She never asked it again.');
    await say('That night I woke up at two and heard her in the kitchen. Plates. I sat on the stairs where she couldn\'t see me and counted. One for Dad, who was dead. One for her. One for me. One more.');
    await say('She stood looking at the table for a long time. Then she put two back in the cupboard, very quietly, and went to bed. In the morning she said she hadn\'t slept so well in years.');
    V.clear(); V.bg('cork');
    await say('I went to college. I was fine.');
    V.bg('black');
    V.add('ransom', A.ransom('TABBY WAS REAL', 48), { x: 18, y: 36, r: -2, sfx: 'thump' });
    await say('I was fine for almost two months.', { style: 'letter' });
  }

  return { game, run, apple1978, arcade1987, dream, page1, page2, page3, DAD, MOM, ANDY, TAB, IMG };
})();
