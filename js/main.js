'use strict';
(() => {
  const cv = document.getElementById('game'), load = document.getElementById('load'), card = document.getElementById('card'), help = document.getElementById('help');
  const GOLD = [1.22, .86, .40], RED = [1.35, .26, .20];
  let R, L, story, t = 0, crt = false, last = 0, intro = 0, fade = 0, raise = 0, vision = false, visOff = -9, drag = null;
  const keys = new Set(), parts = [], cam = { x: 0, y: 0 };
  const pr = { x: 150, y: 424, vx: 0, vy: 0, face: 1, dist: 0, idle: 0, moving: false, ver: 'D', side: 1, sideT: -9,
    z: 0, vz: 0, air: false, run: false, guard: 0, act: null, at: 0, rx: 1, ry: 0, cool: 0, land: 9, inv: false, fr: 'i0', hand: [0, 28], buf: null, bufT: -9, skid: 0, dash: 0, tap: [0, -9], goal: null };
  const body = new Body(), sl = { on: 0, a0: 0, a1: 0, from: 0, L: 30, sp: new Spr(SLASH.W, SLASH.H, SLASH.X, SLASH.Y) }; // sl: media luna del golpe
  const atk = { k: 'a', p0: 0, hits: new Set(), hold: false, pow: 0, pow0: 0, next: 'a', nextT: -9, rollT: -9, air: false, slam: false, px: 0, pz: 0 }, fx = { stop: 0, slow: 0, push: 0, cx: 0, shake: 0, glow: 0, wave: null, hits: [] };
  const cen = { L: 14, a: 0, v: 0, x: 0, y: 0, z: 14 }, LW = LV.W >> 3, LH = LV.H >> 3, life = new Float32Array(LW * LH), lifeB = new Uint8Array(LW * LH);
  const lifeAt = (x, y) => life[clamp(y >> 3, 0, LH - 1) * LW + clamp(x >> 3, 0, LW - 1)];

  const ctl = () => intro >= INTRO - .7 && !story.lock, foes = () => L.dummies.concat(story.targets()); // ctl: manda el jugador
  const MOVE = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  function toggleVision() { if (!ctl() || story.noVision) return; vision = !vision; if (!vision) visOff = t; for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, v = 20 + Math.random() * 60; emit(pr.x + Math.cos(a) * 8, pr.y, 6 + Math.random() * 60, { vx: Math.cos(a) * v, vz: Math.sin(a) * v * .6 + 14, life: .6 + Math.random() * .9, s: Math.random() < .3 ? 2 : 1, c0: vision ? [1, .8, .3, .8] : [.8, .1, .08, .6] }); } }
  // acciones: se guardan un instante, así responden aunque pulses un poco antes de tiempo
  const ACT = { Space: 'jump', KeyJ: 'roll', KeyL: 'atk' }, GUARD = ['KeyK'], RUN = ['ShiftLeft', 'ShiftRight'], held = l => l.some(k => keys.has(k));
  const press = a => { if (ctl()) { pr.buf = a; pr.bufT = t; } };
  const dust = (n, v, x = pr.x) => { for (let i = 0; i < n; i++) { const s = Math.random() * 2 - 1; emit(x + s * 8, pr.y + .3, 1, { vx: s * v, vz: 6 + Math.random() * 14, life: .35 + Math.random() * .3, s: Math.random() < .3 ? 2 : 1, c0: [.20, .17, .20, 0] }); } };
  const boom = (x, z, n, v, c) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (.3 + Math.random() * .7); emit(x, pr.y + 1, z, { vx: Math.cos(a) * s, vz: Math.sin(a) * s + v * .4, g: 260, life: .35 + Math.random() * .5, s: Math.random() < .4 ? 2 : 1, c0: c }); } };
  // al pegar busca a quien tiene cerca: da el paso justo para alcanzarlo y, si está detrás, se vuelve
  function aim(reach) { let b = null, q = 1e9; for (const d of foes()) { if (d.hp <= 0 || Math.abs(d.y - pr.y) > 26) continue; const x = (d.x - pr.x) * pr.face, w = x > -8 ? x : 60 - x * 1.5; if (x > reach || x < -58) continue; if (w < q) { q = w; b = d; } } return b; }
  function strike(k, ix = 0) { if (k !== 'u') { pr.goal = aim(k === 'd' ? 130 : 88); if (pr.goal && Math.abs(ix) < .15 && (pr.goal.x - pr.x) * pr.face < -8) { pr.face *= -1; cen.a *= .5; } } else { pr.goal = null; pr.vz = Math.max(pr.vz, 70); } body.strike(); sl.from = null; const c = pr.face * cen.a; atk.k = k; atk.p0 = c + 6.2832 * Math.round((ATK[k].from - c) / 6.2832); atk.hits.clear(); atk.hold = k === 'a' || k === 'b' || k === 'c'; atk.slam = false; pr.act = 'atk'; pr.at = 0; pr.buf = null; if (k === 'u') atk.air = true; }
  function hurt(d, dmg, dir) { if (d.hp <= 0) return; if (d.foe) story.hurt(d, dmg, dir, pr.act === 'atk' ? atk.k : 's'); else { d.hp -= dmg; d.v += dir * (50 + dmg * 45); d.t = 0; } if (dmg > 2) fx.slow = .09; if (dmg > 1) fx.shake = Math.max(fx.shake, dmg * .9); fx.push = clamp(fx.push + dir * (1 + dmg), -5, 5); fx.hits.push({ x: d.x - dir * 5, y: Math.max(d.y, pr.y) + 1, z: clamp(cen.z, 22, 58) + (d.z || 0) * .6, t: 0, flip: dir < 0 }); boom(d.x, 34 + Math.random() * 14, 8 + dmg * 5, 90, [.85, .76, .55, .1]); boom(d.x - dir * 6, 38, 6 + dmg * 3, 120, [1, .72, .22, .9]); if (d.hp <= 0 && !d.foe) { boom(d.x, 30, 46, 130, [.85, .76, .55, .1]); fx.shake = 5; } }
  function slam(pow) { const x = cen.x; fx.wave = { x, y: pr.y, r: 10, R: 90 + pow * 170 }; fx.shake = 3 + pow * 4; fx.glow = 1 + pow; dust(22, 70, x); boom(x, 3, 30 + pow * 30 | 0, 150, [1, .72, .22, .9]); for (const d of foes()) if (Math.abs(d.x - x) < 34 + pow * 46 && Math.abs(d.y - pr.y) < 30) hurt(d, 2 + Math.round(pow * 3), d.x > pr.x ? 1 : -1); }
  const skip = () => { if (intro < INTRO) intro = Math.max(intro, INTRO - .6); };
  const INTRO = 8;
  addEventListener('keydown', e => { if (MOVE[e.code] || ACT[e.code]) e.preventDefault(); if (!e.repeat && e.code === 'KeyC') crt = !crt; if (!e.repeat && e.code === 'KeyQ') toggleVision(); if (!e.repeat && ACT[e.code]) press(ACT[e.code]); if (!e.repeat && MOVE[e.code] && MOVE[e.code][0]) { const k = MOVE[e.code][0]; if (pr.tap[0] === k && t - pr.tap[1] < .26) pr.dash = k; pr.tap = [k, t]; } if (!e.repeat && story) { if (e.code === 'Escape') story.skipScene(); else if (['Space', 'Enter', 'KeyL', 'KeyJ', 'KeyE'].includes(e.code)) story.key(); } keys.add(e.code); skip(); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); drag = null; });
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY, performance.now()]; skip(); if (story) story.key(); });
  cv.addEventListener('pointermove', e => { if (drag) { drag[0] = e.clientX; drag[1] = e.clientY; } });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => drag = null);
  for (const b of document.querySelectorAll('#pad button')) { const a = b.dataset.a; b.addEventListener('pointerdown', e => { e.preventDefault(); skip(); if (a === 'vision') toggleVision(); else if (a === 'guard') { b.setPointerCapture(e.pointerId); keys.add('KeyK'); } else { press(a); if (a === 'jump') { b.setPointerCapture(e.pointerId); keys.add('Space'); } if (a === 'atk') { b.setPointerCapture(e.pointerId); keys.add('KeyL'); } } }); if (a === 'jump') for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, () => keys.delete('Space')); if (a === 'atk') for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, () => keys.delete('KeyL')); if (a === 'guard') for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, () => keys.delete('KeyK')); }

  function emit(x, y, z, o) { if (parts.length < 850) parts.push({ x, y, z, vx: 0, vy: 0, vz: 0, s: 1, life: 1, max: 1, ...o }); }
  function camTarget() { const x = clamp(pr.x + pr.face * 26 + pr.vx * .16 - R.vw / 2, LV.C0, LV.C1 - R.vw), k = (pr.y - LV.Y0) / (LV.Y1 - LV.Y0); const c = smooth(420, 190, Math.abs(pr.x - SIGIL.x)); const y = LV.H - R.vh - (1 - k) * (46 + c * 26), q = story.cam; return q ? [clamp(q.x - R.vw / 2, LV.C0, LV.C1 - R.vw), Math.max(LV.H - R.vh - 26 - q.up, 372 - BAY_H + 22)] : [x, y]; }

  function update(dt) {
    if (fx.stop > 0) { fx.stop -= dt; dt *= .06; } // solo en las escenas: un instante congelado
    // al pegar el juego nunca se para: quien se queda clavado es el enemigo (f.hold); solo el golpe cargado ralentiza un suspiro
    if (fx.slow > 0) { fx.slow -= dt; dt *= 1 - .5 * clamp(fx.slow / .05); } fx.push *= Math.exp(-dt * 10); fx.cx += (fx.push - fx.cx) * Math.min(1, dt * 22);
    t += dt; fx.shake *= Math.exp(-dt * 11); fx.glow *= Math.exp(-dt * 4); fade = clamp(fade + (story.dark ? -dt * 1.1 : dt * .8)); story.update(dt);
    // movimiento
    let ix = 0, iy = 0, far = false; if (ctl()) { for (const k in MOVE) if (keys.has(k)) { ix += MOVE[k][0]; iy += MOVE[k][1]; }
      if (drag) { const s = R.scale / (devicePixelRatio || 1), b = cv.getBoundingClientRect(), dx = (drag[0] - b.left) / s + cam.x - pr.x, dy = (drag[1] - b.top) / s + cam.y - pr.y + 12; far = Math.hypot(dx, dy) > 120; if (Math.hypot(dx, dy) > 10) { ix = clamp(dx / 14, -1, 1); iy = clamp(dy / 14, -1, 1); } } }
    { const a = story.lock && story.steer(); if (a) [ix, iy] = a; }
    const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    const ovx = pr.vx, want = t - pr.bufT < (pr.act === 'atk' ? .3 : .16) ? pr.buf : null, busy = pr.act === 'roll'; pr.at += dt; pr.cool -= dt; pr.land += dt;
    // saltar y rodar
    const A = ATK[atk.k]; let hitting = pr.act === 'atk'; const canCancel = !pr.act || pr.act === 'atk' && pr.at > A.t1 + .06 || pr.act === 'charge';
    if (want === 'atk') { const face = () => { if (Math.abs(ix) > .15) pr.face = ix > 0 ? 1 : -1; };
      if (pr.air) { if (!atk.air && pr.act !== 'atk') strike('u'); }
      else if (busy ? pr.at > PRIEST.ROLL * .78 : !pr.act && t - atk.rollT < .14) { pr.cool = .1; strike('v'); }
      else if (!pr.act) { face(); strike(Math.abs(pr.vx) > 128 && pr.vx * pr.face > 0 ? 'd' : t - atk.nextT < .34 ? atk.next : 'a', ix); }
      else if (hitting && A.next && pr.at > A.t1 + .07) { face(); strike(A.next, ix); } }
    if (want && want !== 'atk' && canCancel && !busy && !pr.air) {
      if (want === 'roll' && pr.cool <= 0) { const m = Math.hypot(ix, iy) > .2; pr.act = 'roll'; pr.at = 0; pr.rx = m ? ix : pr.face; pr.ry = m ? iy : 0; if (Math.abs(pr.rx) > .15) pr.face = pr.rx > 0 ? 1 : -1; pr.buf = null; dust(7, 26); }
      else if (want === 'jump' && pr.act !== 'jump') { pr.act = 'jump'; pr.at = 0; pr.buf = null; }
    }
    if (pr.act === 'jump' && pr.at > .04) { pr.act = null; pr.air = true; pr.vz = 268; body.kick('cr', -260); dust(7, 30); }
    if (pr.air) { pr.vz -= (pr.vz > 95 && !keys.has('Space') ? 1400 : pr.vz > 60 ? 800 : pr.vz > -60 ? 660 : 1150) * dt; // flota un instante arriba y cae con peso
      pr.z += pr.vz * dt; if (pr.z <= 0) { body.kick('cr', Math.min(520, -pr.vz * 1.5)); body.kick('lean', 70); body.kick('hem', -90); pr.z = 0; pr.vz = 0; pr.air = false; pr.land = 0; dust(13, 52); } }
    if (pr.act === 'atk') { const K = ATK[atk.k]; if (!keys.has('KeyL')) atk.hold = false; // mantener pulsado carga el golpe
      if (atk.hold && pr.at > K.t0 - .01) { pr.act = 'charge'; atk.k0 = atk.k; pr.at = 0; atk.pow = 0; }
      else if (atk.k === 'u' && !pr.air || pr.at > K.T || il > .3 && !pr.air && pr.at > K.t1 + (atk.k === 's' || atk.k === 'c' ? .17 : .12)) { if (K.next) { atk.next = K.next; atk.nextT = t; } pr.act = null; } }
    else if (pr.act === 'charge') { const was = atk.pow; atk.pow = clamp((pr.at - .12) / .75); fx.glow = Math.max(fx.glow, atk.pow * .8); if (was < 1 && atk.pow === 1) { boom(pr.x, 78, 26, 110, [1, .8, .3, 1]); fx.glow = 1.4; }
      if (!keys.has('KeyL') || pr.at > 2.2) { if (pr.at < .16) { strike(atk.k0); atk.hold = false; pr.at = ATK[atk.k].t0 - .04; } else { atk.pow0 = atk.pow; strike('s'); } } }
    if (!pr.air && atk.k === 'u' && pr.act !== 'atk' || !pr.air && pr.act !== 'atk') atk.air = false;
    const ak = pr.act === 'atk' ? ATK[atk.k] : null; hitting = !!ak && pr.at >= ak.t0 && pr.at <= ak.t1 + .02;
    pr.guard = clamp(pr.guard + (held(GUARD) && !pr.air && !pr.act && ctl() ? dt : -dt) / .09); if (pr.dash && (ix * pr.dash < .3 || pr.act === 'hurt')) pr.dash = 0; pr.run = (held(RUN) || far || pr.dash) && il > .3 && !pr.guard && pr.act !== 'charge';
    if (pr.act === 'hurt' && pr.at > .34) pr.act = null;
    const roll = pr.act === 'roll', u = pr.at / PRIEST.ROLL; pr.inv = roll && u > .08 && u < .7; // intocable en el centro del giro
    if (roll) { const v = lerp(300, 110, u * u) * (pr.ver === 'D' ? .94 : 1); pr.vx = pr.rx * v; pr.vy = pr.ry * v * .62; if (Math.random() < dt * 30) dust(1, 14); if (u >= 1) { pr.act = null; pr.cool = .1; atk.rollT = t; } }
    else if (pr.act === 'hurt') { pr.vx *= Math.exp(-dt * 6); pr.vy = 0; }
    else if (ak && !pr.air) { // el paso del golpe: llega a la distancia justa, ni se queda corto ni lo atraviesa
      const on = pr.at > ak.t0 - .06 && pr.at < ak.t1, g = pr.goal && pr.goal.hp > 0 ? pr.goal : null, gap = g ? (g.x - pr.x) * pr.face - 36 : 99, v = on ? clamp(g ? gap / .09 : ak.go, -40, ak.go) * pr.face : 0, q = Math.min(1, dt * (on ? 26 : 13)); pr.vx += (v + ix * 12 - pr.vx) * q; pr.vy += ((g && on ? clamp((g.y - pr.y) * 9, -90, 90) : iy * 26) - pr.vy) * q; }
    else if (pr.skid > 0) { pr.skid -= dt; pr.vx *= Math.exp(-dt * 13); pr.vy *= Math.exp(-dt * 10); if (Math.random() < dt * 60) dust(1, 30, pr.x + pr.face * 10); if (pr.skid <= 0 || ix * pr.face > -.1) { pr.skid = 0; if (ix * pr.face < -.1) pr.vx = ix * 95; } } // frena en seco y sale hacia el otro lado
    else { const spd = (pr.run ? PRIEST.run : PRIEST.speed)[pr.ver] * (pr.guard ? .5 : pr.act === 'charge' ? .4 : pr.act && !pr.air ? .6 : 1), q = Math.min(1, dt * (pr.air ? 6 : il < .1 ? 13 : pr.run ? 9 : 16)); if (!pr.air && !pr.act && !pr.guard && ix * pr.vx < 0 && Math.abs(pr.vx) > 120 && !story.lock) { pr.skid = .15; dust(8, 46, pr.x + pr.face * 10); } else { pr.vx += (ix * spd - pr.vx) * q; pr.vy += (iy * spd * .62 - pr.vy) * q; } }
    if (roll || pr.air || pr.act) pr.skid = 0;
    const free = (x, y) => !isSolid(x - 5, y) && !isSolid(x + 5, y) && !isSolid(x, y - 2) && Math.hypot((x - POND.x) / POND.rx, (y - POND.y) / POND.ry) > 1.1;
    const nx = pr.x + pr.vx * dt, ny = pr.y + pr.vy * dt; if (free(nx, pr.y)) pr.x = nx; else { // rodea el obstáculo por el lado libre más cercano
      if (Math.abs(ix) > .3 && Math.abs(iy) < .3) {
        const gap = s => { for (let d = 2; d < 70; d += 2) if (free(nx + Math.sign(ix) * 2, pr.y + s * d)) return d; return 99; };
        if (!(t - pr.sideT < .25 && gap(pr.side) < 99)) pr.side = gap(-1) <= gap(1) ? -1 : 1;
        if (gap(pr.side) < 99) { pr.sideT = t; pr.vy = pr.side * 46; }
      }
      pr.vx = 0; } if (free(pr.x, ny)) pr.y = ny; else pr.vy = 0;
    const sp = Math.hypot(pr.vx, pr.vy * 1.4); pr.moving = sp > 9; if (Math.abs(ix) > .15 && !roll && !pr.guard && !ak && !pr.skid && pr.act !== 'hurt') pr.face = ix > 0 ? 1 : -1; const od = pr.dist; const act = roll || pr.air || pr.act || pr.guard || pr.land < .2; if (pr.moving && !roll && !pr.air && !ak) pr.dist += sp * dt; if (pr.moving || act || story.lock) pr.idle = 0; else pr.idle += dt; const fast = sp > 118;
    if (fast && !roll && !pr.air && !ak && (od / 40 | 0) !== (pr.dist / 40 | 0)) dust(4, 18, pr.x - pr.face * 8);
    else if (pr.moving && !roll && !pr.air && (od / 24 | 0) !== (pr.dist / 24 | 0)) for (let i = 0; i < 4; i++) emit(pr.x - pr.face * 4 + (Math.random() - .5) * 8, pr.y, 1, { vx: -pr.face * 8 * Math.random(), vz: 7 * Math.random(), life: .5, c0: [.12, .10, .12, 0] });
    // incensario: péndulo real, la luz va con él
    raise = story.raise !== null ? story.raise : clamp(raise + (vision ? dt / 1.5 : -dt / 1.1)); pr.ver = raise > .3 ? 'A' : 'D';
    // fotograma que toca
    const front = !story.act.on && (pr.idle > 3.2 && !(pr.alert > 0) || intro < INTRO - .7); pr.fr = 'z0';
    if (story.act.on) { body.acc = 1; if (story.act.to.fear) { pr.face = 1; story.act.sp = Math.abs(pr.vx) > 4 ? pr.vx : Math.abs(pr.vy); story.act.wp += story.act.sp * dt / 19; } if (story.act.update(dt)) { story.act.roll(); for (const D of [false, true]) R.patch(D ? 'pDEz0' : 'pAEz0', story.act.draw(L.A, D, pr.moving ? (pr.dist / 5 | 0) % 8 + 1 : 0)); } pr.idle = 0; } // en las escenas actúa
    else { const near = foes().some(d => d.foe && d.hp > 0 && Math.abs(d.x - pr.x) < 170), uu = pr.act === 'roll' ? pr.at / PRIEST.ROLL : -1, st = { D: pr.ver === 'D', vx: pr.vx, vz: pr.vz, sp: pr.moving ? sp : 0, ax: (pr.vx - ovx) / Math.max(dt, .001), face: pr.face, air: pr.air, guard: pr.guard, alert: pr.alert = clamp((pr.alert || 0) + (near || t - atk.nextT < 1.2 ? dt * 5 : -dt * 2)), tired: story.on && story.hp <= 2, skid: pr.skid > 0, prep: pr.act === 'jump', roll: uu, ball: uu > .1 && uu < .86 ? (uu - .1) / .76 : -1, hurt: pr.act === 'hurt' ? pr.at : -1, charge: pr.act === 'charge' ? pr.at : -1, pow: atk.pow, atk: pr.act === 'atk' ? atk.k : null, at: pr.at, t0: ATK[atk.k].t0, t1: ATK[atk.k].t1 };
      if (front) { pr.fr = 'i' + ((t * (pr.ver === 'D' ? 2 : 2.6) | 0) % 4); body.acc = 1; } else if (body.update(dt, st)) { const kk = smooth(.12, .5, raise); for (const D of [false, true]) if (D ? kk < 1 : kk > 0) { const s = body.draw(D, st), n = D ? 'pDEz0' : 'pAEz0'; L.A[n].hand = s.hand; R.patch(n, s); } if (kk === 1 || kk === 0) L.A[kk ? 'pDEz0' : 'pAEz0'].hand = L.A[kk ? 'pAEz0' : 'pDEz0'].hand; } }
    const acc = (pr.vx - ovx) / Math.max(dt, .001); cen.v += (-Math.sin(cen.a) * 46 - cen.v * 1.5 - acc * .05 * Math.cos(cen.a) + (pr.moving ? Math.cos(body.ph * 6.283) * 9 : Math.sin(t * 1.4) * .9)) * dt; cen.a += cen.v * dt; if (roll && u > .06) { cen.a = -pr.face * (u - .06) * 9.2; cen.v = 0; } else if (ak && pr.at < ak.t1 + .07) { // mayal: se arma, golpea y sigue un poco por inercia
      const w = clamp(pr.at / ak.t0), k = clamp((pr.at - ak.t0) / (ak.t1 - ak.t0)), f = pr.at < ak.t0 ? lerp(atk.p0, ak.from, w * w * (3 - 2 * w)) : lerp(ak.from, ak.to, 1 - (1 - k) ** 1.7) + Math.max(0, pr.at - ak.t1) * Math.sign(ak.to - ak.from) * 3;
      cen.a = f * pr.face; cen.v = Math.sign(ak.to - ak.from) * pr.face * 4; }
    else { cen.a = Math.atan2(Math.sin(cen.a), Math.cos(cen.a)); if (Math.abs(cen.a) > 1.3) { cen.a += (Math.sign(cen.a) * 1.3 - cen.a) * Math.min(1, dt * 9); cen.v *= Math.exp(-dt * 4); } }
    cen.L += ((ak && pr.at < ak.t1 + .08 ? ak.L : pr.act === 'charge' ? 22 : 14) - cen.L) * Math.min(1, dt * (ak ? 24 : 9)); // al rodar, el incensario da la vuelta entera
    const dir = front ? 'S' : 'E'; const hd = L.A['pD' + dir + pr.fr].hand, ha = L.A['pA' + dir + pr.fr].hand, hk = smooth(.12, .5, raise), h = pr.hand, hq = story.act.on || front ? Math.min(1, dt * 26) : 1, k = front ? 1 : pr.face; h[0] += (lerp(hd[0], ha[0], hk) - h[0]) * hq; h[1] += (lerp(hd[1], ha[1], hk) - h[1]) * hq; pr.dir = dir; pr.hx = pr.x + h[0] * k; pr.hz = h[1] + 1 + pr.z; pr.hy = pr.y + .4;
    const ox = cen.x, oz = cen.z, oa = cen.oa, oL = cen.oL; cen.oa = cen.a; cen.oL = cen.L;
    if (pr.act === 'charge') { const w = pr.at * (9 + atk.pow * 9); cen.x = pr.hx + Math.cos(w) * cen.L * k; cen.y = pr.hy + Math.sin(w) * 6; cen.z = pr.hz + 5 + Math.sin(w) * 3; cen.a = 3.6 * k; cen.v = 0; }
    else { cen.x = pr.hx + Math.sin(cen.a) * cen.L; cen.z = Math.max(5, pr.hz - Math.cos(cen.a) * cen.L); cen.y = pr.hy; }
    // estela del golpe: una media luna de luz entera, con unas brasas sueltas
    if (hitting) { if (sl.from === null) { sl.from = cen.a; sl.dir = Math.sign(ak.to - ak.from) * pr.face; } const span = Math.min(Math.abs(cen.a - sl.from), 2.5); sl.on = 1; sl.a1 = cen.a; sl.a0 = cen.a - sl.dir * span; sl.L = cen.L + 5; if (Math.random() < dt * 80) emit(cen.x, cen.y, cen.z, { vx: (Math.random() - .5) * 90, vz: 20 + Math.random() * 70, g: 200, life: .3 + Math.random() * .3, s: 2, c0: [1, .72, .24, .9] }); }
    else if (pr.act === 'charge') { emit(cen.x, cen.y, cen.z, { life: .16, s: 2, c0: [1, .72, .24, .8] }); }
    if (sl.on > 0 && pr.act !== 'charge') { if (!hitting) { sl.on -= dt * 8; sl.a0 += (sl.a1 - sl.a0) * Math.min(1, dt * 16); } if (sl.on > 0 && sl.a1 !== sl.a0) { drawSlash(sl.sp, sl.a0, sl.a1, sl.L, sl.on); R.patch('slash', sl.sp); } }
    for (const h of fx.hits) h.t += dt; fx.hits = fx.hits.filter(h => h.t < .13);
    if (hitting) { fx.glow = Math.max(fx.glow, .45); if (atk.k === 's') { if (!atk.slam && pr.at > ak.t1 - .02) { atk.slam = true; slam(atk.pow0); } }
      else for (const d of foes()) if (!atk.hits.has(d) && Math.abs(d.y - pr.y) < 17 && cen.z < 88) { const a = Math.min(pr.hx, cen.x), b = Math.max(pr.hx, cen.x); if (d.x > a - 12 && d.x < b + 12) { atk.hits.add(d); hurt(d, ak.dmg, Math.sign(d.x - pr.x) || pr.face); } } }
    for (const d of L.dummies) { d.t += dt; d.v += (-d.b * 190 - d.v * 5) * dt; d.b = clamp(d.b + d.v * dt, -11, 11); if (d.hp < 10 && d.t > (d.hp > 0 ? 9 : 5)) { d.hp = 10; d.t = 0; for (let i = 0; i < 40; i++) emit(d.x + (Math.random() - .5) * 26, d.y + .5, Math.random() * 10, { vz: 40 + Math.random() * 60, life: .8, c0: [.85, .76, .55, .1] }); } }
    if (fx.wave) { const w = fx.wave; w.r += dt * (w.R * 2.6 * (1 - w.r / w.R) + 60); for (let i = 0; i < 7; i++) { const a = Math.random() * 6.283; emit(w.x + Math.cos(a) * w.r, w.y + Math.sin(a) * w.r * .36, 1, { vz: 20 + Math.random() * 40, life: .4, s: 2, c0: [1, .74, .26, .9] }); } if (w.r > w.R * .97) fx.wave = null; }
    // vida: crece con la luz, la maldición la reclama
    const wv = fx.wave, rad = 84 + fx.glow * 26 + (story.curse[3] > .02 ? 0 : raise * raise * 900), rate = dt * (2.2 + raise * 2), dec = dt * (t - visOff < 2.5 ? .55 : .085); for (let y = 40; y < LH; y++) for (let x = 0; x < LW; x++) { const i = y * LW + x; let v = life[i]; if (v > 0) v -= dec; const d = Math.hypot(x * 8 + 4 - cen.x, (y * 8 + 4 - cen.y) * 1.15); if (d < rad) v = Math.max(v, Math.min(v + rate, 1.2 + raise * .5 - d / rad)); if (wv) { const q = Math.hypot(x * 8 + 4 - wv.x, (y * 8 + 4 - wv.y) * 1.1); if (q < wv.r) v = Math.max(v, 1.25 - q / wv.R * .5); } life[i] = clamp(v); lifeB[i] = life[i] * 255; }
    // partículas
    if (raise < .2 && Math.random() < dt * (pr.moving ? 5 : 2)) emit(pr.x - pr.face * (3 + Math.random() * 8), pr.y + .5, pr.z + (roll ? 4 : 14) + Math.random() * (roll ? 16 : 30), { vz: -30, life: 1.2, c0: [.55, .50, .40, .05] }); // gotea cera
    if (roll || pr.air && pr.vz > 0) for (let i = 0; i < 2; i++) if (Math.random() < dt * 70) emit(cen.x, cen.y, cen.z, { vx: (Math.random() - .5) * 14, vz: 6 + Math.random() * 12, life: .5 + Math.random() * .4, c0: [1, .7, .22, .9] }); // estela de brasas
    if (pr.guard === 1 && raise > .3 && Math.random() < dt * 26) emit(pr.x + pr.face * (20 + Math.random() * 8), pr.y + .4, 8 + Math.random() * 52, { vx: pr.face * 8, vz: 10, life: .7, c0: [1, .8, .3, .9] });
    if (!(story.act.on && !story.act.cens) && Math.random() < dt * (16 + raise * 60)) emit(cen.x + (Math.random() - .5) * 4, cen.y, cen.z + 4, { vx: (Math.random() - .5) * 6, vz: 12 + Math.random() * 9, life: 1.8, s: Math.random() < .3 ? 2 : 1, c0: [.34, .24, .12, .1], wob: 1 });
    if (Math.random() < dt * 12) { const x = cam.x + Math.random() * R.vw, y = LV.Y0 + Math.random() * 90; if (lifeAt(x, y) > .4) emit(x, y, 2, { vz: 5 + Math.random() * 8, life: 3, c0: [.95, .75, .25, .8], wob: 2 }); }
    if (Math.random() < dt * 24 * (1 - raise)) emit(cam.x + Math.random() * (R.vw + 90), LV.Y0 + Math.random() * 90, R.vh * (.4 + Math.random() * .7), { vx: -9 - Math.random() * 9, vz: -9 - Math.random() * 9, life: 11, c0: Math.random() < .14 ? [.8, .2, .1, .6] : [.17, .15, .20, 0], wob: 3, ash: 1 });
    if (Math.abs(cam.x + R.vw / 2 - SIGIL.x) < 420 && Math.random() < dt * 26 * (1 - raise)) { const a = Math.random() * 6.283; emit(SIGIL.x + Math.cos(a) * SIGIL.rx, SIGIL.y + Math.sin(a) * SIGIL.ry, 1, { vz: 14 + Math.random() * 26, life: 2.2, c0: [.95, .18, .10, .7], wob: 1.5 }); }
    for (let i = parts.length; i--;) { const p = parts[i]; p.max = p.max === 1 ? p.life : p.max; p.life -= dt; p.x += (p.vx + Math.sin(t * 3 + p.y) * 4 * (p.wob || 0)) * dt; if (p.g) p.vz -= p.g * dt; p.z += p.vz * dt; const q = clamp(p.life / p.max * 2); p.c = p.c0.map(v => v * q); if (p.life <= 0 || p.z < 0) parts.splice(i, 1); }
    // cuervos
    for (const c of L.crows) { c.t += dt; if (c.st === 0 && Math.hypot(c.x - pr.x, (c.y - pr.y) * 1.5) < 46 + raise * 60 && c.z < 150) { c.st = 1; c.dir = c.x > pr.x ? 1 : -1; } if (c.st) { c.x += c.dir * 85 * dt; c.z += (46 + Math.sin(c.t * 9) * 12) * dt; if (c.z > 620) { c.st = 0; if (Math.abs(c.hx - pr.x) > R.vw * .7) { c.x = c.hx; c.z = c.hz; } else c.st = 2; } if (c.st === 2) { c.z = 640; if (Math.abs(c.hx - pr.x) > R.vw * .7) { c.st = 0; c.x = c.hx; c.z = c.hz; } } } }
    // cámara
    const [tx, ty] = camTarget(); if (intro < INTRO) { intro += dt; const u = smooth(1.6, INTRO - .4, intro); cam.x = lerp(clamp(SIGIL.x - R.vw / 2, 0, LV.C1 - R.vw), tx, u); cam.y = lerp(LV.H - R.vh - 250, ty, smooth(.6, 5, intro)); card.classList.toggle('on', intro > .8 && intro < INTRO - 1.4); if (intro >= INTRO) help.classList.add('on'); }
    else if (story.cam && story.cam.sp < 50 || cam.ease > 0) { // en las escenas arranca y frena con suavidad
      const w = story.cam ? story.cam.sp * 1.7 : 5; cam.ease = story.cam ? 1.2 : cam.ease - dt; for (let i = 0; i < 2; i++) { const h = dt / 2; cam.vx = (cam.vx || 0) + ((tx - cam.x) * w * w - (cam.vx || 0) * w * 2) * h; cam.vy = (cam.vy || 0) + ((ty - cam.y) * w * w - (cam.vy || 0) * w * 2) * h; cam.x += cam.vx * h; cam.y += cam.vy * h; } }
    else { cam.vx = cam.vy = 0; const cs = story.cam ? story.cam.sp : 0; cam.x += (tx - cam.x) * Math.min(1, dt * (cs || 3.4)); cam.y += (ty - cam.y) * Math.min(1, dt * (cs || 2.6)); cam.x = clamp(cam.x, LV.C0, LV.C1 - R.vw); if (pr.dist > 500) help.classList.remove('on'); }
  }

  function render() {
    const k = smooth(.12, .5, raise), sp = [], x0 = cam.x - 150, x1 = cam.x + R.vw + 150;
    for (const s of L.put) { if (s.hide || s.x < LV.C0 - 10 || s.x < x0 - 100 || s.x > x1) continue; if (s.sway) { const d = s.x - pr.x, near = !s.flat && Math.abs(d) < 15 && Math.abs(s.y - pr.y) < 9 ? (d > 0 ? -5 : 5) * (1 - Math.abs(d) / 15) : 0; s.bend = Math.sin(t * 1.5 + s.ph + s.x * .02) * s.sway * (.6 + .4 * Math.sin(t * .37 + s.x * .004)) + near; if (s.flat) { s.bend = 0; s.dx = Math.round(Math.sin(t * 1.1 + s.ph) * 1.3); sp.push({ ...s, x: s.x + s.dx }); continue; } } if (s.alt) { if (k < 1) sp.push({ ...s, mix: k }); if (k > 0) sp.push({ ...s, s: s.alt, zo: s.alt[0] === 'v' ? Math.abs(Math.sin(t * 4 + s.x)) * 1.6 : 0, mix: k < 1 ? -k : 0 }); continue; } sp.push(s); }
    story.sprites(sp);
    if (k < .5 || story.on) for (const f of L.flames) if (f.x > x0 && f.x < x1 && f.x > LV.C0 - 10) sp.push({ s: 'flame' + ((t * 10 + f.ph | 0) % 6), x: f.x, y: f.y, zo: f.z - 1 });
    for (const c of L.crows) sp.push({ s: c.st ? 'crow' + (1 + ((c.t * 9 | 0) & 1)) : 'crow0', x: c.x, y: c.y, zo: c.z, flip: c.dir < 0 });
    for (const w of L.watchers) if (Math.abs(w.x - pr.x) > 85 + raise * 90 && (t * .22 + w.ph) % 3 > .9) sp.push({ s: (t * .9 + w.ph) % 5 < .13 ? 'eyes1' : 'eyes0', x: w.x, y: w.y, zo: w.z });
    if (pr.z > 1) sp.push({ s: 'shadow' + Math.min(2, pr.z / 16 | 0), x: pr.x, y: pr.y - .2 }); const f = pr.fr, flip = pr.dir === 'E' && pr.face < 0;
    for (const [v, m] of [['D', k], ['A', k < 1 ? -k : 0]]) if (v === 'D' ? k < 1 : k > 0) sp.push({ s: 'p' + v + pr.dir + f, x: pr.x, y: pr.y, zo: pr.z, flip, mix: m }); const mass = story.act.on && !story.act.cens; if (!mass) { const n = Math.max(6, cen.L * .5 | 0), e = 1 - 3 / cen.L; for (let i = 1; i <= n; i++) { const q = i / (n + 1) * e; sp.push({ s: 'link' + (i & 1), x: lerp(pr.hx, cen.x, q), y: lerp(pr.hy, cen.y, q), zo: lerp(pr.hz, cen.z, q) }); } }
    for (const d of L.dummies) sp.push({ s: 'dummy' + (d.hp > 6 ? 0 : d.hp > 3 ? 1 : d.hp > 0 ? 2 : 3), x: d.x, y: d.y, bend: d.b }); if (!mass) sp.push({ s: 'censer', x: cen.x, y: cen.y + .1, zo: cen.z - 4 });
    if (sl.on > 0 && pr.act !== 'charge') sp.push({ s: 'slash', x: pr.hx, y: pr.y + .6, zo: pr.hz }); for (const h of fx.hits) sp.push({ s: 'hit' + Math.min(2, h.t / .04 | 0), x: h.x, y: h.y + 2, zo: h.z, flip: h.flip });
    sp.sort((a, b) => a.y - b.y);
    const fl = .95 + .05 * Math.sin(t * 13) * Math.sin(t * 7.3), lights = [{ x: cen.x, y: cen.y + 3, z: cen.z + 5, r: (140 + raise * 60 + fx.glow * 46) * fl, c: GOLD.map(v => v * (1 - raise * .45) * (1 + fx.glow * .45)) }], c0 = cam.x + R.vw / 2;
    story.lights(lights); const fk = story.flickerOn() ? .35 + .65 * Math.abs(Math.sin(t * 23) * Math.sin(t * 9.1)) : 1;
    L.lights.filter(l => Math.abs(l.x - c0) < R.vw / 2 + l.r).sort((a, b) => Math.abs(a.x - c0) - Math.abs(b.x - c0)).slice(0, 20 - lights.length).forEach(l => { const k = smooth(.2, .6, lifeAt(l.x, l.y)), i = fk * l.i * (1 - l.flick * (.5 + .5 * Math.sin(t * 7 + l.ph) * Math.sin(t * 4.1 + l.ph * 2))); lights.push({ x: l.x, y: l.y, z: l.z, r: l.r, c: RED.map((v, j) => lerp(v, GOLD[j] * .75, k) * i) }); });
    const bt = t % 7.3, blink = bt < .34 ? Math.abs(bt / .17 - 1) : 1;
    const sh = fx.shake > .4 ? fx.shake : 0, sx = clamp(cam.x + fx.cx + Math.sin(t * 71) * sh, LV.C0, LV.C1 - R.vw), sy = cam.y - Math.abs(Math.sin(t * 53)) * sh;
    R.draw({ cam: [sx, sy], sprites: sp, lights, life: lifeB, parts, t, raise, indoor: story.indoor, curse: story.curse, hole: story.hole, blink: story.on && story.moon < 1 ? story.moon - 1 : blink * smooth(.4, 2.2, t) * story.eye, // moon < 1: el demonio aún no ha vuelto a ser la luna
      priest: [pr.x, pr.y, 0], crt, fade, zoom: story.zoom });
  }
  function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; R.resize(); if (!G.pause) { update(dt); render(); } requestAnimationFrame(frame); }
  const G = window.GAME = { pr, atk, cen, fx, get L() { return L; }, get story() { return story; }, get raise() { return raise; }, body, press, toggleVision, keys, cam, pause: false, skip: () => { if (story.on) story.village(); intro = INTRO; card.classList.remove('on'); help.classList.add('on'); t = Math.max(t, 3); [cam.x, cam.y] = camTarget(); }, step: (s, dt = 1 / 60) => { for (let i = 0; i < s / dt; i++) update(dt); render(); } };
  drawLogo(document.getElementById('logo'));
  requestAnimationFrame(() => setTimeout(() => { try { L = buildLevel(); R = new Renderer(cv, L); G.R = R;
      story = Story({ pr, fx, cam, emit, boom, dust, keys, life, R: () => R, arrive() { Object.assign(pr, { x: 150, y: 424, vx: 0, vy: 0, face: 1, act: null, idle: 0, dist: 0 }); vision = false; raise = 0; intro = 0; fade = 0; parts.length = 0; } });
      story.init(L); if (/pueblo/.test(location.search + location.hash)) Object.assign(LV, ZONES.pueblo); else { intro = INTRO; story.begin(); raise = 1; [cam.x, cam.y] = camTarget(); } load.remove(); requestAnimationFrame(n => { last = n; frame(n); }); G.ready = true; } catch (e) { load.textContent = 'No se pudo arrancar el juego: ' + e.message; console.error(e); } }, 30));
})();
