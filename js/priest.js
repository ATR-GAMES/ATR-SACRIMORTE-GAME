'use strict';
// El sacerdote es un mismo hombre en dos mundos:
//  'D' demacrado: el principal. Se está volviendo cera, pero resiste.
//  'A' el padre bueno: solo aparece en la visión.
// Vistas: E (perfil, se refleja para ir a la izquierda) y S (de frente, en reposo).
// El cuerpo viene de priest-art.js; cabeza, velas, pies y animación se hacen aquí.
const PRIEST = { W: 68, H: 92, AX: 34, AY: 84, WALK: 8, IDLE: 4, speed: { A: 78, D: 76 }, run: { A: 186, D: 180 }, STEP: { w: 5, n: 8.5 }, ROLL: .5,
  ANIMS: { i: 4, w: 8, n: 8, j: 5, r: 8, g: 4, gw: 8, gt: 1, a: 5, b: 5, c: 6, h: 4, s: 5, u: 4, v: 4, m: 4, x: 1, k: 2 },
  hand: { A: { S: [-5, 28], E: [3, 26] }, D: { S: [11, 30], E: [8, 29] } } };
const ART_AX = { DS: 15, DE: 12, AS: 15, AE: 11 }, HEAD_AT = { DS: [-7, 66], DE: [-5, 65], AS: [-7, 67], AE: [-6, 67] };

const HEADS = {
  DS: ['h...hhWWccWWh...', '.hh.hWWcWWcWcW..', '..hhWWzWcWWcWch.', 'hhhhWzhhWcWWcWWc', '.hhWWhhhhWcWWcWh', 'hhhWhhhhsWcWWcWc', '.hhzhhsSSWcWWcWc', 'hhhhhSSbSWcWcWcz', '.hhsSbboSSWcWcWz', '.shhooooSSoWcWcz', '.sSooyyoSsoyWcW.', '..toyyyosSoyWcz.', '..tsooovSSvoWcW.', '..tSvRosSrSsWcz.', '...tSRSSrrSsWc..', '...utSSmmmmsWc..', '....utmSSSSmz...', '.....uttsstt.z..'],
  DE: ['..h..hWWcWW.....', 'h.hhWWWWcWWWc...', '.hhWWcWWWWcWWc..', 'hhWzWWhWWWcWWWc.', '.hhzhWhhWzhWWcW.', 'hhhhhzhhhWhhWWcW', 'h.hhhhhhhzhsSWcW', '.hhhhhhhhhsSSSWz', 'hhhhsshhsSbbbbW.', '..hsesshSSsbbbWc', '.hhseeshSSooooWc', '...sesstSSoyyoWS', '...tssttSSvooSzSS', '....ttvttSSRvSSst', '....uttvtSSRSSst.', '.....uttvtSSSoo..', '......uuttSSSs...', '........uttSt....'],
  AS: ['.....hh.hhhh....', '...hhHHhhWWWhh..', '..hhHHHhWWWWWhh.', '.hhHHhhhWzWWWWhd', '.hhHhhhhhhzWWWhd', '.hhhhhhShhhzWWhd', '.hhhhSSSShhhWWhd', '.hhsSSSSSSSShWhd', '.hbbbbbSSbbbbWhd', '.sbbbsbsSsbbbbhs', 'ssSSssSSSSssSSst', '.sSSwkkSsSkkwSst', '..sSskkSsSkksSt.', '..sSSSSSsSSSSst.', '...sSrSttsSrSst.', '...tumSSSSSmut..', '....tuummmmut...', '.....tuuuuut....'],
  AE: ['....hh.hhhhh....', '..hhHHHhhWWWhh..', '.hhHHHHhhWWWWhh.', '.hHHHhhHhhzWWWhh', 'hhHhhhhhhhhzWWWh', 'hhhhhhhhhhhhzWWh', 'hhhhhhhhhhhSShWW', 'hhhhhhhhhsSSSSW.', '.hhhhshhsSSbbbb.', '.dhhsssSSSSbbbb.', '.ddhseesSSSSssS.', '..dhseesSSSSwkSS', '...dsssSSSSSskSS', '....tssSSSSSSSSS', '....tuSSSSSrSst.', '.....tuSSSSSSm..', '.....ttuuSSmm...', '......ttuuuut...']
};
function headInk(D) {
  const sk = D ? M.PALE : M.SKIN;
  return { S: [sk, 5], s: [sk, 4], t: [sk, 2], r: [sk, 3], e: [sk, 3], u: [sk, 1.6], o: [M.NEGRO, .6], v: [M.CAPA, 2.6], R: [M.CRIM, 3], c: D ? [M.BONE, 3] : [M.SKIN, 4], m: D ? [M.NEGRO, 1] : [sk, 1], b: [M.PELO, 1.6],
    w: [M.BONE, 7], k: [M.TAR, 1], y: [M.GOLD, 7, 1], h: [M.PELO, 2], H: [M.PELO, 4], d: [M.PELO, 1], W: [M.BONE, 5], z: [M.BONE, 1] };
}
// llama viva de vela
function wick(sp, x, y, f, wind = 0) {
  const l = [0, 1, 0, -1][(f + x) & 3], W = [0, 1, 1, 1, 0, 0]; sp.set(x, y, M.TAR, 1);
  W.forEach((w, j) => { for (let i = -w; i <= w; i++) sp.set(x + i + (j > W.length - 3 ? l : 0) - Math.round(wind * j * .5), y - 1 - j, M.GOLD, 7 - Math.abs(i) * 1.3 - j * .4, 0, 1, 1); });
}
function candle(sp, x, y, h, f, wind) {
  for (let j = 0; j < h; j++) for (let i = -1; i <= 1; i++) sp.set(x + i, y - j, M.BONE, 5.6 - i * 1.2, i * .4, .9, j > h - 3 ? .2 : 0);
  sp.set(x - 2, y + 1, M.BONE, 5); sp.set(x - 1, y + 2, M.BONE, 4); sp.set(x + 2, y, M.BONE, 4); wick(sp, x, y - h, f, wind);
}

