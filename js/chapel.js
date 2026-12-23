/* chapel.js — THE SILVER BELLS WEDDING CHAPEL, NIAGARA FALLS
   Open 24 hours. Weddings, baptisms, funerals, remembrances. No waiting.
   It stands across the lot from the vending machine, where the laundry room was when Andy checked in. The chain
   comes off the door for the vending machine, so on nights 2, 4 and 6 he walks a little farther than the machine.
   Every sacrament here is the same sacrament: something is let go of, and somebody signs for it. */
(function () {
  const TW = window.TW, { sleep, AU } = TW;
  const N = 320, M = 180;

  /* ---------------- the chapel, drawn at 320x180 ---------------- */
  function draw(g, Nn, Mn, t, o) {
    if (o.out) return outside(g, t, o);
    const fl = .85 + Math.sin(t * 9) * .05 + Math.sin(t * 23) * .04;
    // walls: a pink that was white once
    g.fillStyle = '#4a3a3c'; g.fillRect(0, 0, N, M);
    const bx = 70, bw = 180, by = 24, bh = 92, fy = by + bh;
    g.fillStyle = '#b8a0a0'; g.fillRect(bx, by, bw, bh);
    g.fillStyle = '#9a8486'; g.beginPath(); g.moveTo(0, 0); g.lineTo(bx, by); g.lineTo(bx, fy); g.lineTo(0, M); g.fill();
    g.beginPath(); g.moveTo(N, 0); g.lineTo(bx + bw, by); g.lineTo(bx + bw, fy); g.lineTo(N, M); g.fill();
    g.fillStyle = '#d8ccc0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(bx, by); g.lineTo(bx + bw, by); g.lineTo(N, 0); g.fill(); // acoustic tile
    g.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 40; i++) g.fillRect((i * 37) % N, (i * 11) % by, 1, 1);
    // floor: shag, and the runner
    g.fillStyle = '#6a5a4a'; g.beginPath(); g.moveTo(0, M); g.lineTo(bx, fy); g.lineTo(bx + bw, fy); g.lineTo(N, M); g.fill();
    g.fillStyle = '#c86a8a'; g.beginPath(); g.moveTo(N / 2 - 50, M); g.lineTo(N / 2 - 14, fy); g.lineTo(N / 2 + 14, fy); g.lineTo(N / 2 + 50, M); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 9; i++) g.fillRect(N / 2 - 14 - i * 4, fy + i * 7, 28 + i * 8, 1);
    // the window behind the altar: a lightbox. the angel is holding a cup. there is no bulb.
    const wx = N / 2 - 22, wy = by + 6, ww = 44, wh = 58;
    g.fillStyle = '#2a1a10'; g.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
    const cols = ['#3a5aa8', '#a83a3a', '#d8b040', '#3a8a5a', '#7a3aa0'];
    for (let y = 0; y < wh; y += 8) for (let x = 0; x < ww; x += 8) { g.fillStyle = cols[((x * 7 + y * 3) / 8 | 0) % cols.length]; g.fillRect(wx + x, wy + y, 8, 8); }
    g.fillStyle = '#f0e8d0'; g.fillRect(wx + 18, wy + 18, 8, 26); g.fillRect(wx + 15, wy + 24, 14, 4); // the figure
    g.fillStyle = '#f8f0f0'; g.fillRect(wx + 19, wy + 12, 6, 6); // face, too pale
    g.strokeStyle = '#f8d040'; g.beginPath(); g.ellipse(wx + 22, wy + 11, 6, 2, 0, 0, 7); g.stroke(); // halo
    g.fillStyle = '#e8e8f0'; g.fillRect(wx + 4, wy + 18, 12, 18); g.fillRect(wx + 28, wy + 18, 12, 18); // wings
    g.fillStyle = '#c8a020'; g.fillRect(wx + 28, wy + 26, 5, 5); g.fillRect(wx + 29, wy + 31, 3, 3); // the cup
    g.fillStyle = 'rgba(0,0,0,.5)'; for (let i = 0; i <= ww; i += 8) g.fillRect(wx + i, wy, 1, wh); for (let i = 0; i <= wh; i += 8) g.fillRect(wx, wy + i, ww, 1);
    const glow = g.createRadialGradient(N / 2, wy + wh / 2, 6, N / 2, wy + wh / 2, 90);
    glow.addColorStop(0, `rgba(255,250,230,${.35 * fl})`); glow.addColorStop(1, 'rgba(255,250,230,0)');
    // an arch of plastic flowers
    for (let a = 0; a <= 24; a++) { const th = Math.PI * a / 24, r = 40; g.fillStyle = a % 3 ? '#f0d0dc' : '#fff'; g.fillRect(N / 2 - Math.cos(th) * r - 2, wy + 30 - Math.sin(th) * r * .9, 4, 4); }
    // altar, candles that are bulbs
    g.fillStyle = '#ece4d8'; g.fillRect(N / 2 - 26, fy - 22, 52, 22); g.fillStyle = '#d0c4b4'; for (let i = 0; i < 52; i += 4) g.fillRect(N / 2 - 26 + i, fy - 14, 2, 14);
    [-20, 18].forEach(dx => { g.fillStyle = '#eee'; g.fillRect(N / 2 + dx, fy - 34, 3, 12); g.fillStyle = `rgba(255,200,90,${fl})`; g.fillRect(N / 2 + dx, fy - 37, 3, 3); });
    // the hymn board
    g.fillStyle = '#3a2414'; g.fillRect(28, 44, 26, 40); g.fillStyle = '#f0ead8'; g.font = '6px monospace';
    (o.hymn ? ['PS 91', '  11', '  12', 'RV 8:1'] : ['', '', '', '']).forEach((s, i) => g.fillText(s, 30, 52 + i * 9));
    // the register on its brass stand, open
    g.fillStyle = '#a8883a'; g.fillRect(30, 118, 3, 22); g.fillRect(24, 139, 15, 3); g.fillStyle = '#f4eee0'; g.fillRect(22, 112, 20, 7); g.fillStyle = '#8a7a6a'; g.fillRect(31, 112, 1, 7);
    // the font: a birdbath full of milk
    g.fillStyle = '#c8c4bc'; g.fillRect(262, 118, 6, 26); g.fillRect(254, 142, 22, 5); g.fillRect(250, 112, 30, 6);
    g.fillStyle = '#fbfaf4'; g.fillRect(252, 111, 26, 3);
    // folding chairs, and who is in them
    for (let r = 0; r < 4; r++) for (let side = 0; side < 2; side++) for (let c = 0; c < 3; c++) {
      const s = .6 + r * .16, y = fy + 8 + r * 15, x = side ? N / 2 + 22 + c * 22 * s + r * 6 : N / 2 - 22 - (c + 1) * 22 * s - r * 6;
      g.fillStyle = '#e8e4dc'; g.fillRect(x, y, 14 * s, 3); g.fillRect(x + 1, y - 10 * s, 2, 10 * s); g.fillRect(x + 11 * s, y - 10 * s, 2, 10 * s); g.fillRect(x, y - 11 * s, 14 * s, 3);
      const reserved = r === 0 && side === 1 && c === 0;
      if (reserved) { g.fillStyle = '#fff'; g.fillRect(x + 2, y - 7 * s, 10 * s, 4); }
      if (o.full && !reserved && (r + c + side) % 4 !== 3) { // bathrobes. all facing the altar. until they aren't.
        g.fillStyle = ['#7a8aa0', '#a07a6a', '#8a9a7a', '#c0b0a0'][(r + c) % 4]; g.fillRect(x + 1, y - 20 * s, 12 * s, 18 * s);
        g.fillStyle = o.turned ? '#efe8dc' : '#3a2a1a'; g.fillRect(x + 3 * s, y - 28 * s, 8 * s, 8 * s);
        if (o.turned) { g.fillStyle = '#111'; g.fillRect(x + 4.5 * s, y - 25 * s, 1, 1); g.fillRect(x + 8 * s, y - 25 * s, 1, 1); }
      }
    }
    // the minister, in powder blue
    if (o.walt) { g.fillStyle = '#9ab8d8'; g.fillRect(N / 2 - 5, fy - 50, 10, 30); g.fillStyle = '#f2ede4'; g.fillRect(N / 2 - 3, fy - 58, 6, 7); g.fillStyle = '#111'; g.fillRect(N / 2 - 2, fy - 48, 4, 2); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = glow; g.fillRect(0, 0, N, M); g.globalCompositeOperation = 'source-over';
    const vg = g.createRadialGradient(N / 2, M / 2, 40, N / 2, M / 2, 210); vg.addColorStop(0, 'rgba(0,0,0,.05)'); vg.addColorStop(1, `rgba(0,0,0,${o.dark ? .85 : .6})`);
    g.fillStyle = vg; g.fillRect(0, 0, N, M);
  }
  // the lot at night: the vending machine, and across from it, where the laundry room was, a chapel
  function outside(g, t, o) {
    g.fillStyle = '#05060c'; g.fillRect(0, 0, N, M);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${.2 + (i % 3) * .15})`; g.fillRect((i * 71) % N, (i * 29) % 60, 1, 1); }
    g.fillStyle = '#16161a'; g.fillRect(0, 118, N, M - 118); // asphalt
    g.fillStyle = '#e8e0a0'; for (let i = 0; i < 6; i++) g.fillRect(20 + i * 50, 150, 2, 28); // parking stripes
    // the vending machine, on the left, the only light he trusts
    g.fillStyle = '#a02020'; g.fillRect(18, 82, 26, 46); g.fillStyle = 'rgba(255,240,220,.9)'; g.fillRect(22, 86, 18, 28);
    // the chapel: white stucco, a steeple made of plywood
    const cx = 170;
    g.fillStyle = '#d8d4cc'; g.fillRect(cx - 50, 70, 100, 58);
    g.fillStyle = '#c8c4bc'; g.beginPath(); g.moveTo(cx - 56, 72); g.lineTo(cx, 46); g.lineTo(cx + 56, 72); g.fill();
    g.fillStyle = '#d8d4cc'; g.fillRect(cx - 6, 20, 12, 28); g.beginPath(); g.moveTo(cx - 8, 22); g.lineTo(cx, 6); g.lineTo(cx + 8, 22); g.fill();
    g.fillStyle = '#c8a040'; g.fillRect(cx - 1, 0, 2, 8); g.fillRect(cx - 3, 2, 6, 2);
    // door, and a stained window lit from nothing
    g.fillStyle = '#5a3a2a'; g.fillRect(cx - 9, 98, 18, 30);
    g.fillStyle = `rgba(255,250,230,${.7 + Math.sin(t * 2) * .1})`; g.fillRect(cx - 34, 84, 12, 18); g.fillRect(cx + 22, 84, 12, 18);
    // the neon. it buzzes. one letter is out.
    const on = Math.sin(t * 13) > -.7;
    g.fillStyle = '#1a1014'; g.fillRect(cx - 50, 56, 100, 11); g.fillStyle = '#444'; g.fillRect(cx - 40, 67, 2, 6); g.fillRect(cx + 38, 67, 2, 6);
    g.font = 'bold 8px monospace'; g.fillStyle = on ? '#ff6ab0' : '#5a2a40'; g.fillText('SILVER BELLS CHAPE', cx - 45, 64); g.fillStyle = '#3a1a28'; g.fillText('L', cx + 36, 64);
    g.font = '5px monospace'; g.fillStyle = '#ff9ad0'; g.fillText('OPEN 24 HRS  NO WAITING', cx - 34, 79);
    // the drive-up window, like a bank
    g.fillStyle = '#c8c4bc'; g.fillRect(cx + 52, 92, 30, 36);
    g.fillStyle = `rgba(255,200,120,${.75 + Math.sin(t * 3) * .08})`; g.fillRect(cx + 58, 98, 18, 14);
    g.fillStyle = '#ff9ad0'; g.font = '5px monospace'; g.fillText('CONFESSIONS', cx + 51, 89);
    g.fillStyle = '#555'; g.fillRect(cx + 92, 108, 4, 20); g.fillStyle = '#777'; g.fillRect(cx + 89, 104, 10, 8); // the speaker post
    if (o.wagon) { // a wood-sided wagon, lights off, waiting its turn
      const wx = -70 + Math.min(1, t / 5) * 210; // rolls up with no engine noise and stops where he stood
      g.fillStyle = '#5a3a22'; g.fillRect(wx, 136, 66, 16); g.fillStyle = '#8a6438'; g.fillRect(wx + 4, 141, 58, 6); // wood on the sides
      g.fillStyle = '#4a3020'; g.fillRect(wx + 6, 126, 56, 11);
      g.fillStyle = '#3a4a5a'; g.fillRect(wx + 9, 128, 14, 7); g.fillRect(wx + 26, 128, 14, 7); g.fillRect(wx + 43, 128, 16, 7); // glass
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(wx + 10, 128, 3, 2); g.fillRect(wx + 27, 128, 3, 2);
      g.fillStyle = '#0a0a0c'; g.fillRect(wx + 6, 150, 12, 9); g.fillRect(wx + 48, 150, 12, 9); g.fillStyle = '#888'; g.fillRect(wx + 10, 153, 4, 3); g.fillRect(wx + 52, 153, 4, 3);
      g.fillStyle = '#e8a8c0'; g.fillRect(wx + 10, 130, 3, 4); g.fillRect(wx + 10, 128, 1, 2); g.fillRect(wx + 12, 128, 1, 2); // something small and pink in the way-back, facing backward
    }
    const vg = g.createRadialGradient(N / 2, M / 2, 60, N / 2, M / 2, 220); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)');
    g.fillStyle = vg; g.fillRect(0, 0, N, M);
  }

  /* ---------------- helpers ---------------- */
  // walk to them in the 3D chapel, or click where they are drawn
  const spots = async (list, need) => await TW.Room.ready('chapel') ? TW.Room.walk(list, need) : TW.VN.hotspots(list, need);
  const V = () => TW.VN, A = () => TW.ART;
  const say = (t, o) => TW.VN.say(t, o);
  const WALT = { who: 'THE MINISTER' };
  const name = () => (TW.playerName || 'guest');
  const today = () => { const d = new Date(); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  const yearsOut = () => Math.max(1, new Date().getFullYear() - 1999);
  function words(n) { return ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n] || String(n); }

  const REGISTER = () => `<table class="reg"><tr><th>Name</th><th>Received</th><th>Sponsor</th><th>Remembered by</th></tr>
    <tr><td>CORINNE A. ——</td><td>Aug 1983</td><td>a church raffle</td><td><s>her brother</s></td></tr>
    <tr><td>PETER KOWAL</td><td>June 3 1986</td><td>D. KOWAL (mother)</td><td><s>mother</s> <small>(revoked)</small></td></tr>
    <tr><td>WESLEY ——</td><td>June 3 1986</td><td>D. KOWAL</td><td></td></tr>
    <tr><td>DANIEL R. ——</td><td>Mar 1987</td><td>a flea market</td><td><s>lostboy_ohio</s></td></tr>
    <tr class="reg-hers"><td>TABITHA SAMANTHA HANSON</td><td>June 3 1987</td><td>R. HANSON (father)<br><small>paid in full</small></td><td>A. J. H.${TW.save.get('renounced') === 1 ? '' : ' <small>(pending)</small>'}</td></tr>
    <tr><td>JENNIFER ——</td><td>Apr 1996</td><td>a swap meet</td><td><s>KYL</s></td></tr>
    <tr class="reg-wet"><td>${name().toUpperCase()}</td><td>${today()}</td><td>andyhanson74</td><td></td></tr></table>`;

  const CATECHISM = `<div class="cat"><b>A CATECHISM FOR THE SECOND PLAYER</b><br><small>for use in the pews. please return to the rack.</small>
    <p><b>Q. Who made you?</b><br>A. The Almighty made me, in a garage, with a soldering iron.</p>
    <p><b>Q. Why did He make you?</b><br>A. To keep somebody's place, and to be taken up, and not to be remembered.</p>
    <p><b>Q. What is a sacrament?</b><br>A. An outward sign of something taken away.</p>
    <p><b>Q. How many sacraments are there?</b><br>A. Seven, one for each night a man stays in a room.</p>
    <p><b>Q. What is Heaven?</b><br>A. The top of the screen.</p>
    <p><b>Q. What is Purgatory?</b><br>A. A room that gets smaller until it fits you.</p>
    <p><b>Q. What is Hell?</b><br>A. To be remembered by only one person.</p>
    <p><b>Q. Where is God?</b><br>A. God is everywhere. God is in the white. Do not look at the window.</p>
    <p><b>Q. Who is my neighbour?</b><br>A. Whoever is on the other side of the wall. Do not answer them.</p>
    <p><b>Q. What must I do to be saved?</b><br>A. Let go when they flash.</p>
    <p><b>Q. What must I do to be remembered?</b><br>A. <span class="cat-gone">&nbsp;</span></p>
    <small>Nihil obstat. Imprimatur: P. &amp; W., Tonawanda, 1986.</small></div>`;

  /* ---------------- night 2: a baptism. nobody has ever brought a baby. ---------------- */
  async function baptism() {
    const v = V();
    v.clear(); v.bg('chapel', { out: true }); AU.setDrone(.3, 1500);
    AU.sfx('bell'); await sleep(900);
    await say('On the way back from the machine I heard a bell. Not a church bell. The electric kind, a carillon off a tape, playing a tune I knew before I knew where from. It was the song Tabby used to hum. It is not a real song. I have looked.');
    await say('Across the lot, where the laundry room was when I checked in, there is a wedding chapel.');
    v.add('sign', A().doc({ head: 'SILVER BELLS CHAPEL', width: 230, body: 'OPEN 24 HOURS<br>WEDDINGS &middot; BAPTISMS<br>FUNERALS &middot; REMEMBRANCES<br>DRIVE-UP WINDOW<br><br><b>NO WAITING</b>' }), { x: 4, y: 8, r: -3, tape: true });
    await say('Niagara Falls is full of wedding chapels. They have been selling honeymoons here for a hundred years. New York makes you wait a day between the license and the wedding. The sign says no waiting. I never noticed before that you could get anything else at one.');
    if (await TW.Room.ready('chapel')) await TW.Room.walk([{ k: 'chapel', label: 'the chapel', fn: async () => { AU.sfx('step'); } }]);
    v.clear(); v.bg('chapel', { walt: true }); AU.setDrone(.4, 1500);
    await say('White folding chairs. A pink runner. Plastic flowers on an arch. A man at the front in a powder-blue tuxedo with a clip-on bow tie and a name tag. The name tag says WALT. Under that, smaller, it says RECEIVING.');
    await say('"There he is. We\'ve been holding the twelve o\'clock for you."', WALT);
    await spots([
      { k: 'font', x: 76, y: 56, w: 14, h: 30, label: 'the font', fn: async () => {
        await say('A birdbath from a garden centre, set up on the right like a font. It is full to the brim with milk. Cold. Not a skin on it.');
        await say('I looked in it the way you look in water. The face in the milk was mine. It was thirteen.'); } },
      { k: 'register', x: 4, y: 58, w: 20, h: 20, label: 'the register', fn: async () => {
        v.add('reg', A().doc({ head: 'REGISTER OF RECEIVINGS', width: 470, body: REGISTER() }), { x: 18, y: 4, r: -1, tape: true, sfx: 'thump' });
        await say('A guest book on a brass stand, the kind for signing at a wedding. It isn\'t for weddings. The heading says REGISTER OF RECEIVINGS.');
        await say('Her whole name. The date. And under Sponsor, in a hand I know from every birthday card I ever got: <b>R. HANSON (father)</b>. Paid in full.');
        await say('In a baptism the child can\'t speak, so the sponsor speaks for her. He makes the promises. He answers the questions. My father stood up for my sister in this book, and whatever they asked him, he said yes.');
        await say('There\'s a line under hers. The ink is still wet. The name is <b>' + name() + '</b>. The date is ' + today() + '. I can count years. I count them for a living. That is ' + words(yearsOut()) + ' years from tonight.');
        await say('I don\'t know who that is. I think you might.');
        v.remove('reg'); } },
      { k: 'pew', x: 10, y: 80, w: 26, h: 16, label: 'the pew rack', fn: async () => {
        v.add('cat', A().doc({ head: 'tract, pew rack, row 1', width: 360, body: CATECHISM }), { x: 30, y: 2, r: 2, tape: true });
        await say('A little stapled booklet in the back of every chair, where a hymnal should be. A catechism. Questions and answers, the way the nuns taught my mother. The last answer has been taken out so neatly the page closed up around it.');
        v.remove('cat'); } },
      { k: 'window', x: 42, y: 14, w: 16, h: 36, label: 'the window', fn: async () => {
        AU.sfx('whine');
        await say('Stained glass, but it\'s a lightbox. An angel with a gold halo, holding out a cup. I have seen that window in a photograph. It is in a church in Tonawanda, New York. I passed the exit for Tonawanda on the way in. It is ten miles from this parking lot. I turned the radio up when I saw the sign, and I have not written that down until now.');
        await say('I looked behind the lightbox for the bulb. There is no bulb. There is no back. It is lit from the same white as my window.'); } },
    ], 3);
    v.bg('chapel', { walt: true, dark: true });
    await say('"We do one every night at midnight," Walt said. "Nobody has ever brought a baby. That\'s all right. The sponsor answers for the child. The child doesn\'t have to be here. That\'s rather the point."', WALT);
    await say('He opened the register to her line and read it off like minutes from a meeting.');
    await say('"June third, nineteen eighty-seven. Do you renounce her? <i>He did.</i> And all her works? <i>He did.</i> And all her empty promises? <i>He did.</i>"', WALT);
    await say('"A good sponsor," Walt said. "Paid in full."', WALT);
    await say('I asked him paid what. Paid with what. Dad never had anything; that was the whole trouble with Dad. Walt only smiled the way the girls in the betting windows at the track used to smile at him, past him, at whoever was next, and turned the page back to where it had been.');
    await say('It is a figure of speech. It is what they write when the fee for the chapel is settled. I have decided that, and I am going to go on deciding it.');
    await say('"Every child gets a second sponsor, in case the first one dies. You\'re the second. You always took the second of anything." He stopped. "No. That was her."', WALT);
    await say('"Andrew James. Do you renounce her?"', WALT);
    const c = await v.choose(['"I do."', '"I do not."', '(say nothing)']);
    TW.save.set('renounced', c === 1 ? 0 : 1);
    if (c === 0) {
      AU.sfx('reverse');
      await say('I don\'t know why I said it. It was so easy. It was like signing a form at the dentist.');
      await say('"Paid in full," Walt said, kindly, and drew one neat line through my initials. The milk in the font went flat as a mirror.', WALT);
    } else if (c === 1) {
      AU.sfx('thump'); v.fx('shake', 500);
      await say('"Then there\'s a balance outstanding." He wrote <i>contested</i> in the margin in pencil. Then he looked at my hands for a long time, like the money should be in them.', WALT);
      await say('"Somebody always settles," he said. "That\'s what a sponsor is."', WALT);
    } else {
      await say('I didn\'t say anything. Walt smiled with the bottom half of his face.');
      await say('"Silence is consent, in a chapel. Ask any bride."', WALT);
    }
    v.clear(); v.bg('black');
    await say('The chain was on when I got back to the room. I was outside, and the chain was on. Then I was inside, and the chain was on. I would like you to think about that the way I have been thinking about it.');
  }

  /* ---------------- night 4: the drive-up confessional. the window confesses to him. ---------------- */
  function sins() {
    const s = TW.save.d, out = [];
    // no line about her ship until the arcade scene has set a result
    if (s.tabitha === 'held') out.push('I held on to her when she was flashing. I knew the rule. I held on anyway, because I wanted to be the one who didn\'t let go.');
    if (s.tabitha === 'let') out.push('I let go of her when she flashed. It was the rule. I have been proud of keeping a rule.');
    if (s.tabitha === 'shot') out.push('I tell people I let go of her, because that was the rule. Something hit me first. I think something hit me first.');
    if (s.tabitha === 'never') out.push('She came down so slowly, and I didn\'t reach her. I told myself I tried.');
    if (s.gary) out.push('I gave four hundred dollars to a man in a diner to be wrong in a different way.');
    if ((s.took || 0) > 0) out.push('I took the pills ' + words(s.took) + (s.took === 1 ? ' night' : ' nights') + '. Not to get well. To stop minding.');
    if ((s.skipped || 0) > 0) out.push('I didn\'t take them. I wanted to see. I wanted it more than I wanted to rest, and that is a kind of greed.');
    if (s.typed) out.push('I typed her name into a machine, just to see what it would do. Like it was a cheat code.');
    if (s.renounced === 1) out.push('A man in a blue tuxedo asked me if I renounced her, and I let him write it down.');
    if (!out.length) out.push('My dad told me to take care of her. I didn\'t.');
    return out;
  }
  async function confession() {
    const v = V();
    v.clear(); v.bg('chapel', { out: true, booth: true }); AU.setDrone(.35, 1500);
    await say('The chapel has a drive-up window, like a bank. Over it, in pink hand-lettering: <b>CONFESSIONS &middot; DRIVE UP &middot; PLEASE HAVE YOUR SINS READY</b>. There is a speaker on a post, the kind you order a hamburger from.');
    await say('I don\'t have a car here. I mean, I do. It\'s in the lot. I walked up to the window on foot like a fool and stood where the car is supposed to be, and the speaker clicked on.');
    AU.sfx('static', .4);
    await say('"Bless me, Andrew," it said, "for I have sinned. It has been twelve years since my last confession."', { who: 'THE WINDOW' });
    await say('I am not a Catholic. I know enough to know that is the wrong way round. The one in the box is supposed to say it to the one behind the window.');
    const list = sins();
    for (const l of list) await say('"' + l + '"', { who: 'THE WINDOW' });
    await say('Every one of those was mine. I want to be clear. Nobody knows some of those things. I have not written some of them down even here.');
    AU.setDrone(.6, 800);
    await say('"And I have been sitting very still, at night, in front of a screen, reading about a man in a motel room, when I should have been asleep."', { who: 'THE WINDOW' });
    await say('That one wasn\'t mine.');
    v.bg('chapel', { out: true, dark: true });
    await say('I put my eye to the grille. There is no priest on the other side. There is a face, very close, lit blue the way a face is lit by a television in a dark room. It is not looking at me. It is reading. Its lips are moving a little, the way some people\'s do.');
    await say('They are moving now.');
    const c = await v.choose(['"I\'m here."', '(say nothing)', '(look away from the screen)']);
    if (c === 0) {
      await say('"Then you know about her now," I said. "I\'m sorry. That\'s how it goes from one person to the next. It isn\'t the game. It was never the game. It\'s the remembering."');
    } else if (c === 1) {
      await say('You didn\'t say anything. That\'s all right. The Receivers don\'t either. I have never once heard one of them answer a direct question.');
    } else {
      await say('You looked away. I saw you do it. The blue went off your face for a second, and then it came back, because you came back. Everyone comes back.');
    }
    await say('The speaker clicked. A different voice now, Walt\'s, the one that says RECEIVING on its tag: "For your penance, Andy, you give it one."', { who: 'THE WINDOW' });
    const p = await v.choose(['"Remember her."', '"Forget her."', '"Go to sleep."']);
    TW.save.set('penance', p);
    await say(['"Remember her," I told the face. "Once. Before you sleep tonight. Tabitha Samantha Hanson. Pink. A rabbit with one ear chewed flat. That\'s all I\'m asking."',
      '"Forget her," I told it. I was trying to protect you. I want that on the record. Things that remember her get cleaned up.',
      '"Go to sleep," I told it. It is what Tabby told me. It\'s the worst thing anyone ever said to me and it was meant as a kindness.'][p]);
    AU.sfx('bell');
    await say('"<i>Ego te absolvo,</i>" said Walt\'s voice, and the window went dark.', { who: 'THE WINDOW' });
    await say('I looked it up later on the laptop. Absolvo. It doesn\'t mean <i>forgive</i>. It means <i>I loosen</i>. I untie. I let go.');
    await say('Every sacrament in that building is the same sacrament.');
    v.bg('chapel', { out: true, wagon: true });
    AU.sfx('thump');
    await say('When I turned around there was a car behind me with its lights off, waiting its turn at the window. A wagon. Brown, with the wood on the sides. Somebody small was in the way-back, facing backward.');
    await say('I stepped out of the lane. It didn\'t pull forward. It was waiting for me to finish.');
    v.clear(); v.bg('black');
    await say('When I looked back from my door the lane was empty. The speaker was still on. I could hear it breathing.');
  }

  /* ---------------- night 6: a requiem Mass for persons who were not ---------------- */
  async function requiem() {
    const v = V();
    v.clear(); v.bg('chapel', { full: true, walt: true, hymn: true }); AU.setDrone(.5, 1500); AU.music('lullaby', { vol: .25, slow: 1.6 });
    AU.sfx('bell');
    await say('Every chair in the chapel was taken. The woman from the ice machine. The man in the Boeing jacket. The nurse from Room 4. The man who drives the train. People I have never seen. Bathrobes and slippers, and over the bathrobes, white surplices, like altar boys.');
    await say('They were singing Tabby\'s song. They had words for it. I didn\'t know it had words.');
    await say('One chair in the front row was empty. There was a card on it that said RESERVED.');
    await spots([
      { k: 'hymn', x: 8, y: 22, w: 12, h: 26, label: 'the hymn board', fn: async () => {
        v.add('hy', A().doc({ head: 'TONIGHT', width: 360, body: '<p><b>Psalm 91:11&ndash;12</b><br><i>For he shall give his angels charge over thee, to keep thee in all thy ways. They shall bear thee up in their hands, lest thou dash thy foot against a stone.</i></p><p><b>Revelation 8:1</b><br><i>And when he had opened the seventh seal, there was silence in heaven about the space of half an hour.</i></p><span class="hand">the drawer bible falls open to psalm 91 every night. bear thee up. TAKEN UP.</span>' }), { x: 30, y: 6, r: -2, tape: true });
        await say('Psalm 91. The Bible in my drawer falls open to it every night. <i>They shall bear thee up in their hands.</i> I always read that as a comfort. Read it the way the manual reads. Bear thee up. Take thee up.');
        v.remove('hy'); } },
      { k: 'reserved', x: 54, y: 66, w: 10, h: 12, label: 'the reserved chair', fn: async () => {
        await say('A white folding chair like the rest. The seat is warm. On the card, under RESERVED, in crayon: <b>2P</b>.'); } },
      { k: 'crowd', x: 26, y: 62, w: 48, h: 30, label: 'the congregation', fn: async () => {
        v.bg('chapel', { full: true, walt: true, hymn: true, turned: true }); AU.sfx('thump');
        await say('I walked up the side aisle to see their faces. All of them turned to look at me at the same moment, the way the ships did, the way everything on the screen did.');
        await say('They weren\'t unkind faces. They were patient. They looked like people at a wedding who know something about the groom.');
        v.bg('chapel', { full: true, walt: true, hymn: true }); } },
    ], 2);
    AU.stopMusic(2);
    // the litany
    await say('Then Walt read the names, and they answered him.');
    const LIT = [['Corinne.', 'We do not remember her.'], ['Peter. Wesley.', 'We do not remember them.'], ['Daniel.', 'We do not remember him.'], ['Jennifer, who got the high score.', 'We do not remember her.']];
    for (const [n, r] of LIT) { await say(n, WALT); await say(r, { who: 'ALL', style: 'nightmare', center: true }); }
    await say('Tabitha.', WALT);
    await sleep(600);
    await say('Nobody answered. All of them were looking at me.');
    const c1 = await v.choose(['"I remember her."', '(say nothing)']);
    if (c1 === 0) { AU.sfx('reverse'); await say('"I remember her," I said, too loud, in a chapel, like a man objecting at a wedding. Walt waited until it had finished echoing. Then he went on as if I had coughed.'); }
    else await say('I didn\'t say anything. I want to tell you it was fear. It was manners. You don\'t speak in the middle of the litany.');
    await say(name() + '.', WALT);
    await say('We do not remember them.', { who: 'ALL', style: 'nightmare', center: true });
    await say('That is your name. I know that because you typed it in at the start, before any of this, when the screen asked you for a name you wanted to be remembered by.');
    // the homily
    v.bg('chapel', { full: true, hymn: true, dark: true });
    await say('The nurse from Room 4 gave the homily. She stood at the front in her surplice and her slippers and spoke very plainly, the way you tell a family the news.');
    await say('"Every real cartridge had a seal on it. A little gold oval. It meant somebody had checked. A seal is a promise that a thing is what it says it is, and that it is closed."', { who: 'THE NURSE' });
    await say('"Hers didn\'t have a seal. Just the square where the seal should go, and nothing in it. Something that isn\'t sealed can be opened. You opened it. She blew into it first, so it would know you."', { who: 'THE NURSE' });
    await say('"<i>And when he had opened the seventh seal, there was silence in heaven about the space of half an hour.</i> Tomorrow is the seventh night, Andy. Don\'t be frightened of the quiet. The quiet is the part where it\'s being opened."', { who: 'THE NURSE' });
    // the sacrament
    v.bg('chapel', { full: true, walt: true, hymn: true });
    await say('Walt lifted the host over his head with both hands. It was a white wafer stamped with a little angel, the same angel as the sticker, the same angel Petey copied out of a window in 1985.');
    await say('"What is taken up," he said, and they all said back, "<i>is not remembered</i>."', WALT);
    await say('Then he lifted the cup. A cheap brass one, the kind you\'d win at a bowling alley. "This is the cup of the new forgetting, poured out for you and for many, so that sins may be forgotten. Do this, and you won\'t remember me."', WALT);
    await say('They went up row by row. Each of them drank and came back down the pink runner with a soft, rinsed face. The nurse sat down next to me afterward and asked me my name. She meant it. She had never seen me before.');
    await say('Then it was my row. Walt held out the cup. It was full of milk, and it smelled like the inside of my pill bottle.');
    const c2 = await v.choose(['Drink.', 'Don\'t.']);
    TW.save.set('cup', c2 === 0 ? 1 : 0);
    if (c2 === 0) {
      v.fx('blur', 3000); AU.sfx('reverse');
      await say('I drank. It was very cold. It tasted like the morning after you take one.');
      await say('Walking back down the runner I tried to say her middle name, to test myself, and for a second, a full second, there was nothing there. Then it came back. It came back slower than it left.');
      v.unfx();
    } else {
      await say('"No," I said. Walt didn\'t argue. He never argues. He just nodded, as if I had told him the weather.');
      await say('"Then somebody will have to drink it for you," he said, and handed the cup along the row, to the RESERVED chair.', WALT);
      await sleep(900); AU.sfx('choir', .5);
      await say('Nobody was in the chair. I watched the cup go to it. I watched it come back. It came back empty, with a ring of milk around the inside, low, the height of a seven-year-old\'s mouth.');
      await say('That\'s why I remember. Not because I fell asleep at stage two. Because she always took the second of anything. She took my cup.');
    }
    AU.sfx('bell');
    await say('"<i>Ite, missa est,</i>" Walt said. Go. The Mass is ended.', WALT);
    await say('Missa. I looked that up too. It doesn\'t mean <i>Mass</i>. It means <i>sent</i>. Every Mass in the world for more than a thousand years has ended with a priest telling the people that someone has been sent away.');
    await say('They filed out past me in their slippers. Every one of them touched my shoulder on the way by, gently, the way you do at a funeral. Not mine. The family\'s.');
    v.clear(); v.bg('black');
  }

  async function visit(n) {
    if (n === 2) return baptism();
    if (n === 4) return confession();
    if (n === 6) return requiem();
  }

  TW.Chapel = { draw, visit, baptism, confession, requiem, sins };
})();
