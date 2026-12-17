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
      { id: 'faq', title: 'RR Truther FAQ', by: 'mikehauser1777', date: 'Sept 14, 2009', replies: 41, posts: faq },
      { id: 'shot', title: 'Screenshot from my cousin\u2019s bff', by: 'sam.sumewin', date: 'Sept 15, 2009', replies: 1, posts: shot },
      { id: 'intro', title: 'Brief Introduction', by: 'ghautnor651', date: 'January 3, 2009', replies: 0, posts: intro },
      { id: 'auction', title: 'UP FOR AUCTION!!!', by: 'angelfall', date: 'January 28, 2009', replies: 3, posts: auction },
      { id: 'danny', title: 'my brother Danny (1987) - anyone else???', by: 'lostboy_ohio', date: 'March 9, 2010', replies: 6, posts: danny, need: 1 },
      { id: 'sliders', title: 'SLIDERS: post your discrepancies', by: 'sliders_anon', date: 'May 2, 2012', replies: 288, posts: sliders, need: 3 },
      { id: 'recv', title: 'The Receivers (Pistis Sophia, ch. 131) - READ BEFORE YOU PLAY', by: 'sethian_77', date: 'Oct 31, 2014', replies: 12, posts: receivers, need: 5 },
    ];
    if (!done) T.push({ id: 'tabby', title: 'Tabby Was Real', by: 'andyhanson76', date: 'August 24, 20' + zalgo('19', 2), replies: read.includes(7) ? 2 : 0, posts: tabby, isNew: true });
    else {
      T.push({ id: 'gone', title: '[this thread could not be remembered]', by: '', date: '', replies: 0, posts: gone, eaten: true });
      T.push({ id: 'you', title: 'does anyone remember a guy named Andy?', by: name, date: new Date().toDateString(), replies: 0, posts: yours, isNew: true });
    }
    return T;
  }

  /* ---------- rendering ---------- */
  function shell(inner, crumb) {
    root.innerHTML = '';
    const sc = el('div', 'f-scraper', `<span>Internet Archive Scraper v1.3 &middot; by H@cXior98 &middot; retrieved <b>October 31, 2019</b></span><span>objects remembered: <b id="memct">${TW.save.d.done ? '6/9' : '7/9'}</b></span>`);
    root.appendChild(sc);
    const w = el('div', 'f-wrap');
    w.innerHTML = `<div class="f-head"><div class="halo"></div><h1>RR TRUTHER BOARD</h1><div class="sub">for those who remember Rapture Raiders &middot; est. 2006 &middot; ${TW.save.d.done ? 'members: 1,204' : 'members: 1,205'}</div></div>
      <div class="f-legal">
      <b>Board Terms.</b> You agree to hold harmless the Board, its moderators, contractors, suppliers, and agents from any and all claims and/or demands, including reasonable attorneys\u2019 fees, made by any third party in connection with or arising out of:<br>
      (a) any use or misuse by you (or anyone using your account) <span class="verse">${VERSES[0]}: but rather fear him which is able to destroy both soul and body in hell.</span><br>
      (b) any act or omission to act by you related to the discussion and opinions (collectively, the \u201cMaterial\u201d) presented, or <span class="verse">${VERSES[1]}, neither shall there be any more pain: for the former things are passed away.</span><br>
      (c) any harm to the Discussion Board and readers of the Discussion Board${ghost(' . they read the boards too. nothing here can look real. \u2014 m')}.
      </div>
      <div class="f-crumb">${crumb || 'Board Index &raquo; General Discussion'}</div>`;
    w.appendChild(inner);
    w.appendChild(el('div', 'f-foot', `powered by freeforums &middot; all times are local &middot; <span id="forget" style="cursor:pointer;text-decoration:underline">${TW.save.d.done ? 'drink' : 'clear capture cache'}</span><br><br>${ghost('if you can read this, highlight the rest of the page.')}`));
    root.appendChild(w);
    root.scrollTop = 0;
    $('#forget').onclick = () => { if (confirm(TW.save.d.done ? 'Forget everything?' : 'Clear all saved progress?')) { TW.save.wipe(); location.reload(); } };
  }

  function index() {
    TW.VN.show('forum'); document.title = 'RR Truther Board :: archived';
    const read = TW.save.d.read || [];
    const tbl = el('table', 'f-table');
    tbl.innerHTML = '<tr><th>Topic</th><th>Author</th><th>Replies</th><th>Posted</th></tr>';
    threads().forEach(t => {
      const locked = t.need && !read.includes(t.need);
      const tr = el('tr', 'thread' + (locked ? ' locked' : '') + (t.eaten ? ' eaten' : ''));
      tr.innerHTML = `<td><span class="f-title">${locked ? '[archived object not yet recovered]' : t.title}</span>${t.isNew ? '<span class="f-new">NEW</span>' : ''}</td><td class="f-meta">${t.by}</td><td class="f-meta">${t.replies}</td><td class="f-meta">${t.date}</td>`;
      tr.onclick = () => { if (locked) { AU.sfx('static', .3); return; } AU.sfx('click'); open(t); };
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
    w.appendChild(post({ by: 'mikehauser1777', title: 'RR Truther FAQ', date: 'Sept 14, 2009', meta: 'Moderator<br>Posts: 3,311', seed: 1777, html:
      `<p><b>Q: Is Rapture Raiders real?</b><br>${z('Wikipedia', 2)} believes Rapture Raiders to be an urban legend that grew out of a mixture of influences in the 1980s.[1] ${z('and a copyright date of 198?', 3)},[3] although no such copyright has ever been registered.[4]</p>
       <p><b>Q: What platform?</b><br>Reports say a black, unlicensed NES-format cartridge (the "bootleg cartridge") and, rarely, an arcade board in an unmarked black cabinet. French reports call it <i>Ravisseur</i>. No ROM dump has ever been verified. ${z('The author of the entry claims in the description to be in possession of a ROM im', 2)}</p>
       <p><b>Q: Didn't someone die?</b><br>The page was edited to add a claim ${z('resulting in the Murder/Suicide of a teenager named David Carlson and his girlfriend, Maria Schiffer', 1)}. No newspaper record exists. Please stop emailing me about it.</p>
       <p><b>Q: Why do the angels have robot parts?</b><br>Nobody knows. Some say the sprite is a robot. Some say it's an angel in armor. Several members say "it was both, and it was neither, and that bothered you as a kid."</p>
       <p><b>Q: Why does everyone remember a 2nd player?</b><br>Next question.</p>
       <p><b>Q: Why do you reply "This is fake" to so many posts?</b><br>${red('Because anything that looks real gets cleaned up.')}</p>
       <blockquote>${VERSES[2]}: and the dead in Christ shall rise first: ${z('(Read More...)', 1)}</blockquote>`}));
  }
  function shot(w) {
    w.appendChild(post({ by: 'sam.sumewin', title: 'Screenshot from my cousin\u2019s bff', date: 'Sept 15, 2009', seed: 15, html:
      `<p>My friend has a cousin who took this picture of them playing RR. I think this was in \u201887 or \u201888:</p><img src="${IMG(3)}" alt="">
       <p style="font-size:11px;color:#666">${z('1 Thessalonians 4:16-18', 1)}</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE: Screenshot from my cousin\u2019s bff', date: 'Sept 16, 2009', meta: 'Moderator', seed: 1777, html:
      `<p>${z('popular to the', 2)}</p><p>Incredible! Thanks so much Sam, that\u2019s exactly how I remember it.</p>` }));
  }
  function intro(w) {
    w.appendChild(post({ by: 'ghautnor651', title: 'Brief Introduction', date: 'January 3, 2009', seed: 651, html:
      `<p>${z('take all these words,', 2)} game from the mid-'80s called "Rapture Raiders" in English or sometimes called "Ravisseur" (sp?) in French.</p>
       <p>It isn't listed on the big list of official Nintendo products, so as far as I can tell this was never an officially licensed game.</p>
       <p>The only context given to the player was included in the instruction manual which was printed in black and white:</p>
       <img src="${IMG(2)}" alt="" style="max-width:260px">
       <blockquote>\u201cRise up as the Winged Avenger against the Golden Kingdom and reclaim the souls of your ${z('elete', 2)} stolen family. Do battle with a friend against the Almighty.\u201d</blockquote>
       <p style="font-size:11px">${z('Hebrews 1:1 - God, who at sundry times and in divers manners spake in time past unto the fathers by the prophets', 1)}</p>` }));
  }
  function auction(w) {
    w.appendChild(post({ by: 'angelfall', title: 'UP FOR AUCTION!!!', date: 'January 28, 2009', seed: 28, html:
      `<p>Holy crap, there is a copy for sale on eBids, it\u2019s currently almost \u00a31100!</p><img src="${IMG(1)}" alt="">
       <p style="font-size:11px">${z('for the Lord God omnipotent reigneth. (Read More...)', 1)}</p>` }));
    w.appendChild(post({ by: 'angelfall', title: 'RE: UP FOR AUCTION!!!', date: 'January 28, 2009', seed: 28, html:
      `<p>nvm. Damn, it was bought outright by a throwaway .ru account. :(</p><p style="font-size:11px">${z('as it were the voice of a great multitude, and as the voice of many waters, saying, Alleluia', 1)}</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE: RE: UP FOR AUCTION!!!', date: 'February 3, 2009', meta: 'Moderator', seed: 1777, html: '<p>This is fake. There is no physical copy of Rapture Raiders.</p>' }));
    w.appendChild(post({ by: 'INAT', title: 'RE: RE: RE: UP FOR AUCTION!!!', date: 'Feburuary 4, 2009', seed: 4, html: '<p>Maybe this was a copy that was never played?</p>' }));
  }
  function danny(w) {
    w.appendChild(post({ by: 'lostboy_ohio', title: 'my brother Danny (1987) - anyone else???', date: 'March 9, 2010', seed: 87, html:
      `<p>we got it from a man at a flea market in Akron. he was really tall. my brother Danny was 9 i was 11. i fell asleep. Danny didn't.</p>
       <p>mom says i'm an only child. there's a bunk bed in my old room. TWO BUNKS. she says it came with the house.</p>
       <p>anyone else??? please</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'March 10, 2010', meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' + ghost('<p>email me. not here. \u2014 m</p>') }));
    w.appendChild(post({ by: 'lostboy_ohio', title: 'RE: RE', date: 'March 30, 2010', seed: 87, html: `<p>${z('i dont remember what i was asking about. who is danny', 1)}</p>`, eaten: true }));
  }
  function sliders(w) {
    w.appendChild(post({ by: 'sliders_anon', title: 'SLIDERS: post your discrepancies', date: 'May 2, 2012', seed: 12, html:
      `<p>If you lost someone to RR you probably also have \u201clittle wrong things.\u201d Post them. Patterns matter.</p>
       <p>mine: street name is one letter off. dad's mustache (he never had one?? I remember it). the bread aisle at our grocery store was on the left.</p>` }));
    const rep = [
      ['k_brennan', 'my middle name has an extra syllable now'],
      ['oddtwin', 'the falls are on the wrong side in every photo. EVERY photo.'],
      ['wurlitzer', 'our car was blue. the photos say brown.'],
      ['rae_s', 'the hotel had a different name on the receipt than on the sign'],
      ['anon', 'there is a gap in every family photo exactly the width of a kid'],
    ];
    rep.forEach(([u, t], i) => w.appendChild(post({ by: u, title: 'RE', date: 'May ' + (3 + i) + ', 2012', seed: 300 + i, html: `<p>${t}</p>` })));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'May 9, 2012', meta: 'Moderator', seed: 1777, html: '<p>It is called the Mandela Effect and it is a well-documented quirk of memory. Locking this.</p>' + ghost('<p>these are all the same family. read them again.</p>') }));
  }
  function receivers(w) {
    w.appendChild(post({ by: 'sethian_77', title: 'The Receivers (Pistis Sophia, ch. 131) - READ BEFORE YOU PLAY', date: 'Oct 31, 2014', seed: 77, html:
      `<p>Everyone keeps asking "who are the tall men." Read the old books.</p>
       <blockquote>Before a soul is sent back into the world, the receivers of the rulers bring it a cup filled with the water of forgetfulness, and it drinks, and it forgets all the regions through which it has passed.</blockquote>
       <p>Yaldabaoth (the "Almighty", lion-faced, serpent-bodied) has twelve authorities. Look at the names on the gold ships. ATHOTH. YAO. SABAOTH. BELIAS. ADONIN. That is not a coincidence, that is a <b>roster</b>.</p>
       <p>The game is the cup. Anyone who plays to the end drinks. The world drinks with them. That's why nobody remembers your brother/sister/son. They're not lying to you. They <i>can't</i>.</p>
       <p>The ones who remember are the ones who <b>didn't finish</b>. Fell asleep. Got interrupted. Power went out.</p>
       <p><b>DO NOT FINISH IT.</b></p>
       <blockquote>${VERSES[5]}. \u2014 Thomas 70</blockquote>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: 'Nov 1, 2014', meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' }));
    w.appendChild(post({ by: 'sethian_77', title: 'RE: RE', date: 'Nov 1, 2014', seed: 77, html: '<p>thanks mike</p>' }));
  }

  function tabby(w) {
    const read = TW.save.d.read || [];
    const pages = el('div', 'pages');
    const titles = ['June 3rd, 1986', 'Player Two', 'Imaginary', 'The Black Cabinet', 'Twelve Years', 'The Others', 'Vacations'];
    titles.forEach((t, i) => {
      const n = i + 1, lock = n > 1 && !read.includes(n - 1);
      const s = el('span', lock ? 'lock' : (read.includes(n) ? 'read' : ''), `p.${n} ${lock ? '\u2588\u2588\u2588\u2588\u2588' : t}`);
      s.onclick = () => { if (!lock) TW.main.playPage(n); };
      pages.appendChild(s);
    });
    const p = post({ by: 'andyhanson76', title: 'Tabby Was Real', date: 'August 24, 20' + zalgo('19', 2), meta: 'Member<br>Posts: 1', seed: 76, html:
      `<p>My name is Andrew James Hanson. I am 43 years old. I live in Foster City, CA with my wife and two daughters. I work as a Claims Adjuster for a mid-sized insurance firm.</p>
       <p>What I am about to share is <b>real</b> and it happened to me and my little sister, Tabitha Samantha Hanson. I wasn't always sure of this fact, but thanks to the bravery of many of you telling your stories here, I've finally worked up the courage to tell mine. This is the first time I've shared this experience with anyone since shortly after it happened to us 33 years ago this upcoming June. I've never even told my wife.</p>
       <p>Before I found this site, I did a lot of searching on my own in hopes of finding out more information about "Rapture Raiders". I know a lot of this has been covered elsewhere on the site, the user mikehauser1777 did a particularly good job of compiling what available "tangible evidence" there is on his post "RR Truther FAQ" but I wanted to state my own findings here, as I have seen some conflicting or other downright false and misleading information (probably planted by internet trolls).</p>
       <p>It isn't listed on any list of official products, so as far as I can tell this was never an officially licensed game, but I swear that I received this game as a birthday gift when I was 10 years old and my sister (Tabitha) was 7.</p>
       <p>In early June 1986, my family (Dad, Mom, Tabby and I) went on vacation to Niagara Falls. We stayed at a hotel on the Canadian side of the border and on the morning of June 3rd${z('...', 1)}</p>
       <p style="font-size:11px;color:#666">[post continues &mdash; ${read.length}/7 pages recovered]</p>` });
    p.querySelector('.body').appendChild(pages);
    if (!read.length) { const c = el('div', 'cont', 'Continue reading \u25b6'); c.onclick = () => TW.main.playPage(1); p.querySelector('.body').appendChild(c); }
    w.appendChild(p);
    if (read.includes(7)) {
      w.appendChild(post({ by: 'mikehauser1777', title: 'RE: Tabby Was Real', date: 'August 25, 2019', meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' + ghost('<p>andy. don\'t go to the falls. don\'t let them stay up. \u2014 m</p>') }));
      const tp = post({ by: '2P', title: 'RE: RE: Tabby Was Real', date: 'June 3, 1986', meta: '<span style="color:#f878f8">PLAYER 2</span>', av: 'angel', seed: 2, html:
        `<p>andy you fell asleep</p><p>i kept your place</p><p>it's your turn</p>` });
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
       <p>There was a thread here. A man named Andy, from Foster City. He had a sister. I read the whole thing. I played the${z(' ', 1)}I pressed start for him.</p>
       <p>Now there is no thread, and when I search the user list there is no andyhanson76, and the FAQ doesn't say anything about anyone ever having a sibling.</p>
       ${lost.length ? `<p>Also I keep trying to remember some names and I can't. I wrote them on my hand before I forgot what they were for: <b>${lost.map(n => TW.eat(n, .5)).join(', ')}</b></p>` : ''}
       <p>He was real. Andy was real.</p>
       <p>I fell asleep before the end, right? Tell me I fell asleep before the end.</p>` }));
    w.appendChild(post({ by: 'mikehauser1777', title: 'RE', date: new Date().toDateString(), meta: 'Moderator', seed: 1777, html: '<p>This is fake.</p>' + ghost(`<p>${name}, I'm so sorry. now it's you who remembers. \u2014 m</p>`) }));
  }

  function init() { root = $('#forum'); }
  return { init, index };
})();