// Ataques con el incensario. Ángulo de la cadena: 0 abajo, PI/2 delante, PI arriba. t0-t1 es el tramo que golpea; go, el paso que da.
// a, b, c: golpes encadenados; s: golpe cargado; u: en el aire; v: al salir de rodar; d: en carrera. Las posturas están en body.js (SWING).
const ATK = {
  a: { T: .36, t0: .11, t1: .21, from: 3.9, to: 1.15, L: 32, go: 130, dmg: 1, next: 'b' },
  b: { T: .37, t0: .12, t1: .24, from: -.9, to: 2.7, L: 32, go: 130, dmg: 1, next: 'c' },
  c: { T: .56, t0: .14, t1: .36, from: 2.5, to: 7.7, L: 37, go: 170, dmg: 2, next: 'a' },
  s: { T: .62, t0: .12, t1: .2, from: 3.9, to: .9, L: 32, go: 190, dmg: 4 },
  u: { T: .36, t0: .05, t1: .27, from: 3.6, to: -2.7, L: 33, go: 0, dmg: 1 },
  v: { T: .4, t0: .06, t1: .2, from: -1.3, to: 2.5, L: 35, go: 190, dmg: 2, next: 'b' },
  d: { T: .46, t0: .07, t1: .25, from: -1.6, to: 2.3, L: 37, go: 270, dmg: 2, next: 'b' }
};
// Animaciones: i reposo, w andar, n correr, j salto (0 impulso, 1 sube, 2 arriba, 3 cae, 4 aterriza),
// r rodar (0 se lanza, 1-6 hecho un ovillo, 7 se levanta), g guardia, gw guardia andando, gt guardia a medias.
// Cada una es una pose: cr agacharse, lean inclinarse, hem subir el bajo, trail/kick vuelo de la tela, legs [cerca, lejos].
function priestPose(D, an, f) {
  const a = f / PRIEST.ANIMS[an] * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a), leg = (x, lift = 0, pitch = 0) => ({ x, lift, pitch });
  const p = { cr: 0, lean: 0, hem: 0, trail: 0, kick: 0, rip: 0, sway: 0, arm: 0, wind: 0, hx: 0, hy: 0, guard: 0, blink: false, legs: [leg(3), leg(-4)] };
  // pie: apoyado va hacia atrás con el suelo; en el aire vuelve adelante
  const step = (ph, stance, r, up, heel) => { ph = (ph % 1 + 1) % 1; if (ph < stance) { const u = ph / stance; return leg(lerp(r, -r, u), 0, u > .7 ? (u - .7) / .3 * heel : 0); } const u = (ph - stance) / (1 - stance); return leg(lerp(-r, r, u * u * (3 - 2 * u)), Math.sin(u * Math.PI) * up, (1 - u) * heel); };
  const ph = f / 8;
  if (an === 'i') { p.cr = f === 1 || f === 2 ? -1 : 0; p.sway = sn * .35; p.blink = f === 3; p.hy = D && f === 2 ? 1 : 0; }
  if (an === 'w' || an === 'gw') { const r = an === 'gw' ? 5 : D ? 8 : 10; // el demacrado arrastra el pie descalzo
    p.legs = [step(ph, D ? .64 : .58, r, D ? 1 : 4, D ? 1 : 3), step(ph + .5, .58, r, 4, 3)]; p.cr = -Math.round(Math.abs(cs) * -1.6 + 1.2) + (D && ph > .5 ? 1 : 0); p.lean = D ? 2 : 1; p.sway = sn * 1.4; p.trail = .20 + .10 * cs; p.kick = .16 * Math.abs(sn); p.arm = Math.round(sn * 1.6); p.wind = .4; p.hx = Math.round(cs * .6); }
  if (an === 'n') { p.legs = [step(ph, .38, 14, 9, 6), step(ph + .5, .38, 14, 9, 6)]; p.cr = Math.round(1 + 2 * Math.cos(a * 2)); p.lean = D ? 11 : 8; p.hem = 6; p.trail = .62 + .12 * cs; p.kick = .22 + .12 * Math.abs(sn); p.rip = 1.6; p.sway = sn; p.arm = Math.round(sn * 2.4); p.wind = 1.5; p.hy = D ? 2 : 1; }
  if (an === 'j') Object.assign(p, [
    { cr: 9, lean: 4, hem: 0, trail: .12, kick: .1, legs: [leg(4), leg(-5)] },
    { cr: -2, lean: 5, hem: 3, trail: .06, wind: .5, legs: [leg(5, 8, 1), leg(-7, 1, 6)] },
    { cr: 3, lean: 3, hem: 6, trail: .22, kick: .12, rip: 1, legs: [leg(6, 10), leg(-4, 8, 4)] },
    { cr: 0, lean: 1, hem: 9, trail: .5, kick: .28, rip: 1.4, arm: 1, hy: 1, legs: [leg(5, 3), leg(-5, 5, 2)] },
    { cr: 11, lean: 5, hem: 0, trail: .34, kick: .2, hy: 1, legs: [leg(6), leg(-7, 0, 2)] }][f]);
  if (an === 'r') Object.assign(p, f === 0 ? { cr: 15, lean: 13, hem: 2, trail: .4, wind: 1.5, legs: [leg(5), leg(-11, 0, 5)] } : { cr: 14, lean: 7, trail: .4, kick: .1, wind: 1, hy: 1, legs: [leg(7), leg(-6, 0, 4)] });
  // ataques: fist es dónde está el puño que lleva la cadena
  const hit = { a: [[-8, 52, 0, -4], [9, 55, 1, 4], [18, 39, 3, 9], [17, 27, 5, 11], [11, 29, 2, 5]], b: [[-7, 24, 4, 3], [10, 21, 5, 7], [20, 36, 2, 8], [14, 56, -1, 0], [12, 34, 0, 2]],
    c: [[9, 58, 0, -2], [-7, 50, 2, -5], [-4, 23, 6, 3], [15, 21, 7, 10], [22, 34, 3, 12], [13, 30, 2, 6]], h: [[1, 73, 4, -3], [2, 74, 5, -3], [1, 73, 4, -3], [0, 74, 5, -3]],
    s: [[-4, 72, -2, -6], [13, 58, 0, 7], [21, 24, 11, 14], [21, 21, 13, 15], [13, 25, 6, 7]], u: [[8, 54, 1, 3], [18, 38, 3, 7], [6, 22, 4, 8], [-8, 34, 2, 3]], v: [[-7, 19, 13, 12], [13, 17, 12, 14], [21, 32, 7, 11], [14, 46, 2, 4]] }[an];
  if (hit) { const [x, z, cr, lean] = hit[f], go = an !== 'h' && f > 0; Object.assign(p, { fist: [x, z], cr, lean, trail: go ? .42 : .14, kick: go ? .18 : .06, rip: go ? 1.2 : .4, wind: go ? 1.2 : 0, hem: go ? 2 : 0, hy: lean > 8 ? 1 : 0, sway: an === 'h' ? sn : 0 });
    p.legs = an === 'u' ? [leg(6, 8), leg(-5, 6, 4)] : go ? [leg(an === 's' ? 10 : 8), leg(-9, 0, 4)] : [leg(5), leg(-6, 0, an === 'h' ? 0 : 2)]; }
  if (an === 'm') { p.pray = [[16, 43, 19, 57], [16, 44, 20, 59], [17, 45, 20, 60], [16, 44, 20, 59]][f]; p.cr = f === 2 ? -1 : 0; p.hy = f === 0 ? 1 : 0; p.blink = f === 3; } // celebra: una mano sobre el libro y la otra alzada
  if (an === 'x') Object.assign(p, { cr: 4, lean: -8, hx: -3, hy: 1, trail: .1, kick: .3, rip: 1, hem: 2, wind: -1.2, legs: [leg(8, 2), leg(-6)] }); // herido
  if (an === 'k') Object.assign(p, { cr: 15 + f, lean: 10, hy: 3 + f, trail: .3, kick: .22, legs: [leg(9), leg(-10, 0, 4)] }); // de rodillas
  if (an[0] === 'g') { p.guard = an === 'gt' ? .5 : 1; p.cr += an === 'gt' ? 3 : 5; p.lean = an === 'gt' ? 1 : 3; p.hy = 1; p.arm = 0; if (an !== 'gw') { p.legs = [leg(5), leg(-6)]; p.trail = .12; p.kick = .08; if (an === 'g') { p.cr += f === 1 || f === 2 ? 0 : 1; p.sway = sn * .4; } } }
  return p;
}

