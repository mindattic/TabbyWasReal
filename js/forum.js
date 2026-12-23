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
    const d = TW.save.d, read = d.read || [], done = !!d.done, name = (TW.playerName || 'guest').toLowerCase();
    const T = [
      { id: 'faq', title: 'RR Truther FAQ', by: 'mikehauser1777', date: 'Sept 14, 1993', replies: 41, posts: faq },
      { id: 'shot', title: 'Screenshot from my cousin\u2019s bff', by: 'sam.sumewin', date: 'Sept 15, 1993', replies: 1, posts: shot },
      { id: 'intro', title: 'Brief Introduction', by: 'ghautnor651', date: 'January 3, 1993', replies: 0, posts: intro },
      { id: 'auction', title: 'UP FOR AUCTION!!!', by: 'angelfall', date: 'January 28, 1998', replies: 3, posts: auction },
      { id: 'danny', title: 'my brother Danny (1987) - anyone else???', by: 'lostboy_ohio', date: 'March 9, 1994', replies: 6, posts: danny, need: 1 },
      { id: 'disk', title: 'disk or cart??', by: 'basement_tapes', date: 'April 11, 1995', replies: 9, posts: disk, need: 1 },
      { id: 'motel', title: 'anyone else get a different number of beds', by: 'nightclerk', date: 'Nov 2, 1995', replies: 4, posts: motel, need: 2 },
      { id: 'glass', title: 'writing on the bathroom mirror (motel)', by: 'nightclerk', date: 'May 30, 1999', replies: TW.save.get('glass1') || TW.save.get('glass2') || TW.save.get('glass7') ? 5 : 4, posts: glass, need: 1 },
      { id: 'sliders', title: 'SLIDERS: post your discrepancies', by: 'sliders_anon', date: 'May 2, 1995', replies: 288, posts: sliders, need: 3 },
      { id: 'archive', title: 'the archive', by: 'angelfall', date: 'March 3, 1998', replies: 5, posts: archive, need: 3 },
      { id: 'maker', title: 'who MADE it', by: 'ladder_kid_77', date: 'June 14, 1995', replies: 7, posts: maker, need: 4 },
      { id: 'recv', title: 'The Receivers (Pistis Sophia, ch. 131) - READ BEFORE YOU PLAY', by: 'sethian_77', date: 'Oct 31, 1994', replies: 12, posts: receivers, need: 5 },
      { id: 'meds', title: 'dont stop taking them', by: 'rx_ruth', date: 'Feb 11, 1999', replies: 5, posts: meds, need: 5 },
      { id: 'gideon', title: 'the Gideon cipher', by: 'nightstand_kjv', date: 'May 19, 1999', replies: 7, posts: gideon, need: 6 },
      { id: 'bulletin', title: 'St. Amelia\u2019s bulletins, Tonawanda, 1985-86 (estate sale scans)', by: 'altar_guild', date: 'April 2, 1999', replies: 5, posts: bulletins, need: 6 },
    ];
    if (!done) T.push({ id: 'tabby', title: 'Tabby Was Real', by: 'andyhanson74', date: 'August 24, 19' + zalgo('99', 2), replies: read.includes(7) ? 2 : 0, posts: tabby, isNew: true });
    else {
      T.push({ id: 'gone', title: '[this thread could not be remembered]', by: '', date: '', replies: 0, posts: gone, eaten: true });
      T.push({ id: 'you', title: 'does anyone remember a guy named Andy?', by: name, date: new Date().toDateString(), replies: 0, posts: yours, isNew: true });
    }
    return T;
  }

  /* ---------- rendering ---------- */
  function shell(inner, crumb) {
    root.innerHTML = '';
    const w = el('div', 'f-wrap');
    w.innerHTML = `<div class="f-head"><div class="halo"></div><h1>RR TRUTHER BOARD</h1><div class="sub">for those who remember Rapture Raiders &middot; est. 1993 &middot; ${TW.save.d.done ? 'members: 1,204' : 'members: 1,205'}</div></div>
      <div class="f-legal">
      <b>Board Terms.</b> You agree to hold harmless the Board, its moderators, contractors, suppliers, and agents from any and all claims and/or demands, including reasonable attorneys\u2019 fees, made by any third party in connection with or arising out of:<br>
      (a) any use or misuse by you (or anyone using your account) <span class="verse">${VERSES[0]}: but rather fear him which is able to destroy both soul and body in hell.</span><br>
      (b) any act or omission to act by you related to the discussion and opinions (collectively, the \u201cMaterial\u201d) presented, or <span class="verse">${VERSES[1]}, neither shall there be any more pain: for the former things are passed away.</span><br>
      (c) any harm to the Discussion Board and readers of the Discussion Board${ghost(' . nothing here can be checked. i have tried. \u2014 m')}.
      </div>
      <div class="f-crumb">${crumb || 'Board Index &raquo; General Discussion'}</div>`;
    w.appendChild(inner);
    w.appendChild(el('div', 'f-foot', `powered by freeforums &middot; all times are local &middot; <span id="forget" style="cursor:pointer;text-decoration:underline">${TW.save.d.done ? 'drink' : 'clear capture cache'}</span><br><br>${ghost('if you can read this, highlight the rest of the page.')}`));
    root.appendChild(w);
    root.scrollTop = 0;
    $('#forget').onclick = async () => { if (await TW.ask(TW.save.d.done ? 'Forget everything?' : 'Clear all saved progress?')) { TW.save.wipe(); location.reload(); } };
  }

  // the browser (browser.js) keeps the history and calls render(); everything that changes page goes through it
  function index() { TW.VN.show('forum'); TW.Browser.go({ k: 'board' }); }
  function render(e) { // -> the page's title
    const all = threads(), t = e.k === 'thread' && (all.find(q => q.id === e.id) || all.find(q => q.eaten));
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
    w.appendChild(post({ by: 'lostboy_ohio', title: 'RE: RE', date: 'March 30, 1994', seed: 87, html: `<p>${z('i dont remember what i was asking about. who is danny', 1)}</p>`, eaten: true }));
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
    w.appendChild(post({ by: 'nightclerk', title: 'anyone else get a different number of beds', date: 'Nov 2, 1995', seed: 313, html:
      `<p>this is going to sound like a dream post. its not a dream post.</p>
       <p>every night i check into the same motel. the sign is different every time but the room is the same room. orange carpet. wood paneling. gold bedspreads. a tv bolted to the dresser.</p>
       <p>the window is only white light. not sun. not a streetlight. just white, like the glass is painted with light from the outside. i have never seen a parking lot through it.</p>
       <p>the door is chained. from the INSIDE. i didnt chain it. there is nobody in here but me.</p>
       <p>every night theres a different number of beds. two. then two. then one. i count them out loud now. the tv is always on the channel with nothing on it except sometimes in the corner it says 2P</p>
       <p>tonight there was one more than i checked in with and it had been slept in. i tried to take the chain off and my hands wont do it, they just put it back on, and theres somebody on the other side of the door because i can see their feet under it and the feet are very smal${z('l', 1)}</p>` }));
    w.appendChild(post({ by: 'ice_machine', title: 'RE', date: 'Nov 3, 1995', seed: 340, html: '<p>i worked summers at the arcade up the street from a place like that. they typed up the old lost and found book, its on the web now if anybody left something. <a data-url="www.starhaven.com/Boardwalk/Arcade/1987.">www.starhaven.com/Boardwalk/Arcade/1987.</a></p><p>edit: works for me??</p>' }));
    w.appendChild(post({ by: 'rae_s', title: 'RE', date: 'Nov 4, 1995', seed: 303, html: '<p>nightclerk you ok? finish the sentence</p>' }));
    w.appendChild(post({ by: 'oddtwin', title: 'RE: RE', date: 'Jan 9, 1998', seed: 301, html:
      '<p>fyi nightclerks account was deleted. i checked the member list in december, GONE. today its back. same join date. 0 posts. but this post is still here under it. can a mod explain how a deleted account gets undeleted</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Jan 10, 1998', meta: 'Moderator', seed: 1777, html: '<p>Two people may be sharing that login.</p>' + ghost('<p>keep the chain on. \u2014 m</p>') }));
  }
  function archive(w) {
    w.appendChild(post({ by: 'angelfall', title: 'the archive', date: 'March 3, 1998', seed: 28, html:
      `<p>ok so. somebody sent me a folder. family photos. 70s mostly, instamatic prints, the kind with the orange date stamped in the corner. wood paneling, station wagons, everybody has feathered hair. all of them from people on here who lost somebody. somebody spent YEARS scanning these.</p>
       <p>they zipped it. <b>photos.zip</b>. every time i put it up somewhere its gone by morning. not taken down. GONE. the link still works and there is nothing at the end of it. i dont know who would bother. ive reuploaded it 6 times.</p>
       <p>its passworded. whoever made it left one line in the comment field:</p>
       <blockquote>it opens with the day. write it the way her dad wrote dates. army habit. day first. two digits each.</blockquote>
       <p>i dont know what day. ive tried my brothers birthday. ive tried the day i lost him. ive tried the day i found this board.</p>` }));
    w.appendChild(post({ by: 'theophany_99', title: 'RE: the archive', date: 'March 4, 1998', seed: 99, html: '<p>pw is LIONMAN. all caps. worked for me first try. theres like 40 pictures in it. dont look at the ones at the end</p>' }));
    w.appendChild(post({ by: 'angelfall', title: 'RE: RE: the archive', date: 'March 4, 1998', seed: 28, html: '<p>LIONMAN doesnt work. did you even open it??</p>' }));
    w.appendChild(post({ by: 'theophany_99', title: 'RE: RE: RE: the archive', date: 'March 5, 1998', seed: 99, html: `<p>it worked for me. ${z('it works for everybody once', 1)}</p>` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE', date: 'March 7, 1998', seed: 302, html: '<p>"the day" isnt YOUR day angelfall. read it again. its THE day. theres only ever been one day on this board</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'March 8, 1998', meta: 'Moderator', seed: 1777, html: '<p>There is no archive. I have looked.</p>' + ghost('<p>if you open it, don\'t look at the ones at the end. \u2014 m</p>') }));
  }
  function meds(w) {
    w.appendChild(post({ by: 'rx_ruth', title: 'dont stop taking them', date: 'Feb 11, 1999', seed: 211, html:
      `<p>this is for the ones like andy. i know some of you dont post. i know you read.</p>
       <p>i know you skip the night dose. i know why. you think if you dream properly you will finally see their face.</p>
       <p>please dont stop taking them.</p>
       <p><b>the nights you skip, you do dream properly. thats true. it isnt a better kind of true.</b></p>
       <p>i stopped mine in 1994. three weeks. i felt wonderful. i remember every dream i had that winter. i dont remember my daughters birthday, which was in it. i was there. she was six.</p>
       <p>the pills turn the volume down. i know. i miss it too. take them at night. take them with water.</p>` }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE', date: 'Feb 12, 1999', seed: 77, html: '<p>or. hear me out. the pills ARE the cup. "by reason of the heaviness of their food I fell into a deep sleep." ask yourself who benefits when you stop dreaming</p>' }));
    w.appendChild(post({ by: 'rx_ruth', title: 'RE: RE', date: 'Feb 12, 1999', seed: 211, html: '<p>i am trying to help you.</p>' }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE: RE: RE', date: 'Feb 14, 1999', seed: 302, html: '<p>ruth who is andy. theres no andy on this board. i searched the member list</p><p>also everybody should read <a data-go="friends">this</a>. not being mean</p>' }));
    w.appendChild(post({ by: 'rx_ruth', title: 'RE: RE: RE: RE', date: 'Feb 14, 1999', seed: 211, html: `<p>${z('there will be', 1)}</p>`, eaten: true }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Feb 15, 1999', meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' + ghost('<p>i don\'t know who she is. i have never known who she is. \u2014 m</p>') }));
  }

  function maker(w) {
    w.appendChild(post({ by: 'ladder_kid_77', title: 'who MADE it', date: 'June 14, 1995', seed: 77177, html:
      `<p>everybody here argues about WHAT it ran on. nobody asks who made it. i asked. 3 years of microfiche and phone calls. here is what i have.</p>
       <p>1985. two kids at SUNY Buffalo, Peter "Petey" Kowal, 19, and Wes Amberson, 20. they called themselves <b>Laddertop Software</b>. no company filing, i checked. they worked out of the garage of Petey's mom, Dolores Kowal, in Tonawanda NY. divorced, raising him by herself.</p>
       <p>and heres the part that got me. she was DEVOUT. daily mass, rosary in her apron pocket. a holy water font screwed to the wall by the garage door so you blessed yourself on the way in. a Sacred Heart picture hanging over the workbench where the boys had the computer.</p>
       <p>so how does a game where the ANGELS are the enemy get made under that roof? a neighbor who was a kid then told me. the boys used to flip through her prayer books and missals for the pictures. Wes said the angels in them "looked like they were watching, not guarding." thats where the sprites came from.</p>
       <p>she found the code printouts. the neighbor says she sat at the kitchen table and prayed over them for a whole night. then in 1986 she took the master disks out to the driveway and burned them in a coffee can. the whole street smelled like it.</p>
       <p>more soon. i have an address.</p>` }));
    w.appendChild(post({ by: 'ladder_kid_77', title: 'RE: who MADE it', date: 'June 20, 1995', seed: 77177, html:
      `<p>scan from a 1990 census enumerator's notebook (description, the scan keeps failing to upload):</p>
       <blockquote>[pencil, lined page, coffee ring lower left] <i>KOWAL, Dolores M., 58 \u2014 hh of 1. Resp. cooperative. States she has no children. Asked re: 2nd bedroom, states "sewing room." Garage door painted shut?</i></blockquote>
       <p>no children. i also cannot find a birth record for Peter Kowal or Wesley Amberson anywhere in New York State. SUNY Buffalo has no enrollment for either one. not sealed. NOTHING.</p>` }));
    w.appendChild(post({ by: 'wurlitzer', title: 'RE', date: 'June 21, 1995', seed: 302, html: '<p>so the people who made it got taken by it. thats a little on the nose dont you think</p>' }));
    w.appendChild(post({ by: 'ladder_kid_77', title: 'RE: RE', date: 'July 2, 1995', seed: 77177, html:
      `<p>i drove up. the house is still there. vinyl siding now, somebody else lives in it. the garage is a detached one at the end of the driveway. there is a black ring on the concrete in front of it that the new people say they cant pressure wash off.</p>
       <p>photo: white garage door, dented, one window pane covered with tinfoil from inside. a plastic Mary in the flower bed with her face worn smooth.</p>
       <p>the owner let me look inside for a minute. on the inside of the garage door, all over it, in black sharpie, in a woman's handwriting:</p>
       <blockquote>MATT 13:46:7 &nbsp; GEN 2:21:? &nbsp; 1 THESS 4:17:? &nbsp; ${z('PS 121:4:', 1)}</blockquote>
       <p>numbers. scripture references with an extra number on the end. the owner says they came with the house and they cant paint over them, it bleeds through.</p>
       <p>im going back tomorrow. she said i could have more time</p>` }));
    w.appendChild(post({ by: 'rae_s', title: 'RE', date: 'Aug 30, 1995', seed: 303, html: '<p>ladder_kid did you go back? you said tomorrow. that was 2 months ago</p>' }));
    w.appendChild(post({ by: 'xXmidnightriderXx', title: 'RE', date: 'Sept 2, 1995', seed: 666, html: '<p>he made it up. there is no Laddertop Software. "a neighbor told me." "the scan wont upload." its an urban legend inside an urban legend and you all fell for it</p>' }));
    w.appendChild(post({ by: 'oddtwin', title: 'RE: RE', date: 'Sept 3, 1995', seed: 301, html: '<p>i looked up the street on maps. the house numbers go 41, 43, 47. there is no 45. there is a driveway between 43 and 47 that goes back to nothing</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Sept 4, 1995', meta: 'Moderator', seed: 1777, html: '<p>Locking this.</p>' + ghost('<p>i wrote to him. it came back. \u2014 m</p>') }));
  }
  function glass(w) { // how to read the mirror in Room 12, and what comes of answering it
    w.appendChild(post({ by: 'nightclerk', title: 'writing on the bathroom mirror (motel)', date: 'May 30, 1999', seed: 1212, html:
      `<p>i do the rooms here when the girl is out. if the shower has been run hot theres writing on the mirror in 12. i windex it. its there the next time.</p>
       <p>its always a bible line with one word gone out of the middle and then under it like a license plate. last week was</p><blockquote>Jesus ______.<br>J0HN II:E5</blockquote><p>nobody checked into 12 last week</p>` }));
    w.appendChild(post({ by: 'basement_tapes', title: 'RE: writing on the bathroom mirror (motel)', date: 'May 30, 1999', seed: 1978, html:
      `<p>thats not a license plate. the letters are numbers and the numbers are letters. 3 is E, 4 is A, 7 is T. and then after the name it goes the other way, E is 3, Z is 2, g is 9. its how you write on a calculator when youre seven</p><p>J0HN II:E5. john 11:35. the book is in the drawer. go look what the word is</p>` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE: RE', date: 'May 31, 1999', seed: 302, html: '<p>its the oil off somebodys finger. glass fogs around it. use vinegar. there is a reason for everything on this board and nobody ever wants it</p>' }));
    w.appendChild(post({ by: 'nightstand_kjv', title: 'RE', date: 'May 31, 1999', seed: 1611, html: '<p>did you write the word back in? you should write it back in. its rude to leave somebody in the middle of a sentence</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'June 1, 1999', meta: 'Moderator', seed: 1777, html: '<p>Please use the Maintenance forum.</p>' + ghost('<p>don\'t finish other people\'s sentences for them. you don\'t know who is dictating. \u2014 m</p>') }));
    if (TW.save.get('glass1') || TW.save.get('glass2') || TW.save.get('glass7')) w.appendChild(post({ by: 'guest', title: 'RE', date: 'June 3, 1999', meta: 'Guest<br>Posts: 0', seed: 7, html: '<p>thank you for the word</p>' }));
  }
  function gideon(w) {
    w.appendChild(post({ by: 'nightstand_kjv', title: 'the Gideon cipher', date: 'May 19, 1999', seed: 1611, html:
      `<p>has nobody else noticed. the numbers. the hidden text on this board, the garage door in that ladder_kid thread, the back of the manual. they arent verses. theres always one number too many.</p>
       <p>its <b>BOOK CHAPTER:VERSE:WORD</b>. you count to the word.</p>
       <p>and it only works with the King James. specifically the Gideon one. the one in the motel drawer, not your NIV, not the one that came on your CD-ROM. the gideon printing. every motel in america has the same words in the same place. thats the point. wherever you wake up theres a copy within arms reach.</p>` }));
    w.appendChild(post({ by: 'basement_tapes', title: 'RE: the Gideon cipher', date: 'May 20, 1999', seed: 1978, html:
      `<p>ok i tried the first one off the garage door. MATT 13:46:7. motel bible, KJV:</p>
       <blockquote>Who, when he had found one <b>pearl</b> of great price, went and sold all that he had, and bought it.</blockquote>
       <p>7th word is <b>pearl</b>.</p><p>it opens the garage.</p>` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE: RE', date: 'May 20, 1999', seed: 302, html: '<p>i did the rest of them with my NIV and got "the" "and" "of" "a." its nonsense. you people would find a message in a cereal box. you are all crazy</p>' }));
    w.appendChild(post({ by: 'nightstand_kjv', title: 'RE: RE: RE', date: 'May 21, 1999', seed: 1611, html: '<p>i SAID not the NIV. the words have to be the ones in the drawer.</p>' }));
    w.appendChild(post({ by: 'nightstand_kjv', title: 'RE', date: 'May 21, 1999', seed: 1611, html: '<p>and its not only doors. somebody pencilled a web address in the front of mine and the end of it is a verse. <a data-url="www.starhaven.com/Registry/Psalms 147:4:14">www.starhaven.com/Registry/</a>Psalms 147:4:14. it isnt a broken link. you put in the word</p><p>if you dont have a drawer theres one <a data-go="kjv">here</a></p>' }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE', date: 'May 22, 1999', seed: 77, html: '<p>a pearl. "and I forgot the pearl for which my parents had sent me." the hymn of the pearl. it was never about a garage</p>' }));
    w.appendChild(post({ by: 'xXmidnightriderXx', title: 'RE', date: 'May 23, 1999', seed: 666, html: '<p>what garage. opens WHAT. there is no door. there was never a door. basement_tapes what does "it opens the garage" even mean</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'May 24, 1999', meta: 'Moderator', seed: 1777, html: '<p>Locking this.</p>' + ghost('<p>some of the numbers are just numbers. i can\'t tell you which. \u2014 m</p>') }));
  }

  function bulletins(w) {
    const bl = s => `<blockquote class="bulletin">${s}</blockquote>`;
    w.appendChild(post({ by: 'altar_guild', title: 'St. Amelia\u2019s bulletins, Tonawanda, 1985-86 (estate sale scans)', date: 'April 2, 1999', seed: 1986, html:
      `<p>bought a box of church bulletins at an estate sale in Tonawanda NY because ladder_kid said the Kowal house was out there. the estate was a woman named Dolores. the man running the sale said she had no family. typing up the parts that matter.</p>
       ${bl('<b>MASS INTENTIONS, week of Nov. 3, 1985</b><br>Sat 5:00 &mdash; for Peter Kowal, on his nineteenth birthday, req. his mother<br>Sun 9:30 &mdash; for the success of a small business venture, req. the same')}
       ${bl('<b>LOST &amp; FOUND</b><br>Found in the choir loft after the 7:30: a computer diskette in a paper sleeve, with a little angel drawn on it in pen. It was warm. Please claim at the rectory. Father asks that it be claimed soon.')}
       ${bl('<b>FROM THE PASTOR\u2019S DESK, Feb. 1986</b><br>Some of our young people have asked whether the angels in our windows are watching over us. Of course they are. But we should remember that the word <i>angel</i> only means <i>messenger</i>, and that a messenger is sent by someone, and it is fair to ask by whom. I have had the boys\u2019 question on my mind all week.')}
       ${bl('<b>PLEASE KEEP IN YOUR PRAYERS</b> (June 8, 1986)<br>Dolores Kowal, who has asked us to pray for her sons, Peter and Wesley.<br><br>(Dolores has no sons. The office regrets the error. &mdash; ed.)')}
       ${bl('<b>MASS INTENTIONS, week of June 8, 1986</b><br>Sun 7:30 &mdash; for those who were taken up, that they may not be remembered.<br>Requested by: <span class="ghost">nobody. it was already typed on the stencil when the secretary came in.</span>')}` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE', date: 'April 3, 1999', seed: 302, html: '<p>"that they may NOT be remembered". thats a typo. thats got to be a typo</p>' }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE: RE', date: 'April 3, 1999', seed: 77, html: '<p>its not a typo. its a prayer for the receivers. you pray for the archons the way you pay a protection racket</p>' }));
    w.appendChild(post({ by: 'nightclerk', title: 'RE', date: 'April 9, 1999', seed: 313, html: '<p>theres a chapel at the motel now. by the ice machine. i dont remember it being there. drive-up window. they do confessions</p><p>dont go up to the window. it already knows what you did. its just waiting for you to say it in your own voice</p>' }));
    w.appendChild(post({ by: 'altar_guild', title: 'RE', date: 'April 12, 1999', seed: 1986, html: '<p>update. went back to scan the rest of the box. the bulletins from june 1986 on are all the same bulletin. same date. same page. thirty of them. someone kept a copy every week for thirteen years</p>' }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'April 13, 1999', meta: 'Moderator', seed: 1777, html: '<p>Moved to Off Topic.</p>' + ghost('<p>if a man in a blue tuxedo asks whether you renounce anyone, you don\'t have to answer. silence counts as yes. so does no. \u2014 m</p>') }));
  }

  function tabby(w) {
    const read = TW.save.d.read || [];
    const pages = el('div', 'pages');
    const titles = ['June 3rd, 1987', 'Player Two', 'Imaginary', 'The Black Cabinet', 'Two Years', 'The Others', 'Vacations'];
    titles.forEach((t, i) => {
      const n = i + 1, lock = n > 1 && !read.includes(n - 1);
      const s = el('span', lock ? 'lock' : (read.includes(n) ? 'read' : ''), `p.${n} ${lock ? '\u2588\u2588\u2588\u2588\u2588' : t}`);
      s.onclick = () => { if (!lock) TW.main.playPage(n); };
      pages.appendChild(s);
    });
    const p = post({ by: 'andyhanson74', title: 'Tabby Was Real', date: 'August 24, 19' + zalgo('99', 2), meta: 'Member<br>Posts: 1', seed: 76, html:
      `<p>My name is Andrew James Hanson. I am 25 years old. I live in Worcester, Massachusetts with my wife and our two little girls. I am an actuary for a mid-sized life insurance firm. I mention that only so you understand I am not a person who believes things easily. I price death for a living. I am very good at it.</p>
       <p>What I am about to share is <b>real</b> and it happened to me and my little sister, Tabitha Samantha Hanson. I wasn't always sure of this fact, but thanks to the bravery of many of you telling your stories here, I've finally worked up the courage to tell mine. This is the first time I've shared this experience with anyone since shortly after it happened to us 12 years ago this June. I've never even told my wife.</p>
       <p>Before I found this site, I did a lot of searching on my own in hopes of finding out more information about "Rapture Raiders". I know a lot of this has been covered elsewhere on the site, the user mikehauser1777 did a particularly good job of compiling what available "tangible evidence" there is on his post "RR Truther FAQ" but I wanted to state my own findings here, as I have seen some conflicting or other downright false and misleading information (probably planted by internet trolls).</p>
       <p>It isn't listed on any list of official products, so as far as I can tell this was never an officially licensed game, but I swear that I received this game as a birthday gift when I turned 13 and my sister (Tabitha) was 7.</p>
       <p>In early June 1987, my family (Dad, Mom, Tabby and I) went on vacation to Niagara Falls. Dad's idea. We stayed at a motor inn on the New York side, a few blocks up from the river, and on the morning of June 3rd${z('...', 1)}</p>
       <p style="font-size:11px;color:#666">[post continues &mdash; ${read.length}/7 pages recovered]</p>` });
    p.querySelector('.body').appendChild(pages);
    if (!read.length) { const c = el('div', 'cont', 'Continue reading \u25b6'); c.onclick = () => TW.main.playPage(1); p.querySelector('.body').appendChild(c); }
    w.appendChild(p);
    if (read.includes(7)) {
      w.appendChild(post({ by: 'mikehauser1777', title: 'RE: Tabby Was Real', date: 'August 25, 1999', meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' + ghost('<p>andy. don\'t go back to the falls. \u2014 m</p>') }));
      const tp = post({ by: '2P', title: 'RE: RE: Tabby Was Real', date: 'June 3, 1987', meta: '<span style="color:#f878f8">PLAYER 2</span>', av: 'angel', seed: 2, html:
        `<p>andy you said you would be right back</p><p>i saved your place</p><p>it's your turn</p>` });
      const b = el('div', 'cont', 'PRESS START'); b.style.background = '#a0004a';
      b.onclick = () => TW.main.finale();
      tp.querySelector('.body').appendChild(b);
      w.appendChild(tp);
    }
  }

  function gone(w) {
    w.appendChild(post({ by: '', gone: true, av: 'blank', title: '', date: '', eaten: true, html: '<p>The requested topic does not exist.</p><p>&nbsp;</p><p>&nbsp;</p>' }));
  }
  function yours(w) {
    const name = (TW.playerName || 'guest').toLowerCase();
    const lost = TW.save.d.lost || [];
    w.appendChild(post({ by: name, title: 'does anyone remember a guy named Andy?', date: new Date().toDateString(), meta: 'Member<br>Posts: 1', seed: name.length * 13, html:
      `<p>I don't know how to explain this. I didn't write this post. It's under my name.</p>
       <p>There was a thread here. A man named Andy, from Worcester. He had a sister. I read the whole thing. I played the${z(' ', 1)}I pressed start for him.</p>
       <p>Now there is no thread, and when I search the user list there is no andyhanson74, and the FAQ doesn't say anything about anyone ever having a sibling.</p>
       <blockquote>Member profile: <b>andyhanson74</b><br>Joined: never<br>Posts: 0<br>Last active: June 3, 1987</blockquote>
       <p>He had a sister. Tabby. Tabitha Samantha. She had a pink rabbit with one ear chewed flat. I know that. I don't know how I know that.</p>
       ${lost.length ? `<p>Also I keep trying to remember some names and I can't. I wrote them on my hand before I forgot what they were for: <b>${lost.map(n => TW.eat(n, .5)).join(', ')}</b></p>` : ''}
       <p>He was real. Andy was real.</p>
       <p>I was only gone a minute, right? Tell me I was only gone a minute.</p>` }));
    w.appendChild(post({ by: 'k_brennan', title: 'RE', date: new Date().toDateString(), seed: 302, html: '<p>who is tabby?</p>' }));
    w.appendChild(post({ by: 'basement_tapes', title: 'RE: RE', date: new Date().toDateString(), seed: 1978, html:
      `<p>somebody DMd me asking for "the back window one" from the archive. here. its just a road. theres nothing on the shelf.</p>
       ${(TW.GEN || []).includes('road_rear_empty') ? '<p><img src="assets/photos/gen/road_rear_empty.jpg" style="width:100%;max-width:420px;filter:sepia(.3) contrast(.92)"></p>' : ''}
       <p>why does everybody who asks for this one ask whats on the shelf</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: new Date().toDateString(), meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' + ghost(`<p>${name}, I'm so sorry. now it's you who remembers. \u2014 m</p>`) }));
  }

  function init() { root = TW.Browser.init(); }
  return { init, index, render };
})();
