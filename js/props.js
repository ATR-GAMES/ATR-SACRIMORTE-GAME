'use strict';
// ---------- Elementos del pueblo. Todos se generan una vez al arrancar ----------

function windowAt(sp, x0, y0, w, h, rand, arch = true, shutters = false) {
  const cx = x0 + (w - 1) / 2, broken = rand() < .5, fallen = rand() < .4;
  if (shutters) for (const k of [-1, 1]) { if (k > 0 && fallen) continue; const sx = k < 0 ? x0 - 12 : x0 + w + 2; sp.area(sx, y0 - 2, sx + 9, y0 + h + 1, (x, y) => { const i = x - sx, j = y - y0, skew = k < 0 ? 0 : Math.round(i * .25); return [M.WOOD, (i % 4 === 0 ? 1.4 : 4) - (i > 8 ? 1.6 : 0) + (hash(x, y >> 2, 6) - .5) * 1.2 + ([4, h - 5].includes(j - skew) ? -2 : 0) + (j < -1 ? 1 : 0), 0, .95]; }); }
  sp.area(x0 - 3, y0 - 4 - (arch ? w / 2 * 1.1 : 0), x0 + w + 2, y0 + h + 3, (x, y) => {
    const i = x - x0, j = y - y0, top = arch ? -Math.floor(Math.sqrt(Math.max(0, (w / 2 + .3) ** 2 - (x - cx) ** 2)) * 1.1) : 0;
    const inside = i >= 0 && i < w && j >= top && j < h;
    if (!inside) return j >= h ? [M.STONE, 5.2 - (j - h) * 1.3, 0, .4] : (j >= top - 3 && i >= -2 && i <= w + 1) ? [M.WOOD, i < 0 ? 4.4 - (i + 2) * .6 : i >= w ? 2 : j < top ? 4 + (top - j) * .4 : 2, 0, 1] : null;
    if (Math.abs(i - (w >> 1)) < (w > 14 ? 1.1 : .6) || (j + 40) % 9 === 0) return [M.WOOD, 1.2];
    const hole = broken && hash(Math.floor(i / 5), Math.floor(j / 6), x0) > .7;
    const d = Math.hypot((x - cx) / w, (y - y0 - h * .6) / h);
    return [M.WINDOW, hole ? .5 : 6.6 - d * 6, 0, 1, hole ? 0 : .55 - d * .5];
  });
}
function doorAt(sp, cx, base, w, h) {
  sp.area(cx - w / 2 - 6, base - h - 6, cx + w / 2 + 6, base, (x, y) => {
    const u = (x - cx) / (w / 2), j = base - y, top = h * (.74 + .26 * Math.sqrt(Math.max(0, 1 - u * u)));
    if (Math.abs(u) <= 1 && j <= top) {
      const i = Math.round(x - cx + w), hinge = [.2, .68].some(q => Math.abs(j - h * q) < 1.6);
      if (hinge && u < .5) return [M.IRON, 4.4 - (j - h * .2) % 2, 0, .9];
      if (Math.hypot(x - cx - w * .32, j - h * .42) < 2.2) return [M.IRON, 5.5, 0, .9];
      return [M.WOOD, (i % 6 === 0 ? .5 : i % 6 === 1 ? 3.8 : 2.8) - u * .7 + (hash(x, y >> 3, 3) - .5) * 1.3 - (j > top - 3 ? 1.6 : 0)];
    }
    const a = Math.atan2(j - h * .74, x - cx), q = j < h * .74 ? Math.floor(j / 8) : Math.floor(a * 4), e = j < h * .74 ? j % 8 < 1 : (a * 4 % 1) < .14;
    return (j < h * .74 ? Math.abs(x - cx) <= w / 2 + 5 : Math.hypot((x - cx) / (w / 2 + 5), (j - h * .74) / (h * .26 + 5)) <= 1) ? [M.STONE, e ? 1.4 : 3.9 - u * .6 + hash(q, u > 0 ? 1 : 0, 5), u * .3, .9] : null;
  });
  // marca de sangre: la cruz invertida, con goteo
  const y1 = Math.round(base - h * .8), y2 = Math.round(base - h * .24), yc = Math.round(base - h * .4), a = Math.round(w * .24);
  for (let y = y1; y < y2; y++) for (let k = -1; k <= 1; k++) if (hash(y >> 1, k, 1) > (k ? .3 : 0)) sp.set(cx + k, y, M.MARK, 4 - Math.abs(k), 0, 1, .35);
  for (let x = -a; x <= a; x++) for (let k = 0; k < 3; k++) if (hash(x >> 1, k, 2) > .15) sp.set(cx + x, yc + k, M.MARK, 4 - k * .6, 0, 1, .32);
  for (const x of [-a + 1, -2, a - 2]) for (let k = 0; k < 4 + hash(x, 9) * 10; k++) sp.set(cx + x, yc + 3 + k, M.MARK, 3, 0, 1, .2);
  sp.area(cx - w / 2 - 8, base - 4, cx + w / 2 + 8, base, (x, y) => [M.STONE, y < base - 2 ? 5.4 : 2.4, 0, y < base - 2 ? .3 : .9]);
}
const plaster = (x, y, base, seed) => {
  const n = fbm(x / 13, y / 13, seed), damp = smooth(34, 0, base - y);
  if (n > .68) { const b = brick(x, y, 8, 4, seed); return [M.STONE, 3 + b[0], b[1], b[2]]; } // revoco caído
  let s = 4.4 - damp * 2 - smooth(.45, .68, n) * 1.5; if (n > .655) s -= 1.4;
  if (hash(x >> 1, y >> 3, seed) > .93) s -= .7;
  return [M.PLASTER, s, (n - .5) * .5, .95];
};
function chimney(sp, cx, y0, h) {
  sp.area(cx - 10, y0 - h, cx + 10, y0, (x, y) => { const b = brick(x, y, 8, 5, 9), cap = y < y0 - h + 6; if (!cap && Math.abs(x - cx) > 8) return null; return [M.STONE, 3.2 + b[0] + (cap ? 1 : 0) - (x - cx) * .13, (x - cx) / 12, .85, 0, sp.ay - y0 + (y0 - y)]; });
}

