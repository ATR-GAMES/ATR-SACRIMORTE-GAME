'use strict';
// ---------- Prólogo: la catedral. Vive a la derecha del pueblo, en el mismo mundo ----------
const CAT = { x0: 3960, bay: 236, n: 6, x1: 3960 + 236 * 6, altar: 4108, altarY: 444, hole: 3960 + 236 * 2.5, door: 3960 + 236 * 5.5, mass: 4094, front: 4206 };
const SKEW = .8; // cuánto se corre a la derecha lo que se aleja: bancos, altar y baldosas comparten fuga
const SPRING = 318, BAY_H = 664, // SPRING: capiteles, donde acaba el muro y arrancan bóvedas y cúpula
  WALL = 128; // WALL: donde la pared del altar, a la izquierda, se junta con la del fondo
const wallX = y => CAT.x0 + WALL - (y - 372) * SKEW; // pie de la pared del altar a cada profundidad

// Suelo de mármol con alfombra; el sello solo arde tras el conjuro
function catFloor(x, Y) {
  if (Y < 368) return null;
  const n = vnoise(x / 9, Y / 4, 9), lu = x + (Y - 424) * SKEW, car = lu > 4196 && x < CAT.x1 - 40 && Y > 403 && Y < 446;
  const sx = (x - CAT.hole) / 104, sy = (Y - 424.5) / 18.5, sr = Math.hypot(sx, sy);
  if (sr < 1.02) {
    let on = Math.abs(sr - 1) < .024 || Math.abs(sr - .78) < .02; for (let i = 0; i < 5 && !on; i++) { const a = i * 2.5133 + 1.5708, b = a + 2.5133, x0 = Math.cos(a) * .78, y0 = Math.sin(a) * .78, ex = Math.cos(b) * .78 - x0, ey = Math.sin(b) * .78 - y0, t = clamp(((sx - x0) * ex + (sy - y0) * ey) / (ex * ex + ey * ey)); on = Math.hypot((sx - x0 - ex * t) * 104, (sy - y0 - ey * t) * 18.5) < .9; }
    if (on) return [M.SIGIL, 4.6 + n, 0, .1, .8];
  }
  if (lu > 4176 && lu <= 4196) { const q = (lu - 4176) % 10; return [M.STONE, q < 2 ? 6.4 : q < 6 ? 2.6 : 1.4 + (Y % 13 < 1 ? -.6 : 0), q < 6 ? .6 : 0, .3]; } // dos peldaños del presbiterio
  if (lu <= 4176) { const r = Math.floor((Y - 368) / 13), c = Math.floor((lu + r * 13) / 38), fx = (((lu + r * 13) % 38) + 38) % 38, fy = (Y - 368) % 13, e = Math.abs(fx - 19) / 19 + Math.abs(fy - 6.5) / 6.5; if (fx < 1 || fy === 0) return [M.STONE, 2]; return [M.STONE, e < .5 ? 2.4 : 5 + (hash(c, r, 8) - .5) * .8, 0, .14]; }
  if (car) { const e = Math.min(Y - 403, 446 - Y); if (e < 2) return [M.OCRE, 3.4 + n]; if (e > 4 && e < 6) return [M.OCRE, 3 + n]; return [M.CRIM, 2.2 + n * .9 + ((x + Y * 2) % 14 < 1 || (x - Y * 2 + 999) % 14 < 1 ? .7 : 0), 0, .15]; }
  const u = x + (Y - 424) * .8, r = Math.floor((Y - 368) / 11), c = Math.floor(u / 30), fx = ((u % 30) + 30) % 30, fy = (Y - 368) % 11, dark = r + c & 1;
  if (fx < 1 || fy === 0) return [M.STONE, 1.1];
  const vein = Math.abs(fbm(x / 22, Y / 9, 3 + dark) - .5) < .022 ? (dark ? 1 : -1) : 0;
  return [M.STONE, (dark ? 1.9 : 4.5) + (hash(c, r, 8) - .5) * .9 + vein + (fy === 1 ? .6 : 0), 0, .12];
}

const GLASS = () => [M.GLASS1, M.GLASS2, M.GLASS3];
const arch = (u, j, h, k = .58) => { if (j < 0 || j > h) return false; const q = h * k; return u <= (j < q ? 1 : Math.sqrt(Math.max(0, 1 - ((j - q) / (h - q)) ** 1.7))); };
function bayWall(x, j, cx, hw) {
  const a = Math.abs(x + .5 - cx), col = hw - a, y = 1000 - j; // col: distancia a la columna más cercana
  if (col < 15 && j <= SPRING) { const u = (col - 7) / 8 * (x < cx ? 1 : -1), f = Math.abs(((col + .5) % 5) - 2.5), cap = j > 302 || j < 16 || Math.abs(j - 150) < 4; if (j > 306 && (j % 6 < 1 || j > 315)) return [M.OCRE, 5.2 - (x < cx ? u : -u * .2)]; return [M.STONE, (cap ? 5.2 : 4.4) - (x < cx ? u : -u * .2) * 1.2 - (f > 1.9 ? 1.4 : 0) - smooth(40, 0, j), clamp(u, -.8, .8), .7]; }
  const b = brick(x, y, 17, 9, 21), gr = fbm(x / 30, y / 46, 5) - .5;
  if (!arch(a / (hw - 17), j, 334, .62)) return [M.STONE, 3 + b[0] * .6, 0, .8];
  if (!arch(a / (hw - 23), j, 328, .62)) return [M.STONE, 5 - (x > cx ? 1.6 : 0), x < cx ? .6 : -.6, .7];
  return [M.STONE, 2.7 + b[0] * .65 + gr * 1.6 - smooth(60, 0, j) * .5, b[1], b[2]];
}

// ---------- Lo alto de la nave, de los capiteles para arriba ----------
// La cúpula se ve desde dentro, mirando arriba: anillos que suben alejándose hacia la linterna.
// Cada anillo es una elipse de radio r (1 = arranque, 0 = centro) cuyo centro se desplaza al subir.
// El casquete primero sube y luego se cierra, por eso el desplazamiento se frena: los nervios salen curvos.
const DOME = { z: 478, rx: 158, ry: 122, hole: 520, out: 1.1 };
const domeUp = r => { const q = 1 - r; return q < .29 ? 62 * q : 18 + 44 * (1 - (1 - (q - .29) / .71) ** 1.8); };
function ringAt(X, j) { const { rx, ry, z } = DOME; let a = 0, b = 5; for (let i = 0; i < 15; i++) { const r = (a + b) / 2; if ((X / rx) ** 2 + ((j - z - domeUp(r)) / ry) ** 2 > r * r) a = r; else b = r; } return [b, Math.atan2((j - z - domeUp(b)) / ry, X / rx)]; }
// sillería en hiladas concéntricas a la cúpula, cada vez más en sombra
const web = (X, j) => { const [r, th] = ringAt(X, j), b = brick(Math.floor((th + 4) * 172), Math.floor(r * 118) + 300, 24, 9, 14), k = r - DOME.out; return [M.STONE, 3.1 + b[0] * .5 - k * 2.6 - (k < .05 ? 1.2 : 0) - Math.max(0, Math.sin(th)) * .9, Math.cos(th) * -.5, .7]; };
function upper(W, paint, over) { const H = BAY_H - SPRING, sp = new Spr(W, H, 0, BAY_H - 1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = paint(x, BAY_H - 1 - y); if (q) sp.set(x, y, q[0], Math.max(.15, q[1]), q[2] || 0, q[3] === undefined ? .8 : q[3], q[4] || 0); } if (over) over(sp); return sp; }

