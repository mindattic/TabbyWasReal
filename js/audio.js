/* audio.js — everything is synthesized; nothing here was recorded. probably. */
'use strict';
TW.AU = (() => {
  let ctx, master, musicBus, sfxBus, noiseBuf, delay;
  let drone = null, seq = null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain(); master.gain.value = .8;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = .32; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .5; sfxBus.connect(master);
    // delay for arcade / dream
    delay = ctx.createDelay(1); delay.delayTime.value = .27;
    const fb = ctx.createGain(); fb.gain.value = .38;
    const dl = ctx.createGain(); dl.gain.value = .3;
    delay.connect(fb); fb.connect(delay); delay.connect(dl); dl.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function env(g, t, a, peak, dcy, sus = 0) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0001), t + a + dcy);
  }
  function tone(type, freq, t, dur, vol, bus, opts = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slide), t + dur);
    if (opts.detune) o.detune.value = opts.detune;
    env(g, t, opts.a || .004, vol, dur);
    o.connect(g); g.connect(bus || sfxBus);
    if (opts.send) g.connect(delay);
    o.start(t); o.stop(t + dur + .05);
    return o;
  }
  function noise(t, dur, vol, ftype = 'highpass', freq = 1000, bus, q = 1) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); env(g, t, .002, vol, dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    s.start(t, Math.random()); s.stop(t + dur + .05);
    return { s, f, g };
  }

  /* ---------- drone: the hum of the TV in the next room ---------- */
  function setDrone(level = .5, ms = 2000) {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (!drone) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 6; lp.connect(g);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .07; lg.gain.value = 160;
      lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      [43.65, 44.1, 65.4, 87.3, 92.5].forEach((f, i) => {
        const o = ctx.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.value = f; o.detune.value = (i - 2) * 7;
        const og = ctx.createGain(); og.gain.value = .16; o.connect(og); og.connect(lp); o.start();
      });
      // tape hiss + 60hz mains hum
      const hs = ctx.createBufferSource(); hs.buffer = noiseBuf; hs.loop = true;
      const hf = ctx.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 5000; hf.Q.value = .5;
      const hg = ctx.createGain(); hg.gain.value = .025; hs.connect(hf); hf.connect(hg); hg.connect(g); hs.start();
      const hum = ctx.createOscillator(); hum.frequency.value = 60; const hug = ctx.createGain(); hug.gain.value = .05; hum.connect(hug); hug.connect(g); hum.start();
      drone = { g };
    }
    drone.g.gain.cancelScheduledValues(t);
    drone.g.gain.setValueAtTime(drone.g.gain.value, t);
    drone.g.gain.linearRampToValueAtTime(level * .5, t + ms / 1000);
  }

  /* ---------- songs ---------- */
  const SONGS = {
    nes: { bpm: 150, steps: 64, lead: 'square', send: false,
      lead1: [69,0,72,0,76,0,74,72, 71,0,67,0,69,0,0,0, 69,0,72,0,77,0,76,74, 72,0,71,0,70,0,69,0,
              76,0,76,77,76,0,74,0, 72,0,74,0,71,0,67,0, 69,0,72,76,81,0,80,0, 77,0,76,0,70,0,69,0],
      bass: [45,0,45,0,57,0,45,0, 43,0,43,0,55,0,43,0, 41,0,41,0,53,0,41,0, 46,0,46,0,40,0,45,0],
      drums: 'k.h.s.h.k.h.s.hh' },
    arcade: { bpm: 168, steps: 64, lead: 'sawtooth', send: true,
      lead1: [69,0,72,0,76,0,74,72, 71,0,67,0,69,0,0,0, 69,0,72,0,77,0,76,74, 72,0,71,0,70,0,69,0,
              81,0,81,82,81,0,79,0, 77,0,79,0,76,0,72,0, 74,0,77,81,86,0,85,0, 82,0,81,0,75,0,74,0],
      bass: [33,45,33,45,33,45,33,45, 31,43,31,43,31,43,31,43, 29,41,29,41,29,41,29,41, 34,46,34,46,28,40,33,45],
      drums: 'k.hsk.hsk.hsk.ss' },
    lullaby: { bpm: 66, steps: 48, lead: 'sine', box: true, send: true,
      lead1: [76,0,0,72,0,0,69,0,0,72,0,0, 74,0,0,71,0,0,67,0,0,71,0,0, 72,0,0,69,0,0,64,0,0,65,0,0, 64,0,0,0,0,0,63,0,0,0,0,0],
      bass: [45,0,0,0,0,0,0,0,0,0,0,0, 43,0,0,0,0,0,0,0,0,0,0,0, 41,0,0,0,0,0,0,0,0,0,0,0, 40,0,0,0,0,0,39,0,0,0,0,0],
      drums: '' },
    dream: { bpm: 40, steps: 48, lead: 'triangle', box: true, send: true, wow: 40,
      lead1: [64,0,0,0,0,0,65,0,0,0,0,0, 69,0,0,0,0,0,71,0,0,0,0,0, 72,0,0,0,0,0,71,0,0,0,0,0, 69,0,0,0,0,0,0,0,0,0,0,0],
      bass: [33,0,0,0,0,0,0,0,0,0,0,0, 34,0,0,0,0,0,0,0,0,0,0,0, 33,0,0,0,0,0,0,0,0,0,0,0, 32,0,0,0,0,0,0,0,0,0,0,0],
      drums: '' },
  };

  function music(name, opts = {}) {
    if (!ctx) return;
    stopMusic();
    const S = SONGS[name]; if (!S) return;
    const stepDur = 60 / S.bpm / 4 * (opts.slow || 1);
    let step = 0, next = ctx.currentTime + .05;
    const g = ctx.createGain(); g.gain.value = opts.vol == null ? 1 : opts.vol; g.connect(musicBus);
    const timer = setInterval(() => {
      if (next < ctx.currentTime) { const skip = Math.ceil((ctx.currentTime - next) / stepDur); step += skip; next += skip * stepDur; } // tab was hidden: skip, don't burst
      while (next < ctx.currentTime + .12) {
        const i = step % S.steps;
        const n = S.lead1[i % S.lead1.length];
        const detune = S.wow ? Math.sin(next * .7) * S.wow : (seq && seq.sour ? (Math.random() - .5) * seq.sour : 0);
        if (n) {
          if (S.box) {
            tone('sine', mtof(n + 12), next, 1.4, .22, g, { detune, send: S.send });
            tone('triangle', mtof(n), next, 1.0, .12, g, { detune: detune + 6, send: S.send });
          } else {
            tone(S.lead, mtof(n), next, stepDur * 1.7, S.lead === 'sawtooth' ? .09 : .1, g, { detune, send: S.send });
            if (S.lead === 'sawtooth') tone('square', mtof(n - 12), next, stepDur * 1.5, .05, g, { detune: 9 });
          }
        }
        const b = S.bass[i % S.bass.length];
        if (b) tone('triangle', mtof(b), next, S.box ? 3 : stepDur * 1.8, S.box ? .18 : .22, g, { detune });
        const dch = S.drums ? S.drums[i % S.drums.length] : '.';
        if (dch === 'k') tone('sine', 120, next, .12, .5, g, { slide: 40 });
        if (dch === 'h') noise(next, .03, .08, 'highpass', 7000, g);
        if (dch === 's') noise(next, .1, .16, 'bandpass', 1800, g);
        step++; next += stepDur;
      }
    }, 25);
    seq = { timer, g, sour: 0, name };
  }
  function stopMusic(fade = 0) {
    if (!seq) return;
    const s = seq; seq = null; clearInterval(s.timer);
    if (fade && ctx) { s.g.gain.setValueAtTime(s.g.gain.value, ctx.currentTime); s.g.gain.linearRampToValueAtTime(0, ctx.currentTime + fade); }
    else s.g.disconnect();
  }
  // make the music go wrong
  function sour(amount) { if (seq) seq.sour = amount; }
  function musicVol(v, ms = 500) { if (seq && ctx) { seq.g.gain.setValueAtTime(seq.g.gain.value, ctx.currentTime); seq.g.gain.linearRampToValueAtTime(v, ctx.currentTime + ms / 1000); } }

  /* ---------- sfx ---------- */
  function sfx(name, v = 1) {
    if (!ctx) return;
    const t = ctx.currentTime;
    switch (name) {
      case 'shot': tone('square', 1400, t, .05, .05 * v, null, { slide: 600 }); break;
      case 'cannon': tone('square', 880, t, .035, .04 * v, null, { slide: 300 }); noise(t, .03, .03 * v, 'highpass', 4000); break;
      case 'feather': tone('triangle', 900, t, .08, .06 * v, null, { slide: 1800 }); break;
      case 'cling': tone('square', 220, t, .06, .12, null, { slide: 110 }); noise(t, .05, .1, 'lowpass', 900); break;
      case 'jump': tone('square', 300, t, .12, .1, null, { slide: 900 }); break;
      case 'hit': noise(t, .08, .14, 'bandpass', 2400, null, 3); break;
      case 'pop': noise(t, .22, .25, 'lowpass', 1600); tone('square', 200, t, .2, .1, null, { slide: 50 }); break;
      case 'boom': noise(t, 1.1, .6, 'lowpass', 700); tone('sine', 90, t, .9, .5, null, { slide: 25 }); break;
      case 'die': for (let i = 0; i < 6; i++) tone('square', 600 - i * 80, t + i * .07, .1, .12); noise(t, .8, .3, 'lowpass', 1200); break;
      case 'alarm': tone('square', 1760, t, .045, .07); break;
      case 'shield': tone('sine', 520, t, .25, .12, null, { slide: 1040 }); break;
      case 'pickup': [0, 4, 7, 12].forEach((s, i) => tone('square', mtof(76 + s), t + i * .05, .08, .08)); break;
      case 'start': [0, 7, 12, 19, 24].forEach((s, i) => tone('square', mtof(64 + s), t + i * .07, .12, .1)); break;
      case 'type': noise(t, .02, .05 * v, 'highpass', 3000 + Math.random() * 2000); break;
      case 'key': tone('square', 2200 + Math.random() * 400, t, .015, .02 * v); break;
      case 'static': noise(t, .6 * v, .35, 'highpass', 400); break;
      case 'staticlong': noise(t, 3, .3, 'highpass', 300); break;
      case 'step': noise(t, .07, .22 * v, 'lowpass', 320); break;
      case 'thump': tone('sine', 60, t, .25, .7, null, { slide: 35 }); break;
      case 'heart': tone('sine', 55, t, .18, .7, null, { slide: 30 }); tone('sine', 50, t + .22, .2, .5, null, { slide: 28 }); break;
      case 'knock': [0, .18, .36].forEach(d => { tone('sine', 140, t + d, .08, .5, null, { slide: 70 }); noise(t + d, .04, .2, 'lowpass', 800); }); break;
      case 'click': noise(t, .015, .2, 'highpass', 1500); break;
      case 'coin': tone('square', 988, t, .08, .1); tone('square', 1319, t + .08, .3, .1); break;
      case 'bell': [1, 2.76, 5.4].forEach((m, i) => tone('sine', 220 * m, t, 4 - i, .15 / (i + 1), null, { send: true })); break;
      case 'choir': choir(t, v); break;
      case 'tvoff': tone('sine', 15000, t, .3, .05); noise(t, .2, .2, 'bandpass', 3000); tone('sine', 100, t, .15, .4, null, { slide: 30 }); break;
      case 'whine': tone('sine', 15600, t, 4, .03); break;
      case 'reverse': { const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(6000, t + 1.4); const g = ctx.createGain(); g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(.5, t + 1.4); g.gain.setValueAtTime(0, t + 1.41); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + 1.5); break; }
    }
  }
  function choir(t, v = 1) {
    const chord = [57, 60, 64, 69, 72, 76];
    chord.forEach((m, i) => {
      [-8, 0, 8].forEach(dt => {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt + (Math.random() - .5) * 10;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 + i * 120; f.Q.value = 4;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.025 * v, t + 1.5); g.gain.linearRampToValueAtTime(0.0001, t + 5);
        o.connect(f); f.connect(g); g.connect(sfxBus); g.connect(delay); o.start(t); o.stop(t + 5.1);
      });
    });
  }

  function whisper(text, pitch = .1, rate = .7, vol = .6) {
    try {
      if (!('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      u.pitch = pitch; u.rate = rate; u.volume = vol;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  return { init, setDrone, music, stopMusic, sour, musicVol, sfx, whisper, get ctx() { return ctx; } };
})();
