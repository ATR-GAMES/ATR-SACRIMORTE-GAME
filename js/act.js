'use strict';
// ---------- El padre, actor. En las escenas no usa fotogramas: se dibuja en vivo, con muelles, como el demonio ----------
// Manos en coordenadas de pie: x hacia delante, z altura. n* mano cercana, f* lejana (o abrir). la/lb pies. nod cabeza: + mira arriba.
// Cara: brow (- pena, + ira), lift cejas arriba, eye (0 cerrado, 1 normal, 1.7 espanto), ex/ey mirada, open boca, grit dientes, smile.
// trem temblor, br respiración, tear lágrimas, host/cross: forma consagrada y crucifijo en la mano.
const ACT_FPS = 15;
const ACT = {
  base: { cr: 0, lean: 0, hx: 0, hy: 0, nod: 0, nx: 5, nz: 25, no: .2, fx: 11, fz: 26, fo: .3, la: 3, lb: -4, hem: 0, trail: 0, kick: 0, rip: 0, wind: 0, brow: 0, lift: 0, eye: 1, ex: 0, ey: 0, open: 0, grit: 0, smile: 0, trem: 0, br: 1, tear: 0, host: 0, cross: 0 },
  // la misa
  read: { lean: 4, nod: -.26, hy: 1, eye: .5, ey: 1, nx: 15, nz: 40, no: 0.4, fx: 19, fz: 41, fo: 0.4 },
  line: { lean: 4, nod: -.22, hy: 1, eye: .5, ey: 1, ex: 1, nx: 20, nz: 41, no: 0.1, fx: 19, fz: 42, fo: 0.4 },
  page: { lean: 2, nod: -.2, hy: 1, eye: .6, ey: 1, nx: 13, nz: 39, no: 0.3, fx: 19, fz: 41, fo: 0.4, lift: .2 },
  greet: { lean: -1, nod: .08, smile: 1, lift: .9, brow: -.4, nx: 14, nz: 35, no: 0.8, fx: 22, fz: 47, fo: 0.9 },
  finger: { lean: 2, nod: .1, smile: .4, lift: .7, nx: 17, nz: 53, no: 0.1, fx: 19, fz: 41, fo: 0.4 },
  amen: { lean: 3, nod: -.34, hy: 2, eye: 0, nx: 14, nz: 40, no: 0.3, fx: 15, fz: 41, fo: 0.3 },
  heart: { lean: 1, smile: .8, brow: -.5, lift: .7, nx: 7, nz: 39, no: 0.5, fx: 20, fz: 42, fo: 0.7 },
  elevate: { cr: -1, lean: -2, nod: .34, ey: -1, lift: .6, smile: .3, nx: 14, nz: 64, no: 0.2, fx: 16, fz: 64, fo: 0.2, host: 1 },
  // algo se oye
  freeze: { cr: 1, lean: -6, nod: .14, eye: 1.7, lift: 1, open: .4, nx: 16, nz: 40, no: 0.9, fx: 20, fz: 43, fo: 0.9, trem: .4, br: 3 },
  ear: { lean: 5, nod: .04, eye: 1.2, ex: -1, brow: -.3, lift: .4, nx: -5, nz: 57, no: 0.35, fx: 19, fz: 40, fo: 0.5, br: .4 },
  ear2: { lean: 2, nod: .28, eye: 1.4, ex: 1, ey: -1, lift: .8, nx: -5, nz: 58, no: 0.35, fx: 19, fz: 40, fo: 0.5, br: .4 },
  brace: { cr: 5, lean: 8, nod: .24, eye: 1.3, ey: -1, grit: 1, brow: -.6, nx: 17, nz: 40, no: 0.8, fx: 21, fz: 40, fo: 0.8, trem: 1, br: 3 },
  ask: { lean: -3, nod: .36, eye: 1.4, ey: -1, lift: .9, brow: -.5, nx: 9, nz: 38, no: 0, fx: 15, fz: 41, fo: 0.6, trem: .25, br: 2.4 },
  sign1: { nod: -.1, eye: .3, brow: -.6, nx: 12, nz: 60, no: 0.2, fx: 9, fz: 36, fo: 0.3, trem: .5, br: 3 },
  sign2: { nod: -.2, eye: 0, brow: -.6, nx: 9, nz: 32, no: 0.2, fx: 9, fz: 36, fo: 0.3, trem: .5, br: 3 },
  sign3: { nod: -.2, eye: 0, brow: -.6, nx: 2, nz: 42, no: 0.2, fx: 9, fz: 36, fo: 0.3, trem: .5, br: 3 },
  sign4: { nod: -.1, eye: .5, brow: -.6, nx: 12, nz: 43, no: 0.2, fx: 9, fz: 36, fo: 0.3, trem: .5, br: 3 },
  terror: { cr: 2, lean: -11, nod: .32, hx: -1, eye: 1.8, ey: -1, lift: 1, brow: -1, open: .9, nx: 16, nz: 46, no: 1, fx: 21, fz: 53, fo: 1, la: 7, lb: -9, trem: 1, br: 4 },
  shield: { cr: 6, lean: -9, nod: -.12, eye: 0, grit: 1, brow: .5, nx: 14, nz: 58, no: 0.8, fx: 18, fz: 56, fo: 0.8, la: 9, lb: -9, kick: .1, trail: .5, rip: 1.6, wind: -1.5, trem: .8 },
  awe: { cr: 2, lean: -7, nod: .42, eye: 1.7, ey: -1, lift: 1, brow: -.7, open: .6, nx: 9, nz: 36, no: 0.3, fx: 15, fz: 39, fo: 0.6, la: 6, lb: -7, trem: .8, br: 3.4 },
  gather: { lean: 2, nod: -.3, eye: 0, brow: -.2, nx: 9, nz: 38, no: 0, fx: 11, fz: 39, fo: 0, br: 1.6 },
  // sale a plantar cara muerto de miedo: pasitos cortos, el cuerpo echado atrás y la mano apretada al pecho (fear: las piernas siguen a lo que anda)
  creep: { cr: 4, lean: -5, nod: .26, hx: -1, eye: 1.6, ey: -.7, brow: -1, lift: .7, open: .2, nx: 6, nz: 27, no: 0, fx: 9, fz: 40, fo: 0, trem: 1.2, br: 4.5, fear: 1 }, flinch: { cr: 8, lean: -13, nod: .3, hx: -2, eye: 1.9, ey: -1, brow: -1, lift: 1, open: .75, nx: 9, nz: 33, no: 0, fx: 20, fz: 54, fo: 1, trem: 1.6, br: 5, fear: 1 },
  gulp: { cr: 4, lean: -2, nod: -.26, eye: 0, brow: -1, grit: .6, nx: 5, nz: 26, no: 0, fx: 8, fz: 41, fo: 0, trem: 1, br: 5, fear: 1 }, creep2: { cr: 3, lean: 4, nod: .14, eye: 1.3, ey: -.5, brow: -.5, lift: .3, grit: .7, nx: 6, nz: 27, no: 0, fx: 11, fz: 41, fo: 0, trem: 1.1, br: 4, fear: 1 },
  walk: { nod: .06, brow: .7, eye: 1, grit: .25, trem: .15 },
  // cara a cara: la mano cercana lleva ya el incensario
  face: { cr: 1, lean: -2, nod: .26, eye: 1.2, ey: -.6, brow: -.4, lift: .3, nx: 5, nz: 25, fx: 10, fz: 38, fo: 0.2, la: 5, lb: -6, trem: .4, br: 2.4 },
  recoil: { cr: 3, lean: -11, nod: .3, eye: 1.7, lift: 1, brow: -.6, open: .35, nx: 3, nz: 26, fx: 20, fz: 49, fo: 1, la: 8, lb: -9, trem: .8, br: 3.4 },
  defy: { cr: 2, lean: 6, nod: .22, eye: .9, brow: 1, nx: 1, nz: 25, fx: 24, fz: 55, fo: 0, cross: 1, la: 10, lb: -8, trem: .25, br: 2, kick: .1 },
  falter: { cr: 2, lean: -4, nod: .08, eye: 1.3, brow: -1, lift: .6, open: .15, nx: 3, nz: 25, fx: 16, fz: 42, fo: 0, cross: 1, la: 6, lb: -7, trem: .9, br: 3 },
  dread: { cr: 2, lean: -6, nod: .44, eye: 1.7, ey: -1, lift: 1, brow: -.8, open: .5, nx: 4, nz: 25, fx: 18, fz: 49, fo: 0.9, la: 6, lb: -7, trem: .7, br: 3 },
  hands: { cr: 2, lean: 3, nod: -.3, eye: 1.6, ey: 1, brow: -1, lift: .6, open: .3, nx: 9, nz: 31, fx: 17, fz: 42, fo: 0.9, trem: 1.4, br: 4 },
  reach: { cr: 4, lean: 10, nod: .08, eye: 1.5, brow: -1, lift: .7, open: .9, nx: 4, nz: 25, fx: 26, fz: 46, fo: 1, la: 12, lb: -9, trem: .5, br: 3 },
  agony: { cr: 3, lean: -13, nod: .5, eye: 0, brow: -1, open: 1.2, nx: -1, nz: 59, no: 0.7, fx: 13, fz: 59, fo: 0.7, la: 8, lb: -8, trem: 2.2, rip: 2, trail: .4, wind: -1.4 },
  // vencido, de rodillas
  fall: { cr: 16, lean: 12, nod: -.34, hy: 2, eye: 0, open: .6, brow: -1, nx: 14, nz: 18, no: 1, fx: 22, fz: 18, fo: 1, la: 9, lb: -11, trail: .3, kick: .2, trem: .8, br: 4 },
  kwax: { cr: 15, lean: 6, nod: -.26, eye: 1.6, ey: 1, brow: -1, lift: .5, open: .5, nx: 16, nz: 38, no: 0.9, fx: 20, fz: 41, fo: 0.9, la: 9, lb: -11, trail: .28, kick: .2, trem: 1.3, br: 4 },
  kup: { cr: 15, lean: -1, nod: .42, eye: 1.4, ey: -1, brow: -1, lift: .5, open: .25, nx: 7, nz: 30, no: .4, fx: 14, fz: 34, fo: .5, la: 9, lb: -11, trail: .28, kick: .2, trem: .6, br: 3 },
  kcandle: { cr: 15, lean: 2, nod: -.05, eye: 1.6, ey: -1, brow: -1, lift: 1, open: .5, nx: 0, nz: 64, no: 0.4, fx: 13, fz: 32, fo: 0.4, la: 9, lb: -11, trail: .28, kick: .2, trem: 1, br: 4 },
  kcover: { cr: 18, lean: 12, nod: -.42, hy: 2, eye: 0, grit: 1, brow: -1, nx: 8, nz: 62, no: 0.7, fx: 14, fz: 60, fo: 0.7, la: 9, lb: -11, trail: .5, kick: .1, rip: 1.4, wind: -1.5, trem: 1.2 },
  kgrief: { cr: 16, lean: 7, nod: -.36, hy: 2, eye: 0, brow: -1, nx: 12, nz: 52, no: 0.5, fx: 14, fz: 53, fo: 0.5, la: 9, lb: -11, trail: .28, kick: .2, tear: 1, trem: .7, br: 5 },
  kreach: { cr: 14, lean: 11, nod: .02, eye: 1, brow: -1, open: .2, nx: 10, nz: 26, no: .6, fx: 27, fz: 47, fo: 1, la: 9, lb: -11, trail: .28, kick: .2, tear: 1, trem: .6, br: 3 },
  rise: { cr: 8, lean: 9, nod: -.16, eye: .6, brow: .4, grit: .7, nx: 12, nz: 30, fx: 13, fz: 33, fo: 0, la: 9, lb: -8, trail: .1, kick: .1, trem: .4, br: 3 },
  resolve: { cr: 2, lean: 4, nod: .04, eye: .9, brow: 1, grit: .6, nx: 5, nz: 27, fx: 12, fz: 38, fo: 0, la: 7, lb: -7, br: 2 },
  // después del combate
  mourn: { lean: 4, nod: -.28, hy: 1, eye: .5, ey: 1, brow: -1, nx: 5, nz: 25, fx: 9, fz: 38, fo: 0.5, tear: .6, br: 1.6 },
  vow: { lean: 1, nod: .16, eye: 1, brow: .6, lift: .1, nx: 5, nz: 26, fx: 13, fz: 43, fo: 0, la: 5, lb: -5, br: 1.5 }
};
for (const k in ACT) if (k !== 'base') ACT[k] = { ...ACT.base, ...ACT[k] };
// Las manos viajan en arco alrededor del hombro, no en línea recta: cada pose guarda ángulo y distancia. 0 = delante, PI/2 = arriba
const SHO = { n: [-1, 42], f: [4, 42] };
for (const p of Object.values(ACT)) for (const h of 'nf') { const x = p[h + 'x'] - SHO[h][0], z = p[h + 'z'] - SHO[h][1]; p[h + 'a'] = Math.atan2(z, x); p[h + 'r'] = Math.min(23, Math.hypot(x, z)); delete p[h + 'x']; delete p[h + 'z']; }
const ACT_DAMP = { na: 2, nr: 2, fa: 2, fr: 2, no: 2, fo: 2, la: 2, lb: 2 }, ACT_SPEED = { na: .85, nr: .85, fa: .68, fr: .68, eye: 2.6, ex: 3, ey: 2.4, open: 2.4, grit: 2.4, lift: 1.8, brow: 1.6, smile: 1.2, nod: 1.1, hx: 1.2, cr: .9, lean: .9, rip: .8, trail: .7, kick: .7, la: 1.3, lb: 1.3, trem: 3, br: 3, tear: 2, host: 2, cross: 2 };