// Casa con hastial al frente y tejado de bruja
function houseGable(w, wallH, roofH, depth, seed, lean) {
  const rand = RNG(seed), W = w + 90, H = wallH + roofH + depth + 14, sp = new Spr(W, H, W >> 1, H - 4), cx = W >> 1, base = H - 4, hw = w / 2 + 15;
  const ef = x => { const t = clamp(1 - Math.abs(x - cx) / hw); return base - wallH + 12 - (roofH + 12) * (t * .5 + t * t * .5); };
  sp.area(cx - hw, 0, cx + hw, base, (x, y) => {
    const e = ef(x), v = e - y, u = (x - cx) / hw;
    if (v < 0 || v > depth) return null;
    const col = Math.floor((Math.abs(x - cx)) / 7), row = Math.floor((v + (col & 1) * 5 + hash(col, 1, seed) * 3) / 10);
    const fv = (v + (col & 1) * 5 + hash(col, 1, seed) * 3) - row * 10, fx = Math.abs(x - cx) - col * 7, h = hash(col, row, seed);
    let s = (u < 0 ? 4 : 1.9) + (h - .5) * 1.5 + (fx < 1 ? .9 : fx >= 6 ? -1.5 : 0) + (fv < 1 ? -1 : 0);
    if (v > depth - 2) s += 1; if (Math.abs(x - cx) < 2) s = 5;
    if (h > .94) return [M.TAR, .6, 0, .6, 0, base - e]; // tejas que faltan
    const moss = fbm(x / 10, y / 10, seed + 4) > .66;
    return [moss ? M.GRASS : M.ROOF, s + (moss ? .6 : 0), u < 0 ? -.75 : .75, .12, 0, base - e];
  });
  const half = w / 2;
  sp.area(cx - half, 0, cx + half, base, (x, y) => {
    if (y < ef(x)) return null;
    const i = x - cx, j = base - y; let shade = y < ef(x) + 11 ? -1.6 : 0; if (j > wallH - 7 && j < wallH) shade -= 1.2;
    if (j < 24 + vnoise(x / 9, seed) * 6) { const b = brick(x, y, 12, 7, seed); return [M.STONE, 3 + b[0], b[1], b[2]]; }
    const beam = Math.abs(i) > half - 6 || Math.abs(j - wallH - 3) < 4 || Math.abs(j - wallH * .74) < 2.4 || (j > wallH + 3 && Math.abs(i) < 3) || (j > wallH + 3 && Math.abs(Math.abs(i) - (j - wallH) * .62) < 2.8) || (j < wallH && Math.abs(Math.abs(i) - half * .36) < 2.4) || (j > wallH * .74 && j < wallH && Math.abs(Math.abs(i) - half * .36 - (j - wallH * .74) * 1.1) < 2);
    if (beam) return [M.WOOD, 3.4 + shade - i / w * 1.4 + (hash(x, y >> 3, seed) - .5) * 1.6, 0, .9];
    const p = plaster(x, y, base, seed); p[1] += shade - i / w * 1.4; return p;
  });
  sp.area(cx - hw, 0, cx + hw, base, (x, y) => { const d = y - ef(x); return d >= 0 && d < 7 ? [M.WOOD, d < 2 ? 5.4 : 2.6 - (x - cx) / w, (x - cx) / hw * -.3, .85] : null; });
  doorAt(sp, cx + Math.round(half * .02), base, 34, 76);
  windowAt(sp, cx - 9, base - wallH - 38, 18, 20, rand);
  if (w > 130) { windowAt(sp, Math.round(cx - half * .72), base - 60, 17, 25, rand, false, true); windowAt(sp, Math.round(cx + half * .72 - 17), base - 60, 17, 25, rand, false, true); }
  tendrils(sp, rand, [[cx - half + 4, base], [cx + half - 5, base], [cx - half + 14, base]], 130);
  sp.warp(y => ((base - y) / H) ** 2 * lean + Math.sin((base - y) / 30 + seed) * 1.4);
  return sp.outline();
}

// Casa alargada con cumbrera hundida
function houseSide(w, wallH, roofH, seed, lean) {
  const rand = RNG(seed), W = w + 70, H = wallH + roofH + 70, sp = new Spr(W, H, W >> 1, H - 4), cx = W >> 1, base = H - 4, half = w / 2;
  sp.area(cx - half, base - wallH, cx + half, base, (x, y) => {
    const i = x - cx, j = base - y, sh = j > wallH - 13 ? -2 : 0;
    if (j < 22 + vnoise(x / 9, seed) * 6) { const b = brick(x, y, 12, 7, seed); return [M.STONE, 3 + b[0], b[1], b[2]]; }
    const k = ((i + half) % (w / 4));
    if (k < 5 || Math.abs(j - wallH * .78) < 2.4 || Math.abs(i) > half - 6 || (j > wallH * .78 && Math.abs(k - (j - wallH * .78) * 1.4) < 2.4)) return [M.WOOD, 3.2 + sh + (hash(x, y >> 2, seed) - .5) * 1.3, 0, .9];
    const p = plaster(x, y, base, seed); p[1] += sh; return p;
  });
  const topY = x => base - wallH - roofH + Math.round(Math.sin((x - cx + half) / w * Math.PI) * 13 + Math.sin(x / 14 + seed) * 1.6);
  chimney(sp, Math.round(cx + half * .55), topY(cx + half * .55) + 16, 46);
  sp.area(0, 0, W, base - wallH + 13, (x, y) => {
    const ty = topY(x), by = base - wallH + 12, t = (y - ty) / (by - ty); if (t < 0 || t > 1) return null;
    const hw2 = lerp(half - 14, half + 16, t * t * .6 + t * .4), i = x - cx; if (Math.abs(i) > hw2) return null;
    const row = Math.floor((y - ty) / 8), fy = (y - ty) - row * 8, off = (row & 1) * 5, col = Math.floor((x + off) / 10), fx = x + off - col * 10, h = hash(col, row, seed);
    const rounded = fy >= 7 && (fx === 0 || fx === 9);
    let s = 3.6 + (h - .5) * 1.5 + (fy < 1 ? -1.7 : fy > 5 ? .9 : 0) + (fx === 0 ? -1.1 : 0) - t * .6 - i / w * 1.2 + (rounded ? -1.6 : 0);
    if (y - ty < 3) s = 5 - (y - ty); if (y > by - 2) s = 1;
    const z = wallH + (1 - t) * roofH * .55;
    if (h > .95) return [M.TAR, .6, 0, .6, 0, z];
    const moss = fbm(x / 12, y / 9, seed + 4) > .64;
    return [moss ? M.GRASS : M.ROOF, s + (moss ? .7 : 0), i / w * .3, .55, 0, z];
  });
  doorAt(sp, Math.round(cx - half * .25), base, 34, 76);
  windowAt(sp, Math.round(cx + half * .14), base - 58, 19, 24, rand, false, true); windowAt(sp, Math.round(cx + half * .62), base - 58, 19, 24, rand, false, true); windowAt(sp, Math.round(cx - half * .78), base - 58, 19, 24, rand, false, true);
  tendrils(sp, rand, [[cx + half - 4, base], [cx + half - 16, base], [cx - half + 3, base]], 150);
  sp.warp(y => ((base - y) / H) ** 2 * lean);
  return sp.outline();
}

