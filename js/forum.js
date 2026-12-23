/* forum.js — RR Truther Board, as captured by Internet Archive Scraper v1.3 */
'use strict';
TW.Forum = (() => {
  const { el, $, zalgo, AU } = TW;
  const ART = TW.ART;
  const IMG = n => `assets/images/image${n}.png`;
  let root;

  const z = (s, n = 3) => `<span class="zal">${zalgo(s, n)}</span>`;
  const ghost = s => `<span class="ghost">${s}</span>`;
  const red = s => `<span class="redact">${s}</span>`;

  const VERSES = [
    'fear not them which kill the body, but are not able to kill the soul',
    'God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying',
    'For the Lord himself shall descend from heaven with a shout, with the voice of the archangel, and with the trump of God',
    'Then we which are alive and remain shall be caught up together with them in the clouds',
    'I am God, and there is no other God beside me',
    'If you bring forth what is within you, what you bring forth will save you',
  ];

  function threads() {
    const d = TW.save.d, read = d.read || [], done = !!d.done;
    const T = [
      { id: 'faq', title: 'RR Truther FAQ', by: 'mikehauser1777', date: 'Sept 14, 1993', replies: 41, posts: faq },
      { id: 'shot', title: 'Screenshot from my cousin\u2019s bff', by: 'sam.sumewin', date: 'Sept 15, 1993', replies: 1, posts: shot },
      { id: 'intro', title: 'Brief Introduction', by: 'ghautnor651', date: 'January 3, 1993', replies: 0, posts: intro },
      { id: 'auction', title: 'UP FOR AUCTION!!!', by: 'angelfall', date: 'January 28, 1998', replies: 3, posts: auction },
      { id: 'danny', title: 'my brother Danny (1987) - anyone else???', by: 'lostboy_ohio', date: 'March 9, 1994', replies: 6, posts: danny, need: 1 },
      { id: 'disk', title: 'disk or cart??', by: 'basement_tapes', date: 'April 11, 1995', replies: 9, posts: disk, need: 1 },
      { id: 'motel', title: 'who keeps sending people to my motel', by: 'nightclerk', date: 'Nov 2, 1998', replies: 6, posts: motel, need: 2 },
      { id: 'glass', title: 'writing on the bathroom mirror', by: 'nightclerk', date: 'May 30, 1999', replies: 4, posts: glass, need: 1 },
      { id: 'sliders', title: 'SLIDERS: post your discrepancies', by: 'sliders_anon', date: 'May 2, 1995', replies: 288, posts: sliders, need: 3 },
      { id: 'archive', title: 'send me your pictures', by: 'angelfall', date: 'March 3, 1998', replies: 5, posts: archive, need: 3 },
      { id: 'maker', title: 'who MADE it', by: 'ladder_kid_77', date: 'June 14, 1995', replies: 6, posts: maker, need: 4 },
      { id: 'recv', title: 'The Receivers (Pistis Sophia, ch. 131) - READ BEFORE YOU PLAY', by: 'sethian_77', date: 'Oct 31, 1994', replies: 12, posts: receivers, need: 5 },
      { id: 'meds', title: 'dont stop taking them', by: 'rx_ruth', date: 'Feb 11, 1999', replies: 4, posts: meds, need: 5 },
      { id: 'gideon', title: 'the Gideon cipher', by: 'nightstand_kjv', date: 'May 19, 1999', replies: 5, posts: gideon, need: 6 },
      { id: 'bulletin', title: 'St. Amelia\u2019s bulletins, Tonawanda, 1985-86 (estate sale scans)', by: 'altar_guild', date: 'April 2, 1999', replies: 3, posts: bulletins, need: 6 },
    ];
    T.push({ id: 'tabby', title: 'Tabby Was Real', by: 'andyhanson74', date: 'June 3, 1999', replies: read.includes(7) ? 7 : 0, posts: tabby, isNew: !done });
    return T;
  }

  /* ---------- rendering ---------- */
  function shell(inner, crumb) {
    root.innerHTML = '';
    const w = el('div', 'f-wrap');
    w.innerHTML = `<div class="f-head"><div class="halo"></div><h1>RR TRUTHER BOARD</h1><div class="sub">for those who remember Rapture Raiders &middot; est. 1993 &middot; members: 1,205</div></div>
      <div class="f-legal">
      <b>Board Terms.</b> You agree to hold harmless the Board, its moderators, contractors, suppliers, and agents from any and all claims and/or demands, including reasonable attorneys\u2019 fees, made by any third party in connection with or arising out of:<br>
      (a) any use or misuse by you (or anyone using your account) <span class="verse">${VERSES[0]}: but rather fear him which is able to destroy both soul and body in hell.</span><br>
      (b) any act or omission to act by you related to the discussion and opinions (collectively, the \u201cMaterial\u201d) presented, or <span class="verse">${VERSES[1]}, neither shall there be any more pain: for the former things are passed away.</span><br>
      (c) any harm to the Discussion Board and readers of the Discussion Board${ghost(' . nothing here can be checked. i have tried. \u2014 m')}.
      </div>
      <div class="f-crumb">${crumb || 'Board Index &raquo; General Discussion'}</div>`;
    w.appendChild(inner);
    w.appendChild(el('div', 'f-foot', `powered by freeforums &middot; all times are local &middot; <span id="forget" style="cursor:pointer;text-decoration:underline">clear capture cache</span><br><br>${ghost('if you can read this, highlight the rest of the page.')}`));
    root.appendChild(w);
    root.scrollTop = 0;
    $('#forget').onclick = async () => { if (await TW.ask('Clear all saved progress?')) { TW.save.wipe(); location.reload(); } };
  }

  // the browser (browser.js) keeps the history and calls render(); everything that changes page goes through it
  function index() { TW.VN.show('forum'); TW.Browser.go({ k: 'board' }); }
  function render(e) { // -> the page's title
    const all = threads(), t = e.k === 'thread' && (all.find(q => q.id === e.id));
    if (t) open(t); else board(all);
    return t ? t.title.replace(/<[^>]*>/g, '') + ' :: RR Truther Board' : 'RR Truther Board :: archived';
  }

  function board(all) {
    const read = TW.save.d.read || [];
    const tbl = el('table', 'f-table');
    tbl.innerHTML = '<tr><th>Topic</th><th>Author</th><th>Replies</th><th>Posted</th></tr>';
    all.forEach(t => {
      const locked = t.need && !read.includes(t.need);
      const tr = el('tr', 'thread' + (locked ? ' locked' : '') + (t.eaten ? ' eaten' : ''));
      tr.innerHTML = `<td><span class="f-title">${locked ? '[archived object not yet recovered]' : t.title}</span>${t.isNew ? '<span class="f-new">NEW</span>' : ''}</td><td class="f-meta">${t.by}</td><td class="f-meta">${t.replies}</td><td class="f-meta">${t.date}</td>`;
      tr.onclick = () => { if (locked) { AU.sfx('static', .3); return; } AU.sfx('click'); TW.Browser.go({ k: 'thread', id: t.id }); };
      tbl.appendChild(tr);
    });
    shell(tbl);
  }

  function post(o) {
    const d = el('div', 'post' + (o.eaten ? ' eaten' : ''));
    const av = ART.avatar(o.seed || o.by.length * 7, o.av);
    const who = el('div', 'who', `<div class="name ${o.gone ? 'gone' : ''}">${o.by || '&nbsp;'}</div>`);
    who.appendChild(av);
    who.appendChild(el('div', 'f-meta', o.meta || 'Member'));
    d.appendChild(who);
    const b = el('div', 'body', `<div class="ptitle">${o.title || ''}<span class="date">${o.date || ''}</span></div>${o.html}`);
    d.appendChild(b);
    return d;
  }

  function open(t) {
    const w = el('div');
    w.appendChild(el('div', 'f-back', '&laquo; back to Board Index')).onclick = index;
    t.posts(w);
    shell(w, `Board Index &raquo; General Discussion &raquo; ${t.title}`);
  }

  /* ---------- threads ---------- */
  function faq(w) {
    w.appendChild(post({ by: 'mikehauser1777', title: 'RR Truther FAQ', date: 'Sept 14, 1993', meta: 'Moderator<br>Posts: 3,311', seed: 1777, html:
      `<p><b>Q: Is Rapture Raiders real?</b><br>${z('Every encyclopedia', 2)} that mentions it calls Rapture Raiders to be an urban legend that grew out of a mixture of influences in the 1970s and 1980s.[1] ${z('and a copyright date of 198?', 3)},[3] although no such copyright has ever been registered.[4]</p>
       <p><b>Q: What platform?</b><br>Reports disagree. Most say an unlicensed console cartridge in pale grey plastic with no seal (the "bootleg cartridge"). Some older members insist on a 5&frac14;" Kestrel 48 floppy in a plain sleeve. Rarely, an arcade board in an unmarked black cabinet. French reports call it <i>Ravisseur</i>. No ROM dump has ever been verified. ${z('The author of the entry claims in the description to be in possession of a ROM im', 2)}</p>
       <p><b>Q: Didn't someone die?</b><br>The page was edited to add a claim ${z('resulting in the Murder/Suicide of a teenager named David Carlson and his girlfriend, Maria Schiffer', 1)}. No newspaper record exists. Please stop emailing me about it.</p>
       <p><b>Q: Why do the angels have robot parts?</b><br>Nobody knows. Some say the sprite is a robot. Some say it's an angel in armor. Several members say "it was both, and it was neither, and that bothered you as a kid."</p>
       <p><b>Q: Why does everyone remember a 2nd player?</b><br>Next question.</p>
       <p><b>Q: Why do you reply "This is fake" to so many posts?</b><br>${red('Because I can\'t tell which ones aren\'t.')}</p>
       <blockquote>${VERSES[2]}: and the dead in Christ shall rise first: ${z('(Read More...)', 1)}</blockquote>`}));
  }
  function shot(w) {
    w.appendChild(post({ by: 'sam.sumewin', title: 'Screenshot from my cousin\u2019s bff', date: 'Sept 15, 1993', seed: 15, html:
      `<p>My friend has a cousin who took this picture of them playing RR. I think this was in \u201887 or \u201888:</p><img src="${IMG(3)}" alt="">
       <p style="font-size:11px;color:#666">${z('1 Thessalonians 4:16-18', 1)}</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE: Screenshot from my cousin\u2019s bff', date: 'Sept 16, 1993', meta: 'Moderator', seed: 1777, html:
      `<p>${z('popular to the', 2)}</p><p>Incredible! Thanks so much Sam, that\u2019s exactly how I remember it.</p>` }));
  }
  function intro(w) {
    w.appendChild(post({ by: 'ghautnor651', title: 'Brief Introduction', date: 'January 3, 1993', seed: 651, html:
      `<p>${z('take all these words,', 2)} game from the mid-'80s called "Rapture Raiders" in English or sometimes called "Ravisseur" (sp?) in French.</p>
       <p>It isn't in any catalogue, and no copy anyone has described carries the gold seal, so as far as I can tell this was never an officially licensed game.</p>
       <p>The only context given to the player was included in the instruction manual which was printed in black and white:</p>
       <img src="${IMG(2)}" alt="" style="max-width:260px">
       <blockquote>\u201cRise up as the Winged Avenger against the Golden Kingdom and reclaim the souls of your ${z('elete', 2)} stolen family. Do battle with a friend against the Almighty.\u201d</blockquote>
       <p style="font-size:11px">${z('Hebrews 1:1 - God, who at sundry times and in divers manners spake in time past unto the fathers by the prophets', 1)}</p>` }));
  }
  function auction(w) {
    w.appendChild(post({ by: 'angelfall', title: 'UP FOR AUCTION!!!', date: 'January 28, 1998', seed: 28, html:
      `<p>Holy crap, there is a copy for sale on eBids, it\u2019s currently almost \u00a31100!</p><img src="${IMG(1)}" alt="">
       <p style="font-size:11px">${z('for the Lord God omnipotent reigneth. (Read More...)', 1)}</p>` }));
    w.appendChild(post({ by: 'angelfall', title: 'RE: UP FOR AUCTION!!!', date: 'January 28, 1998', seed: 28, html:
      `<p>nvm. Damn, it was bought outright by a throwaway .ru account. :(</p><p style="font-size:11px">${z('as it were the voice of a great multitude, and as the voice of many waters, saying, Alleluia', 1)}</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE: RE: UP FOR AUCTION!!!', date: 'February 3, 1998', meta: 'Moderator', seed: 1777, html: '<p>This is fake. There is no physical copy of Rapture Raiders.</p>' }));
    w.appendChild(post({ by: 'INAT', title: 'RE: RE: RE: UP FOR AUCTION!!!', date: 'Feburuary 4, 1998', seed: 4, html: '<p>Maybe this was a copy that was never played?</p>' }));
  }
  function danny(w) {
    w.appendChild(post({ by: 'lostboy_ohio', title: 'my brother Danny (1987) - anyone else???', date: 'March 9, 1994', seed: 87, html:
      `<p>we got it from a man at a flea market in Akron. i remember the blanket he had everything on. i dont remember him. my brother Danny was 9 i was 11. i went down to get us a pop.</p>
       <p>mom says i'm an only child. there's a bunk bed in my old room. TWO BUNKS. she says it came with the house.</p>
       <p>anyone else??? please</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'March 10, 1994', meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' + ghost('<p>email me. not here. \u2014 m</p>') }));
    w.appendChild(post({ by: 'lostboy_ohio', title: 'RE', date: 'March 29, 1994', seed: 87, html: '<p>i made him a page. <a data-url="members.seraphfire.net/~lost boy/">members.seraphfire.net/~lost</a> boy/</p><p>the link breaks in the middle. theres supposed to be a line there not a space, i dont know how to make the board do it. you have to type it</p>' }));
    w.appendChild(post({ by: 'lostboy_ohio', title: 'RE: RE', date: 'March 30, 1994', seed: 87, html:
      `<p>asked mom about the bunks again. she got mad and then she got out the receipt from the store, she keeps everything. it says 1 bunk bed, 2 mattress. she said thats how they sell them</p><p>it IS how they sell them. i called</p>` }));
  }
  function sliders(w) {
    w.appendChild(post({ by: 'sliders_anon', title: 'SLIDERS: post your discrepancies', date: 'May 2, 1995', seed: 12, html:
      `<p>If you lost someone to RR you probably also have \u201clittle wrong things.\u201d Post them. Patterns matter.</p>
       <p>mine: street name is one letter off. dad's mustache (he never had one?? I remember it). the bread aisle at our grocery store was on the left.</p>` }));
    const rep = [
      ['k_brennan', 'my middle name has an extra syllable now'],
      ['oddtwin', 'the falls are on the wrong side in every photo. EVERY photo.'],
      ['wurlitzer', 'our car was blue. the photos say brown.'],
      ['rae_s', 'the hotel had a different name on the receipt than on the sign'],
      ['anon', 'there is a gap in every family photo exactly the width of a kid'],
    ];
    rep.forEach(([u, t], i) => w.appendChild(post({ by: u, title: 'RE', date: 'May ' + (3 + i) + ', 1995', seed: 300 + i, html: `<p>${t}</p>` })));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'May 9, 1995', meta: 'Moderator', seed: 1777, html: '<p>It is called confabulation and it is a well-documented quirk of memory. Locking this.</p>' + ghost('<p>these are all the same family. read them again.</p>') }));
  }
  function receivers(w) {
    w.appendChild(post({ by: 'sethian_77', title: 'The Receivers (Pistis Sophia, ch. 131) - READ BEFORE YOU PLAY', date: 'Oct 31, 1994', seed: 77, html:
      `<p>Everyone keeps asking "who was the man at the counter." Read the old books.</p>
       <blockquote>Before a soul is sent back into the world, the receivers of the rulers bring it a cup filled with the water of forgetfulness, and it drinks, and it forgets all the regions through which it has passed.</blockquote>
       <p>Yaldabaoth (the "Almighty", lion-faced, serpent-bodied) has twelve authorities. Look at the names on the gold ships. ATHOTH. YAO. SABAOTH. BELIAS. ADONIN. That is not a coincidence, that is a <b>roster</b>.</p>
       <p>The game is the cup. Anyone who plays to the end drinks. The world drinks with them. That's why nobody remembers your brother/sister/son. They're not lying to you. They <i>can't</i>.</p>
       <p>The ones who remember are the ones who <b>didn't finish</b>. Got called to supper. Went to the bathroom. Power went out.</p>
       <p><b>DO NOT FINISH IT.</b></p>
       <blockquote>${VERSES[5]}. \u2014 Thomas 70</blockquote>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Nov 1, 1994', meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE: RE', date: 'Nov 1, 1994', seed: 77, html: '<p>thanks mike</p>' }));
  }

  function disk(w) {
    w.appendChild(post({ by: 'basement_tapes', title: 'disk or cart??', date: 'April 11, 1995', seed: 1978, html:
      `<p>settle something for me. the FAQ says console cart. i KNOW it was a floppy. 5 1/4. kestrel 48. plain manila sleeve, label typed on a typewriter, little angel drawn next to it in pen. my cousins had it in summer '86. there was no cart. we didnt even have a console.</p>
       <p>am i crazy. dont answer that</p>` }));
    const rep = [
      ['wurlitzer', 'it was a cart. grey but the wrong grey, too light, like it sat in a window for a year. cheap. you could see where the plastic squished out at the seams. no seal. white label, angel drawn on in pen. we blew in it before we ever put it in, i dont know why. christmas 1986. i HELD it. you are thinking of some other game'],
      ['k_brennan', 'you are both wrong it was an arcade cab. spray painted black. no marquee. nobody had RR at HOME, you put a quarter in it at the bowling alley'],
      ['basement_tapes', 'the kestrel didnt even have joysticks we used the PADDLES. two paddles. my cousin always took the second one. how would i know that if i was making it up'],
      ['wurlitzer', 'the console had two controllers and my brother always took the second one. so what. every little brother takes the second one'],
      ['INAT', `it ports itself. it goes where the hardware is.`],
      ['k_brennan', 'what does that even mean'],
      ['INAT', `whatever is in the room. thats what it runs on. ${z('it was in your room', 1)}`],
      ['xXmidnightriderXx', 'lol you are ALL idiots. its an urban legend. there is no disk there is no cart there is no cabinet. three grown adults fighting about the format of a game that doesnt exist. get a life'],
    ];
    rep.forEach(([u, t], i) => w.appendChild(post({ by: u, title: 'RE: disk or cart??', date: 'April ' + (11 + i) + ', 1995', seed: 400 + i * 3 + u.length, html: `<p>${t}</p>` })));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'April 20, 1995', meta: 'Moderator', seed: 1777, html: '<p>You are all describing the same thing. Locking this.</p>' + ghost('<p>don\'t ask what it ran on. ask what was in the room. \u2014 m</p>') }));
  }
  function motel(w) {
    w.appendChild(post({ by: 'nightclerk', title: 'who keeps sending people to my motel', date: 'Nov 2, 1998', seed: 313, html:
      `<p>i work nights at the rainbow motor inn in niagara falls new york. in 2 years ive had nine people ask me for room 12. they all say its a lucky number. one of them asked could he see under the carpet.</p><p>so i looked on the web and i found you.</p><p>its a room. 2 beds, a fridge, a tv. i have cleaned it. nobody went missing from it. i would know, my aunt has owned the place since 1971 and she tells everybody everything.</p>` }));
    w.appendChild(post({ by: 'rae_s', title: 'RE', date: 'Nov 2, 1998', seed: 303, html:
      `<p>which motel was it in 1987 then?? everybody says orange carpet and wood paneling</p>` }));
    w.appendChild(post({ by: 'nightclerk', title: 'RE: RE', date: 'Nov 3, 1998', seed: 313, html:
      `<p>that is every motel</p><p>if you mean the one that had the boy yelling, that was across the road. my aunt remembers it because somebody called the cops. its a parking garage now. they called it something else every couple of years</p>` }));
    w.appendChild(post({ by: 'ice_machine', title: 'RE', date: 'Nov 3, 1998', seed: 340, html:
      `<p>i worked summers at the arcade up the street. they typed up the old lost and found book, its on the web now if anybody left something. <a data-url="www.starhaven.com/Boardwalk/Arcade/1987.">www.starhaven.com/Boardwalk/Arcade/1987.</a></p><p>edit: the link works if you take the period off the end</p>` }));
    w.appendChild(post({ by: 'oddtwin', title: 'RE', date: 'Nov 4, 1998', seed: 301, html:
      `<p>what boy</p>` }));
    w.appendChild(post({ by: 'nightclerk', title: 'RE: RE', date: 'Nov 4, 1998', seed: 313, html:
      `<p>i dont know. a boy. he was looking for somebody. its a tourist town, theres always a kid looking for somebody</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Nov 5, 1998', meta: 'Moderator', seed: 1777, html:
      `<p>Please do not contact this business.</p>${ghost('<p>nine that asked. i asked for 14, so i would not be one of them. — m</p>')}` }));
  }
  function archive(w) {
    w.appendChild(post({ by: 'angelfall', title: 'send me your pictures', date: 'March 3, 1998', seed: 28, html:
      `<p>ok so. im putting everybodys family pictures in one place. anybody who lost somebody. scan what you have, the ones with the gap, the ones where somebodys arm is around nobody. im not going to do anything with them. i just think there should be a second copy of everything</p>` }));
    w.appendChild(post({ by: 'wurlitzer', title: 'RE', date: 'March 4, 1998', seed: 302, html:
      `<p>mailed you 11. my brother isnt in any of them. he used to TAKE the pictures</p>` }));
    w.appendChild(post({ by: 'andyhanson74', title: 'RE', date: 'March 5, 1998', seed: 76, html:
      `<p>I made a file of mine, photos.zip. It has a password on it. It\u2019s the day. Write it the way my dad wrote dates: day first, two digits each. He was in the Army.</p>` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE', date: 'March 7, 1998', seed: 302, html:
      `<p>there is nobody missing from any of these. i went through all of them. its just pictures of families</p>` }));
    w.appendChild(post({ by: 'angelfall', title: 'RE: RE', date: 'March 7, 1998', seed: 28, html:
      `<p>yes</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'March 8, 1998', meta: 'Moderator', seed: 1777, html:
      `<p>Moved to Off Topic.</p>${ghost('<p>mine are in there too. nobody has asked which. — m</p>')}` }));
  }
  function meds(w) {
    w.appendChild(post({ by: 'rx_ruth', title: 'dont stop taking them', date: 'Feb 11, 1999', seed: 211, html:
      `<p>this is for the ones who dont post. i know you read.</p>
       <p>i know you skip the night dose. i know why. you think if you dream properly you will finally see their face.</p>
       <p>please dont stop taking them.</p>
       <p><b>the nights you skip, you do dream properly. thats true. it isnt a better kind of true.</b></p>
       <p>i stopped mine in 1994. three weeks. i felt wonderful. i remember every dream i had that winter. i dont remember my daughters birthday, which was in it. i was there. she was six.</p>
       <p>the pills turn the volume down. i know. i miss it too. take them at night. take them with water.</p>` }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE', date: 'Feb 12, 1999', seed: 77, html: '<p>or. hear me out. the pills ARE the cup. "by reason of the heaviness of their food I fell into a deep sleep." ask yourself who benefits when you stop dreaming</p>' }));
    w.appendChild(post({ by: 'rx_ruth', title: 'RE: RE', date: 'Feb 12, 1999', seed: 211, html: '<p>i am trying to help you.</p>' }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE: RE: RE', date: 'Feb 14, 1999', seed: 302, html: '<p>listen to ruth. also everybody should read <a data-go="friends">this</a>. not being mean</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Feb 15, 1999', meta: 'Moderator', seed: 1777, html:
      `<p>Pinning this. Talk to your doctor. That is the only medical advice allowed on this board.</p>` }));
  }

  function maker(w) {
    w.appendChild(post({ by: 'ladder_kid_77', title: 'who MADE it', date: 'June 14, 1995', seed: 77177, html:
      `<p>everybody here argues about WHAT it ran on. nobody asks who made it. i asked. 3 years of phone calls. here is what i have.</p><p>there was a two line ad in a computer club newsletter out of Buffalo, spring 1986. <b>Laddertop Software, Tonawanda NY.</b> rapture raiders, 1 or 2 players. a P.O. box. thats the whole company.</p><p>the box belonged to a Peter Kowal, who was about 19. he had a brother. a man who lived on the street told me the two of them were in their mothers garage every night for two winters with a space heater going.</p><p>and heres the part that got me. she was DEVOUT. mass every day. there was a holy water font by the garage door. so how does a game where the ANGELS are the enemy get made in that house?</p><p>the neighbor says she found out. he says she carried it all out to the driveway to burn it, and he shut his curtains.</p>` }));
    w.appendChild(post({ by: 'wurlitzer', title: 'RE', date: 'June 15, 1995', seed: 302, html:
      `<p>if she burned them then what did i play</p>` }));
    w.appendChild(post({ by: 'ladder_kid_77', title: 'RE: RE', date: 'July 2, 1995', seed: 77177, html:
      `<p>i wrote to the mother. i got a card back, one of those holy cards with an angel on it. it said <i>my boys are grown men and that is all behind us. God bless you for asking.</i></p><p>im not going to write to her again. i felt like a bill collector</p>` }));
    w.appendChild(post({ by: 'xXmidnightriderXx', title: 'RE', date: 'Sept 2, 1995', seed: 666, html:
      `<p>he made it up. there is no Laddertop Software. \u201ca neighbor told me.\u201d its an urban legend inside an urban legend and you all fell for it</p>` }));
    w.appendChild(post({ by: 'ladder_kid_77', title: 'RE: RE', date: 'Sept 3, 1995', seed: 77177, html:
      `<p>i have the newsletter. i will mail anybody a photocopy for a stamp. i made <a data-go="laddertop">a page</a></p>` }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE', date: 'Sept 3, 1995', seed: 77, html:
      `<p>nobody is asking the right question. who gave it to THEM</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Sept 4, 1995', meta: 'Moderator', seed: 1777, html:
      `<p>Locking this. They are private people.</p>${ghost('<p>i sent the stamp. it is a real newsletter. — m</p>')}` }));
  }
  function glass(w) { // how to read the mirror in Room 12, and what comes of answering it
    w.appendChild(post({ by: 'nightclerk', title: 'writing on the bathroom mirror', date: 'May 30, 1999', seed: 1212, html:
      `<p>i do the rooms here when the girl is out. if the shower has been run hot theres writing on the mirror in 12. i windex it, and then another one of you checks in and theres another one.</p>
       <p>its always a bible line with one word gone out of the middle and then under it like a license plate. last week was</p><blockquote>Jesus ______.<br>J0HN II:E5</blockquote><p>please stop writing on my mirror</p>` }));
    w.appendChild(post({ by: 'basement_tapes', title: 'RE: writing on the bathroom mirror', date: 'May 30, 1999', seed: 1978, html:
      `<p>thats not a license plate. the letters are numbers and the numbers are letters. 3 is E, 4 is A, 7 is T. and then after the name it goes the other way, E is 3, Z is 2, g is 9. its how you write on a calculator when youre seven</p><p>J0HN II:E5. john 11:35. the book is in the drawer. go look what the word is</p>` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE: RE', date: 'May 31, 1999', seed: 302, html: '<p>its the oil off somebodys finger. glass fogs around it. use vinegar. there is a reason for everything on this board and nobody ever wants it</p>' }));
    w.appendChild(post({ by: 'nightstand_kjv', title: 'RE', date: 'May 31, 1999', seed: 1611, html: '<p>did you write the word back in? you should write it back in. its rude to leave somebody in the middle of a sentence</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'June 1, 1999', meta: 'Moderator', seed: 1777, html: '<p>Please use the Maintenance forum.</p>' + ghost('<p>it wasn\'t me. i did read it. \u2014 m</p>') }));
  }
  function gideon(w) {
    w.appendChild(post({ by: 'nightstand_kjv', title: 'the Gideon cipher', date: 'May 19, 1999', seed: 1611, html:
      `<p>if somebody wants to tell you a word and not say it, they can write <b>BOOK CHAPTER:VERSE:WORD</b>. you count to the word. it only works if you both have the same bible, and theres one bible thats in the same drawer in every motel in america.</p><p>me and my brother did it in the back of the car. we had two of them. dont ask me which motel</p>` }));
    w.appendChild(post({ by: 'basement_tapes', title: 'RE', date: 'May 20, 1999', seed: 1978, html:
      `<p>ok i did one. Matthew 13:46:7</p><blockquote>Who, when he had found one <b>pearl</b> of great price, went and sold all that he had, and bought it.</blockquote><p>this is a good way to pass a tuesday</p>` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE: RE', date: 'May 20, 1999', seed: 302, html:
      `<p>you can make it say anything. i got it to say HIS OX IS UP</p>` }));
    w.appendChild(post({ by: 'nightstand_kjv', title: 'RE', date: 'May 21, 1999', seed: 1611, html:
      `<p>people leave web addresses that way now. somebody pencilled one in the front of a drawer bible in ohio and the end of it is a verse. <a data-url="www.starhaven.com/Registry/Psalms 147:4:14">www.starhaven.com/Registry/</a>Psalms 147:4:14. it isnt a broken link. you put in the word</p><p>if you dont have a drawer theres one <a data-go="kjv">here</a></p>` }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE', date: 'May 22, 1999', seed: 77, html:
      `<p>a pearl. \u201cand I forgot the pearl for which my parents had sent me.\u201d the hymn of the pearl. read it</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'May 24, 1999', meta: 'Moderator', seed: 1777, html:
      `<p>This is allowed.</p>${ghost('<p>his ox is up. i laughed for the first time in a week. — m</p>')}` }));
  }

  function bulletins(w) {
    const bl = s => `<blockquote class="bulletin">${s}</blockquote>`;
    w.appendChild(post({ by: 'altar_guild', title: 'St. Amelia\u2019s bulletins, Tonawanda, 1985-86 (estate sale scans)', date: 'April 2, 1999', seed: 1986, html:
      `<p>bought a box of church bulletins at an estate sale in Tonawanda NY because ladder_kid said that was the parish. typing up the parts that matter.</p>
       ${bl('<b>MASS INTENTIONS, week of Nov. 3, 1985</b><br>Sat 5:00 &mdash; for Peter Kowal, on his nineteenth birthday, req. his mother<br>Sun 9:30 &mdash; for the success of a small business venture, req. the same')}
       ${bl('<b>FROM THE PASTOR\u2019S DESK, Feb. 1986</b><br>Some of our young people have asked whether the angels in our windows are watching over us. Of course they are. But the word <i>angel</i> only means <i>messenger</i>, and a messenger is sent by someone. I have had the boys\u2019 question on my mind all week.')}
       ${bl('<b>MASS INTENTIONS, week of June 8, 1986</b><br>Sun 7:30 &mdash; for those whom nobody remembers, req. Mrs. D. Kowal')}
       ${bl('<b>FALL RUMMAGE SALE, Sept. 20, 1986</b><br>Clothing by the bag. Lamps. Dishes. Several boxes of video games, $2 the box, given by Mrs. D. Kowal, who asks us to say that she has not looked at them and they are sold as they are.')}` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE', date: 'April 3, 1999', seed: 302, html:
      `<p>oh</p>` }));
    w.appendChild(post({ by: 'wurlitzer', title: 'RE: RE', date: 'April 3, 1999', seed: 302, html:
      `<p>she put them in a RUMMAGE SALE</p>` }));
    w.appendChild(post({ by: 'ladder_kid_77', title: 'RE', date: 'April 5, 1999', seed: 77177, html:
      `<p>there would have been resellers there. there always are, first thing in the morning, with a van. they could have gone anywhere from there. akron. anywhere</p>` }));
  }

  function tabby(w) {
    const read = TW.save.d.read || [];
    const pages = el('div', 'pages');
    const titles = ['The box', 'Who', 'The house', 'Turning it down', 'Fifteen kopeks', 'The others', 'Wes'];
    titles.forEach((t, i) => {
      const n = i + 1, lock = n > 1 && !read.includes(n - 1);
      const s = el('span', lock ? 'lock' : (read.includes(n) ? 'read' : ''), `p.${n} ${lock ? '\u2588\u2588\u2588\u2588\u2588' : t}`);
      s.onclick = () => { if (!lock) TW.main.playPage(n); };
      pages.appendChild(s);
    });
    const p = post({ by: 'andyhanson74', title: 'Tabby Was Real', date: 'June 3, 1999', meta: 'Member<br>Posts: 61', seed: 76, html:
      `<p>My name is Andrew James Hanson. I am 25 years old. I live in Worcester, Massachusetts with my wife and our two little girls. I am an actuary for a mid-sized life insurance firm. I mention that only so you understand I am not a person who believes things easily. I price death for a living. I am very good at it.</p>
       <p>What I am about to share is <b>real</b> and it happened to me and my little sister, Tabitha Samantha Hanson. I wasn't always sure of this fact, but thanks to the bravery of many of you telling your stories here, I've finally worked up the courage to tell mine. This is the first time I've shared this experience with anyone since shortly after it happened to us 12 years ago this June. I've never even told my wife.</p>
       <p>Before I found this site, I did a lot of searching on my own in hopes of finding out more information about "Rapture Raiders". I know a lot of this has been covered elsewhere on the site, the user mikehauser1777 did a particularly good job of compiling what available "tangible evidence" there is on his post "RR Truther FAQ" but I wanted to state my own findings here, as I have seen some conflicting or other downright false and misleading information (probably planted by internet trolls).</p>
       <p>It isn't listed on any list of official products, so as far as I can tell this was never an officially licensed game, but I swear that I received this game as a birthday gift when I turned 13 and my sister (Tabitha) was 7.</p>
       <p>In early June 1987, my family (Dad, Mom, Tabby and I) went on vacation to Niagara Falls. Dad's idea. We stayed at a motor inn on the New York side, a few blocks up from the river, and on the morning of June 3rd${z('...', 1)}</p>
       <p style="font-size:11px;color:#666">[post continues &mdash; ${read.length}/7 parts recovered]</p>` });
    p.querySelector('.body').appendChild(pages);
    if (!read.length) { const c = el('div', 'cont', 'Continue reading \u25b6'); c.onclick = () => TW.main.playPage(1); p.querySelector('.body').appendChild(c); }
    w.appendChild(p);
    if (read.includes(7)) {
      w.appendChild(post({ by: 'lostboy_ohio', title: 'RE: Tabby Was Real', date: 'June 5, 1999', seed: 87, html:
      `<p>akron flea market. grey box of 100 in 1s. ours was on the bottom too</p><p>thank you for writing it</p>` }));
      w.appendChild(post({ by: 'k_brennan', title: 'RE', date: 'June 5, 1999', seed: 302, html:
      `<p>so its a real game. two guys, a garage, a rummage sale. its not cursed, it didnt take anybody. im glad you know. im sorry. i think that means you have your answer</p>` }));
      w.appendChild(post({ by: 'andyhanson74', title: 'RE: RE', date: 'June 7, 1999', seed: 76, html:
      `<p>I thought it would feel like that.</p>` }));
      w.appendChild(post({ by: 'wkowal', title: 'RE', date: 'June 9, 1999', seed: 33, html:
      `<p>This is Wes. My wife is typing. I read all of it. Andy I looked at that disk for thirteen years and never once thought about the kids who got the other ones.</p><p>If anybody has a cartridge that still runs I would like to see it. My brother would have got a kick out of this.</p>` }));
      w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'June 10, 1999', meta: 'Moderator', seed: 1777, html:
      `<p>I have answered \u201cThis is fake\u201d four hundred times on this board. I am taking it out of the FAQ.</p><p>I don\u2019t have anything to put there instead.</p>` }));
      w.appendChild(post({ by: 'rx_ruth', title: 'RE', date: 'June 11, 1999', seed: 211, html:
      `<p>four plates. good. eat something, honey</p>` }));
      w.appendChild(post({ by: 'maya_d', title: 'RE', date: 'June 19, 1999', seed: 41, html:
      `<p>hi andy. you probably dont remember me. maya, from your bus. my mother still gets the paper out there and somebody told her about this.</p><p>i want to be honest, i dont remember a tabby. i remember you asking me and i remember being mean about it. im sorry.</p><p>but i still have a bracelet i didn\u2019t make. its pink and purple and its tied. i always thought somebody must have given it to me and i felt bad that i couldnt think who</p><p>i don\u2019t know who did</p>` }));
    }
  }

  function init() { root = TW.Browser.init(); }
  return { init, index, render };
})();