class Actor {
  constructor() { this.q = { ...ACT.base }; this.v = {}; for (const k in this.q) this.v[k] = 0; this.to = ACT.base; this.w = 8; this.t = 0; this.wp = 0; this.sp = 0; this.acc = 1; this.bl = 2; this.ph = 0; this.talk = false; this.on = false; this.cens = false; this.line = []; this.name = ''; }
  go(name, w = 8) { this.to = ACT[name]; this.w = w; this.name = name; return this; }
  // play: guion de gestos [segundos, pose, velocidad]; sustituye al anterior
  play(...line) { this.line = line.map(l => [this.t + l[0], l[1], l[2] || 8]); this.run(); return this; }
  run() { while (this.line.length && this.line[0][0] <= this.t) { const l = this.line.shift(); this.go(l[1], l[2]); } }
  snap(name) { this.line = []; this.go(name); Object.assign(this.q, this.to); for (const k in this.v) this.v[k] = 0; this.acc = 1; }
  update(dt) {
    this.t += dt; this.acc += dt; this.bl -= dt; if (this.bl < -.14) this.bl = this.q.eye > 1.3 ? 2.5 + Math.random() * 2 : 1 + Math.random() * 3; this.run(); const q = this.q, v = this.v; this.ph += dt * (1.5 + q.br * 1.5);
    for (let n = Math.ceil(dt / .012), h = dt / n; n-- > 0;) for (const k in q) { const w = this.w * (ACT_SPEED[k] || 1); v[k] += ((this.to[k] - q[k]) * w * w - v[k] * w * (ACT_DAMP[k] || 1.5)) * h; q[k] += v[k] * h; }
    if (this.acc < 1 / ACT_FPS) return false; this.acc %= 1 / ACT_FPS; return true;
  }
  // walk: fotograma de andar; la cara y la cabeza siguen siendo del actor
  pose(D, walk) {
    const q = { ...this.q }, t = this.t, b = Math.sin(this.ph), deep = Math.min(1.5, .5 + q.br * .25), R = this.R, T = this.talk ? Math.max(0, Math.sin(t * 19) * .55 + Math.sin(t * 12.7 + 1) * .5) : 0, nodT = this.talk ? Math.sin(t * 5.3) * .05 : 0;
    q.cr -= b * .55 * deep; q.nod += nodT + Math.sin(t * .9) * .02; q.open = Math.max(q.open * (this.talk ? .5 : 1), T * .75); if (this.talk) q.grit *= .2; q.hx += R[0] * q.trem * .3;
    q.na += b * .02 * deep + (this.talk ? Math.sin(t * 3.1) * .05 : 0); q.fa += Math.sin(this.ph - .5) * .02 * deep + (this.talk ? Math.sin(t * 3.7 + 1) * .09 : 0); const tr = Math.sin(t * 41) * q.trem * .45; // el temblor es corto y de las dos manos a la vez
    for (const h of 'nf') { q[h + 'x'] = SHO[h][0] + Math.cos(q[h + 'a']) * q[h + 'r']; q[h + 'z'] = SHO[h][1] + Math.sin(q[h + 'a']) * q[h + 'r'] + (h === 'n' ? tr : -tr); } if (this.bl < 0 && q.eye > .4) q.eye = 0;
    const leg = (x, p) => ({ x, lift: 0, pitch: p }), fear = this.to.fear, base = walk && !fear ? priestPose(D, 'w', walk - 1) : { arm: 0, guard: 0, blink: false, legs: [leg(q.la, 0), leg(q.lb, q.cr > 10 ? 4 : 0)], cr: Math.round(q.cr), lean: q.lean, hem: q.hem, trail: Math.max(0, q.trail), kick: Math.max(0, q.kick), rip: Math.max(0, q.rip), wind: q.wind, sway: Math.sin(t * 1.3) * .35 + q.rip * Math.sin(t * 9) * .6, hx: Math.round(q.hx), hy: Math.round(q.hy) };
    if (fear) { const m = clamp(Math.abs(this.sp) / 16), foot = (u, x) => { u -= Math.floor(u); const on = u < .62, k = on ? u / .62 : (u - .62) / .38; return { x: lerp(x, on ? 6 - 12 * k : -6 + 12 * k, m), lift: on ? 0 : Math.sin(k * 3.14) * 4 * m, pitch: on ? 0 : 2 * m }; }, c = Math.cos(this.wp * 12.566); base.legs = [foot(this.wp, 4), foot(this.wp + .5, -5)]; base.cr += Math.round(c * 1.2 * m + R[1] * .8); base.lean += R[2] * .9 + Math.sin(t * 2.3) * .8; base.sway += R[3] * .5; base.trail = .12 * m; } // las rodillas le flojean
    base.live = q; base.t = t; if (!walk || fear) base.arms = true; return base;
  }
  draw(A, D, walk) { const n = D ? 'pDEz0' : 'pAEz0', s = drawPriest(D ? 'D' : 'A', 'E', 'z', D ? this.t * 10 | 0 : 0, this.pose(D, walk)); A[n].hand = s.hand; return s; }
  roll() { this.R = [0, 1, 2, 3, 4].map(() => (Math.random() - .5) * 2); return this; }
}

