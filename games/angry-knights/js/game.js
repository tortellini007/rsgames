/* Angry Knights – Spielablauf, Physik (Planck/Box2D), Kamera und Oberfläche. */
{
  const { TAU, rng, mix, lite, dark, alpha } = Art, U = 40, H0 = 1 / 60, $ = id => document.getElementById(id);
  const cv = $('c'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const V = (x, y) => new planck.Vec2(x, y), rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const TYPES = Object.keys(KNIGHTS), REST = 2.86, UP = -1.72, P0 = Art.cup(UP), VMAX = 27, GRAV = 14, LOADX = -142, GAP = 50;
  const MAT = { wood: { hp: 9, den: .55, fr: .6, thr: 3.2, pts: 50 }, stone: { hp: 24, den: 1.05, fr: .75, thr: 7, pts: 80 }, iron: { hp: 60, den: 1.5, fr: .6, thr: 11, pts: 150 } };
  const FOE = { 1: { s: .78, hp: 5, pts: 500 }, 2: { s: .92, hp: 16, pts: 800 }, 3: { s: 1.06, hp: 30, pts: 2500 } };

  // Schwierigkeit: steigt von Burg zu Burg. Höher = zähere Feinde und Mauern, kürzere Ziellinie
  const HARD = i => i > 23 ? { foe: 1.6 + (i - 24) / 976 * .9, wall: 1.35 + (i - 24) / 976 * .45, aim: 34 - (i - 24) / 976 * 12 } : ({ foe: 1.25 + Math.min(i, 7) * .07 + Math.max(0, i - 7) * .015, wall: 1.1 + Math.min(i, 7) * .04 + Math.max(0, i - 7) * .01, aim: Math.max(22, 44 - i * 2) });

  // Wirbelkugel: Reichweite, Dauer und Kraft an einer Stelle
  const VOID = { R: 165, time: 1.1, pull: 15, core: 24, foe: 4, wall: 7, endR: 130, endV: 6, endD: 8 };
  const NEWS = { shield: 'Neuer Feind: Schildträger. Triff sie von oben!', bow: 'Neuer Feind: Bogenschützen. Sie schießen auf deine Kugel!', heal: 'Neuer Feind: Heiler. Besiege sie zuerst!' };
  const COMBO = ['', '', 'Doppelschlag!', 'Dreifachschlag!', 'Ritterschreck!', 'Burgbrecher!'];

  /* ---------- Speicher ---------- */
  let save = { stars: [], best: [], sfx: true, music: true };
  try { save = { ...save, ...JSON.parse(localStorage.getItem('angry-knights') || '{}') }; } catch (e) { }
  // Neuere Felder ergänzen; wer schon Sterne hat, bekommt rückwirkend Gold
  if (!Array.isArray(save.stars)) save.stars = []; if (!Array.isArray(save.best)) save.best = [];
  if (!(save.gold >= 0)) save.gold = save.stars.reduce((a, b) => a + (b || 0), 0) * 25;
  if (!(save.rage >= 0)) save.rage = 40;
  save.up = save.up || {}; save.ach = save.ach || []; save.daily = save.daily || { day: 0, streak: 0 }; save.st = { shots: 0, foes: 0, combo: 0, last: 0, one: 0, duels: 0, extra: 0, dragon: 0, ...save.st };
  const store = () => { try { localStorage.setItem('angry-knights', JSON.stringify(save)); } catch (e) { } };
  Sound.set('sfx', save.sfx); Sound.set('music', save.music);

  /* ---------- Zustand ---------- */
  let W = 800, H = 500, DPR = 1, world, L, li = 0, sc, scKey = -1, ents = [], parts = [], later = [], kills = [], queue = [], spent = [], trail = [], oldTrail = [], wells = [], rooms = [], twisters = [];
  let mode = 'title', phase = 'loading', paused = false, T = 0, phaseT = 0, armA = REST, loaded = null, toss = null, aim = null, shot = null, impactT = 0, usedAbility = false, score = 0, settling = true, endT = 0, shake = 0, slow = 1, slowT = 0, flash = 0, hint = true, introT = 0, freeCam = null, dim = 0, punch = 0, punchX = 0, combo = 0, comboT = 0;
  const cam = { x: 380, z: .5, gy: 400, lift: 0 };
  const key = { a: .75, p: .62, on: false };

  // Sondermodi: Tagesburg und Duell. extraN = gekaufte Kugeln in dieser Runde
  let daily = null, duel = null, extraN = 0;
  // Drache, Pfeile, Riesenkugel, Königsleben
  let dragon = null, arrows = [], megaOn = false, kingMax = 0; const RAGE = 100, MEGA = .07;
  const UPMAX = 5, UPCOST = [100, 200, 350, 550, 800], EXTRA = 60, pw = t => (megaOn ? 1.7 : 1) * (duel || window.AK_FAST ? 1 : 1 + .07 * (save.up[t] || 0));

  /* ---------- Welt aufbauen ---------- */
  function load(i, m = 'play', alt = null) {
    li = i; L = alt || World.level(i); extraN = 0; dragon = null; arrows = []; megaOn = false; Art.trim(500); twisters = []; mode = m; phase = 'loading'; phaseT = 0; T = 0; score = 0; ents = []; parts = []; later = []; kills = []; spent = []; trail = []; oldTrail = []; wells = []; aim = shot = toss = loaded = null; armA = REST; endT = 0; slow = 1; slowT = 0; shake = 0; flash = 0; key.on = false; freeCam = null; introT = m === 'play' ? 2 : 0; dim = punch = combo = comboT = 0;
    world = new planck.World({ gravity: V(0, GRAV), allowSleep: true });
    const gr = world.createBody(); gr.createFixture({ shape: planck.Box(120, 5, V(0, 5)), friction: .9 }); gr.setUserData({ kind: 'ground' });
    for (const b of L.blocks) {
      const roof = b.shape === 'roof', M = MAT[b.mat], e = { ...b, kind: 'block', M, hp: M.hp * clamp(Math.sqrt(b.w * b.h / 1800), .6, 1.5) * HARD(i).wall }; e.max = e.hp;
      body(e, b.x, roof ? -(b.y + b.h / 3) : -(b.y + b.h / 2), roof ? planck.Polygon([V(-b.w / 2 / U, b.h / 3 / U), V(0, -b.h * 2 / 3 / U), V(b.w / 2 / U, b.h / 3 / U)]) : planck.Box(b.w / 2 / U, b.h / 2 / U), M.den, M.fr);
    }
    rooms = L.rooms.map(r => ({ ...r, need: ents.slice(r.at, r.at + 3), a: 1 }));
    for (const f of L.foes) { const F = FOE[f.k], w = 32 * F.s, h = 70 * F.s, e = { kind: 'foe', k: f.k, role: f.role, cd: 0, F, w, h, hp: F.hp * HARD(i).foe, max: F.hp * HARD(i).foe, seed: Math.random(), hurtT: 0 }; body(e, f.x, -(f.y + h / 2), planck.Box(w / 2 / U, h / 2 / U), .9, .8); e.body.setAngularDamping(1.5); }
    for (const b of L.barrels) { const e = { kind: 'keg', w: 34, h: 42, hp: 5, max: 5 }; body(e, b.x, -(b.y + 21), planck.Box(17 / U, 21 / U), .7, .7); }
    world.on('post-solve', (c, im) => {
      if (settling) return; const n = Math.max(...im.normalImpulses.slice(0, c.getManifold().pointCount));
      const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData();
      if (n > .02 && (a.kind === 'foe' || b.kind === 'foe')) { const q = c.getWorldManifold(null).normal; press(a, b, -q.x * n, -q.y * n); press(b, a, q.x * n, q.y * n); }
      if (!(n > 1.6)) return; hit(a, b, n); hit(b, a, n);
    });
    world.on('begin-contact', c => { const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData(); for (const [p, o] of [[a, b], [b, a]]) if (p.kind === 'ball' && o.kind !== 'ball' && !p.touched) { p.touched = true; kills.push(() => land(p)); } });
    settling = true; for (let k = 0; k < 50; k++) world.step(H0, 8, 4); settling = false; for (const r of rooms) r.p = r.need.map(pos);
    queue = L.team.map((type, i) => ({ type, x: LOADX - 60 - i * GAP - (m === 'play' ? 200 : 0), ball: true, arms: 1, seed: i * .13 }));
    kingMax = foes().filter(e => e.k === 3).reduce((a, e) => a + e.max, 0); Sound.mood(kingMax > 0 && m === 'play');
    if (scKey !== i && !window.AK_FAST) { sc = Art.scenery(L.theme, i + 1); scKey = i; }
    hud(); 
    if (m === 'play') { $('lvname').textContent = L.name; $('lvlord').textContent = duel ? `Spieler ${duel.p} ist dran` : daily ? 'Die Burg des Tages' : L.news ? NEWS[L.news] : `${World.realm(i / PER | 0).name}, Burg ${i % PER + 1} von ${PER}`; const b = $('banner'); b.hidden = false; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); const v = view(); cam.x = 820; cam.z = Math.max(v.z * 1.5, .5); cam.lift = 0; }
  }
  function body(e, x, y, shape, density, friction, o = {}) { e.body = world.createBody({ type: 'dynamic', position: V(x / U, y / U), ...o }); e.body.createFixture({ shape, density, friction, restitution: o.rest || .05 }); e.body.setUserData(e); ents.push(e); return e; }
  const pos = e => { const p = e.body.getPosition(); return [p.x * U, p.y * U]; };
  const foes = () => ents.filter(e => e.kind === 'foe' && !e.dead);

  /* ---------- Schaden ---------- */
  function hit(e, o, n) {
    if (e.dead) return;
    const iron = o.kind === 'ball' && o.type === 'iron' ? 2.2 * pw('iron') : o.kind === 'ball' ? 1.25 * pw(o.type) : 1;
    if (e.kind === 'block') { if (n > 3) Sound.play(e.mat, clamp(n / 18, .15, 1)); const d = n * iron - e.M.thr; if (d > 0) hurt(e, d); if (n > 6) dust(e, clamp(n / 4, 1, 5)); }
    else if (e.kind === 'foe') { let d = n * iron * (o.kind === 'ball' ? 2 : 1) - 2; if (d > 0) { if (o.kind === 'ball' && guarded(e, ...pos(o))) { d *= .2; const [x, y] = pos(e); Sound.play('iron', 1); spark(x - e.w * .7, y, 9, '#fff4c8', 260); } hurt(e, d); } }
    else if (e.kind === 'keg' && n * iron > 4) hurt(e, n);
  }
  // Druck auf einen Feind sammeln: von oben, von links, von rechts
  function press(e, o, x, y) { if (e.kind !== 'foe' || o.kind === 'ball' || o.kind === 'foe') return; const p = e.press || (e.press = { top: 0, l: 0, r: 0 }); if (o.kind !== 'ground' && y > Math.abs(x)) p.top += y; else if (x > Math.abs(y)) p.l += x; else if (-x > Math.abs(y)) p.r -= x; }
  // Eingeklemmt = etwas liegt obendrauf oder drückt von beiden Seiten. Kostet pro Sekunde 25 bis 60 % der Lebenspunkte.
  function squeeze(e, h) {
    if (e.body.isAwake()) { const p = e.press; e.load = p ? Math.max(p.top, Math.min(p.l, p.r)) : 0; } e.press = null; // schlafende Körper behalten ihre Last
    e.pinT = e.load > .08 ? Math.min(.5, (e.pinT || 0) + h) : Math.max(0, (e.pinT || 0) - h * 2);
    if (e.load > .08 && e.pinT > .3) { hurt(e, e.max * clamp(.25 + e.load * .25, .25, .6) * h); if (Math.random() < h * 7) { const [x, y] = pos(e); puff(x, y, 1, 12, '#ffd9c2', 30); } }
  }
  // Ein stehender Schildträger ist von vorne geschützt, von oben und hinten nicht
  const guarded = (e, x, y) => { if (e.role !== 'shield' || e.frozen || Math.abs(e.body.getAngle()) > .8) return false; const [a, b] = pos(e); return x < a && y > b - e.h * .55; };
  function hurt(e, d) {
    if (e.dead || settling || !(d > 0)) return; e.hp -= d; if (e.kind === 'foe') e.hurtT = .5;
    if (e.hp <= 0) { e.dead = true; kills.push(() => destroy(e)); }
  }
  function destroy(e) {
    if (e.gone) return; e.gone = true; const [x, y] = pos(e), a = e.body.getAngle(); world.destroyBody(e.body);
    if (e.kind === 'block') {
      if (mode === 'play' && !dragon) rage(.5); add(e.M.pts); Sound.play(e.frozen ? 'shatter' : 'crash');
      const col = e.frozen ? ['#e8fbff', '#9fe0fb', '#5bb8ec'] : e.shape === 'roof' ? [L.pal.roof, lite(L.pal.roof, .2), dark(L.pal.roof, .3)] : e.mat === 'wood' ? ['#d99a58', '#a8642e', '#7a431c'] : e.mat === 'iron' ? ['#aab4c4', '#6a7382', '#3b414d'] : [lite(L.pal.stone, .15), L.pal.stone, dark(L.pal.stone, .3)];
      const n = clamp(e.w * e.h / 220, 5, 14); for (let i = 0; i < n; i++) { const u = rnd(-.5, .5) * e.w, v = rnd(-.5, .5) * e.h, c = Math.cos(a), s = Math.sin(a); parts.push({ k: 'chip', x: x + u * c - v * s, y: y + u * s + v * c, vx: rnd(-130, 130), vy: rnd(-230, 30), r: rnd(0, 6), vr: rnd(-9, 9), w: rnd(4, 13), h: e.mat === 'wood' ? rnd(3, 5) : rnd(4, 11), c: col[i % 3], life: rnd(.8, 1.7), max: 1.7, g: 1 }); }
      puff(x, y, 3, Math.max(e.w, e.h) * .35, e.frozen ? '#dff6ff' : e.mat === 'wood' ? '#c9a57c' : lite(L.pal.stone, .25));
    } else if (e.kind === 'foe') {
      if (mode !== 'title' && !dragon) rage(5); add(e.F.pts, x, y - 20, '#ffe27a', e.k === 3 ? 34 : 24); Sound.play('foe'); shake = Math.max(shake, 5);
      puff(x, y, 7, 20, '#ffffff'); for (let i = 0; i < 12; i++) parts.push({ k: 'star', x, y, vx: rnd(-210, 210), vy: rnd(-260, 40), r: 0, vr: rnd(-8, 8), w: rnd(4, 8), c: i % 2 ? '#ffd84d' : L.pal.color, life: rnd(.6, 1.1), max: 1.1, g: .7 });
      parts.push({ k: 'helm', x, y: y - 20, vx: rnd(-70, 90), vy: -300, r: 0, vr: rnd(-9, 9), s: e.F.s, life: 1.6, max: 1.6, g: 1 });
      if (mode !== 'title') save.st.foes++;
      if ((mode === 'play' || mode === 'won') && phase !== 'loading') { combo++; save.st.combo = Math.max(save.st.combo, combo); if (combo > 1) { comboT = 1.5; add(250 * (combo - 1)); Sound.play('combo', Math.min(combo, 6)); if (combo === 3 && !calm.matches) { slow = .35; slowT = .7; } } }
      for (const q of [...queue, ...spent]) q.joy = 1.2;
      if (!foes().length && mode === 'play') { mode = 'won'; endT = 2.3; if (!calm.matches) { slow = .3; slowT = .9; } }
      hud();
    } else if (e.kind === 'keg') { add(100); blast(x, y, 150, 9, 34, true); }
  }
  function add(n, x, y, c, s) { if (mode === 'title') return; score += n; $('score').textContent = score.toLocaleString('de-DE'); if (x != null) parts.push({ k: 'text', x, y, vx: 0, vy: -60, t: '+' + n, c, s, life: 1.3, max: 1.3, g: 0 }); }

  /* ---------- Teilchen ---------- */
  const puff = (x, y, n, r, c, v = 60) => { for (let i = 0; i < n; i++) parts.push({ k: 'puff', x: x + rnd(-r, r) * .5, y: y + rnd(-r, r) * .5, vx: rnd(-v, v), vy: rnd(-v, v * .3), w: rnd(r * .5, r), c, life: rnd(.4, .9), max: .9, g: 0 }); };
  const dust = (e, n) => { const [x, y] = pos(e); puff(x, y + e.h * .3, n | 0, 10, e.mat === 'wood' ? '#cdb08a' : lite(L.pal.stone, .3), 40); };
  const ring = (x, y, r, c, life = .45) => parts.push({ k: 'ring', x, y, vx: 0, vy: 0, w: r, c, life, max: life, g: 0 });
  const spark = (x, y, n, c, v = 300) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(.2, 1) * v; parts.push({ k: 'spark', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c, life: rnd(.25, .7), max: .7, g: .5 }); } };
  const flame = (x, y, s = 9) => parts.push({ k: 'flame', x: x + rnd(-s, s) * .5, y, vx: rnd(-14, 14), vy: rnd(-90, -30), w: rnd(s * .6, s * 1.2), life: rnd(.25, .55), max: .55, g: 0 });

  const glow = (x, y, w, c, life = .5) => parts.push({ k: 'glow', x, y, vx: 0, vy: 0, w, c, life, max: life, g: 0 });
  const meteor = (x, y, n) => { for (let i = 0; i < n; i++) { const a = rnd(-2.9, -.25), q = rnd(260, 620); parts.push({ k: 'meteor', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, w: rnd(4, 8), life: rnd(.9, 1.7), max: 1.7, g: 1 }); } };
  const zoom = x => { if (mode === 'play') { punch = 1; punchX = x; } };
  function firework() { const x = cam.x + rnd(-.42, .42) * W / cam.z, y = -rnd(.35, .85) * cam.gy / cam.z, c = ['#ffd84d', '#ff5a6e', '#6fd0ff', '#9cf07a', '#d796ff'][Math.random() * 5 | 0]; glow(x, y, 190, c, .7); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, q = rnd(150, 250); parts.push({ k: 'spark', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c: i % 3 ? c : '#ffffff', life: rnd(.8, 1.4), max: 1.4, g: .22 }); } }

  /* ---------- Wirkungen ---------- */
  function near(x, y, R, fn) { for (const e of [...ents]) if (!e.gone) { const [a, b] = pos(e), d = Math.max(0, Math.hypot(a - x, b - y) - Math.min(e.w || 20, e.h || 20) * .4); if (d < R) fn(e, 1 - d / R, a - x, b - y); } }
  function push(e, dx, dy, v) { const l = Math.hypot(dx, dy) || 1, b = e.body, m = b.getMass(); b.applyLinearImpulse(V(dx / l * v * m, dy / l * v * m), b.getWorldCenter(), true); b.applyAngularImpulse(rnd(-.12, .12) * v * b.getInertia(), true); }
  function blast(x, y, R, v, dmg, burn) {
    Sound.play('boom'); shake = Math.max(shake, 19); flash = .6; zoom(x); glow(x, y, R * 2.4, '#ff9a3c', .8); meteor(x, y, R > 120 ? 9 : 2); ring(x, y, R, '#fff0b0'); ring(x, y, R * .65, '#ff9a3c', .6);
    for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), q = rnd(20, 230); parts.push({ k: 'flame', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 40, w: rnd(14, 36), life: rnd(.3, .8), max: .8, g: -.1 }); }
    puff(x, y, 12, 48, '#5b4a52', 120); spark(x, y, 26, '#ffd35a', 480);
    near(x, y, R, (e, k, dx, dy) => { push(e, dx, dy - 14, v * k); if (e.kind !== 'ball') hurt(e, dmg * k * (e.mat === 'wood' ? 1.4 : guarded(e, x, y) ? .5 : 1)); if (burn && e.mat === 'wood' && k > .15) e.burn = 2.4; });
  }
  function ability(b, tapped) {
    if (b.used || b.gone) return; b.used = true; usedAbility = true; impactT = Math.max(impactT, .01);
    const [x, y] = pos(b), v = b.body.getLinearVelocity();
    if (b.type === 'fire') { blast(x, y, megaOn ? 215 : 165, 9.5, 40 * pw('fire'), true); gone(b); }
    else if (b.type === 'ice') {
      Sound.play('ice'); zoom(x); glow(x, y, 330, '#7fd8ff', .8); ring(x, y, 175, '#d8f6ff', .6); ring(x, y, 110, '#7fd4f7', .5); puff(x, y, 14, 46, '#dff6ff', 110); spark(x, y, 18, '#eafcff', 320); shake = Math.max(shake, 5);
      const F = []; near(x, y, 170, e => { if (e.kind === 'ball' || e.frozen) return; e.frozen = true; F.push(e); if (e.kind === 'block') { e.hp = Math.min(e.hp, e.mat === 'iron' ? 12 : 5); } });
      later.push({ t: .85, f: () => { Sound.play('shatter'); shake = Math.max(shake, 9); for (const e of F) if (!e.gone) { const [a, c] = pos(e), d = Math.hypot(a - x, c - y); if (e.kind === 'foe') hurt(e, (d < 135 ? 22 : 6) * pw('ice')); else if (d < 125) hurt(e, 9 * pw('ice')); else push(e, a - x, c - y, 1.2); if (!e.dead && e.kind === 'foe') e.frozen = false; } } });
      gone(b);
    } else if (b.type === 'bolt') {
      Sound.play('zap'); flash = .7; dim = 1; zoom(x); glow(x, y, 340, '#ffe45a', .5); shake = Math.max(shake, 8); let px = x, py = y, R = 240; const done = new Set(); bolt(x + rnd(-40, 40), y - 620, x, y, 7); spark(x, y, 20, '#fff6a8', 380);
      near(x, y, 80, (e, k, dx, dy) => { if (e.kind !== 'ball') { hurt(e, 22 * k * pw('bolt')); push(e, dx, dy, 4 * k); } });
      for (let i = 0; i < 3; i++) {
        let best = null, bd = R; for (const e of ents) if (!e.gone && !done.has(e) && (e.kind === 'foe' || e.kind === 'keg')) { const [a, c] = pos(e), d = Math.hypot(a - px, c - py); if (d < bd) { bd = d; best = e; } }
        if (!best) break; done.add(best); const [a, c] = pos(best), fx = px, fy = py, e = best; later.push({ t: .09 * i + .02, f: () => { bolt(fx, fy, a, c, 5); spark(a, c, 14, '#fff6a8', 300); glow(a, c, 170, '#ffe45a', .4); hurt(e, 18 * pw('bolt')); } }); px = a; py = c; R = 200;
      }
      gone(b);
    } else if (b.type === 'split') {
      Sound.play('split'); ring(x, y, 60, '#c9ff8a', .35); puff(x, y, 6, 18, '#d8f5b0'); const sp = Math.max(v.length(), 12), a0 = tapped ? Math.atan2(v.y, v.x) : -1.35;
      for (const o of tapped ? [-.2, 0, .2] : [-.55, 0, .55]) { const q = tapped ? sp * 1.12 : 11, n = mkBall('split', x + (tapped ? -Math.sin(a0) * o * 90 : o * 40), y + (tapped ? Math.cos(a0) * o * 90 : -6), Math.cos(a0 + o) * q, Math.sin(a0 + o) * q, 15, 3.4); n.used = true; n.mini = true; }
      gone(b);
    } else if (b.type === 'void') {
      Sound.play('void'); zoom(x); wells.push({ x, y, t: 0 }); gone(b);
    } else if (b.type === 'acid') {
      Sound.play('acid'); zoom(x); glow(x, y, 300, '#8dff5a', .8); ring(x, y, 150, '#c6ff5a', .6); puff(x, y, 14, 50, '#a8f06a', 130); spark(x, y, 26, '#b8ff5a', 340);
      near(x, y, 165, e => { if (e.kind !== 'ball') { e.acid = 2.8 * pw('acid'); e.burn = 0; } }); gone(b);
    } else if (b.type === 'drill') {
      const q = b.pv || [v.x, v.y], l = Math.hypot(q[0], q[1]) || 1; Sound.play('drill'); zoom(x); b.drill = 1.05 * pw('drill'); b.dir = [Math.max(.5, q[0] / l), clamp(q[1] / l, -.5, .75)]; b.body.setGravityScale(0); b.body.getFixtureList().setSensor(true);
    } else if (b.type === 'cluster') {
      Sound.play('split'); ring(x, y, 80, '#ffd08a', .4); spark(x, y, 18, '#ffcf6a', 360); const vx = tapped ? v.x * .55 : 1.5;
      for (let i = 0; i < 5; i++) { const n = mkBall('cluster', x + (i - 2) * 14, y - 12, vx + (i - 2) * 2.6, -5 - (i % 2) * 3, 10, 2); n.used = n.mini = true; later.push({ t: .85 + i * .13, f: () => { if (n.gone) return; const [a, c] = pos(n); gone(n); blast(a, c, 105, 6, 36 * pw('cluster'), true); } }); }
      gone(b);
    } else if (b.type === 'storm') {
      Sound.play('storm'); zoom(x); twisters.push({ x: x - 20, t: 0 }); gone(b);
    } else if (tapped) { b.body.setLinearVelocity(V(v.x * .35, 34)); b.slam = true; Sound.play('iron', 1); ring(x, y, 50, '#dfe6f0', .3); }
  }
  const gone = b => { b.dead = b.gone = true; world.destroyBody(b.body); };
  function land(b) {
    if (b.gone) return; if (!impactT) impactT = .01; const [x, y] = pos(b); shake = Math.max(shake, 5); puff(x, y, 5, 16, '#e9dcc4');
    if (b.type === 'iron') { b.used = true; shake = 9; ring(x, y, b.slam ? 130 : 60, '#ffffff', .35); if (b.slam) zoom(x); if (b.slam) near(x, y, 120, (e, k, dx, dy) => { if (e.kind !== 'ball') { hurt(e, 26 * k); push(e, dx, dy - 10, 5 * k); } }); }
    else if (!b.used) ability(b, false);
  }
  function bolt(x0, y0, x1, y1, w) { const n = 9, p = []; for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? Math.hypot(x1 - x0, y1 - y0) * .055 + 5 : 0; p.push([x0 + (x1 - x0) * k + rnd(-j, j), y0 + (y1 - y0) * k + rnd(-j, j)]); } parts.push({ k: 'bolt', p, x: x0, y: y0, vx: 0, vy: 0, w, life: .3, max: .3, g: 0 }); }
  function mkBall(type, x, y, vx, vy, r, den) { const e = { kind: 'ball', type, r, w: r * 2, h: r * 2, born: T, hp: 1, max: 1 }; body(e, x, y, planck.Circle(r / U), den, .6, { bullet: true, rest: .18 }); e.body.setAngularDamping(.9); e.body.setLinearVelocity(V(vx, vy)); e.body.setAngularVelocity(vx * .3); return e; }

  /* ---------- Zielen und Schießen ---------- */
  /* ---------- Drache ---------- */
  function rage(n) { if (duel || window.AK_FAST) return; const was = save.rage; save.rage = clamp(was + n, 0, RAGE); rageHud(); if (was < RAGE && save.rage >= RAGE) Sound.play('mega'); }
  function rageHud() { const b = $('rage'), full = save.rage >= RAGE; b.hidden = !!duel; b.style.setProperty('--p', save.rage + '%'); b.classList.toggle('full', full); b.disabled = !(full && phase === 'ready' && mode === 'play'); b.setAttribute('aria-label', full ? 'Drachen rufen' : `Drache zu ${Math.floor(save.rage)} Prozent bereit`); }
  function callDragon() { if (save.rage < RAGE || phase !== 'ready' || mode !== 'play' || duel || paused) return; save.rage = 0; save.st.dragon = (save.st.dragon || 0) + 1; store(); aim = null; key.on = false; hint = false; combo = 0; dragon = { x: -760, y: -470, t: 0, next: 0 }; Sound.play('roar'); setPhase('dragon'); }
  function flyDragon(h) {
    const d = dragon; d.t += h; d.x += 560 * h; d.y = -455 + Math.sin(d.t * 2.1) * 24; dim = Math.max(dim, .55); d.fire = d.x > 380 && d.x < 1130;
    if (d.fire) {
      shake = Math.max(shake, 7); const mx = d.x + 158, my = d.y - 34; for (let i = 0; i < 5; i++) { const k = Math.random(); parts.push({ k: 'flame', x: mx + k * 75, y: my + k * 420, vx: 170 + rnd(-60, 60), vy: 520 + rnd(-90, 90), w: 13 + k * 34, life: rnd(.25, .6), max: .6, g: 0 }); }
      d.next -= h; if (d.next <= 0) { d.next = .1; Sound.play('burn'); const x = d.x + 235; glow(x, -170, 260, '#ff8a2a', .3); if (d.t % .3 < .1) puff(x, -40, 3, 40, '#5b4a52', 90); for (const e of [...ents]) if (!e.gone && e.kind !== 'ball') { const [a, c] = pos(e), k = 1 - Math.abs(a - x) / 105; if (k > 0) { hurt(e, (e.kind === 'foe' ? 5.5 : 6.5) * k * (c < -200 ? 1.25 : 1)); if (e.mat === 'wood') e.burn = 1.6; if (e.body && !e.gone) push(e, rnd(.2, 1), .15, 1.1 * k); } } }
    }
    if (d.x > 1750) { dragon = null; if (mode === 'play') setPhase('ready'); }
  }
  /* ---------- Bogenschützen und Heiler ---------- */
  function roles(h) {
    for (const e of ents) {
      if (e.kind !== 'foe' || e.gone || e.dead || e.frozen || e.load > .08 || Math.abs(e.body.getAngle()) > 1) continue; e.cd -= h;
      if (e.role === 'bow' && e.cd <= 0) { const [x, y] = pos(e), b = ents.find(b => b.kind === 'ball' && !b.gone && !b.touched && !b.mini && !b.shot && !(b.drill > 0) && Math.hypot(pos(b)[0] - x, pos(b)[1] - y) < 330); if (b) { b.shot = true; e.cd = 2; arrows.push({ x: x - 14, y: y - 6, b, t: 0, a: Math.PI }); Sound.play('arrow'); } }
      else if (e.role === 'heal' && e.cd <= 0) { const [x, y] = pos(e); let n = 0; e.cd = 3; for (const q of ents) if (q.kind === 'foe' && !q.dead && q.hp < q.max * .98) { const [a, c] = pos(q); if (Math.hypot(a - x, c - y) < 210) { q.hp = Math.min(q.max, q.hp + q.max * .16); n++; if (!window.AK_FAST) for (let i = 0; i < 7; i++) parts.push({ k: 'puff', x: a + rnd(-16, 16), y: c + rnd(-20, 20), vx: 0, vy: -55, w: rnd(3, 6), c: '#7dff9a', life: .8, max: .8, g: 0 }); } } if (n) { ring(x, y, 210, '#8affa8', .7); Sound.play('heal'); } }
    }
    for (const q of arrows) { q.t += h; if (q.b.gone || q.b.touched || q.t > 1) { q.end = true; continue; } const [x, y] = pos(q.b), dx = x - q.x, dy = y - q.y, l = Math.hypot(dx, dy); q.a = Math.atan2(dy, dx); if (l < 26 + 950 * h) { q.end = true; const v = q.b.body.getLinearVelocity(); q.b.body.setLinearVelocity(V(v.x * .74, v.y * .74 + 1)); spark(x, y, 14, '#ffe9b0', 280); shake = Math.max(shake, 4); Sound.play('iron', 1); } else { q.x += dx / l * 950 * h; q.y += dy / l * 950 * h; } }
    arrows = arrows.filter(q => !q.end);
  }
  function setPhase(p) { phase = p; phaseT = 0; hud(); if (!window.AK_FAST) rageHud(); }
  function fire(a, p) { if (phase !== 'ready' || paused) return false; hint = false; shot = { a, p: clamp(p, .2, 1) }; aim = null; key.on = false; freeCam = null; Sound.play('fire'); setPhase('swing'); return true; }
  function swap(i) {
    if (!['ready', 'loading'].includes(phase) || !queue[i] || toss || mode !== 'play') return; const f = queue[0]; if (i === 0) return;
    f.ball = true; loaded = null; [queue[0], queue[i]] = [queue[i], queue[0]]; Sound.play('click'); setPhase('loading');
  }
  function launch() {
    const v = shot.p * VMAX, k = queue.shift(), G = k.mega ? 1.55 : 1; megaOn = !!k.mega; mkBall(k.type, P0[0], P0[1], Math.cos(shot.a) * v, -Math.sin(shot.a) * v, (k.type === 'iron' ? 21 : 19) * G, k.type === 'iron' ? 5.2 : 2.6);
    if (mode === 'play') save.st.shots++;
    loaded = null; spent.push(k); k.joy = 1; oldTrail = trail; trail = []; impactT = 0; usedAbility = false; combo = 0; shake = Math.max(shake, 4); puff(P0[0], P0[1], 4, 14, '#fff3d8'); setPhase('flight');
  }

  /* ---------- Ein Zeitschritt ---------- */
  function step(h) {
    T += h; phaseT += h; if (introT > 0) introT -= h;
    for (const w of wells) { // Wirbel
      w.t += h; dim = Math.max(dim, .8); near(w.x, w.y, VOID.R * Math.sqrt(pw('void')), (e, k, dx, dy) => { const b = e.body, m = b.getMass(), l = Math.hypot(dx, dy) || 1, f = (VOID.pull + VOID.core * k) * m; b.applyForce(V((-dx / l - dy / l * .5) * f, (-dy / l + dx / l * .5) * f - m * GRAV * .8), b.getWorldCenter(), true); if (e.kind === 'foe' && k > .45) hurt(e, VOID.foe * h); if (e.kind === 'block' && k > .55) hurt(e, VOID.wall * h); });
      if (Math.random() < .7) { const a = rnd(0, TAU), r = rnd(70, VOID.R); parts.push({ k: 'suck', x: w.x + Math.cos(a) * r, y: w.y + Math.sin(a) * r, tx: w.x, ty: w.y, vx: 0, vy: 0, c: Math.random() < .5 ? '#d9a2ff' : '#8f45ff', life: .5, max: .5, g: 0 }); }
      if (w.t > VOID.time) { w.end = true; Sound.play('boom'); shake = 13; ring(w.x, w.y, 150, '#d9a2ff', .6); glow(w.x, w.y, 260, '#a85cff'); spark(w.x, w.y, 34, '#e4baff', 480); puff(w.x, w.y, 9, 40, '#7a3fc0', 130); near(w.x, w.y, VOID.endR, (e, k, dx, dy) => { push(e, dx, dy - 20, VOID.endV * k); hurt(e, VOID.endD * k * pw('void')); }); }
    }
    wells = wells.filter(w => !w.end);
    for (const w of twisters) { // Wirbelsturm: zieht nach rechts und hebt alles an
      w.t += h; w.x += 125 * h; dim = Math.max(dim, .45); shake = Math.max(shake, 3);
      for (const e of ents) if (!e.gone && e.kind !== 'ball') { const [x, y] = pos(e), dx = x - w.x, k = 1 - Math.abs(dx) / 74; if (k <= 0 || y < -470) continue; const m = e.body.getMass(); e.body.applyForce(V((-dx / 74 * 16 + Math.sin(T * 9 + y * .02) * 24) * m, -GRAV * (.55 + .62 * k) * m), e.body.getWorldCenter(), true); hurt(e, (e.kind === 'foe' ? 2.5 : 5) * k * h * pw('storm') ** 2); }
      if (Math.random() < .8) { const y = -rnd(0, 400); parts.push({ k: 'puff', x: w.x + rnd(-1, 1) * (20 - y * .13), y, vx: rnd(-160, 160), vy: -60, w: rnd(5, 13), c: '#e6eef4', life: .5, max: .5, g: 0 }); }
    }
    twisters = twisters.filter(w => w.t < 1.8);
    for (const e of ents) if (e.kind === 'ball' && !e.gone) { const q = e.body.getLinearVelocity(); if (!e.touched) e.pv = [q.x, q.y]; }
    world.step(h, 8, 4); const ks = kills; kills = []; ks.forEach(f => f());
    for (const l of later) l.t -= h; const due = later.filter(l => l.t <= 0); later = later.filter(l => l.t > 0); due.forEach(l => l.f()); { const k2 = kills; kills = []; k2.forEach(f => f()); }
    for (const e of ents) if (!e.gone) {
      const [x, y] = pos(e); if (e.hurtT > 0) e.hurtT -= h; if (e.kind === 'foe') squeeze(e, h); if (e.gone) continue;
      if (e.acid > 0) { e.acid -= h; hurt(e, e.max * (e.kind === 'foe' ? .44 : .36) * h); if (e.gone) continue; if (Math.random() < .22) parts.push({ k: 'puff', x: x + rnd(-.5, .5) * e.w, y: y + rnd(-.5, .5) * e.h, vx: 0, vy: -40, w: rnd(2, 6), c: '#a8ff4a', life: .5, max: .5, g: 0 }); }
      if (e.drill > 0) { e.drill -= h; if (y > -16) e.dir[1] = -.05; e.body.setLinearVelocity(V(e.dir[0] * 8, e.dir[1] * 8)); near(x, y, 27, q => { if (q.kind !== 'ball') hurt(q, 330 * h * pw('drill')); }); if (Math.random() < .6) spark(x, y, 2, '#ffd9a0', 260); shake = Math.max(shake, 5); impactT = Math.min(impactT, 1); if (e.drill <= 0) { gone(e); blast(x, y, 100, 6, 26); } continue; }
      if (e.burn > 0) { e.burn -= h; hurt(e, 4.5 * h); if (Math.random() < .5) flame(x + rnd(-.5, .5) * e.w * .8, y + rnd(-.5, .5) * e.h * .6, 10); }
      if (x < -700 || x > 2600 || y > 300) { if (e.kind === 'foe') hurt(e, 999); else { e.dead = e.gone = true; world.destroyBody(e.body); } }
      if (e.kind === 'ball') {
        if (!e.touched && T - (e.tr || 0) > .045) { e.tr = T; trail.push([x, y]); }
        if (!e.touched) { if (e.type === 'fire') flame(x, y, 13); else if (Math.random() < .6) parts.push({ k: 'puff', x, y, vx: rnd(-10, 10), vy: rnd(-10, 10), w: rnd(4, 9), c: lite(KNIGHTS[e.type].color, .5), life: .45, max: .45, g: 0 }); }
        if (T - e.born > 6 || e.touched && T - e.born > 2 && e.body.getLinearVelocity().length() < .4) { e.fade = (e.fade || 0) + h; if (e.fade > .8) { puff(x, y, 5, 14, '#ffffff'); gone(e); } }
      }
    }
    { const k2 = kills; kills = []; k2.forEach(f => f()); } ents = ents.filter(e => !e.gone);
    if (dragon) flyDragon(h); roles(h);
    for (const r of rooms) { if (!r.off && r.need.some((e, i) => { if (e.gone) return true; const q = pos(e); return Math.hypot(q[0] - r.p[i][0], q[1] - r.p[i][1]) > 7 || Math.abs(e.body.getAngle()) > .06; })) { r.off = true; puff(r.x, -r.y - r.h / 2, 5, r.h * .4, '#d8c8b4'); } if (r.off) r.a -= h * 4; }
    rooms = rooms.filter(r => r.a > 0);
    // Teilchen
    if (mode === 'won' && !calm.matches && Math.random() < h * 2.6) firework();
    for (const p of parts) { p.life -= h; if (p.k === 'meteor' && Math.random() < .55) flame(p.x, p.y, 9); p.x += p.vx * h; p.y += p.vy * h; p.vy += p.g * 620 * h; if (p.vr) p.r += p.vr * h; if (p.k === 'suck') { p.x += (p.tx - p.x) * 6 * h; p.y += (p.ty - p.y) * 6 * h; } if (p.g > .6 && p.y > -3 && p.vy > 0) { p.y = -3; p.vy *= -.35; p.vx *= .6; p.vr *= .5; } }
    parts = window.AK_FAST ? [] : parts.filter(p => p.life > 0); if (parts.length > 520) parts.splice(0, parts.length - 520);
    // Ritter in der Reihe
    const walk = (k, tx, sp = 170) => { const d = tx - k.x; k.walk = Math.abs(d) > 2; if (k.walk) k.x += Math.sign(d) * Math.min(Math.abs(d), sp * h); k.dir = k.walk && d < 0 ? -1 : 1; };
    queue.forEach((k, i) => { walk(k, i ? LOADX - 8 - i * GAP : LOADX, introT > 0 ? 210 : 170); k.arms = ease(k.arms, k.ball || k.joy > 0 ? 1 : 0, 10, h); if (k.joy > 0) k.joy -= h; });
    spent.forEach((k, i) => { walk(k, 128 + i * 42); k.arms = ease(k.arms, k.joy > 0 ? 1 : 0, 10, h); if (k.joy > 0) k.joy -= h; });
    // Ablauf
    if (phase === 'loading') {
      armA = ease(armA, REST, 6, h);
      if (toss) { toss.t += h / .42; if (toss.t >= 1) { loaded = toss.type; toss = null; Sound.play('load'); if (mode === 'play' && !duel && !window.AK_FAST && !queue[0].tried) { queue[0].tried = true; if (Math.random() < MEGA) { queue[0].mega = true; const [a, c] = Art.cup(armA); Sound.play('mega'); ring(a, c, 120, '#ffe27a', .8); glow(a, c, 170, '#ffd84d', .8); spark(a, c, 26, '#ffe27a', 320); } } setPhase('ready'); puff(...Art.cup(armA), 3, 9, '#e9dcc4'); } }
      else if (queue[0] && !queue[0].walk && phaseT > .25) { queue[0].ball = false; toss = { t: 0, type: queue[0].type, x: queue[0].x }; }
    } else if (phase === 'dragon') armA = ease(armA, REST, 6, h);
    else if (phase === 'ready') { const p = aim ? aim.p : key.on ? key.p : 0; armA = ease(armA, REST - p * .32, 14, h); }
    else if (phase === 'swing') { armA += (UP + TAU - armA) * 0 + 0; const k = clamp(phaseT / .13, 0, 1); armA = (REST - shot.p * .32) + (UP + TAU - REST + shot.p * .32) * k * k; if (k >= 1) { armA = UP; launch(); } }
    else if (phase === 'flight') { armA = phaseT < .35 ? UP + Math.sin(phaseT * 18) * .16 : ease(armA < 0 ? armA + TAU : armA, REST, 3, h); if (impactT) { impactT += h; hud(); } const busy = wells.length || twisters.length || later.length; if (!busy && (impactT > 1.7 || phaseT > 6.5) && (mode === 'play' || mode === 'title')) setPhase(queue.length ? 'loading' : 'last'); }
    else if (phase === 'last' && mode === 'play') { const moving = ents.some(e => e.kind !== 'ball' && e.body.isAwake() && e.body.getLinearVelocity().length() > .6) || ents.some(e => e.burn > 0 || e.acid > 0 || e.kind === 'foe' && e.load > .08); if (phaseT > 6 || phaseT > 1 && !moving) { mode = 'lost'; endT = .5; } }
    if ((mode === 'won' || mode === 'lost') && endT > 0) { endT -= h; if (endT <= 0) finish(); }
    if (mode === 'title') { if (phase === 'ready' && phaseT > 1.6) fire(rnd(.55, .85), rnd(.62, .72)); if (phase === 'flight' && phaseT > .75 && !usedAbility && loaded === null) { const b = ents.find(e => e.kind === 'ball' && e.type === 'split' && !e.used); if (b) ability(b, true); } if (phase === 'last' && phaseT > 2.5 || !foes().length && phaseT > 3) load(li, 'title'); }
    shake = Math.max(0, shake - 34 * h); flash = Math.max(0, flash - 2.4 * h); dim = Math.max(0, dim - 1.3 * h); punch = Math.max(0, punch - 1.1 * h); comboT = Math.max(0, comboT - h);
  }

  /* ---------- Kamera ---------- */
  function view() { const zf = Math.min(W / 1660, (H - gpx()) / 560); return W / 1660 >= H / 1500 ? { z: zf, wide: true } : { z: H / 1500, wide: false }; }
  const gpx = () => clamp(H * .21, 92, 190);
  function camera(dt) {
    const v = view(), half = W / 2 / v.z, home = v.wide ? 355 : clamp(-330 + half, -200, 700); let x = home, z = v.z, lift = 0, k = 2.6;
    const bs = ents.filter(e => e.kind === 'ball' && !e.fade), b = bs[bs.length - 1];
    if (mode === 'play' && introT > .9) { x = 820; z = Math.max(v.z * 1.5, .5); }
    else if (mode === 'won' || mode === 'lost') { x = v.wide ? 520 : 820; z = v.z * (v.wide ? 1.1 : 1); }
    else if (phase === 'flight' || phase === 'last') {
      if (v.wide) { x = 480; z = v.z * 1.1; if (impactT) { x = 610; z = v.z * 1.22; } } else x = b ? clamp(pos(b)[0], home, 860) : impactT ? 840 : home;
      if (b) { const y = pos(b)[1] * z + H - gpx(); lift = clamp(110 - y, 0, H * .75); } k = 3.4;
    } else if (freeCam != null) { x = freeCam; k = 12; } else if (aim && !v.wide) { x = 510; z = W / 1290; k = 4; }
    if (mode === 'title') { x = home; z = v.z; lift = Math.min(lift, H * .1); }
    if (punch > 0 && !calm.matches && phase === 'flight' && v.wide) { x += (punchX - x) * .55; z *= 1.28; k = 5; }
    cam.x = ease(cam.x, x, k, dt); cam.z = ease(cam.z, z, k, dt); cam.lift = ease(cam.lift, lift, 5, dt); cam.gy = H - gpx() + cam.lift;
  }
  const toWorld = (x, y) => [(x - W / 2) / cam.z + cam.x, (y - cam.gy) / cam.z];

  /* ---------- Zeichnen ---------- */
  function shadow(x, w, a = .28) { g.fillStyle = `rgba(20,8,30,${a})`; g.beginPath(); g.ellipse(x, 3, w, 5, 0, 0, TAU); g.fill(); }
  function drawKnight(k, i) {
    const K = KNIGHTS[k.type], hop = k.joy > 0 ? Math.abs(Math.sin(T * 9 + i)) * 13 : 0; shadow(k.x, 21); g.save(); g.translate(k.x, -hop); g.scale(k.dir || 1, 1);
    Art.knight(g, { color: K.color, trim: K.trim, emblem: K.emblem, helm: K.helm, t: T + i * .7, walk: k.walk, arms: k.arms, seed: k.seed, look: 1 });
    g.restore(); if (k.ball) { g.save(); g.translate(k.x, -hop - 96 + (k.walk ? Math.abs(Math.cos((T + i * .7) * 11)) * -2.4 : Math.sin((T + i * .7) * 2.4) * -.7)); Art.ball(g, k.type, k.mega ? 28 : 18, T); g.restore(); }
  }
  function draw() {
    g.setTransform(DPR, 0, 0, DPR, 0, 0); const s = calm.matches ? 0 : shake; const sx = rnd(-s, s) * .5, sy = rnd(-s, s) * .5;
    Art.backdrop(g, W, H, L.theme, sc, cam, T); if (dim > 0) { g.fillStyle = `rgba(12,4,34,${Math.min(1, dim) * .62})`; g.fillRect(0, 0, W, H); }
    g.save(); g.translate(W / 2 - cam.x * cam.z + sx, cam.gy + sy); g.scale(cam.z, cam.z);
    Art.ground(g, sc, L.theme);
    // Flugspur
    for (const [tr, a] of [[oldTrail, .4], [trail, .85]]) { g.fillStyle = `rgba(255,255,255,${a})`; tr.forEach((p, i) => { if (i % 2) Art.dot(g, p[0], p[1], 3.4 - (i % 6) * .3); }); }
    shadow(4, 92, .35); Art.catapultBack(g);
    for (let i = queue.length - 1; i > 0; i--) drawKnight(queue[i], i);
    if (queue[0]) drawKnight(queue[0], 0);
    Art.catapult(g, armA, loaded || (phase === 'swing' ? queue[0].type : null), T, queue[0] && queue[0].mega ? 1.55 : 1);
    if (toss) { const [cx, cy] = Art.cup(armA), k = toss.t; g.save(); g.translate(toss.x + (cx - toss.x) * k, -96 + (cy - 8 + 96) * k - Math.sin(k * Math.PI) * 48); Art.ball(g, toss.type, 18, T); g.restore(); }
    spent.forEach(drawKnight);
    // Burg
    for (const e of ents) if (e.kind !== 'ball') { const [x, y] = pos(e); if (y > -e.h * 1.1) shadow(x, e.w * .62, .2); }
    for (const r of rooms) { g.globalAlpha = clamp(r.a, 0, 1); Art.inner(g, r, L.pal); } g.globalAlpha = 1;
    for (const e of ents) {
      const [x, y] = pos(e); g.save(); g.translate(x, y); g.rotate(e.body.getAngle());
      if (e.kind === 'block') { Art.drawBlock(g, e, L.pal, T); if (e.burn > 0) { tint(e, 'rgba(255,110,20,.28)'); } }
      if (e.acid > 0) { tint(e, `rgba(140,255,60,${.25 + .12 * Math.sin(T * 12)})`); }
      if (e.kind === 'block') { } else if (e.kind === 'keg') Art.barrel(g, 17, 42, T);
      else if (e.kind === 'foe') { g.translate(0, e.h / 2); g.scale(-e.F.s, e.F.s); Art.knight(g, { foe: true, role: e.role, color: e.role === 'heal' ? mix(L.pal.color, '#ffffff', .55) : L.pal.color, helm: L.pal.helm, emblem: L.pal.emblem, crown: e.k === 3, trim: e.k > 1 ? '#ffd24a' : '#c9ab6a', t: T + e.seed * 9, seed: e.seed, hurt: e.hurtT > 0, arms: phase === 'flight' && !impactT ? .6 : 0 }); if (e.frozen) { g.fillStyle = 'rgba(140,222,255,.6)'; Art.rr(g, -23, -78, 48, 80, 9); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } }
      else { if (e.fade) g.globalAlpha = Math.max(0, 1 - e.fade / .8); Art.ball(g, e.type, e.r, T); }
      g.restore();
      if (e.kind === 'foe' && e.hp < e.max) { g.fillStyle = '#1b0e1c'; Art.rr(g, x - 23, y - e.h * .5 - 34, 46, 7, 3.5); g.fill(); g.fillStyle = '#ff4a4a'; Art.rr(g, x - 21.5, y - e.h * .5 - 32.5, Math.max(2, 43 * e.hp / e.max), 4, 2); g.fill(); }
    }
    for (const w of wells) { const r = 28 + Math.sin(T * 14) * 3 + w.t * 10; g.fillStyle = Art.rad(g, w.x, w.y, VOID.R, 'rgba(60,10,110,.75)', 'rgba(130,50,220,.35)', 'rgba(130,50,220,0)'); Art.dot(g, w.x, w.y, VOID.R); g.save(); g.translate(w.x, w.y); g.lineCap = 'round'; for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); g.save(); g.rotate(-T * 7); g.strokeStyle = i % 2 ? 'rgba(236,200,255,.85)' : 'rgba(178,100,255,.85)'; g.lineWidth = 5; g.beginPath(); for (let q = 0; q <= 14; q++) { const a = q * .17, d = r * (.5 + q * .15); g[q ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } g.stroke(); g.restore(); } g.fillStyle = '#07010f'; Art.dot(g, 0, 0, r * .62); g.restore(); }
    for (const w of twisters) { const a = Math.min(1, w.t * 5, (1.8 - w.t) * 3); g.lineCap = 'round'; for (let i = 0; i < 17; i++) { const y = -i * 27, r = 18 + i * 5.6, x = w.x + Math.sin(T * 5 + i * .45) * (4 + i * 1.6), q = T * 13 + i * .8; g.fillStyle = `rgba(214,228,238,${.17 * a})`; g.beginPath(); g.ellipse(x, y, r, 15, 0, 0, TAU); g.fill(); g.lineWidth = 5; g.strokeStyle = `rgba(255,255,255,${.75 * a})`; g.beginPath(); g.ellipse(x, y, r, 12, 0, q, q + 2.2); g.stroke(); g.strokeStyle = `rgba(96,128,152,${.6 * a})`; g.beginPath(); g.ellipse(x, y, r, 12, 0, q + 3, q + 4.6); g.stroke(); } }
    for (const q of arrows) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.strokeStyle = '#4a2a14'; g.lineWidth = 4; g.beginPath(); g.moveTo(-26, 0); g.lineTo(4, 0); g.stroke(); g.fillStyle = '#eef3fa'; Art.line(g, [[13, 0], [1, -6], [1, 6]], true); g.fill(); g.fillStyle = L.pal.color; Art.line(g, [[-30, -6], [-18, 0], [-30, 6]], true); g.fill(); g.restore(); }
    particles(); if (dragon) { g.save(); g.translate(dragon.x, dragon.y); g.scale(1.25, 1.25); Art.dragon(g, dragon.t, dragon.fire); g.restore(); } aimer(); g.restore(); weather();
    if (flash > 0 && !calm.matches) { g.fillStyle = `rgba(255,248,220,${flash * .45})`; g.fillRect(0, 0, W, H); }
    g.fillStyle = vign; g.fillRect(0, 0, W, H);
    if (kingMax && mode === 'play' && introT <= 0) { const hp = foes().filter(e => e.k === 3).reduce((a, e) => a + Math.max(0, e.hp), 0); if (hp > 0) { const w = Math.min(380, W * .62), x = W / 2 - w / 2, y = W < 760 ? 74 : 22; g.fillStyle = '#1d0611'; Art.rr(g, x - 4, y - 4, w + 8, 26, 9); g.fill(); g.strokeStyle = '#f2bd43'; g.lineWidth = 2; g.stroke(); g.fillStyle = Art.lin(g, 0, y, 0, y + 18, '#ff6a5a', '#b3122e'); Art.rr(g, x, y, Math.max(8, w * hp / kingMax), 18, 6); g.fill(); g.font = '700 15px Grenze,Georgia,serif'; g.textAlign = 'center'; g.fillStyle = '#fff1d2'; g.fillText('König', W / 2, y + 14); } }
    if (comboT > 0) { const q = 1.5 - comboT, s = calm.matches ? 1 : q < .16 ? 2.2 - q / .16 * 1.2 : 1, f = clamp(W * .085, 38, 92); g.save(); g.globalAlpha = Math.min(1, comboT * 3); g.translate(W / 2, H * .27); g.rotate(-.05); g.scale(s, s); g.textAlign = 'center'; g.lineJoin = 'round'; for (const [t, y, z] of [[COMBO[Math.min(combo, 5)], 0, f], ['+' + (250 * (combo - 1)).toLocaleString('de-DE'), f * .62, f * .46]]) { g.font = `900 ${z}px "Grenze Gotisch",serif`; g.lineWidth = z * .2; g.strokeStyle = '#4a0b1f'; g.strokeText(t, 0, y + z * .05); g.fillStyle = Art.lin(g, 0, y - z * .7, 0, y, '#fff3b0', '#ffb52e'); g.fillText(t, 0, y); } g.restore(); }
  }
  function tint(e, c) { g.fillStyle = c; if (e.shape === 'roof') { Art.line(g, [[0, -e.h * 2 / 3], [e.w / 2, e.h / 3], [-e.w / 2, e.h / 3]], true); g.fill(); } else g.fillRect(-e.w / 2, -e.h / 2, e.w, e.h); }
  let vign = 'transparent';
  function particles() {
    for (const p of parts) {
      const k = clamp(p.life / p.max, 0, 1);
      if (p.k === 'puff') { g.globalAlpha = k * .55; g.fillStyle = p.c; Art.dot(g, p.x, p.y, p.w * (1.5 - k * .7)); }
      else if (p.k === 'flame') { g.globalAlpha = Math.min(1, k * 1.5); g.fillStyle = k > .66 ? '#fff2a0' : k > .38 ? '#ffa52a' : k > .18 ? '#e8431a' : '#5b3038'; Art.dot(g, p.x, p.y, p.w * (.35 + k * .65)); }
      else if (p.k === 'ring') { g.globalAlpha = k; g.strokeStyle = p.c; g.lineWidth = 2 + 11 * k; g.beginPath(); g.arc(p.x, p.y, p.w * (1 - k * k), 0, TAU); g.stroke(); }
      else if (p.k === 'glow') { g.globalAlpha = k * .8; g.globalCompositeOperation = 'lighter'; g.fillStyle = Art.rad(g, p.x, p.y, p.w, p.c, alpha(p.c, .28), alpha(p.c, 0)); Art.dot(g, p.x, p.y, p.w); g.globalCompositeOperation = 'source-over'; }
      else if (p.k === 'meteor') { g.globalAlpha = Math.min(1, k * 3); g.fillStyle = '#ff7a1f'; Art.dot(g, p.x, p.y, p.w); g.fillStyle = '#fff0a0'; Art.dot(g, p.x, p.y, p.w * .5); }
      else if (p.k === 'spark') { g.globalAlpha = k; g.strokeStyle = p.c; g.lineWidth = 2.6; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); g.stroke(); }
      else if (p.k === 'suck') { g.globalAlpha = 1 - k * .6; g.fillStyle = p.c; Art.dot(g, p.x, p.y, 4); }
      else if (p.k === 'bolt') { g.globalAlpha = k; g.lineJoin = 'round'; Art.line(g, p.p); for (const [w, c] of [[4, 'rgba(255,214,60,.3)'], [2, '#ffe14d'], [.8, '#ffffff']]) { g.lineWidth = p.w * w; g.strokeStyle = c; g.stroke(); } }
      else if (p.k === 'text') { g.globalAlpha = Math.min(1, k * 2.5); g.font = `900 ${p.s}px "Grenze Gotisch",serif`; g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#4a0d1e'; g.strokeText(p.t, p.x, p.y); g.fillStyle = p.c; g.fillText(p.t, p.x, p.y); }
      else { g.globalAlpha = Math.min(1, k * 3); g.save(); g.translate(p.x, p.y); g.rotate(p.r); if (p.k === 'chip') { g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-p.w / 2, -p.h / 2, p.w, 1.6); } else if (p.k === 'star') { g.fillStyle = p.c; Art.emblem(g, 'star', p.w); } else { g.scale(-p.s, p.s); g.beginPath(); g.rect(-34, -34, 68, 47); g.clip(); g.translate(0, 54); Art.knight(g, { foe: true, color: L.pal.color, helm: L.pal.helm, t: .5 }); } g.restore(); }
    }
    g.globalAlpha = 1;
  }
  function aimer() {
    const a = aim || (key.on && phase === 'ready' ? key : null);
    if (a && a.p > .15) {
      let x = P0[0] / U, y = P0[1] / U, vx = Math.cos(a.a) * a.p * VMAX, vy = -Math.sin(a.a) * a.p * VMAX; const c = lite(KNIGHTS[loaded]?.color || '#ffffff', .75);
      const n = HARD(li).aim; for (let i = 1; i < n; i++) { vy += GRAV * H0; x += vx * H0; y += vy * H0; if (i % 4 === 0) { g.globalAlpha = 1 - i / (n + 10); g.fillStyle = '#2a1020'; Art.dot(g, x * U, y * U, 7.4 - i * .06); g.fillStyle = c; Art.dot(g, x * U, y * U, 5.6 - i * .05); } }
      g.globalAlpha = 1; const px = 0, py = -196; g.fillStyle = '#2a1020'; Art.rr(g, px - 52, py, 104, 13, 6.5); g.fill(); g.fillStyle = a.p > .8 ? '#ff5340' : a.p > .5 ? '#ffc53d' : '#8fdd5a'; Art.rr(g, px - 50, py + 2, 100 * a.p, 9, 4.5); g.fill();
    } else if (hint && phase === 'ready' && mode === 'play') {
      const k = (T % 2) / 2, e = k < .7 ? k / .7 : 1, x = 10 - e * 110, y = -120 + e * 72; g.globalAlpha = k > .85 ? (1 - k) / .15 : 1; g.strokeStyle = '#2a1020'; g.lineCap = 'round'; g.setLineDash([2, 13]); for (const [w, c] of [[9, '#2a1020'], [5, '#ffffff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(10, -120); g.lineTo(x, y); g.stroke(); } g.setLineDash([]);
      g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1020'; g.lineWidth = 3; Art.rr(g, x - 6, y - 4, 13, 32, 6); g.fill(); g.stroke(); Art.rr(g, x - 9, y + 14, 34, 26, 9); g.fill(); g.stroke(); g.fillRect(x - 4, y + 10, 9, 14); g.globalAlpha = 1;
    }
  }
  function weather() {
    const w = L.theme.weather; if (!w) return; const n = Math.min(70, W / 14) | 0;
    for (let i = 0; i < n; i++) {
      const a = (i * 73.7) % 97 / 97, b = (i * 41.3) % 89 / 89, q = .5 + a; let x, y;
      if (w === 'snow') { x = (a * W + Math.sin(T * .8 + i) * 24 + T * 18 * q) % W; y = (b * H + T * 46 * q) % H; g.fillStyle = `rgba(255,255,255,${.45 + a * .5})`; Art.dot(g, x, y, 1.1 + a * 2.1); }
      else if (w === 'embers') { x = (a * W + Math.sin(T + i) * 20 + T * 12) % W; y = H - (b * H + T * 40 * q) % H; g.fillStyle = `rgba(255,${120 + b * 90 | 0},50,${.35 + .5 * Math.abs(Math.sin(T * 2 + i))})`; Art.dot(g, x, y, .9 + a * 1.7); }
      else if (w === 'fireflies') { if (i > 28) break; x = a * W + Math.sin(T * .5 + i * 2) * 40; y = cam.gy - 10 - b * 120 + Math.cos(T * .7 + i) * 16; g.fillStyle = `rgba(214,255,120,${.18 * Math.max(0, Math.sin(T * 1.6 + i * 3))})`; Art.dot(g, x, y, 8); g.fillStyle = `rgba(240,255,170,${Math.max(0, Math.sin(T * 1.6 + i * 3))})`; Art.dot(g, x, y, 2); }
      else if (w === 'leaves') { if (i > 24) break; x = (a * W + T * 40 * q) % (W + 40) - 20; y = (b * H + T * 30 * q + Math.sin(T * 2 + i) * 14) % H; g.save(); g.translate(x, y); g.rotate(T * 1.5 + i); g.fillStyle = i % 2 ? '#e2762c' : '#c9402c'; g.beginPath(); g.ellipse(0, 0, 5.5, 2.6, 0, 0, TAU); g.fill(); g.restore(); }
      else { x = (a * W + T * 90 * q) % W; y = cam.gy - b * 160; g.fillStyle = `rgba(255,236,190,${.1 + a * .22})`; g.fillRect(x, y, 9 + a * 16, 1.5); }
    }
  }

  /* ---------- Oberfläche ---------- */
  const SHEETS = ['title', 'map', 'realm', 'help', 'pause', 'end', 'feats', 'duel']; let sheet = 'title', back = 'title';
  function show(id) { sheet = id; for (const s of SHEETS) $(s).hidden = s !== id; $('hud').hidden = !!id && id !== 'pause' || mode === 'title'; paused = id === 'pause'; if (id) { const b = $(id).querySelector('.gold:not(:disabled)'); if (b) b.focus({ preventScroll: true }); } if (id === 'help') buildHelp(); if (id === 'feats') buildFeats(); if (id === 'title') titleInfo(); if (id === 'pause') $('restart').hidden = !!duel; $('again2').hidden = !!duel; if (id === 'map') buildMap(); if (id === 'realm') buildRealm(); }
  let hudKey = '';
  function hud() {
    if (!L || window.AK_FAST) return; $('foes').textContent = foes().length; $('score').textContent = score.toLocaleString('de-DE');
    const canSwap = phase === 'ready' || phase === 'loading', k = queue.map(q => q.type).join() + phase + mode + !!impactT + (queue[0] && queue[0].mega); if (k === hudKey) return; hudKey = k;
    const box = $('team'); box.textContent = '';
    queue.forEach((q, i) => { const b = document.createElement('button'), c = Art.canvas(80, 80), x = c.getContext('2d'); x.translate(40, 40); x.scale(2, 2); Art.ball(x, q.type, 13, 0); b.className = 'chip'; b.type = 'button'; b.style.setProperty('--k', KNIGHTS[q.type].color); b.append(c); b.setAttribute('aria-label', i ? `${KNIGHTS[q.type].name} nach vorne holen` : `${KNIGHTS[q.type].name} ist dran`); if (!i) b.setAttribute('aria-current', 'true'); b.disabled = i > 0 && !canSwap; b.onclick = () => swap(i); box.append(b); });
    const f = queue[0]; $('kname').textContent = f ? KNIGHTS[f.type].ball : ''; $('ktext').textContent = f ? KNIGHTS[f.type].text : 'Das war die letzte Kugel.'; if (f && f.mega && phase === 'ready') { $('kname').textContent = `Riesige ${KNIGHTS[f.type].ball}!`; $('ktext').textContent = 'Glück gehabt: größer und viel stärker.'; } if (phase === 'dragon') { $('kname').textContent = 'Drachenfeuer!'; $('ktext').textContent = 'Der Drache fliegt über die Burg.'; }
    if (phase === 'flight' && mode === 'play') { $('kname').textContent = 'Kugel fliegt'; $('ktext').textContent = 'Tippe, um die Wirkung sofort auszulösen.'; if (impactT) { $('kname').textContent = 'Einschlag'; $('ktext').textContent = queue.length ? 'Der nächste Ritter macht sich bereit.' : 'Das war die letzte Kugel.'; } }
  }
  function starRow(n, big) { return [0, 1, 2].map(i => `<svg viewBox="-12 -12 24 24" class="${i < n ? 'on' : ''}" ${big ? `style="animation-delay:${.25 + i * .28}s"` : ''} aria-hidden="true"><path d="M0-11 3.2-3.6 11-3 5 2.2 7 10 0 5.8-7 10-5 2.2-11-3-3.2-3.6Z"/></svg>`).join(''); }
  const fmt = n => n.toLocaleString('de-DE'), COIN = '<i class="coin"></i>';
  let nextAct = null;
  function finish() {
    const won = mode === 'won', left = queue.length, used = L.team.length + extraN - left; let st = won ? clamp(3 - (used - L.par + 1), 1, 3) : 0, gold = 0, line = '';
    if (won) { score += left * 1000; if (!left) save.st.last++; if (used === 1) save.st.one++; }
    $('extra').hidden = true; $('stars').hidden = !!duel; $('again').hidden = !!duel; $('emap').hidden = !!duel || !!daily; $('eback').hidden = !duel && !daily; nextAct = null; let nextText = '';
    if (duel) {
      duel.pts.push(score);
      if (duel.p === 1) { $('endt').textContent = 'Spieler 1 ist fertig'; line = `${fmt(score)} Punkte${won ? ', Burg erobert' : ''}. Jetzt greift Spieler 2 dieselbe Burg an.`; nextText = 'Spieler 2 ist dran'; nextAct = () => { duel.p = 2; begin(duel.i); }; }
      else { const [a, b] = duel.pts; save.st.duels++; $('endt').textContent = a === b ? 'Unentschieden!' : `Spieler ${a > b ? 1 : 2} gewinnt!`; line = `Spieler 1: ${fmt(a)} Punkte. Spieler 2: ${fmt(b)} Punkte.`; nextText = 'Revanche'; nextAct = startDuel; }
    } else {
      let rec = false;
      if (won && daily) { if (save.daily.day !== daily.day) { save.daily = { day: daily.day, streak: save.daily.day === daily.day - 1 ? save.daily.streak + 1 : 1 }; gold = 100 + 20 * Math.min(save.daily.streak - 1, 5); } }
      else if (won) { const old = save.stars[li] || 0; gold = 10 + Math.max(0, st - old) * 25 + (!old && li % PER === PER - 1 ? 50 : 0); save.stars[li] = Math.max(old, st); rec = score > (save.best[li] || 0); if (rec) save.best[li] = score; }
      save.gold += gold; const n = foes().length;
      $('endt').textContent = won ? daily ? 'Tagesburg erobert!' : 'Burg erobert!' : 'Die Burg hält stand';
      line = won ? `${fmt(score)} Punkte${rec ? ' – neuer Rekord' : ''}${left ? `, davon ${fmt(left * 1000)} für übrige Ritter` : ''}.${daily ? ` Serie: ${save.daily.streak} ${save.daily.streak === 1 ? 'Tag' : 'Tage'}.` : ''}` : `${n === 1 ? 'Ein feindlicher Ritter ist' : n + ' feindliche Ritter sind'} noch übrig.`;
      if (!won && !extraN && save.gold >= EXTRA) $('extra').hidden = false;
      if (won && !daily && li + 1 < COUNT && open(li + 1)) { nextText = (li + 1) % PER ? 'Nächste Burg' : 'Ins nächste Reich'; nextAct = () => play(li + 1); }
    }
    $('stars').innerHTML = starRow(st, true); $('stars').setAttribute('aria-label', `${st} von 3 Sternen`); $('endp').textContent = line;
    $('egold').innerHTML = duel ? '' : `${gold ? `+${gold} ` : ''}${COIN} <span>${gold ? 'Gold, du hast jetzt' : 'Du hast'} ${fmt(save.gold)}${gold ? '' : ' Gold'}</span>`; $('egold').hidden = !!duel;
    $('next').hidden = !nextAct; $('next').textContent = nextText; $('again').className = nextAct || !$('extra').hidden ? '' : 'gold'; store(); checkFeats();
    Sound.play(won || duel ? 'win' : 'lose'); if (won && !duel) for (let i = 0; i < st; i++) setTimeout(() => Sound.play('star', i), 350 + i * 280); show('end');
  }
  function buyExtra() { // eine Kugel mehr, die Burg bleibt, wie sie ist
    if (mode !== 'lost' || extraN || save.gold < EXTRA) return; save.gold -= EXTRA; save.st.extra++; store(); extraN = 1; mode = 'play'; endT = 0; aim = null;
    queue = [{ type: ['bolt', 'iron', 'fire', 'void'][Math.random() * 4 | 0], x: LOADX - 260, ball: true, arms: 1, seed: .3 }]; show(null); $('hud').hidden = false; setPhase('loading');
  }

  /* ---------- Tagesburg und Duell ---------- */
  const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  function begin(i, alt) { show(null); load(i, 'play', alt); $('hud').hidden = false; paused = false; }
  function playDaily() { const day = today(), R = rng(day * 2654435 + 77), i = 24 + (R() * (COUNT - 24) | 0), l = World.level(i), more = ['acid', 'drill', 'cluster', 'storm'][R() * 4 | 0]; duel = null; daily = { day }; begin(i, { ...l, team: [more, ...l.team].slice(0, 7) }); }
  function startDuel() { daily = null; duel = { i: Math.random() * Math.min(COUNT, (frontier() + 4) * PER) | 0, p: 1, pts: [] }; begin(duel.i); }
  function replay() { if (daily) playDaily(); else if (!duel) play(li); }
  function titleInfo() { $('daily').textContent = save.daily.day === today() ? 'Tagesburg geschafft' : 'Tagesburg'; $('tgold').innerHTML = `${COIN} <span>${fmt(save.gold)} Gold</span>`; }

  /* ---------- Erfolge ---------- */
  const won = () => save.stars.reduce((a, b) => a + (b > 0), 0), triple = () => save.stars.reduce((a, b) => a + (b === 3), 0), kings = () => save.stars.reduce((a, b, i) => a + (b > 0 && i >= 25 && i % PER === PER - 1), 0);
  const FEATS = [
    ['w1', 'Erster Sieg', 'Erobere eine Burg', 1, won], ['w25', 'Burgenstürmer', 'Erobere 25 Burgen', 25, won], ['w100', 'Feldherr', 'Erobere 100 Burgen', 100, won], ['w500', 'Eroberer', 'Erobere 500 Burgen', 500, won], ['w1000', 'Hochkönig', 'Erobere alle 1000 Burgen', 1000, won],
    ['r5', 'Reisender', 'Öffne fünf neue Reiche', 5, () => frontier()], ['r100', 'Weltenbummler', 'Öffne 100 neue Reiche', 100, () => frontier()], ['k1', 'Königssturz', 'Erobere den Thron eines Königs', 1, kings], ['k20', 'Schrecken der Könige', 'Erobere 20 Throne', 20, kings],
    ['s10', 'Meisterschütze', 'Hole zehnmal drei Sterne', 10, triple], ['s100', 'Sternenjäger', 'Hole hundertmal drei Sterne', 100, triple], ['c3', 'Dreifachschlag', 'Besiege drei Feinde mit einer Kugel', 3, () => save.st.combo], ['c6', 'Burgbrecher', 'Besiege sechs Feinde mit einer Kugel', 6, () => save.st.combo],
    ['one', 'Ein Schuss genügt', 'Erobere eine Burg mit einer Kugel', 1, () => save.st.one], ['last', 'In letzter Sekunde', 'Gewinne fünfmal mit der letzten Kugel', 5, () => save.st.last], ['f100', 'Ritterschreck', 'Besiege 100 Feinde', 100, () => save.st.foes], ['f2000', 'Legende', 'Besiege 2000 Feinde', 2000, () => save.st.foes],
    ['dr', 'Drachenreiter', 'Rufe dreimal den Drachen', 3, () => save.st.dragon], ['d3', 'Treuer Ritter', 'Erobere drei Tage in Folge die Tagesburg', 3, () => save.daily.streak], ['du', 'Rivalen', 'Spielt ein Duell zu zweit', 1, () => save.st.duels], ['up', 'Meisterschmied', 'Verbessere einen Ritter auf Stufe 5', 5, () => Math.max(0, ...Object.values(save.up))]
  ];
  let toasts = [], toastT = 0;
  function toast() { if (toastT || !toasts.length) return; const f = toasts.shift(); $('toast').innerHTML = `<strong></strong><span>+50 ${COIN}</span>`; $('toast').firstChild.textContent = `Erfolg: ${f[1]}`; $('toast').hidden = false; toastT = setTimeout(() => { toastT = 0; $('toast').hidden = true; toast(); }, 2600); }
  function checkFeats() { let n = 0; for (const f of FEATS) if (!save.ach.includes(f[0]) && f[4]() >= f[3]) { save.ach.push(f[0]); save.gold += 50; toasts.push(f); n++; } if (n) { store(); toast(); } }
  function buildFeats() {
    checkFeats(); $('fcount').textContent = `${save.ach.length} von ${FEATS.length} geschafft. Jeder Erfolg bringt 50 Gold. Bisher ${fmt(save.st.shots)} Kugeln verschossen und ${fmt(save.st.foes)} Feinde besiegt.`;
    $('flist').innerHTML = FEATS.map(f => { const v = Math.min(f[4](), f[3]), d = save.ach.includes(f[0]); return `<li class="${d ? 'done' : ''}"><strong>${f[1]}</strong><span>${f[2]}</span><div class="bar"><b style="width:${d ? 100 : v / f[3] * 100}%"></b></div><small>${d ? 'Geschafft' : `${fmt(v)} von ${fmt(f[3])}`}</small></li>`; }).join(''); $('code').value = ''; $('codemsg').textContent = '';
  }

  /* ---------- Spielstand mitnehmen ---------- */
  const pack = () => 'AK1.' + btoa(JSON.stringify({ s: Array.from({ length: COUNT }, (_, i) => save.stars[i] || 0).join('').replace(/0+$/, ''), g: save.gold, u: save.up, a: save.ach, t: save.st, d: save.daily }));
  function unpack(txt) { // übernimmt immer den besseren Wert, nichts geht verloren
    const m = /AK1\.([A-Za-z0-9+/=]+)/.exec(txt.replace(/\s/g, '')); if (!m) return false; let o; try { o = JSON.parse(atob(m[1])); } catch (e) { return false; }
    if (!o || typeof o.s !== 'string' || !/^[0-3]{0,1000}$/.test(o.s)) return false; const int = (v, max) => Number.isFinite(v) ? clamp(Math.floor(v), 0, max) : 0;
    [...o.s].forEach((c, i) => { if (+c > (save.stars[i] || 0)) save.stars[i] = +c; }); save.gold = Math.max(save.gold, int(o.g, 1e6)); for (const t of TYPES) { const v = Math.max(save.up[t] || 0, int(o.u && o.u[t], UPMAX)); if (v) save.up[t] = v; }
    for (const f of FEATS) if (Array.isArray(o.a) && o.a.includes(f[0]) && !save.ach.includes(f[0])) save.ach.push(f[0]); for (const k in save.st) save.st[k] = Math.max(save.st[k], int(o.t && o.t[k], 1e7));
    const d = o.d || {}; if (int(d.day, 1e5) > save.daily.day) save.daily = { day: int(d.day, 1e5), streak: int(d.streak, 1e4) }; store(); return true;
  }

  /* ---------- Ritter verbessern ---------- */
  function buildHelp() {
    $('hgold').innerHTML = `${COIN} <span>${fmt(save.gold)} Gold</span>`;
    TYPES.forEach(k => { const n = save.up[k] || 0, c = UPCOST[n], b = $('up-' + k); b.previousElementSibling.innerHTML = [...Array(UPMAX)].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); b.previousElementSibling.setAttribute('aria-label', `Stufe ${n} von ${UPMAX}`); b.innerHTML = n >= UPMAX ? 'Voll verbessert' : `Verbessern ${c} ${COIN}`; b.disabled = n >= UPMAX || save.gold < c; });
  }
  function upgrade(k) { const n = save.up[k] || 0; if (n >= UPMAX || save.gold < UPCOST[n]) return; save.gold -= UPCOST[n]; save.up[k] = n + 1; store(); Sound.play('combo', n + 1); checkFeats(); buildHelp(); }
  // Ein Reich öffnet sich, wenn im vorigen 4 von 5 Burgen erobert sind. Im offenen Reich sind alle Burgen frei.
  const NEED = 4, count = r => { let n = 0, st = 0; for (let i = r * PER; i < (r + 1) * PER; i++) if (save.stars[i]) { n++; st += save.stars[i]; } return { n, st }; };
  const frontier = () => { let r = 0; while (r < REALMS - 1 && count(r).n >= NEED) r++; return r; };
  const open = i => (i / PER | 0) <= frontier();
  function thumb(c, l) {
    const w = 360, h = 220, x = c.getContext('2d'), s = .385, t = l.theme; c.width = w; c.height = h; x.fillStyle = Art.lin(x, 0, 0, 0, h, ...t.sky); x.fillRect(0, 0, w, h); x.fillStyle = Art.rad(x, w * t.sun[0], h * .3, 90, alpha(t.sunc, 1), alpha(t.sunc, .35), alpha(t.sunc, 0)); x.fillRect(0, 0, w, h);
    x.fillStyle = Art.mix(t.mount, t.sky[2], .3); Art.line(x, [[0, 150], [50, 88], [105, 140], [170, 66], [235, 136], [300, 80], [360, 140], [360, 220], [0, 220]], true); x.fill(); x.fillStyle = t.hill; x.beginPath(); x.moveTo(0, 165); x.quadraticCurveTo(100, 130, 200, 160); x.quadraticCurveTo(290, 180, 360, 145); x.lineTo(360, 220); x.lineTo(0, 220); x.fill(); x.fillStyle = Art.lin(x, 0, 192, 0, 220, t.grass, dark(t.grass, .45)); x.fillRect(0, 192, w, 28);
    x.translate(w / 2, 193); x.scale(s, s); x.translate(-815, 0);
    for (const r of l.rooms) Art.inner(x, r, l.pal);
    for (const b of l.blocks) { x.save(); x.translate(b.x, b.shape === 'roof' ? -(b.y + b.h / 3) : -(b.y + b.h / 2)); Art.drawBlock(x, { ...b, hp: 1, max: 1 }, l.pal, 1); x.restore(); }
    for (const f of l.foes) { x.save(); x.translate(f.x, -f.y); x.scale(-FOE[f.k].s, FOE[f.k].s); Art.knight(x, { foe: true, color: l.pal.color, helm: l.pal.helm, emblem: l.pal.emblem, crown: f.k === 3, t: 1, seed: .5 }); x.restore(); }
  }
  /* Weltkarte: Schaltflächen je Reich, dahinter ein mitlaufendes Bild */
  let curR = 0, mapW = 0, mapKey = '', mapInfo = null, mapF = 0;
  function buildMap() {
    const sc = $('world'), w = sc.clientWidth, box = $('land'), lay = RealmMap.layout(w); mapW = w; mapKey = ''; mapF = frontier(); box.style.height = lay.height + 'px'; mapInfo = [];
    for (const b of box.querySelectorAll('button')) b.remove(); let total = 0; const frag = document.createDocumentFragment();
    for (let r = 0; r < REALMS; r++) {
      const c = count(r), o = r <= mapF, q = RealmMap.box(r), b = document.createElement('button'), n = document.createElement('strong'), s = document.createElement('span'); total += c.st; mapInfo.push({ open: o, won: c.n === PER });
      b.type = 'button'; b.disabled = !o; b.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px`; n.textContent = World.realm(r).name; s.textContent = o ? `${c.n} von ${PER} Burgen, ${c.st} ★` : `Reich ${r + 1}`; const d = document.createElement('div'); d.append(n, s); b.append(d); b.onclick = () => { Sound.play('click'); toRealm(r); }; frag.append(b);
    }
    box.append(frag); $('total').textContent = `${total.toLocaleString('de-DE')} von ${(COUNT * 3).toLocaleString('de-DE')} Sternen`; jump(false);
  }
  // Tipp irgendwo ins Land öffnet das Reich, nicht nur auf das Schloss
  $('land').addEventListener('click', e => { if (e.target.closest('button')) return; const q = $('land').getBoundingClientRect(), r = RealmMap.at(e.clientX - q.left, e.clientY - q.top); if (r >= 0 && r <= mapF) { Sound.play('click'); toRealm(r); } });
  function jump(smooth) { const sc = $('world'); sc.scrollTo({ top: RealmMap.box(mapF).cy - sc.clientHeight / 2, behavior: smooth && !calm.matches ? 'smooth' : 'auto' }); }
  function drawMap() {
    const sc = $('world'), c = $('mapc'), w = sc.clientWidth, h = sc.clientHeight; if (w !== mapW) { buildMap(); return; } const k = [w, h, sc.scrollTop, DPR].join(); if (k === mapKey) return; mapKey = k;
    if (c.width !== Math.round(w * DPR) || c.height !== Math.round(h * DPR)) { c.width = Math.round(w * DPR); c.height = Math.round(h * DPR); c.style.height = h + 'px'; } const x = c.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); RealmMap.draw(x, w, h, sc.scrollTop, r => mapInfo[r], mapF);
  }
  function toRealm(r) { daily = duel = null; curR = r; if (mode !== 'title') load(0, 'title'); show('realm'); }
  function buildRealm() {
    Art.trim(250); const Z = World.realm(curR), c = count(curR), box = $('castles'); box.textContent = ''; $('rname').textContent = Z.name;
    $('rinfo').textContent = curR === REALMS - 1 ? 'Das letzte Reich.' : c.n >= NEED ? 'Der Weg ins nächste Reich ist frei.' : `Erobere ${NEED} der ${PER} Burgen, um das nächste Reich zu öffnen.`;
    for (let i = curR * PER; i < (curR + 1) * PER; i++) { const l = World.level(i), b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<canvas></canvas><strong></strong><span class="stars">${starRow(save.stars[i] || 0)}</span>`; thumb(b.firstChild, l); b.querySelector('strong').textContent = l.name; b.onclick = () => play(i); box.append(b); }
  }
  function play(i) { daily = duel = null; Sound.start(); Sound.play('click'); show(null); load(i); $('hud').hidden = false; paused = false; }
  const toTitle = () => { daily = duel = null; load(0, 'title'); show('title'); };
  const on = (id, f) => $(id).addEventListener('click', () => { Sound.start(); Sound.play('click'); f(); });
  on('go', () => { const f = frontier(); let i = f * PER; while (i < (f + 1) * PER && save.stars[i]) i++; if (i >= (f + 1) * PER) show('map'); else play(i); });
  on('tomap', () => show('map')); on('tohelp', () => { back = 'title'; show('help'); }); on('mapback', toTitle); on('helpback', () => show(back)); on('pausebtn', () => show('pause')); on('resume', () => { show(null); $('hud').hidden = false; });
  on('restart', replay); on('again2', replay); on('pmap', () => daily || duel ? toTitle() : toRealm(li / PER | 0)); on('realmback', () => show('map')); on('here', () => jump(true)); on('phelp', () => { back = 'pause'; show('help'); paused = true; }); on('next', () => nextAct && nextAct()); on('again', replay); on('extra', buyExtra); on('rage', callDragon); on('eback', toTitle); on('daily', playDaily); on('toduel', () => show('duel')); on('duelgo', startDuel); on('duelback', toTitle); on('tofeats', () => show('feats')); on('featsback', toTitle);
  on('speed', () => { save.fast = !save.fast; store(); speedLabel(); }); const speedLabel = () => { $('speed').textContent = save.fast ? '2×' : '1×'; $('speed').setAttribute('aria-label', `Tempo ${save.fast ? 'doppelt' : 'normal'}`); }; speedLabel();
  on('copy', () => { const c = $('code'); c.value = pack(); c.select(); const say = t => { $('codemsg').textContent = t; }; try { navigator.clipboard.writeText(c.value).then(() => say('Code kopiert. Füge ihn auf dem anderen Gerät hier ein.'), () => say('Markiere den Code und kopiere ihn.')); } catch (e) { say('Markiere den Code und kopiere ihn.'); } });
  on('paste', () => { const t = $('code').value; if (unpack(t)) { checkFeats(); buildFeats(); $('codemsg').textContent = 'Spielstand übernommen.'; } else $('codemsg').textContent = 'Dieser Code stimmt nicht. Kopiere ihn bitte noch einmal ganz.'; }); on('emap', () => toRealm(li / PER | 0));
  const label = () => { for (const b of document.querySelectorAll('[data-s]')) { const k = b.dataset.s; b.textContent = `${k === 'sfx' ? 'Geräusche' : 'Musik'}: ${save[k] ? 'an' : 'aus'}`; b.setAttribute('aria-pressed', save[k]); } }; label();
  for (const b of document.querySelectorAll('[data-s]')) b.addEventListener('click', () => { Sound.start(); const k = b.dataset.s; save[k] = !save[k]; Sound.set(k, save[k]); Sound.play('click'); store(); label(); });
  $('list').innerHTML = TYPES.map(k => `<li><canvas width="150" height="210"></canvas><div><strong>${KNIGHTS[k].name}</strong>${KNIGHTS[k].ball}. ${KNIGHTS[k].text}<div class="upg"><span class="pips" role="img"></span><button type="button" id="up-${k}"></button></div></div></li>`).join('');
  for (const k of TYPES) $('up-' + k).addEventListener('click', () => upgrade(k));
  [...$('list').querySelectorAll('canvas')].forEach((c, i) => { const x = c.getContext('2d'), K = KNIGHTS[TYPES[i]]; x.translate(75, 198); x.scale(1.62, 1.62); Art.knight(x, { color: K.color, trim: K.trim, emblem: K.emblem, helm: K.helm, arms: 1, t: 1, seed: .5, look: 1 }); x.translate(0, -97); Art.ball(x, TYPES[i], 17, .3); });

  /* ---------- Eingabe ---------- */
  let ptr = null;
  cv.addEventListener('pointerdown', e => {
    Sound.start(); if (sheet || paused || ptr) return; const [x, y] = toWorld(e.clientX, e.clientY);
    if (phase === 'flight') { const b = ents.find(b => b.kind === 'ball' && !b.used && !b.touched); if (b) ability(b, true); return; }
    if (phase === 'ready') { const i = queue.findIndex((k, i) => i && Math.abs(k.x - x) < 26 && y > -120 && y < 12); if (i > 0) { swap(i); return; } }
    const v = view(); ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, pan: !v.wide && x > 330 ? cam.x : null }; try { cv.setPointerCapture(e.pointerId); } catch (_) { }
  });
  cv.addEventListener('pointermove', e => {
    if (!ptr || e.pointerId !== ptr.id) return; const dx = ptr.x - e.clientX, dy = e.clientY - ptr.y;
    if (ptr.pan != null) { freeCam = clamp(ptr.pan + dx / cam.z, -200, 1000); return; } if (phase !== 'ready' || paused) return;
    freeCam = null; key.on = false; const R = clamp(Math.min(W, H) * .34, 110, 230), l = Math.hypot(dx, dy), was = aim ? aim.p : 0; aim = { a: clamp(Math.atan2(dy, Math.max(dx, 1)), -.12, 1.45), p: clamp(l / R, 0, 1) }; if (Math.abs(aim.p - was) > .02) Sound.play('creak', aim.p);
  });
  const up = e => { if (!ptr || e.pointerId !== ptr.id) return; ptr = null; if (aim && e.type === 'pointerup' && aim.p > .15) fire(aim.a, aim.p); else aim = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (sheet === 'pause') $('resume').click(); else if (!sheet) show('pause'); else if (sheet === 'help') $('helpback').click(); else if (sheet === 'realm') $('realmback').click(); else if (sheet === 'map') $('mapback').click(); else if (sheet === 'feats') $('featsback').click(); else if (sheet === 'duel') $('duelback').click(); return; } if (sheet || paused) return;
    const A = { ArrowUp: ['a', .025], ArrowDown: ['a', -.025], ArrowRight: ['p', .015], ArrowLeft: ['p', -.015] }[e.key];
    if (A) { key.on = true; key[A[0]] = clamp(key[A[0]] + A[1], A[0] === 'a' ? -.1 : .2, A[0] === 'a' ? 1.45 : 1); e.preventDefault(); }
    else if ((e.key === ' ' || e.key === 'Enter') && !(document.activeElement && document.activeElement.classList.contains('chip') && e.key === 'Enter')) { e.preventDefault(); if (e.repeat) return; if (phase === 'ready') { if (key.on) fire(key.a, key.p); else key.on = true; } else if (phase === 'flight') { const b = ents.find(b => b.kind === 'ball' && !b.used && !b.touched); if (b) ability(b, true); } }
    else if (e.key === 'd') callDragon();
    else if (/^[2-7]$/.test(e.key)) swap(+e.key - 1);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Sound.suspend(); if (!sheet && mode === 'play') show('pause'); } else Sound.resume(); });

  /* ---------- Schleife ---------- */
  function size() { W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; DPR = Math.min(devicePixelRatio || 1, 2); cv.width = W * DPR; cv.height = H * DPR; vign = g.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .45, W / 2, H * .5, Math.max(W, H) * .75); vign.addColorStop(0, 'rgba(20,5,30,0)'); vign.addColorStop(1, 'rgba(20,5,30,.42)'); }
  let lastT = 0, acc = 0;
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t;
    if (!paused && !window.AK_MANUAL) { if (slowT > 0) { slowT -= dt; if (slowT <= 0) slow = 1; } acc += dt * (save.fast && mode !== 'title' ? 2 : 1); while (acc >= H0) { acc -= H0; step(H0 * slow); } }
    if (window.AK_FAST) return; if (sheet === 'map') { drawMap(); return; }
    camera(dt); draw();
  }
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  // Kleine Schnittstelle zum Testen: AK.load(3); AK.fire(0.7, 0.6)
  window.AK = { callDragon, get save() { return save; }, pack, unpack, use: l => { World.cache.clear(); World.cache.set(l.pal.id, l); }, realm: r => toRealm(r), load: i => { show(null); load(i); $('hud').hidden = false; }, fire, swap, step: n => { while (n--) step(H0); }, tap: () => { const b = ents.find(b => b.kind === 'ball' && !b.used && !b.touched); if (b) ability(b, true); }, show, get s() { return { mode, phase, foes: foes().length, blocks: ents.filter(e => e.kind === 'block').length, queue: queue.map(q => q.type), score, L, cam, ents }; } };
  const boot = d => { load(0, 'title'); const v = view(); cam.z = v.z; cam.x = 385; show('title'); if (d && d.lvl != null && open(d.lvl)) { load(d.lvl); show('pause'); $('hud').hidden = false; } requestAnimationFrame(frame); };
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => mode === 'title' ? {} : { lvl: li }); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
