'use strict';
// ---------- Nivel 1: el pueblo. Scroll lateral con franja de suelo (tipo beat 'em up) ----------
const LV = { W: CAT.x1, VW: 3900, H: 480, GY: 330, HORIZON: 366, Y0: 382, Y1: 466, X0: 40, X1: 3855, C0: 0, C1: 3900 };
// Zona activa: límites del paso y de la cámara
const ZONES = { pueblo: { Y0: 382, Y1: 466, X0: 40, X1: 3855, C0: 0, C1: 3900 }, catedral: { Y0: 402, Y1: 450, X0: CAT.x0 + 26, X1: CAT.x1 - 26, C0: CAT.x0, C1: CAT.x1 } };
const POND = { x: 1650, y: 433, rx: 112, ry: 27 }, SIGIL = { x: 2420, y: 425, rx: 160, ry: 38 };
const solid = new Uint8Array((LV.W >> 1) * (LV.H >> 1)), occl = new Uint8Array(solid.length);

function stamp(x0, y0, x1, y1, h, block = true) {
  for (let y = Math.max(0, y0 >> 1); y <= Math.min((LV.H >> 1) - 1, y1 >> 1); y++) for (let x = Math.max(0, x0 >> 1); x <= Math.min((LV.W >> 1) - 1, x1 >> 1); x++) { const i = y * (LV.W >> 1) + x; occl[i] = Math.max(occl[i], Math.min(255, h)); if (block) solid[i] = 1; }
}
const isSolid = (x, y) => x < LV.X0 || x > LV.X1 || y < LV.Y0 || y > LV.Y1 || solid[(y >> 1) * (LV.W >> 1) + (x >> 1)] > 0;
const pondD = (x, y) => Math.hypot((x - POND.x) / POND.rx, (y - POND.y) / POND.ry) + (vnoise(x / 17, y / 8, 3) - .5) * .42;
const PUDDLES = [[400, 436, 44, 8], [640, 450, 40, 8], [850, 446, 54, 10], [1210, 420, 34, 7], [1400, 450, 48, 9], [2060, 448, 52, 10], [2740, 440, 46, 9], [3080, 452, 34, 7]];
const puddleD = (x, y) => { let d = 9; for (const [a, b, c, e] of PUDDLES) if (Math.abs(x - a) < c * 1.6) d = Math.min(d, Math.hypot((x - a) / c, (y - b) / e) + (vnoise(x / 9, y / 4, 8) - .5) * .6); return d; };

