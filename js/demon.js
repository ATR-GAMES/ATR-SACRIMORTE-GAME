'use strict';
// ---------- El demonio: obispo del infierno ----------
// Cráneo de cabra con un solo ojo (el mismo que luego vigila desde el cielo), cuernos que son un candelabro de almas
// apagadas, capa pluvial que se abre en alas y un costillar que se abre como un horno.
// No hay fotogramas: es un esqueleto con muelles que se dibuja en vivo, a 16 imágenes por segundo, en su hueco del atlas.
const DEMON = { W: 348, H: 306, AX: 174, AY: 300, FPS: 16 };
// Pose base y variaciones. Manos en coordenadas reflejadas: x hacia fuera, ángulo 0 = hacia fuera, 1.57 = arriba.
// sh hombros, hip cintura, lean inclinarse, yaw girarse (-1 izquierda), h* cabeza, l*/r* manos (c cerrar, p señalar), chest costillas abiertas
const DPOSE = {
  base: { sh: 150, hip: 88, lean: 0, yaw: -.6, hx: -4, hz: 42, roll: 0, jaw: .04, lid: .72, gx: -.75, gy: -.45, wing: .06, flap: 0, lx: 64, lz: 50, la: -1.5, lc: .3, lp: 0, rx: 66, rz: 54, ra: -1.5, rc: .35, rp: 0, chest: .08, glow: .4, fire: 1, flare: 0, drag: 0, air: 0, lg: 0, rg: 0 },
  above: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 0, rg: 0, sh: -40, hip: -100, hz: 34, hx: 0, yaw: 0, lid: 0, gx: 0, gy: 0, fire: .25, glow: .1, air: 1, wing: .12 },
  reach1: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: .5, rg: 0, sh: -36, hip: -96, hz: 34, hx: 0, yaw: 0, lid: 0, gx: 0, gy: 0, fire: .25, glow: .1, air: 1, wing: .12 },
  grip1: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 1, rg: 0, sh: -36, hip: -96, hz: 34, hx: 0, yaw: 0, lid: 0, gx: 0, gy: 0, fire: .25, glow: .1, air: 1, wing: .12 },
  reach2: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 1, rg: .5, sh: -24, hip: -84, hz: 34, hx: 0, yaw: 0, lid: 0, gx: 0, gy: 0, fire: .25, glow: .1, air: 1, wing: .12 },
  grip2: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 1, rg: 1, sh: -24, hip: -84, hz: 34, hx: 0, yaw: 0, lid: 0, gx: 0, gy: 0, fire: .25, glow: .1, air: 1, wing: .12 },
  peek: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 1, rg: 1, sh: 158, hz: 28, hx: 0, yaw: 0, lid: 0, gx: 0, gy: 0, fire: .35, glow: .1, air: 1, wing: .25 },
  open: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 1, rg: 1, sh: 158, hz: 28, hx: 0, yaw: 0, lid: 1, gx: 0, gy: 0, fire: .9, glow: .3, air: 1, wing: .25 },
  hunt: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 1, rg: 1, sh: 156, hz: 25, hx: -9, yaw: -.5, roll: -.16, lid: .7, gx: -1, gy: -.8, fire: .9, glow: .3, air: 1, wing: .25 },
  roar0: { lx: 39, lz: 130, la: -1.3, lc: .5, rx: 50, rz: 138, ra: -1.3, rc: .5, lg: 1, rg: 1, sh: 160, hz: 34, hx: 0, yaw: .1, roll: .14, lid: 1, gx: 0, gy: -.2, jaw: 1, fire: 1.5, glow: .8, chest: .5, air: 1, wing: .3 },
  dive: { sh: 152, hip: 96, yaw: -.1, hx: 0, hz: 28, gx: 0, gy: -1, jaw: .5, lid: .9, wing: .3, flap: 1.2, lx: 46, lz: 70, la: -1.2, lc: .1, rx: 50, rz: 62, ra: -1.2, rc: .1, drag: 1, air: 1, fire: 1.4 },
  brake: { sh: 158, hip: 98, yaw: -.1, hx: 0, hz: 38, gx: 0, gy: -1, jaw: .7, lid: 1, wing: 1, flap: 1, lx: 104, lz: 158, la: .5, lc: .1, rx: 104, rz: 152, ra: .5, rc: .1, drag: .3, air: .7, chest: .5, fire: 1.4 },
  land: { sh: 88, hip: 46, hx: -8, hz: 20, roll: -.1, gy: -.9, jaw: .1, lid: .35, wing: .8, flap: -.9, lx: 66, lz: 9, la: .1, lc: .1, rx: 70, rz: 9, ra: .1, rc: .1, flare: 1.2, fire: .5 },
  loom0: { sh: 96, hip: 52, hx: -14, hz: 24, lid: .8, jaw: .15, wing: .45, flap: .3, lx: 70, lz: 9, la: .1, lc: .5, rx: 72, rz: 9, ra: .1, rc: .5, flare: .8, fire: .7 },
  reveal: { sh: 160, hip: 94, yaw: -.35, hx: 0, hz: 48, roll: .08, gy: -.1, jaw: 1, lid: 1, wing: 1, flap: .5, lx: 106, lz: 136, la: .35, lc: .15, rx: 106, rz: 130, ra: .35, rc: .15, chest: .75, glow: 1, fire: 1.6, flare: .3 },
  point: { lean: -9, hx: -10, hz: 39, roll: -.05, lx: 112, lz: 136, la: -.1, lc: .95, lp: 1, rx: 62, rz: 60, ra: -1.3, rc: .7, wing: .16 },
  scorn: { lean: 4, hx: 2, hz: 44, roll: .2, lid: .42, lx: 98, lz: 122, la: .75, lc: .12, rx: 96, rz: 118, ra: .75, rc: .12, wing: .3, flap: .2 },
  crush: { lean: -6, hx: -12, hz: 37, roll: -.1, lid: .9, lx: 84, lz: 150, la: 1.5, lc: 1, rx: 64, rz: 56, rc: .7, wing: .2, glow: .7 },
  sky: { sh: 156, yaw: -.2, hx: 4, hz: 46, roll: .12, gx: .2, gy: 1, lx: 92, lz: 104, la: .3, lc: .3, rx: 70, rz: 236, ra: 1.5, rc: .05, wing: .5, flap: .3, chest: .35, glow: .8, fire: 1.5 },
  skyShut: { sh: 150, yaw: -.4, hx: -2, hz: 41, gx: -.2, gy: .6, lx: 92, lz: 100, la: .3, lc: .6, rx: 70, rz: 214, ra: 1.5, rc: 1, wing: .5, flap: -.1, chest: .45, glow: .9, fire: 1.5 },
  claws: { lean: -8, hx: -10, hz: 38, lx: 110, lz: 142, la: .05, lc: .35, rx: 100, rz: 150, ra: .4, rc: .35, wing: .62, flap: .2, chest: .6, glow: 1, fire: 1.6, lid: .95 },
  offer: { sh: 156, hx: 0, hz: 46, roll: .06, lx: 110, lz: 170, la: .9, lc: .05, rx: 110, rz: 170, ra: .9, rc: .05, wing: .85, flap: .4, chest: 1, glow: 1.2, fire: 1.7, lid: 1 },
  coil: { sh: 118, hip: 66, hx: -6, hz: 20, lid: .05, jaw: 0, lx: 34, lz: 112, la: 2.2, lc: 1, rx: 34, rz: 106, ra: 2.2, rc: 1, wing: .38, flap: -.4, chest: 0, glow: 1.2, fire: .4 },
  burst: { sh: 164, hip: 96, yaw: -.15, hx: 2, hz: 52, roll: .05, gx: 0, gy: .1, jaw: 1, lid: 1, lx: 118, lz: 188, la: .9, lc: 0, rx: 118, rz: 188, ra: .9, rc: 0, wing: 1, flap: .9, chest: 1, glow: 1.6, fire: 2, flare: 1 },
  loom: { sh: 126, hip: 80, lean: -30, yaw: -.9, hx: -24, hz: 20, roll: -.12, gx: -.9, gy: -.5, lid: .6, lx: 122, lz: 92, la: -.15, lc: .95, lp: 1, rx: 56, rz: 40, rc: .6, wing: .22, flap: .2, glow: .5 },
  crouch: { sh: 100, hip: 54, yaw: 0, hx: 0, hz: 28, gx: 0, gy: 1, lx: 70, lz: 30, la: -.6, rx: 70, rz: 30, ra: -.6, wing: .95, flap: 1.2, flare: .8 },
  beat: { sh: 162, hip: 100, yaw: 0, hx: 0, hz: 46, gx: 0, gy: 1, lx: 66, lz: 76, la: -1.2, rx: 66, rz: 76, ra: -1.2, wing: 1, flap: -1.1, air: 1, drag: -.6 },
  lift: { sh: 158, hip: 98, yaw: 0, hx: 0, hz: 44, gx: 0, gy: 1, lx: 60, lz: 84, la: -1.2, rx: 60, rz: 84, ra: -1.2, wing: .9, flap: 1.1, air: 1, drag: -.4 },
  gather: { sh: 104, hip: 56, yaw: -.1, hx: 0, hz: 12, gx: 0, gy: -.6, lid: .5, jaw: .15, lx: 44, lz: 96, la: 2, lc: 1, rx: 44, rz: 92, ra: 2, rc: 1, wing: .5, flap: -.7, chest: .5, glow: 1.5, fire: .3, flare: .6 },
  rocket: { sh: 158, hip: 100, yaw: 0, hx: 0, hz: 34, gx: 0, gy: 1, lid: 1, jaw: .6, lx: 36, lz: 246, la: 1.7, lc: .1, rx: 36, rz: 246, ra: 1.7, rc: .1, wing: .06, air: 1, drag: -1.2, chest: .5, glow: 1.4, fire: 2 },
  smash: { sh: 160, hip: 98, yaw: 0, hx: 0, hz: 42, gx: 0, gy: .2, lid: 1, jaw: 1, lx: 118, lz: 206, la: .8, lc: 0, rx: 118, rz: 206, ra: .8, rc: 0, wing: 1, flap: .9, air: 1, drag: -.5, chest: 1, glow: 1.6, fire: 2 },
  leave: { sh: 156, hip: 100, yaw: 0, hx: 0, hz: 40, gx: 0, gy: -.6, lx: 40, lz: 90, rx: 40, rz: 90, wing: .12, flap: .2, air: 1, drag: -1 }
};
for (const k in DPOSE) if (k !== 'base') DPOSE[k] = { ...DPOSE.base, ...DPOSE[k] };
const DSPEED = { wing: .72, flap: .8, jaw: 2, lid: 2.6, gx: 2.2, gy: 2.2, hx: 1.15, hz: 1.1, roll: .9, lc: 1.5, rc: 1.5, flare: .7, drag: .8, rx: .92, rz: .92 };

