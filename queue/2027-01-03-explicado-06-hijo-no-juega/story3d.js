// Explicado por un entrenador · N.º 6 · ¿Por qué tu hijo no juega? (3D, motor v3 y movimiento fluido v3.1).
// Base: el n.º 5. Un equipo genérico (rojo, pantalón blanco, sin escudos ni nombres) ataca la portería de z = -52.5, banda derecha
// en x > 0. Rival azul marino genérico. Jugadas tipo, no jugadas reales.
// Tramos: gancho (un suplente con peto, de espaldas, cabeza baja en la banda) → 1 la pierde y se queda parado / el que juega vuelve
// corriendo y cierra su zona → 2 el martes: uno presiona, el otro camina → 3 el extremo se va al centro, la banda vacía (zona
// amarilla) y su lateral no tiene pase → tarea 6 contra 6 con dos porterías pequeñas: al perderla, los más cerca presionan y la
// recuperan; gol doble → el padre, el hijo y el entrenador hablan en la banda, en frío (plano abierto).
(function () {
  const { ease, lerp, clamp } = U;
  const RED = 0xd8121f, RED_S = 0xf4f4f4, NAV = 0x1d2b4f, YEL = 0xf2d21a, BLU = 0x2a6fdb, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_A = { A: [24, -8], B: [16, -14], L: [29, -2], A9: [6, -24], A6: [10, -6], A11: [-10, -14], A4: [12, 8], A5: [-2, 8] };
  const BASE_R = { D: [24, -14], R9: [20, 2], R6: [12, -20], R4: [8, -32], R5: [-2, -30], R8: [-6, -18] };
  const SUP = { Sp: [35.6, -10] };
  const MART = { K1: [21, -22], K2: [27, -22], K3: [24, -11], Q: [20.5, -13], Z: [28, -12.5] };
  const SIX_Y = { Y1: [21, -24], Y2: [15, -22], Y3: [27, -22], Y4: [17, -14], Y5: [25, -14], Y6: [21, -11] };
  const SIX_B = { B1: [21, -27.5], B2: [15, -29], B3: [27, -29], B4: [16, -19.5], B5: [26, -19], B6: [21, -32] };
  const SIDE = { CO: [35.3, 0], F: [38.1, .3], H: [36.9, -.9] };
  const HOME = { ...BASE_A, ...BASE_R, ...SUP, ...MART, ...SIX_Y, ...SIX_B, ...SIDE };
  const SET = {}; for (const n in BASE_A) SET[n] = 'match'; for (const n in BASE_R) SET[n] = 'match'; SET.Sp = 'sup';
  for (const n in MART) SET[n] = 'm'; for (const n in SIX_Y) SET[n] = 'six'; for (const n in SIX_B) SET[n] = 'six'; for (const n in SIDE) SET[n] = 'side';
  const NUM = { A: 7, B: 8, L: 2, A9: 9, A6: 6, A11: 11, A4: 4, A5: 5, D: 3, R9: 9, R6: 6, R4: 4, R5: 5, R8: 8, Sp: 14, K1: 4, K2: 5, K3: 6, Q: 8, Z: 14,
    Y1: 7, Y2: 8, Y3: 11, Y4: 4, Y5: 2, Y6: 1, B1: 6, B2: 8, B3: 10, B4: 2, B5: 3, B6: 1, H: 14 };

  function makeRing(col) {
    const m = new THREE.Mesh(new THREE.RingGeometry(.75, 1.0, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .03; return m;
  }
  function makeArrow(col) {
    const g = new THREE.Group(); const piv = new THREE.Group(); g.add(piv);
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(.32, .02, 1), m); piv.add(shaft);
    const glowM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Mesh(new THREE.BoxGeometry(1.1, .01, 1), glowM); glow.position.y = -.005; shaft.add(glow);
    const sh = new THREE.Shape(); sh.moveTo(-.8, 0); sh.lineTo(.8, 0); sh.lineTo(0, 1.6); sh.lineTo(-.8, 0);
    const head = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); head.rotation.x = Math.PI / 2; piv.add(head);
    g.userData = { piv, shaft, head }; g.position.y = .05; return g;
  }
  function setArrow(a, p, q, e) {
    if (!p || e <= 0) { a.visible = false; return; } a.visible = true;
    const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) * e;
    const { piv, shaft, head } = a.userData; const sl = Math.max(.01, L - 1.6);
    piv.rotation.y = Math.atan2(dx, dz); shaft.scale.z = sl; shaft.position.z = sl / 2; head.position.z = sl;
    a.position.x = p[0]; a.position.z = p[1];
  }
  function makeSquare(x0, x1, z0, z1, goals) {                           // líneas blancas, cuatro conos y (si hay) dos porterías pequeñas
    const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false });
    const seg = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); const s = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, L), m);
      s.position.set((ax + bx) / 2, .04, (az + bz) / 2); s.rotation.y = Math.atan2(bx - ax, bz - az); g.add(s); };
    seg(x0, z0, x1, z0); seg(x1, z0, x1, z1); seg(x1, z1, x0, z1); seg(x0, z1, x0, z0);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { const c = makeCone(1.6); c.position.set(x, 0, z); g.add(c); }
    if (goals) for (const z of [z0, z1]) { const gl = makeGoal(3.0, 1.2, 1.0); gl.position.set((x0 + x1) / 2, 0, z); if (z === z1) gl.rotation.y = Math.PI; g.add(gl); }
    return g;
  }
  function makeZone(x0, x1, z0, z1) {                                      // la banda vacía: zona amarilla
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, .035, (z0 + z1) / 2); return m;
  }

  const carry = (who, t0, t1) => { const n = Math.max(3, Math.round((t1 - t0) * 6)); return Array.from({ length: n }, (_, i) => [t0 + (t1 - t0) * i / (n - 1), '@>' + who]); };
  function phases(T) {
    const P = [];
    // 0 · gancho: el suplente con peto, de espaldas en la banda, cabeza baja; delante, el partido sigue
    P.push({ t0: 0, sets: ['match', 'sup'], focus: [[0, ['Sp']]], head: { Sp: [0, .75] }, faceTo: { Sp: [20, -10] },
      pos: { A: [[0, [24, -1]], [T.UNO - .1, [23, -12]]], D: [[0, [24, -16]], [T.UNO - .1, [23.5, -14.5]]], B: [[0, [16, -8]], [T.UNO - .1, [16, -15]]] },
      ball: [...carry('A', 0, T.UNO - .1)] });
    // 1 · la pierde y se queda parado; el que juega vuelve corriendo y cierra su zona
    const u = T.UNO, v = T.VUELVE;
    P.push({ t0: u, sets: ['match'], focus: [[u, ['A', 'D']], [v, ['A', 'B']]], head: { A: [v + 1.4, .7] }, prot: { A: [u + 1.6, v + 1.2] },
      pos: { A: [[u, [24, -4]], [u + 1.1, [24, -9.6]], [u + 1.5, [24, -10]]], D: [[u, [24, -15]], [u + 1.0, [24, -11.4]], [u + 1.5, [23.6, -10.8]], [u + 2.6, [22, -6]], [v + 4, [21, -2]]],
        R9: [[u + 1.5, [20, 2]], [v + 4, [16, 14]]], B: [[v, [16, -14]], [v + 2.6, [19, 2.5]]], A6: [[u + 2, [10, -6]], [v + 3, [12, 4]]] },
      ball: [...carry('A', u, u + 1.1), [u + 1.3, '@D'], ...carry('D', u + 1.35, u + 2.4), [u + 3.3, '@R9'], ...carry('R9', u + 3.35, v + 4)],
      arrows: [[v + .1, T.DOS, [16, -13.4], [19, 1.8]]] });
    // 2 · el martes: tres pasan en triángulo; uno presiona cada pase, el otro camina
    const d = T.DOS, ORD = ['K1', 'K2', 'K3'], n = 10, step = 1.8, ball = [], q = [[d, MART.Q]];
    for (let k = 0; k < n; k++) {
      const t = d + .2 + k * step, from = ORD[k % 3], to = ORD[(k + 1) % 3];
      ball.push([t, '@' + from], [t + .5, '@' + from], [t + 1.3, '@' + to]);
      const R = MART[to], c = [24, -18.3], L = Math.hypot(c[0] - R[0], c[1] - R[1]);
      q.push([t + 1.6, [R[0] + (c[0] - R[0]) * 1.7 / L, R[1] + (c[1] - R[1]) * 1.7 / L]]);
    }
    P.push({ t0: d, sets: ['m'], drill: 'm', focus: [[d, ['Q', 'Z']]], head: { Z: [T.TROTE, .35] },
      pos: { Q: q, Z: [[d, MART.Z], [d + 5, [26.6, -14.5]], [d + 10, [27.4, -17]], [d + 16, [26, -15]]] }, ball,
      arrows: [[d + .4, T.TROTE, [21, -13.6], [22.6, -19.6]]] });
    // 3 · juega para él: el extremo se va al centro y deja la banda vacía; su lateral levanta la cabeza y no tiene pase
    const tr = T.TRES, e = T.EXT, la = T.LAT;
    const B3 = { ...BASE_A, ...BASE_R, L: [30, -4], A: [31, -18], D: [26, -22], R6: [18, -16], B: [16, -10], A6: [12, -2], A9: [10, -26], R9: [20, -6] };
    P.push({ t0: tr, sets: ['match'], base: B3, zone: [e + .8, la + 3], focus: [[tr, ['L', 'A']]], scan: { L: [la + .1, la + 2.2] },
      pos: { A: [[e, [31, -18]], [e + 2.8, [17, -21]]], R9: [[la, [20, -6]], [la + 1.8, [28.2, -5.4]]], D: [[e + .5, [26, -22]], [e + 3, [23, -20]]] },
      ball: [[tr, '@>L'], [tr + 1, '@>L']],
      arrows: [[e + .2, la, [30.4, -18.4], [18, -20.8]]] });
    // 4 · la tarea: 6 contra 6, dos porterías pequeñas; al perderla, el más cerca presiona y los otros dos cierran pases: la recuperan; gol doble
    const E = T.ENT, c5 = T.CINCO, db = T.DOBLE;
    P.push({ t0: E, sets: ['six'], drill: 'six', focus: [[E, ['Y1', 'Y2', 'Y3', 'B1']]],
      pos: { Y1: [[E, [21, -20]], [c5, [21, -24]], [c5 + .5, [21, -24.4]], [c5 + 1.8, [20.6, -21.6]], [db + .8, [20, -22]]],
        B1: [[c5, [21, -27.5]], [c5 + .4, [21, -26]], [c5 + 1.7, [20.8, -21.0]], [db + 1, [21, -19]]],
        Y2: [[c5 + .6, [15, -22]], [c5 + 2.0, [17.6, -19.4]]], Y3: [[c5 + .6, [27, -22]], [c5 + 2.0, [24.4, -18.8]], [db + .4, [24.4, -19]], [db + 1.2, [23.6, -27.5]], [db + 2.6, [23, -29]]],
        B4: [[c5, [16, -19.5]], [c5 + 2, [16.8, -17]]], B5: [[c5, [26, -19]], [c5 + 2, [25.2, -16.5]]], B6: [[db + .8, [21, -32]], [db + 1.8, [22, -32.5]]] },
      ball: [[E, '@Y4'], [E + .6, '@Y4'], [E + 1.6, '@Y1'], ...carry('Y1', E + 1.65, c5), [c5 + .35, '@B1'], ...carry('B1', c5 + .4, c5 + 1.6), [c5 + 1.8, '@Y1'], [db + .3, '@Y1'],
        [db + 1.2, '@>Y3'], ...carry('Y3', db + 1.25, db + 1.9), [db + 2.4, 21.6, -34.2, .6, .3], [db + 2.8, 21.4, -34.8, 0, 0]],
      arrows: [[c5 + .4, db, [21, -24], [20.8, -21.8]]] });
    // 5 · el padre, en frío: se acerca al entrenador en la banda, con su hijo delante
    const pd = T.PADRE;
    P.push({ t0: pd, sets: ['match', 'side'], focus: [[pd, ['CO', 'F', 'H']]],
      faceTo: { CO: [38.1, .2], F: [35.3, 0], H: [35.3, .1] }, head: { H: [T.SOLO, .3] },
      pos: { F: [[pd, [40.5, 4.5]], [pd + 2.4, SIDE.F]] },
      ball: [[pd, 14, -6, 0, 0]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = (ph.base && ph.base[name]) || HOME[name];
    return !keys ? b : t <= keys[0][0] ? keys[0][1] : trackSmooth(keys, t);
  }
  function keyPos(ph, k) {
    if (typeof k[1] === 'string') {
      const ahead = k[1].startsWith('@>'); const n = k[1].slice(ahead ? 2 : 1); const p = posOf(ph, n, k[0]);
      if (!ahead) return [p[0], p[1], 0, 0];
      const v = vel(tt => posOf(ph, n, tt), k[0], .2); const s = v[2] > .3 ? .75 / v[2] : 0;   // al conducir, el balón va un paso por delante
      const f = v[2] > .3 ? [v[0] * s, v[1] * s] : [0, -.55];
      return [p[0] + f[0], p[1] + f[1], 0, 0];
    }
    return [k[1], k[2], k[3] || 0, k[4] || 0];
  }
  function ballAt(ph, t) {
    const k = ph.ball; if (t <= k[0][0]) return (q => [q[0], q[1], q[3]])(keyPos(ph, k[0]));
    for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) {
      const a = keyPos(ph, k[i]), b = keyPos(ph, k[i + 1]), u = clamp((t - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0]));
      const lf = b[2] > 0, w = lf ? u : passU(u, false); const h = (lf ? Math.sin(Math.PI * u) * b[2] : 0) + lerp(a[3], b[3], u);
      return [lerp(a[0], b[0], w), lerp(a[1], b[1], w), h];
    }
    const z = keyPos(ph, k[k.length - 1]); return [z[0], z[1], z[3]];
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.55; sun.color.set(0xfff0dc); sun.position.set(45, 45, 10); hemi.intensity = .95; r.toneMappingExposure = 1.0; setSky(scene, '#2c4a7c', '#9ab8dc');
    S.pl = {}; let i = 0;
    const add = (n, o, sc = 1.15) => { const p = makePerson({ skin: i, hair: i + 2, num: NUM[n], ...o }); p.scale.setScalar(sc); scene.add(p); S.pl[n] = p; i++; };
    for (const n of Object.keys(BASE_A)) add(n, { shirt: RED, shorts: RED_S, socks: RED_S });
    for (const n of Object.keys(BASE_R)) add(n, { shirt: NAV, shorts: NAV, socks: NAV });
    add('Sp', { shirt: YEL, shorts: RED_S, socks: RED_S });
    for (const n of ['K1', 'K2', 'K3']) add(n, { shirt: BLU, shorts: 0x222226, socks: BLU });
    add('Q', { shirt: RED, shorts: RED_S, socks: RED_S }); add('Z', { shirt: RED, shorts: RED_S, socks: RED_S });
    for (const n of Object.keys(SIX_Y)) add(n, { shirt: YEL, shorts: 0x222226, socks: YEL });
    for (const n of Object.keys(SIX_B)) add(n, { shirt: BLU, shorts: 0x222226, socks: BLU });
    add('CO', { tracksuit: true, shirt: 0x3a4250, shorts: 0x2a303a, skin: 3, hair: 1 }, 1.22);
    add('F', { tracksuit: true, shirt: 0x6e4a3a, shorts: 0x343a46, skin: 1, hair: 3 }, 1.2);
    add('H', { shirt: RED, shorts: RED_S, socks: RED_S, skin: 2, hair: 4 }, 1.08);
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.sqM = makeSquare(19, 29, -24, -9, false); scene.add(S.sqM);
    S.sq6 = makeSquare(10, 32, -34, -8, true); scene.add(S.sq6);
    S.zone = makeZone(25, 33.6, -28, -10); scene.add(S.zone);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [40.6, 2.8, -5.2], [30, 1.0, -14], 40], [T.PROM - .05, [40.2, 3.0, -5.8], [30, 1.0, -14], 40],             // gancho: detrás del suplente
      [T.PROM, [40.2, 3.0, -5.8], [30, 1.0, -14], 40], [T.UNO - .05, [39.8, 3.4, -6.4], [30, 1.0, -14], 40],
      [T.UNO, [21.5, 17, 11], [22, 0, -8.5], 48], [T.VUELVE - .05, [21.5, 17, 11.5], [22, 0, -8], 48],                          // 1
      [T.VUELVE, [21.5, 17, 11.5], [22, 0, -8], 48], [T.DOS - .05, [21, 17.5, 14], [20.5, 0, -5], 48],
      [T.DOS, [24, 15, 3], [24, 0, -16.5], 40], [T.TRES - .05, [24, 15, 2.4], [24, 0, -16.5], 40],                          // 2 · el martes
      [T.TRES, [27, 14, 8], [26, 0, -14], 50], [T.LAT - .05, [27, 14, 7.5], [26, 0, -14], 50],                                // 3 · la banda
      [T.LAT, [29.5, 9, 4], [28.5, 0, -12], 50], [T.TAL, [29.5, 9.5, 4.6], [28.5, 0, -12], 50],
      [T.TAL, [29.5, 9.5, 4.6], [28.5, 0, -12], 50], [T.ENT - .05, [29.5, 11, 6], [28, 0, -12], 50],
      [T.ENT, [21, 16, -1], [21, 0, -23], 50], [T.PADRE - .05, [21, 16, -1.6], [21, 0, -23.5], 50],                            // la tarea
      [T.PADRE, [36.7, 2.3, 10.5], [36.7, 1.5, 0], 40], [T.GUARDA, [36.7, 2.4, 11.2], [36.7, 1.5, 0], 40],                      // el padre
      [T.GUARDA, [36.7, 2.4, 11.2], [36.7, 1.5, 0], 40], [T.END + 4, [36.5, 4.5, 16], [35.5, 1.0, -1], 40],
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    S.sqM.visible = ph.drill === 'm'; S.sq6.visible = ph.drill === 'six';
    const zn = ph.zone; S.zone.material.opacity = zn && t >= zn[0] && t < zn[1] ? .32 * ease((t - zn[0]) / .5) : 0;
    const bp = ballAt(ph, t);
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    for (const [n, p] of Object.entries(S.pl)) {
      const vis = ph.sets.includes(SET[n]);
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      const fn = tt => posOf(ph, n, Math.max(ph.t0, Math.min(tt, phEnd - .01)));
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      const ft = ph.faceTo && ph.faceTo[n];
      p.rotation.y = heading(fn, t, ft || [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      const hd = ph.head && ph.head[n]; if (hd && t >= hd[0]) q.headDown = hd[1] * ease((t - hd[0]) / .4);
      const sc = ph.scan && ph.scan[n]; if (sc && t >= sc[0] && t < sc[1]) q.look = .9 * Math.sin((t - sc[0]) / (sc[1] - sc[0]) * Math.PI * 2);
      const pt = ph.prot && ph.prot[n]; if (pt && t >= pt[0] && t < pt[1]) { const k = ease((t - pt[0]) / .3) * (1 - ease((t - pt[1] + .3) / .3)); q.armsUp = k * (.5 + .25 * Math.sin((t - pt[0]) * 7)); }
      pose(p, q);
      if (g.sp < .5 && q.headDown === undefined && q.look === undefined && q.armsUp === undefined) idle(p, t, n.length * 1.7, ft ? Math.atan2(ft[0] - xz[0], ft[1] - xz[1]) : Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      const on = focus.includes(n);
      tint(p, on ? 0 : .78);
      if (on && SET[n] !== 'side' && n !== 'Sp') { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.25 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    rollBall(S.ball, bp[0], bp[1], .22 + bp[2], .22);
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
