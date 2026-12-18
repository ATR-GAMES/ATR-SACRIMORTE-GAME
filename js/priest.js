'use strict';
// El sacerdote es un mismo hombre en dos mundos:
//  'D' demacrado: el principal. Se está volviendo cera, pero resiste.
//  'A' el padre bueno: solo aparece en la visión.
// Vistas: E (perfil, se refleja para ir a la izquierda) y S (de frente, en reposo).
// El cuerpo viene de priest-art.js; cabeza, velas, pies y animación se hacen aquí.
const PRIEST = { W: 68, H: 92, AX: 34, AY: 84, WALK: 8, IDLE: 4, speed: { A: 96, D: 84 },
  hand: { A: { S: [-5, 28], E: [3, 26] }, D: { S: [11, 30], E: [8, 29] } } };
const ART_AX = { DS: 15, DE: 12, AS: 15, AE: 11 }, HEAD_AT = { DS: [-7, 66], DE: [-5, 65], AS: [-7, 67], AE: [-6, 67] };

const HEADS = {
  DS: ['h...hhWWccWWh...', '.hh.hWWcWWcWcW..', '..hhWWzWcWWcWch.', 'hhhhWzhhWcWWcWWc', '.hhWWhhhhWcWWcWh', 'hhhWhhhhsWcWWcWc', '.hhzhhsSSWcWWcWc', 'hhhhhSSbSWcWcWcz', '.hhsSbboSSWcWcWz', '.shhooooSSoWcWcz', '.sSooyyoSsoyWcW.', '..toyyyosSoyWcz.', '..tsooovSSvoWcW.', '..tSvRosSrSsWcz.', '...tSRSSrrSsWc..', '...utSSmmmmsWc..', '....utmSSSSmz...', '.....uttsstt.z..'],
  DE: ['...hWWWcWWh.....', '.hhWWWWWcWWWch..', 'hhWWcWWWWcWWWWc.', '.hWzWWzhWWWcWWWc', 'hhzhWzhhhhWWcWWc', 'hhhhzhhhhhhWWcWz', '.hhhhhhhhhsSWcWz', 'hhhhhhhhsSSSSWcz', '.hhhssshSSSbboWz', '..hsesshSbooooc.', '..hseeshSooyyoz.', '...sesstSooyyoS.', '...tsstSSvooosSS', '....ttSSSRSvSSS.', '....utSSSRSSSSt.', '.....utSSSSSmm..', '.....uuttSSSSs..', '.......uutttt...'],
  AS: ['....hhhhhhhh....', '...hhHHHhhhhhh..', '..hhHHHHHhhhhhh.', '.hhHHhhHHhhhhhhd', '.hhHhhhhhHhhhhhd', '.hhhhhhShhhhhhhd', '.hhhhSSSShhShhhd', '.hhsSSSSSSSSShhd', '.hhSbbbSSSbbbshd', '.shSSSSSSSSSSshs', 'ssSSwkkSSSkkwSst', '.sSSwkkSSSkkwSst', '..sSSSSSrSSSSSt.', '..sScSSSrrSScst.', '...sSSSSSSSSSst.', '...tSmSSSSmSst..', '....tsmmmmsst...', '.....ttsssstt...'],
  AE: ['....hhhhhhhh....', '..hhHHHHhhhhhh..', '.hhHHHHHHhhhhhh.', '.hHHHhhhHHhhhhhh', 'hhHhhhhhhhHhhhhh', 'hhhhhhhhhhhhhShh', 'hhhhhhhhhhhSSSSh', 'hhhhhhhhhsSSSSS.', '.hhhhshhsSSSbbb.', '.dhhsssSSSSSSSS.', '.ddhseesSSSSwkS.', '..dhseesSSSSwkSS', '...dssssSSSSSSSS', '....tssSScSSSSS.', '....tsSSSSSSSr..', '.....tsSSSSSmm..', '.....ttsSSSSS...', '......ttttttt...']
};
function headInk(D) {
  const sk = D ? M.PALE : M.SKIN;
  return { S: [sk, 5], s: [sk, 4], t: [sk, 2], r: [sk, 3], e: [sk, 3], u: [sk, 1.6], o: [M.NEGRO, .6], v: [M.CAPA, 2.6], R: [M.CRIM, 3], c: D ? [M.BONE, 3] : [M.SKIN, 4], m: D ? [M.NEGRO, 1] : [sk, 1], b: [M.PELO, 1.6],
    w: [M.BONE, 7], k: [M.TAR, 1], y: [M.GOLD, 7, 1], h: [M.PELO, 2], H: [M.PELO, 4], d: [M.PELO, 1], W: [M.BONE, 5], z: [M.BONE, 1] };
}
// llama viva de vela
function wick(sp, x, y, f, big) {
  const l = [0, 1, 0, -1][(f + x) & 3], W = big ? [1, 2, 2, 2, 2, 1, 1, 0, 0] : [0, 1, 1, 1, 0, 0]; sp.set(x, y, M.TAR, 1);
  W.forEach((w, j) => { for (let i = -w; i <= w; i++) sp.set(x + i + (j > W.length - 3 ? l : 0), y - 1 - j, M.GOLD, 7 - Math.abs(i) * 1.3 - j * (big ? .22 : .4), 0, 1, 1); });
}
function candle(sp, x, y, h, f) {
  for (let j = 0; j < h; j++) for (let i = -1; i <= 1; i++) sp.set(x + i, y - j, M.BONE, 5.6 - i * 1.2, i * .4, .9, j > h - 3 ? .2 : 0);
  sp.set(x - 2, y + 1, M.BONE, 5); sp.set(x - 1, y + 2, M.BONE, 4); sp.set(x + 2, y, M.BONE, 4); wick(sp, x, y - h, f, false);
}