function drawPriest(ver, dir, an, f, act) { // act: pose en vivo del actor (act.js)
  const P = PRIEST, D = ver === 'D'; if (an === 'r' && f > 0 && f < 7) return drawBall(D, f - 1);
  const sp = act ? new Spr(104, 96, 52, 88) : new Spr(P.W, P.H, P.AX, P.AY), cx = sp.ax, g = sp.ay, E = dir === 'E', id = ver + dir, art = PRIEST_ART[id], ax = ART_AX[id], p = act || priestPose(D, an, f), q = act && act.live, hold = p.fist || p.pray || p.arms;
  const at = (x, z) => [cx + x + p.lean * z / 50, g - z + p.cr * clamp(z / 30)];
  const up = y => y + p.cr, tx = y => Math.round(p.lean * -y / 50);
  const MAT = { N: M.NEGRO, C: M.CAPA, B: M.BONE, S: D ? M.PALE : M.SKIN, O: D ? M.OCRE : M.GOLD };

  // piernas (perfil): el demacrado lleva un pie descalzo
  const LG = p.skirt ? p.legs.map((l, k) => bodyLeg(l, cx + tx(-22) + (k ? 1 : -1), g - 23 + p.cr, g, cx)) : null;
  if (LG) for (const k of [1, 0]) drawLeg(sp, LG[k], D && !k, k);
  else if (E) for (const k of [1, 0]) {
    const l = p.legs[k], bare = D && !k, m = bare ? M.PALE : M.NEGRO, s = (bare ? 4 : 3) - (k ? 1.4 : 0), X = cx + l.x, Y = g - l.lift, hx = cx + tx(-20) + (k ? -1 : 1), hy = g + Math.min(-12, -21 + p.cr), kx = (X + hx) / 2 + 3 + l.lift * .35, ky = (Y - 6 + hy) / 2 + 1;
    sp.limb(hx, hy, kx, ky, 3.4, 2.8, M.NEGRO, s - .6); sp.limb(kx, ky, X - l.pitch * .3, Y - 4 - l.pitch * .7, 2.5, 1.8, m, s - .5);
    sp.limb(X - 1 - l.pitch * .2, Y - 2 - l.pitch, X + 4, Y - 1.6, 2.3, 1.9, m, s); if (bare) for (let i = 3; i < 6; i++) sp.set(X + i, Y, m, 3 + (i & 1) * 2);
  }

  if (p.arms) { const s = at(4 - (p.tw || 0), 42), h = at(q.fx, q.fz), r = actArm(sp, D, s[0], s[1], h[0], h[1], clamp(q.fo), true); actProp(sp, Math.round(r[0]), Math.round(r[1]) - 2, q); }
  if (p.pray) swingArm(sp, D, cx + 5, g + up(-43), cx + p.pray[2], g - p.pray[3], true); // brazo lejano, detrás del cuerpo
  // cuerpo: cada fila se remuestrea para agacharse, inclinarse y que la tela vuele
  const B0 = E ? -4 : 0, yc = -28 + p.cr, yb = B0 - p.hem, armR = { DE: [18, 24], AE: [11, 17] }[id], armI = D ? 18 : 19;
  for (let Y = -53 + p.cr; Y <= (LG ? yc : yb); Y++) {
    const y = Math.round(Y <= yc ? Y - p.cr : -28 + (Y - yc) / (yb - yc) * (B0 + 28)), j = y + 53, row = art[j]; if (!row) continue;
    const t = clamp((y + 38) / 38), w = row.length / 2, sway = p.sway * t * t + Math.sin(y * .34 + f / 4 * Math.PI) * p.rip * t, trail = t * Math.sqrt(t) * p.trail, kick = t * t * p.kick, lx = tx(Y), arm = armR && j >= armR[0] && j <= armR[1] ? p.arm : 0;
    let l = w, r = 0; for (let i = 0; i < w; i++) if (row[i * 2] !== '.') { l = Math.min(l, i); r = Math.max(r, i); }
    for (let X = -34; X < 34; X++) {
      let q = X - lx - sway; q = q < 0 ? q / (1 + trail) : q / (1 + kick); let i = Math.round(q) + ax; if (arm && i >= armI - 1) i = i - arm >= armI ? i - arm : Math.min(i, armI - 1); if (i < 0 || i >= w || row[i * 2] === '.') continue;
      let c = row[i * 2], s = +row[i * 2 + 1]; if (hold) { if (D && j >= 19 && j <= 25 && i >= 18) continue; if (!D && c === 'S' && i < 18) { c = 'N'; s = 2; } } // el brazo del incensario se dibuja aparte
      const u = clamp((i - (l + r) / 2) / ((r - l) / 2 || 1), -1, 1) * .75;
      sp.set(cx + X, g + Y, MAT[c], (c === 'N' && s > 2) || (c === 'B' && !D) ? s + 1 : s, u, Math.sqrt(1 - u * u));
    }
  }
  if (LG) drawSkirt(sp, art, ax, MAT, LG, p, cx, g, yc, tx, D);
  // alzacuellos y crucifijo, que a este tamaño se perdían
  const nk = cx + tx(-50) + (E ? (D ? 4 : 3) : 0);
  for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) { const tab = E ? i > 0 && i < 3 : Math.abs(i) < 2; sp.set(nk + i, g + up(-50 + j), tab ? M.BONE : M.NEGRO, tab ? (D ? 5 : 7) - j * .6 : 1.6); }
  if (!E) { const y0 = -44; for (const k of [-1, 1]) for (let j = 0; j < 4; j++) sp.set(cx + 1 + k * (3 - j * .7), g + up(y0 - 3 + j), M.IRON, 3.6); for (let j = 0; j < 9; j++) { sp.set(cx + 1, g + up(y0 + j), M.IRON, 7); sp.set(cx + 2, g + up(y0 + j), M.IRON, 4.4); } for (let i = -1; i <= 4; i++) { sp.set(cx + i, g + up(y0 + 2), M.IRON, 7); sp.set(cx + i, g + up(y0 + 3), M.IRON, 4.4); } }
  if (p.fist && p.fist[1] > 46) swingArm(sp, D, cx + tx(-42) + 2, g + up(-42), cx + p.fist[0], g - p.fist[1]);
  // cabeza
  const ink = headInk(D), ox = HEAD_AT[id][0] + tx(-56) + p.hx, y0 = g + up(-HEAD_AT[id][1]) + p.hy, px = new Set();
  const nod = q ? clamp(q.nod, -.5, .55) : 0, spot = (i, j) => { if (!nod) return [cx + ox + i, y0 + j]; const x = i - 7 + Math.round(nod * (j - 14)), y = j - 14 - Math.round(nod * x); return [cx + ox + 7 + x, y0 + 14 + y]; }; // la cabeza gira con dos cizallas: sin agujeros
  HEADS[id].forEach((row, j) => [...row].forEach((ch, i) => { let q = ink[ch]; if (!q) return; if (p.blink && 'wk'.includes(ch)) q = [M.SKIN, 2.6]; if (p.blink && ch === 'y') q = [M.GOLD, 3, .3];
    const [X, Y] = spot(i, j), u = (i - 8) / 10; sp.set(X, Y, q[0], q[1] + (ch === 'h' && (i * 2 + j) % 5 === 0 ? 1 : 0), u, .7, q[2] || 0); px.add(Y * sp.w + X); }));
  if (q) actFace((i, j, m, s, e = 0) => { const [X, Y] = spot(i, j); sp.set(X, Y, m, s, (i - 8) / 10, .7, e); px.add(Y * sp.w + X); }, D, q, p.t);
  // contorno negro alrededor de la cabeza, como el resto del diseño
  for (const o0 of px) for (const o of [1, -1, sp.w, -sp.w]) if (!sp.m[o0 + o]) sp.set((o0 + o) % sp.w, (o0 + o) / sp.w | 0, M.NEGRO, 0);
  if (D) { // velas en la cabeza y en el hombro
    for (const [x, h] of [[5, 4], [9, 7]]) { const [X, Y] = spot(x, 1); candle(sp, X, Y, h, f, p.wind); }
    candle(sp, cx + tx(-51) + (E ? -5 : -7), g + up(-51), 4, f + 1, p.wind); }
  if (p.fist && p.fist[1] <= 46) swingArm(sp, D, cx + tx(-42) + 2, g + up(-42), cx + p.fist[0], g - p.fist[1]);
  if (!D && p.guard && !p.arms) swingArm(sp, D, cx + tx(-42) + 2, g + up(-42), cx + Math.round(lerp(11, 20, p.guard)), g + up(-46));
  let near; if (p.arms) { const s = at(-1 + (p.tw || 0), 42), h = at(q.nx, q.nz); near = actArm(sp, D, s[0], s[1], h[0], h[1], clamp(q.no)); }
  if (p.pray) swingArm(sp, D, cx - 1, g + up(-42), cx + p.pray[0], g - p.pray[1], true);
  if (p.guard) (D ? waxShield : lightShield)(sp, cx + tx(-34), g + up(0), p.guard, f);
  const h = P.hand[ver][dir]; sp.hand = [h[0] + tx(-h[1]) + (D ? p.arm : 0), h[1] - p.cr]; if (p.fist) sp.hand = p.fist; if (near) sp.hand = [near[0] - cx, g - near[1]];
  return sp;
}

