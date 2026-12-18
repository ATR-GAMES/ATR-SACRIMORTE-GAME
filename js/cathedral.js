'use strict';
// ---------- Prólogo: la catedral. Vive a la derecha del pueblo, en el mismo mundo ----------
const CAT = { x0: 3960, bay: 236, n: 6, x1: 3960 + 236 * 6, altar: 4060, hole: 3960 + 236 * 2.5, door: 3960 + 236 * 5.5, mass: 4150 };
const BAY_H = 540;

// Suelo de mármol con alfombra; el sello solo arde tras el conjuro
function catFloor(x, Y) {
  if (Y < 368) return null;
  const n = vnoise(x / 9, Y / 4, 9), car = x > CAT.altar + 34 && x < CAT.x1 - 40 && Y > 403 && Y < 446;
  const sx = (x - CAT.hole) / 104, sy = (Y - 424.5) / 18.5, sr = Math.hypot(sx, sy);
  if (sr < 1.02) {
    let on = Math.abs(sr - 1) < .024 || Math.abs(sr - .78) < .02; for (let i = 0; i < 5 && !on; i++) { const a = i * 2.5133 + 1.5708, b = a + 2.5133, x0 = Math.cos(a) * .78, y0 = Math.sin(a) * .78, ex = Math.cos(b) * .78 - x0, ey = Math.sin(b) * .78 - y0, t = clamp(((sx - x0) * ex + (sy - y0) * ey) / (ex * ex + ey * ey)); on = Math.hypot((sx - x0 - ex * t) * 104, (sy - y0 - ey * t) * 18.5) < .9; }
    if (on) return [M.SIGIL, 4.6 + n, 0, .1, .8];
  }
  if (car) { const e = Math.min(Y - 403, 446 - Y); if (e < 2) return [M.OCRE, 3.4 + n]; if (e > 4 && e < 6) return [M.OCRE, 3 + n]; return [M.CRIM, 2.2 + n * .9 + ((x + Y * 2) % 14 < 1 || (x - Y * 2 + 999) % 14 < 1 ? .7 : 0), 0, .15]; }
  const u = x + (Y - 424) * .8, r = Math.floor((Y - 368) / 11), c = Math.floor(u / 30), fx = ((u % 30) + 30) % 30, fy = (Y - 368) % 11, dark = r + c & 1;
  if (fx < 1 || fy === 0) return [M.STONE, 1.1];
  const vein = Math.abs(fbm(x / 22, Y / 9, 3 + dark) - .5) < .022 ? (dark ? 1 : -1) : 0;
  return [M.STONE, (dark ? 1.9 : 4.5) + (hash(c, r, 8) - .5) * .9 + vein + (fy === 1 ? .6 : 0), 0, .12];
}