function church() {
  const W = 440, H = 540, sp = new Spr(W, H, 220, H - 4), cx = 220, base = H - 4, rand = RNG(66), Z = y => base - y;
  const wall = (x0, x1, yTop, tone, seed = 5) => sp.area(x0, 0, x1, base, (x, y) => {
    if (y < yTop(x)) return null; const b = brick(x, y, 15, 8, seed), u = (x - x0) / (x1 - x0);
    const grime = fbm(x / 26, y / 42, 8); return [M.STONE, tone + b[0] * .85 - u * 1.1 + (grime - .5) * 2.4 - smooth(40, 0, base - y) * .7, b[1], b[2]];
  });
  const spire = (x, y0, hw, h, tip) => {
    sp.area(x - hw - 2, y0 - h, x + hw + 2, y0, (X, Y) => { const t = (y0 - Y) / h, w = hw * (1 - t) ** 1.25 + (t < .05 ? 4 : 0), u = (X - x) / (w || 1); if (Math.abs(u) > 1) return null;
      const r = Math.floor(Y / 7), f = Y - r * 7; return [M.ROOF, 3.4 - u * 2.2 + (f === 0 ? -1.4 : f === 6 ? .5 : 0) + (hash(Math.floor((X + (r & 1) * 3) / 6), r, 2) - .5) * 1.4, u * .8, .4]; });
    if (tip) { // cruz invertida
      sp.limb(x, y0 - h + 2, x, y0 - h - 32, 1.6, 1.2, M.IRON, 4); for (let k = 0; k < 3; k++) sp.line(x - 8, y0 - h - 10 + k, x + 8, y0 - h - 10 + k, M.IRON, 5 - k * 1.4); }
  };
  // nave, detrás
  sp.area(cx - 84, 0, cx + 84, base, (x, y) => { const u = Math.abs(x - cx) / 93, e = base - 182 - 134 * (1 - u), v = e - y; if (v < 0 || v > 50) return null;
    const c = Math.floor(Math.abs(x - cx) / 5), r = Math.floor((v + (c & 1) * 4) / 8), f = Math.abs(x - cx) % 5; return [M.ROOF, (x < cx ? 3.9 : 1.8) + (hash(c, r, 1) - .5) * 1.5 + (f < 1 ? .8 : f >= 4 ? -1.4 : 0), x < cx ? -.75 : .75, .1, 0, Z(e)]; });
  // torre izquierda entera
  wall(cx - 158, cx - 81, () => base - 300, 4);
  spire(cx - 120, base - 298, 46, 170, true);
  // torre derecha rota
  wall(cx + 81, cx + 158, x => base - 238 - 44 * vnoise(x / 9, 3) - (cx + 158 - x) * .5, 3.3, 6);
  sp.area(cx + 88, base - 320, cx + 152, base - 190, (x, y) => { const d = y - (base - 222 - 30 * vnoise(x / 8, 9) - (cx + 158 - x) * .45); return d > 0 && d < 15 && sp.at(x, y) ? [M.TAR, 1, 0, 1] : null; });
  // fachada central
  const gab = x => base - 187 - 130 * (1 - Math.abs(x - cx) / 87);
  wall(cx - 85, cx + 85, gab, 4.3, 7);
  sp.area(cx - 89, 0, cx + 89, base, (x, y) => { const d = y - gab(x); return d > -6 && d < 5 && Math.abs(x - cx) < 88 ? [M.STONE, d < -2 ? 6 - (x > cx ? 1.8 : 0) : 1.6, 0, .6] : null; });
  for (let k = 1; k < 8; k++) for (const s of [-1, 1]) { const x = cx + s * k * 11, y = gab(x) - 7; sp.ell(x, y - 1, 3.2, 4.6, M.STONE, 4); } // crestería
  // contrafuertes
  for (const [x, h] of [[-159, 236], [-82, 270], [82, 206], [159, 152]]) {
    sp.area(cx + x - 10, base - h, cx + x + 10, base, (X, Y) => { const j = base - Y, w = j > h * .66 ? 5.6 : j > h * .33 ? 7.4 : 9.6, u = (X - cx - x) / w; if (Math.abs(u) > 1) return null;
      const cap = [h, h * .66, h * .33].some(q => j <= q && j > q - 6); const b = brick(X, Y, 12, 8, 11); return [M.STONE, (cap ? 5.6 : 4) + b[0] * .6 - u * 1.8, u * .7, .7]; });
    sp.area(cx + x - 7, base - h - 24, cx + x + 7, base - h, (X, Y) => { const t = (base - h - Y) / 24, u = (X - cx - x) / (6.6 * (1 - t) + .4); return Math.abs(u) <= 1 ? [M.STONE, 4.4 - u * 2, u * .6, .6] : null; });
  }
  // cornisas
  for (const [a, b, h] of [[-160, -80, 298], [-160, -80, 206], [-85, 85, 150], [80, 160, 190]]) sp.area(cx + a - 2, base - h - 5, cx + b + 2, base - h + 3, (x, y) => [M.STONE, y < base - h ? 5.6 - (x - cx) * .008 : 1.2, 0, .5]);
  // ventanas ojivales
  const lancet = (x, y, w, h, m) => sp.area(x - w - 4, y - h - 4, x + w + 4, y + 4, (X, Y) => {
    const j = y - Y, u = (X - x) / w, k = h * .62, lim = j < k ? 1 : Math.sqrt(Math.max(0, 1 - (j - k) / (h - k))); const a = Math.abs(u);
    if (j >= 0 && a <= lim) return Math.abs(X - x) % 5 < .6 || j % 9 === 0 ? [M.IRON, 1] : [m[(Math.floor(j / 9) + Math.floor((X - x + 50) / 5)) % m.length], 5.5 - a * 2 - j / h * 1.8 + (hash(X, Y, 2) - .5), 0, 1, .6];
    return a <= lim + 3.6 / w && j > -5 && j < h + 3 ? [M.STONE, j < 0 ? 5.8 : 5 - u, 0, .8] : null; });
  const G = [M.GLASS1, M.GLASS2, M.GLASS3];
  lancet(cx - 120, base - 68, 12, 98, G); lancet(cx - 120, base - 222, 13, 58, [M.WINDOW]); lancet(cx + 120, base - 64, 12, 92, [M.GLASS3, M.GLASS1, M.GLASS2]);
  // rosetón
  const ry = base - 206, R = 25, Q = 1.68;
  sp.area(cx - 52, ry - 52, cx + 52, ry + 52, (x, y) => {
    const dx = (x - cx) / Q, dy = (y - ry) / Q, r = Math.hypot(dx, dy), q = Math.atan2(dy, dx); if (r > R + 4) return null;
    if (r > R) return [M.STONE, 5.2 - (dx + dy) * .06 + (r > R + 3 ? -2.2 : 0), dx / R * .6, .75];
    if (r < 4) return [M.TAR, .5, 0, 1, 0]; if (r < 6) return [M.GLASS1, 7, 0, 1, 1];
    const seg = 12, qq = ((q / Math.PI / 2 + 1) * seg) % 1, arc = Math.abs(qq - .5) * 2, petal = r > 17 ? Math.hypot((arc) * r * .26, r - 18.5) : 0;
    if ((r < 17 && arc > 1 - 2.3 / r) || Math.abs(r - 16) < .9 || (r > 17 && petal > 5)) return [M.IRON, 1.2, 0, 1];
    const i = Math.floor((q / Math.PI / 2 + 1) * seg); return [G[r > 17 ? i % 3 : (i + 1) % 3], 6.4 - r * .09 + (hash(x >> 1, y >> 1, 4) - .5) * 1.4, 0, 1, .95 - r * .012];
  });
  // portada: arquivoltas
  sp.area(cx - 46, base - 136, cx + 46, base, (x, y) => {
    const j = base - y; for (let k = 0; k < 4; k++) { const w = 44 - k * 6, h = 132 - k * 9, kk = h * .5, u = (x - cx) / w, lim = j < kk ? 1 : 1 - ((j - kk) / (h - kk)) ** 1.8; if (Math.abs(u) > lim) return null;
      const w2 = w - 6, h2 = h - 9, u2 = (x - cx) / w2, l2 = j < h2 * .5 ? 1 : j > h2 ? -1 : 1 - ((j - h2 * .5) / (h2 * .5)) ** 1.8;
      if (Math.abs(u2) > l2) return k === 3 ? [M.TAR, 1.5] : [M.STONE, 5.2 - k * 1.1 - u * 1.3 + ((j % 6) < 1 ? -1.2 : 0), -u * .5, .8];
      if (k === 3) { const i = x - cx; if (Math.abs(i) < 1.2) return [M.MARK, 7, 0, 1, 1]; if (Math.abs(i) < 3) return [M.MARK, 5, 0, 1, .6]; // algo arde detrás de la puerta
        return [j % 24 < 3 ? M.IRON : M.WOOD, (j % 24 < 3 ? 4 : (Math.abs(i) % 5 < 1 ? 1 : 3)) - Math.abs(i) * .08]; } }
    return null; });
  // santos decapitados en las jambas
  for (const s of [-1, 1]) { const x = cx + s * 62; sp.area(x - 10, base - 90, x + 10, base - 24, (X, Y) => Math.hypot((X - x) / 10, Math.max(0, base - 78 - Y) / 12) <= 1 ? [M.TAR, 2.2] : null);
    sp.limb(x, base - 28, x, base - 62, 6.6, 5, M.STONE, 4.2); for (const f of [-3, 0, 3]) sp.line(x + f, base - 50, x + f * 1.3, base - 27, M.STONE, 2.2); sp.limb(x - 4, base - 62, x + 4, base - 62, 3.6, 3.6, M.STONE, 4.4); sp.limb(x - 5, base - 59, x, base - 50, 2, 1.8, M.STONE, 5); sp.limb(x + 5, base - 59, x, base - 50, 2, 1.8, M.STONE, 4); sp.ell(x, base - 67, 2, 1.6, M.VEIN, 5, 1, .4); sp.line(x, base - 66, x + s, base - 44, M.VEIN, 3.8, .25); sp.area(x - 11, base - 27, x + 11, base - 20, (X, Y) => [M.STONE, Y < base - 24 ? 5.6 : 2.4]); }
  tendrils(sp, rand, [[cx - 148, base], [cx - 74, base], [cx + 78, base], [cx + 116, base], [cx + 148, base], [cx + 136, base]], 260);
  sp.area(cx - 58, base - 12, cx + 58, base, (x, y) => { const k = Math.floor((base - y) / 4), f = (base - y) % 4; return Math.abs(x - cx) < 58 - k * 5 ? [M.STONE, f >= 2 ? 5.4 : 2.6, 0, f >= 2 ? .3 : .9] : null; });
  return sp.outline();
}