// Bóveda de crucería en piedra, vista desde abajo. off: dónde cae el eje de la cúpula respecto a este tramo (o nada)
function vault(L0, chain, off) {
  const W = CAT.bay, cx = (L0 + W) / 2, hw = (W - L0) / 2, D = 150, K = .7, R = 70, P = t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 1.7)), bz = SPRING + R + D * K / 2;
  return upper(W, (x, j) => {
    if (x < L0) return null; const X = x + .5 - cx, tx = X / hw, a = P(tx), col = hw - Math.abs(X), cut = j - D * K - SPRING - R * a, e0 = SPRING + R * a - j;
    if (off !== undefined && ringAt(x + .5 - off, j)[0] < 1.04) return null;
    const jamb = s => [M.STONE, s + (X < 0 ? 1 : -.4) - Math.abs(col - 5) * .25 - (j - SPRING) * .006, X < 0 ? .6 : -.6, .7];
    if (off === 118) { if (col < 10 && j < 372) return jamb(4); if (e0 > 0) return e0 < 10 ? [M.STONE, e0 < 2 ? 5.8 : 5 - e0 * .34, 0, .6] : e0 < 13 ? [M.STONE, 1.2] : bayWall(x, j, cx, hw); return web(x + .5 - off, j); }
    if (cut > 0) { if (cut < 13) return [M.STONE, 4.6 - Math.abs(cut - 4) * .3 - (Math.floor(x / 10) & 1 ? .35 : 0), 0, .7]; if (cut < 16) return [M.STONE, .8]; if (off !== undefined) return web(x + .5 - off, j); const b = brick(x, 1000 - j, 20, 9, 14); return [M.STONE, 1.9 + b[0] * .4 - cut * .03]; }
    const br = Math.hypot(X, (j - bz) * 1.3); // clave tallada
    if (br < 15) return br > 12.5 ? [M.STONE, 1.4] : br > 9.5 ? [M.STONE, 5.4 - X * .08] : br > 8 ? [M.OCRE, 2.4] : Math.abs(Math.sin(Math.atan2((j - bz) * 1.3, X) * 3)) * 5 + 2.4 > br ? [M.OCRE, 6 - X * .12] : [M.OCRE, 2.6];
    let q = D; while (q > 0 && j - q * K <= SPRING + R * Math.max(a, P((q - D / 2) / (D / 2)))) q--;
    if (col < 10) return jamb(4); if (q <= 0) return e0 < 10 ? [M.STONE, e0 < 2 ? 5.8 : 5 - e0 * .34, 0, .6] : e0 < 13 ? [M.STONE, 1.2] : bayWall(x, j, cx, hw);
    const tq = (q - D / 2) / (D / 2), g = Math.abs(tx) - Math.abs(tq), side = a < P(tq), ag = Math.abs(g);
    if (ag < .085) return [M.STONE, 5.6 - ag * 26 + (tx * tq > 0 ? -.5 : .3) * (g > 0 ? 1 : -1) * 1.4, tx < 0 ? .4 : -.4, .7]; // nervio de bocel
    const sh = ag < .16 ? 1.5 : 0, b = side ? brick(Math.floor(q * 1.3) + 200, Math.floor(Math.abs(X)) + 400, 22, 9, 14) : brick(x, Math.floor(q * 1.2) + 400, 22, 9, 14); // sombra junto al nervio y plementería
    return [M.STONE, (side ? (X < 0 ? 2 : 3) + (1 - Math.abs(tx)) * .5 : tq < 0 ? 3.3 + tq * .9 : 1.7) + b[0] * .26 - sh, side ? (X < 0 ? .5 : -.5) : 0, .8];
  }, sp => { if (chain) for (let j = 383; j < bz - 10; j++) { const y = BAY_H - 1 - j, k = (j - 383) % 9, o = ((j - 383) / 9 | 0) & 1; if (o) { if (k > 0 && k < 8) { sp.set(cx - 2, y, M.IRON, 4.6); sp.set(cx + 2, y, M.IRON, 2); } else for (const i of [-1, 0, 1]) sp.set(cx + i, y, M.IRON, 3.6); } else { sp.set(cx, y, M.IRON, 4.4); sp.set(cx + 1, y, M.IRON, 2.2); } } });
}

// dmg: 0 entera, 1 grietas, 2 grietas al rojo, 3 reventada
const DOME_W = 368;
const holeE = (x, j, cx, hk, hj) => Math.hypot((x - cx) / 92 / hk, (j - hj) / 72 / hk) + (vnoise(x / 13, j / 10, 7) - .5) * .5 + (vnoise(x / 4, j / 4, 8) - .5) * .12; // < .92: hueco
// altura del labio de abajo del boquete a dx del centro: ahí se agarra el demonio
const domeLip = dx => { let j = DOME.hole; while (j > 380 && holeE(Math.round(DOME_W / 2 + dx), j, DOME_W / 2, 1, DOME.hole) < .92) j--; return j; };
function dome(dmg) {
  const W = DOME_W, cx = W / 2, N = 16, G = GLASS(), zo = DOME.z + domeUp(.2); // zo: centro de la linterna
  const crack = new Map(), rnd = RNG(91), trace = (a, x, j, n, dir, fork) => { for (let k = 0; k < n; k++) { if (k % 7 === 0) a = dir + (rnd() - .5) * 1.5; const w = k < n * .5 && dmg > 1 ? 1 : 0; for (let o = 0; o <= w; o++) crack.set(Math.round(x + o) + ',' + Math.round(j), 1 - k / n); x += Math.cos(a); j += Math.sin(a) * .85; if (fork && k % 26 === 18) trace(a, x, j, (n - k) * .5, dir + (rnd() < .5 ? .8 : -.8), false); } };
  if (dmg) for (let i = 0; i < 13; i++) { const a = i / 13 * 6.2832 + rnd() * .3; trace(a, cx + Math.cos(a) * 26, zo + Math.sin(a) * 20, (dmg === 1 ? 46 : 120) * (.65 + rnd() * .5) * (Math.sin(a) > .2 ? .6 : 1), a, true); }
  const stars = new Map(), sr = RNG(44); for (let i = 0; i < 150; i++) { const a = sr() * 6.2832, r = .3 + sr() * .39, x = Math.round(cx + Math.cos(a) * r * DOME.rx), j = Math.round(DOME.z + domeUp(r) + Math.sin(a) * r * DOME.ry), big = i % 7 === 0 ? 3 : i % 3 === 0 ? 1 : 0; stars.set(x + ',' + j, big ? 7 : 5.4); for (let k = 1; k <= big; k++) for (const [u, v] of [[k, 0], [-k, 0], [0, k], [0, -k]]) stars.set((x + u) + ',' + (j + v), 6.4 - k * .9); }
  const base = (x, j) => {
    const [r, th] = ringAt(x + .5 - cx, j); if (r > DOME.out) return null; const sn = Math.sin(th), cs = Math.cos(th), far = -sn * .75, nx = -cs * .6; // far: la pared del fondo recibe más luz que la que tenemos encima
    if (r > 1) { const k = (r - 1) / .1; return k < .14 ? [M.OCRE, 5.6 + far, nx] : k > .9 ? [M.STONE, .8] : k > .74 ? [M.OCRE, 3.6 + far, nx] : [M.STONE, 5.6 - Math.abs(k - .36) * 4.4 + far * .7, nx]; } // moldura de arranque
    const c = th / 6.2832 * N + 40.5, cell = c % 1 - .5, w = Math.abs(cell) * 2, id = Math.floor(c) % N;
    if (r > .79) { // tambor: vidrieras entre columnas
      const h = (1 - r) / .21; if (h < .07) return [M.STONE, 1.6 + far]; if (h < .13) return [M.STONE, 5 + far, nx];
      const u = (h - .17) / .7, top = u < .62 ? .56 : .56 * Math.sqrt(Math.max(0, 1 - ((u - .62) / .38) ** 1.7)); if (u > 0 && u < 1 && w < top) { const d = Math.hypot(cell * 2, (u - .62) * .9); return w > top - .07 || w < .035 || Math.abs(u - .34) < .025 ? [M.IRON, 1] : d < .2 ? [M.GLASS2, 7, 0, 1, .9] : [G[(id + (u > .34 ? 1 : 0) + (cell > 0 ? 1 : 0)) % 3], 5.6 + u, 0, 1, .75]; }
      if (u > -.05 && u < 1.1 && w < top + .13) return [M.STONE, (cell * cs > 0 ? 5.4 : 2) + far, nx];
      if (w > .74) { const k = (w - .74) / .26; return h > .84 ? [M.OCRE, 5.4 + far, nx] : h < .22 ? [M.STONE, 5 + far, nx] : [M.STONE, 5.2 - (1 - k) * 2.6 + far, nx]; } return [M.STONE, 2.5 + far, nx]; }
    if (r > .71) { const k = (r - .71) / .08; if (k > .84) return [M.STONE, .9]; if (k > .46) return ((th / 6.2832 * 112 + 60) % 1) < .55 ? [M.STONE, 5.2 + far, nx] : [M.STONE, 1.3]; return k > .3 ? [M.STONE, 2.4 + far] : [M.OCRE, 5.8 + far - k * 3, nx]; } // cornisa con dentículos
    if (r > .245) { // casquete: cielo pintado entre ocho nervios dobles
      const t = (.71 - r) / .465, rw = .2 - t * .06, kk = (w - (1 - rw)) / rw, light = t * t * 2.2; // t: 0 cornisa, 1 linterna
      if (kk > 0) return kk > .72 ? [M.OCRE, 5.6 + far + t] : [M.STONE, (cell * cs + sn * .2 > 0 ? 3 : 4.8) + kk * 1.2 + far + light * .4, nx];
      if (kk > -.22 * 1) return [M.BLUE, .6 + light * .5]; if (t < .07) return [M.BLUE, .3];
      const ray = (1 - t) * 2.5, rr = Math.abs(((th / 6.2832 * 64 + 60) % 1) - .5) * 2; if (t > .56 && rr < (t - ((Math.floor(th / 6.2832 * 64 + 60) & 1) ? .72 : .56)) * 2.6) return [M.OCRE, 5 + t * 1.4 + far * .5, 0, 1, .12]; // rayos dorados de la linterna
const st = stars.get(x + ',' + j); if (st && t < .74) return [M.OCRE, st + far * .4, 0, 1, .16];
      return [M.BLUE, 1.5 + far * (1.9 - t) + light + (vnoise(x / 15, j / 9, 5) - .5) * .9 - smooth(.22, .05, t) * 1.1, nx]; }
    if (r > .195) return r > .236 ? [M.STONE, 1.6] : [M.OCRE, r > .21 ? 6 + far * .5 : 4, nx, .8, .2];
const lx = Math.abs(x + .5 - cx), lj = j - zo; return lx < 1.6 || Math.abs(lj - 5) < 1.3 ? [M.OCRE, 4.4, 0, 1, .3] : [M.GLASS2, 7, 0, 1, .95]; };
  const H = BAY_H - SPRING, sp = new Spr(W, H, cx, BAY_H - 1), hk = dmg > 3 ? 1.6 : 1, hj = dmg > 3 ? 494 : DOME.hole, E = (x, j) => holeE(x, j, cx, hk, hj);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const j = BAY_H - 1 - y; let q = base(x, j), c = crack.get(x + ',' + j); if (!q) continue;
    if (dmg >= 3) { const e = E(x, j), [r, th] = ringAt(x + .5 - cx, j), w = Math.abs((th / 6.2832 * N + 40.5) % 1 - .5) * 2, rib = w > .8 && r > .3;
      if (e < .92) { if (!(rib && e > .55 + hash(Math.floor(th / 6.2832 * N + 41), 4) * .4)) continue; q = [q[0], q[1] - 1.5]; } else if (e < 1.05) q = j < DOME.hole - 6 ? [M.STONE, e < .97 ? 6.6 : 4] : [M.STONE, e < .97 ? 2.4 : 1.2]; else if (e < 1.12) q = [M.STONE, .8]; else if (e < 1.5 && vnoise(x / 5, j / 5, 3) > .76) q = [M.STONE, 1]; }
    if (c !== undefined) q = dmg === 2 && c > .22 ? [M.CRIM, 4 + c * 3, 0, 1, .5 + c * .5] : [M.TAR, .8]; else if (dmg && crack.has((x - 1) + ',' + (j + 1))) q = [q[0], q[1] + 1.2, q[2], q[3], q[4]];
    sp.set(x, y, q[0], Math.max(.15, q[1]), q[2] || 0, q[3] === undefined ? .8 : q[3], q[4] || 0); }
  return sp;
}

