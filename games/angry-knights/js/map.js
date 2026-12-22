/* Weltkarte: 200 Reiche als gezeichnete Länder. Größe und Grenzen sind unregelmäßig. Es wird immer nur der sichtbare Ausschnitt gemalt. */
const RealmMap = (() => {
  const { rng, mix, lite, dark, alpha, lin, dot, line, emblem } = Art, M = 34;
  let W = 0, height = 0, cells = [];
  /* Ländergrenzen: Jedes Reich hat einen Mittelpunkt und ein Gewicht (Power-Diagramm). Zeilen mit
     wechselnder Anzahl, Breite und Höhe ergeben große und kleine Länder; Meerespunkte formen die Küste. */
  function clip(P, a, b) { // behält die Seite von a; jede Kante merkt sich ihren Nachbarn
    const dx = b.x - a.x, dy = b.y - a.y, c = (b.x * b.x + b.y * b.y - b.w - a.x * a.x - a.y * a.y + a.w) / 2, f = p => p.x * dx + p.y * dy - c, out = [];
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = f(p), v = f(q), cut = () => ({ x: p.x + (q.x - p.x) * u / (u - v), y: p.y + (q.y - p.y) * u / (u - v) }); if (u <= 0) { out.push(p); if (v > 0) out.push({ ...cut(), n: b.id }); } else if (v <= 0) out.push({ ...cut(), n: p.n }); }
    return out;
  }
  function wobble(a, b, id) { // gemeinsame Grenze: von beiden Seiten dieselbe Linie
    const flip = a.x > b.x || a.x === b.x && a.y > b.y, [s, e] = flip ? [b, a] : [a, b], R = rng(id), dx = e.x - s.x, dy = e.y - s.y, len = Math.hypot(dx, dy), n = Math.max(2, Math.round(len / 20)), p = [], amp = Math.min(.09, 9 / (len || 1));
    for (let i = 0; i <= n; i++) { const k = i / n, q = i && i < n ? (R() - .5) * 2 * amp : 0; p.push([s.x + dx * k - dy * q, s.y + dy * k + dx * q]); } if (flip) p.reverse(); p.pop(); return p;
  }
  function layout(w) {
    if (w === W && cells.length) return { height }; W = w; const R = rng(4711), U = w - M * 2, S = []; let y = 46, r = 0, last = 0, row = 0; const max = Math.max(1, Math.floor(U / 158));
    while (r < REALMS) {
      let n = Math.max(1, Math.min(max, Math.round(U / 222 * (.6 + R() * .85)))); if (n === last) n = n < max && (n === 1 || R() < .5) ? n + 1 : Math.max(1, n - 1); n = Math.min(n, REALMS - r); last = n;
      const h = Math.max(168, Math.min(300, U / n * (.72 + R() * .3))), g = [...Array(n)].map(() => .55 + R() * 1.1), min = Math.min(146, U / n), sum = g.reduce((a, b) => a + b, 0), free = U - min * n; let x = M; const L = [];
      for (let i = 0; i < n; i++) { const cw = min + free * g[i] / sum; L.push({ x: x + cw / 2, y: y + h / 2 + (R() - .5) * h * (n > 1 ? .22 : .05), w: (Math.min(cw, h * 1.25) * .42) ** 2 }); x += cw; }
      if (row % 2) L.reverse(); for (const q of L) S.push({ ...q, id: r++ }); y += h; row++;
    }
    height = y + 70; const sea = []; let id = 1000;
    for (const side of [0, 1]) for (let q = -40; q < y + 60; q += 62 + R() * 50) sea.push({ x: side ? w + 22 - R() * 34 : R() * 34 - 22, y: q, w: 0, id: id++ });
    for (const e of [0, 1]) for (let q = 20; q < w; q += 70 + R() * 50) sea.push({ x: q, y: e ? y + 34 - R() * 26 : R() * 26 - 8, w: 0, id: id++ });
    const all = [...S, ...sea];
    cells = S.map(a => {
      let P = [{ x: -60, y: -60, n: 1 }, { x: w + 60, y: -60, n: 1 }, { x: w + 60, y: y + 90, n: 1 }, { x: -60, y: y + 90, n: 1 }]; for (const b of all) if (b !== a && Math.abs(b.y - a.y) < 700) P = clip(P, a, b);
      let A = 0, cx = 0, cy = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = p.x * q.y - q.x * p.y; A += k; cx += (p.x + q.x) * k; cy += (p.y + q.y) * k; }); cx /= 3 * A; cy /= 3 * A; A = Math.abs(A / 2);
      const p = P.flatMap((q, i) => wobble(q, P[(i + 1) % P.length], Math.min(a.id, q.n) * 5003 + Math.max(a.id, q.n))), xs = p.map(q => q[0]), ys = p.map(q => q[1]), s = Math.max(.72, Math.min(1.75, Math.sqrt(A) / 205));
      return { p, A, s, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), cx, foot: cy + 20 * s };
    });
    return { height };
  }
  // Schaltfläche: Schloss samt Namensschild
  const box = r => { const c = cells[r], w = Math.max(138, 104 * c.s), t = c.foot - 90 * c.s; return { x: c.cx - w / 2, y: t, w, h: c.foot + 56 - t, cy: c.foot - 20 }; };
  function at(x, y) { for (let r = 0; r < cells.length; r++) { const c = cells[r]; if (x < c.x0 || x > c.x1 || y < c.y0 || y > c.y1) continue; let I = false; for (let i = 0, j = c.p.length - 1; i < c.p.length; j = i++) { const a = c.p[i], b = c.p[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) I = !I; } if (I) return r; } return -1; }
  function icon(g, x, y, Z, s, won) {
    const col = Z.color, st = mix(Z.B.stone, '#ffffff', .15); g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(20,8,30,.28)'; g.beginPath(); g.ellipse(4, 1, 50, 9, 0, 0, 7); g.fill();
    const part = (x, w, h, roof) => { g.fillStyle = lin(g, x, 0, x + w, 0, lite(st, .3), st, dark(st, .35)); g.fillRect(x, -h, w, h); g.strokeStyle = dark(st, .7); g.lineWidth = 1.6; g.strokeRect(x, -h, w, h); if (roof) { g.fillStyle = lin(g, x, 0, x + w, 0, lite(col, .3), col, dark(col, .4)); line(g, [[x - 4, -h], [x + w / 2, -h - roof], [x + w + 4, -h]], true); g.fill(); g.strokeStyle = dark(col, .6); g.stroke(); } else for (let i = 0; i < 3; i++) { g.fillStyle = st; g.fillRect(x + i * (w - 7) / 2, -h - 6, 7, 7); g.strokeRect(x + i * (w - 7) / 2, -h - 6, 7, 6); } };
    part(-15, 30, 52, 30); part(-24, 48, 30); part(-42, 21, 40, 24); part(21, 21, 40, 24);
    g.fillStyle = '#2a1424'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-7, -11); g.arc(0, -11, 7, Math.PI, 0); g.lineTo(7, 0); g.fill(); g.fillStyle = '#ffd97a'; g.fillRect(-3, -43, 6, 9); g.fillRect(-34, -30, 5, 8); g.fillRect(29, -30, 5, 8);
    g.strokeStyle = '#3a2016'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -80); g.lineTo(0, -100); g.stroke(); g.fillStyle = won ? '#d8262f' : col; line(g, [[0, -100], [21, -94], [0, -87]], true); g.fill(); g.strokeStyle = 'rgba(30,10,20,.6)'; g.lineWidth = 1; g.stroke(); g.restore();
  }
  function decor(g, x, y, b, R) {
    const s = .75 + R() * .5; g.save(); g.translate(x, y); g.scale(s, s); const pine = c => { g.fillStyle = dark(c, .5); g.fillRect(-1.5, -4, 3, 6); for (let i = 0; i < 3; i++) { g.fillStyle = i ? c : dark(c, .2); line(g, [[-9 + i * 2, -3 - i * 7], [0, -16 - i * 7], [9 - i * 2, -3 - i * 7]], true); g.fill(); } };
    const mount = (c, snow) => { g.fillStyle = c; line(g, [[-20, 2], [0, -28], [20, 2]], true); g.fill(); g.fillStyle = dark(c, .35); line(g, [[0, -28], [20, 2], [3, 2], [-3, -12]], true); g.fill(); if (snow) { g.fillStyle = snow; line(g, [[0, -28], [6, -19], [1, -16], [-2, -20], [-6, -19]], true); g.fill(); } };
    const round = c => { g.fillStyle = '#5a3820'; g.fillRect(-1.5, -5, 3, 7); g.fillStyle = dark(c, .25); dot(g, 0, -12, 9); g.fillStyle = c; dot(g, -2, -14, 6.5); };
    const q = R();
    if (b === 0) q < .75 ? round('#5a9c3c') : mount('#94a08c', '#ffffff'); else if (b === 1) q < .75 ? round(q < .4 ? '#c9592a' : '#e0982f') : mount('#a07a68', '#ffffff'); else if (b === 2) q < .55 ? pine('#5f8f96') : mount('#9db4cf', '#ffffff'); else if (b === 3) pine('#28603c');
    else if (b === 4) { if (q < .5) { g.fillStyle = '#4a7478'; g.beginPath(); g.ellipse(0, 0, 17, 5, 0, 0, 7); g.fill(); } else { g.strokeStyle = '#3f3a24'; g.lineWidth = 2.5; line(g, [[0, 2], [0, -14], [-7, -22]]); g.stroke(); line(g, [[0, -10], [7, -19]]); g.stroke(); } }
    else if (b === 5 || b === 6 && q < .35) { g.strokeStyle = '#8c5a30'; g.lineWidth = 3; line(g, [[0, 2], [2, -10], [5, -19]]); g.stroke(); g.strokeStyle = '#3f9150'; for (const a of [-2.8, -2, -1.1, -.3]) { g.beginPath(); g.moveTo(5, -19); g.quadraticCurveTo(5 + Math.cos(a) * 8, -25 + Math.sin(a) * 4, 5 + Math.cos(a) * 14, -17 + Math.sin(a) * 4); g.stroke(); } }
    else if (b === 6) { g.strokeStyle = '#c9984a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-6, -10, 2, -1); g.quadraticCurveTo(9, -8, 17, 0); g.stroke(); }
    else if (b === 7) { g.fillStyle = '#a4552f'; g.beginPath(); g.moveTo(-15, 2); g.lineTo(-11, -20); g.lineTo(9, -22); g.lineTo(15, 2); g.fill(); g.fillStyle = '#d98d5a'; g.fillRect(-11, -20, 20, 4); g.fillStyle = 'rgba(60,15,10,.3)'; g.fillRect(3, -16, 9, 18); }
    else if (b === 8) { mount('#4a2a30'); g.fillStyle = '#ff7a1f'; line(g, [[-4, -22], [0, -28], [4, -22], [1, -10], [-1, -17]], true); g.fill(); } else q < .6 ? pine('#2c3a70') : mount('#4a4f92', '#c8ccff');
    g.restore();
  }
  // info(r) -> { open, stars, won }, cur = aktuelles Reich
  function draw(g, w, h, top, info, cur) {
    g.fillStyle = lin(g, 0, 0, w, h, '#2f86a6', '#1f6489'); g.fillRect(0, 0, w, h); g.save(); g.translate(0, -top);
    const list = []; cells.forEach((c, r) => { if (c.y1 > top - 30 && c.y0 < top + h + 30) list.push(r); });
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.6; for (let y = top / 200 | 0; y <= (top + h) / 200; y++) for (let i = 0; i < 9; i++) { const R = rng(y * 31 + i), x = R() * W, q = y * 200 + R() * 200; g.beginPath(); g.moveTo(x, q); g.quadraticCurveTo(x + 6, q - 6, x + 12, q); g.quadraticCurveTo(x + 18, q - 6, x + 24, q); g.stroke(); }
    g.lineJoin = 'round';
    for (const [lw, c] of [[34, 'rgba(150,222,232,.22)'], [18, 'rgba(190,240,240,.4)'], [8, '#f2dfac']]) { g.strokeStyle = c; g.lineWidth = lw; for (const r of list) { line(g, cells[r].p, true); g.stroke(); } }
    for (const r of list) {
      const Z = World.realm(r), c = cells[r], R = rng(r * 577 + 9), w = c.x1 - c.x0, hh = c.y1 - c.y0; g.save(); line(g, c.p, true); g.clip(); g.fillStyle = Z.B.map; g.fillRect(c.x0, c.y0, w, hh);
      for (let k = 0; k < c.A / 5500; k++) { g.fillStyle = k % 2 ? alpha(lite(Z.B.map, .4), .25) : alpha(dark(Z.B.map, .4), .14); g.beginPath(); g.ellipse(c.x0 + R() * w, c.y0 + R() * hh, 24 + R() * 44, 9 + R() * 16, 0, 0, 7); g.fill(); }
      g.strokeStyle = alpha(Z.color, .55); g.lineWidth = 13; line(g, c.p, true); g.stroke();
      const D = []; for (let k = 0; k < c.A / 1150; k++) D.push([c.x0 + 8 + R() * (w - 16), c.y0 + 26 + R() * (hh - 34)]); D.sort((a, b) => a[1] - b[1]);
      for (const [x, y] of D) if (!(Math.abs(x - c.cx) < 56 * c.s && y > c.foot - 78 * c.s && y < c.foot + 26) && !(Math.abs(x - c.cx) < 82 && y > c.foot && y < c.foot + 82)) decor(g, x, y, Z.biome, R); g.restore();
    }
    g.setLineDash([9, 6]); g.strokeStyle = 'rgba(50,24,30,.75)'; g.lineWidth = 2.4; for (const r of list) { line(g, cells[r].p, true); g.stroke(); } g.setLineDash([]);
    g.lineCap = 'round'; g.setLineDash([1, 11]); const from = Math.max(0, list[0] - 1); for (const [lw, c] of [[7.5, '#4a1626'], [4.5, '#fff1c8']]) { g.strokeStyle = c; g.lineWidth = lw; for (let r = from; r <= list[list.length - 1]; r++) if (r + 1 < REALMS) { const a = cells[r], b = cells[r + 1], dx = b.cx - a.cx, dy = b.foot - a.foot, k = r % 2 ? .13 : -.13; g.beginPath(); g.moveTo(a.cx, a.foot + 5); g.quadraticCurveTo(a.cx + dx / 2 - dy * k, a.foot + 5 + dy / 2 + dx * k, b.cx, b.foot + 5); g.stroke(); } } g.setLineDash([]);
    for (const r of list) {
      const Z = World.realm(r), c = cells[r], I = info(r), cx = c.cx, cy = c.foot; icon(g, cx, cy, Z, c.s, I.won);
      if (!I.open) { g.fillStyle = 'rgba(44,30,58,.6)'; line(g, c.p, true); g.fill(); g.save(); g.translate(cx, cy - 34 * c.s); g.scale(c.s, c.s); g.strokeStyle = '#e8d9b8'; g.lineWidth = 5; g.beginPath(); g.arc(0, -10, 10, Math.PI, 0); g.lineTo(10, 0); g.moveTo(-10, -10); g.lineTo(-10, 0); g.stroke(); g.fillStyle = '#e8d9b8'; Art.rr(g, -16, -2, 32, 25, 5); g.fill(); g.fillStyle = '#3a2030'; dot(g, 0, 8, 4); g.fillRect(-1.6, 8, 3.2, 9); g.restore(); }
    }
    if (list.includes(cur)) { const c = cells[cur], K = KNIGHTS.fire; g.strokeStyle = '#ffd84d'; g.lineWidth = 5; line(g, c.p, true); g.stroke(); g.save(); g.translate(Math.max(24, c.cx - 62 * c.s), c.foot + 6); g.scale(.72, .72); Art.knight(g, { color: K.color, trim: K.trim, emblem: K.emblem, helm: 0, arms: 1, t: 1, seed: .5, look: 1 }); g.translate(0, -96); Art.ball(g, 'fire', 17, 0); g.restore(); }
    g.restore();
  }
  return { layout, box, at, draw, get cells() { return cells; } };
})();
