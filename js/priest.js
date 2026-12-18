'use strict';
// El sacerdote. Dos vistas: E (perfil, se refleja para ir a la izquierda) y S (de frente, en reposo).
const PRIEST = { W: 46, H: 68, AX: 23, AY: 63, WALK: 8, IDLE: 4,
  hand: { S: [-13, 28], E: [12, 27] } };

function drawPriest(dir, f, walking) {
  const P = PRIEST, sp = new Spr(P.W, P.H, P.AX, P.AY), cx = P.AX, g = P.AY;
  const a = f / (walking ? P.WALK : P.IDLE) * Math.PI * 2, sw = walking ? Math.sin(a) : Math.sin(a) * .25;
  const bob = walking ? -Math.round(Math.abs(Math.cos(a)) * 1.4) : (f === 1 || f === 2 ? 1 : 0);
  const E = dir === 'E', S = dir === 'S', Y = y => g + y + bob;

  // botas
  const st = walking ? Math.sin(a) : 0;
  if (E) { sp.ell(cx - 1 + st * 6, g - 2 - Math.max(0, Math.cos(a)) * (walking ? 2 : 0), 3.6, 2.2, M.TAR, 2); sp.ell(cx + 1 - st * 6, g - 2 - Math.max(0, -Math.cos(a)) * (walking ? 2 : 0), 3.6, 2.2, M.TAR, 3); }
  else { sp.ell(cx - 4, g - 2 - Math.max(0, st) * 2.5, 2.6, 2.4, M.TAR, 3); sp.ell(cx + 4, g - 2 - Math.max(0, -st) * 2.5, 2.6, 2.4, M.TAR, 3); }

  // sotana
  const top = -35, hem = -3;
  for (let y = top; y <= hem; y++) {
    const t = (y - top) / (hem - top);
    const w = E ? 4.6 + t * 2.6 + t * t * 2.6 : 5.4 + t * 2.8 + t * t * 3;
    const c = cx + (E ? -t * t * (walking ? 2.4 : .6) + sw * t * 1.3 : sw * t * t * 1.5);
    for (let x = Math.ceil(c - w); x <= c + w; x++) {
      const u = (x - c) / w, col = Math.round(x - c);
      if (y > hem - 1 - hash(col, 5, 2) * 4.5 - (E && u < -.5 ? -1 : 0) + Math.sin(a + u * 3) * (walking ? 1 : 0)) continue;
      const fold = Math.sin(u * 6.5 + 1 + sw * t * 1.8);
      const nx = clamp(u * .8 + Math.cos(u * 6.5 + 1) * .3 * t, -1, 1);
      let s = 2.5 - u * 1.5 + fold * 1.25 * smooth(.2, .8, t) - t * .3;
      if (u < -.82) s += 1.3; if (u > .7) s -= 1;
      let m = M.CASSOCK;
      if (fold < -.72 && t > .55 && u > -.6) { m = M.CRIM; s = 1.3 + (1 - t) * 1.2; } // forro rojo entre los pliegues
      sp.set(x, Y(y), m, s, nx, Math.sqrt(1 - nx * nx));
    }
  }
  // botonadura
  if (S) for (let y = -25; y < -6; y += 3) sp.set(cx + Math.round(sw * .6), Y(y), M.CRIM, 4.6);
  // fajín
  for (let y = -21; y <= -19; y++) for (let x = -7; x <= 7; x++) { const u = x / 7; if (Math.abs(x) <= (E ? 5 : 6.6)) sp.set(cx + x, Y(y), M.CRIM, 4 - u * 1.4 - (y + 21) * .8, u * .8, .6); }
  if (!E) { const d = 5; for (let y = -18; y < -8; y++) for (let x = 0; x < 3; x++) sp.set(cx + d + x + Math.round(sw * (y + 18) * .14), Y(y), M.CRIM, 3.8 - x * .8 + (y > -10 ? -1 : 0)); }
  // estola de hueso con cruces
  const stole = (bx, y0, y1, w, lag) => {
    for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0), x0 = Math.round(bx + lag * t * t * 2);
      for (let x = 0; x < w; x++) sp.set(x0 + x, Y(y), y > y1 - 2 ? M.GOLD : M.BONE, (y > y1 - 2 ? 4 : 5.6) - x * .8 - (hash(y >> 1, x, 4) > .75 ? 1 : 0), -.2 + x * .2, .9); }
    const c = Math.round(bx + lag) + (w >> 1), y = y1 - 6;
    for (const [i, j] of [[0, 0], [0, -1], [0, 1], [0, 2], [-1, 0], [1, 0]]) sp.set(c + i, Y(y + j), M.CRIM, 3.2);
  };
  if (S) { stole(cx - 5, -32, -8, 3, sw); stole(cx + 3, -32, -9, 3, sw); }
  if (E) stole(cx + 1, -32, -9, 3, sw * .8 - (walking ? 1 : 0));
  // esclavina (capa corta) con ribete carmesí
  for (let y = -36; y <= -27; y++) { const t = (y + 36) / 9, w = (E ? 4.2 : 4.8) + t * (E ? 3 : 4.6);
    for (let x = Math.ceil(-w); x <= w; x++) { const u = x / w, edge = y + Math.abs(u) * 1.6 > -28.4; if (S && Math.abs(x) < 1.2 + t * 1.6) continue;
      if (y + Math.abs(u) * 1.6 > -26.6) continue;
      sp.set(cx + x, Y(y), edge ? M.CRIM : M.CASSOCK, edge ? 4 - u * 1.5 : 3.6 - u * 1.9 - t * .6, u * .8, .55); } }
  // brazos
  const [hx, hy] = P.hand[dir];
  if (S) {
    const k = -1;
    sp.limb(cx + k * 7, Y(-31), cx + k * 10, Y(-26), 2.6, 2.8, M.CASSOCK, 2.4, 2.6);
    sp.limb(cx + k * 10, Y(-26), cx + hx - k, Y(-hy), 2.4, 2.7, M.CASSOCK, 2.8, 2.6);
    sp.set(cx + hx - k * 2, Y(-hy + 3), M.CRIM, 3.5); sp.set(cx + hx - k, Y(-hy + 3), M.CRIM, 3);
    sp.ell(cx + hx, Y(-hy), 1.8, 1.8, M.SKIN, 4);
    { // libro contra el pecho
      sp.limb(cx + 7, Y(-31), cx + 9, Y(-24), 2.6, 2.6, M.CASSOCK, 2, 2.4);
      sp.area(cx + 2, Y(-28), cx + 8, Y(-20), (x, y) => { const i = x - cx - 2, j = y - Y(-28); return i === 6 ? [M.BONE, 4.5] : j === 8 ? [M.BONE, 3.4] : [M.CRIM, 3.6 - i * .25 - j * .12, -.1, .95]; });
      sp.line(cx + 4, Y(-27), cx + 4, Y(-22), M.GOLD, 5); sp.line(cx + 3, Y(-25), cx + 5, Y(-25), M.GOLD, 5);
      sp.limb(cx + 9, Y(-23), cx + 6, Y(-21), 1.7, 1.4, M.SKIN, 3.6);
    }
  } else {
    sp.limb(cx, Y(-31), cx + 5, Y(-27), 2.8, 2.6, M.CASSOCK, 3, 2.6);
    sp.limb(cx + 5, Y(-27), cx + hx - 1, Y(-hy), 2.5, 2.6, M.CASSOCK, 3.2, 2.6);
    sp.set(cx + hx - 2, Y(-hy + 3), M.CRIM, 3.4); sp.ell(cx + hx, Y(-hy), 1.8, 1.8, M.SKIN, 4);
  }
  // cabeza
  const hdx = E ? 1 : 0;
  {
    sp.ell(cx + hdx, Y(-39), 4.6, 5, M.SKIN, 3, 2);
    if (E) { for (let y = -42; y < -35; y++) sp.line(cx - 4, Y(y), cx - 2 + (y > -39 ? 1 : 0), Y(y), M.HAIR, 2.6); sp.set(cx + 6, Y(-38), M.SKIN, 4.6); sp.set(cx + 6, Y(-37), M.SKIN, 3.6); }
    // barba de plata, en punta
    for (let y = -37; y <= -29; y++) { const t = (y + 37) / 8, w = (E ? 3.2 : 4.3) * (1 - t * t * .9), c = cx + (E ? 3 - t : 0) + sw * t * .6;
      for (let x = Math.ceil(c - w); x <= c + w; x++) { const u = (x - c) / (w || 1); if (!E && y === -36 && Math.abs(x - cx) < 2) { sp.set(x, Y(y), M.SKIN, 1.2); continue; }
        sp.set(x, Y(y), M.HAIR, 4.8 - u * 1.6 - t * 1.1 - ((x + y) % 3 === 0 ? 1 : 0), u * .7, .7); } }
    // sombra del ala y ojos que arden
    for (let y = -43; y <= -40; y++) for (let x = -5; x <= 6; x++) sp.add(cx + x, Y(y), -2.4);
    if (S) { sp.set(cx - 2, Y(-39), M.GOLD, 6.5, 0, 1, .85); sp.set(cx + 2, Y(-39), M.GOLD, 6.5, 0, 1, .85); } else sp.set(cx + 4, Y(-39), M.GOLD, 6.5, 0, 1, .85);
  }
  // teja (saturno) de ala ancha
  sp.area(cx - 14, Y(-48), cx + 15, Y(-39), (x, y) => {
    const u = (x - cx - hdx * .5) / (E ? 12 : 13), yy = y - Y(-43.6) - Math.abs(u * u) * -1.3, v = yy / 3.5, d = u * u + v * v;
    if (d > 1) return null;
    if (v > .58) return [M.CRIM, 2.1 - u * 1.3, u * .5, .8];
    const rim = d > .74;
    return [M.CASSOCK, (rim ? 5.3 : 3.5) - u * 1.5 - (v > 0 ? .4 : 0), u * .3, .35];
  });
  sp.ell(cx + hdx * .5, Y(-47), 6.2, 5, M.CASSOCK, 3.2, 3);
  for (let x = -6; x <= 6; x++) { const u = x / 6.2; sp.set(cx + x + hdx * .5, Y(-45 + (1 - u * u) * 1.3), M.CRIM, 4.2 - u * 1.8); sp.set(cx + x + hdx * .5, Y(-44 + (1 - u * u) * 1.3), M.CRIM, 2.8 - u * 1.4); }
  sp.outline(1.1);
  // halo roto: le falta un trozo, y sangra luz
  const hb = Math.round(Math.sin(a + 1) * (walking ? .6 : .5));
  for (let i = 0; i < 120; i++) {
    const q = i / 120 * Math.PI * 2, gap = E ? 5.5 : .35; let dq = Math.abs(q - gap); dq = Math.min(dq, Math.PI * 2 - dq);
    if (dq < .42 || Math.abs(q - gap - .8) < .07) continue;
    const X = cx + Math.cos(q) * 10.5, Yy = Y(-56) + hb + Math.sin(q) * 3 + Math.cos(q) * -1;
    if (Math.sin(q) < -.1 && sp.at(Math.round(X), Math.round(Yy))) continue;
    sp.set(X, Yy, M.GOLD, Math.sin(q) > 0 ? 6.6 : 4.8, 0, .4, Math.sin(q) > 0 ? .85 : .55);
  }
  const gx = E ? 8 : 12; sp.set(cx + gx, Y(-59) - hb, M.GOLD, 6, 0, .4, .8); sp.set(cx + gx + 1, Y(-58) - hb, M.GOLD, 5, 0, .4, .7);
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