function buildGround() {
  const W = LV.W, H = LV.H - LV.GY, g = new Spr(W, H, 0, H), r = RNG(12);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x >= LV.VW) { const c = x >= CAT.x0 && catFloor(x, y + LV.GY); if (c) g.set(x, y, c[0], c[1], c[2] || 0, c[3] || 0, c[4] || 0, 0); continue; }
    const Y = y + LV.GY, edge = LV.HORIZON - 12 + Math.sin(x / 70) * 5 + vnoise(x / 22, 1) * 8; if (Y < edge) continue;
    const n = fbm(x / 46, y / 17, 2), n2 = vnoise(x / 7, y / 3, 9);
    // hierba muerta de base
    let m = M.GRASS, s = 1.5 + n * 2.6 + (n2 > .62 ? .8 : 0), nx = 0, ny = .12;
    // calzada: adoquines irregulares
    const wob = (vnoise(x / 40, 5) - .5) * 14, mid = 424 + wob, half = 34 + (vnoise(x / 60, 2) - .5) * 10, rd = Math.abs(Y - mid) - half + (vnoise(x / 6, Y / 3, 4) - .5) * 9;
    const town = smooth(150, 260, x) * smooth(3330, 3200, x), plaza = Math.max(Math.abs(x - 2390) / 420, Math.abs(Y - 424) / 60) < 1;
    if (rd < 8 || plaza) {
      m = M.DIRT; s = 1.6 + fbm(x / 20, y / 8, 6) * 2.6 + (n2 > .7 ? .7 : 0);
      if ((rd < 0 && vnoise(x / 24, y / 9, 31) * 1.15 > .34 + (1 - town) * .6) || (plaza && vnoise(x / 24, y / 9, 31) > .14)) {
        let b0 = 9, b1 = 9, id = 0, cx = 0, cy = 0; const gx = Math.floor(x / 13), gy = Math.floor(Y / 7);
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = gx + i, b = gy + j, px = (a + .5 + (b & 1) * .5 + (hash(a, b, 1) - .5) * .55) * 13, py = (b + .5 + (hash(a, b, 2) - .5) * .4) * 7, d = Math.hypot((x - px) / 13, (Y - py) / 7); if (d < b0) { b1 = b0; b0 = d; id = hash(a, b, 3); cx = (x - px) / 7; cy = (Y - py) / 4; } else if (d < b1) b1 = d; }
        const e = b1 - b0; if (e > .13) { m = M.STONE; s = 2.5 + id * 1.6 - cx * .5 - cy * .75 + (e < .24 && cy < 0 ? 1.1 : 0); nx = clamp(cx * .55, -.7, .7); ny = clamp(.15 + cy * .4, 0, .7); } else { m = M.DIRT; s = .7; }
      }
    }
    // sello de invocación tallado ante la iglesia
    const sx = (x - SIGIL.x) / SIGIL.rx, sy = (Y - SIGIL.y) / SIGIL.ry, sr = Math.hypot(sx, sy), q = Math.atan2(sy, sx);
    if (sr < 1.04) {
      const px = .011, ring = Math.abs(sr - 1) < px * 2.1 || Math.abs(sr - .8) < px * 1.5 || Math.abs(sr - .27) < px * 1.8;
      let star = false; for (let i = 0; i < 7; i++) { const a = i * 6.2832 * 3 / 7 - 1.5708, b = a + 6.2832 * 3 / 7, x0 = Math.cos(a) * .8, y0 = Math.sin(a) * .8, ex = Math.cos(b) * .8 - x0, ey = Math.sin(b) * .8 - y0, t = clamp(((sx - x0) * ex + (sy - y0) * ey) / (ex * ex + ey * ey)); const ddx = (sx - x0 - ex * t) * SIGIL.rx, ddy = (sy - y0 - ey * t) * SIGIL.ry; if (Math.hypot(ddx, ddy) < .95) star = true; }
      const rk = Math.floor((q + 3.1416) / 6.2832 * 42), rf = ((q + 3.1416) / 6.2832 * 42) % 1, rune = sr > .84 && sr < .95 && hash(Math.floor(rf * 5), Math.floor((sr - .84) / .028), rk) > .52 && rf > .15 && rf < .85;
      if (ring || star || rune) { m = M.SIGIL; s = 4.6 + n2; g.set(x, y, m, s, 0, .1, rune ? .55 : .8, 0); continue; }
      if (sr < .27) { g.set(x, y, M.SIGIL, 0, 0, .1, 0, 0); continue; }
    }
    // agua: charca y charcos
    const pd = pondD(x, Y), pu = puddleD(x, Y);
    if (pd < 1 || pu < 1) { m = M.WATER; s = (pd < 1 ? pd : pu) > .9 ? 3 : 2; nx = 0; ny = 0; }
    else if (pd < 1.16 || pu < 1.25) { m = M.DIRT; s = pd < 1.05 ? .6 : 1.7 + n2; }
    g.set(x, y, m, s, nx, ny, 0, 0);
  }
  // briznas y guijarros
  for (let i = 0; i < 21000; i++) { const x = r() * LV.VW | 0, y = r() * H | 0; if (g.at(x, y) !== M.GRASS) continue; const s = g.s[y * W + x], h = 2 + r() * 3; for (let j = 0; j < h; j++) if (g.at(x, y - j) === M.GRASS) g.s[(y - j) * W + x] = s + .5 + j * .55; if (g.at(x + 1, y) === M.GRASS) g.s[y * W + x + 1] = s - .9; if (r() < .05) g.set(x, y - 2, [M.FLOWER1, M.FLOWER2, M.FLOWER3][r() * 3 | 0], 5, 0, .2, 0, 0); }
  for (let i = 0; i < 700; i++) { const x = r() * LV.VW | 0, y = r() * H | 0; if (g.at(x, y) !== M.DIRT) continue; g.set(x, y, M.STONE, 4.5, -.3, .2, 0, 0); g.set(x + 1, y, M.STONE, 3, .3, .3, 0, 0); g.set(x, y + 1, M.TAR, 1.5, 0, 0, 0, 0); }
  // raíces de la maldición: brotan del sello y cruzan el pueblo
  const root = (x, y, a, n, w) => { for (let i = 0; i < n; i++) { a += (r() - .5) * .5; const tgt = Math.cos(a) > 0 ? 0 : Math.PI; a = lerp(a, tgt, .03); x += Math.cos(a); y += Math.sin(a) * .42; const X = Math.round(x), Y = Math.round(y - LV.GY), W2 = w * (1 - i / n); const u = g.at(X, Y); if (!u || u === M.WATER || X >= LV.VW) continue; for (let k = -1; k <= W2 * .6; k++) g.set(X, Y + k, k < 0 ? M.VEIN : M.VEIN, k < 0 ? 4.4 : 2.4 - k, 0, .2, .18 + W2 * .12, 0); g.add(X, Y + Math.ceil(W2 * .6) + 1, -1.8); if (r() < .010 && n - i > 25) root(x, y, a + (r() < .5 ? -1 : 1) * .9, (n - i) * .55, W2 * .75); } };
  for (let i = 0; i < 9; i++) { const a = .25 + i / 9 * 6.283; root(SIGIL.x + Math.cos(a) * SIGIL.rx, SIGIL.y + Math.sin(a) * SIGIL.ry, a, 220 + r() * 520, 2.8); }
  for (const x of [520, 760, 1060, 1300, 1980, 2710, 3050]) for (let i = 0; i < 3; i++) root(x + i * 20, 384, r() < .5 ? .3 : 2.8, 90 + r() * 120, 2);
  return g;
}