// Pierna con rodilla de verdad: muslo y espinilla miden lo mismo y la rodilla siempre dobla hacia delante
function bodyLeg(l, hx, hy, g, cx) {
  const X = cx + l.x, Y = g - l.lift, hl = Math.max(0, l.pitch), ax = X - 1 - hl * .45, ay = Y - 4 - hl * .8, dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy) || 1, L = Math.max(11, d / 2 + .2), b = Math.sqrt(Math.max(0, L * L - d * d / 4));
  return { X, Y, p: l.pitch, hx, hy, ax, ay, kx: hx + dx / 2 + dy / d * b, ky: hy + dy / 2 - dx / d * b };
}
function drawLeg(sp, l, bare, far) {
  const s = far ? 1.5 : 2.8, m = bare ? M.PALE : M.NEGRO, f = bare ? 4 : far ? 1.2 : 2.4, hl = Math.max(0, l.p), toe = Math.max(0, -l.p);
  sp.limb(l.hx, l.hy, l.kx, l.ky, 3.6, 3, M.NEGRO, s); sp.limb(l.kx, l.ky, l.ax, l.ay, 2.9, 2, M.NEGRO, s);
  sp.limb(l.ax, l.ay + 1.6, l.X + 4.4 - hl * .12, l.Y - 1.6 - toe, 2.2, 1.7, m, f); if (bare) sp.set(l.X + 5, l.Y - 1 - toe, m, 5.4);
}
// Falda de la sotana: no es un bloque, es tela colgada de la cadera que las piernas empujan por dentro.
// sf y sb son las puntas del bajo, delante y detrás; las mueve body.js con su propio muelle y llegan tarde.
function drawSkirt(sp, art, ax, MAT, LG, p, cx, g, yc, tx, D) {
  const ext = j => { let a = 0, b = 0, n = 0; for (let k = j - 3; k <= j + 3; k++) { const r = art[k]; if (!r) continue; let l = 99, h = -1; for (let i = 0; i < r.length / 2; i++) if (r[i * 2] !== '.') { l = Math.min(l, i); h = i; } if (h < 0) continue; a += l; b += h; n++; } return [a / n - ax, b / n - ax]; };
  const [l0, r0] = ext(25), lx = tx(yc), hem = -4 - p.hem, H = Math.max(4, hem - yc), legAt = (l, Y) => { const y = g + Y; return y < l.ky ? lerp(l.hx, l.kx, clamp((y - l.hy) / (l.ky - l.hy || 1))) : lerp(l.kx, l.ax, clamp((y - l.ky) / (l.ay - l.ky || 1))); };
  const L1 = Math.min(p.sb, -5), R1 = Math.max(p.sf, 4);
  for (let Y = Math.ceil(yc); Y <= -1; Y++) {
    const u = clamp((Y - yc) / H), a = legAt(LG[0], Y) - cx, b = legAt(LG[1], Y) - cx, e = u * (1.5 - .5 * u), wave = Math.sin(u * 5 - p.t * 11) * p.rip * u;
    const R = Math.max(lerp(r0 + lx, R1, e), Math.max(a, b) + 3.4 - u * .8) + p.sway * u * u * .6, L = Math.min(lerp(l0 + lx, L1, u * (.75 + .25 * u)), Math.max(Math.min(a, b) - 3.4 + u * .8, L1 - 1)) + p.sway * u * u + wave, C = lerp(lx - 1, (L + R) / 2 - 1, u * .6);
    for (let X = Math.floor(L) - 3; X <= R + 3; X++) {
      const side = X < C ? (C - X) / (C - L || 1) : (X - C) / (R - C || 1), lift = X < C ? p.trail * 9 * side * side : (p.kick * 12 + 1) * side * side, v = (Y - yc) / Math.max(3, H - lift); if (v > 1.02) continue;
      const j = Math.min(49, Math.round(25 + v * 24)), row = art[j], [l, r] = ext(j), c0 = -2, q = X < C ? c0 + (X - C) / (C - L || 1) * (c0 - l) : c0 + (X - C) / (R - C || 1) * (r - c0), i = Math.round(q) + ax, ch = row[i * 2]; if (!ch || ch === '.') continue;
      const s = +row[i * 2 + 1], n = clamp(X < C ? -side : side, -1, 1) * .75, na = Math.abs(X - a - 1), fb = Math.abs(X - b - 1), wide = clamp((Math.abs(a - b) - 4) / 8), form = (na < 3 ? .8 : 0) * wide - (na >= 3 && fb >= 3 && X > Math.min(a, b) && X < Math.max(a, b) ? .9 : 0) * wide;
      sp.set(cx + X, g + Y, MAT[ch], clamp(((ch === 'N' && s > 2) || (ch === 'B' && !D) ? s + 1 : s) + form, 0, 7), n, Math.sqrt(1 - n * n));
    }
  }
}

