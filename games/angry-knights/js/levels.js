/* Ritter, Welten und Burgen.
   Neue Burg bauen: unten in LEVELS einen Eintrag kopieren. x = Mitte, y = Höhe über dem Boden. */
const KNIGHTS = {
  fire:  { helm: 0, name: 'Roter Ritter',   ball: 'Feuerkugel',  color: '#d8262f', trim: '#ffcf4d', emblem: 'sun',   text: 'Explodiert und setzt Holz in Brand.' },
  ice:   { helm: 3, name: 'Blauer Ritter',  ball: 'Eiskugel',    color: '#2478dc', trim: '#e6f4ff', emblem: 'drop',  text: 'Friert alles ein und lässt es zersplittern.' },
  bolt:  { helm: 2, name: 'Gelber Ritter',  ball: 'Blitzkugel',  color: '#f2b90f', trim: '#7a3d00', emblem: 'bolt',  text: 'Blitze springen von Feind zu Feind.' },
  split: { helm: 0, name: 'Grüner Ritter',  ball: 'Drillingskugel', color: '#3a9a3c', trim: '#ffe07a', emblem: 'star', text: 'Teilt sich in drei Kugeln.' },
  void:  { helm: 3, name: 'Lila Ritter',    ball: 'Wirbelkugel', color: '#8436d6', trim: '#ffd66b', emblem: 'ring',  text: 'Saugt alles in der Nähe an.' },
  iron:  { helm: 1, name: 'Schwarzer Ritter', ball: 'Eisenkugel', color: '#39404e', trim: '#e2e8f1', emblem: 'cross', text: 'Bricht durch Stein. Tippen: Sturzflug.' },
  acid:  { helm: 2, name: 'Türkiser Ritter', ball: 'Säurekugel', color: '#12a08c', trim: '#d8ff6a', emblem: 'drop', text: 'Zerfrisst Mauern und Feinde, sogar Eisen.' },
  drill: { helm: 3, name: 'Brauner Ritter', ball: 'Bohrkugel', color: '#94602c', trim: '#ffd27a', emblem: 'diamond', text: 'Bohrt sich quer durch die Burg.' },
  cluster: { helm: 1, name: 'Oranger Ritter', ball: 'Streukugel', color: '#ee7a14', trim: '#4a1a10', emblem: 'star', text: 'Verstreut fünf kleine Bomben.' },
  storm: { helm: 0, name: 'Weißer Ritter', ball: 'Sturmkugel', color: '#e6ebf2', trim: '#4aa3d8', emblem: 'ring', text: 'Ein Wirbelsturm zieht durch die Burg.' }
};