// type: 0 tramo con vidriera, 1 ábside con el altar mayor, 2 puerta cerrada, 3 puerta abierta
function catBay(type) {
  const W = CAT.bay, H = SPRING + 1, sp = new Spr(W, H, 0, H - 1), L0 = type === 1 ? WALL : 0, cx = (L0 + W) / 2, hw = (W - L0) / 2, base = H - 1, G = GLASS(), Z = y => base - y;
  sp.area(L0, 0, W, base, (x, y) => bayWall(x, Z(y), cx, hw));
  const glass = (x0, y0, w, h, seed) => sp.area(x0 - w - 5, y0 - h - 5, x0 + w + 5, y0 + 5, (x, y) => {
    const j = y0 - y, u = Math.abs(x - x0) / w; if (arch(u, j, h)) { if (type === 4) { const lead = x === x0 || j % 22 === 0, n = vnoise(x / 6 + 40, j / 9, 33 + seed) + u * u * .34 + (j < 14 ? .22 : 0); if (n < .7 && !(lead && vnoise(x / 9, j / 12, 50 + seed) > .62)) return [0, 0]; } const X = x - x0, d = Math.hypot(X, (j - h * .62) * .9);
      if (X === 0 || j % 22 === 0 || Math.abs(d - w * .72) < .8) return [M.IRON, 1]; // figura: un sol en lo alto y rombos debajo
      if (d < w * .72) return d < w * .34 ? [M.GLASS2, 7, 0, 1, .95] : [(Math.atan2(j - h * .62, X) * 2.6 + 20 | 0) & 1 ? M.GLASS2 : M.GLASS1, 6, 0, 1, .85];
      const q = Math.abs(((X + 60) % 12) - 6) + Math.abs(((j + 60) % 22) - 11) * .55; if (Math.abs(q - 5) < .6) return [M.IRON, 1.4];
      return [G[(Math.floor((X + 60) / 12) + Math.floor(j / 22) + (q < 5 ? 1 : 0) + seed) % 3], 5.6 - u * 1.2 + (hash(x, y, 2) - .5), 0, 1, .7]; }
    return arch(Math.abs(x - x0) / (w + 4), j + 4, h + 8) ? [M.STONE, j < 0 ? 5.6 : 4.8 - (x - x0) / w, 0, .8] : null; });
  const niche = x0 => { sp.area(x0 - 15, base - 92, x0 + 15, base - 14, (x, y) => { const j = base - 14 - y, u = Math.abs(x - x0); return arch(u / 11, j, 72) ? [M.TAR, 2.4 - j * .012] : arch(u / 15, j, 78) ? [M.STONE, 4.8 - (x - x0) * .08, 0, .8] : null; });
    sp.limb(x0, base - 18, x0, base - 50, 6, 4.6, M.STONE, 4); sp.ell(x0, base - 57, 4.2, 4.8, M.STONE, 4.4); sp.limb(x0 - 4, base - 46, x0 + 1, base - 38, 1.8, 1.6, M.STONE, 5); for (const f of [-3, 1, 4]) sp.line(x0 + f, base - 36, x0 + f * 1.2, base - 17, M.STONE, 2.4); };
  if (type === 0 || type === 4) { glass(cx - 36, base - 108, 25, 182, 0); glass(cx + 36, base - 108, 25, 182, 1); for (const k of [-62, 0, 62]) niche(cx + k);
    sp.area(17, base - 106, W - 17, base - 97, (x, y) => [M.STONE, y < base - 103 ? 5.6 : 2, 0, .4]); }
  if (type === 1) { glass(cx, base - 108, 22, 182, 1); niche(cx); sp.area(L0 + 17, base - 106, W - 17, base - 97, (x, y) => [M.STONE, y < base - 103 ? 5.6 : 2, 0, .4]); }
  if (type === 2 || type === 3) { glass(cx, base - 196, 30, 112, 2);
    sp.area(cx - 66, base - 172, cx + 66, base, (x, y) => { const j = Z(y), a = Math.abs(x - cx); if (arch(a / 48, j, 148, .5)) { if (type === 3) return a > 40 ? [M.WOOD, 3 - (a - 40) * .2] : j < 5 + vnoise(x / 8, 2) * 6 ? [M.TAR, 3] : [M.CRIM, 1.2 + (1 - j / 148) * 3.4 + vnoise(x / 13, y / 9, 4), 0, 1, .25 + .4 * (1 - j / 148)]; if (a < 1) return [M.TAR, 1]; if (j % 46 < 6) return [M.IRON, 4 - (j % 46) * .4]; return [M.WOOD, 3.4 - ((x - cx + 99) % 9 < 1 ? 1.8 : 0) + (vnoise(x / 2, y / 20, 5) - .5) * 1.4]; }
      for (let k = 1; k < 4; k++) if (arch(a / (48 + k * 5), j, 148 + k * 7, .5)) return [M.STONE, 5.6 - k * .8 - (x - cx) * .012, 0, .8]; return null; }); }
  return sp;
}
// --- La pared del altar: se aleja hacia el fondo con la misma fuga que la mesa y mira a los bancos.
// e: profundidad (0 = borde de abajo de la pantalla, 108 = esquina del fondo); z: altura; x0(e): pie de la pared
const WALL_CUT = [0, 12, 24, 36, 48, 60, 72, 84, 96];
function altarWall() {
  const W = 186, H = 108 + BAY_H, g0 = H, sp = new Spr(W, H, 0, H), D = deep(sp), G = GLASS(), x0 = e => WALL - (108 - e) * SKEW, C = 56; // C: eje de la cruz, a la altura de la mesa
  // muro
  for (let x = 0; x < WALL; x++) for (let y = 0; y < H; y++) { const e = (x - x0(0)) / SKEW, z = g0 - e - y; if (z < 0) continue; D.d = clamp(Math.round(e), 0, 108); const b = brick(Math.floor(e) + 200, Math.floor(1000 - z), 27, 13, 33), pil = e > -32 && e < -10 ? (e + 21) / 11 : null, gr = fbm(e / 30 + 9, z / 46, 5) - .5;
    const ar = SPRING + 92 * Math.sqrt(Math.max(0, 1 - Math.abs((e - C) / 74) ** 1.7)); if (z > ar) { const k = z - ar, q = k < 2 ? [M.OCRE, 5.4] : k < 10 ? [M.STONE, 4.6 - k * .1] : k < 12 ? [M.STONE, 1] : [M.STONE, 2.2 + brick(Math.floor(e) + 200, Math.floor(1000 - z), 22, 9, 14)[0] * .4 - k * .012]; sp.set(x, y, q[0], q[1], .5, .6, q[4] || 0); continue; }
    if (pil !== null) { const f = Math.abs(((e + 32.5) % 5) - 2.5); sp.set(x, y, M.STONE, (z > 318 || z < 16 || Math.abs(z - 150) < 4 ? 5.2 : 4.2) + pil * .7 - (f > 1.9 ? 1.4 : 0), .4 + pil * .4, .7); continue; }
    const r = Math.hypot(e - C, z - 306); // rosetón
    if (r < 38) { const q = (Math.atan2(z - 306, e - C) / 6.2832 + 1) * 12; if (Math.abs(q % 1 - .5) * 2 > 1 - 1.8 / (r * .26 + .1) || Math.abs(r - 23) < 1.1 || Math.abs(r - 10) < 1.1) sp.set(x, y, M.IRON, 1.2); else sp.set(x, y, r < 10 ? M.GLASS2 : G[((q | 0) + (r > 23 ? 1 : 0)) % 3], 6.8 - r * .03, 0, 1, .85); continue; }
    if (r < 43) { sp.set(x, y, M.STONE, e < C ? 5.6 : 3.8, .5, .7); continue; }
    sp.set(x, y, M.STONE, z < 14 ? (z > 11 ? 5.6 : 3.6) : 3.5 + b[0] * .55 + gr * 1.3 - smooth(60, 0, z) * .5, .5 + b[1] * .4, b[2]); }
  // retablo: nicho central hundido entre dos torres que sobresalen
  const gold = (e, z, t) => [M.OCRE, t + (hash(Math.floor(e * 2), z, 3) - .5) * .5], top = e => { const a = Math.abs(e - C); return a < 26 ? 196 + 44 * Math.sqrt(Math.max(0, 1 - (a / 26) ** 1.9)) : 164; };
  const front = (e, z) => { const a = Math.abs(e - C), h = top(e);
    if (a < 26) { if (h - z < 4) return gold(e, z, 6); if (h - z < 6 || a > 24.4) return gold(e, z, 2.4); if (z < 34) { if (z > 30 || z < 3) return gold(e, z, 5.4); return Math.abs(((e - C + 60) % 15) - 7.5) + Math.abs(z - 16) * .62 < 6 ? gold(e, z, 4.8) : [M.CRIM, 1.8]; }
      const sh = Math.abs(e - C + 5) < 4.5 && z > 66 && z < 222 || Math.abs(z - 170) < 5; let s = 1.2 + (1 - a / 26) * 1.2 - Math.abs(z - 140) * .005; // sombra de la cruz sobre el cielo
      const q = Math.atan2(z - 182, (e - C)), rr = Math.hypot(e - C, z - 182), ray = Math.abs(((q / 6.2832 + 1) * 24) % 1 - .5) * rr; if (rr > 15 && rr < ((q / 6.2832 + 1) * 24 & 1 ? 30 : 42) && ray < 2.4 * (1 - (rr - 15) / 34)) return [M.OCRE, 5.6 - rr * .05, .1]; if (hash(Math.floor(e), z, 17) > .982) return [M.OCRE, 6.2, .2]; return [M.BLUE, sh ? .3 : s]; }
    const u = e - C - (e > C ? 38 : -38), v = Math.abs(u); if (v > 10.6) return gold(e, z, u < 0 ? 5.8 : 3.4); if (h - z < 5) return gold(e, z, z === Math.floor(h) - 4 ? 2 : 6); if (z < 34) return z > 30 || z < 3 ? gold(e, z, 5.4) : [M.WOOD, 2.6 - (v > 8 ? 1 : 0)];
    const j = z - 36, hh = 116, w = j < hh - 24 ? 1 : 1 - ((j - hh + 24) / 24) ** 1.7; if (j >= 0 && j < hh && v / 9 <= w) { const q = Math.abs(((u + 40) % 8) - 4) + Math.abs((j % 12) - 6) * .67; return [M.CRIM, v / 9 > w - .16 || j < 2 ? .7 : q < 1.2 ? 3.4 : Math.abs(q - 3.6) < .6 ? 2.7 : 1.7]; } return gold(e, z, 4.6); };
  for (let e = C + 50; e >= C - 50; e -= .4) { D.d = Math.floor(e); const T = Math.abs(e - C) < 26 ? 4 : 12, h = Math.floor(top(e)), end = Math.abs(Math.abs(e - C) - 26) < .4 || e < C - 49.4; for (let z = 0; z <= h; z++) { const X = x0(e), Y = g0 - 1 - e - z; if (z === h) { for (let x = 0; x <= T; x++) sp.set(X + x, Y, M.OCRE, 6, 0, .4); continue; } const q = front(e, z); sp.set(X + T, Y, q[0], q[1], .6, .8, q[2] || 0); if (z > h - 9) for (let x = 0; x < T; x++) sp.set(X + x, Y, M.OCRE, 5.4, 0, .6); if (end) for (let x = 0; x < T; x++) sp.set(X + x, Y, M.OCRE, z % 41 < 2 ? 5 : x < 1 || x > T - 3 ? 4.2 : 3, 0, 1); } }
  // remates: pirámides de verdad, con una cara hacia los bancos (clara) y otra hacia nosotros (en sombra)
  const spire = (e, f0, f1, dd, z, h) => { const fm = (f0 + f1) / 2, hf = (f1 - f0) / 2;
    for (let d = dd + 1; d >= -dd - 1; d -= .4) { D.d = Math.round(e + d); for (let j = -4; j < h; j++) { const t = j < 0 ? 0 : j / h, o = j < 0 ? 1 : 0, q = (dd + o) * (1 - t), w = (hf + o) * (1 - t); if (Math.abs(d) > q + .2) continue; const near = d < -q + .5, band = j >= 0 && j % 10 < 1 ? -1 : 0, X = x0(e + d) + fm, Y = g0 - e - d - z - j;
      for (let f = -w; f <= w + .5; f++) { const r = f > w - .6; if (!r && !near && j !== -1) continue; const edge = near && r; sp.set(X + f, Y, M.OCRE, j < 0 ? (j === -1 ? 6.8 : j === -4 ? 1 : r ? 5.4 : 2.6) : edge ? 7 : r ? 5.7 - t * .5 + band : 1.3 + band * .5 + t * .4, r ? .8 : -.1, r ? .6 : .9); } } }
    D.d = Math.round(e); const X = x0(e) + fm, Y = g0 - e - z - h; sp.ell(X, Y + 1, 2.6, 1.6, M.OCRE, 3.6); sp.ell(X, Y - 2, 2.2, 2.6, M.OCRE, 5.4, 3); };
for (const k of [1, -1]) spire(C + k * 38, 0, 12, 11, 168, 46); spire(C, 0, 5, 4, 243, 17);
  // una cruz tallada en cada torre, a juego con la del paño de la mesa
  for (const k of [38, -38]) { const e = C + k, X = Math.round(x0(e)) + 12, Y = Math.round(g0 - e - 108); D.d = e; const arm = (i, j) => Math.abs(i) <= 1 && j >= -13 && j <= 21 || Math.abs(j) <= 1 && Math.abs(i) <= 5 || Math.abs(i) === 5 && Math.abs(j) <= 2 || Math.abs(i) <= 2 && (j === -13 || j === 21); for (const sh of [1, 0]) for (let i = -5; i <= 5; i++) for (let j = -13; j <= 21; j++) if (arm(i, j)) sp.set(X + i + sh, Y + j - i + sh, sh ? M.NEGRO : M.OCRE, sh ? 0 : !arm(i - 1, j) || !arm(i, j - 1) ? 6.8 : !arm(i + 1, j) ? 3.8 : 5.4, .6, .7, sh ? 0 : .12); }
  crucifix(sp, D, C, x0(C), g0, x0); sp.outline(1.2);
  return slices(sp, D.own, WALL_CUT, g0);
}
// Crucificado en tres cuartos: el travesaño va en profundidad, el cuerpo mira hacia los bancos (a la derecha)
function crucifix(sp, D, C, X0, g0, x0) {
  const P = (f, d, z) => [X0 + f + d * SKEW, g0 - C - d - z], limb = (a, b, r0, r1, m, s, k = 2.6) => { D.d = Math.round(C + (a[1] + b[1]) / 2); const A = P(...a), B = P(...b); sp.limb(A[0], A[1], B[0], B[1], r0, r1, m, s, k); }, ball = (a, r, m, s, ry = r) => { const A = P(...a); sp.ell(A[0], A[1], r, ry, m, s); }, S = M.SKIN;
  // madero: cara que mira a los bancos y canto que mira hacia nosotros
  for (let d = 38; d >= -38; d -= .4) { D.d = Math.round(C + d); const v = Math.abs(d) < 5, end = d < -37.4; for (let z = v ? 70 : 178; z <= (v ? 230 : 187); z++) { const side = end || Math.abs(d + 5) < .5 && (z < 178 || z > 187), t = z === (v ? 230 : 187); for (let f = t || side ? 12 : 18; f <= 19; f++) { const [X, Y] = P(f, d, z), n = v ? vnoise(d / 1.6 + 20, z / 15, 4) : vnoise(d / 15 + 20, z / 1.6, 7); sp.set(X, Y, M.WOOD, t ? 5.6 : side && f < 18 ? 2 + n : 3.4 + (n - .5) * 2 + (v ? (d < -3.6 ? 1.1 : d > 3.6 ? -1 : 0) : z > 185 ? 1 : z < 180 ? -1.2 : 0), .8, .6); } } }
  for (const [d, z] of [[38, 183], [-38, 183], [0, 231]]) { D.d = C + d; ball([17, d, z], 4.6, M.OCRE, 4.8); ball([18, d, z], 1.9, M.CRIM, 4.2); }
  { const T = ['#.#..#.##..#', '#.##.#.#.#.#', '#.#.##.##..#', '#.#..#.#.#.#'], [X, Y] = P(20, 0, 214); D.d = C; for (let i = -8; i <= 8; i++) for (let j = 0; j < 8; j++) sp.set(X + i, Y + j - i, M.BONE, j === 0 || j === 7 || Math.abs(i) === 8 ? 2 : (T[j - 2] || '')[i + 6] === '#' ? .6 : 5.8, .7, .7); }
  // aureola: un disco de canto, en el plano del madero
  D.d = C; for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832; for (const r of [12, 13]) { const [X, Y] = P(20, Math.cos(a) * r * .8, 178 + Math.sin(a) * r); sp.set(X, Y, M.OCRE, r > 12 ? 6.6 : 5, .5, .7, .35); } }
  // brazo del fondo
  const nail = (d, f) => { ball([f, d, 183], 2.8, S, 4.8, 2.6); const [X, Y] = P(f + 1, d, 183); sp.set(X, Y, M.IRON, 6); sp.set(X + 1, Y, M.IRON, 4); sp.line(X, Y + 2, X - 1, Y + 8, M.CRIM, 3.6); };
  limb([25, 9, 166], [23, 21, 173], 3.8, 3, S, 3); limb([23, 21, 173], [21, 33, 182], 2.9, 2, S, 3.4); nail(34, 21); for (const k of [0, 1, 2]) { const [X, Y] = P(22, 35, 185 - k); sp.line(X, Y, X + 3, Y - 2 + k * 2, S, 4.4 - k * .6); }
  D.d = C;
  // piernas: rodillas hacia delante, un pie sobre otro
  limb([24, 4, 126], [30, 3, 104], 4.8, 3.8, S, 2.6); limb([30, 3, 104], [24, 1, 82], 3.6, 2.4, S, 2.6); limb([24, -3, 127], [31, -2, 104], 5.4, 4.2, S, 3.8); limb([31, -2, 104], [24, 0, 80], 4, 2.6, S, 3.8); { const [X, Y] = P(32, -2, 105); sp.ell(X, Y, 2.8, 3, S, 5); }
  limb([24, 0, 81], [28, 0, 72], 2.8, 2.5, S, 4); { const [X, Y] = P(28, 0, 72); for (const k of [0, 1, 2]) sp.set(X + k, Y + 2 - (k >> 1), S, 5.2 - k * .6); sp.ell(X - 2, Y - 4, 1.3, 1.3, M.IRON, 5); sp.line(X - 1, Y - 2, X + 1, Y + 4, M.CRIM, 3.6); sp.area(X - 10, Y + 3, X + 6, Y + 8, (x, y) => [M.WOOD, y < Y + 4.5 ? 5.8 : 3.2]); }
  // torso: el esternón queda a la derecha del eje y las costillas siguen la fuga
  { const [cx, gy] = P(24, 0, 0); sp.area(cx - 14, gy - 171, cx + 16, gy - 124, (x, y) => { const z = gy - y, t = (170 - z) / 46, w = t < .35 ? lerp(8.4, 10.6, t / .35) : t < .72 ? lerp(10.6, 7, (t - .35) / .37) : lerp(7, 8.4, (t - .72) / .28), c = Math.sin(t * 2.8) * 2.4, u = (x - cx - c) / w; if (Math.abs(u) > 1 || z > 169 + (x - cx) * .9) return null; const n = Math.sqrt(1 - u * u), m = u - .34, q = z - (x - cx) * .55; let s = 4.2 + u * .9 + n * .8 - (u < -.55 ? 1.1 : 0);
      if (z < 164 && z > 146 && Math.abs(m) > .13) s += Math.sin((q + Math.abs(m) * 6) * 1.35) > .4 ? -1.35 : .3; if (Math.abs(m) < .1 && z > 138) s -= 1; if (z <= 146 && z > 142) s -= 1.2; if (z < 142 && z % 6 < 1 && m > -.5) s -= .7; if (u > .88) s -= .8; return [S, s, u * .8 + .2, n]; });
    sp.set(cx - 1, gy - 157, S, 1.6); sp.set(cx + 8, gy - 162, S, 1.8); sp.line(cx + 1, gy - 149, cx + 4, gy - 148, M.CRIM, 2); sp.line(cx + 2, gy - 147, cx + 2, gy - 136, M.CRIM, 3.8); sp.line(cx + 3, gy - 146, cx + 4, gy - 139, M.CRIM, 3.4);
    // paño anudado
    sp.area(cx - 13, gy - 136, cx + 17, gy - 112, (x, y) => { const z = gy - y, u = x - cx - 1, lo = 115 + Math.abs(u - 2) * .5 + Math.sin(u * .9); if (Math.abs(u) > 10 + (134 - z) * .07 || z > 133 + u * .12 || z < lo) return null; return [M.BONE, 5.2 + Math.sin(z * 1.1 - u * .75) * 1.1 + u * .07 - (u < -6 ? 1.2 : 0) - (z - lo < 1 ? 1.6 : 0), u / 12, .8]; });
    for (let j = 0; j < 23; j++) for (let i = -2.4; i <= 2.4; i++) sp.set(cx - 7 + i + Math.sin(j / 4) * 1.2, gy - 131 + j, M.BONE, 5.2 + i * .5 - (j > 20 ? 1.4 : 0)); sp.ell(cx - 7, gy - 132, 3, 2.5, M.BONE, 5.8); }
  // brazo cercano, por delante del torso
  ball([25, -8, 165], 4.6, S, 4);
  limb([26, -9, 166], [24, -21, 173], 4.3, 3.3, S, 3.8); limb([24, -21, 173], [21, -33, 182], 3.1, 2.1, S, 3.9); nail(-34, 21); for (const k of [0, 1, 2]) { const [X, Y] = P(22, -35, 185 - k * 1.5); sp.line(X, Y, X - 3, Y + k, S, 4.8 - k * .6); }
  // cabeza vencida hacia el hombro cercano, de tres cuartos: la línea de los ojos sigue la de los brazos
  D.d = C - 1; limb([24, 0, 163], [26, 0, 172], 4.8, 4, S, 2.2);
  { const [X, Y] = P(27, 0, 185), Q = { h: [M.BROWN, 1.9], H: [M.BROWN, 3.6], e: [M.WOOD, .4], E: [M.OLIVE, 5.6], L: [S, 5.5], S: [S, 4.8], s: [S, 4], t: [S, 2.9], b: [M.BROWN, 1.5], B: [M.BROWN, 2.8], k: [S, 1], m: [S, 2.2] };
    ['......hhhhhh......', '....hhHHHHhhhh....', '...hhHHHhhHHHhh...', '.E.hEHhhEhhHEhhhE.', '..eEeeEeeEeeEeeE..', '.ehEeeEeEeeEeEeee.', '..hhheSsSSSseSeh..', '..hhhsSSLLLSSSsh..', '..hhhsSSLLLSSSsh..', '..hhstttsLsttssh..', '..hhtssssLssssth..', '..hhtskkkLSkkst...', '..hhtttssLSttt....', '.hhhtttsSLSstt....', '.hhhhttssLSstt....', '.hhhhbttkSkttb....', '.hhhhbbbbbbbbb....', '.hhhhbbbmmmbbb....', '..hhhhbbbsbbb.....', '..hhhhbBbbBbb.....', '..hhhh.bBbBb......', '...hhh..bbb.......', '...hhh............', '...hhh............', '....hh............', '....hh............'].forEach((row, j) => [...row].forEach((ch, i) => { const q = Q[ch]; if (q) sp.set(X - 9 + i + Math.round((j - 11) * .14), Y + j - Math.round((i - 9) * .28), q[0], q[1] + (q[0] === M.BROWN ? Math.sin(i * 1.9 + j * .3) * .5 : 0), (i - 8) / 10, .7); }));
    for (const [i, j, l] of [[6, 6, 4], [12, 6, 2]]) for (let k = 0; k < l; k++) sp.set(X - 9 + i + Math.round((j + k - 11) * .14), Y + j + k - Math.round((i - 9) * .28), M.CRIM, 3.4); }
}