// Brazo que lanza el incensario: manga, antebrazo (vendado en el demacrado) y puño
function swingArm(sp, D, x0, y0, x1, y1, calm) { // calm: manga de misa, con puño blanco en vez de codera
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, b = Math.max(0, 22 - l) * .35 + 1.5, ex = x0 + dx * .5 - dy / l * -b * .6, ey = y0 + dy * .5 + b, sl = D ? M.CAPA : M.NEGRO;
  sp.limb(x0, y0, ex, ey, 5, 4.4, M.NEGRO, 0, 0); sp.limb(ex, ey, x1, y1, 4.2, 3.6, M.NEGRO, 0, 0); sp.ell(x1, y1, 3.9, 3.9, M.NEGRO, 0, 0);
  sp.limb(ex, ey, x1, y1, 2.6, 2.3, D ? M.BONE : M.NEGRO, D ? 3 : 2.4); if (D) for (let i = 1; i < 6; i++) { const q = i / 6; sp.set(lerp(ex, x1, q), lerp(ey, y1, q) + 1, M.BONE, 1.4); }
  sp.limb(x0, y0, ex, ey, 4, 3.4, sl, D ? 2.8 : 2.4); if (calm) sp.limb(lerp(ex, x1, .62), lerp(ey, y1, .62), lerp(ex, x1, .8), lerp(ey, y1, .8), 2.9, 2.9, M.BONE, 5.4); else if (!D) sp.ell(ex, ey, 3, 3, M.GOLD, 3.4); sp.ell(x1, y1, 2.9, 2.9, D ? M.PALE : M.SKIN, 3.6);
}