// Brazo: el codo solo se dobla hacia donde puede (el antebrazo se cierra hacia delante y arriba), así nunca salta de lado.
// Si el codo tendría que asomar por delante de la cara, el brazo se ve en escorzo: se acerca a la línea hombro-mano.
function actArm(sp, D, x0, y0, x1, y1, o, far) {
  const U = 11.5, F = 12, sl = D ? M.CAPA : M.NEGRO, sk = D ? M.PALE : M.SKIN, N = M.NEGRO, dk = far ? .9 : 0; let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1; if (d > U + F - .6) { const k = (U + F - .6) / d; x1 = x0 + dx * k; y1 = y0 + dy * k; dx *= k; dy *= k; d = U + F - .6; }
  const a = clamp((U * U - F * F + d * d) / (2 * d), d * .3, d * .7), nx = -dy / d, ny = dx / d, h = Math.min(Math.sqrt(Math.max(0, U * U - a * a)), 3.5 + 6.5 * smooth(-.5, .8, ny)) , back = smooth(1.3, 1.6, Math.atan2(-dy, dx)), H = lerp(h, -4, back), ex = x0 + dx * a / d + nx * H, ey = y0 + dy * a / d + ny * H, an = Math.atan2(y1 - ey, x1 - ex), c = Math.cos(an), s = Math.sin(an), q = (u, v) => [x1 + c * u - s * v, y1 + s * u + c * v];
  const fin = o > .3 ? [[-.5, 3.4], [0, 4], [.5, 3.4]].map(([k, l]) => q(Math.cos(k * o) * l, Math.sin(k * o) * l)) : [], th = o > .3 ? q(1.2, -2.8) : null, sx = lerp(x0, ex, .3), sy = lerp(y0, ey, .3);
  // contorno: no rodea el hombro, para que la manga nazca del cuerpo
  sp.limb(sx, sy, ex, ey, 4.2, 4, N, 0, 0); sp.limb(ex, ey, x1, y1, 3.9, 3, N, 0, 0); sp.ell(x1, y1, 3, 3, N, 0, 0); for (const f of fin) sp.limb(x1, y1, f[0], f[1], 1.9, 1.4, N, 0, 0); if (th) sp.limb(x1, y1, th[0], th[1], 1.7, 1.4, N, 0, 0);
  if (D) { sp.limb(ex, ey, x1, y1, 2, 1.7, M.BONE, 3 - dk); for (let i = 2; i < 6; i++) { const u = i / 6; sp.set(lerp(ex, x1, u), lerp(ey, y1, u) + 1, M.BONE, 1.4); } sp.limb(x0, y0, ex, ey, 3.6, 3, sl, 2.5 - dk); sp.limb(ex, ey, lerp(ex, x1, .3), lerp(ey, y1, .3), 3, 2.7, sl, 2.2 - dk); } // manga rota hasta medio antebrazo
  else { sp.limb(x0, y0, ex, ey, 3.5, 3.1, sl, 2.6 - dk); sp.limb(ex, ey, lerp(ex, x1, .72), lerp(ey, y1, .72), 3, 2.6, sl, 2.8 - dk); sp.limb(lerp(ex, x1, .74), lerp(ey, y1, .74), lerp(ex, x1, .82), lerp(ey, y1, .82), 2.3, 2.3, M.BONE, 5.2 - dk); }
  sp.ell(x1, y1, 2, 2, sk, 3.9 - dk * .6); for (const f of fin) sp.limb(x1, y1, f[0], f[1], .8, .5, sk, 4.5 - dk * .6); if (th) sp.limb(x1, y1, th[0], th[1], .7, .5, sk, 4.2 - dk * .6);
  return [x1, y1];
}
// Cara: se borra la del dibujo base y se pinta la del momento. put(i, j, material, tono, emisión) ya sigue el giro de la cabeza
function actFace(put, D, q, t) {
  const sk = D ? M.PALE : M.SKIN, hair = D ? M.NEGRO : M.PELO, e = q.eye, up = clamp(q.lift) * 1.7 + (e > 1.3 ? .4 : 0);
  for (let j = 7; j < 13; j++) for (let i = 10; i < 15; i++) if (!(D && i > 13)) put(i, j, sk, j < 8 ? 4 : 5 - (i < 11 ? .8 : 0)); for (let j = 14; j < 17; j++) for (let i = 10; i < 14; i++) put(i, j, sk, 4.4 - (j - 14) * .5);
  // ojo
  if (D) for (let i = 10; i < 14; i++) for (let j = 10; j < 13; j++) put(i, j, M.NEGRO, .6); const gx = Math.round(clamp(q.ex, -1, 1)), gy = q.ey < -.4 ? -1 : q.ey > .5 ? 1 : 0;
  if (e < .25) { for (let i = 10; i < 14; i++) { put(i, 11, sk, D ? 2.6 : 4); put(i, 12, D ? M.NEGRO : M.PELO, D ? .4 : 1.2); if (D) put(i, 10, sk, 2); } }
  else { const top = e > 1.35 ? 10 : e > .75 ? 11 : 12, bot = 12, py = clamp(Math.round((top + bot) / 2 + gy * .9), top + (e > 1.35 ? 1 : 0), bot);
    if (D) { for (let j = top; j <= bot; j++) for (let i = 11; i < (e > 1.35 ? 14 : 13); i++) put(i, j, M.GOLD, e > 1.35 ? 5 : 6, .8); put(clamp(12 + gx, 11, 13), py, M.GOLD, 7, 1); if (e > 1.35) put(clamp(12 + gx, 11, 13), py, M.TAR, 1); }
    else { for (let j = top; j <= bot; j++) for (let i = 11; i < 15; i++) if (!(j === top && i === 14)) put(i, j, M.BONE, 7); const px = clamp(13 + gx, 11, 14); put(px, py, M.TAR, .6); if (e <= 1.35 && py < bot) put(px, py + 1, M.TAR, .6); for (let i = 10; i < 15; i++) put(i, top - 1, M.SKIN, 2); } }
  // ceja: la punta de delante sube con la pena y baja con la ira
  for (let i = 10; i < 15; i++) { if (D && i > 13) break; const y = 8.6 - up + (i - 12) * .55 * clamp(q.brow, -1, 1); put(i, Math.round(y), hair, 1); if (i > 10) put(i, Math.round(y + (D ? .5 : .9)), hair, 1.6); }
  // boca
  const o = clamp(q.open, 0, 1.2); if (q.grit > .45 && o < .5) { for (let i = 10; i < 14; i++) { put(i, 14, sk, 2); put(i, 15, i & 1 ? M.BONE : M.NEGRO, i & 1 ? 6.4 : 1); put(i, 16, M.NEGRO, .8); } }
  else if (o > .14) { const h = Math.max(1, Math.round(o * 3.4)), w = o > .75 ? 1.6 : 1.9; for (let j = 0; j < h; j++) for (let i = 10; i < 14; i++) if (Math.abs(i - 12) <= w + .2 - (j === h - 1 && h > 2 ? .8 : 0)) put(i, 15 + j, j && j === h - 1 ? M.CRIM : M.NEGRO, j && j === h - 1 ? 3 : .5); if (h > 1) for (let i = 9; i < 14; i++) put(i, 15 + h, sk, 3.4 - (i < 11 ? 1 : 0)); if (h > 2) put(12, 15, M.BONE, 6); }
  else { const c = q.smile > .3 ? 1 : q.brow < -.4 ? -1 : 0; for (let i = 10; i < 14; i++) put(i, 15 - (i === 10 ? c : 0) + (c < 0 && i === 13 ? 0 : 0), D ? M.NEGRO : M.SKIN, D ? .8 : 1); if (c > 0) put(9, 14, sk, 2.4); }
  if (q.tear > .3) for (const k of [0, .5]) { const u = (t * .9 + k) % 1; put(11, 13 + Math.round(u * 4), D ? M.BONE : M.BLUE, 7, .3); put(11, 12 + Math.round(u * 4), D ? M.BONE : M.BLUE, 5.6, .15); }
}
function actProp(sp, x, y, q) {
  if (q.host > .2) { sp.ell(x, y - 6, 5.4, 5.4, M.GOLD, 5); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d < 4.3) sp.set(x + i, y - 6 + j, M.BONE, i === 0 || j === 0 ? 5.6 : 7, 0, 1, .9); else if (d < 5.3) sp.set(x + i, y - 6 + j, M.GOLD, 6, 0, 1, .9); } }
  if (q.cross > .2) { for (let j = -2; j < 15; j++) for (let i = -2; i <= 2; i++) { if (Math.abs(i) < 2 || j > 7 && j < 12) sp.set(x + i, y + 2 - j, M.NEGRO, 0); } for (let i = -5; i <= 5; i++) for (let j = 8; j < 12; j++) sp.set(x + i, y + 2 - j, M.NEGRO, 0); for (let j = -1; j < 14; j++) { sp.set(x, y + 2 - j, M.GOLD, 7, 0, 1, .7); sp.set(x + 1, y + 2 - j, M.GOLD, 4.5, 0, 1, .4); } for (let i = -4; i <= 4; i++) { sp.set(x + i, y - 8, M.GOLD, 7, 0, 1, .7); sp.set(x + i, y - 7, M.GOLD, 4.5, 0, 1, .4); } }
}