// Ángel que se tapa la cara y llora alquitrán
function weepingAngel() {
  const sp = new Spr(124, 186, 62, 180), cx = 62, G = 180;
  for (const [w, y0, y1, t] of [[30, 0, 9, 4.4], [25, 9, 17, 4.8], [19, 17, 67, 3.8], [23, 67, 73, 5], [20, 73, 78, 4.4]]) sp.area(cx - w, G - y1, cx + w, G - y0, (x, y) => { const j = G - y, b = brick(x, y, 12, 8, 4), u = (x - cx) / w; return [M.STONE, t - u * 1.4 + (j >= y1 - 1 ? 1.4 : 0) + (j === y0 ? -1.6 : 0) + b[0] * .35, u * .5, j >= y1 - 1 ? .3 : .85]; });
  const g = G - 46;
  // alas: tres capas de plumas; la derecha está partida
  for (const s of [-1, 1]) for (const [n, len, rad, tone] of [[13, 47, 3.1, 3], [10, 31, 3, 3.9], [7, 18, 3.2, 4.8]]) for (let i = n - 1; i >= 0; i--) {
    const t = i / (n - 1), cut = s > 0 && len > 20 && t > .3 && t < .85, a = -Math.PI / 2 + s * (.3 + t * 1.75), L = len * (1 - t * t * .45) * (cut ? .42 + hash(i, len) * .25 : 1);
    const sx = cx + s * (7 + Math.sin(t * 2.2) * 7), sy = g - 80 + t * 12, mx = sx + Math.cos(a) * L * .6, my = sy + Math.sin(a) * L * .6, b = a + s * .28;
    const ex = mx + Math.cos(b) * L * .4, ey = my + Math.sin(b) * L * .4 + t * 3;
    sp.limb(sx + 1, sy + 1.6, mx + 1, my + 1.6, rad, rad * 1.1, M.STONE, .9, .8); sp.limb(mx + 1, my + 1.6, ex + 1, ey + 1.6, rad * 1.1, cut ? 2 : .8, M.STONE, .9, .8);
    sp.limb(sx, sy, mx, my, rad, rad * 1.1, M.STONE, tone - (s > 0 ? .6 : 0), 2); sp.limb(mx, my, ex, ey, rad * 1.1, cut ? 2 : .7, M.STONE, tone - (s > 0 ? .6 : 0), 2); sp.line(sx, sy, ex, ey, M.STONE, tone - 1);
  }
  for (const s of [-1, 1]) sp.limb(cx + s * 5, g - 76, cx + s * 17, g - 82, 3.6, 3, M.STONE, 4.4, 2.4);
  // túnica
  for (let y = g - 82; y <= g - 31; y++) { const t = (y - g + 82) / 51, w = 7 + t * 2.5 + t * t * 5, c = cx + Math.sin(t * 3) * 1; for (let x = Math.ceil(c - w); x <= c + w; x++) { const u = (x - c) / w, f = Math.sin(u * 8 + t * 2); sp.set(x, y, M.STONE, 4.1 - u * 1.6 + f * 1.2 * t, clamp(u * .7 + Math.cos(u * 8 + t * 2) * .3, -1, 1), .7); } }
  sp.ell(cx, g - 88, 6, 7, M.STONE, 4, 2.4); sp.ell(cx, g - 92, 6.6, 5, M.STONE, 3.4, 2.6);
  for (const s of [-1, 1]) { sp.limb(cx + s * 8, g - 78, cx + s * 11, g - 70, 3, 2.6, M.STONE, 4, 2.6); sp.limb(cx + s * 11, g - 70, cx + s * 3, g - 85, 2.6, 2, M.STONE, 4.6, 2.6); sp.ell(cx + s * 2.6, g - 87, 2.4, 3.6, M.STONE, 5, 2); sp.line(cx + s * 2, g - 90, cx + s * 2, g - 85, M.STONE, 2.4); }
  // lágrimas
  const r = RNG(5); for (const x0 of [-4, -2, 1, 3, 4]) { let x = cx + x0, L = 22 + r() * 46; for (let i = 0; i < L; i++) { const y = g - 84 + i; if (!sp.at(Math.round(x), y)) continue; sp.set(x, y, M.TAR, i > L - 3 ? 5 : 1.2, -.2, .9); if (r() < .13) x += r() < .5 ? 1 : -1; } }
  // corona de hierro
  for (let i = 0; i < 40; i++) { const q = i / 40 * 6.283; if (Math.sin(q) < -.3) continue; sp.set(cx + Math.cos(q) * 7, g - 94 + Math.sin(q) * 2, M.IRON, 5); if (i % 4 === 0) sp.line(cx + Math.cos(q) * 7, g - 95 + Math.sin(q) * 2, cx + Math.cos(q) * 8, g - 99 + Math.sin(q) * 2, M.IRON, 5.6); }
  return sp.outline();
}

