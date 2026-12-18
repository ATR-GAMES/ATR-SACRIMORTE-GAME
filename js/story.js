'use strict';
// ---------- Prólogo: la misa, el demonio, el conjuro y el primer combate ----------
// Cada escena es un generador: cede el control y se reanuda cuando pasa el tiempo o se cumple algo.
// Reparto de feligreses: [tipo, variante, x, y]
// [banco, asiento (0 cerca, 1 al fondo), tipo, variante]
const PARISH = [[0, 1, 0, 0], [0, 0, 1, 0], [2, 1, 2, 0], [4, 1, 1, 1], [4, 0, 0, 1], [6, 0, 2, 1], [16, 1, 0, 0], [18, 1, 1, 0], [18, 0, 2, 1], [22, 0, 0, 1], [1, 1, 1, 1], [3, 1, 0, 0], [3, 0, 2, 0], [5, 1, 1, 0], [17, 1, 2, 0], [19, 1, 0, 1], [21, 1, 1, 1],
  [7, 1, 0, 1], [5, 0, 1, 1], [2, 0, 2, 0], [6, 1, 1, 0], [1, 0, 2, 1]]; // los cinco últimos echan a correr
// Los que corren: [retraso, carril, dónde los alcanza el demonio, dónde queda el cuerpo x, y]; el último se salva por un palmo
const RUNNERS = { 17: [.92, 422, 34, 74, 437], 18: [.72, 433, 4, -26, 446], 19: [.5, 418, -24, -80, 436], 20: [.9, 428, 14, 28, 442], 21: [.6, 437, -128] };

