'use strict';
(() => {
  const cv = document.getElementById('game'), load = document.getElementById('load'), card = document.getElementById('card'), help = document.getElementById('help');
  const GOLD = [1.22, .86, .40], RED = [1.35, .26, .20];
  let R, L, t = 0, crt = false, last = 0, intro = 0, fade = 0, raise = 0, vision = false, visOff = -9, drag = null;
  const keys = new Set(), parts = [], cam = { x: 0, y: 0 };
  const pr = { x: 150, y: 424, vx: 0, vy: 0, face: 1, dist: 0, idle: 0, moving: false, ver: 'D', side: 1, sideT: -9,
    z: 0, vz: 0, air: false, run: false, guard: 0, act: null, at: 0, rx: 1, ry: 0, cool: 0, land: 9, inv: false, fr: 'i0', hand: [0, 28], buf: null, bufT: -9 };
  const cen = { a: 0, v: 0, x: 0, y: 0, z: 14 }, LW = LV.W >> 3, LH = LV.H >> 3, life = new Float32Array(LW * LH), lifeB = new Uint8Array(LW * LH);
  const lifeAt = (x, y) => life[clamp(y >> 3, 0, LH - 1) * LW + clamp(x >> 3, 0, LW - 1)];

  const MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  function toggleVision() { if (intro < INTRO - .7) return; vision = !vision; if (!vision) visOff = t; for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, v = 20 + Math.random() * 60; emit(pr.x + Math.cos(a) * 8, pr.y, 6 + Math.random() * 60, { vx: Math.cos(a) * v, vz: Math.sin(a) * v * .6 + 14, life: .6 + Math.random() * .9, s: Math.random() < .3 ? 2 : 1, c0: vision ? [1, .8, .3, .8] : [.8, .1, .08, .6] }); } }
  // acciones: se guardan un instante, así responden aunque pulses un poco antes de tiempo
  const ACT = { Space: 'jump', KeyJ: 'roll', KeyL: 'roll' }, GUARD = ['KeyK'], RUN = ['ShiftLeft', 'ShiftRight'], held = l => l.some(k => keys.has(k));
  const press = a => { if (intro >= INTRO - .7) { pr.buf = a; pr.bufT = t; } };
  const dust = (n, v, x = pr.x) => { for (let i = 0; i < n; i++) { const s = Math.random() * 2 - 1; emit(x + s * 8, pr.y + .3, 1, { vx: s * v, vz: 6 + Math.random() * 14, life: .35 + Math.random() * .3, s: Math.random() < .3 ? 2 : 1, c0: [.20, .17, .20, 0] }); } };
  const skip = () => { if (intro < INTRO) intro = Math.max(intro, INTRO - .6); };
  const INTRO = 8;
  addEventListener('keydown', e => { if (MOVE[e.code] || ACT[e.code]) e.preventDefault(); if (!e.repeat && e.code === 'KeyC') crt = !crt; if (!e.repeat && e.code === 'KeyQ') toggleVision(); if (!e.repeat && ACT[e.code]) press(ACT[e.code]); keys.add(e.code); skip(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); drag = null; });
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY, performance.now()]; skip(); });
  cv.addEventListener('pointermove', e => { if (drag) { drag[0] = e.clientX; drag[1] = e.clientY; } });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => drag = null);
  for (const b of document.querySelectorAll('#pad button')) { const a = b.dataset.a; b.addEventListener('pointerdown', e => { e.preventDefault(); skip(); if (a === 'vision') toggleVision(); else if (a === 'guard') { b.setPointerCapture(e.pointerId); keys.add('KeyK'); } else press(a); }); if (a === 'guard') for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, () => keys.delete('KeyK')); }

  function emit(x, y, z, o) { if (parts.length < 850) parts.push({ x, y, z, vx: 0, vy: 0, vz: 0, s: 1, life: 1, max: 1, ...o }); }
  function camTarget() { const x = clamp(pr.x + pr.face * 26 + pr.vx * .16 - R.vw / 2, 0, LV.W - R.vw), k = (pr.y - LV.Y0) / (LV.Y1 - LV.Y0); const c = smooth(420, 190, Math.abs(pr.x - SIGIL.x)); return [x, LV.H - R.vh - (1 - k) * (46 + c * 26)]; }

  function update(dt) {
    t += dt; fade = Math.min(1, fade + dt * .8);
    // movimiento
    let ix = 0, iy = 0, far = false; if (intro >= INTRO - .7) { for (const k in MOVE) if (keys.has(k)) { ix += MOVE[k][0]; iy += MOVE[k][1]; }
      if (drag) { const s = R.scale / (devicePixelRatio || 1), b = cv.getBoundingClientRect(), dx = (drag[0] - b.left) / s + cam.x - pr.x, dy = (drag[1] - b.top) / s + cam.y - pr.y + 12; far = Math.hypot(dx, dy) > 120; if (Math.hypot(dx, dy) > 10) { ix = clamp(dx / 14, -1, 1); iy = clamp(dy / 14, -1, 1); } } }
    const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    const ovx = pr.vx, want = t - pr.bufT < .16 ? pr.buf : null, busy = pr.act === 'roll'; pr.at += dt; pr.cool -= dt; pr.land += dt;
    // saltar y rodar
    if (want && !busy && !pr.air) {
      if (want === 'roll' && pr.cool <= 0) { const m = Math.hypot(ix, iy) > .2; pr.act = 'roll'; pr.at = 0; pr.rx = m ? ix : pr.face; pr.ry = m ? iy : 0; if (Math.abs(pr.rx) > .15) pr.face = pr.rx > 0 ? 1 : -1; pr.buf = null; dust(7, 26); }
      else if (want === 'jump' && pr.act !== 'jump') { pr.act = 'jump'; pr.at = 0; pr.buf = null; }
    }
    if (pr.act === 'jump' && pr.at > .05) { pr.act = null; pr.air = true; pr.vz = 232; dust(5, 20); }
    if (pr.air) { pr.vz -= (pr.vz > 0 && !keys.has('Space') && pr.vz > 95 ? 1000 : 660) * dt; pr.z += pr.vz * dt; if (pr.z <= 0) { pr.z = 0; pr.vz = 0; pr.air = false; pr.land = 0; dust(12, 44); } }
    pr.guard = clamp(pr.guard + (held(GUARD) && !pr.air && !pr.act && intro >= INTRO - .7 ? dt : -dt) / .09); pr.run = (held(RUN) || far) && il > .3 && !pr.guard;
    const roll = pr.act === 'roll', u = pr.at / PRIEST.ROLL; pr.inv = roll && u > .08 && u < .7; // intocable en el centro del giro
    if (roll) { const v = lerp(250, 70, u * u) * (pr.ver === 'D' ? .94 : 1); pr.vx = pr.rx * v; pr.vy = pr.ry * v * .62; if (Math.random() < dt * 30) dust(1, 14); if (u >= 1) { pr.act = null; pr.cool = .1; } }
    else { const spd = (pr.run ? PRIEST.run : PRIEST.speed)[pr.ver] * (pr.guard ? .5 : pr.act ? .6 : pr.land < .12 ? .7 : 1), q = Math.min(1, dt * (pr.air ? 4 : pr.run ? 8 : 11)); pr.vx += (ix * spd - pr.vx) * q; pr.vy += (iy * spd * .62 - pr.vy) * q; }
    const free = (x, y) => !isSolid(x - 5, y) && !isSolid(x + 5, y) && !isSolid(x, y - 2) && Math.hypot((x - POND.x) / POND.rx, (y - POND.y) / POND.ry) > 1.1;
    const nx = pr.x + pr.vx * dt, ny = pr.y + pr.vy * dt; if (free(nx, pr.y)) pr.x = nx; else { // rodea el obstáculo por el lado libre más cercano
      if (Math.abs(ix) > .3 && Math.abs(iy) < .3) {
        const gap = s => { for (let d = 2; d < 70; d += 2) if (free(nx + Math.sign(ix) * 2, pr.y + s * d)) return d; return 99; };
        if (!(t - pr.sideT < .25 && gap(pr.side) < 99)) pr.side = gap(-1) <= gap(1) ? -1 : 1;
        if (gap(pr.side) < 99) { pr.sideT = t; pr.vy = pr.side * 46; }
      }
      pr.vx = 0; } if (free(pr.x, ny)) pr.y = ny; else pr.vy = 0;
    const sp = Math.hypot(pr.vx, pr.vy * 1.4); pr.moving = sp > 9; if (Math.abs(ix) > .15 && !roll && !pr.guard) pr.face = ix > 0 ? 1 : -1; const od = pr.dist; const act = roll || pr.air || pr.act || pr.guard || pr.land < .2; if (pr.moving && !roll && !pr.air) pr.dist += sp * dt; if (pr.moving || act) pr.idle = 0; else pr.idle += dt; const fast = sp > 118;
    if (fast && !roll && !pr.air && (od / 34 | 0) !== (pr.dist / 34 | 0)) dust(4, 18, pr.x - pr.face * 8);
    else if (pr.moving && !roll && !pr.air && (od / 24 | 0) !== (pr.dist / 24 | 0)) for (let i = 0; i < 4; i++) emit(pr.x - pr.face * 4 + (Math.random() - .5) * 8, pr.y, 1, { vx: -pr.face * 8 * Math.random(), vz: 7 * Math.random(), life: .5, c0: [.12, .10, .12, 0] });
    // incensario: péndulo real, la luz va con él
    raise = clamp(raise + (vision ? dt / 1.5 : -dt / 1.1)); pr.ver = raise > .3 ? 'A' : 'D';
    // fotograma que toca
    const back = pr.guard && pr.vx * pr.face < 0, cyc = (n, st) => { const k = (pr.dist / st | 0) % n; return back ? n - 1 - k : k; };
    pr.fr = roll ? 'r' + Math.min(7, u < .1 ? 0 : u > .84 ? 7 : 1 + ((u - .1) / .74 * 6 | 0)) : pr.act === 'jump' ? 'j0' : pr.air ? 'j' + (pr.vz > 55 ? 1 : pr.vz > -55 ? 2 : 3) : pr.land < (pr.moving ? .07 : .15) ? 'j4' : pr.guard ? (pr.guard < 1 ? 'gt0' : pr.moving ? 'gw' + cyc(8, 4) : 'g' + ((t * 3 | 0) % 4)) : pr.moving ? (fast ? 'n' + cyc(8, PRIEST.STEP.n) : 'w' + cyc(8, PRIEST.STEP.w)) : 'i' + ((t * (pr.ver === 'D' ? 2 : 2.6) | 0) % 4);
    const acc = (pr.vx - ovx) / Math.max(dt, .001); cen.v += (-Math.sin(cen.a) * 46 - cen.v * 1.5 - acc * .05 * Math.cos(cen.a) + (pr.moving ? Math.cos(pr.dist / 48 * 6.283) * 7 : Math.sin(t * 1.4) * .9)) * dt; cen.a += cen.v * dt; if (roll && u > .06) { cen.a = -pr.face * (u - .06) * 9.2; cen.v = 0; } else cen.a = clamp(Math.atan2(Math.sin(cen.a), Math.cos(cen.a)), -1.3, 1.3); // al rodar, el incensario da la vuelta entera
    const front = pr.idle > 3.2 || intro < INTRO - .7, dir = front ? 'S' : 'E'; if (front) pr.fr = 'i' + pr.fr.slice(-1) % 4; const hd = L.A['pD' + dir + pr.fr].hand, ha = L.A['pA' + dir + pr.fr].hand, hk = smooth(.12, .5, raise), h = pr.hand, hq = Math.min(1, dt * 26), k = front ? 1 : pr.face; h[0] += (lerp(hd[0], ha[0], hk) - h[0]) * hq; h[1] += (lerp(hd[1], ha[1], hk) - h[1]) * hq; pr.dir = dir; pr.hx = pr.x + h[0] * k; pr.hz = h[1] + 1 + pr.z; pr.hy = pr.y + .4;
    cen.x = pr.hx + Math.sin(cen.a) * 14; cen.z = Math.max(5, pr.hz - Math.cos(cen.a) * 14); cen.y = pr.hy;
    // vida: crece con la luz, la maldición la reclama
    const rad = 84 + raise * raise * 900, rate = dt * (2.2 + raise * 2), dec = dt * (t - visOff < 2.5 ? .55 : .085); for (let y = 40; y < LH; y++) for (let x = 0; x < LW; x++) { const i = y * LW + x; let v = life[i]; if (v > 0) v -= dec; const d = Math.hypot(x * 8 + 4 - cen.x, (y * 8 + 4 - cen.y) * 1.15); if (d < rad) v = Math.max(v, Math.min(v + rate, 1.2 + raise * .5 - d / rad)); life[i] = clamp(v); lifeB[i] = life[i] * 255; }
    // partículas
    if (raise < .2 && Math.random() < dt * (pr.moving ? 5 : 2)) emit(pr.x - pr.face * (3 + Math.random() * 8), pr.y + .5, pr.z + (roll ? 4 : 14) + Math.random() * (roll ? 16 : 30), { vz: -30, life: 1.2, c0: [.55, .50, .40, .05] }); // gotea cera
    if (roll || pr.air && pr.vz > 0) for (let i = 0; i < 2; i++) if (Math.random() < dt * 70) emit(cen.x, cen.y, cen.z, { vx: (Math.random() - .5) * 14, vz: 6 + Math.random() * 12, life: .5 + Math.random() * .4, c0: [1, .7, .22, .9] }); // estela de brasas
    if (pr.guard === 1 && raise > .3 && Math.random() < dt * 26) emit(pr.x + pr.face * (20 + Math.random() * 8), pr.y + .4, 8 + Math.random() * 52, { vx: pr.face * 8, vz: 10, life: .7, c0: [1, .8, .3, .9] });
    if (Math.random() < dt * (16 + raise * 60)) emit(cen.x + (Math.random() - .5) * 4, cen.y, cen.z + 4, { vx: (Math.random() - .5) * 6, vz: 12 + Math.random() * 9, life: 1.8, s: Math.random() < .3 ? 2 : 1, c0: [.34, .24, .12, .1], wob: 1 });
    if (Math.random() < dt * 12) { const x = cam.x + Math.random() * R.vw, y = LV.Y0 + Math.random() * 90; if (lifeAt(x, y) > .4) emit(x, y, 2, { vz: 5 + Math.random() * 8, life: 3, c0: [.95, .75, .25, .8], wob: 2 }); }
    if (Math.random() < dt * 24 * (1 - raise)) emit(cam.x + Math.random() * (R.vw + 90), LV.Y0 + Math.random() * 90, R.vh * (.4 + Math.random() * .7), { vx: -9 - Math.random() * 9, vz: -9 - Math.random() * 9, life: 11, c0: Math.random() < .14 ? [.8, .2, .1, .6] : [.17, .15, .20, 0], wob: 3, ash: 1 });
    if (Math.abs(cam.x + R.vw / 2 - SIGIL.x) < 420 && Math.random() < dt * 26 * (1 - raise)) { const a = Math.random() * 6.283; emit(SIGIL.x + Math.cos(a) * SIGIL.rx, SIGIL.y + Math.sin(a) * SIGIL.ry, 1, { vz: 14 + Math.random() * 26, life: 2.2, c0: [.95, .18, .10, .7], wob: 1.5 }); }
    for (let i = parts.length; i--;) { const p = parts[i]; p.max = p.max === 1 ? p.life : p.max; p.life -= dt; p.x += (p.vx + Math.sin(t * 3 + p.y) * 4 * (p.wob || 0)) * dt; p.z += p.vz * dt; const q = clamp(p.life / p.max * 2); p.c = p.c0.map(v => v * q); if (p.life <= 0 || p.z < 0) parts.splice(i, 1); }
    // cuervos
    for (const c of L.crows) { c.t += dt; if (c.st === 0 && Math.hypot(c.x - pr.x, (c.y - pr.y) * 1.5) < 46 + raise * 60 && c.z < 150) { c.st = 1; c.dir = c.x > pr.x ? 1 : -1; } if (c.st) { c.x += c.dir * 85 * dt; c.z += (46 + Math.sin(c.t * 9) * 12) * dt; if (c.z > 620) { c.st = 0; if (Math.abs(c.hx - pr.x) > R.vw * .7) { c.x = c.hx; c.z = c.hz; } else c.st = 2; } if (c.st === 2) { c.z = 640; if (Math.abs(c.hx - pr.x) > R.vw * .7) { c.st = 0; c.x = c.hx; c.z = c.hz; } } } }
    // cámara
    const [tx, ty] = camTarget(); if (intro < INTRO) { intro += dt; const u = smooth(1.6, INTRO - .4, intro); cam.x = lerp(clamp(SIGIL.x - R.vw / 2, 0, LV.W - R.vw), tx, u); cam.y = lerp(LV.H - R.vh - 250, ty, smooth(.6, 5, intro)); card.classList.toggle('on', intro > .8 && intro < INTRO - 1.4); if (intro >= INTRO) help.classList.add('on'); }
    else { cam.x += (tx - cam.x) * Math.min(1, dt * 3.4); cam.y += (ty - cam.y) * Math.min(1, dt * 2.6); cam.x = clamp(cam.x, 0, LV.W - R.vw); if (pr.dist > 500) help.classList.remove('on'); }
  }

  function render() {
    const k = smooth(.12, .5, raise), sp = [], x0 = cam.x - 150, x1 = cam.x + R.vw + 150;
    for (const s of L.put) { if (s.x < x0 || s.x > x1) continue; if (s.sway) { const d = s.x - pr.x, near = !s.flat && Math.abs(d) < 15 && Math.abs(s.y - pr.y) < 9 ? (d > 0 ? -5 : 5) * (1 - Math.abs(d) / 15) : 0; s.bend = Math.sin(t * 1.5 + s.ph + s.x * .02) * s.sway * (.6 + .4 * Math.sin(t * .37 + s.x * .004)) + near; if (s.flat) { s.bend = 0; s.dx = Math.round(Math.sin(t * 1.1 + s.ph) * 1.3); sp.push({ ...s, x: s.x + s.dx }); continue; } } if (s.alt) { if (k < 1) sp.push({ ...s, mix: k }); if (k > 0) sp.push({ ...s, s: s.alt, zo: s.alt[0] === 'v' ? Math.abs(Math.sin(t * 4 + s.x)) * 1.6 : 0, mix: k < 1 ? -k : 0 }); continue; } sp.push(s); }
    if (k < .5) for (const f of L.flames) sp.push({ s: 'flame' + ((t * 10 + f.ph | 0) % 6), x: f.x, y: f.y, zo: f.z - 1 });
    for (const c of L.crows) sp.push({ s: c.st ? 'crow' + (1 + ((c.t * 9 | 0) & 1)) : 'crow0', x: c.x, y: c.y, zo: c.z, flip: c.dir < 0 });
    for (const w of L.watchers) if (Math.abs(w.x - pr.x) > 85 + raise * 90 && (t * .22 + w.ph) % 3 > .9) sp.push({ s: (t * .9 + w.ph) % 5 < .13 ? 'eyes1' : 'eyes0', x: w.x, y: w.y, zo: w.z });
    if (pr.z > 1) sp.push({ s: 'shadow' + Math.min(2, pr.z / 16 | 0), x: pr.x, y: pr.y - .2 }); const f = pr.fr, flip = pr.dir === 'E' && pr.face < 0;
    for (const [v, m] of [['D', k], ['A', k < 1 ? -k : 0]]) if (v === 'D' ? k < 1 : k > 0) sp.push({ s: 'p' + v + pr.dir + f, x: pr.x, y: pr.y, zo: pr.z, flip, mix: m }); for (let i = 1; i < 7; i++) { const q = i / 7 * 11; sp.push({ s: 'link' + (i & 1), x: pr.hx + Math.sin(cen.a) * q, y: pr.hy, zo: pr.hz - Math.cos(cen.a) * q }); } sp.push({ s: 'censer', x: cen.x, y: cen.y + .1, zo: cen.z - 4 });
    sp.sort((a, b) => a.y - b.y);
    const fl = .95 + .05 * Math.sin(t * 13) * Math.sin(t * 7.3), lights = [{ x: cen.x, y: cen.y + 3, z: cen.z + 5, r: (140 + raise * 60) * fl, c: GOLD.map(v => v * (1 - raise * .45)) }], c0 = cam.x + R.vw / 2;
    L.lights.filter(l => Math.abs(l.x - c0) < R.vw / 2 + l.r).sort((a, b) => Math.abs(a.x - c0) - Math.abs(b.x - c0)).slice(0, 19).forEach(l => { const k = smooth(.2, .6, lifeAt(l.x, l.y)), i = l.i * (1 - l.flick * (.5 + .5 * Math.sin(t * 7 + l.ph) * Math.sin(t * 4.1 + l.ph * 2))); lights.push({ x: l.x, y: l.y, z: l.z, r: l.r, c: RED.map((v, j) => lerp(v, GOLD[j] * .75, k) * i) }); });
    const bt = t % 7.3, blink = bt < .34 ? Math.abs(bt / .17 - 1) : 1;
    R.draw({ cam: [cam.x, cam.y], sprites: sp, lights, life: lifeB, parts, t, raise, blink: blink * smooth(.4, 2.2, t), priest: [pr.x, pr.y, 0], crt, fade });
  }
  function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; R.resize(); if (!G.pause) { update(dt); render(); } requestAnimationFrame(frame); }
  const G = window.GAME = { pr, press, toggleVision, keys, cam, pause: false, skip: () => { intro = INTRO; card.classList.remove('on'); help.classList.add('on'); t = Math.max(t, 3); [cam.x, cam.y] = camTarget(); }, step: (s, dt = 1 / 60) => { for (let i = 0; i < s / dt; i++) update(dt); render(); } };
  drawLogo(document.getElementById('logo'));
  requestAnimationFrame(() => setTimeout(() => { try { L = buildLevel(); R = new Renderer(cv, L); G.R = R; load.remove(); requestAnimationFrame(n => { last = n; frame(n); }); G.ready = true; } catch (e) { load.textContent = 'No se pudo arrancar el juego: ' + e.message; console.error(e); } }, 30));
})();