// Aldeanos convertidos en cirios. La llama va aparte.
function waxVillager(type, seed) {
  const sp = new Spr(34, 64, 17, 58), cx = 17, G = 58, g = type ? G - 11 : G, r = RNG(seed); let head;
  sp.area(cx - 12, G - 4, cx + 12, G + 4, (x, y) => { const u = (x - cx) / (10 + hash(x >> 2, seed) * 3), v = (y - G) / 3.4; const d = u * u + v * v; return d < 1 ? [M.WAX, 3.2 - u - v * 1.2, u * .3, .3, 0, 1] : null; }); // charco de cera
  if (type === 0) { // arrodillado rezando
    sp.ell(cx, g - 5, 9, 6, M.WAX, 2.6); sp.ell(cx + 1, g - 13, 7, 9, M.WAX, 3); sp.ell(cx - 1, g - 24, 5, 5.6, M.WAX, 3.4); sp.limb(cx - 6, g - 15, cx - 3, g - 12, 2.2, 2, M.WAX, 3.8); sp.limb(cx + 6, g - 15, cx - 1, g - 12, 2.2, 2, M.WAX, 3); sp.limb(cx - 2, g - 12, cx - 2, g - 17, 1.7, 1, M.WAX, 4.4); head = 30;
  } else if (type === 1) { // brazos al cielo
    sp.limb(cx, G - 2, cx, g - 22, 8, 5.4, M.WAX, 3); sp.ell(cx, g - 28, 4.4, 5.2, M.WAX, 3.4); sp.limb(cx - 5, g - 22, cx - 11, g - 30, 2.2, 1.8, M.WAX, 3.6); sp.limb(cx - 11, g - 30, cx - 9, g - 39, 1.8, 1, M.WAX, 4); sp.limb(cx + 5, g - 22, cx + 10, g - 31, 2.2, 1.8, M.WAX, 2.6); sp.limb(cx + 10, g - 31, cx + 11, g - 38, 1.8, 1, M.WAX, 3); head = 33;
  } else { // madre con su hijo
    sp.limb(cx - 1, G - 2, cx - 1, g - 22, 8.6, 5.4, M.WAX, 3); sp.ell(cx - 1, g - 28, 4.6, 5.2, M.WAX, 3.4); sp.ell(cx + 4, g - 17, 4.6, 4, M.WAX, 3.6); sp.ell(cx + 7, g - 21, 2.8, 2.8, M.WAX, 4.4); sp.limb(cx - 6, g - 21, cx + 2, g - 14, 2.2, 2, M.WAX, 3.8); head = 33;
  }
  // cara hundida
  const hy = g - head + 6; for (const s of [-2, 1]) { sp.set(cx + s - (type ? 0 : 1), hy, M.TAR, .5); sp.set(cx + s - (type ? 0 : 1), hy + 1, M.TAR, .5); } sp.set(cx - (type ? 0 : 1), hy + 3, M.TAR, .5); sp.set(cx - (type ? 0 : 1), hy + 4, M.TAR, .5);
  // chorreones
  for (let i = 0; i < 15; i++) { let x = cx + Math.round((r() - .5) * 15), y = g - Math.round(8 + r() * 22), L = 3 + r() * 10; for (let j = 0; j < L; j++) if (sp.at(x, y + j)) { sp.add(x, y + j, 1.2); sp.add(x + 1, y + j, -1); } }
  sp.line(cx - (type ? 0 : 1), g - head - 1, cx - (type ? 0 : 1), g - head, M.TAR, 1); sp.head = head + 1 + G - g; sp.hx = type ? 0 : -1;
  return sp.outline(1.6);
}
// Los mismos aldeanos cuando eran personas
function villager(type, b) {
  const sp = new Spr(40, 74, 20, 68), cx = 20, G = 68, g = 57, cloth = (b ? [M.PURP, M.BLUE, M.OLIVE] : [M.BLUE, M.OLIVE, M.CRIM])[type], S = M.SKIN;
  const FACE = ['...hhhhhhh...', '..hHHHhhhhh..', '.hHHhhhhhhhh.', '.hhhhhhhhhhh.', '.hSSSSSSSSSh.', '.hSbbSSSbbSh.', 'sSSwkSSSkwSst', 'sSSwkSSSkwSst', '.SSSSSrSSSSt.', '.ScSSSrrSScs.', '.sSSmnnnmSst.', '..sSSmmmSst..', '...sssssst...'];
  const hair = (b ? [M.BROWN, M.HAIR, M.BROWN] : [M.GOLD, M.BROWN, M.HAIR])[type], I = { S: [S, 5], s: [S, 4], t: [S, 2], r: [S, 3], c: [S, 3], m: [S, 1], n: [M.BONE, 7], w: [M.BONE, 7], k: [M.TAR, 1], b: [hair, .8], h: [hair, 2.6], H: [hair, 4.6] };
  for (const s of [-1, 1]) sp.ell(cx + s * 3.5, G - 2, 3, 2.2, M.WOOD, 1.6);
  const skirt = type !== 1; for (let y = -30; y <= 7; y++) { const t = (y + 30) / 37, w = 5 + smooth(0, .2, t) * 2 + t * t * (skirt ? 5 : 1); for (let x = Math.ceil(-w); x <= w; x++) { const u = x / w; sp.set(cx + x, g + y, !skirt && y > -10 ? M.WOOD : cloth, 4 - u * 1.5 + Math.sin(u * 7 + 1) * t, u * .8, .6); } }
  if (skirt) for (let y = -19; y < 3; y++) for (let x = -3; x <= 3; x++) sp.set(cx + x, g + y, M.BONE, 5.4 - x * .25 - (y === -19 ? 1.6 : 0)); // delantal
  for (let x = -7; x <= 7; x++) if (sp.at(cx + x, g - 20)) { sp.set(cx + x, g - 20, M.WOOD, 4); sp.set(cx + x, g - 19, M.WOOD, 2.4); }
  const arm = (a, b, c, d, e, f) => { sp.limb(cx + a, g + b, cx + c, g + d, 2.6, 2.5, cloth, 3.6); sp.limb(cx + c, g + d, cx + e, g + f, 2.2, 1.9, S, 4.2); };
  if (type === 0) { arm(-6, -27, -10, -21, -5, -17); arm(6, -27, 11, -31, 12, -39); } // saluda
  else if (type === 1) { arm(-6, -27, -12, -32, -13, -41); arm(6, -27, 12, -32, 13, -41); } // celebra
  else { arm(-6, -27, -9, -20, 1, -17); sp.ell(cx + 4, g - 19, 5.4, 4.4, M.BONE, 4.4); sp.ell(cx + 7, g - 24, 3.6, 3.4, S, 4.4); sp.set(cx + 6, g - 24, M.TAR, 1); sp.set(cx + 8, g - 24, M.TAR, 1); sp.line(cx + 5, g - 27, cx + 9, g - 27, M.BROWN, 3); arm(6, -27, 10, -21, 5, -15); }
  FACE.forEach((row, j) => [...row].forEach((ch, i) => { const q = I[ch]; if (q) sp.set(cx - 6 + i, g - 43 + j, q[0], q[1], (i - 6) / 8, .7); }));
  if (type === 0) for (const s of [-1, 1]) for (let j = 0; j < 9; j++) sp.ell(cx + s * 7, g - 36 + j, 1.3, 1, hair, 3 + (j & 1)); // trenzas
  if (type === 2) sp.ell(cx, g - 44, 3.6, 3, hair, 3.4); // moño
  if (type === 1) { sp.area(cx - 9, g - 46, cx + 9, g - 40, (x, y) => y > g - 42 || Math.abs(x - cx) < 6 ? [M.WHEAT, 4 - (x - cx) * .12] : null); } // sombrero de paja
  return sp.outline(1.4);
}
function flame(f, big = 1) {
  const sp = new Spr(11, 16, 5, 14), a = f / 6 * 6.283;
  for (let j = 0; j < 12 * big; j++) { const t = j / (12 * big), w = 2.9 * Math.sin(Math.min(1, t * 1.7 + .22) * Math.PI) ** .8 * (1 - t * .5) * big, c = 5 + Math.sin(a + t * 4) * t * 1.8;
    for (let x = Math.ceil(c - w); x <= c + w; x++) { const u = Math.abs(x - c) / (w || 1); sp.set(x, 14 - j, M.FIRE, 7.2 - u * 2.6 - t * 3.4, 0, 1, 1); } }
  return sp;
}