function drawPriest(ver, dir, f, walking) {
  const P = PRIEST, sp = new Spr(P.W, P.H, P.AX, P.AY), cx = P.AX, g = P.AY, D = ver === 'D', E = dir === 'E', id = ver + dir, art = PRIEST_ART[id], ax = ART_AX[id];
  const a = f / (walking ? P.WALK : P.IDLE) * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a), br = !walking && (f === 1 || f === 2) ? 1 : 0;
  const bob = walking ? -Math.round(Math.abs(cs) * (D ? 1.2 : 1.7)) : 0, up = y => y + bob - (y < -27 ? br : 0); // respira: solo sube el torso
  const MAT = { N: M.NEGRO, C: M.CAPA, B: M.BONE, S: D ? M.PALE : M.SKIN, O: D ? M.OCRE : M.GOLD };

  // pies (perfil): el demacrado lleva uno descalzo y lo arrastra
  if (E) {
    const reach = walking ? (D ? 5 : 7) : 0, foot = (x, lift, far, bare) => { const m = bare ? M.PALE : M.NEGRO, s = (bare ? 4 : 3) - (far ? 1.4 : 0);
      sp.limb(x, g - 9 - lift, x, g - 3 - lift, 2, 1.8, m, s - .6); sp.ell(x + 2, g - 1.6 - lift, 4.6, 2.4, m, s); if (bare) for (let i = 4; i < 7; i++) sp.set(x + i, g - lift, m, 3 + (i & 1) * 2); };
    foot(cx - 2 - sn * reach + (walking ? 0 : -2), walking ? Math.max(0, -cs) * 2.4 : 0, true, false);
    foot(cx + 1 + sn * reach + (walking ? 0 : 2), walking ? Math.max(0, cs) * (D ? .8 : 2.4) : 0, false, D);
  }
  // cirio con mango, detrás de la mano
  if (!D) { const x = cx + (E ? 12 : 13); for (let y = -42; y < -26; y++) for (let i = 0; i < 2; i++) sp.set(x + i, g + up(y), M.WOOD, 5 - i * 1.6);
    for (let y = -64; y < -41; y++) for (let i = -1; i <= 2; i++) sp.set(x + i, g + up(y), M.BONE, 6 - i * .9 - (y > -44 ? 1 : 0), i * .3, .9); for (const i of [-2, 3]) sp.set(x + i, g + up(-63), M.BONE, 4.6); sp.set(x - 1, g + up(-61), M.BONE, 7); sp.set(x - 2, g + up(-62), M.BONE, 5.4); wick(sp, x, g + up(-65), f, true); }

  // cuerpo: se remuestrea por filas para que la tela se balancee
  const n = art.length;
  for (let j = 0; j < n; j++) {
    const y = -53 + j, t = clamp((y + 38) / 38), row = art[j], w = row.length / 2, sway = (walking ? sn * 1.3 : sn * .35) * t * t, trail = walking && E ? t * t * (.22 + .10 * cs) : 0, kick = walking && E ? t * t * .16 * Math.abs(sn) : 0;
    let l = w, r = 0; for (let i = 0; i < w; i++) if (row[i * 2] !== '.') { l = Math.min(l, i); r = Math.max(r, i); }
    for (let X = -20; X < 28; X++) {
      let q = X - sway; q = q < 0 ? q / (1 + trail) : q / (1 + kick); const i = Math.round(q) + ax; if (i < 0 || i >= w || row[i * 2] === '.') continue;
      const c = row[i * 2], s = +row[i * 2 + 1], u = clamp((i - (l + r) / 2) / ((r - l) / 2 || 1), -1, 1) * .75;
      sp.set(cx + X, g + up(y), MAT[c], (c === 'N' && s > 2) || (c === 'B' && !D) ? s + 1 : s, u, Math.sqrt(1 - u * u));
      if (br && y === -27) sp.set(cx + X, g - 28, MAT[c], s, u, Math.sqrt(1 - u * u));
    }
  }
  // alzacuellos y crucifijo, que a este tamaño se perdían
  const nk = cx + (E ? (D ? 4 : 3) : 0);
  for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) { const tab = E ? i > 0 && i < 3 : Math.abs(i) < 2; sp.set(nk + i, g + up(-50 + j), tab ? M.BONE : M.NEGRO, tab ? (D ? 5 : 7) - j * .6 : 1.6); }
  if (!E) { const y0 = -44; for (const k of [-1, 1]) for (let j = 0; j < 4; j++) sp.set(cx + 1 + k * (3 - j * .7), g + up(y0 - 3 + j), M.IRON, 3.6); for (let j = 0; j < 9; j++) { sp.set(cx + 1, g + up(y0 + j), M.IRON, 7); sp.set(cx + 2, g + up(y0 + j), M.IRON, 4.4); } for (let i = -1; i <= 4; i++) { sp.set(cx + i, g + up(y0 + 2), M.IRON, 7); sp.set(cx + i, g + up(y0 + 3), M.IRON, 4.4); } }
  // cabeza
  const ink = headInk(D), [ox, oy] = HEAD_AT[id], nod = D && f === 2 && !walking ? 1 : 0, y0 = g + up(-oy) + nod, blink = !walking && f === 3, px = new Set();
  HEADS[id].forEach((row, j) => [...row].forEach((ch, i) => { let q = ink[ch]; if (!q) return; if (blink && 'wk'.includes(ch)) q = [M.SKIN, 2.6]; if (blink && ch === 'y') q = [M.GOLD, 3, .3];
    const X = cx + ox + i, Y = y0 + j, u = (i - 8) / 10; sp.set(X, Y, q[0], q[1] + (ch === 'h' && (i * 2 + j) % 5 === 0 ? 1 : 0), u, .7, q[2] || 0); px.add(Y * P.W + X); }));
  // contorno negro alrededor de la cabeza, como el resto del diseño
  for (const p of px) for (const o of [1, -1, P.W, -P.W]) if (!sp.m[p + o]) sp.set((p + o) % P.W, (p + o) / P.W | 0, M.NEGRO, 0);
  if (D) { // velas en la cabeza y en el hombro
    for (const [x, h] of E ? [[5, 4], [9, 7]] : [[5, 4], [9, 7]]) candle(sp, cx + ox + x, y0 + 1, h, f);
    candle(sp, cx + (E ? -5 : -7), g + up(-51), 4, f + 1); }
  return sp;
}

