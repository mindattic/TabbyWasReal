/* util.js — shared helpers, save state, input */
'use strict';
const TW = window.TW = {};

TW.$ = (s, r = document) => r.querySelector(s);
TW.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
TW.sleep = ms => new Promise(r => setTimeout(r, ms));
TW.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
TW.lerp = (a, b, t) => a + (b - a) * t;
TW.rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
TW.pick = a => a[(Math.random() * a.length) | 0];

// seeded rng so collage pieces look the same each visit
TW.seeded = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

// zalgo
const ZUP = '\u030d\u030e\u0304\u0305\u033f\u0311\u0306\u0310\u0352\u0357\u0351\u0307\u0308\u030a\u0342\u0343\u0344\u034a\u034b\u034c\u0303\u0302\u030c\u0350\u0300\u0301\u030b\u030f\u0312\u0313\u0314\u033d\u0309\u0363\u0364\u0365\u0366\u0367\u0368\u0369\u036a\u036b\u036c\u036d\u036e\u036f\u033e\u035b';
const ZDN = '\u0316\u0317\u0318\u0319\u031c\u031d\u031e\u031f\u0320\u0324\u0325\u0326\u0329\u032a\u032b\u032c\u032d\u032e\u032f\u0330\u0331\u0332\u0333\u0339\u033a\u033b\u033c\u0345\u0347\u0348\u0349\u034d\u034e\u0353\u0354\u0355\u0356\u0359\u035a\u0323';
TW.zalgo = (str, n = 4) => [...str].map(c => {
  if (c === ' ') return c;
  let o = c; const k = 1 + ((Math.random() * n) | 0);
  for (let i = 0; i < k; i++) o += ZUP[(Math.random() * ZUP.length) | 0] + ZDN[(Math.random() * ZDN.length) | 0];
  return o;
}).join('');

// slowly "eat" a string: replace letters with blanks
TW.eat = (str, amt) => [...str].map(c => (c !== ' ' && Math.random() < amt) ? (Math.random() < .5 ? '\u2588' : ' ') : c).join('');

/* ---------- save state: the game remembers what the world forgets ---------- */
TW.save = {
  key: 'tabby-was-real',
  d: null,
  load() {
    try { this.d = JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { this.d = {}; }
    this.d.read = this.d.read || [];
    this.d.visits = (this.d.visits || 0) + 1;
    this.d.eaten = this.d.eaten || 0;
    this.write();
    return this.d;
  },
  write() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) {} },
  get(k) { return this.d[k]; },
  set(k, v) { this.d[k] = v; this.write(); },
  markRead(n) { if (!this.d.read.includes(n)) this.d.read.push(n); this.write(); },
  wipe() { try { localStorage.removeItem(this.key); } catch (e) {} },
};

/* ---------- input ---------- */
TW.keys = {};
TW.pressed = {};
addEventListener('keydown', e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (!TW.keys[k]) TW.pressed[k] = true;
  TW.keys[k] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && document.activeElement.tagName !== 'INPUT') e.preventDefault();
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; TW.keys[k] = false; });
addEventListener('blur', () => { TW.keys = {}; });
TW.consume = k => { const p = TW.pressed[k]; TW.pressed[k] = false; return p; };

// gamepad as keys
TW.pollPad = () => {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && [...pads].find(Boolean);
  if (!p) return null; // the first one plugged in
  const b = i => p.buttons[i] && p.buttons[i].pressed;
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
  return { l: ax < -.4 || b(14), r: ax > .4 || b(15), u: ay < -.4 || b(12), d: ay > .4 || b(13), fire: b(0) || b(7), shield: b(1) || b(6), jump: b(2) || b(3) || b(4) || b(5), start: b(9) };
};

/* ---------- the tab misses you ---------- */
(() => {
  let base = document.title, t;
  const lines = ['andy?', 'come back', "don't leave me behind", 'it is your turn', '2P PRESS START', 'you said right back', 'i saved your place'];
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { base = document.title; let i = 0; t = setInterval(() => { document.title = lines[i++ % lines.length]; }, 1800); }
    else { clearInterval(t); document.title = base; }
  });
  console.log('%c she saved your place ', 'background:#000;color:#f2d77a;font:20px Georgia');
  console.log('%cdo not look for the cartridge. it is looking for you.', 'color:#a00');
})();
