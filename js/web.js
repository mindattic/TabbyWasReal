/* web.js — the rest of the internet, 1994-1999, as much of it as was kept.
   One set of pages, read from two places: the browser around the board (browser.js) and the laptop in Room 12 (motel.js).
   Some links work. Some are broken the way links really broke, and the address has to be typed in properly: a full stop
   that got swallowed, a space where a line should be, a word that is a Bible verse, a word written in calculator letters.
   A verse typed as an address opens the verse; anything else is looked up in the search engine. Every address is invented,
   nothing goes out to the real internet, and no page answers anything. */
'use strict';
TW.Web = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const val = (v, ...a) => typeof v === 'function' ? v(...a) : v;
  const RING = n => `<p class="w-ring">This site is a member of the <b>Lost Siblings Ring</b><br>[<a data-go="ring">&lt;&lt; prev</a>] [<a data-go="ring">list sites</a>] [<a data-go="ring">next &gt;&gt;</a>]</p>`;

  /* title, url, cls (the page's paper), html(n, q, ctx); find: words the search engine knows it by; need: Andy's page that
     has to have been read; typed: no link anywhere works, and once found it is kept in the bookmarks; also: other spellings */
  const PAGES = {
    bookmarks: { title: 'Bookmarks', url: 'file:///C|/NETVOY/BOOKMARK.HTM', cls: 'w-plain', html: n => `<h3>Bookmarks for andyhanson74</h3><ul class="w-bm">
      <li><a data-go="shrine">~*~ The RAPTURE RAIDERS Shrine ~*~</a></li>
      <li><a data-go="ring">Lost Siblings Ring - site list</a></li>
      <li><a data-go="find">Lodestar - search the World Wide Web</a></li>
      <li><a data-go="laddertop">Laddertop Software, a page about</a></li>
      <li><span class="w-dead">RR Truther Board (archived)</span> <small>(already open in another window)</small></li>
      ${found().map(k => `<li><a data-go="${k}">${PAGES[k].title}</a></li>`).join('')}</ul>` },
    shrine: { title: 'The RAPTURE RAIDERS Shrine', find: 'rapture raiders game cartridge kyle cheats jenny', url: 'http://www.starhaven.com/Area51/Nebula/7734/', cls: 'w-stars', html: n => `
      <marquee scrollamount="4">WELCOME TO MY RAPTURE RAIDERS SHRINE!!! &nbsp;&nbsp; ~ GOD IS WATCHING ~ &nbsp;&nbsp; sign my guestbook!!!</marquee>
      <h1 class="w-rainbow">~*~ RAPTURE RAIDERS ~*~</h1><div class="w-uc">UNDER CONSTRUCTION</div>
      <p>Hi! Im Kyle and Im 13 and this is my page about the BEST GAME EVER that nobody has heard of. I got it at a swap meet in 1994. Its for the old grey console, my dad had one in the garage.</p>
      <p class="w-blink">!!! if your cartridge has a SEAL on it then its a FAKE !!!</p>
      <h3>CHEATS (not tested)</h3><ul><li>Title screen: hold UP and press 2P START. something happens. im not going to say what.</li><li>If the ship starts flashing LET GO. my sister made that rule.</li><li>Stage 2 password: CHURCH (doesnt work for me)</li></ul>
      <h3>HIGH SCORES</h3><p>1. JEN ... 9,999,990<br>2. KYL ... 412,300</p>
      <p>my sister plays 2P. shes better than me. dont tell her i said that.</p>
      <p class="w-small">Last updated: March 3, 1996. I will update more soon!!!</p>
      <p class="w-update">UPDATE May 1996: does anyone remember my sister. her name is Jenny. she got the high score. please sign my guestbook if you remember her. my mom says i made her up for the page.</p>
      <p><a data-go="gb">Sign my Guestbook!</a> &nbsp; <a data-go="gb">View my Guestbook</a></p>
      <p class="w-counter">You are visitor # <b>000412</b></p>${RING(n)}<p class="w-small">Best viewed with NetVoyager 3.0 at 800x600</p>` },
    gb: { title: 'Kyles Guestbook', url: 'http://guestbook.starhaven.com/view?u=7734', cls: 'w-stars', html: n => `<h2>Kyles Guestbook</h2><div class="w-gb">
      <p><b>RaiderFan</b> - 11/2/95<br>cool page!!! i never heard of this game</p>
      <p><b>jen</b> - 12/9/95<br>kyle its my turn</p>
      <p><b>kyle</b> - 4/11/96<br>who wrote that</p>
      <p><b>lostboy_ohio</b> - 5/9/96<br>i remember my brother. i dont remember your sister. im sorry. i wish i did</p></div><p><a data-go="shrine">back to the shrine</a></p>` },
    ring: { title: 'The Lost Siblings Ring', find: 'lost siblings ring brother sister', url: 'http://ring.starhaven.com/lostsibs/list.html', cls: 'w-plain', html: n => `<h2>The Lost Siblings Ring</h2><p><i>For anyone who had a brother or sister that nobody else remembers.</i><br>Ringmaster: <span class="w-dead">(none)</span> &nbsp; Sites: 7</p><ol class="w-sites">
      <li><a data-url="members.seraphfire.net/~lost boy/">Remembering Danny</a> <small>members.seraphfire.net/~lost boy/</small></li>
      <li><a data-go="shrine">Kyles Rapture Raiders Shrine</a></li>
      <li><span class="w-dead">my sister Corinne (1983)</span> <small>This site has been removed</small></li>
      <li><span class="w-dead">Twins of Plainfield</span> <small>404 Not Found</small></li>
      <li><a data-go="laddertop">Laddertop Software, a page about</a></li>
      <li><span class="w-dead">mikes archive</span> <small>This page is no longer available</small></li>
      <li><span class="w-dead">(no title)</span> <small>This member has not made a page yet</small></li></ol><p class="w-small">Join the ring! E-mail the ringmaster.</p>` },
    draft: { title: 'Post a new topic', url: 'http://rr-truthers.freeforums.[redacted]/post?draft=1', html: () => `
      <h2>Post a new topic</h2><p class="nb-small">Posting as: <i>(not signed in)</i> &middot; Board: General Discussion</p>
      <div class="nb-field"><b>Subject</b><span>does anyone remember</span></div>
      <div class="nb-field nb-tall"><b>Message</b><span>sorry if this is the wrong place for this. i only left the room for two minutes and</span></div>
      <p class="nb-small">This draft was saved automatically. It was not sent.</p>` },
    laddertop: { title: 'Laddertop Software, a page about', find: 'laddertop software kestrel games kowal rapture raiders', url: 'http://www.starhaven.com/SiliconValley/Lab/1986/', cls: 'w-grey', html: n => `<center><h1>LADDERTOP SOFTWARE</h1><p><i>Tonawanda, N.Y., 1985 to 1986</i></p><hr></center>
      <p>This is <b>not</b> their page. I never met them. I'm ladder_kid_77 from the RR board and somebody ought to have a page about them.</p>
      <p><b>What they made:</b> Rapture Raiders. That's it. One game.</p>
      <p><b>What I have:</b> one newsletter ad (photocopies for a stamp). No cartridge, no disk.</p>
      <p><a data-play="1"><b>PLAY IT HERE!</b></a> <small>(new! needs a fast computer)</small></p><p class="w-small">A friend of mine from work put this together out of what everybody on the board says they remember. Five people sent in five different wheels. It isn't the game. It's what's left of it when you add us all up.</p>
      <hr><center><p class="w-counter">Visitors: <b>000641</b></p><p class="w-small">Last updated: February 1999</p></center>${RING(n)}` },
    inn: { title: 'Rainbow Motor Inn - Guest Book', find: 'rainbow motor inn motel niagara falls guest book', url: 'http://www.rainbow-motor-inn/guests.htm', html: () => `<h2>Rainbow Motor Inn</h2><p class="nb-small">Niagara Falls, N.Y. &middot; Color TV &middot; Phones &middot; 6 blocks to the Falls &middot; We are copying our old guest books onto the World Wide Web!</p><h3>1987</h3>
      <p><b>May 30.</b> Very clean. Ice machine is loud. <i>D. &amp; P., Erie, Pa.</i></p>
      <p><b>June 1.</b> The gentleman at the desk was so patient with my mother. <i>Ruth, Oshawa, Ont.</i></p>
      <p><b>June 4.</b> Nice room. A boy from the motel across the road was up and down the sidewalk after midnight in his bare feet, calling for somebody. We hope they found them. <i>Room 9</i></p>
      <p><b>June 6.</b> Second honeymoon. Rained. Didn't mind. <i>Carl &amp; Jean, Dayton, O.</i></p>
      <p class="nb-small">1988 to follow when Donna has time.</p>` },
    thursday: { title: 'The Thursday Group', url: 'http://www.starhaven.com/Thursday/Chairs/', cls: 'w-plain', typed: 1, html: () => `<h2>The Thursday Group</h2><p>We meet Thursdays at 7 in the basement at Trinity, Tulsa. Use the side door. There is coffee.</p>
      <p>You don't have to have proof. Nobody here does. You don't have to be sure, either. Marlene has been coming for four years and she still says "if."</p>
      <p><b>What we do:</b> we go around. You say their name and one thing about them. Then the next person goes.</p>
      <p><b>What we don't do:</b> we don't check.</p><p>I put out one more chair than there are people. New folks always think it means something. It means I would rather have one over than one short.</p><p class="w-small">Deb. &nbsp; If you are in a bad way tonight, don't wait for Thursday. Call somebody. Call the hospital. We'll still be here.</p>` },
    cords: { title: "Vern's Cord Page", find: 'vern cord cords rubber band controller', url: 'http://www.starhaven.com/Workshop/Shelf/1912/', need: 1, html: () => `
      <h2>Vern's Cord Page</h2><p>Extension cords, lamp cords, telephone cords, game controller cords. How to put them away so they last.</p>
      <ol><li>Coil it loose, the way it wants to go.</li><li>Don't wind it around the thing it belongs to. That breaks it where it goes in.</li><li><b>Never use a rubber band.</b> In a warm room a rubber band goes hard in about two years and sticks to the cord.</li></ol>
      <h3>Letters</h3><p>People write to tell me theirs did it in one night. It didn't. What happens is that nobody had looked at it for a long time, and they remember it as yesterday.</p><p class="nb-small">You are visitor number 000213.</p>` },
    knots: { title: 'Friendship Bracelets for Beginners', find: 'friendship bracelet bracelets floss crafts friend', url: 'http://www.starhaven.com/Crafts/Table/77/', need: 3, html: () => `
      <h2>Friendship Bracelets for Beginners</h2><p>You need six strands of floss, about as long as your arm. It is easiest with two people: one makes the knots and one holds the end. If there is nobody to hold the end, tape it to a table.</p>
      <p>You don't make one for yourself. You make it for somebody, and they wear it until it falls off.</p>
      <h3>Questions</h3><p><b>Q.</b> I found one I finished when I was seven. I can't think who it was for. <b>A.</b> That happens to everybody. Put it in a drawer.</p><p><b>Q.</b> It's tied. It's the size of a wrist. <b>A.</b> Then they gave it back.</p>` },

    find: { title: 'Lodestar', url: 'http://www.lodestar-search/', cls: 'w-plain', html: (n, q, ctx) => {
      const ws = q.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2), hits = q ? Object.keys(PAGES).filter(k => PAGES[k].find && open(k, ctx) && ws.some(w => PAGES[k].find.split(' ').includes(w))) : [];
      return `<h2>LODESTAR</h2><p class="w-small">Search 41,000,000 pages of the World Wide Web</p><p><input class="w-q" maxlength="40" autocomplete="off" value="${esc(q)}"> <button class="w-qb">Search</button></p>${!q ? '<p class="w-small">Hint: you can also type words into the Location box.</p>'
        : hits.length ? `<p><b>${hits.length}</b> ${hits.length > 1 ? 'documents match' : 'document matches'} <b>${esc(q)}</b>.</p><ol>${hits.map(k => `<li><a data-go="${k}">${val(PAGES[k].title)}</a><br><small>${val(PAGES[k].url)}</small></li>`).join('')}</ol>`
        : `<p><b>0</b> documents match <b>${esc(q)}</b>.</p><p>This doesn't mean that there isn't one. Most things and most people are not on the World Wide Web.</p>`}`; } },
    kjv: { title: 'The Drawer - King James Bible On-Line', url: (n, q) => 'http://www.starhaven.com/Chapel/Drawer/?' + q.replace(/\s+/g, '+'), cls: 'w-grey', html: (n, q) => `<h2>The Drawer</h2><p class="w-small">The whole King James Version, for people who are not in a motel.</p><hr><div class="w-verse" data-ref="${esc(q)}">looking&hellip;</div><hr><p class="w-small">Type a verse in the Location box: <i>Book 1:2</i>, or <i>Book 1:2:3</i> to be shown the third word.</p>` },
    home: { title: 'Starhaven - Free Home Pages', url: 'http://www.starhaven.com/', cls: 'w-plain', find: 'starhaven free home pages', html: () => `<h2>STARHAVEN</h2><p><i>Free home pages for everybody. 2 megabytes!</i></p><p>Pick a neighborhood:</p><ul>
      <li>Area51 &mdash; <a data-go="shrine">Nebula/7734</a></li><li>SiliconValley &mdash; <a data-go="laddertop">Lab/1986</a></li><li>Workshop &mdash; <a data-go="cords">Shelf/1912</a></li><li>Crafts &mdash; <a data-go="knots">Table/77</a></li><li>Nursery &mdash; <a data-go="friends">Porch/12</a></li>
      <li>Registry &mdash; <small>not listed at the owner's request</small></li><li>Waiting &mdash; <small>full</small></li></ul><p class="w-small">3,112,406 residents. If your page is not visited for a year we will move somebody else in.</p>` },
    friends: { title: 'Imaginary Friends: Questions Parents Ask', url: 'http://www.starhaven.com/Nursery/Porch/12/', cls: 'w-plain', find: 'imaginary friend friends children parents', html: () => `<h2>Imaginary Friends: Questions Parents Ask</h2>
      <p><b>Is something wrong with him?</b><br>No. A great many children have one. Most of them know perfectly well what they are doing.</p>
      <p><b>Should we set a place at the table?</b><br>If you like. You will want to decide who clears it.</p>
      <p><b>When will she go away?</b><br>Nobody sees it happen. Ask him in ten years and he won't be able to give you a day.</p>
      <p><b>He can give us the day.</b><br>Then write to us. We would like to hear about that.</p>
      <p class="w-small">General information only. If you are worried, talk to your family doctor. They have heard it before, and they will be kind.</p>` },
    lost: { title: 'Rainbow Arcade - Lost and Found', url: 'http://www.starhaven.com/Boardwalk/Arcade/1987/', cls: 'w-plain', typed: 1, also: ['starhaven.com/boardwalk/arcade/1987/lost'], html: () => `<h2>LOST AND FOUND, SUMMER 1987</h2><p>From the book behind the change counter. If it is yours, it is long gone, sorry!</p><ul>
      <li>June 1 &mdash; umbrella, black. <i>Claimed.</i></li><li>June 2 &mdash; retainer in a napkin. <i>Claimed (!)</i></li><li>June 3 &mdash; rabbit, pink, one ear flat. <i>Claimed June 4 by a boy. He said it wasn't his.</i></li><li>June 3 &mdash; one quarter, on the glass of a machine, the way you do when you're next. <i>Not claimed.</i></li><li>June 5 &mdash; umbrella, black. <i>Same umbrella.</i></li></ul><p class="w-small">5 items. The book says 6.</p>` },
    names: { title: 'The Registry', url: 'http://www.starhaven.com/Registry/names/', cls: 'w-grey', typed: 1, html: () => `<h2>The Registry</h2><p>This page is for the people the 1990 census missed.</p>
      <p>The United States counted itself that April, and then it went back and checked. It had come up short by about <b>4,000,000</b> people, or 1.6 in every hundred. For children it was twice as bad: 3.2 in every hundred. A little over <b>2,100,000</b> of them were under eighteen.</p>
      <p>These are good numbers. You can look them up. We know how many children there were, and roughly where, and how old.</p><p>We were asked to put up a list of the names.</p><p><b>If anybody had the names, they would have been counted.</b></p><hr><p class="w-small">Names on this page: 0</p>` },
    danny: { title: 'Remembering Danny', url: 'http://members.seraphfire.net/~lost_boy/', cls: 'w-stars', typed: 1, html: () => `<h2>Remembering Danny</h2><p>This is a picture of my brother and me at the lake.</p><div class="w-uc" style="width:200px;padding:44px 6px">me_lake.gif</div><p class="w-small">(it says "me and danny" on the back. the scanner only got one of us. ill do it again)</p>
      <p>If you remember him write to me. Ive had 4 letters so far. They were nice letters. They were all about somebody elses brother.</p><p>I am going to keep this page up, because I made it, and I dont make things about nobody.</p><p class="w-small">Last updated: March 29, 1994. &nbsp; <a data-go="ring">Lost Siblings Ring</a></p>` },
    miss: { title: 'Not found', url: (n, q) => q, cls: 'w-grey', html: (n, q) => `<h3>NetVoyager is unable to locate the page</h3><p><tt>${esc(q)}</tt></p><p>${/\.$/.test(q) ? 'The address ends with a period. An address does not end with a period; a sentence does.' : /_{2,}|\d+:\d+/.test(q) ? 'Part of this address has not been filled in.' : /\s/.test(q) ? 'The address has a space in it. An address can\'t have a space. People who want one type _ instead.' : 'It may have moved, or the address may have been copied down wrong.'}</p><p>Check the address in the Location box and try again.</p>` },
  };

  /* ---------- addresses ---------- */
  const night = () => Math.max(1, ...((TW.save.d && TW.save.d.read) || [])), n_ = ctx => (ctx && ctx.n) || night();
  const open = (k, ctx) => !PAGES[k].need || (ctx && ctx.laptop ? n_(ctx) >= PAGES[k].need : TW.save.d.read.includes(PAGES[k].need));
  const found = () => (TW.save.get('webfound') || []).filter(k => PAGES[k]);
  const bare = s => String(s).trim().toLowerCase().replace(/^[a-z]+:\/+/, '').replace(/^www\./, '').replace(/\/(index|default)\.html?$/, '').replace(/\/+$/, '').replace(/^starhaven(\/|$)/, 'starhaven.com$1');
  const VERSE = /^(?:[1-3]\s*)?[a-z][a-z ]*\.?\s*\d+:\d+(?::\d+)?$/i;
  function resolve(s, ctx) { // what was typed -> [page, q]
    const t = String(s).trim().slice(0, 120), a = bare(t); if (!a) return ['find', ''];
    if (VERSE.test(t)) return ['kjv', t];
    if (a.startsWith('starhaven.com/chapel/drawer')) { const q = a.split('?')[1]; return ['kjv', q ? q.replace(/\+/g, ' ') : '']; }
    if (a === 'lodestar-search') return ['find', ''];
    if (a.startsWith('rr-truthers')) return ['board', ''];
    for (const k in PAGES) { if (k === 'miss' || k === 'kjv' || k === 'draft' || k === 'bookmarks' || !open(k, ctx)) continue; const p = PAGES[k]; if (bare(val(p.url, 1, '')) === a || (p.also || []).includes(a)) return [k, '']; }
    return /[./~\\]/.test(a) ? ['miss', t] : ['find', t];
  }
  function page(k, q = '', ctx) {
    if (!PAGES[k] || !open(k, ctx)) { q = q || k; k = 'miss'; } if (k === 'kjv' && !q) q = 'John 11:35'; const p = PAGES[k], n = n_(ctx);
    if (p.typed && !found().includes(k)) TW.save.set('webfound', [...found(), k]);
    return { k, title: val(p.title), url: esc(val(p.url, n, q)), addr: val(p.url, n, q), cls: p.cls || '', html: p.html(n, q, ctx) };
  }
  // links, the search box, and the verse, once a page is on the screen. go(page, q)
  function wire(root, pg, go, ctx) {
    root.querySelectorAll('[data-go]').forEach(a => { a.onclick = () => go(a.dataset.go, ''); });
    root.querySelectorAll('[data-url]').forEach(a => { a.onclick = () => go(...resolve(a.dataset.url, ctx)); });
    const pl = root.querySelector('[data-play]'); if (pl) pl.onclick = () => { const from = document.querySelector('.screen.active').id, up = [...document.querySelectorAll('.ovl')]; up.forEach(o => { o.style.display = 'none'; o.classList.replace('ovl', 'ovl-off'); }); TW.Heaven.title({ quit: 'Back' }).then(() => { up.forEach(o => { o.style.display = ''; o.classList.replace('ovl-off', 'ovl'); }); TW.VN.show(from); }); };
    const q = root.querySelector('.w-q'), v = root.querySelector('.w-verse');
    if (q) { const f = () => go('find', q.value.trim()); root.querySelector('.w-qb').onclick = f; q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') f(); }; }
    if (v) TW.Motel.loadKJV().then(() => {
      const r = TW.Motel.lookup(v.dataset.ref.replace(/^([1-3])\s*(?=[a-z])/i, '$1 ').replace(/([a-z.])(\d+:)/i, '$1 $2')); if (!r) { v.innerHTML = '<p>There is no such verse.</p>'; return; }
      let i = 0; const h = r.text.split(/(\s+)/).map(w => /\S/.test(w) && ++i === r.wi ? `<mark>${esc(w)}</mark>` : esc(w)).join('');
      v.innerHTML = `<h3>${esc(r.book)} ${r.c}:${r.v}</h3><p>${h}</p>${r.wi && !r.word ? '<p class="w-small">There is no such word. The verse ends.</p>' : ''}`;
    }, () => { v.textContent = 'The pages are stuck together.'; });
  }
  function typing(inp, go, ctx) { // the Location box
    inp.onfocus = () => inp.select();
    inp.onkeydown = e => { e.stopPropagation(); if (e.key !== 'Enter') return; if (e.isTrusted) e.preventDefault(); go(...resolve(inp.value, ctx)); };
  }
  return { PAGES, page, resolve, wire, typing, found, open };
})();
