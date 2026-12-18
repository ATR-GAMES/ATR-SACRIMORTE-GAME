'use strict';
// Logo: letras de hierro rojo; la I es un cirio (lo único dorado) y la T una cruz invertida.
function drawLogo(cv) {
  const H = 78, T = 12, B = 54, GLYPH = {
    S: [26, [[22, 17, 1], [18, 12, 2.6], [9, 12, 3], [4, 19, 3.4], [9, 28, 3.6], [17, 35, 3.8], [21, 44, 3.4], [15, 53, 3], [7, 53, 2.4], [2, 47, .8]]],
    A: [32, [[1, 57, .7], [7, 48, 2.2], [17, 9, 2.4]], [[15, 6, .7], [18, 14, 3.4], [25, 48, 3.8], [31, 57, .8]], [[6, 38, .8], [14, 36, 1.8], [25, 39, 1]]],
    C: [27, [[25, 19, .8], [20, 12, 2.4], [11, 13, 3], [4, 24, 3.8], [4, 40, 3.8], [11, 52, 3], [20, 53, 2.4], [26, 46, .7]]],
    R: [30, [[2, 9, .8], [6, 14, 3.4], [6, 48, 3.6], [3, 58, .8]], [[5, 13, 2], [16, 11, 2.6], [22, 20, 3.4], [16, 30, 2.4], [7, 32, 1.4]], [[12, 31, 1.6], [20, 43, 3.4], [29, 58, .7]]],
    M: [39, [[2, 58, .7], [5, 46, 3], [6, 14, 3.2], [2, 8, .7]], [[6, 12, 1.6], [14, 26, 3], [19, 42, 1.2]], [[19, 42, 1.2], [25, 24, 2], [32, 11, 1.8]], [[35, 7, .7], [32, 14, 3.4], [33, 46, 3.6], [38, 58, .7]]],
    O: [31, [[15, 8, .8], [9, 13, 2.8], [4, 25, 3.8], [4, 40, 3.8], [10, 52, 2.8], [16, 57, .8]], [[14, 9, .8], [21, 13, 2.6], [26, 25, 3.6], [26, 40, 3.6], [21, 51, 2.6], [15, 57, .8]]],
    E: [26, [[2, 9, .8], [6, 14, 3.4], [6, 48, 3.6], [3, 57, .8]], [[5, 12, 2.2], [16, 12, 2.4], [24, 8, .7]], [[6, 32, 1.6], [14, 31, 2.2], [20, 28, .7]], [[5, 52, 2.4], [17, 52, 2.8], [25, 45, .7]]]
  };
  const word = 'SACRIMORTE', W = 324, sp = new Spr(W, H, 0, H), r = RNG(13); let x = 10;
  for (const ch of word) {
    if (ch === 'I') { // cirio
      sp.area(x + 1, 22, x + 11, B + 3, (X, Y) => { const u = (X - x - 6) / 5.2; if (Math.abs(u) > 1 || Y < 23 + Math.abs(u) * 2) return null; return [M.GOLD, 5.4 - u * 1.7 - (Y - 22) / 34 + (hash(X, 2, 3) > .6 && Y < 30 + hash(X, 5) * 18 ? 1 : 0)]; });
      for (const [a, b] of [[1, 36], [4, 29], [10, 41]]) sp.ell(x + a, b, 1.7, 2.4, M.GOLD, 5.2);
      sp.ell(x + 6, B + 3, 10, 3, M.GOLD, 3.6); sp.line(x + 6, 19, x + 6, 22, M.TAR, 1);
      for (let j = 0; j < 17; j++) { const t = j / 17, w = 4.1 * Math.sin(Math.min(1, t * .78 + .22) * Math.PI) ** .8; for (let i = -Math.floor(w); i <= w; i++) sp.set(x + 6 + i + Math.sin(t * 4) * 1.1, 20 - j, M.GOLD, 7.4 - Math.abs(i) * .9 - t * 2.4, 0, 1, 1); }
      x += 19; continue;
    }
    if (ch === 'T') { // cruz invertida, sangrando
      sp.limb(x + 13, 3, x + 13, 66, 3.4, 3.6, M.CRIM, 4.2, 2.4); sp.limb(x + 1, 46, x + 25, 46, 3, 3, M.CRIM, 4.4, 2.4);
      sp.ell(x + 13, 4, 4.6, 3, M.CRIM, 4.6); sp.ell(x + 1, 46, 2.6, 4.6, M.CRIM, 4.6); sp.ell(x + 25, 46, 2.6, 4.6, M.CRIM, 3.8); sp.limb(x + 13, 64, x + 13, 74, 2.6, .5, M.CRIM, 4);
      for (const [a, l] of [[3, 12], [8, 7], [21, 16]]) { sp.line(x + a, 48, x + a, 48 + l, M.CRIM, 4.4); sp.ell(x + a, 49 + l, 1.3, 1.8, M.CRIM, 5); } x += 31; continue;
    }
    const [w, ...strokes] = GLYPH[ch]; for (const s of strokes) for (let i = 1; i < s.length; i++) sp.limb(x + s[i - 1][0], s[i - 1][1], x + s[i][0], s[i][1], s[i - 1][2], s[i][2], M.CRIM, 4, 2.4); x += w + 2;
  }
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) if (sp.at(X, y) === M.CRIM) { if (vnoise(X / 3, y / 2, 5) > .78) sp.add(X, y, -1.6); sp.add(X, y, (30 - y) / 26); } // metal picado
  sp.outline(1.4);
  const A = new Uint8Array(W * H * 4), N = new Uint8Array(W * H * 4), pal = paletteTexture(); sp.bake(A, N, W, 0, 0); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), im = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const o = (y * W + X) * 4; if (A[o + 3]) { const p = (A[o] * 8 + A[o + 1] / 36) * 4; im.data.set([pal[p], pal[p + 1], pal[p + 2], 255], o); } else { let near = 0; for (let j = -2; j < 2; j++) for (let i = -1; i < 2; i++) if (sp.at(X + i, y + j)) near = 1; if (near) im.data.set([8, 3, 10, 255], o); } }
  c.putImageData(im, 0, 0);
}