function tree(seed, h, spread, opts = {}) {
  const W = Math.round(h * spread * 2 + 30), H = Math.round(h * 1.35 + 16), sp = new Spr(W, H, W >> 1, H - 8), r = RNG(seed), g = H - 8, tips = [], anchors = [];
  for (let i = 0; i < 7; i++) { const a = -.15 + i / 6 * 3.4, L = opts.thick * (1.6 + r()); sp.limb(W / 2, g - 4, W / 2 + Math.cos(a) * L, g - 1 + Math.sin(a) * L * .25, opts.thick * .6, .8, M.BARK, 2.8); }
  const grow = (x, y, a, L, w, d) => {
    const n = Math.max(2, Math.round(L / 7)); let px = x, py = y;
    for (let i = 0; i < n; i++) { a += (r() - .5) * .55; const nx = px + Math.cos(a) * L / n, ny = py + Math.sin(a) * L / n, t = i / n; sp.limb(px, py, nx, ny, w * (1 - t * .35), w * (1 - (t + 1 / n) * .35), M.BARK, 2.9 - d * .1, 3); px = nx; py = ny; }
    if (d === 2 || d === 1) anchors.push([px, py]);
    if (w < 1 || d > 5) { tips.push([px, py]); return; }
    const k = d === 0 ? 3 : 2; for (let i = 0; i < k; i++) grow(px, py, a + ((i - (k - 1) / 2) * 1.15 + (r() - .5) * .5) * (d ? .9 : 1), L * (.62 + r() * .2), w * .64, d + 1);
  };
  grow(W / 2, g - 2, -Math.PI / 2 + (r() - .5) * .3, h * .42, opts.thick, 0);
  for (let i = 0; i < sp.m.length; i++) if (sp.m[i]) { const x = i % W, y = i / W | 0; if (vnoise(x / 1.6, y / 8, seed) > .62) sp.s[i] -= 1.3; }
  if (opts.face) { // algo gritó aquí dentro
    const fx = W >> 1, fy = g - Math.round(h * .24); for (const [dx, dy, rx, ry] of [[-7, -12, 4, 5], [7, -13, 4.3, 4], [0, 7, 5.6, 12]]) { sp.ell(fx + dx, fy + dy, rx + 1.3, ry + 1.3, M.BARK, 4, 2); sp.ell(fx + dx, fy + dy, rx, ry, M.TAR, .4, .5); sp.ell(fx + dx, fy + dy + ry * .35, rx * .5, ry * .4, M.VEIN, 4, 1, .8); }
    tendrils(sp, r, [[fx - 11, g - 2], [fx + 10, g - 2]], 150);
  }
  sp.outline(1.4);
  for (const [x, y] of tips) { const n = 4 + r() * 9; for (let i = 0; i < n; i++) { const q = r() * 6.28, d = r() * 8, m = r() < (opts.bloom || .2) ? M.FLOWER2 : M.LEAF; const X = x + Math.cos(q) * d, Y = y + Math.sin(q) * d * .8; if (sp.at(Math.round(X), Math.round(Y))) continue; sp.set(X, Y, m, 3 + r() * 3 - Math.sin(q) * 1.5); sp.set(X + 1, Y, m, 2 + r() * 2); if (r() < .6) sp.set(X, Y + 1, m, 2 + r() * 2); } }
  sp.anchors = anchors; return sp;
}
function pine(seed, h) {
  const W = Math.round(h * .62), sp = new Spr(W, h + 6, W >> 1, h + 2), r = RNG(seed), cx = W >> 1, g = h + 2;
  sp.limb(cx, g, cx, g - h * .9, 3.2, 1, M.BARK, 2.4);
  const L = 7; for (let l = 0; l < L; l++) { const t = l / (L - 1), y0 = g - h * .14 - t * h * .72, w = (1 - t) * W * .44 + 4, hh = h * .22;
    for (let x = -w; x <= w; x++) { const u = x / w, drop = Math.abs(u) ** 1.4 * hh * .62 + hash(Math.round(x), l, seed) * 5; const top = y0 - hh * (1 - Math.abs(u)); if (r() < .05) continue;
      for (let y = top; y < y0 - hh * .35 + drop; y++) sp.set(cx + x, y, M.PINE, 2.9 - u * 1.5 + (y < top + 2 ? 1.6 : 0) - (y - top) / hh * 1.6 + (hash(Math.round(x), y >> 1, seed) - .5) * 1.3, u * .7, .6); } }
  return sp.outline(1.2);
}
function grave(type, seed) {
  const sp = new Spr(26, 36, 13, 31), cx = 13, g = 31;
  sp.ell(cx, g, 11, 3.6, M.DIRT, 2.6, 2);
  if (type === 0) sp.area(cx - 7, g - 21, cx + 7, g, (x, y) => { const u = (x - cx) / 7, j = g - y; if (j > 14 && Math.hypot(u, (j - 14) / 7) > 1) return null; const e = j > 14 ? Math.hypot(u, (j - 14) / 7) : Math.abs(u); return [M.STONE, (e > .8 ? 5 : 3.6) - u * 1.3 + (hash(x >> 1, y >> 1, seed) - .5) - (j < 5 ? 1 : 0), u * .4, .9]; });
  else if (type === 1) { sp.area(cx - 2, g - 25, cx + 2, g, (x, y) => [M.STONE, 4.4 - (x - cx) * .7, (x - cx) * .25, .9]); sp.area(cx - 8, g - 19, cx + 8, g - 15, (x, y) => [M.STONE, 5 - (y - g + 19) * .8, 0, .9]); }
  else { sp.limb(cx - 1, g, cx + 1, g - 22, 1.5, 1.2, M.WOOD, 3.6); sp.limb(cx - 7, g - 13, cx + 7, g - 16, 1.4, 1.2, M.WOOD, 4); }
  if (type === 0) for (let i = 0; i < 3; i++) sp.line(cx - 3, g - 15 + i * 3, cx + 2 - i, g - 15 + i * 3, M.STONE, 1.4);
  const r = RNG(seed); for (let i = 0; i < 8; i++) sp.set(cx - 9 + r() * 18, g - 1 + r() * 3, i % 2 ? M.FLOWER1 : M.FLOWER3, 4 + r() * 2);
  const l = (r() - .5) * 5; sp.warp(y => (g - y) / 25 * l); return sp.outline(1.6);
}
function lampPost() {
  const sp = new Spr(30, 102, 8, 97), B = 97, g = B - 38;
  sp.limb(8, B, 8, g - 50, 2.2, 1.4, M.IRON, 3); sp.ell(8, B - 2, 6, 4, M.STONE, 3.4); for (const k of [20, 48]) sp.ell(8, B - k, 2.8, 1.8, M.IRON, 4); sp.line(8, g - 50, 17, g - 51, M.IRON, 4); sp.line(8, g - 43, 13, g - 50, M.IRON, 2.4); sp.line(5, g - 47, 11, g - 47, M.IRON, 3); sp.set(8, g - 53, M.IRON, 5); sp.set(8, g - 52, M.IRON, 5);
  sp.line(17, g - 50, 17, g - 47, M.IRON, 2); sp.area(13, g - 47, 21, g - 34, (x, y) => { const i = x - 17, j = y - g + 47; if (j < 3) return Math.abs(i) <= j + 1 ? [M.IRON, 4 - i * .4] : null; if (Math.abs(i) > 3) return null; if (Math.abs(i) === 3 || j > 11) return [M.IRON, 2.6]; return [M.FIRE, 6.6 - Math.hypot(i, (j - 7) * .6) * 1.2, 0, 1, .95]; });
  return sp.outline(1);
}
function bell() { const sp = new Spr(17, 46, 8, 40), r = 4; sp.line(8, 0, 8, 24, M.WOOD, 2.4); for (let y = 0; y < 13; y++) { const t = y / 12, w = 2 + t * 2.4 + (t > .8 ? (t - .8) * 9 : 0); for (let x = Math.ceil(-w); x <= w; x++) { const u = x / w; sp.set(8 + x, 24 + y, M.ROOF, 3.6 - u * 1.8 + (y === 10 ? -1.2 : 0) + (u > -.6 && u < -.2 ? 1.3 : 0), u * .8, .55); } } sp.ell(8, 38, 1.5, 1.8, M.IRON, 3); return sp.outline(.8); }
function well() {
  const sp = new Spr(52, 66, 26, 58), cx = 26, g = 58;
  sp.area(0, g - 24, 52, g + 4, (x, y) => { const u = (x - cx) / 18, top = g - 17 - 6 * Math.sqrt(Math.max(0, 1 - u * u)), bot = g - 4 + 6 * Math.sqrt(Math.max(0, 1 - u * u)); if (Math.abs(u) > 1 || y < top || y > bot) return null;
    const v = (y - g + 17) / 6, d = u * u + v * v; if (d < .55) return [M.GLASS1, 2 + (1 - d) * 4 * (v > 0 ? .4 : 1), 0, .3, .5]; if (d <= 1) return [M.STONE, 5.4 - u + ((Math.atan2(v, u) * 4 | 0) & 1) * .6, 0, .2]; const b = brick(x, y, 8, 5, 3); return [M.STONE, 3.4 + b[0] - u * 1.7, u * .8, .6]; });
  for (const s of [-1, 1]) sp.limb(cx + s * 17, g - 14, cx + s * 16, g - 42, 1.7, 1.5, M.WOOD, 3.6);
  sp.limb(cx - 15, g - 33, cx + 15, g - 33, 1.6, 1.6, M.WOOD, 3); sp.line(cx, g - 33, cx, g - 18, M.BONE, 2.6);
  sp.area(0, g - 58, 52, g - 38, (x, y) => { const j = y - g + 57, w = 15 + j * .5, u = (x - cx) / w; if (Math.abs(u) > 1 || j < 0 || j > 17) return null; const r = Math.floor(j / 4); return [M.ROOF, 4 - u * 1.2 + (j % 4 === 3 ? -1.8 : 0) + (hash(Math.floor((x + r * 3) / 6), r, 3) - .5) * 1.6, u * .2, .5]; });
  tendrils(sp, RNG(9), [[cx - 12, g], [cx + 10, g], [cx + 2, g]], 40); return sp.outline(1.8);
}
function cart(alive) {
  const sp = new Spr(66, 46, 33, 40), cx = 33, g = 40;
  sp.limb(50, g - 10, 64, g - 1, 1.3, 1, M.WOOD, 3.4); sp.area(12, g - 24, 52, g - 9, (x, y) => [M.WOOD, 3.6 + ((g - y) % 5 === 0 ? -2 : 0) + (hash(x >> 3, y / 5 | 0, 2) - .5) * 1.6 - (x - cx) * .02]); sp.line(11, g - 25, 53, g - 25, M.WOOD, 5.6);
  if (alive) for (let i = 0; i < 16; i++) sp.ell(15 + (i % 8) * 5 + (i > 7 ? 2 : 0), g - 27 - (i > 7 ? 4 : 0), 3, 2.8, [M.CRIM, M.FLOWER3, M.OLIVE][i * 5 % 3], 4.2); // antes: fruta
  else {
  for (let i = 0; i < 7; i++) sp.ell(17 + i * 5, g - 27 - (i % 3) * 2, 4, 3.4, i % 2 ? M.WAX : M.TAR, 3); // manos de cera asomando
  for (const x of [22, 36, 44]) { sp.limb(x, g - 28, x + 2, g - 37, 1.3, 1.1, M.WAX, 4); for (const d of [-1, 1, 3]) sp.line(x + 2, g - 37, x + 1 + d, g - 41, M.WAX, 4.4); }
  }
  for (const x of [20, 44]) for (let i = 0; i < 80; i++) { const q = i / 80 * 6.283; for (const r of [8, 7]) sp.set(x + Math.cos(q) * r, g - 7 + Math.sin(q) * r, M.WOOD, r === 8 ? 4.4 - Math.sin(q) : 2); if (i % 10 === 0) sp.line(x, g - 7, x + Math.cos(q) * 7, g - 7 + Math.sin(q) * 7, M.WOOD, 3); }
  return sp.outline(1.6);
}
function fence(seed) { const sp = new Spr(34, 52, 17, 49), g = 49; for (let i = 0; i < 5; i++) { const x = 2 + i * 7, h = 38 + hash(i, seed) * 6; if (hash(i, seed, 4) > .88) continue; sp.area(x, g - h, x + 1, g, (X) => [M.IRON, X === x ? 4 : 1.8]); sp.line(x, g - h - 4, x, g - h, M.IRON, 5.5); sp.line(x - 1, g - h - 1, x + 2, g - h - 1, M.IRON, 4.6); } for (const y of [9, 31]) { sp.line(0, g - y, 33, g - y, M.IRON, 4.4); sp.line(0, g - y + 1, 33, g - y + 1, M.IRON, 1.6); } return sp; }
function scarecrow() {
  const sp = new Spr(50, 104, 25, 98), cx = 25, g = 64;
  sp.limb(cx, 98, cx, g - 46, 1.6, 1.4, M.WOOD, 3); sp.limb(cx - 20, g - 40, cx + 20, g - 43, 1.5, 1.3, M.WOOD, 3.6);
  for (let y = g - 44; y < g - 16; y++) { const t = (y - g + 44) / 28, w = 7 + t * 4; for (let x = Math.ceil(-w); x <= w; x++) if (y < g - 17 - hash(x, 2) * 8) sp.set(cx + x, y, M.CRIM, 2.4 - x / w * 1.2 + Math.sin(x * .9) * .8 - t * .6, x / w * .6, .8); }
  for (const s of [-1, 1]) for (let x = 6; x < 18; x++) for (let y = 0; y < 5 + hash(x, s) * 7; y++) sp.set(cx + s * x, g - 43 + y, M.CRIM, 2.6 - y * .2);
  sp.ell(cx, g - 51, 6, 6.6, M.BONE, 3); for (const s of [-2, 2]) { sp.set(cx + s, g - 52, M.VEIN, 7, 0, 1, 1); sp.set(cx + s, g - 51, M.VEIN, 5, 0, 1, .7); } for (let x = -3; x <= 3; x++) sp.set(cx + x, g - 48 + (x & 1), M.TAR, .5);
  for (const s of [-1, 1]) { sp.limb(cx + s * 4, g - 56, cx + s * 11, g - 62, 1.8, 1, M.BONE, 3.4); sp.limb(cx + s * 11, g - 62, cx + s * 9, g - 69, 1, .6, M.BONE, 4.2); } // cuernos
  return sp.outline(1.6);
}
function gate() {
  const sp = new Spr(250, 210, 125, 204), cx = 125, g = 204, O = 88, T = 130;
  for (const s of [-1, 1]) { const X = cx + s * O;
    sp.area(X - 22, g - T - 8, X + 22, g, (x, y) => { const j = g - y, w = j > T ? 21 : j > T - 5 ? 19 : j < 14 ? 20 : 16, u = (x - X) / w; if (Math.abs(u) > 1) return null; const b = brick(x, y, 14, 8, 5); return [M.STONE, 3.8 + b[0] * (j > T - 5 ? .3 : 1) - u * 1.5 + (j > T || j === 13 ? 1.4 : 0), u * .5, .85]; });
    sp.ell(X, g - T - 24, 13, 14, M.BONE, 3.6); sp.ell(X, g - T - 13, 8, 6, M.BONE, 3.2); for (const d of [-5, 5]) { sp.ell(X + d, g - T - 23, 3.8, 4.4, M.TAR, .5, .4); sp.ell(X + d, g - T - 22, 1.2, 1.4, M.VEIN, 5, 1, .8); } sp.limb(X, g - T - 18, X, g - T - 15, .6, 1.6, M.TAR, .5, .2); for (let i = -6; i <= 6; i += 3) sp.line(X + i, g - T - 12, X + i, g - T - 8, M.TAR, 1);
    for (const d of [-1, 1]) { sp.limb(X + d * 10, g - T - 32, X + d * 20, g - T - 40, 3, 2, M.BONE, 3.4); sp.limb(X + d * 20, g - T - 40, X + d * 17, g - T - 54, 2, .7, M.BONE, 4.2); } }
  for (let i = 0; i <= 300; i++) { const q = Math.PI * (1 + i / 300), x = cx + Math.cos(q) * 73, y = g - 122 + Math.sin(q) * 52; sp.set(x, y, M.IRON, 4.8); sp.set(x, y + 1, M.IRON, 3); sp.set(x, y + 2, M.IRON, 1.6); sp.set(x, y + 12, M.IRON, 3.6); sp.set(x, y + 13, M.IRON, 1.8); if (i % 15 === 7) { sp.line(x, y, x, y + 12, M.IRON, 3); sp.limb(x, y, x + Math.cos(q) * 8, y + Math.sin(q) * 11, 1, .5, M.IRON, 4.6); } }
  tendrils(sp, RNG(4), [[cx - 94, g], [cx - 84, g], [cx + 92, g], [cx + 82, g]], 150); return sp.outline(1.6);
}
function tuft(seed) { // hierba; la flor solo brota con vida
  const r = RNG(seed), sp = new Spr(17, 16, 8, 14); const n = 4 + r() * 4;
  for (let i = 0; i < n; i++) { const x = 4 + r() * 8, h = 4 + r() * 6, l = (r() - .5) * 4; for (let j = 0; j < h; j++) sp.set(x + l * (j / h) ** 2, 14 - j, M.GRASS, 2 + j / h * 3.2, 0, .5); }
  const k = r() * 3 | 0; if (k) for (let i = 0; i < k; i++) { const x = Math.round(4 + r() * 8), y = Math.round(4 + r() * 5), m = [M.FLOWER1, M.FLOWER2, M.FLOWER3][r() * 3 | 0]; for (let j = y; j < 14; j++) if (!sp.at(x, j)) sp.set(x, j, M.LEAF, 3); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) sp.set(x + a, y + b, m, 5 - b, 0, .5); sp.set(x, y, M.FLOWER3, 6); }
  return sp;
}
function wheat(seed) { const r = RNG(seed), sp = new Spr(19, 46, 9, 44); for (let i = 0; i < 9; i++) { const x = 3 + r() * 13, h = 25 + r() * 15, l = (r() - .5) * 6; for (let j = 0; j < h; j++) { const X = x + l * (j / h) ** 2; sp.set(X, 44 - j, M.WHEAT, 1.2 + j / h * 3, 0, .7); if (j > h - 7) sp.set(X + (j & 1 ? 1 : -1), 44 - j, M.WHEAT, 3.6 + (j & 1 ? 0 : 1)); } } return sp; }
function crow(f) { const sp = new Spr(21, 16, 10, 14); if (f === 0) { sp.ell(10, 9, 4.6, 3, M.TAR, 3.4); sp.ell(13.5, 6, 2.4, 2.4, M.TAR, 3.6); sp.limb(7, 10, 3, 12, 1.5, .8, M.TAR, 3); sp.set(16, 6, M.IRON, 5); sp.set(17, 7, M.IRON, 4); sp.set(14, 5, M.VEIN, 7, 0, 1, 1); sp.line(10, 12, 10, 14, M.IRON, 3); }
  else { const u = f === 1 ? -6 : 4; sp.ell(10, 8, 4, 2.2, M.TAR, 3.4); sp.ell(14, 7, 2, 1.8, M.TAR, 3.6); sp.set(16, 7, M.IRON, 5); sp.set(14, 6, M.VEIN, 7, 0, 1, 1); sp.limb(9, 7, 4, 7 + u, 1.8, .8, M.TAR, 4); sp.limb(11, 7, 14, 7 + u * .9, 1.8, .8, M.TAR, 3); } return sp; }
