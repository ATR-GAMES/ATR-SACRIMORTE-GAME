'use strict';
// Herramientas de pintado: cada píxel lleva material, tono, normal, emisión y altura.
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function RNG(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(x, y, s = 0) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), fx), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), fx), fy);
}
const fbm = (x, y, s = 0) => vnoise(x, y, s) * .55 + vnoise(x * 2.1, y * 2.1, s + 7) * .3 + vnoise(x * 4.3, y * 4.3, s + 13) * .15;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
// Luz con la que se "dibuja" el volumen: luna arriba a la izquierda.
const lit = (nx, ny, nz) => nx * -.6 + ny * .2 + nz * .65;

class Spr {
  constructor(w, h, ax, ay) {
    this.w = w; this.h = h; this.ax = ax === undefined ? w >> 1 : ax; this.ay = ay === undefined ? h - 2 : ay;
    const n = w * h;
    this.m = new Uint8Array(n); this.s = new Float32Array(n); this.nx = new Float32Array(n); this.ny = new Float32Array(n);
    this.e = new Float32Array(n); this.z = new Int16Array(n).fill(-1);
  }
  set(x, y, m, s, nx = 0, ny = 1, e = 0, z = -1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.m[i] = m; this.s[i] = s; this.nx[i] = nx; this.ny[i] = ny; this.e[i] = e; this.z[i] = z;
  }
  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.m[y * this.w + x]; }
  add(x, y, ds) { if (this.at(x, y)) this.s[y * this.w + x] += ds; }
  // fn(x,y) -> [m,s,nx,ny,e,z] | null
  area(x0, y0, x1, y1, fn) {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, y1); y++)
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(this.w - 1, x1); x++) { const r = fn(x, y); if (r) this.set(x, y, ...r); }
  }
  ell(cx, cy, rx, ry, m, base = 3, k = 2.4, e = 0) {
    this.area(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      const n = Math.sqrt(1 - d); return [m, base + lit(u, n, -v) * k, u, n, e];
    });
  }
  limb(x0, y0, x1, y1, r0, r1, m, base = 3, k = 2.4, e = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1, l = Math.sqrt(L);
    this.area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L), px = x - x0 - dx * t, py = y - y0 - dy * t;
      const r = Math.max(.55, lerp(r0, r1, t)), d = Math.hypot(px, py);
      if (d > r) return null;
      // normal solo transversal: así las juntas entre tramos no se ven anilladas
      const c = l > 3 ? ((x - x0) * -dy + (y - y0) * dx) / l / r : 0, u = l > 3 ? clamp(-dy / l * c, -1, 1) : px / r, v = l > 3 ? clamp(dx / l * c, -1, 1) : py / r, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return [m, base + lit(u, n, -v) * k, u, n, e];
    });
  }
  line(x0, y0, x1, y1, m, s, e = 0) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(lerp(x0, x1, i / n), lerp(y0, y1, i / n), m, s, 0, 1, e);
  }
  // Contorno selectivo: oscurece el borde en sombra, respeta el iluminado.
  outline(k = 2.2) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x; if (!this.m[i] || this.e[i] > .3) continue;
      if (!this.at(x + 1, y) || !this.at(x, y + 1)) add.push(i, k);
      else if (!this.at(x - 1, y) || !this.at(x, y - 1)) add.push(i, -.6);
    }
    for (let i = 0; i < add.length; i += 2) this.s[add[i]] -= add[i + 1];
    return this;
  }
  // Copia sin los márgenes vacíos, con el mismo punto de apoyo
  trim() {
    let l = this.w, r = -1, t = this.h, b = -1; for (let y = 0, i = 0; y < this.h; y++) for (let x = 0; x < this.w; x++, i++) if (this.m[i]) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; b = y; }
    if (r < 0 || (r - l + 1) * (b - t + 1) > this.w * this.h * .9) return this;
    const q = new Spr(r - l + 1, b - t + 1, this.ax - l, this.ay - t); for (let y = 0; y < q.h; y++) for (const k of ['m', 's', 'nx', 'ny', 'e', 'z']) { const o = (y + t) * this.w + l; q[k].set(this[k].subarray(o, o + q.w), y * q.w); } return q;
  }
  // Deforma por filas: nada en este pueblo está recto.
  warp(fn) {
    for (let y = 0; y < this.h; y++) {
      const d = Math.round(fn(y)); if (!d) continue;
      for (const k of ['m', 's', 'nx', 'ny', 'e', 'z']) {
        const a = this[k], row = a.slice(y * this.w, (y + 1) * this.w);
        for (let x = 0; x < this.w; x++) { const sx = x - d; a[y * this.w + x] = sx >= 0 && sx < this.w ? row[sx] : (k === 'z' ? -1 : 0); }
      }
    }
    return this;
  }
  // Empaqueta a dos texturas RGBA8: [material,tono,emisión] y [nx,ny,altura]
  bake(A, B, W, ox, oy) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x; if (!this.m[i]) continue;
      const o = ((oy + y) * W + ox + x) * 4;
      A[o] = this.m[i]; A[o + 1] = clamp(Math.floor(this.s[i] + .5 + (bayer(x, y) - .5) * .55), 0, 7) * 36;
      A[o + 2] = clamp(this.e[i]) * 255; A[o + 3] = 255;
      B[o] = clamp(this.nx[i] * .5 + .5) * 255; B[o + 1] = clamp(this.ny[i] * .5 + .5) * 255;
      const z = clamp(Math.round(this.z[i] >= 0 ? this.z[i] : this.ay - y), 0, 1023); B[o + 2] = z & 255; B[o + 3] = z >> 8;
    }
  }
}

// Sillares: devuelve [tono, nx, ny] relativo
function brick(x, y, bw, bh, seed) {
  const r = Math.floor(y / bh), ox = x + (r & 1) * (bw >> 1) + Math.floor(hash(r, 3, seed) * 3), c = Math.floor(ox / bw);
  const fx = ox - c * bw, fy = y - r * bh, h = hash(c, r, seed);
  if (fx === 0 || fy === bh - 1) return [-1.9, 0, 1];
  let s = (h - .5) * 1.3; if (fy === 0) s += .8; if (fx === 1) s += .35; if (fx === bw - 1) s -= .5;
  if (h > .9 && hash(x, y, seed) > .5) s -= .8;
  return [s, fx === 1 ? -.5 : fx === bw - 1 ? .5 : 0, .85];
}
// Raíces de corrupción trepando por un sprite
function tendrils(sp, rand, starts, len, up = 1) {
  const walk = (x, y, a, n, r) => {
    for (let i = 0; i < n; i++) {
      a += (rand() - .5) * .7; a = lerp(a, -Math.PI / 2 * up, .04);
      x += Math.cos(a); y += Math.sin(a);
      const X = Math.round(x), Y = Math.round(y); if (!sp.at(X, Y)) continue;
      const w = r * (1 - i / n), z = sp.z[Y * sp.w + X];
      sp.add(X + 1, Y + 1, -1.2);
      sp.set(X, Y, M.VEIN, 2 + w * 1.6, -.3, .9, .22 + .3 * w, z);
      if (w > 1 && sp.at(X + 1, Y)) sp.set(X + 1, Y, M.VEIN, 1.4, .4, .9, .1, z);
      if (rand() < .026 && n > 14) walk(x, y, a + (rand() < .5 ? 1 : -1) * .9, (n - i) * .6, w * .8);
    }
  };
  for (const [x, y] of starts) walk(x, y, -Math.PI / 2 * up + (rand() - .5), len * (.6 + rand() * .7), 1.8);
}