class Demon {
  constructor() { this.q = { ...DPOSE.above }; this.v = {}; for (const k in this.q) this.v[k] = 0; this.to = DPOSE.above; this.w = 9; this.t = 0; this.talk = 0; this.jit = 0; this.swing = 0; this.sv = 0; this.bl = 3; this.acc = 1; this.split = false; this.sp = new Ink(); this.fr = new Ink(); }
  go(name, w = 9) { this.to = DPOSE[name]; this.w = w; this.name = name; return this; }
  snap(name) { this.go(name); Object.assign(this.q, this.to); for (const k in this.v) this.v[k] = 0; }
  update(dt) {
    this.t += dt; this.acc += dt; this.bl -= dt; if (this.bl < -.16) this.bl = 1.6 + Math.random() * 3.4; const q = this.q, v = this.v, x0 = q.lean + q.hx;
    for (let n = Math.ceil(dt / .012), h = dt / n; n--;) for (const k in q) { const w = this.w * (DSPEED[k] || 1); v[k] += ((this.to[k] - q[k]) * w * w - v[k] * w * 1.22) * h; q[k] += v[k] * h; } // algo menos que amortiguado: se pasa y vuelve
    this.sv += ((x0 - q.lean - q.hx) * 14 - this.swing * 60 - this.sv * 5) * dt; this.swing += this.sv * dt;
    if (this.acc < 1 / DEMON.FPS) return false; this.acc %= 1 / DEMON.FPS; return true;
  }
  // pose que se dibuja: la de los muelles más respiración, habla y temblor
  pose() {
    const q = { ...this.q }, t = this.t, calm = 1 - q.air * .6, b = Math.sin(t * 1.9), T = this.talk, sy = T ? Math.max(0, Math.sin(t * 17) * .6 + Math.sin(t * 11.3 + 1) * .5) * T : 0;
    q.sh += b * 2.2 * calm; q.hz += Math.sin(t * 1.9 - .7) * 1.5; q.hx += Math.sin(t * .83) * 1.6; q.roll += Math.sin(t * .83 - .6) * .03 + (T ? Math.sin(t * 3.1) * .05 : 0); q.hz -= sy * 2.5; q.jaw = clamp(q.jaw + sy * .62, 0, 1.1);
    for (const [k, p] of [['l', 0], ['r', 1.4]]) { q[k + 'x'] += Math.sin(t * 1.3 + p) * 2; q[k + 'z'] += Math.sin(t * 1.9 - 1 + p) * (q[k + 'z'] < 16 ? 0 : 2.4) + (T ? Math.sin(t * 4.3 + p) * 2.4 : 0); q[k + 'c'] = clamp(q[k + 'c'] + Math.sin(t * 2.3 + p) * .08); }
    q.wing = clamp(q.wing + b * .02, 0, 1.06); q.chest = clamp(q.chest + b * .05 + sy * .14, 0, 1.1); q.glow = clamp(q.glow + sy * .4 + Math.sin(t * 9) * .06, 0, 1.8); if (this.bl < 0 && q.lid > .3 && q.jaw < .6 && !this.jit) q.lid *= Math.abs(this.bl + .08) / .08 * .9; q.lid = clamp(q.lid); if (this.jit) { q.hx += (Math.random() - .5) * 5 * this.jit; q.hz += (Math.random() - .5) * 4 * this.jit; } return q;
  }
  draw() { this.p = this.pose(); this.fr.clear(); drawDemon(this.sp.clear(), this.split ? this.fr : this.sp, this.p, this.t, this.swing); this.sp.outline(1.5); if (this.split) this.fr.outline(1.5); return this; }
}