function Story(g) {
  const { pr, fx, cam, emit, boom, dust, keys } = g, $ = id => document.getElementById(id), box = $('say'), who = box.querySelector('b'), txt = box.querySelector('span'), hint = $('hint'), hud = $('hud');
  const act = new Actor(), A = (n, w) => { act.line = []; act.go(n, w); }, play = (...l) => act.play(...l); // el padre en escena
  const S = { act, zoom: null, on: false, lock: false, noVision: false, cam: null, fr: null, raise: null, indoor: 0, curse: [0, 0, 0, 0], hole: [CAT.hole, 372 - DOME.hole, 0], eye: 1, moon: 1, dark: 0, demon: null, foes: [], debris: [], allAlive: false, maxHp: 6, hp: 6, auto: null, alarm: false, taint: 0, phase: '' };
  let gen = null, wait = 0, until = null, next = false, t = 0, L = null, flicker = 0;

  // --- texto
  const key = () => { if (S.lock) next = true; };
  function* say(name, text, dem) { who.textContent = name; box.classList.toggle('dem', !!dem); box.classList.add('on'); next = false; const T0 = t, n = text.length, cps = dem ? 24 : 34; let full = false; act.talk = false;
    for (;;) { act.talk = name === 'El padre' && !full && !/[.…,¿?]/.test(text[(t - T0) * cps | 0] || '.'); let k = (t - T0) * cps | 0; if (next && !full) { full = true; next = false; } if (full) k = n; txt.textContent = text.slice(0, k); if (k >= n) { full = true; break; } yield 0; }
    act.talk = false; const T1 = t; while (!next && t - T1 < 1.1 + n * .035) yield 0; next = false; }
  const hush = () => box.classList.remove('on');
  function* tween(s, fn) { const T0 = t; for (;;) { const u = clamp((t - T0) / s); fn(u); if (u >= 1) return; yield 0; } }
  const ease = u => u * u * (3 - 2 * u);

  // --- vida: velas que se apagan
  function drawHud() { const N = S.maxHp, c = hud.getContext('2d'), w = 84, h = 28; if (hud.width !== w) { hud.width = w; hud.height = h; } c.clearRect(0, 0, w, h);
    for (let i = 0; i < N; i++) { const x = 4 + i * 13, lit = i < S.hp, H = lit ? 13 : 5, y = 25, p = (a, b, d, e, col) => { c.fillStyle = col; c.fillRect(a, b, d, e); }; p(x - 1, y - H - 1, 8, H + 3, '#050409'); p(x - 2, y, 10, 2, '#050409'); p(x, y - H, 6, H, lit ? '#ddd0ae' : '#6e5a58'); p(x, y - H, 2, H, lit ? '#fff8e0' : '#a8967e'); p(x + 4, y - H, 2, H, lit ? '#a8967e' : '#3a2c34'); p(x - 1, y, 8, 1, '#a8967e');
      if (lit) { const f = (t * 8 + i * 2 | 0) % 3 - 1; p(x + 1, y - H - 6, 4, 5, '#c88420'); p(x + 2, y - H - 7, 2, 6, '#f6c850'); p(x + 2 + (f > 0 ? 1 : 0), y - H - 9, 1, 2, '#f6c850'); p(x + 2, y - H - 4, 2, 3, '#fff6c0'); } else p(x + 2, y - H - 2, 1, 2, '#292138'); } }

  // --- feligreses
  const body = f => ({ s: 'folk' + f.id, x: f.x, y: f.y, flip: f.face < 0, zo: f.z });
  function cast() { S.foes = PARISH.map(([n, seat, k, b], i) => [k, b, PEWS[n][0] + SEAT[seat] * SKEW - 2, PEWS[n][1] - SEAT[seat]]).map(([k, b, x, y], i) => ({ k, b, x, y, x0: x, y0: y, an: 'q0', st: 'pray', t: i * .37, hp: 4, max: 4, face: -1, vx: 0, vy: 0, ph: i * 1.7, mix: 0, side: i & 1 ? 1 : -1, foe: true, flash: 0, wake: 0, id: i, soul: new Soul(i), dem: false, z: 0, run: RUNNERS[i] })); crowd('mass'); for (const f of S.foes) { f.soul.step(); f.soul.q = { ...f.soul.to }; } paintFolk(0, true); }
  // a todos les llega el mismo momento, y cada uno lo vive a su manera
  const gazeAt = m => m === 'p' ? pr.x : S.demon ? S.demon.x : CAT.hole, crowd = name => { for (const f of S.foes) if (f.st !== 'dead' && f.st !== 'run') f.soul.beat(name, f, gazeAt); };
  const FIGHT = { walk: 1, wind: 1, claw: 1, rest: 1, hurt: 1, fly: 1, down: 1, getup: 1, melt: 1 }, LIVE = { ...FIGHT, run: 1, pray: 1, scared: 1, doom: 1, turn: 1 }, slot = new Spr(110, 100, 55, 94);
  function paintFolk(dt, all) { const R = g.R(), x0 = cam.x - 70, x1 = cam.x + R.vw + 70;
    for (const f of S.foes) { const s = f.soul, live = LIVE[f.st], seen = all || f.x > x0 && f.x < x1; let key = f.st === 'dead' ? 'dead' : f.st === 'wax' ? s.key : f.an, go = all; if (live) { if (FIGHT[f.st]) { if (s.st !== f) { s.st = f; s.mark = ''; } const v = Math.hypot(f.vx, f.vy * 1.4); s.mv = (s.mv || 0) + (smooth(4, 24, v) - (s.mv || 0)) * Math.min(1, dt * 10); s.wp = (s.wp || 0) + v * dt / 33 * (f.vx * f.face < 0 ? -1 : 1); const m = f.st + (f.n || 0); if (s.mark !== m) { s.mark = m; s.drive(f.st, f); } } if (s.update(dt)) go = true; key = 'live'; } if (key !== s.key) go = true; if (!go || !seen) { if (go) s.key = ''; continue; } s.key = key; if (f.st === 'wax') continue;
      const a = f.st === 'dead' ? drawDead(f.k, f.b, s.look) : drawFolk(f.k, f.b, f.dem || !live, live && f.dem ? 't' : f.an[0], live && f.dem ? 0 : +f.an[1], live ? s.pose() : null, s.look), ox = 55 - a.ax, oy = 94 - a.ay; slot.m.fill(0); slot.e.fill(0);
      for (let y = Math.max(0, -oy); y < Math.min(a.h, 100 - oy); y++) for (const k of ['m', 's', 'nx', 'ny', 'e', 'z']) slot[k].set(a[k].subarray(y * a.w, y * a.w + a.w), (y + oy) * 110 + ox); R.patch('folk' + f.id, slot); } }
  const alive = f => f.st !== 'wax' && f.st !== 'melt' && f.st !== 'dead' && f.st !== 'doom';
  const setSt = (f, st) => { f.n = (f.n || 0) + 1; f.st = st; f.t = 0; f.done = false; };
  function melt(f) { setSt(f, 'melt'); boom(f.x, 34, 24, 90, [1, .75, .3, .9]); for (let i = 0; i < 26; i++) emit(f.x + (Math.random() - .5) * 16, f.y + .5, Math.random() * 50, { vz: 30 + Math.random() * 50, life: .9, s: 2, c0: [.9, .66, .25, .8] }); }
  // encajar: cada golpe lo dobla hacia un lado distinto; los fuertes lo mandan por los aires y, si sigue en el aire, se le puede volver a dar
  function hitFoe(f, dmg, dir, k) { f.hold = .035 + Math.min(3, dmg) * .02; f.hp -= dmg; f.face = -dir; f.hit = k === 'b' || k === 'v' ? 0 : k === 'a' ? 1 : 2; const air = f.z > 2, up = { c: 190, s: 260, v: 200, d: 150 }[k] || 0; f.vx = dir * (air ? 70 : k === 'c' ? 190 : k === 's' ? 230 : k === 'd' ? 210 : 105 + dmg * 30);
    if (up || air) { setSt(f, 'fly'); f.vz = Math.max(up, air ? 135 : 0); f.z = Math.max(f.z, 1); f.hop = 0; } else if (f.hp <= 0) melt(f); else setSt(f, 'hurt'); }
  function struck(f) { // el zarpazo alcanza al padre
    const dir = Math.sign(pr.x - f.x) || 1; if (pr.inv || S.safe > 0 || S.hp <= 0) return;
    if (pr.guard >= 1 && pr.face === -dir) { f.vx = -dir * 190; f.hp -= 0; setSt(f, 'hurt'); f.hold = .05; fx.shake = Math.max(fx.shake, 2.4); boom(pr.x + pr.face * 22, 38, 16, 110, [1, .8, .4, .9]); pr.vx = dir * 60; return; }
    S.hp--; S.safe = 1.1; pr.act = 'hurt'; pr.at = 0; pr.vx = dir * 170; pr.face = -dir; fx.slow = .09; fx.shake = 4; boom(pr.x, 40, 22, 100, [.8, .1, .1, .6]); drawHud(); }
  function updateFoes(dt) {
    const act = S.foes.filter(f => f.wake && alive(f)), busy = act.filter(f => f.st === 'wind' || f.st === 'claw').length; let atk = busy;
    for (const f of S.foes) { if (f.st === 'dead') continue; if (f.hold > 0) { f.hold -= dt; continue; } f.t += dt; f.flash = Math.max(0, f.flash - dt); const dx = pr.x - f.x, dy = pr.y - f.y, ad = Math.abs(dx); let wx = 0, wy = 0;
      if (f.st === 'pray') f.an = S.alarm ? 'q2' : 'q' + ((f.t * 1.1 + f.ph | 0) & 1);
      else if (f.st === 'doom') f.an = 's' + ((f.t * 14 + f.ph | 0) & 1); // ve caer la lámpara
      else if (f.st === 'scared') { f.an = 's' + ((f.t * 11 + f.ph | 0) & 1); }
      else if (f.st === 'run') { // salta del banco al pasillo y corre hacia la puerta
        const [lag, lane, to] = f.run, gx = CAT.hole + to, T = 2; f.z = 0; if (f.t > lag) { const u = clamp((f.t - lag) / .34); f.y = lerp(f.y0, lane, u); if (Math.abs(f.y0 - lane) > 12) f.z = Math.sin(u * 3.14) * 22; wx = f.t < T ? (gx - f.x) / Math.max(.12, T - f.t) : 0; if (f.t < T) f.vx = wx; if (u === 1 && Math.random() < dt * 16) emit(f.x - 5, f.y, 2, { vx: -20, vz: 12 + Math.random() * 14, life: .4, s: 2, c0: [.42, .34, .3, .06] }); } if (f.t > T && f.soul.last !== 'caught') { f.vx = 0; f.soul.beat('caught', f, gazeAt); } }
      else if (f.st === 'turn') { if (!f.dem && f.t > .55 + f.ph % .5) { f.dem = true; for (let i = 0; i < 22; i++) emit(f.x + (Math.random() - .5) * 18, f.y + .5, 14 + Math.random() * 40, { vx: (Math.random() - .5) * 70, vz: (Math.random() - .3) * 70, life: .5, s: 2, c0: [.9, .08, .07, .8] }); } f.an = 't' + ((f.t * 7 + f.ph | 0) % 4); if (Math.random() < dt * 14) emit(f.x + (Math.random() - .5) * 12, f.y + .4, 20 + Math.random() * 30, { vz: 22, life: .6, s: 2, c0: [.7, .05, .06, .6] }); if (f.wake && f.t > f.wake) setSt(f, 'walk'); }
      else if (f.st === 'walk') {
        if (ad > 4) f.face = Math.sign(dx); const close = act.indexOf(f) < 3, R = close ? 37 : 92 + (f.ph % 3) * 16, sd = Math.sign(f.x - pr.x) || f.side, gx = pr.x + sd * R, gy = close ? pr.y + Math.sin(f.ph) * 3 : pr.y + Math.sin(f.ph + f.t * .5) * 26; wx = gx - f.x; wy = gy - f.y; const d = Math.hypot(wx, wy), sp = (close ? 64 : 44) + Math.sin(f.ph) * 8; if (d > 3) { wx = wx / d * sp; wy = wy / d * sp * .7; } else wx = wy = 0;
        for (const o of S.foes) if (o !== f && alive(o)) { const ex = f.x - o.x, ey = (f.y - o.y) * 2, q = Math.hypot(ex, ey); if (q < 26 && q > .1) { wx += ex / q * 46; wy += ey / q * 26; } }
        f.an = 'w' + ((f.t * 8 + f.ph | 0) % 6); if (!S.lock && atk < 2 && ad < 44 && Math.abs(dy) < 10 && f.t > .5 && S.hp > 0) { setSt(f, 'wind'); atk++; } }
      else if (f.st === 'wind') { f.an = 'a' + (f.t > .22 ? 1 : 0); wx = -f.face * 12; if (f.t > .22 && !f.done) { f.done = true; for (let i = 0; i < 7; i++) emit(f.x + f.face * 6, f.y + .5, 60, { vx: (Math.random() - .5) * 60, vz: (Math.random() - .5) * 60, life: .25, s: 2, c0: [1, .2, .12, 1] }); } if (f.t > .52) { setSt(f, 'claw'); } }
      else if (f.st === 'claw') { f.an = 'a2'; f.vx = f.face * 230 * (f.t < .13 ? 1 : .2); if (!f.done && dx * f.face > -8 && ad < 37 && Math.abs(dy) < 13 && pr.z < 24) { f.done = true; struck(f); } if (f.st === 'claw' && f.t > .24) setSt(f, 'rest'); }
      else if (f.st === 'rest') { f.an = f.t < .45 ? 'a3' : 'w0'; if (f.t > .85 + (f.ph % 1) * .5) setSt(f, 'walk'); }
      else if (f.st === 'hurt') { f.an = 'h0'; if (f.t > .34) setSt(f, f.t && f.wake ? 'walk' : 'turn'); }
      else if (f.st === 'fly') { f.an = 'h0'; f.vz -= (f.vz > 0 ? 560 : 760) * dt; f.z += f.vz * dt; if (f.z <= 0) { f.z = 0; for (let i = 0; i < 8; i++) emit(f.x + (Math.random() - .5) * 26, f.y + .3, 1, { vx: (Math.random() - .5) * 70, vz: 8 + Math.random() * 22, life: .4, s: 2, c0: [.3, .25, .28, 0] }); if (!f.hop && f.vz < -110) { f.hop = 1; f.vz *= -.34; f.vx *= .6; fx.shake = Math.max(fx.shake, 2); } else if (f.hp <= 0) melt(f); else setSt(f, 'down'); } }
      else if (f.st === 'down') { f.an = 'h0'; if (f.t > .5 + f.ph % .25) setSt(f, 'getup'); }
      else if (f.st === 'getup') { f.an = 'w0'; if (f.t > .34) setSt(f, f.wake ? 'walk' : 'turn'); }
      else if (f.st === 'melt') { f.an = 'h0'; f.mix = clamp(f.t / .9); if (f.mix >= 1) { setSt(f, 'wax'); const s = L.A.wax0; L.flames.push({ x: f.x + s.hx * (f.face < 0 ? -1 : 1), y: f.y + .2, z: s.head, ph: f.ph, tmp: 1 }); L.lights.push({ x: f.x, y: f.y + 5, z: s.head + 8, r: 58, i: .75, flick: .25, red: 1, ph: f.ph, tmp: 1 }); } }
      if (f.st !== 'wax') { const q = Math.min(1, dt * (f.st === 'fly' ? .8 : f.st === 'hurt' || f.st === 'melt' ? 5 : 9)); if (f.st !== 'claw') { f.vx += (wx - f.vx) * q; f.vy += (wy - f.vy) * q; } else f.vy = 0; f.x = clamp(f.x + f.vx * dt, wallX(f.y) + 20, LV.X1 - 8); f.y += f.vy * dt; if (f.st !== 'pray' && f.st !== 'scared' && f.st !== 'doom' && f.st !== 'turn') { if (f.y > LV.Y1 - 1) f.y = Math.max(LV.Y1 - 1, f.y - 70 * dt); if (f.y < LV.Y0) f.y = Math.min(LV.Y0, f.y + 70 * dt); } } }
    // despiertan por tandas: nunca más de cuatro a la vez
    if (S.phase === 'combate' && act.length < 4) { const f = S.foes.find(f => !f.wake && alive(f)); if (f) f.wake = f.t + .2 + Math.random() * .5; }
  }

  // --- demonio
  const flames0 = on => { flicker = on; };
  function crash() { S.hole[2] = 1; L.cat.hole.s = 'dome3'; L.cat.rubble.hide = false; for (const p of L.cat.pews) if (p.broken) { for (const q of p.parts) q.hide = true; p.wreck.hide = false; } }
  // la salida: vidrieras, lámparas y lo que quedaba de cúpula
  const glassOut = live => { L.cat.bays.forEach((b, i) => { b.s = 'bayB'; if (live) for (let k = 0; k < 90; k++) { const side = k & 1 ? 36 : -36; emit(b.x + 118 + side + (Math.random() - .5) * 46, 376, 112 + Math.random() * 170, { vx: (Math.random() - .5) * 190, vz: 40 - Math.random() * 120, g: 360, life: 1.3 + Math.random() * .6, s: 1 + (Math.random() * 3 | 0), c0: Math.random() < .3 ? [1, .62, .36, .8] : [.95, .14, .12, .8] }); } }); };
  const lamp = (c, st) => { c.st = st; c.z = 122; c.vz = 0; c.s.hide = st === 2; c.s.zo = 122; c.wreck.hide = st !== 2; if (!st) c.blood = 0; for (const p of L.cat.pews) if (p.lamp === c.x) { for (const q of p.parts) q.hide = st === 2; p.wreck.hide = st !== 2; } if (st === 1) for (const f of under(c)) { setSt(f, 'doom'); f.soul.beat('blown', f, gazeAt); f.soul.line = [['d1', .25, 18], ['shield', 9, 18]]; f.soul.next = 0; } for (const f of c.fl) { if (f.x0 === undefined) f.x0 = f.x; f.x = st ? -9999 : f.x0; } const l = L.lights.find(l => l.x === c.x && l.y === 396); if (l) { if (l.i0 === undefined) l.i0 = l.i; l.i = st ? 0 : l.i0; } };
  // la lámpara mata a quien tiene debajo
  const under = c => S.foes.filter(f => Math.abs(f.x0 - c.x) < 66 && f.y0 < 410);
  const gore = (x, y, n, v, z = 14) => { for (let i = 0; i < n; i++) { const a = Math.random() * 3.14; emit(x + (Math.random() - .5) * 22, y + Math.random() * 8, z + Math.random() * 12, { vx: Math.cos(a) * v * (.3 + Math.random()), vz: Math.sin(a) * v * (.4 + Math.random()), g: 430, life: .7 + Math.random() * .7, s: 1 + (Math.random() * 3 | 0), c0: Math.random() < .3 ? [.85, .06, .07, .25] : [.5, .015, .035, .12] }); } };
  function crush(c, live) { for (const f of under(c)) if (f.st !== 'dead') { setSt(f, 'dead'); f.hp = 0; f.wake = 0; f.vx = f.vy = 0; f.x = f.y0 < 388 ? lerp(f.x0, c.x, .1) : lerp(f.x0, c.x, .75); f.y = f.y0 < 388 ? 383 : 397; f.face = f.x0 < c.x ? 1 : -1; if (live) gore(f.x, f.y, 60, 190); } if (!c.blood) c.blood = live ? .001 : 1; }
  const bolt = () => { for (const f of S.foes) if (f.run) { setSt(f, 'run'); f.soul.beat('run', f, gazeAt); f.soul.line = [['rise', f.run[0], 12, 'd'], ['run', 60, 15, 'd']]; } };
  // el demonio aterriza sobre los que huían
  function trample(live) { for (const f of S.foes) if (f.run) { const [, lane, to, x, y] = f.run; f.z = f.vx = f.vy = 0; if (x === undefined) { f.x = CAT.hole + to; f.y = lane; continue; } setSt(f, 'dead'); f.hp = f.wake = 0; f.x = CAT.hole + x; f.y = y; f.face = x < 0 ? -1 : 1; if (live) gore(f.x, f.y, 70, 230); } S.trod = live ? .001 : 1; }
  const PIECES = [[-190, 386, 1], [-132, 462, 2], [-96, 384, 3], [-40, 466, 1], [22, 380, 3], [70, 464, 2], [118, 388, 2], [176, 460, 3], [206, 384, 1], [-240, 466, 0], [-8, 390, 2], [150, 470, 0], [-160, 380, 0], [48, 470, 0]];
  const slab = ([dx, y, k], i, live) => ({ s: 'chunk' + k, x: CAT.hole + dx, y, z: live ? 470 + (i * 37 % 120) + i * 34 : 0, vz: live ? 60 : 0, k, flip: !!(i & 1), rest: !live });
  function ruin(live) { L.cat.hole.s = 'dome4'; if (!live) { glassOut(false); for (const c of L.cat.chands) lamp(c, 2); } S.debris = PIECES.map((p, i) => slab(p, i, live)); }
  function tumble(dt) { // lo que cae
    for (const c of L.cat.chands) if (c.st === 1) { c.vz -= 560 * dt; c.z += c.vz * dt; c.s.zo = c.z; if (c.z < 20 && !c.blood) { crush(c, true); fx.stop = .07; } if (c.z < -26) { gore(c.x, 392, 90, 230, 4); lamp(c, 2); fx.shake = Math.max(fx.shake, 12); boom(c.x, 16, 46, 210, [.9, .6, .3, .5]); for (let i = 0; i < 40; i++) emit(c.x + (Math.random() - .5) * 120, 390, 6, { vx: (Math.random() - .5) * 160, vz: 60 + Math.random() * 130, g: 340, life: 1, s: 2, c0: [.42, .36, .34, .2] }); } }
    for (const c of L.cat.chands) if (c.blood) { c.blood = Math.min(1, c.blood + dt / 6.5); c.wet = (c.wet || 0) + dt; if (Math.random() < dt * (c.wet < 8 ? 16 : 4)) emit(c.x + (Math.random() - .5) * 118, 386, 16 + Math.random() * 22, { g: 300, life: .42, s: 2, c0: [.6, .02, .04, .15] }); } // gotea de los aros
    if (S.trod) S.trod = Math.min(1, S.trod + dt / 4);
    for (const c of S.debris) if (!c.rest) { c.vz -= 520 * dt; c.z += c.vz * dt; if (c.z <= 0) { c.z = 0; c.rest = true; fx.shake = Math.max(fx.shake, 3 + c.k * 2.2); for (let i = 0; i < 8 + c.k * 8; i++) emit(c.x + (Math.random() - .5) * 40, c.y, 3, { vx: (Math.random() - .5) * 130, vz: 30 + Math.random() * 80, g: 240, life: .9, s: 2, c0: [.40, .34, .33, .12] }); } } }
  function corrupt(r) { const lf = g.life, W = LV.W >> 3, H = LV.H >> 3; for (let y = 40; y < H; y++) for (let x = CAT.x0 >> 3; x < W; x++) if (Math.abs(x * 8 - CAT.hole) < r) lf[y * W + x] = Math.max(0, lf[y * W + x] - .12); }
  function reset() { unzoom(); // deja la nave como antes de la misa
    L.cat.hole.s = 'dome'; L.cat.door.s = 'bayDoor'; L.cat.rubble.hide = true; for (const p of L.cat.pews) { for (const q of p.parts) q.hide = false; if (p.wreck) p.wreck.hide = true; } clearWax(); for (const b of L.cat.bays) b.s = 'bay'; for (const c of L.cat.chands) lamp(c, 0); S.debris = []; S.hole[2] = 0; S.curse = [0, 0, 0, 0]; S.demon = null; S.eye = 0; S.trod = 0; S.taint = 0; S.alarm = false; S.auto = null; }
  function clearWax() { L.flames = L.flames.filter(f => !f.tmp); L.lights = L.lights.filter(f => !f.tmp); }
  // polvo y cascotes que caen de la cúpula
  const shed = (n, z = 500, w = 80) => { for (let i = 0; i < n; i++) emit(CAT.hole + (Math.random() - .5) * 2 * w, 420 + Math.random() * 20, z + (Math.random() - .5) * 90, { vx: (Math.random() - .5) * 40, vz: -20 - Math.random() * 40, g: 320, life: 1.8, s: 1 + (Math.random() * 3 | 0), c0: [.40, .34, .30, .06] }); };
  const zone = n => Object.assign(LV, ZONES[n]);
  const camAt = (x, up, sp = 2) => { S.cam = { x, up, sp }; };

  // Acercamientos: la cámara se desliza hacia algo y vuelve, sin cortes. w es la prisa (1 muy lento, 4 rápido)
  const Z = { z: 1, v: 0, to: 1, w: 2, x: 0, y: 0, at: null };
  const push = (at, z = 1.5, w = 1.7) => { Z.at = at; Z.to = z; Z.w = w; }, close = (dx = 34, dz = 44, w) => push(() => [pr.x + dx * pr.face, pr.y - dz], 1.5, w), wide = (w = 1.9) => { Z.to = 1; Z.w = w; }, unzoom = () => { Z.z = Z.to = 1; Z.v = 0; S.zoom = null; };
  function glide(dt) { if (Z.at) { const [x, y] = Z.at(), k = Z.z < 1.004 ? 1 : Math.min(1, dt * 2.4); if (Z.to > 1) { Z.x += (x - Z.x) * k; Z.y += (y - Z.y) * k; } } Z.v += ((Z.to - Z.z) * Z.w * Z.w * 2 - Z.v * Z.w * 2.83) * dt; Z.z += Z.v * dt; S.zoom = Z.z > 1.002 ? [Z.z, Z.x, Z.y] : null; }
  function* mass() {
    S.phase = 'misa'; zone('catedral'); reset(); cast(); Object.assign(S, { on: true, lock: true, noVision: true, raise: 1, indoor: 1, allAlive: true, hp: S.maxHp, fr: null, dark: 0 }); Object.assign(act, { on: true, cens: false, talk: false }); act.roll().snap('read');
    play([0, 'read'], [1.1, 'line', 2], [3, 'read', 5], [3.7, 'page', 7], [4.5, 'read', 6], [5.6, 'greet', 5]);
    pr.x = CAT.mass; pr.y = 424; pr.face = 1; pr.act = null; S.auto = null; pr.guard = 0; pr.z = 0; hud.classList.remove('on'); hint.textContent = matchMedia('(pointer:coarse)').matches ? 'Toca aquí para saltar la escena' : 'Esc: saltar la escena'; hint.classList.add('on');
    camAt(CAT.x0 + 118, 300, 99); yield 1.4; camAt(CAT.x0 + 150, 62, 1.1); yield 3.2; camAt(CAT.mass + 110, -14, 1); yield 2.6;
    play([0, 'greet', 5], [1, 'finger', 7], [3.2, 'heart', 5]); yield* say('El padre', 'Hermanos, mientras quede una vela encendida, la noche no ha ganado.');
    A('amen', 5); crowd('amen'); camAt(CAT.mass + 190, -14, .9); yield* say('Los fieles', 'Así sea.');
    close(112, 52, 1); play([0, 'heart', 5], [1.5, 'elevate', 4]); yield* say('El padre', 'No temáis a la oscuridad. Yo os guardo. Y arriba hay quien nos…'); hush();
    // tiembla
    A('freeze', 18); S.alarm = true; crowd('rumble'); fx.shake = 3; flames0(1); rain(10); yield .8; crowd('murmur'); play([0, 'ear', 17], [1, 'ear2', 9]); yield 1.9; A('brace', 17); crowd('quake'); fx.shake = 6; rain(26); yield .8; // se queda helado, escucha, y el segundo temblor lo agarra a la mesa
    A('ask', 8); crowd('murmur'); yield* say('El padre', '¿Qué ha sido eso?'); hush(); play([0, 'sign1', 13], [.34, 'sign2', 14], [.6, 'sign3', 14], [.86, 'sign4', 14], [1.2, 'ask', 8]); yield 1.3; wide(1.7); hint.classList.remove('on');
    // la cámara sube a la cúpula: entera, luego herida, luego al rojo
    camAt(CAT.hole, 402, 1.5); for (let i = 0; i < 9; i++) { fx.shake = 1.5 + i * .25; shed(3 + i); yield .24; }
    const hit = (n, sh) => { L.cat.hole.s = 'dome' + n; fx.shake = sh; fx.stop = .07; S.flash = .3 * n; S.flashZ = 500; shed(60 * n, 530, 60); };
    hit(1, 9); crowd('hit'); yield .85; crowd('fear');
    A('terror', 8); shed(20); fx.shake = 3; yield .5; hit(2, 13); crowd('hit'); for (let i = 0; i < 5; i++) { yield .15; fx.shake = 4 + i * 1.5; shed(14, 480, 100); }
    // revienta: el demonio llena el boquete, mira, y se deja caer
    crash(); crowd('hit'); fx.shake = 20; fx.stop = .16; S.flash = 1; boom(CAT.hole, 540, 120, 300, [.5, .42, .36, .1]); for (let i = 0; i < 190; i++) emit(CAT.hole + (Math.random() - .5) * 130, 400 + Math.random() * 40, 490 + Math.random() * 110, { vx: (Math.random() - .5) * 260, vz: 60 - Math.random() * 220, g: 420, life: 2, s: 2 + Math.random() * 4 | 0, c0: [.34, .29, .28, .1] });
    const rig = new Demon(), d = S.demon = { x: CAT.hole, y: 371.9, z: 330, t: 0, rig }, go = (n, w) => rig.go(n, w); rig.snap('above'); rig.split = true; yield 1;
    for (const i of [1, 2]) { go('reach' + i, 9); yield .62; go('grip' + i, 24); yield .13; fx.shake = 10; fx.stop = .05; const hx = CAT.hole + (i === 1 ? -GRIP.l : GRIP.r); shed(26, 455, 100); for (let k = 0; k < 34; k++) emit(hx + (Math.random() - .5) * 34, 429, 438 + Math.random() * 22, { vx: (Math.random() - .5) * 70, vz: 20 - Math.random() * 70, g: 320, life: 1.6, s: 1 + (Math.random() * 3 | 0), c0: [.42, .36, .32, .06] }); yield .5; } // una garra, luego la otra
    go('peek', 3.4); for (let i = 0; i < 7; i++) { fx.shake = 2; shed(7, 450, 90); yield .24; } crowd('fear'); go('open', 13); yield .5; go('hunt', 7); yield .85;
    crowd('roar'); go('roar0', 11); yield .16; rig.jit = 1; S.flash = .35; S.flashZ = 480; for (let i = 0; i < 9; i++) { fx.shake = 9 - i * .6; shed(16, 480, 110); for (let k = 0; k < 14; k++) emit(d.x + (Math.random() - .5) * 16, 430, 465, { vx: (Math.random() - .5) * 240, vz: -60 - Math.random() * 130, life: .5, s: 2, c0: [1, .16, .08, .9] }); yield .1; }
    // abajo, unos cuantos saltan de los bancos y corren hacia la puerta: justo por debajo
    camAt(CAT.hole - 125, -14, 2.6); bolt(); crowd('fear'); yield 1.45; // la cámara baja con el rugido y los encuentra ya corriendo
    // se arranca del agujero, cae en picado, frena con las alas y clava las manos
    rig.jit = 0; rig.split = false; go('dive', 13); d.y = 428; d.z += 56; fx.shake = 12; shed(80, 460, 100); boom(d.x, d.z + 80, 40, 200, [.5, .42, .36, .1]);
    yield* tween(.46, u => { d.z = lerp(386, 104, u * u); }); go('brake', 20); dust(26, 170, d.x); yield* tween(.42, u => { d.z = 104 - Math.sin(u * 3.14) * 22 + u * 8; }); go('land', 19); yield* tween(.13, u => { d.z = 112 * (1 - u * u); });
    A('shield', 20); trample(true); S.flashZ = 180; d.z = 0; fx.shake = 22; fx.stop = .16; dust(40, 150, d.x); boom(d.x, 6, 60, 260, [.5, .42, .40, .1]); boom(d.x, 12, 30, 200, [.9, .2, .1, .8]);
    for (const f of S.foes) if (f.st !== 'dead') { setSt(f, 'scared'); f.vx = Math.sign(f.x - d.x) * 150; } crowd('panic'); for (const f of S.foes) if (f.run && f.st !== 'dead') f.soul.beat('spared', f, gazeAt); S.raise = .86;
    yield .5; push(() => [CAT.hole - 60, 400], 1.5, 1.9); yield 2; A('awe', 4); go('loom0', 5); wide(1.6); yield 1.5; go('reveal', 8); yield .3; crowd('roar'); play([0, 'terror', 14], [.45, 'shield', 14]); rig.jit = .7; fx.shake = 9; dust(24, 190, d.x); boom(d.x, 130, 40, 230, [.9, .16, .08, .8]); yield .9; rig.jit = 0; go('base', 5);
    play([0, 'terror', 6], [.5, 'gather', 5], [1.5, 'resolve', 6]); camAt(Math.min(CAT.hole - 168, CAT.mass - 74 + g.R().vw / 2), -14, 1.2); yield .4; crowd('plead'); yield 1.9; act.cens = true; // traga saliva, cierra los ojos y decide salir
    const creep = function* (pose, pace, ...to) { A(pose, 7); S.pace = pace; S.auto = to; while (S.auto) { if (Math.random() < .05) emit(pr.x + 4, pr.y + 1, 70, { vx: 14 + Math.random() * 14, vz: 16, g: 190, life: .55, s: 1, c0: [.7, .82, .95, .3] }); yield .03; } S.pace = 1; }; // va sudando
    yield* creep('creep', .4, [CAT.altar - 34, 449], [CAT.altar + 6, 449]);
    go('loom0', 7); rig.jit = .3; fx.shake = 4; A('flinch', 18); pr.vx = -46; yield .75; rig.jit = 0; A('gulp', 6); yield .8; go('base', 4); // el demonio se le asoma: da un respingo, traga saliva y sigue
    camAt(CAT.hole - 150, -14, .8); yield* creep('creep', .42, [CAT.altar + 46, 447]); yield* creep('creep2', .58, [CAT.front, 426]); A('face', 5); yield .5; // sale de detrás del altar y se planta ante los suyos
    const D = function* (s, pose, later, w = 7) { go(pose, w); d.later = later && [d.t + later[0], later[1], later[2] || 10]; rig.talk = 1; yield* say('El demonio', s, true); rig.talk = 0; d.later = null; };
    play([0, 'face', 6], [.5, 'recoil', 15], [1.4, 'face', 5], [2.6, 'falter', 4]); yield* D('Cuarenta años rezando, padre. Por fin he venido a contestar.', 'point', [2.1, 'scorn', 6]); go('base', 5);
    pr.face = 1; A('defy', 10); close(70, 46, 1.5); yield* say('El padre', 'Esta es la casa de Dios. Aquí no tienes poder.'); wide();
    play([0, 'defy', 8], [1.3, 'falter', 4]); yield* D('¿Casa? Yo solo veo velas. Y las velas se derriten.', 'scorn', [1.7, 'crush']); hush(); go('base', 5); yield .4;
    // el conjuro
    S.phase = 'conjuro'; d.cast = true; camAt(CAT.hole - 150, 14, 2); S.curse = [CAT.hole, 308, 12, 1]; fx.shake = 4; A('dread', 6);
    crowd('sky'); yield* D('Que se apague el sol.', 'sky', [1.05, 'skyShut', 14]); S.allAlive = false;
    yield* tween(.8, u => { S.curse[2] = 12 + u * 70; S.raise = .86 - u * .26; fx.shake = 3 + u * 3; });
    A('hands', 7); crowd('flesh'); push(() => [4370, 400], 1.5, 1.4); yield* D('Que la carne sea cera.', 'claws'); wide(); play([0, 'recoil', 9], [.8, 'reach', 8]); crowd('doubt'); yield* D('Que quien te amó, te devore.', 'offer'); hush(); go('coil', 9); fx.shake = 2; yield .25; A('shield', 16); yield .35; go('burst', 20); rig.jit = .8; yield .08;
    fx.shake = 14; S.flash = .8; let hitP = false;
    yield* tween(2.6, u => { const r = S.curse[2] = 82 + ease(u) * 860; corrupt(r); fx.shake = 8 * (1 - u) + 3; S.raise = .6 * (1 - smooth(.1, .62, u)); for (const f of S.foes) if (f.st === 'scared' && Math.abs(f.x - CAT.hole) < r - 40) { setSt(f, 'turn'); f.soul.beat('turn', f, gazeAt); } if (act.cens && CAT.hole - pr.x < r + 260) { act.cens = false; close(40, 40, 3.2); play([0, 'recoil', 18], [.22, 'agony', 16], [1.3, 'fall', 8]); } if (!hitP && CAT.hole - pr.x < r - 30) { hitP = true; boom(pr.x, 60, 30, 80, [.9, .1, .1, .8]); } });
    d.cast = false; rig.jit = 0; go('base', 4); camAt(CAT.hole - 170, 0, 2); close(30, 34); play([1, 'kwax', 6], [2.5, 'kup', 5]); yield* tween(2.2, u => { S.curse[3] = 1 - ease(u) * .92; corrupt(2000); }); yield .9; wide();
    crowd('bow'); yield 1.2; play([0, 'kup', 5], [1.5, 'kcandle', 6], [3.1, 'kup', 4]); yield* D('A ti te dejo una vela, para que los veas venir. Tú arderás el último.', 'loom', null, 4); hush(); go('base', 5); yield .5;
    // asciende y se queda de luna
    play([0, 'kup', 5], [.7, 'kcover', 8]); go('gather', 5); flames0(1); for (let i = 0; i < 13; i++) { fx.shake = 1.5 + i * .55; rig.jit = i / 16; for (let k = 0; k < 9; k++) { const a = Math.random() * 6.28, r = 90 + Math.random() * 90; emit(d.x + Math.cos(a) * r, 424 + Math.sin(a) * 26, 2 + Math.random() * 20, { vx: -Math.cos(a) * r * 1.5, vz: 60 + Math.random() * 90, life: .6, s: 2, c0: [1, .2, .1, .9] }); } if (i > 5) shed(5, 440, 150); yield .1; }
    // onda expansiva: saltan las vidrieras y se sueltan las lámparas
    go('burst', 22); rig.jit = .8; yield .09; fx.stop = .1; fx.shake = 20; S.flash = 1; S.flashZ = 150; glassOut(true); crowd('blown'); for (const c of L.cat.chands) lamp(c, 1); dust(50, 260, d.x); boom(d.x, 120, 70, 380, [1, .2, .1, .9]); for (const f of S.foes) if (f.st !== 'doom') f.vx += Math.sign(f.x - d.x) * 160; yield .95;
    // sale disparado y atraviesa lo que queda de cúpula
    rig.jit = 0; go('crouch', 13); yield .36; go('rocket', 24); camAt(CAT.hole - 20, 402, 5.5); dust(50, 280, d.x); boom(d.x, 10, 60, 300, [.5, .42, .4, .1]); fx.shake = 14; yield* tween(.4, u => { d.z = 352 * u * u; if (Math.random() < .8) emit(d.x + (Math.random() - .5) * 30, 426, d.z + 10, { vx: (Math.random() - .5) * 40, vz: -60, life: .7, s: 3, c0: [1, .22, .1, .9] }); });
    go('smash', 26); fx.stop = .2; fx.shake = 26; S.flash = 1.2; S.flashZ = 500; ruin(true); boom(CAT.hole, 520, 110, 420, [.6, .5, .44, .1]); boom(CAT.hole, 500, 60, 320, [1, .2, .1, .9]);
    for (let i = 0; i < 260; i++) { const a = Math.random() * 6.28, r = 60 + Math.random() * 90; emit(CAT.hole + Math.cos(a) * r, 400 + Math.random() * 40, 520 + Math.sin(a) * r * .75, { vx: Math.cos(a) * (60 + Math.random() * 260), vz: Math.sin(a) * 160 + Math.random() * 160, g: 440, life: 2.2, s: 2 + Math.random() * 4 | 0, c0: Math.random() < .2 ? [.95, .16, .12, .7] : [.36, .31, .30, .1] }); }
    rig.jit = .6; for (let i = 0; i < 8; i++) { fx.shake = 14 - i; d.z = 352 + i * 3; shed(18, 500, 150); yield .1; } rig.jit = 0;
    go('crouch', 16); yield .16; go('rocket', 22); d.y = 371.9; d.z -= 56; const z0 = d.z; fx.shake = 10; yield* tween(.42, u => { d.z = z0 + u * u * 420; S.curse[3] = .08 * (1 - u); }); shed(40, 480, 140); flames0(0); S.demon = null; S.curse[3] = 0; yield .4;
    yield* tween(.9, u => { S.eye = u; }); yield 1.3; act.snap('kup'); play([0, 'kup'], [1, 'kgrief', 5]); camAt(pr.x + 150, 0, 1.2); yield .9; close(50, 40, 1.2); yield 2.8;
    A('kreach', 5); yield* say('El padre', 'Hermanos… Perdonadme.'); hush(); act.cens = true; play([0, 'rise', 6], [.6, 'resolve', 9]); yield 1.5; wide(); gen = fight();
  }
  const rain = n => { for (let i = 0; i < n; i++) emit(cam.x + Math.random() * g.R().vw, 396 + Math.random() * 60, 260 + Math.random() * 140, { vx: (Math.random() - .5) * 20, vz: -20, g: 300, life: 1.6, s: 1 + (Math.random() * 2 | 0), c0: [.36, .31, .29, .05] }); };

  function* fight() {
    act.on = act.talk = false; wide(); S.phase = 'combate'; zone('catedral'); crash(); if (S.debris.length) L.cat.hole.s = 'dome4'; else ruin(false); clearWax(); S.demon = null; S.curse = [0, 0, 0, 0]; S.eye = 1; flames0(0); Object.assign(S, { on: true, noVision: true, raise: 0, indoor: 1, allAlive: false, fr: null, cam: null, hp: S.maxHp, safe: 1, dark: 0, lock: false }); hush(); corrupt(9999);
    if (!S.foes.length || S.retry) { cast(); if (S.retry) { pr.x = CAT.front; pr.y = 426; } } S.retry = false; for (const c of L.cat.chands) if (c.st === 2) crush(c, false); if (S.foes.some(f => f.run && f.run.length > 3 && f.st !== 'dead')) trample(false); for (const f of S.foes) { if (f.st === 'dead') continue; f.hp = f.max; f.mix = 0; f.wake = 0; f.dem = true; f.z = 0; f.soul.beat('hungry', f, gazeAt); setSt(f, 'turn'); f.t = f.ph % 2; } pr.act = null; pr.face = 1;
    drawHud(); hud.classList.add('on'); hint.textContent = 'L: atacar. J: rodar. K: protegerse. Apágales el mal.'; hint.classList.add('on');
    const T0 = t; while (S.foes.some(f => f.st !== 'wax' && f.st !== 'dead')) { if (t - T0 > 12) hint.classList.remove('on'); if (S.hp <= 0) { yield* death(); return; } yield 0; }
    // después
    S.phase = 'salida'; hint.classList.remove('on'); yield 1; S.lock = true; Object.assign(act, { on: true, cens: true }); act.snap('base'); A('mourn', 4); close();
    yield* say('El padre', 'A los aplastados los he perdido. Los demás son cera… y en cada uno queda una llama.'); A('vow', 5); yield* say('El padre', 'Mientras quede una, la noche no ha ganado.'); hush(); yield .3; wide();
    S.hp = S.maxHp; drawHud(); camAt(CAT.door - 60, 0, 1.6); yield 1.7; L.cat.door.s = 'bayOpen'; fx.shake = 7; for (let i = 0; i < 50; i++) emit(CAT.door + (Math.random() - .5) * 90, 378, Math.random() * 120, { vx: (Math.random() - .5) * 50, vz: 10, life: 1, s: 2, c0: [.7, .12, .1, .4] }); A('recoil', 12); yield .6; A('resolve', 6); yield 1; act.on = false; S.cam = null; S.lock = false; hint.textContent = 'Sal por la puerta →'; hint.classList.add('on');
    while (pr.x < CAT.door - 16) yield 0; hint.classList.remove('on'); S.lock = true; S.dark = 1; yield 1.1; village();
  }
  function* death() { S.lock = true; Object.assign(act, { on: true, cens: true }); act.snap('agony'); act.cens = false; play([0, 'agony'], [.35, 'fall', 8], [1.6, 'kup', 4]); close(26, 34, 2.4); fx.shake = 6; yield 1.5; yield* say('El demonio', 'Todavía no, padre. Levántate. Aún me diviertes.', true); S.dark = 1; yield 1.1; hush(); S.retry = true; gen = fight(); }
  function village() { gen = null; act.on = act.talk = false; unzoom(); hush(); zone('pueblo'); clearWax(); Object.assign(S, { on: false, lock: false, noVision: false, cam: null, fr: null, raise: null, indoor: 0, curse: [0, 0, 0, 0], eye: 1, dark: 0, demon: null, foes: [], allAlive: false, phase: 'pueblo' }); hud.classList.remove('on'); hint.classList.remove('on'); g.arrive(); }

  hint.addEventListener('pointerdown', e => { e.stopPropagation(); S.skipScene(); });
  return Object.assign(S, { key, hurt: hitFoe, targets: () => S.foes.filter(f => f.wake && alive(f) || S.phase === 'combate' && f.st === 'turn' || f.st === 'hurt').filter(f => f.st !== 'down' && f.st !== 'melt' && f.hp > 0),
    init(l) { L = l; }, begin() { gen = mass(); gen.next(); wait = 0; }, village, flickerOn: () => flicker,
    skipScene() { if (!S.on || !S.lock || !gen) return; if (S.phase === 'misa' || S.phase === 'conjuro') { if (!S.foes.length) cast(); pr.x = CAT.front; pr.y = 426; S.auto = null; unzoom(); gen = fight(); wait = 0; } },
    steer() { const a = S.auto; if (!a) return null; const dx = a[0][0] - pr.x, dy = a[0][1] - pr.y, d = Math.hypot(dx, dy * 1.6); if (d < 5) { a.shift(); if (!a.length) { S.auto = null; pr.face = 1; } return [0, 0]; } const k = S.pace || 1; return [clamp(dx / 8, -1, 1) * k, clamp(dy / 5, -1, 1) * k]; },
    update(dt) { if (!S.on) return; t += dt; S.safe = Math.max(0, (S.safe || 0) - dt); S.flash = Math.max(0, (S.flash || 0) - dt * 2.5); if (S.allAlive) { const W = LV.W >> 3; for (let y = 40; y < LV.H >> 3; y++) { g.life.fill(1, y * W + (CAT.x0 >> 3), (y + 1) * W); if (S.taint) for (let x = (CAT.hole - 200) / 8 | 0; x < (CAT.hole + 200) / 8; x++) g.life[y * W + x] = smooth(S.taint - 70, S.taint + 40, Math.hypot(x * 8 - CAT.hole, (y * 8 - 424) * 1.4)); } if (S.demon && S.demon.z === 0) S.taint = Math.min(130, S.taint + dt * 260); }
      S.moon = S.demon || S.allAlive ? 0 : Math.min(1, S.moon + dt * 2);
      if (S.hole[2]) S.hole[2] += ((S.demon ? .28 : 1) - S.hole[2]) * Math.min(1, dt * 3); // el haz del boquete no debe velar al demonio
      const d = S.demon; if (d) { d.t += dt; if (d.later && d.t > d.later[0]) { d.rig.go(d.later[1], d.later[2]); d.later = null; } if (d.rig.update(dt) || !d.rig.p) { const R = g.R(); d.rig.draw(); R.patch('demon', d.rig.sp); if (d.rig.split) R.patch('demonF', d.rig.fr); } if (Math.random() < dt * 22) emit(d.x + (Math.random() - .5) * 70, d.y + .5, d.z + 20 + Math.random() * 170, { vz: 24, life: .9, s: 2, c0: [.55, .04, .05, .5] }); }
      glide(dt); tumble(dt); updateFoes(dt); paintFolk(dt); if (S.hp > 0 && S.phase === 'combate' && (t * 8 | 0) !== ((t - dt) * 8 | 0)) drawHud();
      wait -= dt; for (let i = 0; gen && wait <= 0 && i < 4; i++) { const G = gen, r = G.next(); if (gen !== G) { wait = 0; continue; } if (r.done) { gen = null; break; } wait = r.value || 0; if (!wait) break; } },
    sprites(sp) { if (!S.on) return; for (const c of L.cat.chands) if (c.blood) { const k = Math.min(BLOOD_N - 1, Math.sqrt(c.blood) * BLOOD_N | 0); sp.push({ s: 'splat' + k, x: c.x, y: 372.5, zo: 8 }, { s: 'pool' + k, x: c.x, y: 380, flip: c.x > CAT.hole }); } if (S.trod) sp.push({ s: 'pool' + Math.min(BLOOD_N - 1, Math.sqrt(S.trod) * BLOOD_N | 0), x: CAT.hole, y: 424, zo: -6 }); for (const c of S.debris) sp.push({ s: c.s, x: c.x, y: c.y, zo: c.z, flip: c.flip }); for (const f of S.foes) { if (f.st === 'dead') sp.push({ s: 'folk' + f.id, x: f.x, y: f.y, flip: f.face < 0 }); else if (f.st === 'wax') sp.push({ s: 'wax0', x: f.x, y: f.y, flip: f.face < 0 }); else if (f.st === 'melt') { sp.push({ ...body(f), mix: f.mix }); sp.push({ s: 'wax0', x: f.x, y: f.y - .05, flip: f.face < 0, mix: -Math.max(.001, f.mix) }); } else { const b = body(f); if (f.hold > 0) b.x += Math.sin(f.hold * 260) > 0 ? 1.5 : -1.5; sp.push(b); } } const d = S.demon; if (d && d.rig.p) { sp.push({ s: 'demon', x: d.x, y: d.y, zo: d.z }); if (d.rig.split) sp.push({ s: 'demonF', x: d.x, y: 428, zo: d.z + 428 - d.y }); } },
    lights(a) { if (act.on) { const q = act.q, k = Math.max(q.host, q.cross * .8); if (k > .2) a.push({ x: pr.x + 18 * pr.face, y: pr.y + 8, z: 64, r: 92 * k, c: [1.5 * k, 1.15 * k, .55 * k] }); } const d = S.demon; if (d && d.rig.p) { const q = d.rig.p, i = .25 + q.glow * .5, hx = d.x + q.lean + q.hx, hz = d.z + q.sh + q.hz; // brasa del pecho hacia el suelo, velas por detrás y un filo pálido que separa el hueso
        a.push({ x: d.x + q.lean * .6, y: d.y + 46, z: d.z + 14, r: 130 + q.glow * 90, c: [i * 1.1, i * .15, i * .1] }); a.push({ x: hx, y: d.y - 26, z: hz + 46, r: 130, c: [.8 * q.fire, .13 * q.fire, .1 * q.fire] }); a.push({ x: hx - 46, y: d.y + 34, z: hz + 34, r: 118, c: [.62, .6, .66] }); } if (S.flash > 0) a.push({ x: CAT.hole, y: 440, z: S.flashZ || 180, r: 620, c: [2.2 * S.flash, 1.5 * S.flash, 1.3 * S.flash] }); }
  });
}
