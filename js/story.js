/* story.js — "Tabby Was Real", posted by andyhanson74 from a motel in Niagara Falls on the night of June 3rd, 1999.
   Seven parts, written while he waits for a man to bring him a disk; the last is what happens when the man comes.
   Everything in it could happen. Nothing in it says whether she was real, and it never will. */
'use strict';
TW.STORY = (() => {
  const V = TW.VN, A = TW.ART, AU = TW.AU, sleep = TW.sleep, $ = TW.$, H = TW.Heaven;
  const say = (t, o) => V.say(t, o);

  /* ---------- the family, as I remember it ---------- */
  const DAD = { c: '#4a5a3a', hair: '#2a1a0a' };
  const MOM = { c: '#8a3a5a', hair: '#6a3a10' };
  const ANDY = { child: true, c: '#b03a2a', hair: '#3a2a1a', ht: .5 };
  const TAB = m => ({ child: true, c: '#d07aa0', hair: '#7a5a3a', ht: .4, missing: m });

  // the picture from the falls. he remembers it with her in it. the print is the same picture.
  const FALLS = { caption: "the falls! \u2014 '87", date: "'87 6 2", w: 440 };
  const atFalls = her => V.add('fam', A.real(her ? 'falls_family' : 'falls_three', A.photo({ seed: 31, scene: 'falls', people: [DAD, MOM, ANDY, TAB(her ? 'turned' : 'empty')], caption: FALLS.caption, date: FALLS.date, w: 340, h: 235 }), FALLS), { x: 29, y: 5, r: -3, tape: true });
  const ready = id => { if ((TW.GEN || []).includes(id)) new Image().src = 'assets/photos/gen/' + id + '.jpg'; }; // so the drawn stand-in never shows first

  const fit = c => { c.style.width = `min(${c.width}px, 80vw)`; c.style.height = 'auto'; return c; }; // a drawing that has to be seen whole on a phone

  /* ---------- launchers ---------- */
  async function game(cfg) {
    await TW.Stage.load(); // instant once it has loaded; the title screens cover the first time
    return new Promise(res => {
      V.hideText(); V.show('game');
      $('#cab').className = cfg.mode;
      const only = (cfg.moves || {}).cling === false, C = TW.Ctl.label;
      const helpNow = () => { $('#game-help').innerHTML = TW.prompt({ mouse: 'arrows or WASD fly', keys: 'arrows or WASD fly', touch: 'left thumb flies', pad: 'left stick flies' }) + ` &nbsp; <b>${C('fire')}</b> fire` + (only ? '' : ` &nbsp; <b>${C('lock')}</b> lock on to a big ship, and let go`) + ` &nbsp; <b>${C('pause')}</b> pause`; };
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
     the cartridge, 1987. the same game as js/heaven.js, on a motel TV
     ========================================================= */
  function cartridge() {
    // he puts his controller down and goes. she is still playing when the picture ends. nothing happens to her that anyone can see.
    async function placeSeq(a) {
      a.S.enemies = []; a.S.bullets = []; a.S.flags.quiet = true; a.S.player.inv = 999;
      a.say('Every other one in the box quit right there. The screen went grey, and it hummed.', 4200); await a.sleep(4600);
      a.banner('STAGE 2', 3000, '#f8b800'); AU.sfx('choir', .5); await a.sleep(1400);
      for (const l of ['It was after midnight. I was thirteen. I had needed to go to the bathroom since the big wheel.', '"Don\'t let me die," I said, and I put my controller down on the carpet.', '<b>"I\'ll save your place,"</b> Tabby said. She didn\'t look round.']) { a.say(l, 3900); await a.sleep(4200); }
      a.end({});
    }
    const { F, K, BOSS } = H, lock = () => `<b>${TW.Ctl.label('lock')}</b>`;
    return H.story({
      mode: 'nes', title: true, room: 'hotel87', music: 'nes', p2: true, lives: 3, credits: 99, noDeath: true, continueText: 'CONTINUE',
      script: [
        [0, a => { a.banner('STAGE 1', 2200); a.say('Tabby took the second controller. She always took the second of anything.', 4200); }],
        [2.5, F.vee(.5)], [5, a => a.say('You were two angels. You had been thrown out of Heaven, and you were going back.', 4600)],
        [6, F.vee(.25, 3)], [7.5, F.vee(.75, 3)], [10, F.ark(.35, { guns: 0, h: 104, w: 64 })],
        [11, a => a.say(`You could take their ships. You flew up close to a big gold one and pressed ${lock()}.`, 5200)],
        [15, F.snake(1, 5)], [17, a => a.say('Then you had a gun that filled the whole screen. It felt like cheating.', 4600)],
        [20, F.living(.5)], [23, a => a.say('They weren\'t like the angels at church. They had four faces.', 4400)],
        [27, F.wheel(.7)], [29, a => a.say('They were wheels, and the wheels were full of eyes.', 4000)],
        [33, F.ark(.65, { h: 104, w: 64 })], [34, a => a.say(`When a ship flashes, you let go. ${lock()} again. Tabby made up that rule. It isn\'t in the booklet.`, 5600)],
        [38, F.rain(7)], [42, F.living(.3, .7)], [48, F.vee(.5, 5)], [54, a => { a.banner('WARNING', 2400, '#f83800'); AU.sfx('alarm'); }],
        [57, a => { const b = BOSS[0](a); b.hp = b.max = 260; a.wait(x => x.S.flags.bossDead); }], [59, a => { placeSeq(a); }],
      ],
    });
  }

  /* =========================================================
     the black cabinet, 1992. the same game again, in Russian
     ========================================================= */
  function cabinet() {
    const S0 = { state: 0 };
    const { F, K } = H;
    return H.story({ stage: 1,
      mode: 'arcade', ru: true, title: true, room: 'arcade', echo: .5, lives: 3, credits: 9, continueText: 'КРЕДИТ -1', music: 'arcade',
      script: [
        [0, a => { a.banner('ВОСХИЩЕНИЕ', 3000, '#f8b800'); a.say('It was the same game. It was the same game the way a photograph is the same as a face.', 5000); }],
        [3, F.vee(.5)], [6, F.ark(.3)], [9, F.snake(1)], [13, F.living(.6)], [14, a => a.say('Better colors. Better sound. Like someone had finally finished it.', 4200)],
        [19, F.wheel(.4)], [23, F.ark(.7)], [26, F.sweep(-1)], [30, a => a.say('On our motel TV you couldn\'t have read the names on the ships. These had name plates. I couldn\'t read those either.', 5200)],
        [31, F.ark(.3, { plate: 'ДАНИИЛ' })], [34, F.living(.3, .7)], [40, F.rain(9)], [44, F.ark(.65, { plate: 'ПЁТР' })], [47, F.vee(.4, 5)],
        [50, a => {
          a.S.flags.quiet = true; a.S.enemies.forEach(e => { e.gone = true; });
          AU.musicVol(.15, 4000);
          const t = a.carrier({ x: 120, plate: 'ТАВИФА', special: true, immortal: true, vy: .2, hp: 40, h: 140 });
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
    });
    async function tabSeq(a, t) {
      a.S.enemies = []; a.S.bullets = [];
      a.S.flags.scrollMul = .4;
      a.say('The name plate said <span style="color:#f878f8">ТАВИФА</span>. I sounded it out. <i>Ta. Vi. Fa.</i>', 4200); await a.sleep(4400);
      a.say('Pink. Her color. I hadn\'t remembered she had a color until that second.', 4600); await a.sleep(4800);
      a.say('Then everything came down at once.', 3600);
      AU.musicVol(1, 500); AU.sour(60);
      (async () => { for (let i = 0; i < 14; i++) { if (i) await a.sleep(160); if (a.S.running) K.ember(a, 20 + (i * 47) % 200, -14, { path: e => { e.y += .8; } }); } })();
      F.wheel(.2, .8)(a);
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
     1 — The box
     ========================================================= */
  async function part1() {
    ready('falls_family');
    await V.chapter('1 OF 7', 'The box', 'June 2nd, 1987');
    V.bg('paper', { color: '#b9a98a' }); AU.setDrone(.35); AU.music('lullaby', { vol: .4 });
    await say('I should tell you what kind of house it was, or the rest of this won\'t sound strange.');
    await say('We went to a church called Open Door, Wednesdays and twice on Sunday. No Halloween. No rock music. Nothing with a wizard. One summer they burned records in an oil drum behind the building, and my father, who led the singing, held the lighter. I put in a Smurf. It was blue, and it did magic.');
    await say('My sister\'s name is Tabitha. We called her Tabby. That June she was seven, and I was about to be thirteen. I can tell you she was shorter than me. I can tell you she hummed. Every time I try to picture her face, it is like trying to look at the sun on water. There is something there. You just can\'t look at it.');
    await say('My birthday is June 3rd. Dad said we\'d go to Niagara Falls for it, all of us, eight hours from Worcester in the wood-sided wagon. There is a racetrack at Fort Erie, just over the bridge. I didn\'t know that then. Mom did.');
    await say('We had a game console, the grey one every kid I knew wanted. It came from my aunt. Mom let it stay on one condition: Dad had to look at every game before we played it. We were allowed three. We brought it with us, in case it rained.');
    V.clear(); V.bg('rain');
    V.add('box', A.doc({ head: 'in the box', width: 250, body: '100-IN-1<br>100-IN-1<br>52-IN-1<br>9999-IN-1<br>100-IN-1 (cracked)<br>76-IN-1<br>no label<br>100-IN-1<br><br><span class="hand">$5 for all of it</span>' }), { x: 8, y: 8, r: -3, tape: true });
    await say('It rained. Outside Batavia there was a flea market in the lot of a drive-in movie, all tarps and puddles. Dad came back to the car with a cardboard box full of game cartridges. Five dollars for the whole thing. I never saw who he bought it from. It was a man at a flea market.');
    await say('It let up about the time we found the motel, and we walked down to the falls before it got dark. Dad set the camera on the wall and ran around in front of it.');
    V.clear(); ready('falls_three'); atFalls(true);
    await say('Tabby wouldn\'t turn around. She was up on her toes at the rail. She said it looked like it was going up, if you didn\'t blink.');
    V.clear();
    await say('We went through the box that night at the motel, one after another. They all said they had a hundred games on them. They had about six, with the names changed. And every one of them quit after the first level. You won, and the screen went grey and hummed. We thought we were doing something wrong.');
    V.clear(); V.bg('tv', { dark: true });
    await say('The last one was on the bottom, under the flap.');
    V.add('cart', A.real('bootleg_cart', A.cartridge({ pale: true, w: 230 }), { date: "'87 6 2", w: 380 }), { x: 30, y: 8, r: -3, sfx: 'thump' });
    await say('It was the wrong grey. Every cartridge I had ever seen was charcoal, and this one was the grey of dishwater. The plastic was thin enough to flex, and there were little ridges down the seams where nobody had trimmed it. No gold seal. A white label, and on the label somebody had typed two words and drawn an angel in pen.');
    await say('{g:RAPTURE RAIDERS}');
    V.add('manualtxt', A.doc({ head: 'INSTRUCTIONS', width: 270, body: '<p>You are TWO ANGELS who were THROWN OUT of HEAVEN.</p><p>Go back and TAKE IT.</p><p>Steal their ships. Pass through the Firmament, the Sea of Glass, the Wheels and the City, and come before the THRONE.</p><p style="font-size:9px">LET GO WHEN THEY BURN.<br>WHAT IS TAKEN UP IS NOT REMEMBERED.</p>' }), { x: 58, y: 12, r: 4 });
    await say('There was one sheet of instructions, folded up small. Dad put his glasses on and read it. He read both sides. I watched him, and I waited for him to take it out to the car.');
    await say('He handed it to me. "Happy birthday," he said. "Take turns."');
    await say('I have had twelve years to think about that. He\'d been driving all day, and the track opened at one, and maybe he only moved his eyes down the page. But he had held a lighter to a Smurf. And he gave his children a game where you fight your way into Heaven to kill God.');
    V.remove('manualtxt');
    await say('Mom said one hour. Then they turned out the light on their side.');
    await say('Tabby took the cartridge out of my hand and blew into it, long and hard, the way you do when a game won\'t start. We hadn\'t tried it yet.');
    await V.choose(['PRESS START']);
    AU.stopMusic(); AU.sfx('start'); V.clear();
    await game(cartridge());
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
    V.clear(); V.bg('black'); AU.setDrone(0, 1500); await sleep(900);
    atFalls(false);
    await say('Dad had the roll developed when we got home. This is the one from the falls.');
    V.clear();
  }

  /* =========================================================
     2 — Who
     ========================================================= */
  async function part2() {
    await V.chapter('2 OF 7', 'Who', 'June 3rd, 1987');
    V.bg('tv', { dark: true }); AU.setDrone(.5);
    await say('I looked under both beds. I looked in the closet and in the tub. I looked on the walkway in my bare feet. Then I woke them up.');
    await say('"Andy," Dad said. "<i>Who?</i>"', { who: 'DAD' });
    await say('I screamed. I screamed until the people in the next room hit the wall. Dad went out and stood by the car. Mom held both my wrists and said I\'d had a bad dream, and I kept telling her I hadn\'t been asleep.');
    await say('I had not been asleep. I would like that written down somewhere. I was in the bathroom.');
    await say('Mom\'s version is that I woke up crying at seven in the morning. She told it the same way every time until she died.');
    V.bg('tv', { dark: false, mom: true }); await sleep(400);
    if (!TW.Stage.ok) V.add('room', A.photo({ seed: 77, scene: 'hotel', people: [], w: 360, h: 230, caption: 'our room', date: "'87 6 3" }), { x: 26, y: 6, r: -1, nodrag: true });
    await say('Then it was morning, and the TV was off, and Mom was packing.');
    await say('Look around. I did. I looked around for an hour. I want you to understand that I looked.');
    const spots = [
      { k: 'herbed', x: 26, y: 40, w: 22, h: 30, label: 'her bed', fn: async () => {
        await say('There were two beds. Mom and Dad\'s, and mine. I had been sleeping in the middle of mine. There had never been a cot. There had never been a third anything.');
        await say('I said "where is Tabby sleeping" and Dad laughed, the way you laugh at something a kid says when you think they are doing a bit.'); } },
      { k: 'cart', x: 48, y: 34, w: 14, h: 18, label: 'the cartridge', fn: async () => {
        await say('The console was still hooked up. The second controller still had the rubber band on it. There was nothing in the slot.');
        await say('I went through the box on the floor. A hundred-in-one, a hundred-in-one, fifty-two. I went through it again.');
        await say('"I threw that thing out," Dad said. "I had another look at it this morning. That was filth, Andy. I don\'t know what I was thinking." He\'d walked it down to the dumpster behind the office. I went and looked. They had already come for the trash.', { who: '' }); } },
      { k: 'suitcase', x: 2, y: 66, w: 22, h: 26, label: 'the suitcase', fn: async () => {
        V.add('tb', A.note('toothbrushes:<br>&#9679; Dad (green)<br>&#9679; Mom (white)<br>&#9679; me (blue)<br>&#9679;', 'lined'), { x: 4, y: 60, r: -6 });
        await say('Her clothes were not in the suitcase. There was no room where her clothes had been. Everything was packed tight, the way Mom always packed.');
        await say('I counted the toothbrushes. Three. I counted them again. Three.'); } },
      { k: 'window', x: 72, y: 8, w: 24, h: 30, label: 'the window', fn: async () => {
        await say('The parking lot. It had stopped raining. Our car had all its doors open, and Dad was standing next to it, not doing anything.');
        await say('I counted the people in the lot. I did it a few times. I still do that.'); } },
      { k: 'mom', x: 72, y: 70, w: 20, h: 24, label: 'Mom', fn: async () => {
        await say('"Mom, where\'s Tabby?"', { who: 'ME' });
        await say('"Who\'s Tabby, sweetheart?"', { who: 'MOM' });
        await say('She said it kindly, the way you\'re kind to a kid who has a fever.');
        await say('Then she folded something on the bed. Nothing. She folded nothing in half, and in half again, small, the size of a child\'s shirt, and smoothed it flat with both hands and laid it in the corner of the suitcase where there was no room.');
        await say('She shut the lid and looked down at her hands for a while, the way you look at a pair of gloves somebody left at your house.'); } },
    ];
    await (await TW.Room.ready('tv') ? TW.Room.walk(spots) : V.hotspots(spots));
    await say('We didn\'t go back down to the falls. They told me I could have a cake at home.');
    V.clear(); V.bg('rain'); AU.setDrone(.6);
    V.add('car', A.photo({ seed: 44, scene: 'car', people: [], w: 300, h: 180, caption: 'drive home', date: "'87 6 3" }), { x: 30, y: 8, r: -2 });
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
    V.clear(); V.bg('drive', { rear: true, src: 'assets/found/video/road_rear_1.webm', tint: 'rgba(255,170,80,.12)' }); AU.music('lullaby', { vol: .3, slow: 1.3 });
    await say('Eight hours in the way-back, facing backward. Facing backward, you only ever see what you are leaving.');
    AU.stopMusic(1);
    V.clear(); V.bg('rain');
    V.add('clip1', A.clip({ seed: 5, date: 'FRIDAY, JUNE 5, 1987', head: 'Two Tallies of Falls Visitors Fail to Agree', sub: 'Difference is one; "It is always something," says board', words: 80, photo: { seed: 2, scene: 'falls', people: [] } }), { x: 4, y: 40, r: -4, tape: true });
    await say('That fall I went to the library and read the Niagara Falls papers for that whole week, on microfilm. Weather. Horse racing. Somebody had counted the people at the falls and somebody else had counted them again, and the two counts were different by one. They are always different. I paid a dime and copied it anyway.');
    await say('They don\'t mention a missing girl, because there was no missing girl, because there was no girl.');
    await say('That is what everyone has been telling me since June 3rd, 1987.', { style: 'letter' });
  }

  /* =========================================================
     3 — The house
     ========================================================= */
  async function part3() {
    await V.chapter('3 OF 7', 'The house', '1987 \u2013 1988');
    V.bg('paper', { color: '#b9a98a' }); AU.setDrone(.4);
    await say('When we got home I ran up the stairs. Her room was at the end of the hall, across from mine.');
    await say('It was Dad\'s office. It had his desk in it, and an adding machine, and a calendar from the year before. There was a mark on the carpet where the desk had always been.');
    await say('I asked them every day that summer. Some days I asked nicely. I looked for one sock. I went through the vacuum cleaner bag on the back porch with a fork.');
    await say('That first Sunday they called me up to the front. Pastor Dale put his hand on my head, and the men put their hands on him, and they prayed for the lying spirit to come out of me. It took forty minutes. It was the kindest thing anybody did for me that year.');
    await say('Afterward a woman I didn\'t know gave me a peppermint and asked how my sister was. She had me mixed up with one of the Dunham boys.');
    await say('I asked Mom about the angel game. She said there had never been any angel game. Dad said there had, and he\'d thrown it out. It was the only thing about that trip they ever told differently.');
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
    await say('There were four hooks by the back door and three coats. The coats were on the first three. When company came, they put their coats on a chair.');
    await say('I asked Mom why nobody used the last hook. She looked at it for quite a while. "It\'s only a hook, honey," she said.');
    V.clear(); V.bg('cork'); AU.setDrone(.45); AU.music('lullaby', { vol: .35 });
    V.add('crayon', A.crayon({ seed: 4 }), { x: 4, y: 6, r: -6, tape: true });
    await say('Mom kept everything I drew in second through fifth grade. I found the folder when we cleaned out the house after she passed. In every single drawing there is a girl next to me with her face scribbled out.');
    await say('I don\'t remember scribbling them out. I remember drawing her face. Every time.');
    await say('When we cleaned out her kitchen I found a black crayon in the junk drawer, behind the twist ties. Worn flat on one side, the way a crayon wears when you press very hard and very fast and don\'t look at what you\'re doing. There are always crayons in a drawer like that.');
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
  }

  /* =========================================================
     4 — Turning it down
     ========================================================= */
  async function part4() {
    await V.chapter('4 OF 7', 'Turning it down', '1987 \u2013 1989');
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
    await say('He led the singing, and he drank, and there was the track. That is why it was Niagara Falls. A family vacation is a thing you can say out loud in church.');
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
    await say('Two years. Every doctor, every office, every polite letter. And the only person who ever said her name back to me said it with his last breath. And he was the one who gave me the game.');
    await say('I told Mom what he said. She held my face in both her hands and said he was very confused at the end, honey. He was on so much medicine.');
    await say('She didn\'t ask me who Tabby was. She had asked that every time for two years. She never asked it again.');
    await say('That night I woke up at two and heard her in the kitchen. Plates. I sat on the stairs where she couldn\'t see me and counted. One for Dad, who was dead. One for her. One for me. One more.');
    await say('She stood looking at the table for a long time. Then she put two back in the cupboard, very quietly, and went to bed. In the morning she said she hadn\'t slept so well in years.');
    V.bg('black');
    await say('I went to college. I was fine.');
    await say('I was fine for almost two months.', { style: 'letter' });
  }

  /* =========================================================
     5 — Fifteen kopeks
     ========================================================= */
  async function part5() {
    await V.chapter('5 OF 7', 'Fifteen kopeks', 'October 1992');
    V.bg('static', { bright: 40, roll: true }); AU.setDrone(.5);
    V.add('mall', A.photo({ seed: 61, scene: 'arcade', people: [], w: 300, h: 190, caption: 'Galaxy Games, my last week', date: "'92 10 30" }), { x: 6, y: 6, r: -3, tape: true });
    await say('I was eighteen and living in the dorms and mostly okay. There was a dying mall two bus stops from campus with an arcade in the lower level called Galaxy Games. I worked there four nights a week. I emptied the coin boxes and wiped the screens.');
    await say('It was closing at the end of October. Everything in it was for sale. The owner asked me to make a list of what was in the back.');
    V.add('door', A.doc({ head: 'EMPLOYEES ONLY', width: 200, body: 'NO ADMITTANCE<br>THIS DOOR IS ALARMED<br><br><span class="hand">(it wasn\'t)</span>' }), { x: 62, y: 10, r: 5 });
    await say('The door was propped open with a mop bucket.');
    V.clear(); V.bg('store'); const real = await TW.Room.ready('store');
    if (!real) { V.bg('black'); V.add('store', A.storeroom(), { x: 0, y: 0, r: 0, nodrag: true, cls: 'fullbg noshadow', z: 1 }); }
    await say('Storage. A dozen cabinets under drop cloths, like furniture in a dead person\'s house. And one that wasn\'t covered.');
    const spots = [
      { k: 'sheets', x: 4, y: 22, w: 30, h: 58, label: 'the covered cabinets', fn: async () => { await say('A driving game. A boxing game. A gun game with the gun cut off at the cable. Normal things. I wrote them all down.'); } },
      { k: 'black', x: 43, y: 18, w: 13, h: 64, label: 'the black one', fn: async () => {
        await say('It had been spray painted black all over, sloppily, the screen bezel and the coin door included. No marquee. No name. The paint had run in drips down the side like it was done in a hurry.');
        await say('It was unplugged. I put my hand flat on the side of it, and it was warm. The water heater was on the other side of that wall.'); } },
      { k: 'panel', x: 56, y: 30, w: 6, h: 50, label: 'the back panel', fn: async () => {
        V.add('pcb', A.doc({ head: 'BOARD', width: 260, body: 'no manufacturer marks.<br>every chip scratched clean with something sharp.' }), { x: 68, y: 40, r: -4, tape: true });
        await say('The back panel was off. I am not an electronics guy, but I know what a board looks like. Every chip had been scratched clean with a knife. Whoever did it didn\'t want anybody to know whose board it was.'); } },
    ];
    await (real ? TW.Room.walk(spots) : V.hotspots(spots));
    await say('I plugged it in.');
    await TW.Vig.play('quarter');
    await say('It was Rapture Raiders. I knew it before the picture had finished warming up. But it was better than ours. It had more colors, and the clouds moved, and the light came down through them. And every word on it was in Russian.');
    await say('My quarter was too big for the slot. It wouldn\'t go in at all. Neither would a nickel. A dime and a penny fell straight through and came out in the little cup.');
    V.clear(); V.bg('paper', { color: '#d5ceb8' });
    V.add('dict', A.doc({ head: 'Russian\u2013English Dictionary', width: 270, body: '<b>восхищение</b>, <i>n.</i><br>1. delight; admiration.<br>2. <i>(rel.)</i> a being carried off; rapture.<br><br><span class="hand">same word</span>' }), { x: 5, y: 6, r: -2, tape: true });
    await say('The library at school had a Russian dictionary. It took me two evenings to do the title screen. The bottom line said <i>drop in a coin</i>, and then it said fifteen, and then an abbreviation.');
    V.add('coin', A.doc({ head: 'WORLD COINS, 1901\u2013PRESENT', width: 270, body: '<b>U.S.S.R. \u2014 15 KOPEKS</b><br>copper-nickel-zinc<br>diam. 19.56 mm<br>wt. 2.5 g<br><br><span class="hand">penny = 19.05<br>half a millimeter!!</span>' }), { x: 58, y: 10, r: 3, tape: true });
    await say('There was a book of coins, too. A penny is half a millimeter too small. That\'s about five sheets of paper.');
    await say('The man at the coin shop said he\'d had a whole coffee can of them. They weren\'t worth anything. Somebody had come in that week and bought the can.');
    await say('So I made one. I drew it off the picture in the book. I cut it out of candle wax with a hobby knife, under the desk lamp, and pressed it in plaster.');
    V.clear(); await TW.Vig.play('glue');
    await say('The first one was school glue. It came out clear, and you could bend it. By morning it had shrunk. It was the size of a dime.');
    await TW.Vig.play('pour');
    await say('For the next one I bought a pewter spoon at the Salvation Army, and melted it on my roommate\'s hot plate. He asked what I was making. I told him it was for a class.');
    await say('The date on the one in the book was 1961. You can turn 1961 upside down and it\'s still 1961. I noticed that at about four in the morning.');
    await say('I waited for the last Friday, when we had closed.');
    await TW.Vig.play('coin');
    AU.sfx('coin');
    await say('One coin. It said nine. In the corner it was already asking for the second player.');
    TW.Vig.close();
    AU.sfx('coin');
    const r = await game(cabinet());
    const res = r.tabitha || 'never';
    TW.save.set('tabitha', res);
    V.clear(); V.bg('black'); AU.setDrone(.9);
    if (res === 'held') await say('I held on. I don\'t know why. I knew the rule. I held on and she was flashing and I held on.', { style: 'nightmare', center: true });
    else if (res === 'let') await say('I let go. That was the rule. I let go of her. I have thought about that one second more than anything else in my life.', { style: 'nightmare', center: true });
    else if (res === 'shot') await say('I didn\'t let go. Something hit me, and when I looked she wasn\'t there. I have told it both ways.', { style: 'nightmare', center: true });
    else await say('I never reached her. She came down so slow and I never reached her.', { style: 'nightmare', center: true });
    await say('And then the flashlight.', { style: 'nightmare', center: true });
    await run({ set: 'mall', goal: 5600, seed: 21, followAt: 4, music: 'arcade', sour: 60, warpFrom: .2,
      lines: [[.04, '"HEY!"'], [.2, 'I ran. The mall was closed and all the gates were down.'], [.45, 'The guard didn\'t run. He didn\'t have to.'], [.7, 'He was about sixty. He stopped at the fountain and put his hands on his knees.'], [.92, 'I don\'t remember getting back to my dorm.']],
      memories: ['her color was pink', 'TABITHA', 'she was on the ship', 'she was the ship?', 'she was waiting'] });
    V.clear(); V.bg('paper', { color: '#cfc7b0' });
    V.add('c3', A.clip({ seed: 41, paper: 'The Campus Ledger', date: 'NOVEMBER 4, 1992', head: 'Lower Level Arcade Shutters For Good', sub: 'Owner thanks "the kids who came every day"', words: 90 }), { x: 8, y: 6, r: -3, tape: true });
    V.add('c4', A.note('I went back on Monday with a screwdriver.<br><br>the storeroom was empty. swept. the drop cloths were folded in a pile.<br><br>there was a square on the floor where the paint dust wasn\'t.<br><br>my coin was in the middle of it.', 'lined'), { x: 58, y: 18, r: 4 });
    await say('I went back on Monday. The storeroom had been swept. The owner said he\'d had everything hauled. He said a lot of the junk back there had never been his, people left things. He asked me how the list was coming.');
    await say('I looked up the name on that last ship. It\'s in the Book of Acts. There is a woman in Joppa who gets sick and dies, and they send for Peter, and he turns to the body and tells her to get up. It\'s the same in their Bible as it is in ours, only they spell it with a <i>v</i>. So it was a name out of the Bible, in a game that was full of them.');
    await say('That was the night I started drinking, and the year after that is when I started with everything else.', { style: 'letter' });
  }

  /* =========================================================
     6 — The bad years, and the others
     ========================================================= */
  async function part6() {
    await V.chapter('6 OF 7', 'The others', '1993 \u2013 1999');
    V.bg('void', { r: 120 }); AU.setDrone(.7);
    await say('I am going to go fast through this part, because I don\'t remember a lot of it.');
    await say('Drinking. Then pills, which was funny, if you think about it. Years of doctors handing me pills to make me not mind, and now I was buying them.');
    V.clear(); V.bg('ward');
    V.add('od', A.doc({ head: 'ADMISSION \u2014 1994-02-11', width: 300, body: 'HANSON, A. J., 19 y.o.<br>Unresponsive on arrival. Naloxone x2.<br>Pt states on waking: "she saved my place"<br>' }), { x: 30, y: 10, r: -2 });
    await say('In February 1994 I died for about a minute and a half in the back of an ambulance. When they brought me back the first thing I said, according to the chart, was <i>she saved my place</i>.');
    await say('I got clean after that. I wish I could tell you it was for her. It wasn\'t. I wanted to save myself. Tabby, I\'m sorry. I needed to save somebody and I was the only one I could reach.');
    V.clear(); V.bg('paper', { color: '#d8d2bf' });
    V.add('na', A.note('7 AM meeting, St. Bart\'s basement. coffee. a woman with a laugh that made me turn around.<br><br>(I married her.)', 'white'), { x: 62, y: 52, r: 4 });
    await say('I met my wife at a 7 AM meeting in a church basement. I turned around because of her laugh. I have never told her why.');
    V.add('sit', A.doc({ head: 'SOCIETY OF ACTUARIES \u2014 EXAM P', width: 280, stamp: 'PASS', body: 'Candidate: HANSON, Andrew J.<br>Probability. 3 hours.<br><br><span class="hand">sober 19 months.<br>numbers don\'t lie to you.<br>(that\'s what I thought.)</span>' }), { x: 58, y: 30, r: 3, tape: true });
    await say('I went back to school that fall. Math, summers too. I graduated in June 1996. I married her that August. It turned out I was good at it. Numbers held still. Numbers did not tell you that you made them up.');
    await say('So now I\'m an actuary. I build the tables that tell an insurance company how many of every hundred thousand people will be alive next year. I am almost never wrong. I took a job where everybody gets counted.');
    await say('Mom died in 1997. Near the end I asked her one more time. She thought about it, the way she\'d thought about the hook. "If there had been a little girl," she said, "I\'d have been so glad, Andy."');
    V.clear(); V.bg('rain');
    await say('I found the boards in 1995. People romanticize it. It was a hundred lonely people at three in the morning, each one holding a piece of a different puzzle and insisting it was the same puzzle.');
    // Buffalo
    V.add('gary', A.photo({ seed: 120, scene: 'hotel', people: [{ c: '#6a5a3a', hair: '#888' }], w: 260, h: 170, caption: 'Buffalo, 1995. "Gary"', date: '95 04 11' }), { x: 6, y: 6, r: -3, tape: true });
    await say('Buffalo, 1995. A diner off the Thruway. "Gary." He said his twin brother was taken in 1987. He had a cartridge in a sandwich bag. It was charcoal grey, and it had a seal. Ours never had a seal. I didn\'t say so. He wanted four hundred dollars.');
    const c1 = await V.choose(['Pay him', 'Walk away']);
    TW.save.set('gary', c1 === 0 ? 1 : 0);
    if (c1 === 0) {
      V.add('fake', A.doc({ head: 'what I bought', width: 240, stamp: 'FAKE', body: 'a grey sports cartridge<br>with a color photocopy of a gold angel<br>glued on with rubber cement.<br><br><span class="hand">$400. I don\'t regret it. I would have paid anything to be wrong in a different way.</span>' }), { x: 56, y: 20, r: 6 });
      await say('I paid. It was a sports game with a color photocopy glued to the front. When I peeled it off, the original label underneath was a game I owned as a kid. I\'m not proud. I would have paid anything.');
    } else {
      await say('I walked away. In the parking lot I looked back through the window and he was already on the phone, laughing, and he did not look like a man who had lost a brother. He looked like a man who had found a market.');
    }
    V.clear(); V.bg('black');
    V.clear(); V.bg('paper', { color: '#d2c9ae' });
    V.add('tul', A.photo({ seed: 140, scene: 'school', people: [{ c: '#555' }, { c: '#835' }, { c: '#445' }, { c: '#663' }, { c: '#355' }], w: 300, h: 170, caption: 'Tulsa. Thursdays.', date: '97 02 06' }), { x: 4, y: 6, r: -2, tape: true });
    V.add('tul2', A.note('11 of us.<br>11 different games.<br>a racing game, a pinball table, a board game, a TV show nobody else saw.<br>11 sisters, brothers, a son.<br><br>NOBODY ELSE HAD AN ANGEL.', 'lined'), { x: 56, y: 10, r: 4 });
    await say('Tulsa, 1997. A church basement on Thursdays. Deb ran it. Eleven of us. Every one of us had lost somebody nobody else remembered. Every one of us had a different thing that took them. A pinball table. A board game. A TV channel.');
    await say('I sat in that circle and listened and I felt worse instead of better. Because if it was all of these things, then it was none of them. Then it was just us. Eleven people who needed there to have been someone.');
    await say('Deb had put out twelve chairs. She always put out one extra. "For whoever," she said.');
    V.clear(); V.bg('paper', { color: '#cfc7b0' });
    await say('Every vacation for three years, I\'ve picked a town that used to have an arcade in it. My wife thinks I like old arcades. She has been very patient. The girls think it\'s fun.');
    await say('And then in April I got this.');
    V.add('mail', A.doc({ head: 'From: wkowal@starhaven.invalid', width: 380, body: 'Subject: your posts<br>Date: April 19, 1999<br><br>Dear Andy,<br><br>My wife showed me the message board. I had no idea. My brother Pete and I made that game in 1985 and 86, in our mother\'s garage in Tonawanda.<br><br>I still have the master disk. I am clearing out the garage and it is either you or the dump. I would rather hand it to somebody than mail it.<br><br>I work days. I could meet you in Niagara Falls some night after my shift, say around midnight.<br><br>Wes Kowal' }), { x: 28, y: 6, r: -1, tape: true });
    await say('I picked the night. He didn\'t ask why that one.');
    await say('I have read that message a few hundred times, looking for the trick in it. He spells everything right. He sounds like a man who is cleaning out his garage.');
    V.clear(); V.bg('black');
    await say('That is everything. It\'s half past eleven. He\'s supposed to be here in half an hour.');
    await say('If anyone reading this remembers a girl named Tabitha Samantha Hanson, born January 9, 1980, who went to Niagara Falls with her family in June 1987, please reply. Anything. A school picture. The name on a list.', { style: 'letter' });
    await say('Tabby was real.', { style: 'letter' });
    await say('\u2014 Andy', { style: 'hand' });
  }

  /* =========================================================
     7 — Wes
     ========================================================= */
  async function part7() {
    const WES = { who: 'WES' }, room = time => V.bg('motel', { lvl: 0, tvOn: false, time });
    await V.chapter('7 OF 7', 'Wes', 'June 3rd, 1999, 11:52 PM');
    V.clear(); room('11:52'); AU.setDrone(.25);
    await sleep(900); AU.sfx('knock'); await sleep(700);
    await say('He was early, too.');
    await say('He was in his thirties, in a work jacket with the name of a garage door company on it, and he had a padded envelope inside the jacket to keep it dry. He wiped his feet. He kept wiping them after they were clean.');
    await say('"You\'re Andy," he said. "I\'m Wes. That\'s some rain."');
    await say('He took the chair by the window. He put the envelope on the table and left his hand on it. I sat on the bed. I had a page of questions, and I couldn\'t find it, and it was in my hand.');
    const ask = {
      'Who made it?': async () => {
        await say('"Me and my brother. Pete did the program and I did the pictures. Two winters, in our mother\'s garage, with a space heater. I was twenty. Pete was nineteen."', WES);
        await say('"We thought the fallen ones got a raw deal. We thought nobody had ever thought of that before."', WES);
        await say('"The wheels and the eyes and that, people think we made it up. That\'s Ezekiel. We went to Mass every day of our lives. I just drew what it said."', WES); },
      'How did my father end up with one?': async () => {
        await say('"We had forty made up. My uncle brought in those hundred-game things by the crate, he knew a place. We sold maybe nine. Then our mother read the instructions."', WES);
        await say('"She was going to burn them. She had the can out in the driveway, she had the matches. And she couldn\'t do it, because there\'s an angel on the label. I drew every one of those by hand. She couldn\'t burn an angel."', WES);
        await say('"So they went to the rummage sale at St. Amelia\'s, in with my uncle\'s junk. A few boxes of it. She put ours on the bottom, so nobody would see it until they got home."', WES);
        await say('I said that somebody must have bought a box and taken it up to Batavia, and sold it to my father for five dollars.');
        await say('"That\'d be about right," Wes said. "What did you think it was?"');
        await say('Twelve years. It was a rummage sale.'); },
      'What is taken up is not remembered. What does that mean?': async () => {
        await say('He had to think. Then he laughed, and then he saw my face and stopped.');
        await say('"You don\'t keep the ship," he said. "When you go up a level. You\'re on one of the big ships and you go up, and the next level starts and you haven\'t got it anymore. Pete ran out of memory. He couldn\'t get it to carry over. So he wrote it up like Scripture."', WES); },
      'Has it ever done anything to anybody?': async () => {
        await say('He turned the envelope around on the table so that it was square with the edge.');
        await say('"People write to me," he said. "There\'s a fellow in Ohio. I tell everybody the same thing. It\'s five levels and then a screen with our names on it. I must have seen it a thousand times. I\'ve still got everybody I started with."', WES);
        await say('Then he thought about it. "Well, Pete died in February. But that was his heart."', WES); },
    };
    for (let q = Object.keys(ask); q.length;) { const c = await V.choose(q.map(k => '"' + k + '"')); await ask[q[c]](); q = q.filter((_, i) => i !== c); }
    room('12:04');
    await say('"You had the cartridge, though," he said. "Hardly anybody did. I\'m sorry about the two-player thing."', WES);
    await say('I asked him what two-player thing.');
    await say('"It won\'t start with one. Pete put that in. The two of you have to press at the same time. He said nobody ought to have to do it alone."', WES);
    await sleep(900);
    await say('I didn\'t say anything. I could hear the ice machine.');
    await say('"You <i>can</i>," he said. "With one person. When I was testing I used to hold the second one between my knees." He showed me, with his knees. "How old were you?"', WES);
    await say('"Thirteen," I said. "That night."');
    await say('"You\'d have had the legs for it, then."', WES);
    await say('I said I didn\'t remember. I don\'t.');
    V.add('fl', A.floppy({ title: 'RAPTURE RAIDERS', sub: 'MASTER  6/3/86', sub2: 'do not lend', w: 220, note: 'P.K. + W.K.' }), { x: 38, y: 10, r: 4, sfx: 'thump' });
    await say('I had brought four hundred dollars. He took forty, for gas. He said his wife just wanted the garage back.');
    await say('He stopped in the door with his hood up. "You want me to stay while you run it?" he said. "It\'s better with company."', WES);
    const c = await V.choose(['"No. Thank you."', '"You must have to be up early."']);
    await say(c ? '"Six," he said, and he looked glad to be asked. I listened to his truck until I couldn\'t hear it.' : 'He nodded. I listened to his truck until I couldn\'t hear it.');
    V.remove('fl');
    await say('It was twenty past twelve. It wasn\'t my birthday anymore.');
    await say('It was an ordinary disk. It went into the laptop with an ordinary click, and the light came on.');
    await V.choose(['PRESS START']); AU.sfx('start'); V.hideText();
    const r = await H.play({ level: 'easy' });
    V.show('novel'); V.clear(); room(r.won ? '1:31' : '1:06'); AU.setDrone(.2, 1500); TW.save.set('finished', r.won ? 1 : 0);
    if (r.won) {
      await say('That was all of it. Five levels, and two brothers\' names, and a score. Then it went back to the title and waited, the way they do.');
      await say('I looked behind me. I would like to tell you that I didn\'t.');
    } else {
      await say(`I didn\'t finish. I got as far as ${['the sky', 'the glass', 'the wheels', 'the city', 'the throne'][r.stage || 0]}, and I took my hands off the keys and let it go on without me. It doesn\'t take long.`);
      await say('I know how it ends. It ends with their names. He told me.');
    }
    await say('Two beds. My bag was on one of them, and Mae\'s rabbit was on the other.');
    await say('I had always thought that when I got to the end of it I would know. It\'s a good game. They were nineteen and twenty. I think she would have liked the wheels.');
    AU.sfx('key');
    await say('I called home on the motel phone. It rang twice.');
    await say('I told my wife I wasn\'t at a conference. She said she knew that. And then I told her all of it: the box, and the bathroom, and the rubber band. It took more than an hour. She had known about the hospital. She\'d thought it was for something else.');
    await say('When I stopped, she didn\'t say anything for a while. I could hear Junie\'s mobile going around.');
    await say('"What was she like?" my wife said.');
    await sleep(700);
    await say('Nobody had ever asked me that. They always asked me who.');
    await say('I talked until it got light.');
    V.clear(); V.bg('drive', { src: 'assets/found/video/road_night_1.webm', tint: 'rgba(255,170,90,.2)' }); AU.music('lullaby', { vol: .35, slow: 1.2 });
    await say('I drove home the way Dad drove it. The rain quit somewhere past Utica. For a while I didn\'t look in the back, and then I did. Two car seats, and about a pound of Cheerios.');
    V.clear(); V.bg('paper', { color: '#d9c9a4' });
    await say('They had held supper. Mae was doing the plates. She\'s two, so it takes a while, and nobody is allowed to help. She carries them one at a time with both hands, and she says it every time she puts one down. "One. One. One. One."');
    await say('When my father died my mother kept saying it, about the people in the other car. That poor whole family. There were three of them. And I had thought, before I could stop myself, <i>no. A whole family is four.</i>');
    await say('I counted the table. I always do.');
    await say('Four.');
    await sleep(600);
    await say('I sat down.');
    V.bg('black'); AU.stopMusic(3); AU.setDrone(0, 2500); V.clear(); await sleep(1200);
    TW.save.set('done', Date.now());
  }

  return { game, run, cartridge, cabinet, TAB, parts: [part1, part2, part3, part4, part5, part6, part7] };
})();