// Lienzo rápido: tubos y mallas cuya textura va pegada a la forma, para que no baile al moverse
let fM = 0, fS = 0, fE = 0, fX = 0;
class Ink extends Spr {
  constructor() { super(DEMON.W, DEMON.H, DEMON.AX, DEMON.AY); }
  clear() { this.m.fill(0); this.e.fill(0); return this; }
  px(x, y, m, s, nx = 0, ny = 1, e = 0) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.m[i] = m; this.s[i] = s; this.nx[i] = nx; this.ny[i] = ny; this.e[i] = e; }
  tube(x0, z0, x1, z1, r0, r1, m, s, k = 2.6, tex = 0, e = 0) {
    x0 += DEMON.AX; x1 += DEMON.AX; const y0 = DEMON.AY - z0, y1 = DEMON.AY - z1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, l = Math.sqrt(L), R = Math.max(r0, r1) + 1, X1 = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1) + R)), Y1 = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1) + R));
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Y1; y++) for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= X1; x++) {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), r = Math.max(.6, r0 + (r1 - r0) * t), a = x - x0 - dx * t, b = y - y0 - dy * t; if (a * a + b * b > r * r) continue;
      const c = l > 3 ? ((x - x0) * -dy + (y - y0) * dx) / l / r : 0, u = l > 3 ? clamp(-dy / l * c, -1, 1) : a / r, v = l > 3 ? clamp(dx / l * c, -1, 1) : b / r, n = Math.sqrt(Math.max(0, 1 - u * u - v * v)); let M0 = m, S0 = s + (u * -.6 + n * .2 - v * .65) * k;
      if (tex) { const f = vnoise(t * l / 9 + tex * 7, c * 2.6 + 9, tex); S0 += (f - .5) * 2.8 + (Math.sin(c * 5 + t * l * .12 + tex) > .6 ? -.9 : 0); if (f > .72) { M0 = M.TAR; S0 = 1.8 + n; } else if (f < .2) { M0 = M.CRIM; S0 = 2.6 + n; } }
      this.px(x, y, M0, S0, u, n, e); }
  }
  tri(a, b, c, sh) {
    const D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < .01) return; const X0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - .5)), X1 = Math.min(this.w - 1, Math.floor(Math.max(a[0], b[0], c[0]) + .5)), Y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - .5)), Y1 = Math.min(this.h - 1, Math.floor(Math.max(a[1], b[1], c[1]) + .5)), E = -.5 / Math.sqrt(Math.abs(D) + 1) - .01;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const p = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / D, q = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / D, r = 1 - p - q; if (p < E || q < E || r < E) continue; fE = 0; fX = 0; if (sh(a[2] * r + b[2] * p + c[2] * q, a[3] * r + b[3] * p + c[3] * q)) this.px(x, y, fM, fS, fX, .75, fE); }
  }
  mesh(nu, nv, pos, sh) { const P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, [x, z] = pos(u, v); P.push([DEMON.AX + x, DEMON.AY - z, u, v]); } const W = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * W + i; this.tri(P[o], P[o + 1], P[o + W], sh); this.tri(P[o + 1], P[o + W + 1], P[o + W], sh); } }
}