// Un mueble que se aleja no puede taparse entero con una sola y: cada píxel recuerda su profundidad (own)
// y luego se corta en tramos, para que cada tramo tape solo lo que tiene detrás
function deep(sp) { const o = { d: 0, own: new Int16Array(sp.w * sp.h).fill(-1) }; sp.set = function (x, y, ...r) { Spr.prototype.set.call(sp, x, y, ...r); x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < sp.w && y < sp.h) o.own[y * sp.w + x] = o.d; }; return o; }
function slices(sp, own, ds, g0, ys = ds) { // ds: borde cercano de cada tramo, de cerca a lejos; ys: profundidad con la que se ordena
  return ds.map((d, k) => { const hi = k + 1 < ds.length ? ds[k + 1] : 1e9, lo = k ? d : -1, I = []; let l = sp.w, r = 0, t = sp.h, b = 0; for (let i = 0; i < own.length; i++) if (sp.m[i] && own[i] >= lo && own[i] < hi) { I.push(i); const x = i % sp.w, y = i / sp.w | 0; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    const q = new Spr(r - l + 1, b - t + 1, sp.ax - l, g0 - ys[k] - t); for (const i of I) q.set(i % sp.w - l, (i / sp.w | 0) - t, sp.m[i], sp.s[i], sp.nx[i], sp.ny[i], sp.e[i], sp.z[i]); return q; });
}

// --- Bancos en fuga: respaldo y asiento, y aparte el costado tallado que queda delante de quien se sienta
const PEW_D = 24, SEAT = [6, 17], PEW_CUT = [0, SEAT[0] - 3, SEAT[1] - 3], PEW_Y = [SEAT[0] - 1, SEAT[1] - 1, 24]; // profundidad de cada asiento; el banco se corta por la pierna cercana de cada uno, y cada tramo se ordena entre un asiento y el siguiente
function pew(broken) {
  if (broken) { const sp = new Spr(80, 56, 30, 30), r = RNG(5); for (let i = 0; i < 15; i++) { const x = 8 + r() * 60, y = 26 + r() * 26, a = (r() - .5) * 2.6, l = 7 + r() * 17; sp.limb(x, y, x + Math.cos(a) * l, y - 2 - Math.abs(Math.sin(a)) * l, 2, 1.3, M.WOOD, 2.6 + r() * 1.6); } return sp.outline(); }
  const sp = new Spr(62, 82, 40, 54), ng = 54 + PEW_D, nx = 40 - PEW_D * SKEW; // ancla en el extremo lejano
  const D = deep(sp); D.d = PEW_D; pewSide(sp, 40, 54, -.7); // costado del fondo
  for (let d = PEW_D; d >= 0; d -= .5) { D.d = d; const ox = nx + d * SKEW, g = ng - d, end = d > PEW_D - 2, pan = (d % 8) < 1 || d < 2 || end;
    for (let x = -13; x <= 7; x++) for (let z = 15; z < 19; z++) sp.set(ox + x, g - z, M.WOOD, z === 18 ? 4.7 - (x < -11 ? -.8 : 0) + (hash(d * 2 | 0, 4) - .5) * .5 : 2.2, 0, .5, 0, z);
    if (end || d % 12 < 1) for (let z = 0; z < 15; z++) for (const x of [-11, -10, 4, 5]) sp.set(ox + x, g - z, M.WOOD, 1.6, 0, 1, 0, z);
    for (let z = 5; z < 36; z++) { const x0 = 7 + z * .07; for (let i = 0; i < 4; i++) sp.set(ox + x0 + i, g - z, M.WOOD, z > 33 ? 5.6 : z > 31 ? 1.8 : z < 8 ? 2 : pan ? 4.2 : 2.9 + (vnoise(d, z / 12, 5) - .5), .6, .6, 0, z); } }
  for (const d of [4, 14]) { D.d = d; const ox = nx + d * SKEW, g = ng - d; sp.area(ox + 11, g - 29, ox + 15, g - 23, (x, y) => [y < g - 28 ? M.BONE : M.CRIM, y < g - 28 ? 6 : 2.8]); } // misales
  sp.outline(1.2); return slices(sp, D.own, PEW_CUT, ng, PEW_Y);
}
// Costado tallado: poste con remate detrás, brazo y rosetón. Cada banco lleva uno en cada extremo
function pewSide(sp, cx, g, ds = 0) {
  const W = M.WOOD;
  sp.area(cx - 17, g - 44, cx + 17, g, (x, y) => { const u = x - cx, z = g - y; const post = u >= 5 && u <= 12 && z < 40, foot = z < 4 && u >= -15 && u <= 13, front = u >= -14 && u <= -10 && z < 23, low = z < 15 && u > -11 && u < 6, rail = z >= 21 && z < 25 && u >= -15 && u <= 6;
    if (!(post || foot || front || low || rail)) return null; if (low && !foot) { const q = Math.hypot(u + 2.5, (z - 9) * 1.1); return [W, (q < 2 ? 5 : q < 4.6 ? 1.2 : q < 5.8 ? 4.8 : z > 12 ? 4.4 : 2.8) + ds]; } return [W, (z === 24 || z === 39 ? 5.6 : 3.9) - (u > 10 || u === 6 ? 1.5 : 0) - (foot ? .6 : 0) + (u === 5 || u === -14 ? .9 : 0) + (post && z % 9 < 1 ? -1.4 : 0) + ds, u / 20, .8]; });
  sp.ell(cx + 8, g - 43, 4.4, 5, W, 4.2 + ds); sp.ell(cx + 8, g - 44, 1.8, 2.2, M.OCRE, 5 + ds); sp.ell(cx - 15, g - 23, 3, 3, W, 4.6 + ds);
}
function pewEnd() { const sp = new Spr(38, 52, 19, 48); pewSide(sp, 19, 48); return sp.outline(1.6); }
// Altar visto de lado: el padre a la izquierda, los fieles a la derecha
const ALTAR_D = 40;
function altarTable() {
  const sp = new Spr(90, 110, 26, 104), g0 = 104, x0 = 26, H = 34, D = deep(sp);
  for (let d = ALTAR_D; d >= 0; d -= .5) { D.d = d; const ox = x0 + d * SKEW, g = g0 - d;
    for (let x = -18; x <= 18; x++) for (let z = 0; z < H; z++) { const front = x > 14, top = z > H - 3; let m = M.BONE, s = 4.4; if (z < 4) { m = M.STONE; s = front ? 2 : 3.4; } else if (top) s = 6.8 - (Math.abs(d - 20) < 9 && x > -6 && x < 10 ? 0 : .3); else if (front) { if (d > 9 && d < 31) { const cr = Math.abs(d - 20) < 1.6 && z > 8 && z < 27 || Math.abs(z - 20) < 1.6 && Math.abs(d - 20) < 6; m = cr || d < 10.5 || d > 29.5 || z < 6 ? M.OCRE : M.CRIM; s = cr ? 6 : m === M.OCRE ? 4.6 : 2.8; } else s = 4.2 + Math.sin(d * 1.3) * .9; if (m === M.BONE && z < 7) { m = M.OCRE; s = 4.4; } }
        else { s = 4.9 + Math.sin(x * .75 + 1) * .9 - x * .02; if (z < 7) { m = M.OCRE; s = 4.2 + (x & 1); } if (z > 26 && z < 29) { m = M.OCRE; s = 4.4; } }
        sp.set(ox + x, g - z, m, s, front ? .7 : 0, front ? .5 : top ? .3 : .9, 0, z); } }
  const at = (px, d) => [x0 + px + d * SKEW, g0 - d - H]; sp.fl = [];
  const stick = (d, px) => { D.d = d; const [x, y] = at(px, d); sp.ell(x, y, 5, 2, M.OCRE, 4.4); sp.limb(x, y, x, y - 15, 1.5, 1.2, M.OCRE, 4.8); sp.ell(x, y - 7, 2.4, 2, M.OCRE, 5.4); sp.ell(x, y - 15, 3.8, 1.5, M.OCRE, 5.4); sp.limb(x, y - 16, x, y - 25, 1.6, 1.6, M.BONE, 5.6); sp.fl.push([x - x0, g0 - d - y + 26, d]); }; stick(35, 7);
  // misal abierto y tumbado: el lomo va del padre hacia la nave y los renglones cruzan la mesa
  { const A = -14, B = -3, C = 18, W = 9, put = (x, d, z, m, s) => { D.d = Math.max(0, d - 2); const [X, Y] = at(x, d); sp.set(X, Y - z, m, s, 0, .8); };
    for (let d = C + W + 4; d >= C - W - 2; d--) for (let x = A - 3; x <= B + 2; x++) for (let z = 0; z < 2; z++) put(x, d, z, M.CRIM, z ? (d === C - W - 2 || x === B + 2 ? 3.4 : 2.2) : .8); // tapas de cuero
    for (let d = C + W; d >= C - W; d--) { const u = Math.abs(d - C); for (let x = A; x <= B; x++) { put(x, d, 2, M.BONE, 3); const ink = x > A && x < B && u > 1 && u < W - 1 && (x - A) % 3 === 2 && (u < W - 2 || hash(x, d > C ? 1 : 2, 5) > .5); put(x, d, 3, M.BONE, u === 0 ? 1.4 : ink ? 1.8 : u === 1 ? 4 : d > C ? 5.2 : 5.9); } } }
  { D.d = 21; const [x, y] = at(9, 22); sp.ell(x, y, 3.4, 1.4, M.OCRE, 4); sp.limb(x, y - 1, x, y - 6, 1, 1, M.OCRE, 5); sp.ell(x, y - 4, 1.8, 1.4, M.OCRE, 6); sp.area(x - 4, y - 13, x + 4, y - 6, (X, Y) => Math.abs(X - x) < 4 - Math.max(0, Y - y + 9) * 1 ? [M.OCRE, Y < y - 12 ? 3 : 5.6 - (X - x) * .6] : null); }
  stick(4, 16); sp.outline(1.4); const ds = Array.from({ length: ALTAR_D / 8 }, (_, k) => k * 8), out = slices(sp, D.own, ds, g0); out.forEach((q, k) => q.fl = sp.fl.filter(f => Math.min(ds.length - 1, f[2] >> 3) === k)); return out;
}
function candelabrum() {
  const sp = new Spr(34, 92, 17, 88), g = 88; sp.ell(17, g - 1, 8, 3, M.IRON, 3.4); sp.limb(17, g - 2, 17, g - 66, 1.8, 1.4, M.IRON, 4.4); for (const y of [20, 44]) sp.ell(17, g - y, 3, 2.4, M.IRON, 5);
  for (const x of [-11, 11]) { sp.limb(17, g - 54, 17 + x, g - 60, 1.3, 1.2, M.IRON, 4); sp.limb(17 + x, g - 60, 17 + x, g - 66, 1.2, 1.2, M.IRON, 4); } for (const x of [-11, 0, 11]) { sp.ell(17 + x, g - 67, 3.6, 1.5, M.IRON, 5); sp.limb(17 + x, g - 68, 17 + x, g - (x ? 75 : 79), 1.5, 1.5, M.BONE, 5); }
  return sp.outline(1.4);
}
// Corona de forja con dos pisos, cadenas, cruces y cera chorreando. sp.fl: dónde va cada llama
function chandelier() {
  const W = 150, sp = new Spr(W, 270, 75, 262), cx = 75, yA = 226, yB = 190; sp.fl = [];
  const tube = (x0, y0, x1, y1, r, s = 3.2) => sp.limb(x0, y0, x1, y1, r, r, M.IRON, s, 2.8);
  for (let y = 0; y < 146; y++) { const k = y % 9, o = (y / 9 | 0) & 1; if (o) { if (k > 0 && k < 8) { sp.set(cx - 2, y, M.IRON, 4.6); sp.set(cx + 2, y, M.IRON, 2); } else for (const i of [-1, 0, 1]) sp.set(cx + i, y, M.IRON, 3.6); } else { sp.set(cx, y, M.IRON, 4.4); sp.set(cx + 1, y, M.IRON, 2.2); } } // eslabones
  const ring = (y0, rx, ry, n, front, ph) => { // aro con almenas; primero la mitad del fondo
    for (let i = 0; i < 400; i++) { const a = i / 400 * 6.2832, f = Math.sin(a) >= 0; if (f !== front) continue; const x = cx + Math.cos(a) * rx, y = y0 + Math.sin(a) * ry; for (let j = -3; j <= 3; j++) sp.set(x, y + j, j === -3 || j === 3 ? M.OCRE : M.IRON, j === -3 ? 5.4 : j === 3 ? 3 : (front ? 3.6 : 1.8) - Math.cos(a) * 1.1 + ((i / 400 * n * 4 | 0) & 1 ? .8 : -.4), Math.cos(a) * .7, .7); }
    const S = []; for (let i = 0; i < n; i++) { const a = (i + ph) / n * 6.2832; if ((Math.sin(a) >= 0) === front) S.push(a); } S.sort((p, q) => Math.sin(p) - Math.sin(q));
    for (const a of S) { const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(y0 + Math.sin(a) * ry), b = front ? 0 : -1; sp.ell(x, y - 5, 4.6, 1.8, M.IRON, 4.6 + b); sp.line(x - 3, y - 6, x + 3, y - 6, M.OCRE, 5 + b); sp.limb(x, y - 7, x, y - 17, 2, 1.8, M.BONE, 5 + b); for (const [k, l] of [[-2, 4], [0, 7], [2, 3]]) for (let j = 0; j < l; j++) sp.set(x + k, y - 7 + j - (k ? 0 : 1), M.BONE, 5.6 + b - j * .2); sp.fl.push([x - cx, 262 - y + 18]);
      if (front) { const m = a + 3.1416 / n, X = Math.round(cx + Math.cos(m) * rx), Y = Math.round(y0 + Math.sin(m) * ry); if (Math.sin(m) > 0) { sp.line(X, Y + 4, X, Y + 11, M.OCRE, 5); sp.line(X - 2, Y + 6, X + 2, Y + 6, M.OCRE, 5); } } } };
  const hub = (y, r) => { sp.ell(cx, y, r, r * .8, M.IRON, 3.6, 3); sp.ell(cx, y, r * .5, r * .4, M.OCRE, 5); };
  ring(yB, 34, 7, 6, false, .5); for (const k of [-1, -.35, .35, 1]) tube(cx, 146, cx + k * 34, yB - 2, 1); tube(cx, 142, cx, 232, 2.2, 3.8);
  ring(yA, 66, 13, 10, false, .25);
  for (const k of [-1, 1]) for (const [R, y0, y1, l] of [[64, 206, yA, 1], [32, 178, yB, .6]]) { let X = cx, Y = y0; for (let i = 1; i <= 16; i++) { const q = i / 16, x = cx + k * R * q, y = y0 + Math.sin(q * 3.1416) * 12 * l + (y1 - y0) * q * q; tube(X, Y, x, y, 1.5, 4); X = x; Y = y; } sp.ell(cx + k * R * .42, y0 + 13 * l, 3.4 * l + 1, 3.4 * l + 1, M.IRON, 4); sp.ell(cx + k * R * .42, y0 + 13 * l, 1.4, 1.4, M.OCRE, 5); }
  hub(146, 5); hub(180, 6); hub(208, 8); ring(yB, 34, 7, 6, true, .5); ring(yA, 66, 13, 10, true, .25); hub(236, 6); sp.limb(cx, 240, cx, 252, 1.6, .8, M.OCRE, 4.6); sp.line(cx - 4, 246, cx + 4, 246, M.OCRE, 5.4);
  return sp.outline(1.4);
}
// Bloques de la cúpula: cantos rectos, cara de arriba clara y, en el corte, un resto de cielo pintado con su nervio dorado
function chunk(k) {
  const [rx, ry] = [[11, 9], [17, 13], [25, 17], [34, 22]][k], W = rx * 2 + 10, sp = new Spr(W, ry * 2 + 8, W >> 1, ry * 2 + 2), cx = W >> 1, g = ry * 2 + 2, r = RNG(k * 7 + 5), top = [[-rx * .9, ry * (.7 + r() * .4)], [-rx * .35, ry * (1.5 + r() * .4)], [rx * .4, ry * (1.2 + r() * .6)], [rx * .95, ry * (.6 + r() * .4)]], cut = ry * (.5 + r() * .2);
  const line = x => { for (let i = 1; i < 4; i++) if (x <= top[i][0]) { const a = top[i - 1], b = top[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return 0; };
  sp.area(0, 0, sp.w, sp.h, (x, y) => { const dx = x - cx, z = g - y; if (dx < top[0][0] || dx > top[3][0] || z < 0) return null; const h = line(dx), edge = h - cut * (1 - Math.abs(dx) / rx * .5), n = (vnoise(x / 4, y / 4, k + 4) - .5) * 1.4; if (z > h || z < Math.abs(dx) / rx * 3 - 1) return null; if (z > edge) return [M.STONE, 5 + n - dx / rx * .6, 0, .9]; if (z > edge - 1.2) return [M.STONE, 6.2, 0, .8];
    if (k > 1 && dx > rx * .12) { const q = dx - rx * .12 - z * .3; return q > 0 && q < 4 ? [M.OCRE, 4.6 - q * .5, .4, .6] : q >= 4 ? [M.BLUE, 2 + n * .5 + (hash(x, y, 5) > .96 ? 4 : 0), .5, .6] : [M.STONE, 2.2 + n, .3, .6]; } return [M.STONE, 2.6 + n - dx / rx * .9, dx / rx * .7, .6]; }); return sp.outline();
}
// Lámpara estrellada: los aros vencidos, las velas apagadas
function chandWreck() {
  const a = chandelier(), sp = new Spr(170, 92, 85, 80), c = Math.cos(.2), s = Math.sin(.2); for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) { const dx = x - 85, dy = (y - 58) * (1 + dx * .003), X = Math.round(75 + dx * c + dy * s), Y = Math.round(220 - dx * s + dy * c * 1.25); if (Y < 158 || X < 0 || X >= a.w || Y >= a.h) continue; const i = Y * a.w + X; if (a.m[i] && !(a.m[i] === M.BONE && hash(X >> 3, Y >> 4, 3) < .5)) sp.set(x, y, a.m[i], a.s[i], a.nx[i], a.ny[i]); } return sp;
}
function rubble() {
  const sp = new Spr(170, 60, 85, 48), r = RNG(31), g = 48; for (let i = 0; i < 46; i++) { const x = 85 + (r() + r() + r() - 1.5) * 96, h = 22 * (1 - Math.abs(x - 85) / 85), y = g + (r() - .5) * 9 - r() * Math.max(0, h); sp.ell(x, y, 4 + r() * 8, 3 + r() * 5, M.STONE, 2.4 + r() * 1.6, 3); }
  for (let i = 0; i < 6; i++) { const x = 40 + r() * 90; sp.limb(x, g - 4, x + (r() - .5) * 30, g - 14 - r() * 18, 1.8, 1.2, M.WOOD, 3); } return sp.outline();
}
// Filas de bancos: [x del costado, y del costado]. Dos bloques con el pasillo en medio
const PEWS = []; for (let i = 0; i < 13; i++) PEWS.push([4268 + i * 56, 399], [4262 + i * 56, 476]);

// Coloca la catedral; devuelve las piezas que cambian durante la historia
function buildCathedral(A, P, put, stamp, L, flames) {
  A.bay = catBay(0); ['', 1, 2, 3, 4].forEach((n, d) => A['dome' + n] = dome(d)); A.vault = vault(0, true, -354); A.vaultN = vault(0, false, -590); A.vaultA = vault(WALL, false, 590); A.vaultL = vault(0, true, 354); A.vaultC = vault(0, false, 118); A.vaultR = vault(0, true, -118); A.apse = catBay(1); A.bayB = catBay(4); for (let k = 0; k < 4; k++) A['chunk' + k] = chunk(k); A.chandW = chandWreck(); A.bayDoor = catBay(2); A.bayOpen = catBay(3); pew().forEach((q, k) => A['pew' + k] = q); A.pewB = pew(true); A.pewEnd = pewEnd(); altarTable().forEach((q, k) => A['altar' + k] = q); altarWall().forEach((q, k) => A['awall' + k] = q); A.candelabrum = candelabrum(); A.chandelier = chandelier(); A.rubble = rubble();
  const last = () => put[put.length - 1], ref = { pews: [], chands: [], bays: [] };
  for (let i = 0; i < CAT.n; i++) { P(i === 0 ? 'apse' : i === CAT.n - 1 ? 'bayDoor' : 'bay', CAT.x0 + i * CAT.bay, 372); if (i === CAT.n - 1) ref.door = last(); if (i > 0 && i < 4) ref.bays.push(last()); P(['vaultA', 'vaultL', 'vaultC', 'vaultR', 'vault', 'vaultN'][i], CAT.x0 + i * CAT.bay, 372); }
  P('dome', CAT.hole, 372.05); ref.hole = last();
  WALL_CUT.forEach((e, k) => P('awall' + k, CAT.x0, 480 - e)); for (let y = 374; y <= 480; y += 2) stamp(CAT.x0, y - 2, wallX(y) + 13, y, 40); L(CAT.x0 + 138, 430, 150, 190, 0, 1.15); L(CAT.x0 + 74, 476, 90, 150, 0, .7);
  for (let k = 0; k < ALTAR_D / 8; k++) { P('altar' + k, CAT.altar, CAT.altarY - k * 8); for (const [x, z, d] of A['altar' + k].fl) flames.push({ x: CAT.altar + x, y: CAT.altarY - d + .2, z, ph: x }); } for (let d = 0; d <= ALTAR_D; d += 2) stamp(CAT.altar + d * SKEW - 18, CAT.altarY - d - 1, CAT.altar + d * SKEW + 18, CAT.altarY - d, 34); L(CAT.altar + 14, CAT.altarY + 6, 84, 130, 0, .9);
  const cand = (x, y) => { P('candelabrum', x, y); stamp(x - 3, y - 3, x + 3, y, 60); for (const [k, z] of [[-11, 76], [0, 80], [11, 76]]) flames.push({ x: x + k, y: y + .2, z, ph: x + k }); L(x, y + 6, 78, 120, 0, .85); };
  cand(4112, 384); for (const i of [1, 3, 4]) cand(CAT.x0 + i * CAT.bay, 386); cand(CAT.x0 + 2 * CAT.bay - 4, 386); cand(CAT.x1 - 18, 388);
  for (const i of [1, 3, 4]) { const x = CAT.x0 + (i + .5) * CAT.bay, zo = 122; P('chandelier', x, 378, { zo }); const c = { x, s: last(), fl: [] }; for (const [dx, z] of A.chandelier.fl) { const f = { x: x + dx, y: 378.2, z: z + zo, ph: dx + i }; flames.push(f); c.fl.push(f); } L(x, 396, 168, 170, 0, .85); P('chandW', x, 384, { hide: true }); c.wreck = last(); if (i < 4) ref.chands.push(c); }
  for (const [x, y] of PEWS) { const broken = Math.abs(x + 10 - CAT.hole) < 104; const parts = PEW_Y.map((d, k) => { P('pew' + k, x + PEW_D * SKEW, y - d); return last(); }); P('pewEnd', x, y + .1); parts.push(last()); const lamp = y < 420 ? [1, 3].map(i => CAT.x0 + (i + .5) * CAT.bay).find(X => Math.abs(x + 6 - X) < 62) : 0; ref.pews.push({ parts, broken, lamp: broken ? 0 : lamp }); if (broken || lamp) { P('pewB', x + PEW_D * SKEW, y - PEW_D); last().hide = true; ref.pews[ref.pews.length - 1].wreck = last(); } }
  P('rubble', CAT.hole, 396, { hide: true }); ref.rubble = last();
  return ref;
}