function eyes(f) { const sp = new Spr(13, 7, 6, 5); for (const x of [2, 9]) { sp.line(x - 1, 3, x + 1, 3, M.VEIN, f ? 4 : 6, 1); if (!f) { sp.set(x, 2, M.VEIN, 7, 0, 1, 1); sp.set(x, 3, M.TAR, 0, 0, 1, 0); } } return sp; }
function rock(seed) { const sp = new Spr(24, 18, 12, 14), r = RNG(seed); sp.ell(11, 10, 6 + r() * 3, 4 + r() * 3, M.STONE, 3.2, 3); sp.ell(16, 12, 4, 3, M.STONE, 3, 3); return sp.outline(1.6); }

// Penitente de cera clavado a un poste: recibe los golpes. st 0 entero, 1 agrietado, 2 roto, 3 deshecho.
function waxDummy(st) {
  const sp = new Spr(50, 84, 25, 78), cx = 25, g = 78, r = RNG(40 + st);
  for (let i = -16; i <= 16; i++) for (let j = -3; j <= 3; j++) { const w = (st === 3 ? 16 : 10) - hash(j, 5) * 4; if (Math.abs(i) < w * Math.sqrt(1 - (j / 4) ** 2)) sp.set(cx + i, g - 1 + j, M.BONE, 3.4 - j * .4 + (hash(i >> 1, j) > .7 ? 1 : 0), 0, 1, 0, Math.max(0, 2 - j)); }
  sp.limb(cx, g - 1, cx, st === 3 ? g - 24 : g - 56, 2.8, 2.6, M.WOOD, 3); if (st === 3) { sp.limb(cx - 2, g - 23, cx - 3, g - 29, 1.4, .8, M.WOOD, 4); sp.limb(cx, g - 2, cx, g - 10, 8, 4, M.BONE, 3.2); sp.ell(cx + 1, g - 14, 2.6, 2.6, M.CRIM, 4, 2, .5); return sp.outline(); }
  sp.limb(cx - 20, g - 46, cx + 20, g - 44, 2, 2, M.WOOD, 3.4);
  sp.limb(cx, g - 6, cx, g - 44, 9, 6.6, M.BONE, 3.2);
  for (const k of st > 0 ? [1] : [-1, 1]) { sp.limb(cx + k * 4, g - 45, cx + k * 17, g - 45, 3.6, 2.6, M.BONE, 3.4); for (let i = 0; i < 4; i++) { const l = 4 + hash(i, k + 3) * 9, x = cx + k * (8 + i * 3); for (let j = 0; j < l; j++) sp.set(x, g - 43 + j, M.BONE, 4.4 - j * .2); } }
  const top = st === 2 ? 60 : 78; // capirote derretido
  for (let y = 48; y <= top; y++) { const w = 7 * (1 - Math.max(0, y - 54) / 26), k = Math.round(Math.max(0, y - 62) * .22); for (let x = -8; x <= 8; x++) if (Math.abs(x) <= w && !(st === 2 && y > 56 && hash(x, 1) < .45)) { const u = x / (w + .5); sp.set(cx + x + k, g - y, M.BONE, 3.6 + lit(u, Math.sqrt(1 - u * u), 0) * 2.2, u, .8); } }
  for (const k of [-1, 1]) { sp.set(cx + k * 3, g - 56, M.TAR, 0); sp.set(cx + k * 3, g - 55, M.TAR, 0); sp.set(cx + k * 3 + 1, g - 55, M.TAR, 0); for (let j = 0; j < 5; j++) sp.set(cx + k * 3, g - 54 + j, M.TAR, 1); }
  for (let i = -7; i <= 7; i += 2) { const l = 3 + r() * 9; for (let j = 0; j < l; j++) sp.set(cx + i, g - 30 + j - Math.abs(i), M.BONE, 5 - j * .25); }
  sp.ell(cx, g - 36, 3.4, 3.8, M.NEGRO, 0, 0); sp.ell(cx, g - 36, 2.5, 2.9, M.CRIM, 4.6, 2, .8);
  if (st > 0) for (let n = 0; n < 3 + st * 3; n++) { let x = cx - 6 + r() * 12, y = g - 46 + r() * 30; for (let i = 0; i < 7; i++) { if (sp.at(Math.round(x), Math.round(y)) === M.BONE) sp.set(x, y, M.TAR, 1); x += (r() - .5) * 2.4; y += 1; } }
  return sp.outline(1.6);
}