// Codo de un brazo de dos huesos: siempre por fuera
function elbow(x0, z0, x1, z1, A, B) { const dx = x1 - x0, dz = z1 - z0, d = clamp(Math.hypot(dx, dz), 8, A + B - .5), a = (A * A - B * B + d * d) / 2 / d, h = Math.sqrt(Math.max(0, A * A - a * a)), l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, p = [x0 + ux * a + uz * h, z0 + uz * a - ux * h], q = [x0 + ux * a - uz * h, z0 + uz * a + ux * h]; return p[0] * .6 - p[1] > q[0] * .6 - q[1] ? p : q; }

// Mano agarrada al borde roto de la cúpula. g: 0 escondida tras el techo, .5 dedos asomando, 1 doblados sobre el borde y clavados.
// Lo que queda tras el techo va en sp (el techo lo tapa); los dedos ya doblados, en fr, por delante.
const GRIP = { l: 39, r: 51, z: 330 };
function grab(sp, fr, x, k, g, t) {
  g = clamp(g); const out = g > .62 ? fr : sp, u = clamp(g * 2), b = smooth(.5, 1, g), F = [], mid = domeLip(x * k) - GRIP.z;
  for (let i = 0; i < 5; i++) { const th = i === 4, o = th ? -15 : (i - 1.5) * 6.6, X = x + o, zs = [-2, 0, 2].map(d => domeLip((X + d) * k) - GRIP.z).sort((a, c) => a - c), L = clamp(zs[1], mid - 9, mid + 9) - 5, l = th ? .62 : [.88, 1.06, 1, .8][i], f = th ? -3 : (i - 1.5) * 1.3, w = Math.sin(t * 7 + i * 1.1) * 2.2 * (1 - b), hid = (1 - u) * -58;
    const up = [[0, -8], [f * .4 + w * .3, 10 * l], [f + w * .7, 21 * l], [f * 1.5 + w, 30 * l]], dn = [[0, 1], [f * .2, 8 + Math.sin(t * 1.9 + i) * .5], [f * .8, -8 * l], [f * 1.3, -17 * l], [f * 1.2, -27 * l]]; up.push([f * 1.8 + w * 1.2, 40 * l]); F.push({ th, P: up.map((a, j) => [(X + lerp(a[0], dn[j][0], b)) * k, L + hid + lerp(a[1], dn[j][1], b)]) }); }
  if (b > .9) for (const { th, P } of F) { const e = P[4]; if (th) continue; fr.tube(e[0], e[1] + 3, e[0], e[1] + 1, 3.4, 2.6, M.TAR, .6); fr.tube(e[0], e[1], e[0] + k * 2, e[1] - 5, 1, .7, M.TAR, .6); fr.tube(e[0] + k * 2, e[1] - 5, e[0] - k, e[1] - 11, .7, .5, M.TAR, .6); } // yeso roto bajo las uñas
  { const W = [(x - 3) * k, mid - 5 + (1 - u) * -58 + lerp(-16, 17, b)]; out.tube(W[0] - 7, W[1] - 1, W[0] + 7, W[1] - 1, 7, 7, M.CARNE, 2); // dorso: nudillos y tendones que nacen de la muñeca
    for (const { th, P } of F) { const n = b > .5 ? P[1] : P[0]; out.tube(W[0] + (n[0] - W[0]) * .35, W[1], n[0], n[1], th ? 3.6 : 5, th ? 3.4 : 4.6, M.CARNE, 2.4); } for (const { th, P } of F) if (!th && b > .5) out.tube(W[0] + (P[1][0] - W[0]) * .4, W[1] + 3, P[1][0], P[1][1] + 1, 1, 1.3, M.CARNE, 4.4); }
  for (const { th, P } of F) { const r = th ? .85 : 1; out.tube(P[0][0], P[0][1], P[1][0], P[1][1], 3.6 * r, 4 * r, M.CARNE, 2.8); out.tube(P[1][0], P[1][1], P[2][0], P[2][1], 3.9 * r, 3 * r, M.CARNE, 3.7); out.tube(P[2][0], P[2][1], P[3][0], P[3][1], 3.2 * r, 2.4 * r, M.CARNE, 3.1); for (const q of [1, 2]) out.tube(P[q][0] - .8, P[q][1], P[q][0] + .8, P[q][1], 3.6 * r - q * .5, 3.6 * r - q * .5, M.CARNE, 4.8 - q * .3); out.tube(P[3][0], P[3][1], P[4][0], P[4][1], 2.3 * r, .6, M.BONE, 4.6); }
}
function drawDemon(sp, fr, p, t, swing) {
  const C = p.lean, yw = p.yaw, sh = p.sh, hip = p.hip, hy = C + p.hx + yw * 5, hz = sh + p.hz, flick = (i, f = 11) => Math.sin(t * f + i * 2.1) * .5 + Math.sin(t * f * 1.7 + i) * .5, wave = (a, b = 0) => Math.sin(t * a + b);
  const torsoX = z => lerp(C * .2, C, clamp((z - hip) / (sh - hip)));
  // --- alas: la capa pluvial, con varillas de murciélago
  for (const k of [-1, 1]) {
    const w = clamp(p.wing), W = smooth(0, 1, w), far = k * yw < 0 ? 1 : 1 - Math.abs(yw) * .12, root = [C + 20 * k, sh - 6], F = p.flap + wave(1.9, k * .3) * .05, wx = lerp(44, 82, W) * far, wr = [C + wx * k, sh + lerp(40, 48, W) + F * lerp(6, 34, W) + p.drag * 8 * (1 - W)], T = [];
    for (let i = 0; i < 5; i++) { const aS = [.62, .08, -.5, -1.02, -1.45][i] + F * [.34, .36, .34, .28, .2][i], lS = [84, 88, 96, 100, 96][i], sx = wr[0] + k * Math.cos(aS) * lS * far, sz = wr[1] + Math.sin(aS) * lS, dx = C * .4 + k * (66 - i * 11 + p.flare * 14 + wave(1.4, i * .8) * 2.5 - p.air * (10 - i)), dz = (p.air ? lerp(14 + (i & 1) * 5, 34 + i * 5, p.air) : 14 + (i & 1) * 5) + Math.max(0, p.drag) * (70 - i * 8); const tx = lerp(dx, sx, W), tz = lerp(dz, sz, W), bow = lerp(6, 11, W); T.push([tx, tz, (wr[0] + tx) / 2 + k * bow * (1 - W) + k * W * 3, (wr[1] + tz) / 2 + bow * W]); }
    const fin = (i, v) => { if (i > 4) { const a = [wr[0], wr[1]], m = [C + k * 24, sh - 4], b = [torsoX(hip) + k * 15, Math.max(8, hip - 20)]; const q = 1 - v; return [q * q * a[0] + 2 * q * v * m[0] + v * v * b[0], q * q * a[1] + 2 * q * v * m[1] + v * v * b[1]]; } const f = T[i], q = 1 - v; return [q * q * wr[0] + 2 * q * v * f[2] + v * v * f[0], q * q * wr[1] + 2 * q * v * f[3] + v * v * f[1]]; };
    for (let i = 4; i >= 0; i--) sp.mesh(6, 12, (u, v) => { const a = fin(i, v), b = fin(i + 1, v), s = Math.sin(u * Math.PI), pull = 1 - s * .2 * v * lerp(.5, 1, W), x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), rip = wave(5, v * 5 + i * 1.3 + u * 2) * v * v * (2 + Math.abs(p.drag) * 4); return [wr[0] + (x - wr[0]) * pull + rip * .6, wr[1] + (z - wr[1]) * pull + rip]; }, (u, v) => {
      const n = vnoise(u * 4 + i * 5 + 3, v * 9 + 5, 4 + i), ed = v + (hash(Math.floor(u * 11), i, 3) - .5) * .16; if (ed > .97 || v > .4 && n > .8 + (1 - v) * .25) return false; const s = Math.sin(u * Math.PI), fold = Math.sin(u * 15 + v * 3) * .6 * (1 - W * .5);
      fX = k * (u - .5) * .9; if (v > .86 && ed > .9) { fM = M.OCRE; fS = 2 + fold; return true; } fM = W < .35 && n < .34 ? M.PURP : M.CAPA; fS = 1.1 + s * 1.1 + fold + (vnoise(u * 13 + i * 9, v * 26, 6) - .5) * 1.3 + (1 - v) * .7 + (Math.abs(n - .5) < .035 ? 1.1 : 0); return true; });
    for (let i = 0; i < 5; i++) { let a = fin(i, 0); for (let j = 1; j <= 6; j++) { const b = fin(i, j / 6); sp.tube(a[0], a[1], b[0], b[1], (2.5 - j * .28) * lerp(.62, 1, W), (2.3 - j * .28) * lerp(.62, 1, W), M.CARNE, lerp(1.6, 3, W)); a = b; } const c = fin(i, .97); sp.tube(a[0], a[1], a[0] + (a[0] - c[0]) * 2.4, a[1] + (a[1] - c[1]) * 2.4, 1.3, .6, M.BONE, 4); }
    const e = elbow(root[0] * k, root[1], wr[0] * k, wr[1], 40, 52); sp.tube(root[0], root[1], e[0] * k, e[1], 6, 4.4, M.CARNE, 2.8, 2.6, 3); sp.tube(e[0] * k, e[1], wr[0], wr[1], 4.4, 3.2, M.CARNE, 3, 2.6, 4); sp.tube(wr[0], wr[1], wr[0] + k * 2, wr[1] + 13, 2.6, .7, M.BONE, 4.2); }
  // --- faldón de sotana que se deshace en brea
  const bot = p.air * 16, wid = lerp(46, 22, p.air) + p.flare * 16;
  for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, x0 = torsoX(0) + u * wid * .9, l = 14 + hash(i, 4) * 16 + p.flare * 14; let a = [x0, bot + 8]; for (let j = 1; j <= 5; j++) { const q = j / 5, b = p.air > .5 ? [x0 * (1 - q * .3) + wave(4, i + j * .7) * 4 * q, bot + 8 - q * (12 + l * .6) + Math.max(0, p.drag) * q * 30] : [x0 + u * l * q + wave(2.2, i * 1.7 + j) * 2 * q, Math.max(1.5, 8 - q * 9 + Math.max(0, wave(2.2, i + j)) * 2)]; sp.tube(a[0], a[1], b[0], b[1], 4.2 - j * .6, 3.8 - j * .6, M.TAR, 2.6); a = b; } }
  sp.mesh(18, 12, (u, v) => { const c = u * 2 - 1, w = lerp(14, wid, v ** .8), f = wave(2.1, v * 3 + u * 5) * v * 2.4 + swing * v * .5; return [torsoX(hip * (1 - v)) + c * w + f, lerp(hip + 4, bot + 2, v) + (1 - c * c) * -3 * v]; }, (u, v) => {
    const jag = hash(Math.floor(u * 26), 5) * .2; if (v > .98 - jag * (1 + p.air)) return false; const c = u * 2 - 1, fold = Math.sin(c * 13 + Math.sin(v * 4 + t * 1.2) * .6); fX = c * .8; const slit = Math.abs(c - yw * .22) < .13 + v * .12; // abierta por delante: forro rojo
    fM = slit ? M.CRIM : M.CAPA; fS = slit ? .6 + v * .7 + fold * .5 + p.glow * .8 * (1 - v) : 1.3 + fold * .95 - c * .7 + (vnoise(c * 9 + 20, v * 12, 8) - .5) * 1.2; if (!slit && Math.abs(Math.abs(c - yw * .22) - .17 - v * .13) < .03) { fM = M.OCRE; fS = 3; } return true; });
  // --- torso quemado y costillar que se abre como un horno
  sp.mesh(12, 10, (u, v) => { const z = lerp(sh + 2, hip - 2, v), w = lerp(31, 13, v ** .75); return [torsoX(z) + (u * 2 - 1) * w, z]; }, (u, v) => { const c = u * 2 - 1, n = Math.sqrt(Math.max(0, 1 - c * c)), f = vnoise(c * 6 + 20, v * 8, 9); fX = c; fM = f > .7 ? M.TAR : M.CARNE; fS = 1.6 + n * 1.8 - c * 1.1 + (f - .5) * 2 + (Math.sin(v * 24 + Math.abs(c) * 5) > .5 ? -1 : 0); return true; });
  { const ch = clamp(p.chest), zt = sh - 12, zb = hip + 6, zm = (zt + zb) / 2, hh = (zt - zb) / 2, cw = 4 + ch * 15, X = z => torsoX(z) + yw * 6, G = clamp(p.glow / 1.4);
    for (let y = Math.round(DEMON.AY - zt); y <= DEMON.AY - zb; y++) { const z = DEMON.AY - y, v = (z - zm) / hh, w = cw * Math.sqrt(Math.max(0, 1 - v * v)); for (let x = Math.ceil(-w); x <= w; x++) { const d = Math.abs(x) / (w + .5), f = vnoise(x / 4 + 30, z / 7 - t * 3.4, 12), heat = (1 - d) * (.35 + G) + (f - .5) * .7; sp.px(Math.round(DEMON.AX + X(z) + x), y, heat > .9 ? M.FIRE : M.CRIM, heat > .9 ? 2.5 + heat * 2 : 1 + heat * 5, 0, 1, clamp(heat * (.4 + G * .6))); } }
    for (let i = 0; i < 6; i++) { const z = lerp(zt - 3, zb + 4, i / 5), v = (z - zm) / hh, w = cw * Math.sqrt(Math.max(.05, 1 - v * v)); for (const k of [-1, 1]) { const x = X(z), o = lerp(22, 13, i / 5), tip = w * .55 + 1 - ch * 3 * 0; sp.tube(x + k * o, z + 5, x + k * (w + 5), z + 3 + ch * 3, 2.4, 2.4, M.BONE, 2.8); sp.tube(x + k * (w + 5), z + 3 + ch * 3, x + k * tip, z - 4 - ch * 2, 2.2, .7, M.BONE, 3.8); } } }
  // --- estola morada con la cruz invertida, que se balancea
  for (const k of [-1, 1]) sp.mesh(2, 14, (u, v) => { const z = lerp(sh + 6, Math.max(26, hip - 46) + p.air * 12 + Math.max(0, p.drag) * 46 * 0, v), sw = (swing * .9 + wave(1.7, k + v * 2) * 2.4) * v * v; return [torsoX(z) + yw * 4 + k * lerp(13, 27 + p.chest * 4, Math.min(1, v * 2.2)) + (u * 2 - 1) * lerp(4, 6.4, v) + sw, z + p.drag * v * v * 20]; }, (u, v) => { const c = (u * 2 - 1); if (v > .93 && hash(Math.floor(u * 8), k + 3) < (v - .9) * 8) return false; const cr = Math.abs(c) < .2 && v > .62 && v < .86 || Math.abs(c) < .62 && v > .77 && v < .805; fM = Math.abs(c) > .72 || cr || v > .9 ? M.OCRE : M.PURP; fS = (fM === M.PURP ? 2.6 : 3.8) - c * .8 + Math.sin(v * 17 + t) * .4; fX = c * .6; return true; });
  // --- brazos larguísimos
  for (const k of [-1, 1]) { const s = k < 0 ? 'l' : 'r', S0 = [(C + yw * 3) * k + 35, sh - 6], hang = fr !== sp, gx = GRIP[s], H = hang ? [gx, domeLip(gx * k) - GRIP.z - 6 - (1 - clamp(p[s + 'g'] * 2)) * 58] : [p[s + 'x'], p[s + 'z']], d = Math.hypot(H[0] - S0[0], H[1] - S0[1]), f = d > 121 && fr === sp ? 121 / d : 1; H[0] = S0[0] + (H[0] - S0[0]) * f; H[1] = S0[1] + (H[1] - S0[1]) * f; const e = hang ? [gx + 36, H[1] - 8] : elbow(S0[0], S0[1], H[0], H[1], 58, 64); // colgado: el codo queda fuera, tras el techo
    sp.tube(S0[0] * k, S0[1], e[0] * k, e[1], 8, 5, M.CARNE, 3, 2.6, 11 + k); sp.tube(e[0] * k, e[1], H[0] * k, H[1], 5.4, 3.4, M.CARNE, 2.8, 2.6, 15 + k); const bx = e[0] - (S0[0] + H[0]) / 2, bz = e[1] - (S0[1] + H[1]) / 2, bl = Math.hypot(bx, bz) || 1; sp.tube(e[0] * k, e[1], (e[0] + bx / bl * 11) * k, e[1] + bz / bl * 11, 2.8, .7, M.BONE, 3.8);
    if (hang) { if (p[s + 'g'] > .03) grab(sp, fr, gx, k, p[s + 'g'], t); } else claw(fr, H[0], H[1], p[s + 'a'], clamp(p[s + 'c']), p[s + 'p'], k, t); }
  // --- muceta sobre los hombros, con ribete
  for (const k of [-1, 1]) sp.mesh(8, 5, (u, v) => { const a = lerp(6, 46, u ** .9), drop = lerp(0, 20, u * u) + v * lerp(14, 25, u); return [C + yw * 3 + k * (a + v * 2), sh + 12 - drop + Math.sin(u * 5 + t * 1.6) * v]; }, (u, v) => { if (v > .9 && hash(Math.floor(u * 14), k + 8) < .4) return false; fX = k * u * .9; fM = v > .78 || u < .07 ? M.OCRE : M.CAPA; fS = (fM === M.OCRE ? 3.6 : 2.7) + Math.sin(u * 14) * .7 - (k > 0 ? .8 : -.3) - v * .6; return true; });
  sp.tube(C + yw * 2, sh - 2, hy, hz - 12, 10, 9, M.CARNE, 2, 2.6, 21);
  skull(sp, hy, hz, p, t);
}

