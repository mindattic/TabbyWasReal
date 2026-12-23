/* story2.js — pages 4–7, and what happens after you finish reading. */
'use strict';
(() => {
  const V = TW.VN, A = TW.ART, AU = TW.AU, sleep = TW.sleep, clamp = TW.clamp, ST = TW.STORY;
  const say = (t, o) => V.say(t, o);
  const { DAD, MOM, ANDY, TAB, IMG } = ST;

  /* =========================================================
     PAGE 4 — The Black Cabinet
     ========================================================= */
  async function page4() {
    await V.chapter('PAGE 4 OF 7', 'The Black Cabinet', 'October 1992');
    V.bg('static', { bright: 40, roll: true }); AU.setDrone(.5);
    V.add('mall', A.photo({ seed: 61, scene: 'arcade', people: [], w: 300, h: 190, caption: 'Galaxy Games, last week open', date: "'92 10 30" }), { x: 6, y: 6, r: -3, tape: true });
    await say('I was eighteen and living in the dorms and mostly okay. There was a dying mall two bus stops from campus with an arcade in the lower level called Galaxy Games. It was closing. Everything in it was for sale.');
    await say('I went down on the last Friday because I had a roll of quarters and nothing to do. That\'s what I told myself.');
    V.add('door', A.doc({ head: 'EMPLOYEES ONLY', width: 200, body: 'NO ADMITTANCE<br>THIS DOOR IS ALARMED<br><br><span class="hand">(it wasn\'t)</span>' }), { x: 62, y: 10, r: 5 });
    await say('The door in the back was propped open with a mop bucket. I don\'t know why I went through it. I would like to say I heard the music. I don\'t think I did. I think I just knew.');
    V.clear(); V.bg('store'); const real = await TW.Room.ready('store');
    if (!real) { V.bg('black'); V.add('store', A.storeroom(), { x: 0, y: 0, r: 0, nodrag: true, cls: 'fullbg noshadow', z: 1 }); }
    await say('Storage. A dozen cabinets under drop cloths, like furniture in a dead person\'s house. And one that wasn\'t covered.');
    const spots = [
      { k: 'sheets', x: 4, y: 22, w: 30, h: 58, label: 'the covered cabinets', fn: async () => { await say('A driving game. A boxing game. A gun game with the gun cut off at the cable. Normal things. I lifted every sheet. I don\'t know what I thought would be under them.'); } },
      { k: 'black', x: 43, y: 18, w: 13, h: 64, label: 'the black one', fn: async () => {
        await say('It had been spray painted black all over, sloppily, the screen bezel and the coin door included. No marquee. No name. The paint had run in drips down the side like it was done in a hurry.');
        await say('It was plugged in. It was warm. The coin door was taped shut, but the screen said CREDIT 9. And up in the corner, blinking: 2P.'); } },
      { k: 'panel', x: 56, y: 30, w: 6, h: 50, label: 'the back panel', fn: async () => {
        V.add('pcb', A.doc({ head: 'BOARD', width: 260, body: 'no manufacturer marks.<br>every chip scratched clean with something sharp.<br>one sticker, on the biggest chip:<br><br><span style="color:#a80;font-size:20px">\u2726 a gold angel \u2726</span><br><br><span class="hand">same sticker. same angel.</span>' }), { x: 68, y: 40, r: -4, tape: true });
        await say('The back panel was off. I am not an electronics guy, but I know what a board looks like. Every chip had been scratched clean with a knife. Except one. It had a sticker on it. A little gold angel.'); } },
    ];
    await (real ? TW.Room.walk(spots) : V.hotspots(spots));
    await say('I pressed START.');
    AU.sfx('coin');
    const r = await ST.game(ST.arcade1987());
    const res = r.tabitha || 'never';
    TW.save.set('tabitha', res);
    V.clear(); V.bg('black'); AU.setDrone(.9);
    if (res === 'held') await say('I held on. I don\'t know why. I knew the rule. I held on and she was flashing and I held on.', { style: 'nightmare', center: true });
    else if (res === 'let') await say('I let go. That was the rule. I let go of her. I have thought about that one second more than anything else in my life.', { style: 'nightmare', center: true });
    else if (res === 'shot') await say('I didn\'t let go. Something hit me, and when I looked she wasn\'t there. I have told it both ways.', { style: 'nightmare', center: true });
    else await say('I never reached her. She came down so slow and I never reached her.', { style: 'nightmare', center: true });
    await say('And then the flashlight.', { style: 'nightmare', center: true });
    await ST.run({ set: 'mall', goal: 5600, seed: 21, followAt: 4, music: 'arcade', sour: 60, warpFrom: .2,
      lines: [[.04, '"HEY!"'], [.2, 'I ran. The mall was closed and the gates were down and every store was a store I didn\'t recognize.'], [.45, 'The guard didn\'t run. He didn\'t have to.'], [.7, 'His shoes didn\'t make any sound on the tile.'], [.92, 'I don\'t remember getting back to my dorm.']],
      memories: ['her color was pink', 'TABITHA', 'she was on the ship', 'she was the ship?', 'she was waiting'] });
    V.clear(); V.bg('paper', { color: '#cfc7b0' });
    V.add('c3', A.clip({ seed: 41, paper: 'The Campus Ledger', date: 'NOVEMBER 4, 1992', head: 'Lower Level Arcade Shutters For Good', sub: 'Owner: "No black machine on any inventory I ever signed"', words: 90 }), { x: 8, y: 6, r: -3, tape: true });
    V.add('c4', A.note('I went back on Monday with a screwdriver.<br><br>the storeroom was empty. swept. the drop cloths were folded in a pile.<br><br>there was a square on the floor where the paint dust wasn\'t.', 'lined'), { x: 58, y: 18, r: 4 });
    await say('I went back on Monday. The storeroom had been swept. There was a clean rectangle on the floor where something had stood for a long time.');
    await say('That was the night I started drinking, and the year after that is when I started with everything else.', { style: 'letter' });
  }

  /* =========================================================
     PAGE 5 — Twelve Years
     ========================================================= */
  async function page5() {
    await V.chapter('PAGE 5 OF 7', 'Two Years', '1992 \u2013 1994');
    V.bg('void', { r: 160 }); V.fx('breathe'); AU.setDrone(1); AU.music('dream', { vol: .4, slow: 1.4 }); AU.sour(80);
    const shards = [
      ['rx2', A.doc({ head: 'ER DISCHARGE', width: 220, body: 'HANSON, A.<br>intoxication, mixed<br>released to self<br><span class="hand">tall man in the waiting room</span>' })],
      ['pawn', A.doc({ head: 'PAWN TICKET #0386', width: 200, body: 'video game console, grey, 2 controllers<br>$60.00<br><span class="hand">it came home with us from the motel. Dad said we always had it.<br>kept the checkers cartridge. couldn\'t sell it. couldn\'t look at it.</span>' })],
      ['motel', A.photo({ seed: 102, scene: 'hotel', people: [{ tall: true }], w: 180, h: 120, date: "'93 3 3" })],
      ['bus', A.note('saw him on the 22 bus.<br>same suit. same face.<br>1987 to 1993 and he did not age', 'red')],
      ['scr', A.scrawl('dont leave tabby behind', 40)],
      ['moteL2', A.photo({ seed: 103, scene: 'street', people: [ANDY], w: 160, h: 110, blur: 2, date: "'93 ?? ??" })],
      ['bill', A.doc({ head: 'FINAL NOTICE', width: 200, body: 'ACCOUNT HOLDER: A. J. HANSON<br><s>A. JAMES HANSON</s><br>AMOUNT DUE: \u2588\u2588\u2588' })],
    ];
    const lines = [
      'I am going to go fast through this part because I don\'t remember a lot of it, and some of what I remember I don\'t trust.',
      'Drinking. Then pills, which was funny, if you think about it. Years of doctors handing me pills to make me forget her and now I was buying them to do the same thing myself.',
      'Then things that weren\'t pills.',
      'I lived in a lot of places. In every one of them, at some point, there was a tall man.',
      'In a waiting room. On the bus. Across the street, under a streetlight, looking up.',
      'I told myself what the doctors had told me. I told myself I was sick.',
    ];
    for (let i = 0; i < shards.length; i++) {
      V.add(shards[i][0], shards[i][1], { x: 4 + ((i * 37) % 70), y: 4 + ((i * 23) % 60), r: (i % 2 ? -1 : 1) * (4 + i * 2), drift: true, twitch: i % 3 === 0 });
      if (lines[i]) await say(lines[i], { style: i % 2 ? '' : 'nightmare' });
      if (i % 2) V.flash(i % 4 === 1 ? '#fff' : A.photo({ seed: i, scene: 'falls', people: [TAB('smear')], w: 200, h: 140 }).toDataURL(), 60);
    }
    V.fx('none'); V.clear(); AU.stopMusic(2);
    V.bg('void', { r: 40 });
    await say('There is a dream I had over and over in those years. It\'s the woods behind the house on Elm Street. On Ember Street. I am little and I am running, and somebody is a little way ahead of me, laughing, and I can never quite see who.');
    await ST.run({ set: 'jungle', goal: 7000, seed: 33, followAt: 14, warpFrom: 0, sour: 30, music: 'lullaby',
      lines: [[.04, 'wait up'], [.2, 'WAIT UP'], [.38, 'The trees started looking like the trees in a game. Same tree, over and over.'], [.58, 'And I thought: oh. Oh, it always was.'], [.8, 'Somebody ahead of me, laughing.'], [.97, 'I woke up on a bathroom floor in Fitchburg.']],
      memories: ['her laugh', 'her laugh (it was my laugh)', 'was it?', 'it was hers', 'it was hers', 'it was hers'] });
    V.clear(); V.bg('paper', { color: '#d6cdb2' });
    V.add('nh', A.doc({ head: 'from a library book, halfway house, 1993', width: 360, body:
      '<i>"...and I forgot that I was a son of kings, and I served their king; and I forgot the pearl for which my parents had sent me, and by reason of the heaviness of their food I fell into a deep sleep."</i><br>\u2014 The Hymn of the Pearl<br><br>' +
      '<span class="hand">heaviness of their food. deep sleep. THAT IS THE PILLS</span>' }), { x: 4, y: 4, r: -2, tape: true });
    await say('In 1993 I was in a halfway house in Holyoke and the only books on the shelf were romance novels and a paperback of something called the Nag Hammadi Library. Gnostic gospels. Dug up in a jar in Egypt in 1945.');
    await say('I read it because it was the only thing there I hadn\'t read. I read it four times.');
    V.add('apj', A.doc({ head: 'The Secret Book of John', width: 330, body:
      'The chief ruler, Yaldabaoth, is made in the shape of a <b>lion-faced serpent</b>, his eyes like flashing fire. He made for himself twelve authorities and seven powers to rule over the heavens, and he said:<br><i>"I am God, and there is no other God beside me."</i><br><br><span class="hand">THE LION MAN. TABBY CALLED HIM THE LION MAN. THE MANUAL CALLED HIM THE ALMIGHTY.</span><br><span class="hand">ATHOTH. YAO. SABAOTH. BELIAS. THE SHIPS. THE NAMES ON THE SHIPS</span>' }), { x: 52, y: 6, r: 3, tape: true });
    V.string('nh', 'apj');
    await say('Here is what the Gnostics believed, in the short version a junkie in a halfway house would understand. The world was not made by God. It was made by something lesser that <i>thinks</i> it is God. A lion-faced thing called Yaldabaoth. He has rulers under him, the Archons, and their whole job is to keep us here. Asleep. Forgetting where we came from.');
    V.add('ps', A.doc({ head: 'Pistis Sophia (paraphrase, my notes)', width: 330, stamp: 'LETHE', body:
      'Before a soul is sent back down, the <b>Receivers</b> (paralemptores) of the rulers bring it a cup filled with the water of forgetfulness, and it drinks, and it forgets all the regions through which it has passed.<br><br><span class="hand">tall. fair. in suits. RECEIVERS. they don\'t take you. they take the remembering of you.</span>' }), { x: 24, y: 48, r: -3 });
    V.string('apj', 'ps');
    await say('And there was this: in one of the texts, before a soul is sent back into the world, servants of the rulers bring it a cup. The water of forgetfulness. The soul drinks and forgets everything.');
    await say('The texts call those servants the Receivers.');
    await say('I am not a religious man. I want to be clear. But I sat on that bunk and I thought about a man in a suit, behind a counter, saying <i>it has already been paid for</i>. And I thought: it was never a game. It was a cup. Everybody who plays it to the end drinks.');
    await say('Mom drank. Dad drank. The hotel, the school, the registry, the whole world drank. And I fell asleep at the start of stage two, so I never finished my cup.');
    await say('That is why I remember. That is the only reason. I fell asleep.', { style: 'letter' });
    V.clear(); V.bg('ward');
    V.add('od', A.doc({ head: 'ADMISSION \u2014 1994-02-11', width: 300, body: 'HANSON, A. J., 19 y.o.<br>Unresponsive on arrival. Naloxone x2.<br>Pt states on waking: "she kept my place"<br>' }), { x: 30, y: 10, r: -2 });
    await say('In February 1994 I died for about a minute and a half in the back of an ambulance. When they brought me back the first thing I said, according to the chart, was <i>she kept my place</i>.');
    await say('I got clean after that. I wish I could tell you it was for her. It wasn\'t. I wanted to save myself. Tabby, I\'m sorry. I needed to save somebody and I was the only one I could reach.');
    V.add('na', A.note('7 AM meeting, St. Bart\'s basement. coffee. a woman with a laugh that made me turn around.<br><br>(I married her.)', 'white'), { x: 62, y: 52, r: 4 });
    await say('I met my wife at a 7 AM meeting in a church basement. I turned around because of her laugh. I have never told her why.');
    V.add('sit', A.doc({ head: 'SOCIETY OF ACTUARIES \u2014 EXAM P', width: 280, stamp: 'PASS', body: 'Candidate: HANSON, Andrew J.<br>Probability. 3 hours.<br><br><span class="hand">sober 19 months.<br>numbers don\'t lie to you.<br>(that\'s what I thought.)</span>' }), { x: 58, y: 30, r: 3, tape: true });
    await say('I went back to school that fall. Math, summers too. I graduated in June 1996. I married her that August. It turned out I was good at it. Numbers held still. Numbers did not tell you that you made them up.');
    await say('Now I am an actuary. I build life tables. I tell an insurance company how many of every hundred thousand people will be alive next year, and the year after, and I am almost never wrong. It is the most boring job in the world and I chose it on purpose. I wanted to spend my life somewhere nothing could go missing.');
  }

  /* =========================================================
     PAGE 6 — The Others
     ========================================================= */
  async function page6() {
    await V.chapter('PAGE 6 OF 7', 'The Others', '1994 \u2013 1999');
    V.bg('static', { bright: 30 }); AU.setDrone(.5);
    const posts = [
      ['lostboy_ohio', 'my brother Danny. 1987. we got RR from a man at a flea market. i fell asleep. mom says i\'m an only child. anyone else???'],
      ['sliders_anon', 'LIST YOUR DISCREPANCIES. mine: Ember/Elm (!!!), the hotel name, my dad\'s mustache, which side the falls are on'],
      ['RRseller_716', 'have genuine cart. serious only. cash. buffalo area.'],
      ['deb_tulsa', 'there are more of us than you think. we meet. thursdays. you are not crazy.'],
      ['sethian_77', 'the tall ones are the Receivers. read the Pistis Sophia. do NOT finish the game.'],
    ];
    posts.forEach(([u, t], i) => V.add('p' + i, A.doc({ head: u, width: 300, body: t }), { x: 4 + (i % 3) * 32, y: 4 + Math.floor(i / 3) * 36 + (i % 2) * 6, r: (i % 2 ? 3 : -2), sfx: 'key' }));
    await say('In 1994 I found the boards. Dial-up bulletin boards first, then the newsgroups, then the web ones. I want to be honest about what that was like, because people romanticize it. It was not a support group. It was a hundred lonely people at three in the morning, each one holding a different piece of a different puzzle and insisting it was the same puzzle.');
    await say('Some of them were like me. Some of them were lying. Some of them, I think, were not people.');
    V.clear(); V.bg('rain');
    // Buffalo
    V.add('gary', A.photo({ seed: 120, scene: 'hotel', people: [{ c: '#6a5a3a', hair: '#888' }], w: 260, h: 170, caption: 'Buffalo, 1995. "Gary"', date: '95 04 11' }), { x: 6, y: 6, r: -3, tape: true });
    await say('Buffalo, 1995. A diner off the Thruway. "Gary." He said his twin brother was taken in 1987. He had a cartridge in a sandwich bag. It was charcoal grey, and it had a seal. Mine never had a seal. I didn\'t say so. He wanted four hundred dollars.');
    const c1 = await V.choose(['Pay him', 'Walk away']);
    TW.save.set('gary', c1 === 0 ? 1 : 0);
    if (c1 === 0) {
      V.add('fake', A.doc({ head: 'what I bought', width: 240, stamp: 'FAKE', body: 'a grey sports cartridge<br>with a color photocopy of a gold angel<br>glued on with rubber cement.<br><br><span class="hand">$400. I don\'t regret it. I would have paid anything to be wrong in a different way.</span>' }), { x: 56, y: 20, r: 6 });
      await say('I paid. It was a sports game with a color photocopy glued to the front. When I peeled it off, the original label underneath was a game I owned as a kid. I\'m not proud. I would have paid anything.');
    } else {
      await say('I walked away. In the parking lot I looked back through the window and he was already on the phone, laughing, and he did not look like a man who had lost a brother. He looked like a man who had found a market.');
    }
    V.clear(); V.bg('black');
    V.add('bak', A.photo({ seed: 130, scene: 'street', people: [{ tall: true }], w: 260, h: 170, caption: 'Scranton. "Lou."', date: '96 08 19', blur: 1 }), { x: 30, y: 6, r: 2, twitch: true });
    await say('Scranton, 1996. A motel parking lot at night. "Lou." He never got out of his car, and when he finally did, he kept getting out. He was very tall.');
    await say('He told me my story. Not the version I\'d posted. The real one. The checkers cartridge. The initials. The toothbrushes. Things I had never told anyone.');
    await say('Then he leaned down to the window and asked me, very gently, the way you ask a child: <b>"Andy. Did you finish it?"</b>', { who: 'LOU' });
    const c2 = await V.choose(['"No."', '"Yes."', 'Drive.']);
    V.fx('glitch', 900); AU.sfx('static');
    await say(['He smiled with the bottom half of his face and said, "That\'s all right. There\'s time."', 'He looked at me for a long time and said, "No, you didn\'t." And he was right, and he knew he was right.', 'I drove. I drove until the gas light came on. When I stopped I couldn\'t remember what his car looked like, and I sat there and cried because I understood that was the point.'][c2]);
    V.clear(); V.bg('paper', { color: '#d2c9ae' });
    V.add('tul', A.photo({ seed: 140, scene: 'school', people: [{ c: '#555' }, { c: '#835' }, { c: '#445' }, { c: '#663' }, { c: '#355' }], w: 300, h: 170, caption: 'Tulsa. Thursdays.', date: '97 02 06' }), { x: 4, y: 6, r: -2, tape: true });
    V.add('tul2', A.note('11 of us.<br>11 different games.<br>a racing game, a pinball table, a board game, a TV show nobody else saw.<br>11 sisters, brothers, a son.<br><br>NOBODY ELSE HAD AN ANGEL.', 'lined'), { x: 56, y: 10, r: 4 });
    await say('Tulsa, 1997. A church basement on Thursdays. Deb ran it. Eleven of us. Every one of us had lost somebody nobody else remembered. Every one of us had a different thing that took them. A pinball table. A board game. A TV channel.');
    await say('I sat in that circle and listened and I felt worse instead of better. Because if it was all of these things, then it was none of them. Then it was just us. Eleven people who needed there to have been someone.');
    await say('Deb said that is exactly what they want you to think.');
    V.clear();
    V.add('mike', A.photo({ seed: 150, scene: 'arcade', people: [{ c: '#2a3a5a', hair: '#777' }], w: 240, h: 160, caption: 'Mike H., Albany', date: '98 05 30' }), { x: 30, y: 8, r: 1, tape: true });
    await say('And Albany, 1998. Mike. mikehauser1777. The FAQ guy. Fifty-something, an archivist, a nice man with a cardigan and a basement full of cartridges, floppies and unlabeled VHS tapes.');
    await say('I asked him why he always posted <i>This is fake</i> under the real ones. He said: "Because they read the boards too, Andy. Anything that looks real gets cleaned up. So I make sure nothing looks real."');
    await say('He showed me his drawer of printouts. Posts that had been deleted. Users that had stopped existing. Some of the printouts were blank now. He said they hadn\'t been, when he printed them.', { style: 'letter' });
  }

  /* =========================================================
     PAGE 7 — Vacations
     ========================================================= */
  async function page7() {
    await V.chapter('PAGE 7 OF 7', 'Vacations', '1996 \u2013 now');
    V.bg('paper', { color: '#d8d2bf' });
    V.add('lt', A.doc({ head: 'PERIOD LIFE TABLE \u2014 FEMALES, b. 1980', width: 330, body: '<table style="font:11px monospace;width:100%"><tr><th>age</th><th>l(x)</th><th>d(x)</th><th>q(x)</th></tr><tr><td>0</td><td>100,000</td><td>1,112</td><td>.01112</td></tr><tr><td>1</td><td>98,888</td><td>71</td><td>.00072</td></tr><tr><td>5</td><td>98,701</td><td>29</td><td>.00029</td></tr><tr><td>6</td><td>98,672</td><td>27</td><td>.00027</td></tr><tr style="background:#000;color:#000"><td>7</td><td>98,645</td><td>\u2588\u2588</td><td>\u2588\u2588\u2588\u2588\u2588</td></tr><tr><td>8</td><td>98,622</td><td>22</td><td>.00022</td></tr></table><br><span class="hand">23 girls die at 7. one more goes somewhere that is not in the table.<br>there is no column for "taken up".</span>' }), { x: 6, y: 6, r: -2, tape: true });
    V.add('odds', A.note('P(same stranger, 7 photos, 7 cities, 12 yrs, no aging)<br><br>&lt; 1 in 10<sup>19</sup><br><br>I priced it.<br>nobody would underwrite it.', 'lined'), { x: 60, y: 14, r: 5 });
    await say('Before the map, the math. Because I am an actuary, and this is what I do with fear.');
    await say('Every girl born in 1980 is in a table like this one. Not by name. By count. A hundred thousand of them at birth, ninety-eight thousand six hundred and forty-five still here at seven. I have built that table a hundred times. The number never comes out one short. It should. It never does.');
    await say('That is the thing I cannot get past. If she had died, she would be in the table. If she was never born, the table would be one smaller. The table is perfect. It is perfect the way a carpet is perfect after somebody rolls a body up in it and lays a new one.');
    V.clear();
    V.bg('cork'); AU.setDrone(.35); AU.music('lullaby', { vol: .3 });
    V.add('map', A.map({ w: 680, h: 400 }), { x: 12, y: 4, r: 0, nodrag: true, cls: 'noshadow mapfit' });
    await say('My wife thinks I like old arcades. She thinks it\'s a nostalgia thing. Every vacation for three years, I have picked the town. She has been very patient. The girls think it\'s fun.');
    await say('Here is everywhere I have looked.');
    const pins = [
      [20, 24, 'Portland, OR \u2014 1996', 'Pinball Palace. No.', 'falls'],
      [27, 62, 'Tucson, AZ \u2014 1996', 'Starcade Bowl. The owner said a man in a suit bought "the black one" the week before. Paid cash. Didn\'t need help carrying it.', 'arcade'],
      [53, 30, 'Kenosha, WI \u2014 1997', 'Lucky\'s Family Fun. No.', 'beach'],
      [48, 70, 'Austin, TX \u2014 1997', 'The Pit. A kid said he played it once. He said the second player was already playing when he walked up.', 'arcade'],
      [36, 42, 'Denver, CO \u2014 1998', 'Neon Ghost. Closed. A paper sign on the door with no words on it.', 'street'],
      [80, 30, 'Asbury Park, NJ \u2014 1998', 'Quarter Moon. On the wall, a 1987 photo of the arcade floor. Back corner: a black cabinet. Nobody working there had ever noticed it.', 'arcade'],
      [88, 24, 'my old mall \u2014 1999', 'It\'s a parking lot now. I stood where the storeroom would have been. A tall man was standing at the far end of the lot, looking up.', 'street'],
    ];
    await V.hotspots(pins.map(([x, y, t, d, sc], i) => ({ cls: 'pin', on: 'map', x: x - 3, y: y - 5, w: 6, h: 10, label: t, fn: async () => {
      V.add('pin' + i, A.photo({ seed: 200 + i, scene: sc, people: [{ c: '#2a3a5a' }, ...[{ child: true, c: '#c47' }, { child: true, c: '#4a7' }].slice(0, clamp(+t.slice(-4) - 1996, 0, 2))], tall: true, tallX: .88, tallS: .45, w: 160, h: 110, caption: t.split(' \u2014')[0], date: t.slice(-4) }), { x: 2 + (i * 13) % 80, y: 60 + (i % 2) * 8, r: (i % 2 ? 6 : -6), tape: true });
      await say(d);
    } })), 7);
    await say('Look at the photos. Look in the back of every one of them.');
    V.clear(); V.bg('black'); AU.stopMusic(2);
    const big = A.photo({ seed: 210, scene: 'falls', people: [{ c: '#2a3a5a' }, { child: true, c: '#c47', ht: .5 }, { child: true, c: '#4a7', ht: .4 }], tall: true, tallX: .86, tallS: .55, w: 520, h: 330, caption: 'the girls, 1999', date: '99 04 18' });
    V.add('big', A.real('girls_2018', big, { caption: 'the girls, 1999', date: '99 04 18', w: 520 }), { x: 18, y: 4, r: 0, nodrag: true });
    await say('Find him.', { auto: 300 });
    await V.hotspots([{ on: 'big', x: 80, y: 6, w: 14, h: 58, label: '?', fn: async () => {
      V.flash('#fff', 50);
      V.add('zoom', A.photo({ seed: 5, scene: 'void', people: [], tall: true, tallX: .5, tallS: 1.4, w: 200, h: 260, date: false, caption: '1987 = 1999' }), { x: 62, y: 18, r: 4, twitch: true, sfx: 'thump' });
      await say('Same man. In the window at the hotel in 1987. In the waiting room in 1994. On the 22 bus. At the far end of the lot. In every photo of my daughters.');
      await say('He has not aged one day.');
    } }]);
    V.clear(); V.bg('tv', { lvl: 0 });
    await say('Mae is two. Junie turns one today. She was due on June 3rd. She came on the 2nd, and I have never been so relieved in my life. I need you to understand why I was relieved.');
    V.bg('falls', { clip: 'wall', rate: .55, freak: .6, tall: true, tallX: .8 });
    await say('This June it was twelve years. I am in Niagara Falls. I told my wife it was a conference. The motor inn has a different name now.');
    await say('(It always did.)');
    await say('The girls are at home. I keep calling to check that they are at home.');
    await say('I keep counting them.');
    V.bg('black');
    await say('If anyone reading this remembers a girl named Tabitha Samantha Hanson, born January 9, 1980, who went to Niagara Falls, New York with her family in June 1987, please reply. Please. Anything. A school picture. A teacher. The name on a list.', { style: 'letter' });
    await say('Tabby was real.', { style: 'letter' });
    await say('\u2014 Andy', { style: 'hand' });
  }

  /* =========================================================
     THE FINALE — you press start for him
     ========================================================= */
  async function finale() {
    V.show('novel'); V.clear(); V.bg('static', { bright: 60 }); AU.setDrone(.8);
    await sleep(600);
    await say('andy you fell asleep', { style: 'nightmare', center: true });
    await say('i kept your place', { style: 'nightmare', center: true });
    await say('it is your turn', { style: 'nightmare', center: true });
    V.bg('falls', { clip: 'crowd', rate: .45, freak: 1 }); AU.sfx('staticlong');
    await say('everyone at the railing has stopped', { style: 'nightmare', center: true });
    await say('nobody is taking a picture', { style: 'nightmare', center: true });
    await say('they are all looking up', { style: 'nightmare', center: true });
    V.bg('gold');
    await V.choose(['PRESS START']);
    AU.sfx('start');
    const name = (TW.playerName || 'YOU').toUpperCase();
    const people = ['MOM', 'DAD', 'DR. ELLISON', 'MIKE H.', 'MY WIFE', 'MAE', 'JUNIE', name];
    const r = await ST.game(ST.dream(people));
    const lost = r.lost || [];
    TW.save.set('lost', lost);
    V.clear(); V.bg('gold'); AU.setDrone(0, 3000); AU.music('lullaby', { vol: .6 });
    await say('Awake and rise up out of thy sleep, and remember that thou art a child of kings.', { style: 'nightmare', center: true });
    await say('She was so small. I don\'t know why I thought she\'d be grown. She was exactly where I left her, holding the rabbit by the chewed ear.', { style: 'nightmare', center: true });
    await say('She said "you took forever." I said "I know." I reached for her hand and', { style: 'nightmare', center: true });
    // the pills decide what is standing behind her
    const skipped = TW.save.get('skipped') || 0;
    if (skipped >= 3) {
      V.bg('falls', { clip: 'crowd', rate: .3, freak: 1, tall: true }); AU.sfx('staticlong');
      const c = document.createElement('canvas'); c.width = 90; c.height = 260; A.tallman(c.getContext('2d'), 45, 256, 250);
      V.add('him', c, { x: 62, y: 4, w: 150 });
      await say('Behind her, at the rail, the tall man. He isn\'t looking up anymore.', { style: 'nightmare', center: true });
      await say('He is looking past me. At you.', { style: 'nightmare', center: true });
      await say('You skipped your pills. ' + (TW.save.get('took') ? Math.min(skipped, 6) + ' nights.' : 'Every night.') + ' He could see you dreaming the whole time. Now he knows your face, and you still don\'t know hers.', { style: 'nightmare', center: true });
      V.remove('him'); V.bg('gold');
    } else if (skipped === 0) {
      document.body.style.transition = 'filter 4s'; document.body.style.filter = 'grayscale(1) blur(1.5px)';
      await say('It is very quiet. Everything has gone the soft grey of the pills.', { style: 'nightmare', center: true });
      await say('I can\'t make out her face. I never could. That is what the pills are for.', { style: 'nightmare', center: true });
      await say('Don\'t forget your pills.', { style: 'nightmare', center: true });
      document.body.style.filter = '';
    } else {
      await say('For one second I could almost see her face. Then the pills caught up with me.', { style: 'nightmare', center: true });
    }
    if (lost.length) {
      await say('I do not remember ' + lost.join(', ') + '.', { style: 'nightmare', center: true });
      if (lost.includes(name)) await say('I do not remember you. I\'m sorry. You held on too.', { style: 'nightmare', center: true });
    } else {
      await say('I didn\'t lose anybody this time. I didn\'t hold on to anyone. I just flew.', { style: 'nightmare', center: true });
    }
    await say('The cup was very cold.', { style: 'nightmare', center: true });
    const cup = TW.save.get('cup');
    if (cup === 0) await say('I had refused it once, in a chapel in a parking lot, and she drank it for me. This time there was nobody to take the second of anything.', { style: 'nightmare', center: true });
    else if (cup === 1) await say('I had drunk from it once already, in a chapel in a parking lot. The second time is easier. Ask anyone who has done anything twice.', { style: 'nightmare', center: true });
    if (TW.save.get('renounced') === 1) await say('Somewhere a man in a powder-blue tuxedo drew a neat line through two initials. I didn\'t feel it. That is what a renunciation is for.', { style: 'nightmare', center: true });
    const pen = TW.save.get('penance');
    if (pen != null) await say(['I had asked somebody to say her name once, before they slept. I will never know if they did. I think that is what asking is.', 'I had told somebody to forget her. Nobody has ever done what I asked so quickly.', 'I had told somebody to go to sleep. I know what I said. I know who said it first.'][pen], { style: 'nightmare', center: true });
    await say('I let go of the rabbit. I don\'t remember letting go of the rabbit.', { style: 'nightmare', center: true });
    AU.sfx('choir', 1.2);
    V.bg('static', { bright: 220 }); await sleep(1600);
    V.bg('black'); AU.stopMusic(); AU.setDrone(0, 500);
    await sleep(1500);
    TW.save.set('done', Date.now());
    TW.save.set('eaten', (TW.save.get('eaten') || 0) + 1);
  }

  Object.assign(ST, { page4, page5, page6, page7, finale, pages: [ST.page1, ST.page2, ST.page3, page4, page5, page6, page7] });
})();
