'use strict';
// ---------- El cuerpo del padre cuando lo llevas tú: se dibuja en vivo, sin fotogramas sueltos ----------
// Cada instante se calcula la pose que toca (andar, correr, saltar, golpear) y el cuerpo la sigue con muelles:
// las piernas casi al momento, los brazos con un poco de retraso y la tela la última. Por eso todo enlaza con todo.
// n* mano cercana (la de la cadena), f* mano lejana; a* pie cercano y b* pie lejano: x, altura l, talón p.
const BODY = { cr: 0, lean: 0, hem: 0, trail: 0, kick: 0, rip: 0, wind: 0, sway: 0, tw: 0, sf: 6, sb: -10, hx: 0, hy: 0, nod: 0, nx: 5, nz: 27, fx: 10, fz: 27, fo: .2, ax: 4, al: 0, ap: 0, bx: -5, bl: 0, bp: 0, brow: .3, lift: 0, eye: 1, open: 0, grit: 0 };
// rapidez y rebote de cada parte (1 sin rebote, menos de 1 se pasa un poco y vuelve)
const BODY_W = { cr: [24, .52], lean: [17, .7], hem: [11, .5], trail: [10, .42], kick: [10, .45], rip: [8, .8], tw: [16, .8], sf: [21, .55], sb: [13, .5], wind: [8, .6], hy: [20, .5], hx: [18, .7], nod: [14, .8], ax: [62, 1], al: [62, 1], ap: [50, 1], bx: [62, 1], bl: [62, 1], bp: [50, 1], nx: [24, .72], nz: [24, .72], fx: [20, .62], fz: [20, .62] };
// Golpes: momentos clave [t, mano x, z, otra mano x, z, agacharse, inclinarse, pie x, alto, otro pie x, talón]. Se arma, descarga, se pasa y vuelve.
const SWING = {
  a: [[.07, -9, 57, 14, 45, 2, -7, 4, 0, -8, 0], [.12, 4, 63, 10, 42, 0, -3, 7, 5, -8, 2], [.165, 18, 52, -2, 37, 3, 7, 12, 0, -10, 5], [.21, 20, 34, -8, 36, 7, 13, 13, 0, -11, 6], [.28, 15, 25, -8, 34, 6, 12, 13, 0, -11, 5], [.36, 8, 27, 9, 29, 2, 4, 8, 0, -7, 1]],
  b: [[.06, -13, 30, 15, 46, 7, 9, 9, 0, -9, 2], [.12, -4, 20, 12, 40, 7, 9, 11, 4, -9, 3], [.17, 15, 25, -2, 38, 4, 5, 13, 0, -11, 5], [.215, 19, 46, -10, 38, -1, -1, 13, 0, -11, 4], [.28, 10, 64, -11, 34, -3, -7, 12, 0, -9, 2], [.37, 8, 30, 8, 30, 1, 1, 7, 0, -7, 0]],
  c: [[.07, 12, 56, 10, 46, 0, -4, 5, 0, -8, 0], [.14, 2, 64, 8, 48, 0, -8, 4, 2, -9, 0], [.2, -14, 50, 15, 48, 4, -9, 4, 6, -10, 0], [.255, -10, 27, 18, 42, 8, 4, 10, 6, -11, 3], [.31, 10, 19, 2, 40, 10, 14, 16, 0, -13, 7], [.36, 21, 34, -12, 37, 6, 16, 16, 0, -14, 7], [.45, 16, 46, -12, 34, 4, 11, 15, 0, -13, 5], [.56, 8, 28, 8, 29, 1, 3, 8, 0, -7, 0]],
  s: [[.05, -6, 64, 6, 61, -3, -10, 4, 0, -8, 0], [.11, 5, 65, 12, 61, -5, -2, 9, 9, -8, 4], [.16, 19, 48, 17, 48, 5, 12, 15, 2, -11, 6], [.2, 18, 24, 16, 26, 13, 19, 16, 0, -13, 6], [.28, 17, 21, 15, 23, 16, 20, 16, 0, -13, 6], [.42, 17, 23, 14, 25, 13, 17, 16, 0, -13, 5], [.62, 8, 28, 9, 28, 2, 4, 8, 0, -7, 0]],
  u: [[.04, -2, 62, 14, 42, 1, -6, 7, 9, -6, 8], [.1, 16, 55, 4, 46, 2, 4, 8, 11, -6, 9], [.15, 19, 33, -6, 46, 5, 12, 9, 12, -5, 10], [.21, 6, 21, -11, 48, 6, 12, 8, 11, -6, 9], [.27, -12, 30, -6, 50, 3, 5, 6, 8, -7, 7], [.36, 6, 32, 11, 38, 0, 2, 6, 5, -6, 5]],
  v: [[.04, -13, 25, 11, 37, 13, 12, 9, 0, -10, 2], [.09, 4, 18, 8, 38, 12, 15, 13, 0, -11, 5], [.14, 20, 28, -4, 40, 8, 12, 15, 0, -12, 6], [.19, 18, 50, -11, 38, 1, 2, 15, 0, -12, 4], [.26, 8, 64, -11, 34, -3, -7, 12, 0, -10, 1], [.4, 8, 29, 8, 29, 1, 3, 7, 0, -7, 0]],
  d: [[.05, -14, 32, 16, 45, 8, 14, 10, 4, -12, 4], [.1, -4, 20, 13, 42, 12, 17, 16, 2, -14, 7], [.16, 17, 24, -4, 41, 12, 19, 18, 0, -16, 8], [.22, 21, 40, -13, 38, 7, 12, 18, 0, -16, 7], [.3, 14, 55, -12, 35, 3, 4, 16, 0, -14, 4], [.46, 8, 29, 8, 29, 1, 4, 8, 0, -7, 0]]
};
const SWING_K = ['nx', 'nz', 'fx', 'fz', 'cr', 'lean', 'ax', 'al', 'bx', 'bp'];
class Body {
  constructor() { this.q = { ...BODY }; this.v = {}; for (const k in this.q) this.v[k] = 0; this.ph = 0; this.t = 0; this.acc = 1; this.bl = 2; this.face = 1; this.ax = 0; this.g = 0; this.from = null; this.ko = ''; this.ball = -1; this.sc = 1; this.run = 0; }
  kick(k, v) { this.v[k] += v; }
  strike() { this.from = { ...this.q }; } // cada golpe sale de la postura en que estés
  // pie: apoyado se queda clavado en el suelo; en el aire recoge el talón y vuelve adelante
  foot(u, st, r, up, heel) { u -= Math.floor(u); if (u < st) { const k = u / st; return [lerp(r, -r, k), 0, k < .16 ? -(1 - k / .16) * 2.4 : k > .55 ? Math.pow((k - .55) / .45, 1.5) * heel : 0]; } const k = (u - st) / (1 - st), m = -2 * r * (1 - st) / st, K2 = k * k, K3 = K2 * k; return [-r * (2 * K3 - 3 * K2 + 1) + m * (K3 - 2 * K2 + k) + r * (3 * K2 - 2 * K3) + m * (K3 - K2), Math.pow(Math.sin(Math.pow(k, .72) * Math.PI), 1.2) * up, k < .7 ? heel * (1 - k / .7) : -(k - .7) / .3 * 2.4]; }
  // s: lo que está haciendo el padre ahora mismo
  update(dt, s) {
    const q = this.q, v = this.v, D = s.D; this.t += dt; this.acc += dt; this.bl -= dt; if (this.bl < -.12) this.bl = 1.4 + Math.random() * 3; const T = { ...BODY }; let hard = 0;
    if (s.face !== this.face) { this.face = s.face; q.lean *= -.8; v.lean *= -1; q.trail = -q.trail * .4; q.hx = -q.hx - 2; q.nx = 10 - q.nx; q.fx = 14 - q.fx; [q.ax, q.bx] = [-q.bx, -q.ax]; [q.sf, q.sb] = [-q.sb, -q.sf]; this.ph += .5; }
    const sp = s.sp, f = s.vx * s.face >= 0 ? 1 : -1; this.ax += (clamp(s.ax * s.face * .0085, -9, 9) - this.ax) * Math.min(1, dt * 16);
    // --- en el suelo: de andar a correr sin escalón
    const run = this.run += (smooth(108, 142, sp) - this.run) * Math.min(1, dt * 12), mv = smooth(4, 26, sp), Ls = lerp(s.guard ? 26 : lerp(30, 48, smooth(16, 72, sp)), 104, run); this.ph += sp * dt / Ls * f;
    const ph = this.ph, st = lerp(.56, .3, run), r = Ls * st / 2, c1 = Math.cos(ph * 6.2832), bob = Math.cos((ph - lerp(.08, .14, run)) * 12.566), c2 = Math.cos((ph - .06) * 12.566);
    if (!s.air) {
      const A = this.foot(ph, st, r, lerp(4, 12, run), lerp(4.5, 8, run)), B = this.foot(ph + .5, st, r, lerp(4, 12, run), lerp(4.5, 8, run)), al = s.alert, br = Math.sin(this.t * (s.tired ? 4.4 : 2.3)), big = s.tired ? 1.1 : .6;
      const S0 = [lerp(4, 8, al), 0, 0], S1 = [lerp(-5, -9, al), 0, lerp(0, 2, al)]; T.ax = lerp(S0[0], A[0], mv); T.al = A[1] * mv; T.ap = A[2] * mv; T.bx = lerp(S1[0], B[0], mv); T.bl = B[1] * mv; T.bp = lerp(S1[2], B[2], mv);
      T.cr = lerp(al * 3 - br * big + (s.tired ? 2 : 0), lerp(c2 * 1.3 - .3, bob * 2.4 + .6, run), mv); T.lean = lerp(al * 3 + (s.tired ? 3 : 0), lerp(0, 9, run), mv) + this.ax * (1 - run * .4);
      T.hy = lerp(br * .35, Math.cos((ph - .2) * 12.566) * lerp(.6, 1.3, run), mv) + (s.tired ? 1 : 0); T.sway = Math.sin(ph * 6.2832) * lerp(1.1, 1.6, run) * mv + Math.sin(this.t * 1.5) * .4 * (1 - mv);
      // los brazos van al revés que las piernas; corriendo, doblados y cerca del pecho
      T.fx = lerp(lerp(10, 14, al), lerp(3, 4, run) + c1 * lerp(8, 12, run), mv); T.fz = lerp(lerp(27, 41, al) + br * .6, lerp(20, 35, run) + lerp(c1 * c1 * 2 + c1, c1 * 7, run), mv); T.nx = lerp(lerp(5, 2, al), lerp(1, 0, run) - c1 * lerp(6, 11, run), mv); T.nz = lerp(lerp(27, 33, al) + br * .5, lerp(21, 33, run) + lerp(c1 * c1 * 2 - c1, -c1 * 7, run), mv); T.tw = -c1 * lerp(1.2, 2.4, run) * mv;
      T.trail = mv * lerp(.2, .62, run) + c1 * .06 * mv + Math.max(0, this.ax) * .02; T.kick = mv * lerp(.1, .2, run) + Math.max(0, -this.ax) * .035; T.hem = mv * 1 + run * 4; T.rip = mv * .4 + run * 1.1; T.wind = lerp(0, lerp(.4, 1.6, run), mv); T.grit = run * .5; T.nod = lerp(s.tired ? 0 : .07, lerp(.14, .2, run), mv); T.hx = lerp(-1, lerp(-2, -2, run), mv); T.brow = lerp(.2, .6, Math.max(run, al));
    } else { // --- en el aire: estira al subir, recoge arriba y busca el suelo al caer
      const u = clamp(s.vz / 230, -1, 1), up = Math.max(0, u), dn = Math.max(0, -u), mid = 1 - Math.abs(u), w = smooth(60, 150, sp); T.cr = -4 * up + 4 * mid - 1 * dn; T.lean = 5 * up + 4 * mid + 1 * dn + w * 4; T.hem = 3 * up + 6 * mid + 11 * dn; T.trail = .1 * up + .25 * mid + .5 * dn + w * .2; T.kick = .08 + .3 * dn; T.rip = .6 + dn * 1.2; T.wind = w - u * .4;
      T.ax = lerp(6, 12, w) * (.6 + .4 * mid) + up * 2; T.al = 9 * up + 12 * mid + 3 * dn; T.ap = 1; T.bx = lerp(-5, -12, w) - up * 3; T.bl = 1 * up + 9 * mid + 6 * dn; T.bp = 7 * up + 4 * mid + 3 * dn;
      T.nx = 2 - 4 * up + 6 * dn; T.nz = 33 + 4 * up + 9 * dn; T.fx = 17 - 3 * up; T.fz = 36 + 8 * up + 9 * dn; T.fo = .8; T.hy = -u * 1.5; T.nod = .2 * up - .2 * dn; T.lift = .6; T.eye = 1.2; }
    if (s.skid) { T.cr = 6; T.lean = -11; T.ax = 14; T.al = 0; T.ap = 0; T.bx = 3; T.bl = 0; T.bp = 2; T.fx = 17; T.fz = 46; T.fo = .9; T.nx = -6; T.nz = 36; T.trail = .05; T.kick = .45; T.hem = 2; T.grit = .7; hard = .4; }
    if (s.prep) { T.cr = 9; T.lean = 5; T.fx = -4; T.fz = 30; T.nx = -5; T.nz = 28; hard = .5; }
    if (s.guard) { const k = s.guard; T.cr += 5 * k; T.lean = lerp(T.lean, 3, k); T.nx = lerp(T.nx, 3, k); T.nz = lerp(T.nz, 26, k); T.fx = lerp(T.fx, D ? 8 : 20, k); T.fz = lerp(T.fz, D ? 35 : 46, k); T.fo = D ? 0 : 1; T.grit = .7; T.brow = 1; T.ax = mv > .3 ? T.ax : 8; T.bx = mv > .3 ? T.bx : -9; }
    if (s.roll >= 0) { T.cr = s.roll < .5 ? 17 : 12; T.lean = s.roll < .5 ? 17 : 10; T.nx = 12; T.nz = 24; T.fx = 15; T.fz = 24; T.ax = 9; T.bx = -11; T.bp = 5; T.trail = .35; hard = .5; }
    if (s.hurt >= 0) { const k = 1 - smooth(.12, .34, s.hurt); T.cr = 5 * k; T.lean = -15 * k; T.hx = -2 * k; T.nod = .4 * k; T.nx = 12; T.nz = 27 + 12 * k; T.fx = 17; T.fz = 30 + 22 * k; T.fo = 1; T.ax = 11; T.al = 3 * k; T.bx = -8; T.eye = 0; T.open = .9 * k; T.brow = -1; T.kick = .4 * k; T.rip = 1.4; hard = .3; }
    if (s.charge >= 0) { const w = s.charge * (9 + s.pow * 9), m = s.pow; T.nx = 1 + Math.cos(w) * 2.5; T.nz = 63 + Math.sin(w) * 1.5; T.fx = 15 - m * 3; T.fz = 40 + m * 4; T.cr = 3 + m * 4 + (m === 1 ? Math.sin(this.t * 50) * .6 : 0); T.lean = -3 - m * 4; T.grit = .4 + m * .6; T.brow = 1; T.rip = .5 + m * 1.6; T.wind = Math.sin(w) * m; T.ax = mv > .3 ? T.ax : 10; T.bx = mv > .3 ? T.bx : -10; }
    if (s.atk) { // --- golpes: se recorre una curva suave que pasa por todos los momentos clave
      const K = SWING[s.atk], F = this.from || q, t = s.at; let i = 0; while (i < K.length && K[i][0] <= t) i++; const at = (n, j) => n < 0 ? F[SWING_K[j]] : K[Math.min(n, K.length - 1)][j + 1], a = i ? K[i - 1][0] : 0, b = i < K.length ? K[i][0] : a + .1, u = clamp((t - a) / (b - a)), U2 = u * u, U3 = U2 * u;
      SWING_K.forEach((k, j) => { const p0 = at(i - 2, j), p1 = at(i - 1, j), p2 = at(i, j), p3 = at(i + 1, j); T[k] = .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * U2 + (3 * p1 - p0 - 3 * p2 + p3) * U3); }); if (s.atk === 'u') T.bl = 8;
      const go = smooth(s.t0 - .03, s.t0 + .03, t) * (1 - smooth(s.t1 + .02, s.t1 + .2, t)); T.trail = .1 + go * .5; T.kick = go * .28; T.hem = s.atk === 'u' ? 10 : s.atk === 'd' ? 5 + go * 3 : 1 + go * 3; T.rip = .4 + go * 1.4; T.wind = go * 1.6; T.brow = 1; T.grit = 1 - go; T.open = go * (s.atk === 's' || s.atk === 'c' || s.atk === 'd' ? 1 : .55); T.eye = 1.1; T.nod = T.lean > 8 ? .12 : T.lean < -4 ? -.14 : 0; hard = 1; }
    if (s.tired && !s.atk) { T.open = Math.max(T.open, .25 + Math.sin(this.t * 4.4) * .12); T.brow = Math.min(T.brow, -.3); }
    T.sf = Math.max(6, Math.max(T.ax, T.bx) * .9 + 3) + T.kick * 6; T.sb = lerp(Math.min(-10, Math.min(T.ax, T.bx) * .9 - 4), -13 - c1 * c1 * 2, s.air || s.atk ? 0 : run * .85) - T.trail * 11;
    // sigue a la pose
    for (let n = Math.ceil(dt / .006), h = dt / n; n-- > 0;) for (const k in q) { const W = BODY_W[k] || [16, 1], body = hard === 1 && SWING_K.includes(k), w = Math.min(95, body ? 95 : W[0] * (1 + hard * .9)), z = body ? 1 : W[1]; v[k] += ((T[k] - q[k]) * w * w - v[k] * 2 * z * w) * h; q[k] += v[k] * h; }
    if (this.acc < 1 / 34) return false; this.acc = 0; return true;
  }
  draw(D, s) {
    if (s.ball >= 0) return drawBall(D, s.ball * 6, true);
    const q = this.q, n = { ...ACT.base, nx: q.nx, nz: q.nz, no: 0, fx: q.fx, fz: q.fz, fo: clamp(q.fo), nod: q.nod, brow: q.brow, lift: q.lift, eye: this.bl < 0 && q.eye > .4 ? 0 : q.eye, open: clamp(q.open), grit: clamp(q.grit) };
    return drawPriest(D ? 'D' : 'A', 'E', 'z', this.t * 10 | 0, { cr: Math.round(q.cr), lean: q.lean, hem: clamp(q.hem, -1, 13), trail: clamp(q.trail, 0, .95), kick: clamp(q.kick, 0, .6), rip: Math.max(0, q.rip), wind: q.wind, sway: q.sway, hx: Math.round(q.hx), hy: Math.round(q.hy), guard: s.guard, arm: 0, blink: false, arms: true, t: this.t, live: n, skirt: true, tw: q.tw, sf: clamp(q.sf, 4, 24), sb: clamp(q.sb, -30, -5), legs: [{ x: q.ax, lift: Math.max(0, q.al), pitch: q.ap }, { x: q.bx, lift: Math.max(0, q.bl), pitch: q.bp }] });
  }
}
// Media luna del golpe: se pinta entera cada vez, del canto brillante hacia dentro, y la cola se deshace en tramado
const SLASH = { W: 132, H: 124, X: 66, Y: 62 };
function drawSlash(sp, a0, a1, L, heat) { // ángulos de la cadena: 0 abajo, PI/2 delante
  sp.m.fill(0); sp.e.fill(0); const span = Math.abs(a1 - a0); if (span < .05) return sp; const dir = Math.sign(a1 - a0), B = [8, 4, 2, 1];
  for (let y = -60; y < 60; y++) for (let x = -64; x < 64; x++) { const d = Math.hypot(x, y); if (d > L + 3 || d < L * .35) continue; let a = Math.atan2(x, y), u = (a1 - a) * dir; u -= Math.floor(u / 6.2832) * 6.2832; if (u > span) continue; const k = 1 - u / span, w = (L + 2 - d) / (L * (.1 + .5 * k)); if (w > 1 || w < 0) continue;
    const g = k * heat * (1 - w * .75); if (g < ((x * 2 + y * 3 & 3) * 4 + (x + y & 3) + 1) / 17 * .8) continue; sp.set(SLASH.X + x, SLASH.Y + y, g > .62 ? M.BONE : M.GOLD, g > .62 ? 7 : 3 + g * 6, 0, 1, 1); }
  return sp;
}
// Destello del impacto: estrella de cuatro puntas que se abre y se parte
function drawHit(i) { const sp = new Spr(44, 44, 22, 22), R = [9, 19, 21][i], w = [5, 3.4, 1.4][i]; for (let y = -21; y < 22; y++) for (let x = -21; x < 22; x++) { const ax = Math.abs(x), ay = Math.abs(y), d = Math.hypot(x, y), on = ax + ay < w * 1.5 || ax < w * (1 - ay / R) || ay < w * (1 - ax / R), diag = Math.abs(ax - ay) < w * .5 * (1 - d / (R * .9)); if (!on && !diag || d > R || i === 2 && d < 9) continue; sp.set(22 + x, 22 + y, d < R * .45 ? M.BONE : M.GOLD, d < R * .45 ? 7 : 6, 0, 1, 1); } return sp; }