// Mano: palma, cuatro dedos de dos falanges, pulgar y garras. x reflejada por k
function claw(sp, x, z, a, c, point, k, t) {
  sp.tube(x * k, z, (x + Math.cos(a) * 5) * k, z + Math.sin(a) * 5, 5.6, 5.8, M.CARNE, 3, 2.8, 31);
  const bx = x + Math.cos(a) * 6, bz = z + Math.sin(a) * 6; for (let i = 0; i < 5; i++) { const th = i === 4, o = th ? -1.15 : (i - 1.5) * lerp(.36, .16, c), q = point && i === 2 ? 0 : clamp(c + Math.sin(t * 2 + i) * .05), a1 = a + o - (th ? -q * .7 : q * .75), a2 = a1 - (th ? -q * .9 : q * 1.75 + .12), l1 = th ? 8 : 12, l2 = th ? 7 : 11, sx = bx + Math.cos(a + 1.57) * (i - 1.5) * 2.3 * (th ? -.6 : 1), sz = bz + Math.sin(a + 1.57) * (i - 1.5) * 2.3 * (th ? -.6 : 1);
    const x1 = sx + Math.cos(a1) * l1, z1 = sz + Math.sin(a1) * l1, x2 = x1 + Math.cos(a2) * l2, z2 = z1 + Math.sin(a2) * l2, a3 = a2 - .25 - q * .5; sp.tube(sx * k, sz, x1 * k, z1, 2.7, 2.3, M.CARNE, 3.4); sp.tube(x1 * k, z1, x2 * k, z2, 2.3, 1.6, M.CARNE, 3); sp.tube(x2 * k, z2, (x2 + Math.cos(a3) * 9) * k, z2 + Math.sin(a3) * 9, 1.8, .6, M.BONE, 4.4); }
}