// Guardia del demacrado: el brazo de cera se hincha en una mano enorme que hace de escudo
function waxShield(sp, x, g, k, f) {
  const X = x + lerp(10, 16, k), Y = g - 30, wax = (x0, y0, x1, y1, r0, r1, b) => { sp.limb(x0, y0, x1, y1, r0 + 1, r1 + 1, M.NEGRO, 0, 0); sp.limb(x0, y0, x1, y1, r0, r1, M.BONE, b, 2.6); };
  wax(x - 1, g - 40, X - 3, Y + 4, 3, 3.4, 2.6);
  const L = lerp(6, 14, k); for (const [i, l] of [[3, .5], [2, 1], [1, .9], [0, .62]]) wax(X - 5 + i * 3.6, Y - 3, X - 7 + i * 4.6 + (i & 1), Y - 5 - L * l, 2.1, 1.3, 3.2 - i * .3);
  sp.ell(X, Y + 1, 9.4, 9.4, M.NEGRO, 0, 0); wax(X - 5, Y + 3, X - 10, Y - 3, 1.9, 1.2, 3.4); sp.ell(X, Y + 1, 8.4, 8.4, M.BONE, 2.8, 2.8);
  for (const [i, l] of [[-6, 7], [-3, 11], [1, 8], [4, 13], [6, 6]]) for (let j = 0; j < l * k + (f + i & 1); j++) { sp.set(X + i, Y + 6 + j, M.BONE, 4.6 - j * .12); sp.set(X + i + 1, Y + 6 + j, M.BONE, 2.6); }
  for (let i = 0; i < 3; i++) sp.line(X - 3 + i * 3.6, Y - 5, X - 3 + i * 3, Y + 1, M.BONE, 1.6); // tendones
  for (const [i, j, l] of [[-6, -9, 5], [-2, -12, 7], [3, -10, 6], [7, -7, 5], [-4, 0, 4], [5, 1, 5]]) for (let q = 0; q < l * k; q++) { sp.set(X + i, Y + j + q, M.BONE, 6 - q * .25); if (q === l - 1) sp.set(X + i, Y + j + q + 1, M.BONE, 1.4); } // chorretones
}
// Guardia del padre bueno: de su mano se abre un arco de luz
function lightShield(sp, x, g, k, f) {
  for (let i = -28; i <= 28; i++) { const X = x + 10 + Math.sqrt(1 - (i / 30) ** 2) * 11 * k, Y = g - 37 + i; for (let j = 0; j < 4; j++) if (j < 2 || (i + j + f) % 3 === 0) sp.set(X - j, Y, M.GOLD, 7 - j * 1.1 - Math.abs(i) * .07, 0, 1, 1 - j * .2); }
}

