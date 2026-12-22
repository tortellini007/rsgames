/* Geräusche und Lautenmusik, komplett per WebAudio erzeugt. */
const Sound = (() => {
  let ac, sfx, mus, noise, timer, step = 0, next = 0, last = {};
  const on = { sfx: true, music: true };
  function start() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      ac = new A(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
      sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(comp); mus.connect(comp); apply();
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      next = ac.currentTime + .1; timer = setInterval(tick, 80);
    } catch (e) { ac = null; }
  }
  let boss = false;
  const mood = b => { boss = b; };
  const apply = () => { if (!ac) return; sfx.gain.value = on.sfx ? .8 : 0; mus.gain.value = on.music ? .2 : 0; };
  const set = (k, v) => { on[k] = v; apply(); };
  function tone(f, f2, d, type = 'sine', v = .3, at = 0, out = sfx) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); }
  function hiss(f, f2, d, v = .4, q = .8, type = 'lowpass', at = 0, out = sfx) { const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .02); }
  const S = {
    click: () => tone(520, 780, .07, 'triangle', .2),
    load: () => { tone(170, 90, .14, 'triangle', .4); hiss(700, 200, .1, .25); },
    creak: p => tone(110 + p * 90, 95 + p * 110, .06, 'sawtooth', .045),
    fire: () => { tone(150, 45, .22, 'triangle', .6); hiss(500, 2400, .32, .28, 1.2, 'bandpass'); },
    wood: v => { tone(210 + Math.random() * 90, 90, .09, 'triangle', .35 * v); hiss(1500, 400, .08, .3 * v); },
    stone: v => { tone(110 + Math.random() * 30, 50, .12, 'sine', .5 * v); hiss(700, 160, .14, .45 * v); },
    iron: v => { tone(620 + Math.random() * 240, 540, .32, 'square', .06 * v); tone(1530, 1400, .24, 'sine', .1 * v); },
    crash: () => { hiss(2600, 220, .28, .4); tone(130, 48, .18, 'triangle', .35); },
    boom: () => { tone(120, 26, .7, 'sine', .9); hiss(1900, 60, .8, .85); },
    ice: () => { for (let i = 0; i < 6; i++) tone(1500 + Math.random() * 2300, 900, .24, 'sine', .11, i * .035); hiss(6000, 2500, .3, .15, 1, 'highpass'); },
    shatter: () => { for (let i = 0; i < 9; i++) tone(2200 + Math.random() * 2800, 1500, .14, 'triangle', .09, Math.random() * .16); hiss(7000, 1800, .28, .3, 1, 'highpass'); },
    zap: () => { for (let i = 0; i < 4; i++) tone(1900 - i * 250, 110, .11, 'sawtooth', .16, i * .055); hiss(5000, 700, .35, .4, 1, 'bandpass'); },
    void: () => { tone(58, 240, 1.1, 'sawtooth', .13); tone(62, 250, 1.1, 'sine', .4); hiss(200, 1700, 1.1, .25, 3, 'bandpass'); },
    acid: () => { hiss(5000, 900, .9, .3, 1, 'highpass'); for (let i = 0; i < 7; i++) tone(240 + Math.random() * 300, 620, .09, 'sine', .14, i * .1); },
    drill: () => { tone(95, 150, 1, 'sawtooth', .2); tone(190, 310, 1, 'square', .05); hiss(1800, 2600, 1, .25, 2, 'bandpass'); },
    storm: () => { hiss(300, 1300, 1.2, .5, 1.5, 'bandpass'); hiss(1300, 250, 1.2, .5, 1.5, 'bandpass', 1.1); },
    roar: () => { tone(150, 48, 1.3, 'sawtooth', .4); tone(97, 38, 1.4, 'square', .16); hiss(900, 160, 1.3, .7, 1.6, 'bandpass'); },
    burn: () => hiss(700, 1900, .3, .3, .8, 'bandpass'),
    arrow: () => { tone(900, 320, .1, 'triangle', .2); hiss(3500, 1200, .12, .22, 1, 'bandpass'); },
    heal: () => [523, 659, 784].forEach((f, i) => tone(f, f, .22, 'sine', .1, i * .07)),
    mega: () => [196, 262, 330, 392, 523].forEach((f, i) => tone(f, f * 1.02, .3, 'sawtooth', .12, i * .06)),
    split: () => [520, 660, 830].forEach((f, i) => tone(f, f * 1.4, .1, 'triangle', .25, i * .04)),
    foe: () => { tone(430, 120, .24, 'square', .12); tone(1200, 800, .2, 'triangle', .16); hiss(2600, 500, .14, .3); },
    combo: n => [0, 4, 7, 12].forEach((s, i) => tone(392 * 2 ** ((s + n * 2) / 12), 392 * 2 ** ((s + n * 2) / 12), .28, 'sawtooth', .09, i * .055)),
    star: i => tone([660, 830, 990][i], [660, 830, 990][i], .5, 'triangle', .35),
    win: () => [[392, 0], [392, .14], [392, .28], [523, .42], [466, .72], [523, .9], [659, 1.08]].forEach(([f, a]) => { tone(f, f, .32, 'sawtooth', .11, a); tone(f * 1.5, f * 1.5, .32, 'triangle', .1, a); }),
    lose: () => [[330, 0], [294, .25], [262, .5], [196, .8]].forEach(([f, a]) => tone(f, f * .98, .42, 'triangle', .28, a))
  };
  function play(k, v = 1) { if (!ac || !on.sfx) return; const n = ac.currentTime; if (n - (last[k] || -1) < .045) return; last[k] = n; S[k](v); }
  // Laute in d-dorisch, 6/8
  const M = [62, 0, 65, 67, 0, 69, 72, 0, 71, 69, 0, 67, 69, 0, 65, 67, 0, 64, 62, 0, 0, 57, 0, 60, 62, 0, 65, 67, 0, 69, 74, 0, 72, 71, 0, 69, 67, 69, 67, 65, 0, 64, 62, 0, 0, 0, 0, 0];
  const B = [38, 38, 43, 45, 38, 43, 45, 38], hz = m => 440 * 2 ** ((m - 69) / 12);
  function tick() {
    if (!ac || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .3) {
      if (on.music) { const at = next - ac.currentTime, i = step % 48, n = M[i], b = B[i / 6 | 0];
        if (boss && i % 3 === 0) { tone(70, 38, .2, 'sine', .9, at, mus); tone(hz(b - (i % 12 === 9 ? 1 : 0)), hz(b), .3, 'sawtooth', .16, at, mus); }
        if (n) { tone(hz(n), hz(n), .55, 'triangle', .5, at, mus); tone(hz(n) * 2, hz(n) * 2, .22, 'sawtooth', .06, at, mus); }
        if (i % 6 === 0) { tone(hz(b + 12), hz(b + 12), 1.1, 'triangle', .5, at, mus); tone(95, 45, .16, 'sine', .8, at, mus); }
        if (i % 6 === 3) { tone(hz(b + 19), hz(b + 19), .7, 'triangle', .26, at, mus); hiss(2500, 900, .06, .2, 1, 'bandpass', at, mus); } }
      step++; next += boss ? .15 : .19;
    }
  }
  return { mood, start, play, set, on, suspend: () => ac && ac.suspend().catch(() => {}), resume: () => ac && ac.resume().catch(() => {}) };
})();