function skull(sp, X, Z, p, t) {
  const yw = p.yaw, ca = Math.cos(p.roll), sa = Math.sin(p.roll), Q = 1.24, at = (u, v) => [X + (u * ca + v * sa) * Q, Z + (v * ca - u * sa) * Q], jaw = p.jaw * 23;
  // cuernos: salen hacia fuera y se cierran arriba, anillados; en cada uno, tres velas
  const wicks = [];
  for (const k of [-1, 1]) { let x = 12, z = 13, a = .1, w = 8.6; const f = 1 + k * yw * -.1; for (let i = 0; i < 40; i++) { const nx = x + Math.cos(a) * 1.95 * f, nz = z + Math.sin(a) * 1.95, A = at(x * k + yw * 2, z), B = at(nx * k + yw * 2, nz); sp.tube(A[0], A[1], B[0], B[1], w, w, M.BONE, 1.7 + (i % 4 === 0 ? -1.2 : .35) + i * .035, 2.2); x = nx; z = nz; a += i < 12 ? .02 : i < 28 ? .085 : .05; w *= .955; if (i === 11 || i === 19 || i === 28) wicks.push([x * k + yw * 2, z + w * .5, i, k]); } }
  wicks.forEach(([u, v, i, k], n) => { const A = at(u, v), h = 5 + (i % 3) * 2; for (let j = 0; j < h; j++) for (let o = -1; o <= 1; o++) sp.px(Math.round(DEMON.AX + A[0] + o), Math.round(DEMON.AY - A[1] - j), M.BONE, 5.8 - o * 1.1 - (j < 2 ? 1 : 0), o * .5, .8, .1); sp.px(Math.round(DEMON.AX + A[0] - 2), Math.round(DEMON.AY - A[1] + 1), M.BONE, 4.4); sp.px(Math.round(DEMON.AX + A[0] + 2), Math.round(DEMON.AY - A[1] + 2), M.BONE, 3.6);
    const F = p.fire * (1 + Math.sin(t * 13 + n * 2) * .15), H = 4 + F * 5; for (let j = 0; j < H; j++) { const q = j / H, w = Math.sin(Math.min(1, q * 1.5 + .2) * 3.1) * (1 + F * .7) * (1 - q * .4), o = Math.sin(t * 9 + n + j * .5) * q * 1.6 - p.drag * -q * 0; for (let i2 = Math.round(-w); i2 <= w; i2++) sp.px(Math.round(DEMON.AX + A[0] + i2 + o), Math.round(DEMON.AY - A[1] - h - j - Math.max(0, p.drag) * q * 3), q < .35 && i2 === 0 ? M.FIRE : M.CRIM, q < .35 && i2 === 0 ? 5 : 6.6 - q * 2 - Math.abs(i2) * .7, 0, 1, 1); } });
  // silueta del cráneo: media anchura según la altura
  const KV = [[24, 0], [22, 8], [18, 13], [11, 18], [7, 21], [2, 19], [-3, 20.5], [-7, 23], [-9, 18], [-14, 12], [-21, 9], [-30, 8.4], [-35, 9], [-41, 5]], wide = v => { for (let i = 1; i < KV.length; i++) if (v < 24 && v >= KV[i][0]) { const a = KV[i - 1], b = KV[i]; return lerp(b[1], a[1], (v - b[0]) / (a[0] - b[0])); } return 0; }, mid = v => yw * (2 + 11 * smooth(2, -38, v)), ex = yw * 5, ey = 3, R = 13.5, lid = p.lid, gx = ex + p.gx * 5, gy = ey + p.gy * 4;
  const X0 = Math.floor(DEMON.AX + X - 50), Y0 = Math.floor(DEMON.AY - Z - 40); for (let y = Y0; y < Y0 + 130; y++) for (let x = X0; x < X0 + 100; x++) {
    const dx = (x - DEMON.AX - X) / Q, dz = (DEMON.AY - y - Z) / Q, u = dx * ca - dz * sa, v = dx * sa + dz * ca; if (v > 25 || v < -62) continue;
    // mandíbula y garganta
    if (v < -9) { const jm = yw * (2 + 10 * smooth(2, -38, v + jaw * .7)), jv = v + jaw * smooth(-9, -30, v), top = -10, bt = -45 - jaw, q = (top - v) / (top - bt), w = q < 0 || q > 1 ? 0 : lerp(14, 5.4, q ** .8) * Math.min(1, (1 - q) * 7), d = Math.abs(u - jm); if (w && d <= w) { const rim = d > w - 3.4 || v < bt + 6, tooth = !rim && v < bt + 11 && (Math.floor(u - jm + 40) % 4 < 2); let m = M.CRIM, s = 1.2 + p.glow * 2.4 * (1 - d / w), e = .3 + p.glow * .5; if (rim || tooth) { m = M.BONE; s = tooth ? 5.4 : 2.9 - (u - jm) / w * 1.1 + (v < bt + 2 ? -1 : 0); e = 0; } sp.px(x, y, m, s, (u - jm) / w, .6, e); } }
    const w = wide(v), c = mid(v), d = u - c, r = w > .4 ? Math.abs(d) / w : 9; if (r > 1 || v < -41) { const fa = Math.abs(Math.abs(d) - 6.6), fb = Math.abs(Math.abs(d) - 2.6); if (v < -33 && v > -51 && fa < 1.9 * (v + 51) / 14 || v < -40 && v > -45.5 && fb < 1.2 * (v + 45.5) / 5) sp.px(x, y, M.BONE, 6.4 + (v + 44) * .05 - (d > 0 ? .8 : 0), 0, .8); continue; } // colmillos
    const n = Math.sqrt(1 - r * r), crack = vnoise(u / 5 + 40, v / 8 + 40, 17), ed = Math.hypot(u - ex, v - ey);
    if (ed < R) { const lx = u - ex, ly = v - ey, arc = Math.sqrt(Math.max(0, 1 - (lx / R) ** 2)), top = Math.min(R * (lid * 1.12 - .46) + Math.abs(lx - yw * 2) * lerp(-.3, .34, smooth(.1, .6, lid)), R * arc), low = -lid * R * .9 * arc, iy = v - gy, ix = u - gx, q = Math.hypot(ix, iy), nn = Math.sqrt(1 - ed * ed / R / R);
      if (ly > top) { const b = ly - top; sp.px(x, y, b < 1.3 ? M.NEGRO : M.BONE, b < 1.3 ? .4 : 4.6 - b * .24 - (Math.abs(lx - yw * 2) < 2.4 && b < 7 ? 2 : 0) - (Math.sin(b * 1.5 + Math.abs(lx) * .5) > .75 ? 1 : 0) - lx / R * .8, lx / R, .8); continue; } // ceño de hueso
      if (ed > R - 1.2) { sp.px(x, y, M.NEGRO, .4); continue; } if (ly < low) { sp.px(x, y, M.BONE, 3.6 + ly * .06 - (Math.sin(ly * 1.5 + lx * lx * .03) > .6 ? 1 : 0) - lx / R * .8, lx / R, nn); continue; }
      if (Math.abs(ix) < 1.7 * (1 - (iy / 6.6) ** 2) && Math.abs(iy) < 6.6) { sp.px(x, y, M.NEGRO, 0); continue; } if (Math.hypot(ix + 2.6, iy - 2.8) < 1.3) { sp.px(x, y, M.BONE, 7, 0, 1, .9); continue; } if (q < 7) { sp.px(x, y, M.CRIM, q > 6 ? 1.6 : 7 - q * .3, 0, 1, .95); continue; }
      const vein = Math.abs((Math.atan2(ly, lx) * 2.6 + vnoise(ed / 3, lx / 4 + 20) * 1.4 + 20) % 1 - .5) < .11 && ed > 6; sp.px(x, y, vein ? M.CRIM : M.BONE, vein ? 3.2 : 5.7 - ed * .2 - (ly > top - 3.5 ? 2.2 : 0), lx / R, nn, .35); continue; }
    let m = M.BONE, s = 3.7 + (d / w * -.6 + n * .35) * 2.3 + (v > 0 ? .3 : 0); if (ed < R + 3.4 && v < ey) { m = M.CARNE; s = 1.2 + (R + 3.4 - ed) * .3; if (lid < .4) { m = M.BONE; s = lerp(2.9, 1.6, lid / .4); } } else s -= smooth(.4, 1, r) * 1.3 + smooth(-8, -30, v) * .5; // cuenca hundida y bordes quemados
    if (v < -2 && v > -15 && r > .5) s -= 1.7 * smooth(.5, .8, r); if (v > 12) s -= (v - 12) * .1; if (Math.abs(d) < 1 && v < -12) s += .7; if (v < -17 && v > -36 && r > .62) s -= 1.1 * smooth(.62, .9, r);
    const na = Math.abs(d) - 2.9; if (v < -25 && v > -35 && Math.abs(na + (v + 30) * .12) < 2.2 * Math.sin((v + 35) / 10 * 3.1)) { m = M.NEGRO; s = .5; } // nariz
    if (v < -36) { s = Math.floor(d + 40) % 3 === 0 ? .6 : 5.6; } if (Math.abs(crack - .5) < .016 && r < .9 && v > -18) s -= 1.6; if (r > .86) s -= .9; if (crack < .24) s -= .9;
    sp.px(x, y, m, s, d / w, n); }
  // brea que llora el ojo
  for (let i = 0; i < 2; i++) { const u0 = ex - 5 + i * 9, l = 9 + hash(i, 3) * 11 + Math.sin(t * .7 + i) * 3; for (let j = 0; j < l; j += .7) { const v = ey - R + 2 - j, A = at(u0 + (mid(v) - ex) * .5, v); if (sp.at(Math.round(DEMON.AX + A[0]), Math.round(DEMON.AY - A[1]))) sp.px(Math.round(DEMON.AX + A[0]), Math.round(DEMON.AY - A[1]), M.TAR, j > l - 2 ? 3.6 : 1.2); } }
}
