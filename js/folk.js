'use strict';
// ---------- Los feligreses y lo que el conjuro hace con ellos. Perfil mirando a la derecha ----------
// an: q sentado (0-1 reza, 2 levanta la vista), p reza de pie, s se asusta, t se retuerce, w anda, a ataca (0-1 se arma, 2 zarpazo, 3 se recoge), h recibe un golpe
const FOLK = { q: 3, p: 2, s: 2, t: 4, w: 6, a: 4, h: 1 };
const FOLK_HEAD = {
  H: ['....hhhhh....', '..hhHHhhhh...', '.hhHhhhhhhh..', '.hhhhhhhsSS..', 'hhhhhhhsSSSS.', 'hhhhshsSbbbS.', 'hhhsesSSSwkS.', '.hhseSSSSwkSS', '.hhssSSSSSSSS', '..hsSSSSrSSt.', '...tSSSScmm..', '...ttSSSSSs..', '....tttsss...'],
  D: ['..h.hhhh.h...', 'h.hhHHhhhh...', '.hhHhhhhhhh..', '.hhhhhhhsSS..', 'h.hhhhhsSSSS.', '.hhhshsSbbbbb', 'h.hsesSSvoooo', '.hhseSSvoyyoS', '..hssSSSvooSS', '..htSSvSSvSt.', '...tSSvooooo.', '...tSSooTTTo.', '....tSoooooo.', '....tSorroo..', '.....tSTTTo..', '.....ttSSS...']
};
// Altura de hombros de pie y sentado. El padre mide unos 66: el hombre casi lo iguala, la anciana va encorvada
const FOLK_H = [[48, 42], [51, 44], [45, 39]];
// Aplastado por la lámpara: el cuerpo tumbado, vencido y empapado
function drawDead(kind, b) {
  const a = drawFolk(kind, b, true, 's', 0), sp = new Spr(108, 42, 54, 38);
  for (let y = 0; y < 38; y++) for (let x = 0; x < 108; x++) { const sag = Math.sin(x / 108 * 3.1) * 3, Y = Math.round(97 - x * .98), X = Math.round(41 + (26 + sag - y) / .62); if (X < 0 || Y < 0 || X >= a.w || Y >= a.h) continue; const i = Y * a.w + X; if (!a.m[i]) continue; const n = vnoise(x / 6 + kind * 9, y / 4, 21 + b) + (1 - Math.abs(x - 58) / 60) * .16; if (n > .86 && y > 5) sp.set(x, y, M.SANGRE, 2.6 + (n - .86) * 9 + (y < 20 ? .8 : 0), 0, .6); else sp.set(x, y, a.m[i], a.s[i] * (y > 28 ? .7 : 1), a.nx[i], a.ny[i]); }
  return sp.outline(1.2);
}
// Sangre que avanza: cada píxel guarda cuándo se moja y cada dibujo enseña lo mojado hasta entonces
const BLOOD_N = 12;
function bloodFrames(W, H, ax, ay, z, when) {
  const T = new Float32Array(W * H).fill(9); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) T[y * W + x] = when(x - ax, y);
  return Array.from({ length: BLOOD_N }, (_, k) => { const q = (k + 1) / BLOOD_N, sp = new Spr(W, H, ax, ay), on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && T[y * W + x] <= q;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { const up = !on(x, y - 1) || !on(x - 1, y), dn = !on(x, y + 1) || !on(x + 1, y), n = vnoise(x / 7, y / 2.4, 61); sp.set(x, y, M.SANGRE, up ? 4.4 : dn ? 1.6 : n > .78 ? 6.4 : n > .7 ? 4.6 : 2.7 + n, 0, z ? .5 : 1, .05, z ? -1 : 0); } return sp; });
}
function bloodPool() { // charco en el suelo, con regueros que bajan hacia la alfombra
  const R = [[-44, 34, 5], [-17, 60, 2], [9, 45, 8], [33, 68, 3], [52, 28, 9]];
  return bloodFrames(176, 84, 88, 0, 0, (x, y) => { let t = Math.hypot(x / 76, (y - 11) / 11.5) + (vnoise(x / 9 + 30, y / 4, 71) - .5) * .62; t = t < 1 ? t * .62 : 9;
    for (const [x0, l, s] of R) { const j = y - 13; if (j < 0 || j > l) continue; const cx = x0 - j * .34 + (vnoise(j / 9, s, 73) - .5) * 13, w = 1.5 + vnoise(j / 6, s, 74) * 1.8 + (j > l - 5 ? 1.2 : 0); if (Math.abs(x - cx) < w) t = Math.min(t, .34 + j / l * .6 + Math.abs(x - cx) * .012); } return t; });
}
function bloodWall() { // salpicadura en el muro, que chorrea
  const r = RNG(83), D = []; for (let i = 0; i < 74; i++) { const a = r() * 3.14, d = 12 + r() * 60; D.push([Math.cos(a) * d * 1.05, 72 - Math.sin(a) * d * .95, i < 14 ? 1.8 + r() * 2.2 : .7 + r() * 1.1, i < 18 ? 10 + r() * 36 : 0, a]); }
  return bloodFrames(150, 92, 75, 91, 1, (x, y) => { let t = 9; for (const [X, Y, R, l, a] of D) { const dx = x - X, dy = y - Y, c = Math.cos(a), s = -Math.sin(a), u = dx * c + dy * s, v = dy * c - dx * s, d = Math.hypot(u > 0 ? u / 2.6 : u / 1.3, v) + (vnoise(x / 1.7, y / 1.7, 85) - .5) * 1.8; if (d < R) t = Math.min(t, .02); const j = y - Y; if (l && j > 0 && j < l && Math.abs(x - X) < (j > l - 3 ? 1.3 : .8)) t = Math.min(t, .08 + j / l * .9); } return t; });
}
function drawFolk(kind, b, demon, an, f) {
  const sp = new Spr(86, 100, 41, 94), cx = 41, g = 94, [SH, SIT] = FOLK_H[kind], K = SH / 39, r = RNG(kind * 9 + 3), skin = demon ? M.PALE : M.SKIN, cloth = (b ? [M.PURP, M.BLUE, M.BROWN] : [M.BLUE, M.OLIVE, M.PURP])[kind], hair = [M.BONE, M.BROWN, M.HAIR][kind], skirt = kind !== 1;
  const a = f / FOLK[an] * 6.2832, sn = Math.sin(a), cs = Math.cos(a), ds = demon ? -2 : 0;
  // pose: inclinación, agacharse, manos [cerca, lejos] respecto al hombro, pies, cabeza
  let lean = 0, cr = 0, h1 = [9, 8], h2 = [10, 7], f1 = [3, 0], f2 = [-3, 0], hx = 0, hy = 0;
  if (an === 'q') { cr = SH - SIT; lean = f === 2 ? -1 : 3; h1 = f === 2 ? [10, 9] : [9, 3 + f]; h2 = f === 2 ? [11, 8] : [10, 2 + f]; hy = f === 2 ? -1 : 1 + f; f1 = [11, 0]; f2 = [9, 0]; }
  if (an === 'p') { lean = 2; h1 = [9, 2 + f]; h2 = [10, 1 + f]; hy = 1 + f; }
  if (an === 's') { lean = -6; cr = 2; h1 = [10, -10 + f]; h2 = [12, -13 - f]; f1 = [5, 0]; f2 = [-6, 0]; hx = -1; }
  if (an === 't') { const k = [[-7, 3, -6, 12, -12, -8], [9, 9, 4, 16, 10, 12], [-10, 4, -10, -14, 12, -12], [6, 7, 12, 14, -6, 10]][f]; lean = k[0]; cr = k[1]; h1 = [k[2], k[3]]; h2 = [k[4], k[5]]; f1 = [6, 0]; f2 = [-6, 0]; hx = k[0] > 0 ? 2 : -3; hy = k[0] > 0 ? 3 : -1; }
  if (an === 'w') { lean = 7; cr = 3 + Math.round(Math.abs(cs) * 2); h1 = [14 + sn * 2, 3 + cs * 3]; h2 = [16 - sn * 2, -2 - cs * 3]; f1 = [sn * 8, Math.max(0, cs) * 3]; f2 = [-sn * 8, Math.max(0, -cs) * 3]; hx = 2; hy = 2 + (f & 1); }
  if (an === 'a') { const k = [[-6, 2, -8, -14, 4, -17], [-9, 4, -10, -16, 2, -19], [15, 8, 19, 4, 20, -2], [10, 8, 13, 12, 15, 8]][f]; lean = k[0]; cr = k[1]; h1 = [k[2], k[3]]; h2 = [k[4], k[5]]; f1 = [f > 1 ? 11 : 5, 0]; f2 = [f > 1 ? -9 : -6, 0]; hx = f === 2 ? 4 : 0; hy = f === 2 ? 2 : 0; }
  if (an === 'h') { lean = -11; cr = 4; h1 = [12, -4]; h2 = [10, 2]; f1 = [7, 0]; f2 = [-7, 0]; hx = -4; hy = -1; }
  if (an !== 'q') cr *= K; h1 = h1.map(v => v * 1.22); h2 = h2.map(v => v * 1.22); f1 = f1.map(v => v * 1.2); f2 = f2.map(v => v * 1.2);
  const tx = y => lean * y / 40, sy = Math.round(-SH + cr), hip = 20 * K, knee = 11 * K, S = [cx + tx(SH), g + sy], leg = (p, far) => { if (an === 'q') { const s = far ? 1.4 : 2.8, z = far ? 1 : 0; sp.limb(cx + 1, g - 21, cx + 15 - z, g - 20, 5, 4, skirt ? cloth : M.WOOD, s + .6); sp.limb(cx + 15 - z, g - 19, cx + 14 - z, g - 5, 3.5, skirt ? 4 : 2.5, skirt ? cloth : M.WOOD, s); sp.limb(cx + 14 - z, g - 1.8, cx + 20 - z, g - 1.4, 2.4, 2, M.WOOD, s); return; } const s = far ? 1.4 : 2.6, m = skirt || demon ? skin : M.WOOD; const X = cx + p[0], kx = (X + cx + tx(hip)) / 2 + 2.5; sp.limb(cx + tx(hip) + (far ? -1.5 : 2.5), g - hip + cr, kx, g - knee - p[1], 4.1, 3.2, skirt ? cloth : M.WOOD, s); sp.limb(kx, g - knee - p[1], X, g - 4 - p[1], 3, 2.2, m, s + .4); sp.limb(X - 1, g - 1.8 - p[1], X + 5, g - 1.4 - p[1], 2.4, 2, demon ? skin : M.WOOD, s); };
  const arm = (h, far) => { const x = S[0] + (far ? 2 : -1), y = S[1] + 6, ex = x + h[0] * .45 - (demon ? h[1] * .12 : 0), ey = y + h[1] * .5 + 3.6, X = S[0] + h[0], Y = S[1] + 6 + h[1], s = far ? 2 : 3.6; sp.limb(x, y, ex, ey, 3.9, 3.2, cloth, s + ds * .6); sp.limb(ex, ey, X, Y, 2.7, 2.1, skin, s + .6); if (demon) { const q = Math.atan2(Y - ey, X - ex); for (const k of [-.6, 0, .6]) sp.line(X, Y, X + Math.cos(q + k) * 6, Y + Math.sin(q + k) * 6, M.TAR, 2.4); } sp.ell(X, Y, 2.7, 2.6, skin, s + 1); };
  leg(f2, true); arm(h2, true); leg(f1, false);
  const hem = an === 'q' ? -16 : skirt ? -9 : Math.round(-16 * K + cr * .9); for (let y = sy; y <= hem; y++) { const t = (y - sy) / (hem - sy), w = 7.8 + Math.sin(t * 3.1) + (skirt ? t * t * (an === 'q' ? 2 : 5) : t * .8), x0 = cx + tx(-y), sw = (skirt ? (f1[0] + f2[0]) * .12 * t : 0) - (an === 'w' ? t * t * 2 : 0); for (let x = Math.ceil(-w); x <= w; x++) { if (demon && t > .82 && hash(x + 40, 3, kind) < (t - .8) * 4) continue; const u = x / w; sp.set(x0 + x + sw, g + y, cloth, 3.9 + ds * .75 - u * 1.5 + Math.sin(u * 6 + 1 + t) * t, u * .8, .6); } if (t > .42 && t < .5) for (let x = Math.ceil(-w); x <= w; x++) sp.set(x0 + x + sw, g + y, M.WOOD, 3.4 - x * .15); }
  if (skirt && kind === 0 && an !== 'q') for (let y = Math.round(-hip + cr); y < hem; y++) for (let x = 1; x < 10; x++) if (!demon || hash(x, y >> 2, 2) > .25) sp.set(cx + tx(-y) + x, g + y, M.BONE, 4.8 + ds - x * .2); // delantal
  if (kind === 2) for (let y = 0; y < 16; y++) { const w = 9.8 - Math.abs(y - 4) * .35; for (let x = Math.ceil(-w); x <= w - y * .3; x++) sp.set(cx + tx(SH - y) + x, S[1] + y - 1, M.CAPA, 4.2 + ds * .5 - x * .16 - (y > 13 ? 1.4 : 0)); } // toquilla
  if (demon) for (let i = 0; i < 5; i++) { let x = S[0] - 5 + r() * 10, y = S[1] + 4 + r() * 12; for (let k = 0; k < 10; k++) { if (sp.at(Math.round(x), Math.round(y))) sp.set(x, y, M.TAR, 1.4); x += (r() - .5) * 2; y++; } }
  const X0 = Math.round(S[0] - 6 + hx), Y0 = Math.round(S[1] - 15 + hy - (demon ? 1 : 0)), px = new Set(), I = { S: [skin, 5], s: [skin, 4], t: [skin, 2], r: demon ? [M.CRIM, 4] : [skin, 3], e: [skin, 2.6], c: [skin, 3], m: [skin, 1], w: [M.BONE, 7], k: [M.TAR, 1], b: [demon ? M.TAR : hair, 1], h: [hair, 2.8 + ds], H: [hair, 4.8 + ds], o: [M.TAR, .6], v: [M.CRIM, 2], y: [M.CRIM, 7, 1], T: [M.BONE, 6] };
  const scared = an === 's'; FOLK_HEAD[demon ? 'D' : 'H'].flatMap((row, j) => { const w = row.slice(0, 3) + row[2] + row.slice(3, 8) + row[7] + row.slice(8); return j === 2 || j === 8 ? [[w, j], [w, j]] : [[w, j]]; }).forEach(([row, j], J) => [...row].forEach((ch, i) => { let q = I[ch]; if (!q) return; if ((an === 'p' || an === 'q' && f < 2) && 'wk'.includes(ch)) q = j === 7 ? [skin, 1.4] : [skin, 4]; if (scared && ch === 'm') q = [M.TAR, 1]; const X = X0 + i, Y = Y0 + J; sp.set(X, Y, q[0], q[1], (i - 7) / 9, .7, q[2] || 0); px.add(Y * sp.w + X); }));
  if (kind === 1) for (let j = 0; j < 6; j++) for (let i = 5 + (j > 3 ? 1 : 0); i < 13 - j * .6; i++) if (!(j < 2 && i > 9) && !(demon && i > 7)) { sp.set(X0 + i, Y0 + 11 + j, hair, 2.4 + (i + j & 1) + ds * .4); px.add((Y0 + 11 + j) * sp.w + X0 + i); } // barba
  if (kind === 2) { sp.ell(X0 + 1, Y0 + 2, 4, 3.7, hair, 3.4 + ds); }
  if (kind === 0) { sp.limb(X0 + 2, Y0 + 11, X0 + 5, Y0 + 16, 3.1, 2.4, hair, 3.4 + ds); } // pañuelo
  for (const o0 of px) for (const o of [1, -1, sp.w, -sp.w]) if (!sp.m[o0 + o]) sp.set((o0 + o) % sp.w, (o0 + o) / sp.w | 0, M.NEGRO, 0);
  arm(h1, false); return sp.outline(1.8);
}