const GLASS = () => [M.GLASS1, M.GLASS2, M.GLASS3];
// type: 0 tramo con vidriera, 1 ábside con el altar mayor, 2 puerta cerrada, 3 puerta abierta; hole: techo roto
function catBay(type, hole) {
  const W = CAT.bay, H = BAY_H, sp = new Spr(W, H, 0, H - 1), cx = W / 2, base = H - 1, G = GLASS(), Z = y => base - y;
  const arch = (u, j, h, k = .58) => { if (j < 0 || j > h) return false; const q = h * k; return u <= (j < q ? 1 : Math.sqrt(Math.max(0, 1 - ((j - q) / (h - q)) ** 1.7))); };
  sp.area(0, 0, W, base, (x, y) => {
    const j = Z(y), a = Math.abs(x + .5 - cx), col = cx - a; // distancia a la columna más cercana
    if (j > 336) { // bóveda: nervios que se abren en abanico
      const t = (j - 336) / (H - 336), dx = a / cx, rib = [1, .62, .27].some(k => Math.abs(dx - (k + (0 - k) * Math.pow(t, 1.5) * .9)) < .017 + .006 * k), mid = a < 2.2;
      if (rib || mid) return [M.STONE, 4.4 - t * 1.6 - (x > cx ? .8 : 0), x < cx ? -.4 : .4, .7];
      const b = brick(x, y, 20, 9, 14); return [M.STONE, 2.3 - t * 1.1 + b[0] * .45 + Math.sin(dx * 9 + t * 3) * .35, (x < cx ? .5 : -.5) * t, .6];
    }
    if (col < 15) { const u = (col - 7) / 8 * (x < cx ? 1 : -1), f = Math.abs(((col + .5) % 5) - 2.5), cap = j > 318 || j < 16 || Math.abs(j - 150) < 4; return [M.STONE, (cap ? 5.2 : 4.4) - (x < cx ? u : -u * .2) * 1.2 - (f > 1.9 ? 1.4 : 0) - smooth(40, 0, j), clamp(u, -.8, .8), .7]; }
    const A = arch((a) / (cx - 17), j, 334, .62); const b = brick(x, y, 17, 9, 21), gr = fbm(x / 30, y / 46, 5) - .5;
    if (!A) return [M.STONE, 3 + b[0] * .6, 0, .8];
    if (!arch(a / (cx - 23), j, 328, .62)) return [M.STONE, 5 - (x > cx ? 1.6 : 0), x < cx ? .6 : -.6, .7];
    return [M.STONE, 2.7 + b[0] * .65 + gr * 1.6 - smooth(60, 0, j) * .5, b[1], b[2]];
  });
  const glass = (x0, y0, w, h, seed) => sp.area(x0 - w - 5, y0 - h - 5, x0 + w + 5, y0 + 5, (x, y) => {
    const j = y0 - y, u = Math.abs(x - x0) / w; if (arch(u, j, h)) { const X = x - x0, d = Math.hypot(X, (j - h * .62) * .9);
      if (X === 0 || j % 22 === 0 || Math.abs(d - w * .72) < .8) return [M.IRON, 1]; // figura: un sol en lo alto y rombos debajo
      if (d < w * .72) return d < w * .34 ? [M.GLASS2, 7, 0, 1, .95] : [(Math.atan2(j - h * .62, X) * 2.6 + 20 | 0) & 1 ? M.GLASS2 : M.GLASS1, 6, 0, 1, .85];
      const q = Math.abs(((X + 60) % 12) - 6) + Math.abs(((j + 60) % 22) - 11) * .55; if (Math.abs(q - 5) < .6) return [M.IRON, 1.4];
      return [G[(Math.floor((X + 60) / 12) + Math.floor(j / 22) + (q < 5 ? 1 : 0) + seed) % 3], 5.6 - u * 1.2 + (hash(x, y, 2) - .5), 0, 1, .7]; }
    return arch(Math.abs(x - x0) / (w + 4), j + 4, h + 8) ? [M.STONE, j < 0 ? 5.6 : 4.8 - (x - x0) / w, 0, .8] : null; });
  const niche = x0 => { sp.area(x0 - 15, base - 92, x0 + 15, base - 14, (x, y) => { const j = base - 14 - y, u = Math.abs(x - x0); return arch(u / 11, j, 72) ? [M.TAR, 2.4 - j * .012] : arch(u / 15, j, 78) ? [M.STONE, 4.8 - (x - x0) * .08, 0, .8] : null; });
    sp.limb(x0, base - 18, x0, base - 50, 6, 4.6, M.STONE, 4); sp.ell(x0, base - 57, 4.2, 4.8, M.STONE, 4.4); sp.limb(x0 - 4, base - 46, x0 + 1, base - 38, 1.8, 1.6, M.STONE, 5); for (const f of [-3, 1, 4]) sp.line(x0 + f, base - 36, x0 + f * 1.2, base - 17, M.STONE, 2.4); };
  if (type === 0) { glass(cx - 36, base - 108, 25, 182, 0); glass(cx + 36, base - 108, 25, 182, 1); for (const k of [-62, 0, 62]) niche(cx + k);
    sp.area(17, base - 106, W - 17, base - 97, (x, y) => [M.STONE, y < base - 103 ? 5.6 : 2, 0, .4]); }
  if (type === 1) { // ábside: rosetón, sol dorado y una cruz enorme
    const ry = base - 258, R = 52; sp.area(cx - R - 6, ry - R - 6, cx + R + 6, ry + R + 6, (x, y) => { const dx = x - cx, dy = y - ry, r = Math.hypot(dx, dy), q = (Math.atan2(dy, dx) / 6.2832 + 1) * 12; if (r > R + 5) return null; if (r > R) return [M.STONE, 5 - (dx + dy) * .02]; const arc = Math.abs(q % 1 - .5) * 2; if (arc > 1 - 1.6 / (r * .26 + .1) || Math.abs(r - 30) < 1 || Math.abs(r - 12) < 1) return [M.IRON, 1.2]; return [r < 12 ? M.GLASS2 : G[((q | 0) + (r > 30 ? 1 : 0)) % 3], 6.8 - r * .03, 0, 1, .85]; });
    sp.area(34, base - 196, W - 34, base, (x, y) => { const j = Z(y), a = Math.abs(x - cx), top = 150 + (a < 34 ? 40 : 0) - (a < 34 ? a * .7 : (a % 42) * .25); if (j > top) return null; const c = a % 28; if (j > top - 4 || c < 2 || j % 48 < 2) return [M.OCRE, 5.4 - (x > cx ? 1 : 0), 0, .7]; return [M.WOOD, 2.4 + (c < 4 ? -1 : 0) + (hash(x >> 2, y >> 3, 6) - .5) * .6]; });
    for (let i = 0; i < 24; i++) { const q = i / 24 * 6.2832, l = i & 1 ? 40 : 54; for (let r = 20; r < l; r++) { const w = (1 - (r - 20) / (l - 20)) * 2.6; for (let k = -w; k <= w; k += .7) sp.set(cx + Math.cos(q) * r - Math.sin(q) * k, base - 120 + Math.sin(q) * r + Math.cos(q) * k, M.OCRE, 6.4 - (r - 20) * .05, 0, 1, .12); } }
    sp.limb(cx, base - 34, cx, base - 182, 5, 5, M.WOOD, 3.6); sp.limb(cx - 38, base - 140, cx + 38, base - 140, 5, 5, M.WOOD, 3.8); sp.ell(cx, base - 140, 9, 9, M.OCRE, 5); sp.ell(cx, base - 140, 4, 4, M.CRIM, 5, 2, .4); }
  if (type >= 2) { glass(cx, base - 196, 30, 112, 2);
    sp.area(cx - 66, base - 172, cx + 66, base, (x, y) => { const j = Z(y), a = Math.abs(x - cx); if (arch(a / 48, j, 148, .5)) { if (type === 3) return a > 40 ? [M.WOOD, 3 - (a - 40) * .2] : j < 5 + vnoise(x / 8, 2) * 6 ? [M.TAR, 3] : [M.CRIM, 1.2 + (1 - j / 148) * 3.4 + vnoise(x / 13, y / 9, 4), 0, 1, .25 + .4 * (1 - j / 148)]; if (a < 1) return [M.TAR, 1]; if (j % 46 < 6) return [M.IRON, 4 - (j % 46) * .4]; return [M.WOOD, 3.4 - ((x - cx + 99) % 9 < 1 ? 1.8 : 0) + (vnoise(x / 2, y / 20, 5) - .5) * 1.4]; }
      for (let k = 1; k < 4; k++) if (arch(a / (48 + k * 5), j, 148 + k * 7, .5)) return [M.STONE, 5.6 - k * .8 - (x - cx) * .012, 0, .8]; return null; }); }
  if (hole) { // boquete: se ve el cielo por él
    const E = (x, y) => Math.hypot((x - cx) / 78, (y - 78) / 128) + (vnoise(x / 11, y / 9, 7) - .5) * .42 + (vnoise(x / 3, y / 3, 8) - .5) * .1; for (let y = 0; y < 250; y++) for (let x = 0; x < W; x++) { const e = E(x, y); if (e < .93) sp.m[y * W + x] = 0; else if (e < 1.02) sp.set(x, y, M.STONE, y > 78 ? 6 : 1.4, 0, .9); else if (e < 1.3 && vnoise(x / 4, y / 5, 3) > .74) sp.set(x, y, M.TAR, 1); }
    for (const [x, l] of [[cx - 52, 46], [cx + 44, 60], [cx + 12, 26]]) for (let j = 0; j < l; j++) { const y = 168 + j + Math.abs(x - cx) * -.5; if (!sp.at(x, Math.round(y))) for (let k = -2; k <= 2; k++) sp.set(x + k + Math.sin(j / 9) * 2, y, M.STONE, 3.6 - k * .7 - j * .02); } }
  return sp;
}
function pew(broken) {
  const sp = new Spr(62, 44, 31, 40), g = 40; // mirando a la izquierda, hacia el altar
  if (broken) { const r = RNG(5); for (let i = 0; i < 9; i++) { const x = 8 + r() * 44, a = (r() - .5) * 2.6, l = 6 + r() * 14; sp.limb(x, g - 2 - r() * 7, x + Math.cos(a) * l, g - 4 - Math.abs(Math.sin(a)) * l, 1.8, 1.2, M.WOOD, 2.6 + r() * 1.4); } return sp.outline(); }
  sp.area(14, g - 14, 52, g, (x, y) => [M.WOOD, y < g - 11 ? 5.2 : y < g - 9 ? 2 : (x % 12 < 1 ? 1.4 : 2.6)]); sp.area(44, g - 32, 52, g, (x, y) => [M.WOOD, 4.6 - (x - 44) * .3 - (y > g - 14 ? .6 : 0)]); sp.ell(48, g - 33, 5, 4, M.WOOD, 4); sp.area(10, g - 3, 54, g, () => [M.WOOD, 1.6]); sp.ell(48, g - 22, 2.4, 2.4, M.OCRE, 4.6);
  return sp.outline(1.6);
}
function altarTable() {
  const sp = new Spr(92, 72, 46, 68), g = 68; sp.area(6, g - 34, 86, g, (x, y) => { const j = g - y; if (j > 30) return [M.BONE, 7, 0, .3]; const fold = Math.sin(x * .7 + hash(x >> 3, 1) * 4); if (j > 5) return Math.abs(x - 46) < 10 ? [Math.abs(x - 46) > 8 || j < 8 ? M.OCRE : M.CRIM, Math.abs(x - 46) > 8 || j < 8 ? 5 : 3.2] : [M.BONE, 5 + fold * .8 - (x - 46) * .012 - (j < 8 ? 1.4 : 0)]; return [M.STONE, 2.6]; });
  for (let j = 0; j < 14; j++) for (const k of [-1, 1]) if (j < 12) sp.set(46, g - 12 - j, M.OCRE, 6); sp.line(42, g - 20, 50, g - 20, M.OCRE, 6);
  for (const x of [16, 76]) { sp.limb(x, g - 34, x, g - 48, 1.4, 1.2, M.OCRE, 4.6); sp.ell(x, g - 35, 5, 2, M.OCRE, 4); sp.ell(x, g - 48, 3.4, 1.4, M.OCRE, 5); sp.limb(x, g - 49, x, g - 57, 1.5, 1.5, M.BONE, 5.4); }
  sp.area(30, g - 43, 46, g - 34, (x, y) => y > g - 36 ? [M.CRIM, 3] : [M.BONE, 6.4 - (Math.abs(x - 38) < 1 ? 3 : 0) - ((y & 1) && x % 8 > 1 ? 1 : 0)]); sp.limb(58, g - 35, 58, g - 41, 1, 1, M.OCRE, 5); sp.ell(58, g - 44, 3.6, 3.6, M.OCRE, 5); sp.ell(58, g - 35, 3, 1.2, M.OCRE, 4);
  return sp.outline(1.4);
}
function candelabrum() {
  const sp = new Spr(34, 92, 17, 88), g = 88; sp.ell(17, g - 1, 8, 3, M.IRON, 3.4); sp.limb(17, g - 2, 17, g - 66, 1.8, 1.4, M.IRON, 4.4); for (const y of [20, 44]) sp.ell(17, g - y, 3, 2.4, M.IRON, 5);
  for (const x of [-11, 11]) { sp.limb(17, g - 54, 17 + x, g - 60, 1.3, 1.2, M.IRON, 4); sp.limb(17 + x, g - 60, 17 + x, g - 66, 1.2, 1.2, M.IRON, 4); } for (const x of [-11, 0, 11]) { sp.ell(17 + x, g - 67, 3.6, 1.5, M.IRON, 5); sp.limb(17 + x, g - 68, 17 + x, g - (x ? 75 : 79), 1.5, 1.5, M.BONE, 5); }
  return sp.outline(1.4);
}
function chandelier() {
  const sp = new Spr(86, 210, 43, 200), y0 = 190; sp.line(43, 0, 43, 160, M.IRON, 2.6); for (const k of [-1, 1]) sp.line(43, 158, 43 + k * 34, y0, M.IRON, 3);
  sp.area(5, y0 - 9, 81, y0 + 9, (x, y) => { const d = Math.hypot((x - 43) / 37, (y - y0) / 7); return d < 1 && d > .8 ? [M.IRON, y > y0 ? 5 : 2.4] : null; });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + .2; sp.limb(43 + Math.cos(a) * 34, y0 + Math.sin(a) * 6 - 1, 43 + Math.cos(a) * 34, y0 + Math.sin(a) * 6 - 8, 1.5, 1.5, M.BONE, 5); } return sp;
}
function rubble() {
  const sp = new Spr(170, 60, 85, 48), r = RNG(31), g = 48; for (let i = 0; i < 46; i++) { const x = 85 + (r() + r() + r() - 1.5) * 96, h = 22 * (1 - Math.abs(x - 85) / 85), y = g + (r() - .5) * 9 - r() * Math.max(0, h); sp.ell(x, y, 4 + r() * 8, 3 + r() * 5, M.STONE, 2.4 + r() * 1.6, 3); }
  for (let i = 0; i < 6; i++) { const x = 40 + r() * 90; sp.limb(x, g - 4, x + (r() - .5) * 30, g - 14 - r() * 18, 1.8, 1.2, M.WOOD, 3); } return sp.outline();
}