const LEVELS = []; let buildCastle;
{
  const build = f => {
    const out = { blocks: [], foes: [], barrels: [], rooms: [] };
    let n = 1;
    const P = (x, y, w, h, mat, o) => { out.blocks.push({ x, y, w, h, mat, v: n++ % 6, ...o }); return y + h; };
    const foe = (x, y, k = 1) => out.foes.push({ x, y, k });
    const keg = (x, y) => out.barrels.push({ x, y });
    // Stockwerk: zwei Pfeiler + Decke, innen Platz für einen Feind
    const room = (x, y, w, h, m, b = 'wood') => { out.rooms.push({ x, y, w: w - 40, h, mat: m, at: out.blocks.length }); P(x - w / 2 + 14, y, 28, h, m); P(x + w / 2 - 14, y, 28, h, m); return P(x, y + h, w + 8, 20, b); };
    const tower = (x, y, w, h, m, b, foes) => { for (const k of foes) { if (k === 'keg') keg(x, y); else if (k) foe(x, y, k); y = room(x, y, w, h, m, b); } return y; };
    const crown = (x, y, w, m) => { const c = Math.max(2, Math.floor((w + 14) / 38)); for (let i = 0; i < c; i++) P(x - w / 2 + 11 + (w - 22) * i / (c - 1), y, 22, 22, m); return y + 22; };
    const roof = (x, y, w, h) => P(x, y, w, h, 'wood', { shape: 'roof', flag: 1 });
    const wall = (x, y, w, rows, m, h = 46) => { for (let i = 0; i < rows; i++) y = P(x, y, w, h, m, { win: w >= 34 && i % 2 }); return y; };
    f({ P, foe, keg, room, tower, crown, roof, wall });
    return out;
  };
  buildCastle = build;
  const add = (name, lord, team, par, pal, theme, f) => LEVELS.push({ name, lord, team, par, pal: { id: LEVELS.length, ...pal }, theme, ...build(f) });

  add('Burg Birkenfels', 'Die Orangen Wächter', ['fire', 'iron', 'bolt'], 2,
    { color: '#e8731a', stone: '#c9b592', roof: '#d2552a', emblem: 'sun', helm: 2 },
    { sky: ['#2f8fe0', '#7cc6f2', '#fdeec6'], sun: [.8, .2, .05], sunc: '#ffe08a', cloud: '#ffffff', mount: '#6f8fc4', hill: '#6fae4a', leaf: '#4f9a3c', soil: '#8a5a34', grass: '#6dbb3a', flower: ['#ffffff', '#ff7b8f', '#ffd23f'] },
    ({ foe, tower, crown, roof, wall }) => {
      roof(610, tower(610, 0, 104, 84, 'wood', 'wood', [1, 0]), 116, 74);
      crown(705, wall(705, 0, 48, 3, 'stone'), 48, 'stone');
      const t = tower(820, 0, 140, 88, 'stone', 'wood', [1, 0]); foe(820, t, 1); crown(820, t, 150, 'stone');
      crown(930, wall(930, 0, 48, 3, 'stone'), 48, 'stone');
    });

  add('Burg Rabenstein', 'Die Purpurgarde', ['ice', 'fire', 'iron', 'bolt'], 3,
    { color: '#a3278f', stone: '#a7a3b4', roof: '#6b2f8f', emblem: 'moon', helm: 1 },
    { sky: ['#4a3a8c', '#c6628f', '#ffc98a'], sun: [.7, .62, .07], sunc: '#ffb45a', cloud: '#ffd3c2', mount: '#7a5a9c', hill: '#5c7a4a', leaf: '#c4632e', soil: '#6d452f', grass: '#8a9a3c', flower: ['#ffb13d', '#e8552d'], weather: 'leaves' },
    ({ foe, tower, crown, roof, wall, P }) => {
      roof(590, tower(590, 0, 100, 82, 'stone', 'wood', [1, 1, 'keg']), 114, 80);
      const a = wall(690, 0, 60, 3, 'stone'); foe(690, a, 1); 
      const t = tower(810, 0, 150, 92, 'stone', 'wood', [1, 1]); crown(810, t, 158, 'stone');
      const b = wall(930, 0, 60, 3, 'stone'); crown(930, b, 60, 'stone');
      roof(1030, tower(1030, 0, 100, 82, 'wood', 'wood', [1, 'keg']), 114, 80);
    });

  add('Wüstenfeste Al-Karak', 'Die Sandlöwen', ['bolt', 'iron', 'fire', 'void'], 3,
    { color: '#1f9a93', stone: '#e3bd7c', roof: '#1f9a93', emblem: 'sun', helm: 3 },
    { sky: ['#2aa0d8', '#8fdcec', '#fff0c0'], sun: [.24, .22, .06], sunc: '#fff0a0', cloud: '#ffffff', mount: '#d49a68', hill: '#e2b368', leaf: '#4f9a4a', soil: '#b9803f', grass: '#eac273', tree: 'palm', snow: 0, roofFar: '#1f9a93', weather: 'dust' },
    ({ foe, keg, tower, crown, roof, wall, P }) => {
      const a = wall(570, 0, 70, 4, 'stone'); crown(570, a, 74, 'stone');
      const b = tower(690, 0, 130, 86, 'stone', 'wood', ['keg', 1]); foe(690, b, 1); crown(690, b, 138, 'stone');
      const t = tower(850, 0, 150, 92, 'stone', 'stone', [2, 1, 1]); roof(850, t, 170, 96);
      const c = tower(1000, 0, 120, 86, 'stone', 'wood', [1, 'keg']); foe(1000, c, 1); crown(1000, c, 128, 'stone');
    });

  add('Eisburg Frosthall', 'Die Winterwölfe', ['fire', 'void', 'bolt', 'iron'], 3,
    { color: '#3d6fd0', stone: '#b8d2e6', roof: '#35538f', emblem: 'star', helm: 1 },
    { sky: ['#5b7fc0', '#a8c8ea', '#f3f0f7'], sun: [.75, .3, .05], sunc: '#fff6e0', cloud: '#f7fbff', mount: '#7f9ccc', hill: '#c9dcf0', leaf: '#3f6f73', soil: '#7288a6', grass: '#f0f7ff', tree: 'pine', roofFar: '#4a5f9a', weather: 'snow' },
    ({ foe, tower, crown, roof, wall, P }) => {
      roof(570, tower(570, 0, 100, 80, 'wood', 'wood', [1, 0]), 112, 78);
      const t = tower(700, 0, 130, 86, 'stone', 'stone', [2, 2, 1]); crown(700, t, 138, 'stone');
      const a = wall(810, 0, 62, 4, 'stone'); foe(810, a, 1);
      const u = tower(925, 0, 130, 86, 'stone', 'wood', [2, 1, 1]); roof(925, u, 146, 100);
      crown(1035, wall(1035, 0, 60, 5, 'stone'), 62, 'stone');
    });

  add('Zwergenbollwerk', 'Die Eisenbärte', ['iron', 'void', 'bolt', 'iron', 'fire'], 4,
    { color: '#b5452a', stone: '#8f8578', roof: '#7c3a22', emblem: 'axe', helm: 2 },
    { sky: ['#256b8a', '#7bbda6', '#f6e7a8'], sun: [.5, .35, .06], sunc: '#fff2a6', cloud: '#f4fbe8', mount: '#5a7f8c', hill: '#3f7a4c', leaf: '#2c6540', soil: '#5f4632', grass: '#4f9a45', tree: 'pine', flower: ['#ffffff', '#b8a2ff'] },
    ({ foe, keg, tower, crown, roof, wall, P }) => {
      crown(560, wall(560, 0, 56, 3, 'iron', 48), 60, 'stone');
      const t = tower(670, 0, 130, 86, 'iron', 'stone', [2, 2, 1]); foe(670, t, 1); crown(670, t, 138, 'stone');
      const m = tower(835, 0, 170, 96, 'stone', 'iron', ['keg', 2]); roof(835, tower(835, m, 116, 80, 'wood', 'wood', [1]), 130, 84);
      const u = tower(1000, 0, 130, 86, 'iron', 'stone', [2, 1, 1]); crown(1000, u, 138, 'stone');
    });

  add('Mondscheinburg', 'Die Nachtgarde', ['bolt', 'void', 'fire', 'iron'], 3,
    { color: '#5a4fd0', stone: '#8089b5', roof: '#3a357f', emblem: 'moon', helm: 3, glow: '#ffc65a' },
    { sky: ['#0d1238', '#2a2f74', '#7a63a8'], sun: [.72, .24, .065], sunc: '#cfd8ff', cloud: '#8a8cc4', mount: '#38407f', hill: '#2a4a5c', leaf: '#1f4350', soil: '#33304f', grass: '#3f7a6a', tree: 'pine', stars: 1, roofFar: '#4a3a80', weather: 'fireflies' },
    ({ foe, keg, tower, crown, roof, wall, P }) => {
      roof(575, tower(575, 0, 104, 84, 'stone', 'wood', [1, 0, 1]), 118, 92);
      const a = wall(680, 0, 60, 3, 'stone'); foe(680, a, 1);
      const t = tower(805, 0, 160, 92, 'stone', 'stone', [2, 'keg', 1]); roof(805, t, 176, 104);
      const b = wall(925, 0, 60, 3, 'stone'); foe(925, b, 1);
      roof(1030, tower(1030, 0, 104, 84, 'stone', 'wood', [1, 0, 1]), 118, 92);
    });

  add('Schwarze Zitadelle', 'Die Aschekrieger', ['bolt', 'iron', 'void', 'bolt', 'fire'], 4,
    { color: '#e04a12', stone: '#6d6470', roof: '#8f2418', emblem: 'bolt', helm: 1, glow: '#ff7a1f' },
    { sky: ['#2a0f1f', '#8a2a22', '#ff9a4a'], sun: [.66, .6, .08], sunc: '#ff8a3a', cloud: '#7a3a3a', mount: '#5a2630', hill: '#4a2f36', leaf: '#3a2026', soil: '#40262a', grass: '#6b4a44', tree: 'dead', snow: 0, weather: 'embers' },
    ({ foe, keg, tower, crown, roof, wall, P }) => {
      crown(555, wall(555, 0, 60, 4, 'stone'), 64, 'iron');
      const t = tower(665, 0, 124, 86, 'stone', 'iron', [1, 'keg', 1]); roof(665, t, 138, 90);
      const m = tower(825, 0, 160, 92, 'iron', 'stone', [2, 'keg', 1]); foe(790, m, 1); foe(860, m, 1); crown(825, m, 170, 'stone');
      const u = tower(985, 0, 124, 86, 'stone', 'iron', [1, 1, 1]); roof(985, u, 138, 90);
      crown(1090, wall(1090, 0, 56, 4, 'stone'), 60, 'iron');
    });

  add('Thron des Schwarzen Königs', 'Der Schwarze König', ['fire', 'ice', 'iron', 'bolt', 'void'], 4,
    { color: '#b3122e', stone: '#8d8798', roof: '#2b2433', emblem: 'cross', helm: 0, glow: '#ffb03a' },
    { sky: ['#1c1a4a', '#7a3a86', '#ff9f7a'], sun: [.55, .5, .09], sunc: '#ffc07a', cloud: '#c07aa0', mount: '#4d3a7a', hill: '#4a4f6a', leaf: '#3b4468', soil: '#4a3444', grass: '#6a7a5a', tree: 'pine', stars: 1, roofFar: '#7a1f3a', weather: 'embers' },
    ({ foe, keg, tower, crown, roof, wall, P }) => {
      roof(560, tower(560, 0, 104, 84, 'stone', 'wood', [2, 1]), 118, 90);
      crown(660, wall(660, 0, 56, 4, 'stone'), 60, 'stone');
      const m = tower(815, 0, 200, 94, 'stone', 'stone', [2, 'keg']);
      const k = tower(815, m, 140, 100, 'iron', 'iron', [3]); roof(815, k, 160, 110);
      foe(738, m, 2); foe(892, m, 2);
      crown(970, wall(970, 0, 56, 4, 'stone'), 60, 'stone');
      roof(1075, tower(1075, 0, 104, 84, 'stone', 'wood', [1, 2]), 118, 90);
    });

  /* ===== Kapitel 2 und 3 ===== */
  // Kurzform für Landschaften: Himmel, Sonne [x, y, Größe], Farben
  const land = (sky, sun, sunc, mount, hill, leaf, soil, grass, more) => ({ sky, sun, sunc, cloud: Art.lite(sky[1], .55), mount, hill, leaf, soil, grass, ...more });

  add('Moorburg Nebelgrund', 'Die Sumpfwächter', ['fire', 'iron', 'bolt', 'void'], 3,
    { color: '#6f9a1f', stone: '#8d9a82', roof: '#4a6a3a', emblem: 'drop', helm: 2, glow: '#d8ff8a' },
    land(['#3f6a66', '#8fb3a0', '#e3e8c4'], [.3, .4, .06], '#f4ffd0', '#5d7f7c', '#4f6f4a', '#3f5a34', '#3d3a2a', '#6f8a3f', { tree: 'dead', snow: 0, weather: 'fireflies' }),
    ({ foe, keg, tower, crown, roof, wall }) => {
      crown(560, wall(560, 0, 60, 4, 'stone'), 64, 'stone');
      const a = tower(680, 0, 130, 86, 'stone', 'iron', [2, 1]); foe(680, a, 1); crown(680, a, 138, 'stone');
      roof(830, tower(830, 0, 120, 84, 'stone', 'wood', ['keg', 1, 1]), 136, 96);
      const b = tower(980, 0, 130, 86, 'stone', 'iron', [1, 2]); crown(980, b, 138, 'stone');
    });

  add('Kirschblütenschloss', 'Die Blütenklingen', ['bolt', 'fire', 'void', 'iron', 'bolt'], 4,
    { color: '#d23a6a', stone: '#e8dcd6', roof: '#3b3f63', emblem: 'star', helm: 3 },
    land(['#6fb0e6', '#f6bfd2', '#fff1e6'], [.68, .3, .06], '#fff3d8', '#9a8fc0', '#8fb56a', '#f08fb0', '#7a5040', '#86b84f', { flower: ['#ffc2d8', '#ffffff'], weather: 'leaves' }),
    ({ foe, tower, crown, roof, wall }) => {
      roof(570, tower(570, 0, 110, 84, 'wood', 'wood', [1, 1]), 150, 60);
      const m = tower(740, 0, 180, 92, 'stone', 'stone', [2, 1]); roof(740, tower(740, m, 120, 82, 'wood', 'wood', [1]), 170, 74);
      const w = wall(880, 0, 60, 5, 'stone'); foe(880, w, 1);
      roof(1000, tower(1000, 0, 116, 84, 'stone', 'wood', [2, 1, 1]), 160, 70);
    });

  add('Klippenfeste Sturmkap', 'Die Seedrachen', ['iron', 'void', 'fire', 'bolt'], 3,
    { color: '#1779a8', stone: '#a8b5bd', roof: '#1f4f78', emblem: 'drop', helm: 1 },
    land(['#24486e', '#5f93b0', '#d3e4dd'], [.8, .35, .05], '#f2f8e8', '#4d6f88', '#4f7f7a', '#2f5f5a', '#4a4d52', '#6a9a6a', { tree: 'pine' }),
    ({ foe, keg, tower, crown, roof, wall }) => {
      const a = tower(580, 0, 124, 86, 'iron', 'stone', [1, 2]); crown(580, a, 132, 'stone');
      const w = wall(695, 0, 64, 3, 'stone'); foe(695, w, 2);
      roof(815, tower(815, 0, 130, 88, 'stone', 'stone', ['keg', 1, 1, 1]), 150, 90);
      const v = wall(935, 0, 64, 3, 'stone'); foe(935, v, 2);
      crown(1050, tower(1050, 0, 124, 86, 'iron', 'stone', [1, 1]), 132, 'stone');
    });

  add('Tempel der Sonne', 'Die Goldmasken', ['fire', 'bolt', 'iron', 'void'], 3,
    { color: '#c8861a', stone: '#d8b070', roof: '#b8432a', emblem: 'sun', helm: 0, glow: '#ffd45a' },
    land(['#1f8a8f', '#8fd0a0', '#fff0b0'], [.55, .28, .07], '#fff0a0', '#6f9a7a', '#4f8f4a', '#2f7a3f', '#7a5230', '#6fae44', { tree: 'palm', snow: 0, flower: ['#ff7a4a', '#ffd23f'] }),
    ({ foe, tower, crown, roof, wall, P }) => {
      // Stufenpyramide
      const y1 = P(815, 0, 520, 40, 'stone'), a = tower(620, y1, 110, 84, 'stone', 'stone', [2]); foe(620, a, 1);
      const b = tower(1010, y1, 110, 84, 'stone', 'stone', [2]); foe(1010, b, 1);
      const l = tower(745, y1, 124, 84, 'stone', 'stone', [1, 1]), r = tower(885, y1, 124, 84, 'stone', 'stone', [1, 1]);
      const t = P(815, Math.max(l, r), 270, 22, 'stone'); roof(815, tower(815, t, 120, 84, 'iron', 'iron', [2]), 150, 80);
    });

  add('Canyonburg Rotfels', 'Die Geierreiter', ['void', 'iron', 'fire', 'bolt'], 3,
    { color: '#8a3a1a', stone: '#c9744a', roof: '#6a2a1a', emblem: 'axe', helm: 2 },
    land(['#2f6fb8', '#f0a878', '#ffe0a8'], [.2, .3, .055], '#ffeaa8', '#c0603a', '#d08a50', '#7a8a3a', '#9a4a28', '#d8985a', { snow: 0, tree: 'dead', weather: 'dust' }),
    ({ foe, keg, tower, crown, roof, wall, P }) => {
      // Zwei Türme mit Brücke
      const a = tower(610, 0, 130, 88, 'stone', 'stone', [2, 1]), b = tower(890, 0, 130, 88, 'stone', 'stone', [2, 1]);
      const w = wall(750, 0, 70, 4, 'stone', 54); P(750, a, 420, 22, 'iron'); foe(750, w + 22, 1);
      foe(690, a + 22, 1); foe(810, a + 22, 1); roof(610, tower(610, a + 22, 100, 80, 'wood', 'wood', ['keg']), 116, 76); roof(890, tower(890, a + 22, 100, 80, 'wood', 'wood', [1]), 116, 76);
      crown(1030, wall(1030, 0, 60, 5, 'stone'), 64, 'iron');
    });

  add('Geisterburg Fahlheim', 'Die Vergessenen', ['ice', 'bolt', 'void', 'fire', 'iron'], 4,
    { color: '#3fae9a', stone: '#93a5a8', roof: '#2a4a55', emblem: 'moon', helm: 0, glow: '#8affd8' },
    land(['#0b2230', '#1f5a5f', '#7fc0a0'], [.32, .26, .07], '#c8ffe8', '#1f4a55', '#24504a', '#1a3a3a', '#25303a', '#3f7a68', { tree: 'dead', stars: 1, weather: 'fireflies' }),
    ({ foe, tower, crown, roof, wall }) => {
      roof(565, tower(565, 0, 100, 82, 'stone', 'stone', [1, 1, 1]), 114, 100);
      const w = wall(665, 0, 60, 4, 'stone'); foe(665, w, 1);
      roof(790, tower(790, 0, 140, 90, 'stone', 'iron', [2, 1, 2]), 160, 110);
      const v = wall(915, 0, 60, 4, 'stone'); foe(915, v, 1);
      roof(1015, tower(1015, 0, 100, 82, 'stone', 'stone', [1, 1, 1]), 114, 100);
    });

  add('Drachenhort', 'Die Schuppenritter', ['iron', 'void', 'bolt', 'fire', 'bolt', 'iron'], 5,
    { color: '#2f9a4a', stone: '#7a6a62', roof: '#2f5a3a', emblem: 'ring', helm: 1, glow: '#ffb03a' },
    land(['#40203a', '#b04a3a', '#ffd070'], [.42, .5, .08], '#ffd070', '#6a3a3f', '#5a5038', '#6a6a2a', '#4a3028', '#8a7a3a', { snow: 0, tree: 'pine', weather: 'embers' }),
    ({ foe, keg, tower, crown, roof, wall }) => {
      crown(555, wall(555, 0, 62, 5, 'iron'), 66, 'stone');
      const a = tower(670, 0, 130, 88, 'iron', 'iron', [2, 1]); foe(670, a, 1); crown(670, a, 138, 'iron');
      roof(825, tower(825, 0, 140, 90, 'stone', 'iron', ['keg', 2, 1]), 160, 100);
      const b = tower(980, 0, 130, 88, 'iron', 'iron', [2, 1]); foe(980, b, 1); crown(980, b, 138, 'iron');
    });

  add('Festung des Eisernen Fürsten', 'Der Eiserne Fürst', ['iron', 'bolt', 'void', 'fire', 'iron'], 4,
    { color: '#4a5f7a', stone: '#8a94a3', roof: '#36404f', emblem: 'axe', helm: 0, glow: '#ffb45a' },
    land(['#1f2a44', '#5a6a8a', '#e8b898'], [.6, .5, .08], '#ffd8a8', '#3f4a66', '#46566a', '#34485a', '#38404a', '#61775f', { tree: 'pine', weather: 'snow' }),
    ({ foe, keg, tower, crown, roof, wall }) => {
      roof(565, tower(565, 0, 106, 84, 'iron', 'stone', [2, 1]), 120, 84);
      crown(665, wall(665, 0, 58, 4, 'iron'), 62, 'iron');
      const m = tower(815, 0, 190, 94, 'iron', 'iron', ['keg', 2]); roof(815, tower(815, m, 140, 100, 'iron', 'iron', [3]), 160, 100); foe(742, m, 1); foe(888, m, 1);
      crown(965, wall(965, 0, 58, 4, 'iron'), 62, 'iron');
      roof(1065, tower(1065, 0, 106, 84, 'iron', 'stone', [2, 1]), 120, 84);
    });

  add('Kristallpalast', 'Die Prismengarde', ['void', 'iron', 'bolt', 'void', 'fire'], 4,
    { color: '#b04ad0', stone: '#c3b4e4', roof: '#7a4ac0', emblem: 'diamond', helm: 3, glow: '#ffb0ff' },
    land(['#2a2060', '#8a5ac0', '#ffc8e8'], [.25, .3, .06], '#ffe0ff', '#6a50a8', '#7a68b0', '#5a48a0', '#443866', '#9a86d0', { tree: 'pine', stars: 1 }),
    ({ foe, tower, crown, roof, wall }) => {
      roof(570, tower(570, 0, 100, 84, 'stone', 'stone', [2, 1]), 110, 130);
      roof(700, tower(700, 0, 110, 84, 'stone', 'stone', [1, 1, 1]), 122, 130);
      roof(840, tower(840, 0, 120, 86, 'stone', 'iron', ['keg', 2, 1]), 134, 140);
      roof(980, tower(980, 0, 110, 84, 'stone', 'stone', [1, 0, 1]), 122, 130);
    });

  add('Wolkenburg Hochwacht', 'Die Himmelswache', ['iron', 'bolt', 'void', 'fire', 'iron'], 4,
    { color: '#2f8fd8', stone: '#e6e2d6', roof: '#d8a02a', emblem: 'star', helm: 3 },
    land(['#1f6fc8', '#8fd0f8', '#fff8e8'], [.5, .2, .05], '#fff4c0', '#a8c0e0', '#a8d0a0', '#6fb08a', '#8a7a68', '#9ad07a', { flower: ['#ffffff', '#ffe37a'] }),
    ({ foe, tower, crown, roof, wall }) => {
      const a = wall(580, 0, 80, 6, 'stone'); foe(580, a, 2);
      const b = tower(710, 0, 124, 86, 'stone', 'stone', [1, 1, 2]); crown(710, b, 132, 'stone');
      roof(855, tower(855, 0, 124, 86, 'stone', 'stone', [2, 1, 1, 1]), 142, 100);
      const c = wall(985, 0, 80, 6, 'stone'); foe(985, c, 2);
    });

  add('Pestturm Rattenloch', 'Die Rattenritter', ['void', 'fire', 'ice', 'bolt'], 3,
    { color: '#8a8a1f', stone: '#8a8670', roof: '#54503a', emblem: 'ring', helm: 2, glow: '#e8ff5a' },
    land(['#3a4a2a', '#8a8f4a', '#e8d88a'], [.75, .45, .07], '#f8f0a0', '#5f6a48', '#5a6038', '#4a4f28', '#3f3826', '#7a7a38', { tree: 'dead', snow: 0, weather: 'dust' }),
    ({ foe, keg, tower, crown, roof, wall }) => {
      const a = tower(590, 0, 130, 84, 'wood', 'iron', [2, 'keg']); foe(590, a, 2); crown(590, a, 138, 'stone');
      crown(700, wall(700, 0, 58, 5, 'stone'), 62, 'stone');
      const b = tower(820, 0, 150, 88, 'stone', 'iron', [2, 2, 1]); foe(820, b, 1); crown(820, b, 158, 'stone');
      const c = tower(985, 0, 130, 84, 'wood', 'iron', ['keg', 2]); foe(985, c, 1); crown(985, c, 138, 'stone');
    });

  add('Nordlichtfeste', 'Die Polarbären', ['void', 'iron', 'bolt', 'fire', 'iron'], 4,
    { color: '#e8edf5', stone: '#9ab8cc', roof: '#2f6a7a', emblem: 'star', helm: 1, glow: '#ffd070' },
    land(['#071a3a', '#1f7a7a', '#a8f0c0'], [.82, .2, .05], '#e0fff0', '#2f5a7a', '#a8c8d8', '#2f5f68', '#4a6078', '#dcecf5', { tree: 'pine', stars: 1, weather: 'snow' }),
    ({ foe, tower, crown, roof, wall }) => {
      roof(570, tower(570, 0, 112, 86, 'iron', 'stone', [2, 2]), 128, 90);
      const w = wall(680, 0, 64, 4, 'iron'); foe(680, w, 1);
      roof(815, tower(815, 0, 140, 90, 'stone', 'iron', [2, 1, 1]), 160, 110);
      const v = wall(950, 0, 64, 4, 'iron'); foe(950, v, 1);
      roof(1060, tower(1060, 0, 112, 86, 'iron', 'stone', [1, 2]), 128, 90);
    });

  add('Gewitterzinne', 'Die Donnerfäuste', ['iron', 'void', 'bolt', 'fire'], 3,
    { color: '#e0b01a', stone: '#747a90', roof: '#3a3f58', emblem: 'bolt', helm: 3, glow: '#fff08a' },
    land(['#141a30', '#3f4a6a', '#9aa0b0'], [.35, .3, .05], '#e8ecff', '#2f3850', '#3a4a50', '#2a3a40', '#2f323f', '#4f6a58', { tree: 'pine', snow: 0 }),
    ({ foe, keg, tower, crown, roof, wall, P }) => {
      const a = tower(620, 0, 140, 88, 'iron', 'iron', [2, 1, 2]); crown(620, a, 148, 'iron');
      const b = tower(780, 0, 130, 88, 'stone', 'iron', ['keg', 2]); foe(780, b, 2); crown(780, b, 138, 'iron');
      const c = tower(940, 0, 140, 88, 'iron', 'iron', [2, 1, 2]); crown(940, c, 148, 'iron');
    });

  add('Vulkanschmiede', 'Die Glutschmiede', ['ice', 'iron', 'bolt', 'void', 'fire', 'iron'], 5,
    { color: '#f06a1a', stone: '#5f5358', roof: '#c0301a', emblem: 'axe', helm: 0, glow: '#ff6a1f' },
    land(['#1a0a14', '#6a1a1a', '#ff7a2a'], [.5, .62, .09], '#ff7a2a', '#3f1a20', '#3a2428', '#2a181c', '#301a1e', '#5a3830', { tree: 'dead', snow: 0, weather: 'embers' }),
    ({ foe, keg, tower, crown, roof, wall }) => {
      roof(565, tower(565, 0, 112, 86, 'iron', 'iron', [2, 1]), 126, 84);
      crown(672, wall(672, 0, 62, 5, 'iron'), 66, 'iron');
      const m = tower(805, 0, 160, 92, 'iron', 'iron', [2, 'keg', 2]); foe(805, m, 1); crown(805, m, 168, 'iron');
      crown(938, wall(938, 0, 62, 5, 'iron'), 66, 'iron');
      roof(1045, tower(1045, 0, 112, 86, 'iron', 'iron', [2, 1]), 126, 84);
    });

  add('Tor der Schatten', 'Die Letzte Wache', ['bolt', 'iron', 'void', 'bolt', 'fire', 'iron'], 5,
    { color: '#6a2a9a', stone: '#6f6880', roof: '#2a1f3f', emblem: 'moon', helm: 1, glow: '#d08aff' },
    land(['#0a0818', '#3a1f5a', '#c05a8a'], [.68, .34, .08], '#ffc0e8', '#2a1f48', '#30284a', '#221a3a', '#261f33', '#4f4a68', { tree: 'dead', stars: 1, weather: 'embers' }),
    ({ foe, tower, crown, roof, wall, P }) => {
      const a = tower(590, 0, 140, 90, 'iron', 'iron', [2, 1, 1]); roof(590, a, 160, 110);
      const w = tower(740, 0, 124, 88, 'stone', 'iron', [2, 1]); foe(740, w, 1); crown(740, w, 132, 'iron');
      const v = tower(885, 0, 124, 88, 'stone', 'iron', ['keg', 2]); foe(885, v, 1); crown(885, v, 132, 'iron');
      const b = tower(1035, 0, 140, 90, 'iron', 'iron', [1, 1, 2]); roof(1035, b, 160, 110);
    });

  add('Die letzte Krone', 'Der Hochkönig und seine Fürsten', ['fire', 'iron', 'bolt', 'void', 'ice', 'iron'], 5,
    { color: '#c01a2a', stone: '#9a8f9f', roof: '#c8921f', emblem: 'cross', helm: 0, glow: '#ffd05a' },
    land(['#120a2a', '#7a1f4a', '#ffb05a'], [.5, .42, .11], '#ffd890', '#3f1f48', '#4a3048', '#3a2440', '#38202f', '#7a5a4a', { tree: 'pine', stars: 1, snow: 0, weather: 'embers' }),
    ({ foe, keg, tower, crown, roof, wall }) => {
      roof(570, tower(570, 0, 130, 102, 'iron', 'stone', [3, 1]), 146, 90);
      crown(685, wall(685, 0, 60, 5, 'iron'), 64, 'iron');
      const m = tower(830, 0, 190, 96, 'iron', 'iron', [2, 'keg']); foe(757, m, 2); foe(903, m, 2);
      roof(830, tower(830, m, 140, 104, 'iron', 'iron', [3]), 164, 120);
      crown(975, wall(975, 0, 60, 5, 'iron'), 64, 'iron');
      roof(1090, tower(1090, 0, 130, 102, 'iron', 'stone', [3, 1]), 146, 90);
    });
}
