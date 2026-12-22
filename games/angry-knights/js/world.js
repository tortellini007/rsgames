/* Die Welt: 200 Reiche mit je 5 Burgen = 1000 Burgen.
   Die ersten 24 stehen handgebaut in levels.js, alle weiteren baut make(i) fest nach ihrer Nummer:
   dieselbe Nummer ergibt immer dieselbe Burg. TUNE (tune.js) legt je Burg die geprüfte Kugelzahl fest. */
const REALMS = 200, PER = 5, COUNT = REALMS * PER;
const World = (() => {
  const { rng, mix, lite, dark } = Art;
  const CLANS = [['Adler', '#2f6fd0', 'star'], ['Drachen', '#2f9a4a', 'ring'], ['Wolfs', '#5d6b80', 'moon'], ['Raben', '#4a3a78', 'moon'], ['Löwen', '#d99a1a', 'sun'], ['Nebel', '#5f9aa0', 'drop'], ['Silber', '#a9b6c8', 'cross'], ['Gold', '#e0b020', 'sun'], ['Eisen', '#4f5a6c', 'axe'], ['Donner', '#c8a010', 'bolt'], ['Sturm', '#1f7fb0', 'bolt'], ['Schatten', '#6a2f98', 'moon'], ['Kristall', '#b050d0', 'diamond'], ['Sonnen', '#e8781a', 'sun'], ['Mond', '#6a62d8', 'moon'], ['Sternen', '#2a9aa8', 'star'], ['Feuer', '#d8361f', 'bolt'], ['Frost', '#4a9ae0', 'drop'], ['Dornen', '#a82a5a', 'diamond'], ['Bären', '#8a4f28', 'axe']];
  // map: Farbe auf der Weltkarte
  const BIOMES = [
    { end: 'mark', map: '#8fc058', stone: '#c4b494', sky: ['#2f8fe0', '#7cc6f2', '#fdeec6'], mount: '#6f8fc4', hill: '#6fae4a', leaf: '#4f9a3c', soil: '#8a5a34', grass: '#6dbb3a', flower: ['#ffffff', '#ff7b8f', '#ffd23f'] },
    { end: 'tal', map: '#d08a42', stone: '#b3a59a', sky: ['#5a78b8', '#e0a890', '#ffe0a8'], mount: '#8a6a90', hill: '#8a8a48', leaf: '#cc6a2c', soil: '#6d452f', grass: '#a0983c', weather: 'leaves' },
    { end: 'heim', map: '#e4eef6', stone: '#b4cbdc', sky: ['#5b7fc0', '#a8c8ea', '#f3f0f7'], mount: '#7f9ccc', hill: '#c9dcf0', leaf: '#3f6f73', soil: '#7288a6', grass: '#f0f7ff', tree: 'pine', weather: 'snow' },
    { end: 'wald', map: '#4a8a4c', stone: '#98a090', sky: ['#256b8a', '#7bbda6', '#f6e7a8'], mount: '#5a7f8c', hill: '#3f7a4c', leaf: '#2c6540', soil: '#5f4632', grass: '#4f9a45', tree: 'pine', flower: ['#ffffff', '#b8a2ff'] },
    { end: 'moor', map: '#77854a', stone: '#8d9a82', sky: ['#3f6a66', '#8fb3a0', '#e3e8c4'], mount: '#5d7f7c', hill: '#4f6f4a', leaf: '#3f5a34', soil: '#3d3a2a', grass: '#6f8a3f', tree: 'dead', snow: 0, weather: 'fireflies' },
    { end: 'küste', map: '#a9cc86', stone: '#aebbc2', sky: ['#1f7fc0', '#86d0e0', '#f4f2d8'], mount: '#5f8fa8', hill: '#6fa87a', leaf: '#3f8f5a', soil: '#a08058', grass: '#a8c86a', tree: 'palm', snow: 0 },
    { end: 'wüste', map: '#ebc577', stone: '#e0ba7c', sky: ['#2aa0d8', '#8fdcec', '#fff0c0'], mount: '#d49a68', hill: '#e2b368', leaf: '#4f9a4a', soil: '#b9803f', grass: '#eac273', tree: 'palm', snow: 0, weather: 'dust' },
    { end: 'fels', map: '#c67a50', stone: '#c07850', sky: ['#2f6fb8', '#f0a878', '#ffe0a8'], mount: '#c0603a', hill: '#d08a50', leaf: '#7a8a3a', soil: '#9a4a28', grass: '#d8985a', tree: 'dead', snow: 0, weather: 'dust' },
    { end: 'glut', map: '#6a3a3c', stone: '#6d6470', sky: ['#2a0f1f', '#8a2a22', '#ff9a4a'], mount: '#5a2630', hill: '#4a2f36', leaf: '#3a2026', soil: '#40262a', grass: '#6b4a44', tree: 'dead', snow: 0, weather: 'embers', glow: '#ff7a1f' },
    { end: 'nacht', map: '#565a9c', stone: '#8089b5', sky: ['#0d1238', '#2a2f74', '#7a63a8'], mount: '#38407f', hill: '#2a4a5c', leaf: '#1f4350', soil: '#33304f', grass: '#3f7a6a', tree: 'pine', stars: 1, weather: 'fireflies', glow: '#ffc65a' }
  ];
  const TIMES = [null, { sky: ['#5a3f8c', '#d9708a', '#ffcf96'], sunc: '#ffb860', y: .55 }, { sky: ['#5f8fd0', '#f0b8b0', '#fff0cc'], sunc: '#ffe6b0', y: .45 }, { sky: ['#0e1336', '#2e3578', '#8a70b0'], sunc: '#d6deff', y: .24, night: 1 }, { sky: ['#2a3450', '#64758f', '#ccd0c6'], sunc: '#f0f4ff', y: .3 }];
  const FIRST = [['Grenzland', 0, '#e8731a'], ['Königsweiten', 9, '#5a4fd0'], ['Verlorene Lande', 5, '#1779a8'], ['Kristallreich', 2, '#b04ad0'], ['Hochkönigreich', 8, '#c01a2a']];
  const X = ['Falken', 'Hirsch', 'Eber', 'Greifen', 'Wolken', 'Blut', 'Dorn', 'Hohen', 'Schwarz', 'Weißen', 'Roten', 'Grauen', 'Eichen', 'Linden', 'Königs', 'Ritter', 'Geier', 'Salz', 'Kupfer', 'Stern', 'Winter', 'Sommer', 'Nacht', 'Morgen', 'Abend'];
  const Y = ['stein', 'fels', 'eck', 'hain', 'berg', 'turm', 'wacht', 'hall', 'brück', 'grund', 'hort', 'schanz', 'zinne', 'pforte', 'klamm', 'kamm', 'au', 'furt', 'born', 'tor'];
  const realms = [];
  function realm(r) {
    if (realms[r]) return realms[r]; const F = FIRST[r], c = CLANS[r % 20], b = F ? F[1] : ((r / 20 | 0) + r) % 10;
    return realms[r] = { r, name: F ? F[0] : c[0] + BIOMES[b].end, clan: c[0], color: F ? F[2] : c[1], emblem: F ? 'cross' : c[2], biome: b, B: BIOMES[b] };
  }
  function theme(Z, R, k) {
    const B = Z.B, t = B.stars ? (R() < .7 ? null : TIMES[1]) : k === 4 ? TIMES[1 + 2 * (R() * 2 | 0)] : TIMES[[0, 0, 1, 2, 3, 4][R() * 6 | 0]], tint = Z.color, q = .04 + R() * .1, n = t && t.night, v = (c, a = q) => n ? mix(mix(c, tint, a), '#1a2052', .42) : mix(c, tint, a);
    const sky = B.sky.map((c, i) => mix(t ? mix(c, t.sky[i], n ? .92 : .7) : c, tint, q));
    return { ...B, sky, sun: [.2 + R() * .62, t ? t.y : B.stars ? .24 : .2 + R() * .16, .05 + R() * .035], sunc: t ? t.sunc : B.stars ? '#cfd8ff' : B.glow || '#ffeaa8', cloud: mix(lite(sky[1], .6), '#ffffff', n || B.stars ? 0 : .4), mount: v(B.mount, q * 1.6), hill: v(B.hill), leaf: v(B.leaf, q * 1.4), soil: v(B.soil), grass: v(B.grass), stars: n || B.stars, flower: n ? null : B.flower, weather: n && !B.weather ? 'fireflies' : B.weather, roofFar: Z.color };
  }
  // Baukasten: Eine Burg ist eine Reihe von Teilen (Türme, Mauern, Bergfried)
  function castle(R, p, k, Z) {
    const pick = a => a[R() * a.length | 0], iron = .1 + .42 * p, wood = .34 - .28 * p, boss = k === 4;
    const mat = () => { const q = R(); return q < iron ? 'iron' : q < iron + wood ? 'wood' : 'stone'; }, bm = () => { const q = R(); return q < iron ? 'iron' : q < iron + wood * 1.4 ? 'wood' : 'stone'; };
    const kind = () => R() < .2 + .3 * p + k * .03 ? 2 : 1, cell = () => { const q = R(); return q < .14 ? 0 : q < .24 ? 'keg' : kind(); }, cells = n => [...Array(n)].map(cell);
    const T = (w, n, top) => ({ t: 'T', w, n, h: 82 + (R() * 9 | 0), m: mat(), b: bm(), f: cells(n), top: top || pick(['roof', 'roof', 'crown', 'foe']) });
    const W = (n, w) => ({ t: 'W', w: w || 56 + (R() * 14 | 0), n, m: R() < iron ? 'iron' : 'stone', top: pick(['crown', 'crown', 'foe', 'none']) });
    const K = () => ({ ...T(150 + (R() * 5 | 0) * 10, boss ? 2 : pick([2, 2, 3])), h: 92, up: boss ? 'king' : pick(['tower', 'tower', '', 'side']) });
    const tw = () => 104 + (R() * 4 | 0) * 8, mirror = (a, c) => [...a, c, ...a.map(q => ({ ...q, f: q.f && cells(q.n) })).reverse()];
    const plans = [
      () => mirror([T(tw(), pick([2, 2, 3])), W(pick([3, 4, 5]))], K()),
      () => mirror([W(pick([4, 5])), T(tw(), pick([2, 3]))], K()),
      () => { const w = tw(), up = R() < .5; return [T(w, up ? 1 : 3, 'roof'), T(w, 2, 'roof'), T(w + 8, 3, 'roof'), T(w, up ? 3 : 1, 'roof')]; },
      () => { const a = [T(tw(), 1), T(tw(), 2), T(tw() + 8, 3)]; if (R() < .5) a.reverse(); return [W(pick([2, 3])), ...a, W(pick([3, 5]))]; },
      () => [W(6, 76), T(tw() + 12, 3), T(tw() + 12, pick([3, 4])), W(6, 76)],
      () => [T(tw(), 2), K(), T(tw(), pick([2, 3]))],
      () => [W(pick([3, 4])), K(), T(tw(), 3), W(5)],
      'bridge', 'pyramid', 'gate'
    ];
    let plan = boss ? pick([plans[0], plans[1], plans[5]]) : pick(plans);
    return h => {
      const top = (x, y, w, q) => { if (q === 'roof') h.roof(x, y, w + 14, 66 + w * .28 + (R() * 20 | 0)); else if (q !== 'none') { if (q === 'foe') h.foe(x, y, kind()); if (w >= 56) h.crown(x, y, w + 6, R() < iron ? 'iron' : 'stone'); } };
      if (plan === 'bridge') { const m = mat(), n = pick([1, 2]), a = h.tower(620, 0, 130, 88, m, 'stone', cells(n)); h.tower(1000, 0, 130, 88, m, 'stone', cells(n)); h.P(810, 0, 70, a, 'stone', { win: 1 }); h.P(810, a, 510, 22, 'iron'); const y = a + 22; for (const x of [735, 810, 885]) if (R() < .75) h.foe(x, y, kind()); for (const x of [620, 1000]) h.roof(x, h.tower(x, y, 104, 82, mat(), 'wood', [cell()]), 118, 84); return; }
      if (plan === 'pyramid') { const y = h.P(815, 0, 530, 40, 'stone'), m = mat(); for (const x of [615, 1015]) { const a = h.tower(x, y, 110, 84, m, 'stone', [cell()]); h.foe(x, a, kind()); } for (const x of [745, 885]) h.tower(x, y, 124, 84, 'stone', 'stone', cells(2)); const t = h.P(815, y + 208, 272, 22, 'stone'); h.roof(815, h.tower(815, t, 120, 84, mat(), 'iron', [kind()]), 148, 84); return; }
      if (plan === 'gate') { const m = mat(), hs = pick([4, 5]), f = [cell(), kind()]; for (const x of [590, 1050]) h.roof(x, h.tower(x, 0, 116, 86, m, 'stone', cells(3)), 132, 96); for (const x of [710, 930]) { const y = h.wall(x, 0, 64, hs, 'stone'); h.foe(x, y, kind()); } h.crown(820, h.tower(820, 0, 124, 86, mat(), 'iron', f), 132, 'stone'); return; }
      const S = plan(), gap = 8 + (R() * 7 | 0); let sum = S.reduce((a, s) => a + s.w + 8 + gap, -gap); while (sum > 600) { const i = S.findIndex(s => s.t === 'W'); if (i < 0) break; sum -= S[i].w + 8 + gap; S.splice(i, 1); }
      let x = 825 - sum / 2;
      for (const s of S) {
        const c = x + s.w / 2 + 4; x += s.w + 8 + gap;
        if (s.t === 'W') { top(c, h.wall(c, 0, s.w, s.n, s.m), s.w, s.top); continue; }
        const y = h.tower(c, 0, s.w, s.h, s.m, s.b, s.f);
        if (s.up === 'king') { h.roof(c, h.tower(c, y, 136, 102, R() < iron ? 'iron' : 'stone', 'iron', [3]), 156, 104); }
        else if (s.up === 'tower') h.roof(c, h.tower(c, y, 112, 82, mat(), bm(), [kind()]), 126, 84);
        else if (s.up === 'side') { h.foe(c - s.w * .28, y, kind()); h.foe(c + s.w * .28, y, kind()); h.crown(c, y, s.w + 8, 'stone'); }
        else top(c, y, s.w, s.top);
      }
    };
  }
  function team(R, r, k) {
    const all = ['fire', 'ice', 'bolt', 'void', 'iron', 'split'], news = { 5: 'acid', 7: 'drill', 9: 'cluster', 11: 'storm' }; for (const q in news) if (r >= q) all.push(news[q]);
    const out = [], strong = ['bolt', 'void', 'iron', 'drill']; while (out.length < 7) { const t = out.length === 1 ? strong[R() * (r >= 7 ? 4 : 3) | 0] : all[R() * all.length | 0]; if (t !== out[out.length - 1] && out.filter(q => q === t).length < 2) out.push(t); }
    if (news[r]) out[0] = news[r]; return out;
  }
  const cache = new Map();
  function make(i, code) {
    const r = i / PER | 0, k = i % PER, Z = realm(r), p = (i - 24) / (COUNT - 24); let b, R;
    for (let a = 0; ; a++) { R = rng(i * 7919 + 13 + a * 104729); b = buildCastle(castle(R, p, k, Z)); const n = b.foes.length; if (n >= (k === 4 ? 5 : 4) && n <= 11) break; }
    // Neue Feindarten ab Reich 9: Schildträger, Bogenschützen, Heiler (eigener Zufall, die Burg selbst bleibt gleich)
    const Q = rng(i * 31 + 7), kinds = [['shield', 8, 3], ['bow', 10, 2], ['heal', 12, 1]].filter(q => r >= q[1]), had = {}, debut = k === 0 && kinds.find(q => q[1] === r);
    b.foes.forEach((f, j) => { if (f.k === 3 || !kinds.length) return; const t = debut && !had[debut[0]] ? debut : Q() < .14 + .2 * p ? kinds[Q() * kinds.length | 0] : null; if (t && (had[t[0]] || 0) < t[2]) { f.role = t[0]; had[t[0]] = (had[t[0]] || 0) + 1; } });
    const c = code || (typeof TUNE === 'string' && TUNE[i - 24]) || '5', weak = c > '7', n = weak ? +c - 2 : +c; if (weak) for (const f of b.foes) if (f.k === 2) f.k = 1;
    const x = i % 25, all = team(R, r, k), t = all.slice(0, n), q = i / 25 | 0;
    return { news: debut && debut[0], name: k === 4 ? 'Thron von ' + Z.name : (i < 500 ? 'Burg ' : 'Feste ') + X[x] + Y[(q + x * 7) % 20], lord: k === 4 ? 'Der König und seine Garde' : `Die ${Z.clan}ritter`, team: t, par: n - 1, pal: { id: i, color: Z.color, stone: mix(mix(Z.B.stone, Z.color, .04 + R() * .12), R() < .5 ? '#ffffff' : '#3a3048', R() * .16), roof: mix(R() < .55 ? Z.color : ['#7c3a22', '#35538f', '#3a3f58', '#c8921f', '#2f6a5a'][R() * 5 | 0], '#2a1a30', R() * .3), emblem: Z.emblem, helm: r % 4, glow: Z.B.glow || (R() < .4 ? '#ffd68a' : undefined) }, theme: theme(Z, R, k), ...b };
  }
  function level(i) { if (LEVELS[i]) return LEVELS[i]; if (!cache.has(i)) { if (cache.size > 40) cache.clear(); cache.set(i, make(i)); } return cache.get(i); }
  return { realm, level, make, cache };
})();