// Siluetas lejanas en parallax
function farLayer(k) {
  const W = 1024, H = 150, sp = new Spr(W, H, 0, H), m = k ? M.FAR2 : M.FAR1, per = (x, f, s) => { const t = x / W; return lerp(vnoise(x / f, 0, s), vnoise((x - W) / f, 0, s), smooth(.8, 1, t)); };
  for (let x = 0; x < W; x++) { const h = k ? 34 + per(x, 60, 4) * 26 + per(x, 5, 6) * 9 : 46 + per(x, 130, 1) * 60 + per(x, 30, 2) * 18 + per(x, 6, 3) * 4; for (let y = H - h | 0; y < H; y++) sp.set(x, y, m, 3.4 - (y - H + h) / 18 + (y - H + h < 2 ? 1.4 : 0) + (hash(x >> 1, y >> 2, k) > .9 ? .5 : 0)); }
  const r = RNG(40 + k), hat = (x, y0, w, h) => { for (let j = 0; j < h; j++) { const q = w * (1 - j / h) ** 1.3; for (let i = -q; i <= q; i++) sp.set(x + i, y0 - j, m, i < 0 ? 3.6 : 1.8); } };
  if (!k) for (let i = 0; i < 9; i++) { const x = 60 + i * 108 + r() * 40, h = 24 + r() * 34, w = 4 + r() * 5, y0 = H - 66 - r() * 18; sp.area(x - w, y0 - h, x + w, H, (X) => [m, X < x ? 3 : 1.8]); hat(x, y0 - h, w + 3, 20 + r() * 16); if (r() < .6) { sp.set(x, y0 - h + 8, M.FIRE, 4, 0, 1, .6); sp.set(x, y0 - h + 9, M.FIRE, 4, 0, 1, .6); } }
  else for (let i = 0; i < 70; i++) hat(20 + r() * 980, H - 30 - r() * 22, 6 + r() * 6, 26 + r() * 34);
  return sp;
}

