'use strict';
// Cada material tiene DOS rampas de 8 tonos: [maldita, viva].
// Los sprites guardan (material, tono), nunca un color: el shader decide qué mundo se ve.
const M = {};
const RAMPS = [null];
function mat(name, cursed, alive) { M[name] = RAMPS.length; RAMPS.push([cursed, alive || cursed]); }

mat('GRASS',  '0b0912 17131f 272131 3b3345 584d5e', '0e2219 1b4628 37732f 78aa45 d0de74');
mat('DIRT',   '100b11 20171d 33272b 4a3a3b 685450', '22140f 40281a 644228 8a643e b89464');
mat('STONE',  '0d0c15 1d1c2a 333245 51506a 807f98', '2a2230 4c4250 74686c a09284 d4c6a6');
mat('ROOF',   '0b0a17 19172f 2a294a 43446a 6c7098', '2b1230 5a2038 96383a c9603f f0a060');
mat('WOOD',   '0d070b 1d1217 332125 4e3634 755649', '2a140e 522c18 85502a b98045 e6bb7c');
mat('PLASTER','191520 322b39 51475a 766a74 a39794', '5a4038 9a7860 d0b088 ecd8ae fff4d4');
mat('CASSOCK','08070e 141320 242437 3d425c 7380a0');
mat('BONE',   '3a2c34 6e5a58 a8967e ddd0ae fff8e0');
mat('GOLD',   '3c1c10 7c4214 c88420 f6c850 fff6c0');
mat('CRIM',   '1c040c 4a0a18 8c1424 cc2c30 f46a50');
mat('SKIN',   '3c2028 7a4a48 b88070 e0b498 f8dcc0');
mat('VEIN',   '17040e 3c0616 7c0b1f d01c2e ff6a4c', '1d2a14 34501f 4f7a2c 86a840 d8d870');
mat('WAX',    '2a202c 574650 8f7a78 c6b2a0 f0e6cc', '5a3020 a0643c dca060 f8d490 fffadc');
mat('FIRE',   '5a0418 b01020 f03028 ff8050 ffe0c0', 'a04810 e88820 ffc840 fff090 fffff0');
mat('GLASS1', '30040f 700a1c c01a28 f84838 ffb080', '0c1c58 1c4a9c 2f86d8 6cc8f4 e0ffff');
mat('GLASS2', '26030d 5a0818 a01222 e03430 ff8c60', '6a3408 b86c10 f0ac28 ffdc68 fffbd0');
mat('GLASS3', '1c030b 48061a 84102a c02838 f06850', '0c4030 1a7848 3cb464 90e090 e8ffd0');
mat('WATER',  '05030a 0a0612 150b1c 2a1226 5a2030', '071a30 0e3558 1c6088 48a0b8 b8f0e8');
mat('SIGIL',  '28040e 6c0818 c41426 ff4030 ffc090', '6a3408 b86c10 f0ac28 ffdc68 fffbd0');
mat('FLOWER1','a07060 d0a080 f0d8b0 fff4e0 ffffff');
mat('FLOWER2','501c58 8c3490 d060b8 f8a0d0 ffe0f0');
mat('FLOWER3','702008 c04810 f08820 ffc850 fff4b0');
mat('LEAF',   '123020 22582c 448838 84b848 dce880');
mat('BARK',   '09070f 16121f 282233 41394e 675e74', '24140f 46291a 6f4729 9c6e42 cfa26e');
mat('PINE',   '07090f 0e121d 182030 273346 455468', '0c2018 163c26 28603a 4a8a48 90bc60');
mat('IRON',   '0a0a12 1a1b28 30334a 585d78 9aa0b8');
mat('TAR',    '030207 0a0811 15111f 292138 6a5c84');
mat('WHEAT',  '150f19 2b2030 483743 6b5757 958270', '4a2c10 8a5a1c c89430 f0c850 fff2a0');
mat('WINDOW', '060309 12060e 280a16 4c101c 901e28', '8a4410 d07c20 f8b840 ffe080 fffbd0');
mat('HAIR',   '2c2c38 585a68 8f929e c8ccd2 f6f8f6');
mat('FAR1',   '1a0f26 24142f 301a38 42203f 5a2a46', '3a5a86 5a80a0 88a8b8 b8ccc8 e8ecd8');
mat('FAR2',   '0f0a1a 160e22 1f132b 2c1932 40203a', '1c4048 2c5c54 487c60 78a070 b8c888');
// Solo existen donde hay vida: brotan al paso de la luz.
const ALIVE_ONLY = [M.FLOWER1, M.FLOWER2, M.FLOWER3, M.LEAF];

mat('PALE',   '241c2c 54424f 8d7672 bda595 dfccb6');
mat('BROWN',  '120b0f 291918 482f26 6c4936 946b4d');
mat('PURP',   '180926 35144a 5f277a 8f46a6 c084d0');
mat('MARK',   '17040e 3c0616 7c0b1f d01c2e ff6a4c', '2a140e 522c18 7a4826 85502a 8e582e'); // sangre: antes no estaba
mat('BLUE',   '141a38 24386c 3c62a0 6a9ad0 b4dcf0');
mat('OLIVE',  '1c2412 3a4a20 607632 94a850 d0d888');
mat('NEGRO',  '050409 14111d 272234 423a55 70688c');
mat('CAPA',   '10060f 2e1528 552a48 80446c b474a0');
mat('OCRE',   '24120c 5a3018 94602e c08a48 e6bc78');
mat('PELO',   '0c080c 1e1518 362629 54403e 7c6258');
mat('CARNE',  '060208 1c0710 3c0e18 6a1c20 a84a38');
mat('SANGRE', '0e0105 34030e 780816 ba1820 ff8c78');

// Textura LUT: 8 tonos x 64 materiales x 2 mundos (apilados en vertical).
function paletteTexture() {
  const out = new Uint8Array(8 * 128 * 4);
  RAMPS.forEach((r, m) => r && r.forEach((ramp, world) => {
    const k = ramp.split(' ').map(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)));
    for (let s = 0; s < 8; s++) {
      const t = s / 7 * (k.length - 1), i = Math.min(k.length - 2, t | 0), f = t - i;
      const o = ((world * 64 + m) * 8 + s) * 4;
      for (let c = 0; c < 3; c++) out[o + c] = Math.round(k[i][c] + (k[i + 1][c] - k[i][c]) * f);
      out[o + 3] = 255;
    }
  }));
  return out;
}