function drawCenser() {
  const sp = new Spr(13, 17, 6, 8);
  sp.line(6, 0, 3, 5, M.GOLD, 3.5); sp.line(6, 0, 9, 5, M.GOLD, 2.6);
  sp.ell(6, 1, 1.3, 1.3, M.GOLD, 5);
  for (let y = 3; y <= 6; y++) { const w = (y - 2) * 1; for (let x = -w; x <= w; x++) sp.set(6 + x, y, M.GOLD, 4.8 - x * .6, x / 5, .7, .1); }
  for (let y = 7; y <= 9; y++) for (let x = -4; x <= 4; x++) sp.set(6 + x, y, (x & 1) ? M.GOLD : M.FIRE, (x & 1) ? 3 - x * .2 : 7, 0, 1, (x & 1) ? .2 : 1);
  for (let y = 10; y <= 13; y++) { const w = 4.4 - (y - 10) * 1.1; for (let x = -4; x <= 4; x++) if (Math.abs(x) <= w) sp.set(6 + x, y, M.GOLD, 4.4 - x * .7 - (y - 10) * .5, x / 5, .7, .15); }
  sp.set(6, 14, M.GOLD, 3); sp.set(6, 15, M.GOLD, 2);
  return sp;
}
function drawDot(m, s, e) { const sp = new Spr(2, 2, 0, 1); sp.set(0, 0, m, s, 0, 1, e); return sp; }