// Hecho un ovillo: se pinta en coordenadas del cuerpo y la luz se calcula ya girada
function drawBall(D, k, live) {
  const P = live ? { W: 104, H: 96, AX: 52, AY: 88 } : PRIEST, sp = new Spr(P.W, P.H, P.AX, P.AY), R = 17, K = 14 / 17, cy = P.AY - R + 1, rot = k / 6 * Math.PI * 2 + .5, c = Math.cos(rot), s = Math.sin(rot), E = (x, y, a, b, r, q = r) => ((x - a) / r) ** 2 + ((y - b) / q) ** 2;
  const trim = D ? M.OCRE : M.GOLD, cape = D ? M.CAPA : M.BONE, skin = D ? M.PALE : M.SKIN;
  sp.area(P.AX - 21, cy - 21, P.AX + 21, cy + 21, (X, Y) => {
    const dx = X - P.AX, dy = Y - cy, x = (dx * c + dy * s) * K, y = (-dx * s + dy * c) * K, d = Math.hypot(x * 1.04, y * (y > 0 ? .98 : 1.08)) / 14 + (hash(Math.atan2(y, x) * 5 | 0, 3) - .5) * .05, u = dx / R, v = dy / R, n = Math.sqrt(Math.max(.05, 1 - u * u - v * v)), sh = lit(u, n, -v) * 2.4;
    const put = (m, b, e = 0) => [m, clamp(b + sh, .3, 7), clamp(u, -1, 1), n, e];
    const foot = E(x, y, 6, 12, 5, 2.8), head = E(x, y, 8, -5, 6.6);
    if (foot < 1) return put(D ? M.PALE : M.NEGRO, D ? 3 : 2);
    if (head < 1) { if (head > .78) return [M.NEGRO, 0, u, n]; if (y < -7 || x < 6) return D && y < -7.5 && x > 6 ? put(M.BONE, 3.2) : !D && x > 8 && y < -8 ? put(M.BONE, 4) : put(M.PELO, 1.4); if (D && Math.abs(x - 10.5) < 2 && Math.abs(y + 4.5) < 1.8 && !(Math.abs(x - 10.8) < 1 && Math.abs(y + 4.4) < .9)) return [M.NEGRO, .6, 0, 1]; if (Math.abs(x - 10.8) < 1 && Math.abs(y + 4.4) < 1) return D ? [M.GOLD, 7, 0, 1, 1] : [M.TAR, 1, 0, 1]; return put(skin, 3); }
    if (d > 1) return null; if (d > .92) return [M.NEGRO, 0, u, n];
    const in0 = E(x, y, 6, 4, 9, 8.5); if (in0 < 1) return in0 > .74 ? put(trim, 3.4) : put(M.NEGRO, 2);
    const fold = Math.sin(Math.atan2(y, x) * 7 + d * 5); return put(cape, (D ? 2.8 : 4) + (fold > .6 ? 1 : fold < -.6 ? -1.3 : 0));
  });
  sp.hand = [0, R]; return sp;
}

function drawShadow(i) { const w = 13 - i * 3, sp = new Spr(30, 11, 15, 5); for (let y = -4; y <= 4; y++) for (let x = -w; x <= w; x++) if ((x / w) ** 2 + (y / (w * .3)) ** 2 < 1 && (i < 1 || (x + y & 1))) sp.set(15 + x, 5 + y, M.NEGRO, 0, 0, 1, 0, 0); return sp; }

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