// Coloca la catedral; devuelve las piezas que cambian durante la historia
function buildCathedral(A, P, put, stamp, L, flames) {
  A.bay = catBay(0); A.bayHole = catBay(0, true); A.apse = catBay(1); A.bayDoor = catBay(2); A.bayOpen = catBay(3); A.pew = pew(); A.pewB = pew(true); A.altar = altarTable(); A.candelabrum = candelabrum(); A.chandelier = chandelier(); A.rubble = rubble();
  const last = () => put[put.length - 1], ref = { pews: [] };
  for (let i = 0; i < CAT.n; i++) { P(i === 0 ? 'apse' : i === CAT.n - 1 ? 'bayDoor' : 'bay', CAT.x0 + i * CAT.bay, 372); if (i === 2) ref.hole = last(); if (i === CAT.n - 1) ref.door = last(); }
  P('altar', CAT.altar, 400); stamp(CAT.altar - 40, 392, CAT.altar + 40, 400, 34); for (const x of [-30, 30]) { flames.push({ x: CAT.altar + x, y: 400.2, z: 58, ph: x }); } L(CAT.altar, 408, 62, 120, 0, .9);
  const cand = (x, y) => { P('candelabrum', x, y); stamp(x - 3, y - 3, x + 3, y, 60); for (const [k, z] of [[-11, 76], [0, 80], [11, 76]]) flames.push({ x: x + k, y: y + .2, z, ph: x + k }); L(x, y + 6, 78, 120, 0, .85); };
  cand(4002, 398); cand(4122, 392); for (const i of [1, 3, 4]) cand(CAT.x0 + i * CAT.bay, 386); cand(CAT.x0 + 2 * CAT.bay - 4, 386); cand(CAT.x1 - 18, 388);
  for (const i of [1, 3, 4]) { const x = CAT.x0 + (i + .5) * CAT.bay; P('chandelier', x, 378, { zo: 150 }); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832 + .2; flames.push({ x: x + Math.cos(a) * 34, y: 378.2 + Math.sin(a) * .1, z: 168 - Math.sin(a) * 6, ph: k + x }); } L(x, 392, 160, 150, 0, .7); }
  for (const [x, y] of [[4330, 386], [4400, 386], [4470, 386], [4540, 386], [4610, 386], [4700, 386], [4770, 386], [4840, 386], [4910, 386], [4350, 480], [4425, 480], [4500, 480], [4575, 480], [4690, 480], [4765, 480], [4840, 480]]) { P('pew', x, y); ref.pews.push(last()); }
  P('rubble', CAT.hole, 396, { hide: true }); ref.rubble = last();
  return ref;
}