function buildLevel() {
  const A = {}; // sprites
  const put = [], lights = [], flames = [], crows = [], watchers = []; const r = RNG(77);
  const P = (name, x, y, o = {}) => { put.push({ s: name, x, y, flip: 0, sway: 0, zo: 0, ...o }); };
  A.houseA = houseGable(150, 88, 98, 40, 11, 12); A.houseB = houseSide(230, 86, 92, 22, -8); A.houseC = houseGable(112, 118, 128, 36, 33, -15); A.houseD = houseGable(168, 92, 104, 42, 44, 9);
  A.church = church(); A.angel = weepingAngel(); A.gate = gate(); A.well = well(); A.cart = cart(); A.cartA = cart(true); A.scare = scarecrow(); A.lamp = lampPost(); A.bell = bell(); A.fence = fence(3); A.fence2 = fence(8);
  A.big = tree(7, 222, .85, { thick: 19, face: true, bloom: .55 }); A.hang = tree(21, 196, .8, { thick: 12, bloom: .2 });
  for (let i = 0; i < 4; i++) { A['tree' + i] = tree(50 + i, 140 + i * 20, .62, { thick: 7 + i * .9, bloom: i & 1 ? .8 : .08 }); A['pine' + i] = pine(70 + i, 160 + i * 30); A['rock' + i] = rock(90 + i); A['wheat' + i] = wheat(30 + i); }
  for (let i = 0; i < 10; i++) A['tuft' + i] = tuft(200 + i);
  for (let i = 0; i < 3; i++) { A['wax' + i] = waxVillager(i, 300 + i); A['vil' + i] = villager(i); A['vilb' + i] = villager(i, true); A['grave' + i] = grave(i, 310 + i); A['crow' + i] = crow(i); }
  for (let i = 0; i < 6; i++) A['flame' + i] = flame(i); A.eyes0 = eyes(0); A.eyes1 = eyes(1);
  A.far0 = farLayer(0); A.far1 = farLayer(1); A.censer = drawCenser(); A.link0 = drawDot(M.GOLD, 5, .15); A.link1 = drawDot(M.GOLD, 2.5, .05);
  for (const v of ['A', 'D']) { const z = A['p' + v + 'Ez0'] = new Spr(104, 96, 52, 88); z.hand = PRIEST.hand[v].E; for (const [an, n] of Object.entries(PRIEST.ANIMS)) for (let f = 0; f < n; f++) A['p' + v + 'E' + an + f] = drawPriest(v, 'E', an, f); for (let f = 0; f < PRIEST.ANIMS.i; f++) A['p' + v + 'Si' + f] = drawPriest(v, 'S', 'i', f); }
  for (let i = 0; i < 3; i++) A['shadow' + i] = drawShadow(i);

  const topZ = (n, dx) => { const a = A[n], x = Math.round(a.ax + dx); for (let y = 0; y < a.h; y++) if (a.at(x, y)) return a.ay - y; return 0; };
  const L = (x, y, z, rad, red, i = 1, flick = .25) => lights.push({ x, y, z, r: rad, i, flick, red, ph: r() * 9 });
  const house = (n, x, w, h, flip = 0) => { P(n, x, 374, { flip }); stamp(x - w / 2, 340, x + w / 2, 370, h); L(x, 384, 48, 84, 1, .6); };
  // bosque de entrada
  for (let i = 0; i < 12; i++) P('pine' + (i % 4), -20 + i * 36 + r() * 14, 362 + r() * 7, { flip: i & 1 });
  P('tree2', 96, 378); P('tree1', -6, 384); P('gate', 300, 373); for (const k of [-88, 88]) stamp(284 + k, 360, 316 + k, 371, 130);
  // pueblo
  house('houseA', 530, 150, 150); house('houseB', 775, 230, 120); P('tree0', 655, 363); P('well', 925, 390); stamp(909, 382, 941, 390, 30);
  P('big', 1080, 386); stamp(1064, 378, 1096, 386, 150); A.big.anchors.forEach((a, i) => { if (i % 2 === 0) P('bell', 1080 + a[0] - A.big.ax, 386.2 + (i % 3) * .1, { zo: A.big.ay - a[1] - 40, sway: .9, ph: i, flat: 1 }); });
  house('houseC', 1300, 112, 180); P('cart', 1416, 392, { alt: 'cartA' }); stamp(1390, 384, 1442, 392, 26); P('tree1', 1490, 366, { flip: 1 });
  // charca: claro abierto al cielo
  for (let i = 0; i < 5; i++) P('rock' + (i % 4), POND.x + [-117, -85, 95, 117, 71][i], [428, 452, 447, 426, 405][i]);
  P('hang', 1822, 372); stamp(1814, 364, 1830, 372, 130);
  house('houseD', 1990, 168, 150);
  // plaza
  P('angel', 2160, 396); stamp(2130, 384, 2190, 396, 130); P('church', 2420, 372); stamp(2262, 330, 2578, 366, 250); L(2420, 382, 200, 230, 1, 1.2, .12); L(2420, 384, 50, 110, 1, .85); L(2300, 382, 110, 100, 1, .6); L(2540, 382, 105, 100, 1, .55);
  for (let i = -2; i <= 2; i++) L(SIGIL.x + i * 62, SIGIL.y, 7, 76, 1, .6, .5);
  house('houseA', 2725, 150, 150, 1);
  // cementerio
  for (let i = 0; i < 11; i++) P(i % 3 ? 'fence' : 'fence2', 2834 + i * 34, 374); P('hang', 3010, 384, { flip: 1 }); stamp(3002, 377, 3018, 384, 130);
  for (let i = 0; i < 17; i++) P('grave' + (i * 7 % 3), 2842 + (i % 9) * 41 + r() * 12, i < 9 ? 386 + r() * 3 : 400 + r() * 3, { flip: i & 1 });
  for (let i = 0; i < 6; i++) P('pine' + (i % 4), 2850 + i * 70, 360 + r() * 5);
  // trigal y espantapájaros
  for (let row = 0; row < 5; row++) for (let i = 0; i < 56; i++) P('wheat' + ((i + row) % 4), 3270 + i * 9 + r() * 6, 372 + row * 7 + r() * 4, { sway: 3.4, ph: i * .3 });
  P('scare', 3500, 388.5); L(3500, 398, 86, 60, 1, .6);
  for (let i = 0; i < 12; i++) P('pine' + (i % 4), 3290 + i * 52 + r() * 16, 361 + r() * 4, { flip: i & 1 }); P('tree3', 3870, 384); P('tree2', 3820, 378);
  // farolas
  for (const x of [425, 905, 1215, 1870, 2232, 2622, 3225]) { P('lamp', x, 388); stamp(x - 2, 385, x + 2, 388, 80, true); L(x + 9, 396, 62, 118, 1, .95); }
  // procesión de cera hacia la iglesia
  for (const [t, x, y] of [[1, 650, 394], [0, 1005, 398], [2, 1340, 402], [0, 1545, 396], [2, 2055, 396], [0, 2262, 414], [0, 2296, 399], [1, 2345, 391], [0, 2374, 388], [0, 2466, 388], [2, 2496, 391], [0, 2546, 399], [1, 2580, 414], [0, 2240, 438], [0, 2602, 440], [0, 2960, 414]]) {
    const s = A['wax' + t], flip = x > 2420 ? 1 : 0; P('wax' + t, x, y, { flip, alt: (x % 4 < 2 ? 'vil' : 'vilb') + t }); stamp(x - 6, y - 4, x + 6, y, 26); flames.push({ x: x + (flip ? -s.hx : s.hx), y: y + .2, z: s.head, ph: r() * 6 }); L(x, y + 5, s.head + 8, 52, 1, .62); }
  // matojos: bordes y primer plano
  for (let i = 0; i < 880; i++) { const x = r() * LV.VW, back = r() < .62, y = back ? 374 + r() * 20 : 462 + r() * 22; if (pondD(x, y) < 1.1 || Math.abs(x - 2420) < 370 && back && r() < .75) continue; P('tuft' + (r() * 10 | 0), x, y, { sway: 2, ph: x * .05, flip: r() < .5 ? 1 : 0 }); }
  for (let i = 0; i < 26; i++) P('tuft' + (i % 10), POND.x + Math.cos(i) * POND.rx * 1.14, POND.y + Math.sin(i) * POND.ry * 1.25, { sway: 2, ph: i });
  // primer plano
  for (const [n, x, y] of [['fence', 60, 506], ['fence2', 94, 506], ['rock1', 700, 484], ['grave1', 2900, 489], ['grave0', 3110, 490], ['rock3', 2000, 484], ['fence', 1180, 508], ['fence2', 1214, 508]]) P(n, x, y);
  for (const [n, x, dx, y] of [['houseA', 530, 11, 374.1], ['houseB', 775, -40, 374.1], ['angel', 2160, 0, 396.1], ['church', 2420, 40, 372.1], ['church', 2420, 130, 372.1], ['hang', 1822, 20, 372.1], ['houseC', 1300, -8, 374.1], ['scare', 3500, -18, 388.6], ['scare', 3500, 17, 388.6], ['well', 925, 4, 390.1], [0, 2330, 0, 424], [0, 1500, 0, 444], [0, 2930, 0, 424], [0, 455, 0, 444], [0, 472, 0, 434]]) { const z = n ? topZ(n, dx) : 0; crows.push({ x: x + dx, y, z, hx: x + dx, hy: y, hz: z, st: 0, t: r() * 9, dir: r() < .5 ? 1 : -1 }); }
  for (let i = 0; i < 17; i++) watchers.push({ x: i < 6 ? 30 + i * 72 : i < 9 ? 1480 + (i - 6) * 130 : 2850 + (i - 9) * 125, y: 369.5, z: 16 + r() * 34, ph: r() * 20 });
  // penitentes de cera para practicar
  for (let i = 0; i < 4; i++) A['dummy' + i] = waxDummy(i); const dummies = [[432, 428], [2790, 432]].map(([x, y]) => { stamp(x - 5, y - 4, x + 5, y, 60); L(x, y + 6, 36, 56, 1, .5); return { x, y, hp: 10, b: 0, v: 0, t: 0 }; });
  // prólogo
  const cat = buildCathedral(A, P, put, stamp, (x, y, z, rad, red, i, fl) => L(x, y, z, rad, red, i, fl), flames);
  for (let k = 0; k < 3; k++) for (let b = 0; b < 2; b++) for (const [an, n] of Object.entries(FOLK)) for (let f = 0; f < n; f++) A['f' + k + b + an + f] = drawFolk(k, b, !'pqs'.includes(an), an, f);
  for (let k = 0; k < 3; k++) for (const b of [0, 1]) A['dead' + k + b] = drawDead(k, b); bloodPool().forEach((q, k) => A['pool' + k] = q); bloodWall().forEach((q, k) => A['splat' + k] = q);
  A.demon = new Ink(); A.demonF = new Ink(); // huecos que el demonio rellena en vivo
  return { A, put, cat, dummies, lights, flames, crows, watchers, ground: buildGround() };
}
