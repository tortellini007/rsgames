/* Angry Knights – Zeichnungen. Alles ist Vektor-/Canvas-Kunst, keine Bilddateien.
   Koordinaten: x nach rechts, y nach unten, Boden = 0, Licht von oben links. */
const Art = (() => {
  const TAU = Math.PI * 2;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const lite = (c, k) => mix(c, '#ffffff', k), dark = (c, k) => mix(c, '#140a1c', k);
  const alpha = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const lin = (g, x0, y0, x1, y1, ...s) => { const l = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c)); return l; };
  const rad = (g, x, y, r, ...s) => { const l = g.createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c)); return l; };
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const line = (g, pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); };

  /* ---------- Kugeln ---------- */
  function ball(g, type, r, t = 0) {
    const c = KNIGHTS[type].color;
    g.save();
    if (type === 'fire') { // glühender Fels
      g.fillStyle = rad(g, 0, 0, r * 2, alpha('#ff8a1f', .55), alpha('#ff5a1f', 0)); dot(g, 0, 0, r * 2);
      g.fillStyle = rad(g, -r * .3, -r * .3, r * 1.4, '#7a3324', '#3a1417', '#1d0a10'); dot(g, 0, 0, r);
      g.strokeStyle = '#ff6a1a'; g.lineWidth = r * .2; g.lineCap = 'round'; g.lineJoin = 'round';
      const cr = [[[-.9, -.2], [-.35, -.05], [-.1, -.5], [.3, -.88]], [[-.35, -.05], [-.15, .45], [-.5, .8]], [[-.15, .45], [.4, .3], [.92, .25]], [[.4, .3], [.35, -.2], [-.1, -.5]]];
      for (const p of cr) { line(g, p.map(q => [q[0] * r, q[1] * r])); g.stroke(); }
      g.strokeStyle = '#ffe07a'; g.lineWidth = r * .075;
      for (const p of cr) { line(g, p.map(q => [q[0] * r, q[1] * r])); g.stroke(); }
    } else if (type === 'ice') {
      const n = 8, P = [...Array(n)].map((_, i) => [Math.cos(i / n * TAU + .2) * r * 1.05, Math.sin(i / n * TAU + .2) * r * 1.05]);
      const Q = P.map((p, i) => [p[0] * .5 - r * .1, p[1] * .5 - r * .1]);
      g.fillStyle = rad(g, 0, 0, r * 1.7, alpha('#9be8ff', .5), alpha('#9be8ff', 0)); dot(g, 0, 0, r * 1.7);
      P.forEach((p, i) => {
        const j = (i + 1) % n, a = (i + .5) / n * TAU + .2, l = (-Math.cos(a) - Math.sin(a)) / 1.42;
        g.fillStyle = l > 0 ? mix('#4fb7ee', '#e9fbff', l) : mix('#4fb7ee', '#1c5fb4', -l);
        line(g, [p, P[j], Q[j], Q[i]], true); g.fill();
      });
      g.fillStyle = lin(g, -r * .5, -r * .5, r * .5, r * .5, '#f4feff', '#7fd4f7'); line(g, Q, true); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .06; line(g, Q, true); g.stroke(); line(g, P, true); g.stroke();
    } else if (type === 'bolt') {
      g.fillStyle = rad(g, 0, 0, r * 1.9, alpha('#fff08a', .6), alpha('#ffd21f', 0)); dot(g, 0, 0, r * 1.9);
      g.fillStyle = rad(g, -r * .35, -r * .4, r * 1.7, '#fff6bf', '#f8c21c', '#a96206'); dot(g, 0, 0, r);
      g.strokeStyle = '#8a4b06'; g.lineWidth = r * .13; g.beginPath(); g.arc(0, 0, r * .8, 0, TAU); g.stroke();
      g.fillStyle = '#fffdf0'; g.strokeStyle = '#7a3d00'; g.lineWidth = r * .1; g.lineJoin = 'round';
      line(g, [[.2, -.72], [-.42, .1], [-.05, .1], [-.22, .72], [.45, -.14], [.07, -.14]].map(p => [p[0] * r, p[1] * r]), true); g.stroke(); g.fill();
    } else if (type === 'split') {
      g.fillStyle = rad(g, -r * .35, -r * .4, r * 1.7, '#b9ef7c', '#4c9c39', '#17492c'); dot(g, 0, 0, r);
      g.lineCap = 'round';
      for (const [w, col] of [[.24, '#123a24'], [.07, '#d8ff9c']]) { g.strokeStyle = col; g.lineWidth = r * w; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - .5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .5) * r * .6, Math.sin(a + .5) * r * .6, Math.cos(a) * r * .95, Math.sin(a) * r * .95); g.stroke(); } }
      g.fillStyle = '#f0c64a'; dot(g, 0, 0, r * .24); g.fillStyle = '#8c5a12'; dot(g, 0, 0, r * .1);
    } else if (type === 'void') {
      g.fillStyle = rad(g, 0, 0, r * 1.9, alpha('#b45cff', .6), alpha('#7a2bff', 0)); dot(g, 0, 0, r * 1.9);
      g.fillStyle = rad(g, 0, 0, r, '#12041f', '#4a1787', '#a64dff'); dot(g, 0, 0, r);
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { g.save(); g.rotate(i / 4 * TAU + t * 3); g.strokeStyle = i % 2 ? '#e9b8ff' : '#c07bff'; g.lineWidth = r * .12; g.beginPath(); for (let k = 0; k <= 10; k++) { const a = k * .19, q = r * (.2 + k * .066); g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); g.restore(); }
      g.fillStyle = '#080110'; dot(g, 0, 0, r * .22);
    } else if (type === 'acid') {
      g.fillStyle = rad(g, 0, 0, r * 1.8, alpha('#8dff5a', .5), alpha('#8dff5a', 0)); dot(g, 0, 0, r * 1.8); g.fillStyle = rad(g, -r * .35, -r * .4, r * 1.7, '#c8fff0', '#12b5b5', '#06444f'); dot(g, 0, 0, r);
      for (const [x, y, q] of [[-.3, .25, .24], [.35, .4, .17], [.3, -.25, .28], [-.45, -.25, .13], [0, .7, .12]]) { const yy = y - (t * .5 + x) % .2; g.fillStyle = '#e6ff4a'; dot(g, x * r, yy * r, q * r); g.fillStyle = 'rgba(255,255,255,.7)'; dot(g, (x - q * .3) * r, (yy - q * .3) * r, q * r * .3); }
    } else if (type === 'drill') {
      g.fillStyle = rad(g, -r * .35, -r * .4, r * 1.7, '#e8b878', '#8a5628', '#3a1f0d'); dot(g, 0, 0, r * .92);
      g.save(); g.rotate(t * 9); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.fillStyle = lin(g, r * .5, -r * .3, r * .9, r * .3, '#f4f7fb', '#7a8496'); line(g, [[r * .55, -r * .34], [r * 1.3, r * .12], [r * .62, r * .3]], true); g.fill(); g.strokeStyle = '#2b2f3a'; g.lineWidth = r * .06; g.stroke(); } g.restore();
      g.fillStyle = '#5b6474'; dot(g, 0, 0, r * .5); g.fillStyle = '#d9e0ea'; dot(g, -r * .08, -r * .08, r * .3);
    } else if (type === 'cluster') {
      g.fillStyle = rad(g, -r * .35, -r * .4, r * 1.7, '#ffcf7a', '#ee7a14', '#7a2608'); dot(g, 0, 0, r);
      for (const [x, y] of [[0, 0], [.55, 0], [-.55, 0], [.28, .5], [-.28, .5], [.28, -.5], [-.28, -.5]]) { g.fillStyle = rad(g, (x - .08) * r, (y - .08) * r, r * .28, '#8a8fa0', '#2a2c38'); dot(g, x * r, y * r, r * .22); g.fillStyle = '#ffde59'; dot(g, x * r, y * r, r * .06); }
    } else if (type === 'storm') {
      g.fillStyle = rad(g, 0, 0, r * 1.8, 'rgba(225,245,255,.6)', 'rgba(225,245,255,0)'); dot(g, 0, 0, r * 1.8); g.fillStyle = rad(g, -r * .35, -r * .4, r * 1.7, '#ffffff', '#a9cfe6', '#3f6f96'); dot(g, 0, 0, r);
      g.save(); g.rotate(t * 6); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); g.strokeStyle = i ? '#ffffff' : '#3f86b8'; g.lineWidth = r * .13; g.beginPath(); g.arc(r * .25, 0, r * .5, .4, 3.1); g.stroke(); } g.restore();
    } else { // Eisen
      g.fillStyle = '#3a3f4a';
      for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU); line(g, [[r * .8, -r * .2], [r * 1.28, 0], [r * .8, r * .2]], true); g.fillStyle = i > 3 && i < 7 ? '#a9b2c0' : '#4a505d'; g.fill(); g.restore(); }
      g.fillStyle = rad(g, -r * .38, -r * .42, r * 1.7, '#c9d1dd', '#5d6573', '#20232b'); dot(g, 0, 0, r);
      g.strokeStyle = '#22262e'; g.lineWidth = r * .16; g.beginPath(); g.ellipse(0, 0, r * .95, r * .32, -.4, 0, TAU); g.stroke();
      g.fillStyle = '#d5dce6'; for (const a of [-.1, .9, 1.9]) dot(g, Math.cos(a - .4) * r * .85, Math.sin(a) * r * .3, r * .08);
    }
    if (type !== 'void') { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-r * .42, -r * .5, r * .24, r * .13, -.7, 0, TAU); g.fill(); }
    g.restore();
  }

  /* ---------- Ritter ---------- */
  // o: color, trim, helm(0-4), t, walk, arms(0 unten .. 1 oben), foe, big, crown, hurt, look, emblem, blink
  function knight(g, o) {
    const t = o.t || 0, c = o.color, D = dark(c, .45), L = lite(c, .3), foe = o.foe;
    const st = foe ? '#7b8498' : '#c3ccd9', sD = foe ? '#343948' : '#6b7587', sL = foe ? '#c3cbdb' : '#f6f9fd', gold = o.trim || '#f2bd43';
    const w = o.walk ? Math.sin(t * 11) : 0, bob = o.walk ? Math.abs(Math.cos(t * 11)) * 2.4 : Math.sin(t * 2.4) * .7;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    // Beine
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 7 - 1, -18); g.rotate(s * w * .5);
      g.fillStyle = lin(g, -5, 0, 6, 0, s < 0 ? sD : st, sD); rr(g, -5, -3, 10, 17, 3); g.fill();
      g.fillStyle = sD; rr(g, -5.5, 12, 15, 6.5, [3, 5, 2, 2]); g.fill(); g.fillStyle = sL; g.fillRect(-3, 13, 8, 1.4);
      g.restore();
    }
    g.translate(0, -bob);
    // Umhang
    const f = Math.sin(t * (o.walk ? 9 : 2.6)) * 3;
    g.fillStyle = lin(g, -24, 0, 0, 0, D, dark(c, .25)); g.beginPath(); g.moveTo(-6, -43); g.quadraticCurveTo(-22, -30, -23 + f, -7); g.quadraticCurveTo(-14, -10, -4, -9); g.lineTo(6, -40); g.fill();
    // hinterer Arm
    const arm = (s) => {
      const up = o.arms || 0, sx = s * 13, sy = -38;
      const hx = sx + s * (5 - up * 4), hy = sy + 17 - up * 44, ex = sx + s * (9 + up * 3), ey = sy + 9 - up * 20;
      g.strokeStyle = sD; g.lineWidth = 9.5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = st; g.lineWidth = 6.5; g.stroke();
      g.fillStyle = sL; dot(g, hx, hy, 4.6); g.fillStyle = st; dot(g, hx + .8, hy + .8, 3.6);
    };
    if (!foe) arm(1);
    // Körper + Wappenrock
    g.fillStyle = lin(g, -16, 0, 17, 0, L, c, D); g.beginPath(); g.moveTo(-14, -42); g.lineTo(14, -42); g.quadraticCurveTo(18, -26, 17, -11); g.quadraticCurveTo(9, -7, 0, -11); g.quadraticCurveTo(-9, -7, -17, -11); g.quadraticCurveTo(-18, -26, -14, -42); g.fill();
    g.strokeStyle = alpha(D, .8); g.lineWidth = 1.2; g.stroke();
    g.fillStyle = foe ? '#1c1a24' : '#5b3418'; rr(g, -16.5, -21, 33, 5, 2); g.fill(); g.fillStyle = gold; rr(g, -4, -22, 8, 7, 1.5); g.fill();
    g.save(); g.translate(0, -31); g.fillStyle = gold; emblem(g, o.emblem || 'cross', 6); g.restore();
    // Schultern
    for (const s of [-1, 1]) { g.fillStyle = rad(g, s * 14 - 3, -43, 10, sL, st, sD); g.beginPath(); g.ellipse(s * 14, -39, 7.5, 6.5, s * .3, 0, TAU); g.fill(); }
    if (foe && o.role === 'bow') { // Bogenschütze
      arm(1); g.strokeStyle = '#7a4a22'; g.lineWidth = 4; g.beginPath(); g.moveTo(17, -58); g.quadraticCurveTo(38, -34, 17, -8); g.stroke(); g.strokeStyle = '#f4ead0'; g.lineWidth = 1.4; line(g, [[17, -58], [10 - (o.arms || 0) * 9, -33], [17, -8]]); g.stroke(); g.strokeStyle = '#e8d3a0'; g.lineWidth = 2.4; line(g, [[4 - (o.arms || 0) * 7, -33], [36, -33]]); g.stroke(); g.fillStyle = '#dfe6f0'; line(g, [[43, -33], [34, -37], [34, -29]], true); g.fill();
      g.save(); g.translate(-13, -40); g.rotate(-.35); g.fillStyle = '#6a3f1e'; rr(g, -5, -10, 10, 26, 3); g.fill(); g.fillStyle = '#f2e6c8'; for (const x of [-3, 0, 3]) g.fillRect(x - 1, -17, 2, 8); g.restore();
    } else if (foe && o.role === 'heal') { // Heiler mit Stab
      g.strokeStyle = '#e8dcc0'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(17, 0); g.lineTo(19, -66); g.stroke(); arm(1); g.fillStyle = rad(g, 19, -73, 20, 'rgba(140,255,160,.75)', 'rgba(140,255,160,0)'); dot(g, 19, -73, 20); g.fillStyle = rad(g, 16, -76, 11, '#f0fff0', '#48d877', '#12713a'); dot(g, 19, -73, 7.5);
      g.save(); g.translate(-14, -25); g.fillStyle = '#ffffff'; dot(g, 0, 0, 11); g.fillStyle = '#1fae55'; g.fillRect(-2.6, -8, 5.2, 16); g.fillRect(-8, -2.6, 16, 5.2); g.restore();
    } else if (foe && o.role === 'shield') { // Turmschild zeigt zum Katapult
      arm(1); g.fillStyle = lin(g, 10, 0, 34, 0, L, c, D); g.beginPath(); g.moveTo(9, -58); g.quadraticCurveTo(22, -66, 35, -58); g.lineTo(35, -7); g.quadraticCurveTo(22, 2, 9, -7); g.closePath(); g.fill(); g.lineWidth = 3.4; g.strokeStyle = '#d6deea'; g.stroke(); g.strokeStyle = '#59606f'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#eef2f7'; for (const [x, y] of [[13, -54], [31, -54], [13, -11], [31, -11]]) dot(g, x, y, 1.8); g.save(); g.translate(22, -32); g.fillStyle = gold; emblem(g, o.emblem || 'cross', 9); g.restore();
    } else if (foe) { // Schild + Speer/Schwert
      g.strokeStyle = '#6e4526'; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 0); g.lineTo(19, -66); g.stroke();
      g.fillStyle = lin(g, 14, -80, 24, -66, '#eef2f7', '#8a93a4'); line(g, [[19, -82], [24, -69], [19, -64], [14, -69]], true); g.fill();
      arm(1);
      g.save(); g.translate(-15, -24); g.beginPath(); g.moveTo(-10, -11); g.quadraticCurveTo(0, -14, 10, -11); g.quadraticCurveTo(11, 6, 0, 14); g.quadraticCurveTo(-11, 6, -10, -11); g.fillStyle = lin(g, -10, 0, 10, 0, L, D); g.fill(); g.lineWidth = 2.2; g.strokeStyle = gold; g.stroke(); g.fillStyle = gold; emblem(g, o.emblem || 'cross', 5); g.restore();
    } else arm(-1);
    // Helmbusch
    g.save(); g.translate(0, -66);
    if (!o.crown) {
      const pc = foe ? c : L;
      for (let i = 0; i < 4; i++) { const k = i / 3, sw = Math.sin(t * 4 + i) * 1.6; g.strokeStyle = mix(pc, D, k * .75); g.lineWidth = 7.5 - i; g.beginPath(); g.moveTo(0, 1); g.quadraticCurveTo(-7 - i * 2, -13 + i * 3, -20 - i + sw, -5 + i * 5.5); g.stroke(); }
      g.fillStyle = gold; rr(g, -4, -3, 8, 6, 2); g.fill();
    }
    g.restore();
    // Helm
    const tilt = o.hurt ? Math.sin(t * 40) * .12 : 0;
    g.save(); g.translate(0, -54); g.rotate(tilt);
    if (o.helm === 1) for (const s of [-1, 1]) { g.fillStyle = lin(g, 0, -22, 0, 0, '#fff4d8', '#a78a5e'); g.beginPath(); g.moveTo(s * 13, -6); g.quadraticCurveTo(s * 27, -7, s * 25, -24); g.quadraticCurveTo(s * 18, -14, s * 11, -13); g.fill(); }
    g.fillStyle = lin(g, -16, -10, 17, 8, sL, st, sD); g.beginPath();
    if (o.helm === 3) { g.moveTo(-15, 11); g.lineTo(-16, -3); g.quadraticCurveTo(-13, -16, 1, -23); g.quadraticCurveTo(15, -14, 16, -3); g.lineTo(15, 11); g.quadraticCurveTo(0, 17, -15, 11); }
    else if (o.helm === 2) { g.moveTo(-15, 11); g.lineTo(-15, -6); g.quadraticCurveTo(-12, -17, 0, -17); g.quadraticCurveTo(12, -17, 15, -6); g.lineTo(15, 11); g.quadraticCurveTo(0, 17, -15, 11); }
    else { g.moveTo(-15, 11); g.lineTo(-16, -9); g.quadraticCurveTo(-15, -14, 0, -15); g.quadraticCurveTo(15, -14, 16, -9); g.lineTo(15, 11); g.quadraticCurveTo(0, 17, -15, 11); }
    g.fill(); g.strokeStyle = alpha('#1a1424', .55); g.lineWidth = 1.3; g.stroke();
    if (o.helm === 2) { g.fillStyle = lin(g, 0, -8, 0, -2, sL, sD); g.beginPath(); g.ellipse(0, -6, 22, 4.6, 0, 0, TAU); g.fill(); }
    // Sehschlitz mit wütenden Augen
    g.fillStyle = '#130d1a'; g.beginPath(); g.moveTo(-13, -6); g.lineTo(1, -2.5); g.lineTo(14, -6); g.lineTo(13.5, 4); g.quadraticCurveTo(0, 7, -12.5, 4); g.closePath(); g.fill();
    const lk = (o.look || 0) * 1.8;
    if ((t * .37 + (o.seed || 0)) % 1 > .04) for (const s of [-1, 1]) {
      g.fillStyle = foe ? '#ffd9a0' : '#ffffff'; g.beginPath(); g.moveTo(s * 11.4, -4); g.lineTo(s * 2.2, -.8); g.quadraticCurveTo(s * 3, 4, s * 7, 4); g.quadraticCurveTo(s * 11.6, 3, s * 11.4, -4); g.fill();
      g.fillStyle = foe ? '#c21818' : '#17111f'; dot(g, s * 6.2 + lk + (foe ? -1 : 1), 1, 2.1);
    }
    // Zierkreuz + Atemlöcher
    g.strokeStyle = gold; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, -4); g.moveTo(0, 6.5); g.lineTo(0, 13); g.stroke();
    g.fillStyle = 'rgba(15,10,25,.6)'; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) dot(g, s * (5 + i * 4), 9 - i * .5, 1.05);
    if (o.crown) {
      g.fillStyle = lin(g, 0, -30, 0, -12, '#fff0a6', '#e09a1b'); line(g, [[-15, -11], [-18, -28], [-9, -19], [0, -32], [9, -19], [18, -28], [15, -11]], true); g.fill(); g.strokeStyle = '#8a5208'; g.lineWidth = 1.3; g.stroke();
      g.fillStyle = '#e0243b'; dot(g, 0, -17, 2.6); g.fillStyle = '#3f8cff'; dot(g, -9, -15, 1.9); dot(g, 9, -15, 1.9);
    }
    g.restore(); g.restore();
  }
  function emblem(g, k, s) {
    g.beginPath();
    if (k === 'cross') { g.rect(-s * .25, -s, s * .5, s * 2); g.rect(-s, -s * .45, s * 2, s * .5); }
    else if (k === 'star') for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? s * .45 : s * 1.1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    else if (k === 'moon') { g.arc(0, 0, s, .6, TAU - .6); g.arc(s * .45, 0, s * .72, TAU - .85, .85, true); }
    else if (k === 'sun') { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? s * .62 : s * 1.15; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
    else if (k === 'drop') { g.moveTo(0, -s * 1.1); g.quadraticCurveTo(s * 1.2, s * .3, 0, s); g.quadraticCurveTo(-s * 1.2, s * .3, 0, -s * 1.1); }
    else if (k === 'bolt') { [[.2, -1.1], [-.6, .15], [-.05, .15], [-.25, 1.1], [.65, -.2], [.1, -.2]].forEach(p => g.lineTo(p[0] * s, p[1] * s)); }
    else if (k === 'axe') { g.rect(-s * .12, -s, s * .28, s * 2); g.moveTo(0, -s * .9); g.quadraticCurveTo(s * 1.2, -s, s, s * .3); g.lineTo(0, 0); g.moveTo(0, -s * .9); g.quadraticCurveTo(-s * 1.2, -s, -s, s * .3); g.lineTo(0, 0); }
    else if (k === 'ring') { g.arc(0, 0, s, 0, TAU); g.arc(0, 0, s * .5, 0, TAU, true); }
    else { g.moveTo(0, -s); g.lineTo(s * .8, 0); g.lineTo(0, s); g.lineTo(-s * .8, 0); }
    g.closePath(); g.fill();
  }

  /* ---------- Baumaterial (vorgerendert) ---------- */
  const cache = new Map();
  function block(e, pal) {
    const key = [e.mat, e.w, e.h, e.shape || '', e.win ? 1 : 0, e.v, pal.id].join();
    if (cache.has(key)) return cache.get(key);
    const S = 2.5, c = canvas(e.w * S + 4, e.h * S + 4), g = c.getContext('2d'), w = e.w, h = e.h, R = rng(e.v * 977 + w * 13 + h);
    g.translate(2, 2); g.scale(S, S);
    if (e.shape === 'roof') {
      const A = pal.roof; line(g, [[w / 2, 0], [w, h], [0, h]], true); g.save(); g.clip();
      g.fillStyle = lin(g, 0, 0, w, 0, lite(A, .22), A, dark(A, .45)); g.fillRect(0, 0, w, h);
      for (let y = 8, r = 0; y < h + 10; y += 10, r++) for (let x = -10 + (r % 2) * 7; x < w + 10; x += 14) { g.strokeStyle = alpha(dark(A, .65), .55); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 5, 7, 0, Math.PI); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = .8; g.beginPath(); g.arc(x, y - 6.5, 6.6, .4, 2.2); g.stroke(); }
      g.fillStyle = lin(g, 0, 0, w, 0, 'rgba(255,240,200,.18)', 'rgba(255,240,200,0)', 'rgba(20,5,30,.3)'); g.fillRect(0, 0, w, h);
      g.fillStyle = dark(A, .5); g.fillRect(0, h - 5, w, 5); g.restore();
      g.strokeStyle = dark(A, .65); g.lineWidth = 1.5; line(g, [[w / 2, 0], [w, h], [0, h]], true); g.stroke();
    } else if (e.mat === 'wood') {
      rr(g, 0, 0, w, h, 2.5); g.save(); g.clip();
      const v = h > w; g.fillStyle = v ? lin(g, 0, 0, w, 0, '#d99a58', '#b8753a', '#83491f') : lin(g, 0, 0, 0, h, '#dc9f5d', '#b8753a', '#8a4e22'); g.fillRect(0, 0, w, h);
      const len = v ? h : w, wid = v ? w : h; if (v) { g.translate(w, 0); g.rotate(Math.PI / 2); }
      for (let i = 0; i < wid / 3.5; i++) { const y = R() * wid; g.strokeStyle = R() > .4 ? 'rgba(84,40,12,.4)' : 'rgba(255,214,150,.3)'; g.lineWidth = .5 + R() * .8; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(len * .3, y + R() * 5 - 2.5, len * .6, y + R() * 5 - 2.5, len, y); g.stroke(); }
      const kx = len * (.25 + R() * .5), ky = wid * .5; g.strokeStyle = 'rgba(76,34,10,.55)'; for (const q of [1, 2.4]) { g.lineWidth = .9; g.beginPath(); g.ellipse(kx, ky, q * 2.6, q * 1.3, 0, 0, TAU); g.stroke(); }
      for (const x of [0, len - 9]) if (len > 50) { g.fillStyle = lin(g, 0, 0, 0, wid, '#7d8595', '#3a3f4c'); g.fillRect(x, 0, 9, wid); g.fillStyle = '#c6cedb'; dot(g, x + 4.5, wid * .28, 1.5); dot(g, x + 4.5, wid * .72, 1.5); }
      g.restore(); g.strokeStyle = '#55290d'; g.lineWidth = 1.6; rr(g, .8, .8, w - 1.6, h - 1.6, 2.5); g.stroke();
    } else if (e.mat === 'iron') {
      rr(g, 0, 0, w, h, 2); g.fillStyle = lin(g, 0, 0, w * .5, h, '#aab4c4', '#6a7382', '#3b414d'); g.fill(); g.strokeStyle = '#1f232c'; g.lineWidth = 1.8; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; line(g, [[3, h - 3], [3, 3], [w - 3, 3]]); g.stroke();
      const nx = Math.max(2, Math.round(w / 24)), ny = Math.max(2, Math.round(h / 24));
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (!i || !j || i === nx - 1 || j === ny - 1) { const x = 6 + (w - 12) * i / (nx - 1), y = 6 + (h - 12) * j / (ny - 1); g.fillStyle = '#23272f'; dot(g, x + .5, y + .6, 2.3); g.fillStyle = '#c9d2df'; dot(g, x, y, 1.7); }
    } else {
      const B = pal.stone; rr(g, 0, 0, w, h, 2.5); g.save(); g.clip(); g.fillStyle = dark(B, .42); g.fillRect(0, 0, w, h);
      const rows = Math.max(1, Math.round(h / 18)), rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const n = Math.max(1, Math.round(w / 30)), bw = w / n, off = r % 2 && w > 24 ? bw / 2 : 0;
        for (let i = -1; i <= n; i++) {
          const x = i * bw + off, k = R(), col = k > .5 ? lite(B, (k - .5) * .3) : dark(B, (.5 - k) * .3), x0 = Math.max(x, 0), x1 = Math.min(x + bw, w); if (x1 - x0 < 3) continue;
          rr(g, x0 + .9, r * rh + .9, x1 - x0 - 1.8, rh - 1.8, 2); g.fillStyle = lin(g, 0, r * rh, 0, r * rh + rh, lite(col, .16), col, dark(col, .16)); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = .8; line(g, [[x0 + 2, r * rh + rh - 3], [x0 + 2, r * rh + 1.8], [x1 - 3, r * rh + 1.8]]); g.stroke();
        }
      }
      for (let i = 0; i < w * h / 60; i++) { g.fillStyle = R() > .5 ? 'rgba(255,255,255,.13)' : 'rgba(20,10,30,.15)'; dot(g, R() * w, R() * h, .4 + R()); }
      g.fillStyle = lin(g, 0, 0, w, 0, 'rgba(255,240,210,.14)', 'rgba(255,240,210,0)', 'rgba(20,8,36,.22)'); g.fillRect(0, 0, w, h);
      if (e.win) { const wx = w / 2, wy = h / 2, ww = Math.min(7, w * .16), hh = h * .3; g.fillStyle = lite(B, .3); rr(g, wx - ww - 3, wy - hh - 3, ww * 2 + 6, hh * 2 + 6, [ww + 3, ww + 3, 1, 1]); g.fill(); g.fillStyle = lin(g, 0, wy - hh, 0, wy + hh, '#1a0f22', pal.glow || '#3a2333'); rr(g, wx - ww, wy - hh, ww * 2, hh * 2, [ww, ww, 0, 0]); g.fill(); }
      g.restore(); g.strokeStyle = dark(B, .68); g.lineWidth = 1.5; rr(g, .8, .8, w - 1.6, h - 1.6, 2.5); g.stroke();
    }
    cache.set(key, c); return c;
  }
  const trim = n => { if (cache.size > n) cache.clear(); };
  function drawBlock(g, e, pal, t) {
    const w = e.w, h = e.h, oy = e.shape === 'roof' ? -h * 2 / 3 : -h / 2;
    g.drawImage(block(e, pal), -w / 2 - .8, oy - .8, w + 1.6, h + 1.6);
    const d = 1 - e.hp / e.max;
    if (e.frozen) { g.fillStyle = 'rgba(150,226,255,.55)'; if (e.shape === 'roof') { line(g, [[0, oy], [w / 2, oy + h], [-w / 2, oy + h]], true); g.fill(); } else g.fillRect(-w / 2, oy, w, h); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const x = -w / 2 + w * (i + .5) / 4; g.beginPath(); g.moveTo(x, oy + h * .15); g.lineTo(x - 5, oy + h * .5); g.stroke(); } }
    if (d > .22) {
      const R = rng(e.v * 31 + 7), n = d > .7 ? 5 : d > .45 ? 3 : 1; g.save(); g.beginPath(); if (e.shape === 'roof') { g.moveTo(0, oy); g.lineTo(w / 2, oy + h); g.lineTo(-w / 2, oy + h); } else g.rect(-w / 2, oy, w, h); g.clip(); g.lineJoin = 'round';
      for (let i = 0; i < n; i++) {
        let x = (R() - .5) * w, y = oy + (i % 2 ? h : 0), dy = (i % 2 ? -1 : 1) * h / 4; const p = [[x, y]];
        for (let k = 0; k < 4; k++) p.push([x += (R() - .5) * Math.min(w, 34) * .8, y += dy * (.6 + R() * .6)]);
        g.strokeStyle = 'rgba(18,8,20,.75)'; g.lineWidth = 2.1; line(g, p); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .7; line(g, p.map(q => [q[0] + 1.3, q[1] + .6])); g.stroke();
      }
      g.restore();
    }
    if (e.shape === 'roof' && e.flag) flag(g, 0, oy, pal, t);
  }
  // Innenwand eines Stockwerks: reine Zierde, verschwindet, sobald der Raum einstürzt
  function inner(g, r, pal) {
    const key = ['in', r.w, r.h, r.mat, pal.id].join(); let c = cache.get(key);
    if (!c) {
      c = canvas(r.w * 2, r.h * 2); const q = c.getContext('2d'); q.scale(2, 2); const B = r.mat === 'wood' ? '#9a6334' : r.mat === 'iron' ? '#6d7484' : pal.stone, D = dark(B, .4), w = r.w, h = r.h;
      q.fillStyle = lin(q, 0, 0, 0, h, dark(B, .62), D, dark(B, .34)); q.fillRect(0, 0, w, h); q.strokeStyle = alpha(dark(B, .75), .6); q.lineWidth = 1.2;
      if (r.mat === 'wood') for (let x = 12; x < w; x += 13) { line(q, [[x, 0], [x, h]]); q.stroke(); }
      else for (let y = 0, i = 0; y < h; y += 14, i++) { line(q, [[0, y], [w, y]]); q.stroke(); for (let x = i % 2 ? 12 : 24; x < w; x += 24) { line(q, [[x, y], [x, y + 14]]); q.stroke(); } }
      const gl = pal.glow || '#ffe9b0'; q.fillStyle = rad(q, w / 2, h * .32, w * .55, alpha(gl, .5), alpha(gl, 0)); q.fillRect(0, 0, w, h);
      for (const s of w > 80 ? [-1, 1] : [0]) { const x = w / 2 + s * w * .3; q.fillStyle = dark(B, .7); rr(q, x - 9, h * .1, 18, h * .4, [9, 9, 1, 1]); q.fill(); q.fillStyle = lin(q, 0, h * .1, 0, h * .5, lite(gl, .4), gl); rr(q, x - 6.5, h * .1 + 2.5, 13, h * .4 - 5, [6.5, 6.5, 0, 0]); q.fill(); q.strokeStyle = dark(B, .7); q.lineWidth = 1.8; line(q, [[x, h * .1], [x, h * .5]]); q.stroke(); line(q, [[x - 7, h * .3], [x + 7, h * .3]]); q.stroke(); }
      q.fillStyle = lin(q, 0, 0, 0, 16, 'rgba(15,5,25,.6)', 'rgba(15,5,25,0)'); q.fillRect(0, 0, w, 16); q.fillStyle = lin(q, 0, 0, 12, 0, 'rgba(15,5,25,.5)', 'rgba(15,5,25,0)'); q.fillRect(0, 0, 12, h);
      cache.set(key, c);
    }
    g.drawImage(c, r.x - r.w / 2, -r.y - r.h, r.w, r.h);
  }
  function flag(g, x, y, pal, t, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#4a2f1c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -40); g.stroke(); g.fillStyle = '#f2bd43'; dot(g, 0, -41, 3);
    g.beginPath(); g.moveTo(0, -38); for (let i = 0; i <= 8; i++) g.lineTo(-i * 4.4, -38 + Math.sin(t * 5 - i * .7) * i * .42 + i * .3); for (let i = 8; i >= 0; i--) g.lineTo(-i * 4.4 + (i === 8 ? 8 : 0), -20 + Math.sin(t * 5 - i * .7) * i * .42 - i * .3); g.closePath();
    g.fillStyle = lin(g, -36, 0, 0, 0, pal.color, lite(pal.color, .25)); g.fill(); g.strokeStyle = dark(pal.color, .5); g.lineWidth = 1; g.stroke(); g.fillStyle = '#fff1c4'; g.save(); g.translate(-13, -29 + Math.sin(t * 5 - 2)); emblem(g, pal.emblem, 5); g.restore(); g.restore();
  }
  function barrel(g, r, h, t) {
    g.fillStyle = lin(g, -r, 0, r, 0, '#e0563c', '#b32a22', '#5e1119'); g.beginPath(); g.moveTo(-r * .85, -h / 2); g.lineTo(r * .85, -h / 2); g.quadraticCurveTo(r * 1.15, 0, r * .85, h / 2); g.lineTo(-r * .85, h / 2); g.quadraticCurveTo(-r * 1.15, 0, -r * .85, -h / 2); g.fill(); g.strokeStyle = '#3a0a10'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#343844'; g.fillRect(-r * .96, -h * .36, r * 1.92, 4.5); g.fillRect(-r * .96, h * .27, r * 1.92, 4.5);
    g.fillStyle = '#ffd25a'; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(9, 0, 5, 6); g.quadraticCurveTo(0, 10, -5, 6); g.quadraticCurveTo(-8, 1, -3, -2); g.quadraticCurveTo(-1, -4, 0, -9); g.fill();
  }

  /* ---------- Katapult ---------- */
  const PIV = [0, -66], ARM = 100;
  function wheel(g, x, y, r) {
    g.save(); g.translate(x, y); g.fillStyle = lin(g, -r, -r, r, r, '#c68545', '#6d3c1a'); dot(g, 0, 0, r); g.fillStyle = '#3d1e0d'; dot(g, 0, 0, r * .74); g.strokeStyle = '#b87840'; g.lineWidth = 4.5; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 4 + .2); g.beginPath(); g.moveTo(-r * .8, 0); g.lineTo(r * .8, 0); g.stroke(); g.restore(); }
    g.strokeStyle = '#59606f'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r - 1, 0, TAU); g.stroke(); g.fillStyle = '#f2bd43'; dot(g, 0, 0, r * .24); g.fillStyle = '#7c4d10'; dot(g, 0, 0, r * .1); g.restore();
  }
  const cup = a => [PIV[0] + Math.cos(a) * ARM, PIV[1] + Math.sin(a) * ARM];
  function beam(g, x0, y0, x1, y1, w) { const L = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.fillStyle = lin(g, 0, -w / 2, 0, w / 2, '#dc9c58', '#ad6a33', '#6b3918'); rr(g, -w / 2, -w / 2, L + w, w, 3); g.fill(); g.strokeStyle = '#4a240c'; g.lineWidth = 1.4; g.stroke(); g.strokeStyle = 'rgba(75,35,10,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -1); g.lineTo(L, 1); g.stroke(); g.restore(); }
  function catapultBack(g) { wheel(g, -58, -17, 15); wheel(g, 62, -17, 15); beam(g, -34, -24, 0, -100, 9); beam(g, 40, -24, 6, -100, 9); }
  function catapult(g, a, type, t, big = 1) {
    const [cx, cy] = cup(a);
    beam(g, PIV[0] - Math.cos(a) * 20, PIV[1] - Math.sin(a) * 20, cx - Math.cos(a) * 10, cy - Math.sin(a) * 10, 11);
    g.strokeStyle = '#e9d3a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(-70, -28); g.lineTo(PIV[0] + Math.cos(a) * 62, PIV[1] + Math.sin(a) * 62); g.stroke();
    g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2);
    if (type) { g.save(); g.translate(0, -8 * big); g.rotate(-a - Math.PI / 2); ball(g, type, 19 * big, t); g.restore(); }
    g.fillStyle = lin(g, -20, 0, 20, 0, '#8b93a3', '#4c5361', '#2a2e38'); g.beginPath(); g.moveTo(-21, -7); g.quadraticCurveTo(-18, 15, 0, 15); g.quadraticCurveTo(18, 15, 21, -7); g.quadraticCurveTo(0, 5, -21, -7); g.fill(); g.strokeStyle = '#1c1f27'; g.lineWidth = 1.4; g.stroke(); g.restore();
    beam(g, -76, -26, 78, -26, 15); beam(g, -52, -30, -4, -104, 11); beam(g, 56, -30, 4, -104, 11); beam(g, -12, -108, 26, -108, 13);
    g.fillStyle = '#f2bd43'; dot(g, PIV[0], PIV[1], 8); g.fillStyle = '#7c4d10'; dot(g, PIV[0], PIV[1], 3.4);
    g.save(); g.translate(26, -34); g.fillStyle = '#a5182c'; line(g, [[-15, 0], [15, 0], [15, 17], [0, 25], [-15, 17]], true); g.fill(); g.strokeStyle = '#f2bd43'; g.lineWidth = 2; g.stroke(); g.translate(0, 10); g.fillStyle = '#ffe9ae'; emblem(g, 'cross', 7); g.restore();
    wheel(g, -46, -19, 19); wheel(g, 50, -19, 19);
  }

  /* ---------- Drache (fliegt nach rechts, Ursprung = Brust) ---------- */
  function dragon(g, t, fire) {
    const f = Math.sin(t * 9), R1 = '#e23a2a', R2 = '#8f1420', R3 = '#4a0a18', B = '#ffb84a'; g.save(); g.lineJoin = g.lineCap = 'round';
    const wing = (dark_, off) => { const u = f * 74 + off; g.fillStyle = dark_ ? lin(g, 0, -140, 0, 20, R3, R2) : lin(g, -20, -150, 10, 10, '#ff8a4a', '#c0222a'); g.beginPath(); g.moveTo(26, -14); g.quadraticCurveTo(14, -80 - u * .6, -34, -118 - u); g.quadraticCurveTo(-52, -74 - u * .7, -84, -84 - u * .55); g.quadraticCurveTo(-82, -48 - u * .4, -122, -44 - u * .2); g.quadraticCurveTo(-92, -22, -100, 0); g.quadraticCurveTo(-60, -14, -40, 6); g.closePath(); g.fill(); g.strokeStyle = R3; g.lineWidth = 3; g.stroke(); g.lineWidth = 4; for (const [x, y] of [[-34, -118 - u], [-84, -84 - u * .55], [-122, -44 - u * .2]]) { g.beginPath(); g.moveTo(22, -14); g.quadraticCurveTo((x + 22) / 2 + 8, y * .7 - 20, x, y); g.stroke(); } };
    g.save(); g.translate(16, 2); wing(true, 14); g.restore();
    g.strokeStyle = R3; g.lineWidth = 27; const tail = () => { g.beginPath(); g.moveTo(-40, 8); g.bezierCurveTo(-90, 24, -120, -14 + f * 8, -168, 10 - f * 12); }; tail(); g.stroke(); g.strokeStyle = R1; g.lineWidth = 21; tail(); g.stroke();
    g.fillStyle = R2; line(g, [[-160, 2 - f * 12], [-206, -10 - f * 16], [-190, 12 - f * 14], [-204, 34 - f * 14], [-160, 20 - f * 12]], true); g.fill();
    g.fillStyle = lin(g, 0, -34, 0, 38, '#ff6a45', R1, R2); g.beginPath(); g.ellipse(0, 4, 62, 33, -.08, 0, TAU); g.fill(); g.strokeStyle = R3; g.lineWidth = 3; g.stroke();
    g.strokeStyle = R3; g.lineWidth = 37; const neck = () => { g.beginPath(); g.moveTo(44, -4); g.bezierCurveTo(82, -20, 78, -58, 112, -56); }; neck(); g.stroke(); g.strokeStyle = R1; g.lineWidth = 31; neck(); g.stroke();
    g.strokeStyle = B; g.lineWidth = 11; g.beginPath(); g.moveTo(-34, 27); g.quadraticCurveTo(34, 38, 62, 6); g.quadraticCurveTo(84, -20, 96, -42); g.stroke(); g.strokeStyle = '#c9782a'; g.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const k = i / 8, x = -28 + k * 100, y = 34 - k * k * 40; g.beginPath(); g.moveTo(x - 3, y - 7); g.lineTo(x + 3, y + 3); g.stroke(); }
    g.fillStyle = B; for (const [x, y, s] of [[-52, -14, 9], [-30, -28, 12], [-6, -32, 13], [48, -34, 12], [64, -52, 11], [84, -72, 11]]) { line(g, [[x - s * .7, y + 5], [x - s * .5, y - s], [x + s * .7, y + 3]], true); g.fill(); }
    for (const x of [-26, 14]) { g.strokeStyle = R3; g.lineWidth = 13; line(g, [[x, 26], [x - 14, 44], [x - 2, 52]]); g.stroke(); g.strokeStyle = R1; g.lineWidth = 8; g.stroke(); g.fillStyle = '#fff0d0'; for (let i = 0; i < 3; i++) { line(g, [[x - 4 + i * 5, 50], [x + 3 + i * 5, 61], [x + 1 + i * 5, 49]], true); g.fill(); } }
    g.save(); g.translate(118, -60); g.rotate(fire ? .42 : .08); g.fillStyle = '#fff0d0'; for (const s of [0, 9]) { g.beginPath(); g.moveTo(-14 + s, -15); g.quadraticCurveTo(-34 + s, -26, -42 + s, -46); g.quadraticCurveTo(-18 + s, -38, -3 + s, -19); g.fill(); }
    g.fillStyle = R2; g.beginPath(); g.moveTo(-14, 10); g.lineTo(46, fire ? 28 : 15); g.lineTo(44, fire ? 36 : 22); g.lineTo(-4, 23); g.closePath(); g.fill(); g.fillStyle = lin(g, 0, -22, 0, 16, '#ff7a50', R1); g.beginPath(); g.moveTo(-23, 12); g.quadraticCurveTo(-26, -20, 2, -22); g.quadraticCurveTo(24, -20, 34, -8); g.quadraticCurveTo(56, -9, 57, 5); g.lineTo(52, 13); g.lineTo(4, 14); g.closePath(); g.fill(); g.strokeStyle = R3; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { line(g, [[14 + i * 8, 12], [17 + i * 8, 21], [21 + i * 8, 12]], true); g.fill(); } g.fillStyle = R3; dot(g, 48, -2, 2.6); g.fillStyle = '#ffe14a'; g.beginPath(); g.moveTo(6, -12); g.lineTo(24, -5); g.quadraticCurveTo(14, 3, 6, -3); g.fill(); g.fillStyle = '#1a0508'; g.beginPath(); g.ellipse(14, -5, 1.8, 4, 0, 0, TAU); g.fill(); g.strokeStyle = R3; g.lineWidth = 3.4; line(g, [[3, -15], [26, -6]]); g.stroke(); g.restore();
    wing(false, 0); g.restore();
  }

  /* ---------- Landschaft (vorgerendert je Welt) ---------- */
  const X0 = -1700, XW = 4600;
  function scenery(T, seed) {
    const R = rng(seed * 101 + 5), SC = .6, mk = (h, f) => { const c = canvas(XW * SC, h * SC), g = c.getContext('2d'); g.scale(SC, SC); g.translate(0, h); f(g, h); return { c, h }; };
    const ridge = (n, lo, hi) => [...Array(n + 1)].map((_, i) => [i / n * XW, -(lo + (hi - lo) * (i % 2 ? .55 + R() * .45 : R() * .4))]);
    const far = mk(560, (g) => {
      for (const [k, lo, hi, n] of [[.45, 230, 520, 18], [0, 130, 390, 22]]) {
        const p = ridge(n, lo, hi), c = mix(T.mount, T.sky[2], k);
        g.fillStyle = lin(g, 0, -hi, 0, 0, c, mix(c, T.sky[2], .55)); line(g, [[0, 0], ...p, [XW, 0]], true); g.fill();
        for (let i = 1; i < p.length - 1; i++) if (p[i][1] < p[i - 1][1] && p[i][1] < p[i + 1][1]) {
          const [x, y] = p[i], [rx, ry] = p[i + 1]; g.fillStyle = alpha(dark(c, .5), .28); g.beginPath(); g.moveTo(x, y); g.lineTo(rx, ry); g.lineTo(rx, 0); g.lineTo(x - 20, 0); g.quadraticCurveTo(x + 30, y * .5, x, y); g.fill();
          if (T.snow !== 0 && -y > hi * .6) { const q = .24, lx = x + (p[i - 1][0] - x) * q, ly = y + (p[i - 1][1] - y) * q, sx = x + (rx - x) * q, sy = y + (ry - y) * q; g.fillStyle = alpha(lite(T.sky[2], .6), .85); g.beginPath(); g.moveTo(x, y); g.lineTo(sx, sy); g.lineTo(x + (sx - x) * .5, sy - 6); g.lineTo(x + 4, sy + 14); g.lineTo(x - (x - lx) * .45, ly - 5); g.lineTo(lx, ly); g.fill(); }
        }
      }
    });
    const hill = (g, base, amp, c, c2) => { const a = R() * 9, f = x => -(base + Math.sin(x * .0031 + a) * amp + Math.sin(x * .0083 + a * 2) * amp * .35); g.fillStyle = lin(g, 0, -base - amp, 0, 0, c, c2); g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= XW; x += 20) g.lineTo(x, f(x)); g.lineTo(XW, 0); g.fill(); return f; };
    const tree = (g, x, y, s, c) => {
      g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = dark(c, .55); g.fillRect(-3, -16, 6, 20);
      if (T.tree === 'pine') for (let i = 0; i < 4; i++) { const w = 26 - i * 5, yy = -10 - i * 17; g.fillStyle = dark(c, .12); line(g, [[-w, yy], [0, yy - 30], [w, yy]], true); g.fill(); g.fillStyle = T.weather === 'snow' ? '#f2f8ff' : lite(c, .12); line(g, [[-w, yy], [0, yy - 30], [-w * .1, yy - 5]], true); g.fill(); }
      else if (T.tree === 'dead') { g.strokeStyle = dark(c, .6); g.lineWidth = 5; g.lineCap = 'round'; for (const p of [[[0, 0], [2, -40], [-4, -74]], [[1, -34], [18, -56], [20, -74]], [[0, -44], [-16, -58], [-26, -60]]]) { line(g, p); g.stroke(); g.lineWidth = 3; } }
      else if (T.tree === 'palm') { g.strokeStyle = '#8c5a30'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(6, -40, 14, -74); g.stroke(); g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round'; for (const a of [-2.9, -2.3, -1.6, -.8, -.2]) { g.beginPath(); g.moveTo(14, -74); g.quadraticCurveTo(14 + Math.cos(a) * 24, -84 + Math.sin(a) * 18, 14 + Math.cos(a) * 42, -62 + Math.sin(a) * 14); g.stroke(); } }
      else { for (const [dx, dy, r] of [[-13, -30, 17], [13, -28, 16], [0, -46, 21]]) { g.fillStyle = dark(c, .2); dot(g, dx, dy, r); } for (const [dx, dy, r] of [[-16, -34, 11], [-5, -52, 14], [9, -33, 9]]) { g.fillStyle = lite(c, .1); dot(g, dx, dy, r); } }
      g.restore();
    };
    const mid = mk(430, (g) => {
      const c = mix(T.hill, T.sky[2], .4), f = hill(g, 170, 50, lite(c, .08), mix(c, T.sky[2], .25));
      const B = dark(mix(T.mount, T.sky[2], .25), .14); // ferne Burg
      for (const cx of [1500, 3300]) { const y = f(cx) + 24; g.fillStyle = dark(B, .12); for (const [x, w, h] of [[-90, 44, 90], [-46, 92, 62], [46, 38, 108], [-22, 42, 134]]) { g.fillRect(cx + x, y - h, w, h); for (let i = 0; i < w - 6; i += 14) g.fillRect(cx + x + i, y - h - 8, 8, 9); } for (const [x, h] of [[-68, 98], [65, 116], [-1, 142]]) { g.fillStyle = dark(mix(T.roofFar || '#a4324a', T.sky[2], .3), .1); line(g, [[cx + x - 25, y - h], [cx + x, y - h - 52], [cx + x + 25, y - h]], true); g.fill(); } g.fillStyle = alpha('#ffe09a', .8); for (const [x, h] of [[-3, 100], [-70, 60], [62, 74]]) g.fillRect(cx + x, y - h, 6, 11); }
      for (let i = 0; i < 70; i++) { const x = R() * XW; tree(g, x, f(x) + 6, .5 + R() * .35, c); }
    });
    const near = mk(330, (g) => {
      const c = T.hill, f = hill(g, 82, 26, lite(c, .1), dark(c, .14));
      for (let i = 0; i < 46; i++) { const x = i / 46 * XW + R() * 70; tree(g, x, f(x) + 7, .85 + R() * .6, mix(T.leaf || c, dark(c, .2), R() * .5)); }
      for (let i = 0; i < 40; i++) { g.fillStyle = alpha(lite(c, .25), .25); const x = R() * XW; g.beginPath(); g.ellipse(x, f(x) * R() * .7, 50 + R() * 80, 5, 0, 0, TAU); g.fill(); }
    });
    // Boden
    const GH = 460, gc = canvas(XW * .8, (GH + 40) * .8), g = gc.getContext('2d'); g.scale(.8, .8); g.translate(0, 40);
    g.fillStyle = lin(g, 0, 0, 0, GH, T.soil, dark(T.soil, .55), dark(T.soil, .75)); g.fillRect(0, 0, XW, GH);
    for (let i = 0; i < 420; i++) { const x = R() * XW, y = 34 + R() * R() * 380, r = 4 + R() * 13; g.fillStyle = alpha(R() > .5 ? lite(T.soil, .2) : dark(T.soil, .55), .4); rr(g, x, y, r * 2, r * 1.1, r * .5); g.fill(); g.fillStyle = 'rgba(255,255,255,.09)'; rr(g, x + 2, y + 1.5, r, 2, 1); g.fill(); }
    g.fillStyle = lin(g, 0, 0, 0, 34, lite(T.grass, .14), T.grass, dark(T.grass, .35)); g.beginPath(); g.moveTo(0, 0); g.lineTo(XW, 0); for (let x = XW; x >= 0; x -= 22) g.quadraticCurveTo(x + 11, 22 + R() * 24, x, 18 + R() * 5); g.fill();
    g.fillStyle = alpha(lite(T.grass, .45), .6); g.fillRect(0, 0, XW, 3);
    for (let i = 0; i < 2300; i++) { const x = R() * XW, h = 4 + R() * 9, b = R() * 5 - 2; g.strokeStyle = R() > .5 ? lite(T.grass, .16) : dark(T.grass, .14); g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, 3); g.quadraticCurveTo(x, -h * .5, x + b, -h); g.stroke(); }
    if (T.flower) for (let i = 0; i < 170; i++) { const x = R() * XW, h = 6 + R() * 9; g.fillStyle = T.flower[i % T.flower.length]; for (let k = 0; k < 4; k++) dot(g, x + Math.cos(k * 1.57) * 2, -h + Math.sin(k * 1.57) * 2, 1.7); g.fillStyle = '#ffe37a'; dot(g, x, -h, 1.3); }
    const clouds = [...Array(9)].map(() => ({ x: R() * 3400 - 900, y: -(380 + R() * 420), s: .6 + R() * 1.1, v: 4 + R() * 9, i: R() * 3 | 0 }));
    const cl = [0, 1, 2].map(() => { const c = canvas(320, 130), g = c.getContext('2d'); const ps = [...Array(8)].map((_, i) => [45 + i * 32 + R() * 10, 88 - Math.sin((i + .5) / 8 * Math.PI) * 38 - R() * 10, 22 + Math.sin((i + .5) / 8 * Math.PI) * 24]); g.fillStyle = mix(T.cloud, T.sky[1], .45); ps.forEach(p => dot(g, p[0], p[1] + 5, p[2])); g.fillStyle = T.cloud; ps.forEach(p => dot(g, p[0] - 3, p[1] - 5, p[2] - 4)); g.globalCompositeOperation = 'destination-out'; g.fillStyle = lin(g, 0, 78, 0, 118, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)'); g.fillRect(0, 78, 320, 60); return c; });
    const stars = T.stars ? [...Array(130)].map(() => [R(), R() * .7, .5 + R() * 1.5, R() * 6]) : [];
    return { far, mid, near, ground: gc, clouds, cl, stars };
  }
  function backdrop(g, W, H, T, sc, cam, t) {
    const gy = cam.gy; // Bildschirm-y des Bodens
    g.fillStyle = lin(g, 0, Math.min(0, gy - H), 0, gy, ...T.sky); g.fillRect(0, 0, W, H);
    for (const s of sc.stars) { g.globalAlpha = .45 + .5 * Math.sin(t * 1.4 + s[3]); g.fillStyle = '#fff'; dot(g, s[0] * W, s[1] * gy, s[2]); } g.globalAlpha = 1;
    const sx = W * T.sun[0], sy = gy * T.sun[1], sr = Math.max(26, Math.min(W, H) * T.sun[2]);
    g.fillStyle = rad(g, sx, sy, sr * 6, alpha(T.sunc, .75), alpha(T.sunc, .2), alpha(T.sunc, 0)); g.fillRect(sx - sr * 6, sy - sr * 6, sr * 12, sr * 12); g.fillStyle = lite(T.sunc, T.stars ? .45 : .8); dot(g, sx, sy, sr);
    if (T.stars) { g.fillStyle = alpha('#8d93c4', .35); dot(g, sx - sr * .3, sy - sr * .2, sr * .22); dot(g, sx + sr * .35, sy + sr * .25, sr * .15); dot(g, sx + sr * .1, sy - sr * .5, sr * .1); }
    const lay = (L, p, dy) => { const z = cam.z * (.55 + p * .45); g.drawImage(L.c, W / 2 + (X0 - cam.x * p + 200 * (1 - p)) * z, gy - L.h * z + dy * z, XW * z, L.h * z); };
    g.globalAlpha = T.stars ? .35 : .92; for (const c of sc.clouds) { const z = cam.z * .7, x = ((c.x + t * c.v + 1300) % 3600) - 1300; g.drawImage(sc.cl[c.i], W / 2 + (x - cam.x * .12) * z, gy + c.y * z, 320 * c.s * z, 130 * c.s * z); } g.globalAlpha = 1;
    lay(sc.far, .2, 0); lay(sc.mid, .4, 0);
    g.fillStyle = lin(g, 0, gy - 260 * cam.z, 0, gy, alpha(T.sky[2], 0), alpha(T.sky[2], .55)); g.fillRect(0, gy - 260 * cam.z, W, 260 * cam.z);
    lay(sc.near, .7, 0);
  }
  const ground = (g, sc, T) => { g.fillStyle = dark(T.soil, .75); g.fillRect(X0, 440, XW, 2600); g.drawImage(sc.ground, X0, -40, XW, 500); };

  return { dragon, rng, mix, lite, dark, alpha, canvas, rr, lin, rad, dot, line, ball, knight, emblem, drawBlock, trim, inner, flag, barrel, catapultBack, catapult, cup, scenery, backdrop, ground, PIV, ARM, TAU };
})();
