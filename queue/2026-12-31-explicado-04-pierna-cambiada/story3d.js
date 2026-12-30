// Explicado por un entrenador · N.º 4 · ¿Por qué Lamine y Saka juegan con la pierna cambiada? (3D, motor v3 y movimiento fluido v3.1).
// Base: el n.º 3. Un equipo genérico (rojo, pantalón blanco, sin escudos ni nombres en las camisetas) ataca la portería de z = -52.5;
// su extremo derecho (el 7, zurdo) juega en x > 0. El rival, azul marino genérico. Jugadas tipo, no jugadas reales.
// Tramos: gancho (recibe abierto, se mete y tira al palo largo) → zurdos a la derecha → 1 abierto: su defensor sale lejos de los centrales
// → 2 hacia dentro: ve la portería (tiro o pase entre centrales; si le tapan el tiro, pasa) → 3 el lateral: dobla por fuera y centra;
// si el extremo sigue abierto, el lateral va por dentro → tarea 2 contra 2 en la banda con portero (3 toques; gol tras doblar, 2 puntos).
(function () {
  const { ease, lerp, clamp } = U;
  const RED = 0xd8121f, RED_S = 0xf4f4f4, NAV = 0x1d2b4f, YEL = 0xf2d21a, BLU = 0x2a6fdb, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_A = { RW: [31, -28], RB: [22, -12], F9: [1, -38], I8: [12, -24], I10: [-8, -26], LW: [-25, -34], P6: [0, -10], CB1: [-9, 2], CB2: [9, 2], LB: [-22, -8] };
  const BASE_R = { rGK: [0, -51.4], rLB: [22, -37], rC1: [7, -41], rC2: [-6, -41], rRB: [-21, -39], rM1: [11, -30], rM2: [0, -31], rM3: [-11, -30], rW: [27, -19], rW2: [-24, -22] };
  // la tarea: banda derecha y área; E extremo y L lateral (amarillo) contra DL lateral y DC central (azul), con portero G
  const DRILL = { E: [31, -26], L: [22, -15], DL: [26, -36], DC: [9, -42], G: [0, -51.4] };
  const NUM = { RW: 7, RB: 2, F9: 9, I8: 8, I10: 10, LW: 11, P6: 6, CB1: 4, CB2: 5, LB: 3, rGK: 1, rLB: 3, rC1: 4, rC2: 5, rRB: 2, rM1: 8, rM2: 6, rM3: 10, rW: 7, rW2: 11,
    E: 7, L: 2, DL: 3, DC: 4, G: 1 };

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

  function makeSquare(x0, x1, z0, z1) {                                  // el espacio de la tarea: líneas blancas y cuatro conos
    const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false });
    const seg = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); const s = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, L), m);
      s.position.set((ax + bx) / 2, .04, (az + bz) / 2); s.rotation.y = Math.atan2(bx - ax, bz - az); g.add(s); };
    seg(x0, z0, x1, z0); seg(x1, z0, x1, z1); seg(x1, z1, x0, z1); seg(x0, z1, x0, z0);
    const cm = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: .6 });
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.32, .7, 20), cm); c.position.set(x, .35, z); c.castShadow = true; g.add(c); }
    return g;
  }

  // ---------------------------------------------------------------- guion de cada tramo
  // pos: {nombre: [[t, [x, z]], ...]}; ball: [[t, x, z, arco, altura final] | [t, '@nombre']]; focus: [[t, [en color]]]; arrows: una cada vez
  const carry = (who, t0, t1, n = 5) => Array.from({ length: n }, (_, i) => [t0 + (t1 - t0) * i / (n - 1), '@' + who]);
  const shot = (t, x, h = 1.2) => [[t + .6, x, -52.7, 1.4, h], [t + 1.0, x * 1.05, -53.4, 0, 0]];
  function phases(T) {
    const P = [];
    // 0 · gancho: recibe abierto, se mete con la zurda y tira al palo largo
    P.push({ t0: 0, base: { ...BASE_A, ...BASE_R }, focus: [[0, ['RW', 'rLB']]],
      pos: { RW: [[.2, [31.5, -27]], [1.2, [32, -30]], [2.4, [26, -33]], [3.4, [19.5, -36]]], rLB: [[.4, [22, -37]], [1.3, [28, -33]], [2.5, [24.5, -35.5]], [3.4, [21, -38.5]]],
        F9: [[1, [1, -38]], [3, [-1, -44]]], rC1: [[1, [7, -41]], [3, [9, -43]]] },
      ball: [[.2, '@RB'], [1.2, '@RW'], ...carry('RW', 1.25, 3.5), ...shot(3.5, -3.1)] });
    // 1 · zurdos a la derecha (con el balón, pegado a la línea)
    const z = T.ZUR;
    P.push({ t0: z, base: { ...BASE_A, ...BASE_R, RW: [31, -28] }, focus: [[z, ['RW']]],
      pos: { RW: [[z + .2, [31, -28]], [z + 1.6, [32.2, -29.5]], [z + 3.2, [31.6, -30.6]]] }, ball: carry('RW', z + .2, z + 3.2) });
    // 2 · abierto: recibe pegado a la línea y su defensor tiene que salir lejos de los centrales
    const u = T.UNO, ub = T.UNOB;
    P.push({ t0: u, base: { ...BASE_A, ...BASE_R }, focus: [[u, ['RW', 'RB']], [ub, ['RW', 'rLB', 'rC1']]],
      pos: { RW: [[u + .2, [31, -28]], [u + 1.2, [32.6, -30]]], rLB: [[ub + .2, [22, -37]], [ub + 1.8, [29.2, -32.6]]], rC1: [[ub + .4, [7, -41]], [ub + 2.0, [9, -41.5]]] },
      ball: [[u + .5, '@RB'], [u + 1.6, '@RW'], ...carry('RW', u + 1.7, T.DOS)], arrows: [[ub + .2, T.DOS, [22, -37], [28.6, -33]]] });
    // 3 · hacia dentro con la zurda: ve la portería; si le tapan el tiro, pase entre los centrales
    const d = T.DOS, v = T.VEN, tp = T.TAPA;
    P.push({ t0: d, base: { ...BASE_A, ...BASE_R, RW: [32.6, -30], rLB: [29.2, -32.6] }, focus: [[d, ['RW', 'rLB']], [v, ['RW', 'rLB', 'rC1', 'rC2']], [tp, ['RW', 'rLB', 'F9']]],
      pos: { RW: [[d + .3, [32.6, -30]], [d + 2.6, [21, -35]]], rLB: [[d + .4, [29.2, -32.6]], [d + 2.7, [23.2, -37]], [tp + .3, [23.2, -37]], [tp + 1.0, [19.6, -38.6]]],
        F9: [[tp + .9, [1, -38]], [tp + 2.3, [0, -45.5]]], rC1: [[tp + 1, [7, -41]], [tp + 2.3, [5, -44]]], rC2: [[tp + 1, [-6, -41]], [tp + 2.3, [-4, -44]]] },
      ball: [...carry('RW', d + .3, d + 2.6), [tp + 1.3, '@RW'], [tp + 2.2, '@F9'], [tp + 2.4, '@F9'], ...shot(tp + 2.4, 2.6, 1.0)],
      arrows: [[d + .3, v, [31.4, -30.4], [21.8, -34.8]], [v + .3, v + 2.4, [20.4, -35.6], [-3, -51.4]], [v + 2.6, tp + 1.3, [20.4, -35.6], [.8, -45]]] });
    // 4 · el lateral: si el extremo se mete, dobla por fuera y centra
    const tr = T.TRES, db = T.DOBLA;
    P.push({ t0: tr, base: { ...BASE_A, ...BASE_R, RW: [32.6, -30] }, focus: [[tr, ['RW', 'RB']], [db, ['RW', 'RB', 'F9']]],
      pos: { RW: [[tr + .3, [32.6, -30]], [tr + 2.3, [23, -34]]], rLB: [[tr + .4, [22, -37]], [tr + 2.4, [21, -37.5]]],
        RB: [[tr + .5, [22, -12]], [tr + 2.8, [30.5, -25]], [db + .3, [30.5, -25]], [db + 1.6, [32.5, -38]], [db + 2.4, [32, -42]]],
        rW: [[tr + .6, [27, -19]], [db + 2, [29, -30]]], F9: [[db + 1.5, [1, -38]], [db + 3.3, [-1, -46.5]]], rC2: [[db + 1.6, [-6, -41]], [db + 3.2, [-3, -45]]] },
      ball: [...carry('RW', tr + .3, tr + 2.3), [db + .9, '@RW'], [db + 1.6, '@RB'], ...carry('RB', db + 1.65, db + 2.4, 3), [db + 3.3, -1, -46.5, 5, 1.6], [db + 3.7, -2, -52.7, .4, 1.0], [db + 4.0, -2.1, -53.4, 0, 0]],
      arrows: [[tr + .5, db + 1.6, [22.6, -13], [31.4, -36]]] });
    // 4b · si el extremo sigue abierto, el lateral va por dentro; se compensan
    const ab = T.ABIERTO, si = T.SIST;
    P.push({ t0: ab, base: { ...BASE_A, ...BASE_R, RW: [32.4, -29] }, focus: [[ab, ['RW', 'RB']], [si, ['RW', 'RB']]],
      pos: { RB: [[ab + .5, [22, -12]], [ab + 2.6, [13.5, -24.5]]], I8: [[ab + .5, [12, -24]], [ab + 2.4, [6, -30]]] },
      ball: carry('RW', ab, si + 3, 6), arrows: [[ab + .5, si, [21.6, -13], [14, -23.6]]] });
    // 5 · la tarea: 2 contra 2 en la banda, con portero
    const E = T.ENT, eb = T.ENTB, dc = T.DECIDE, dp = T.DOSP;
    P.push({ t0: E, drill: true, base: { ...DRILL }, focus: [[E, Object.keys(DRILL)], [dc, ['E', 'L', 'DL']]],
      pos: { E: [[dc + 1.2, [31, -26]], [dc + 3.2, [19, -36]]], DL: [[dc + .6, [26, -36]], [dc + 1.6, [28.5, -31]], [dc + 3.3, [21.5, -38]]], DC: [[dc + 2.2, [9, -42]], [dc + 3.4, [11, -43]]] },
      ball: [[dc + .4, '@L'], [dc + 1.2, '@E'], ...carry('E', dc + 1.25, dc + 3.4), ...shot(dc + 3.4, -2.8)],
      arrows: [[dc + 1.2, dc + 3.6, [30.4, -26.6], [19.8, -35.4]]] });
    // 5b · dos puntos: el lateral dobla, recibe y la pone atrás; gol del extremo
    P.push({ t0: dp, drill: true, base: { ...DRILL }, focus: [[dp, ['E', 'L', 'DL']]],
      pos: { E: [[dp + .8, [31, -26]], [dp + 2.2, [24, -33]], [dp + 3.0, [17, -41]], [dp + 3.6, [13, -45]]], L: [[dp + .4, [22, -15]], [dp + 1.6, [31, -27]], [dp + 2.6, [32.5, -42]], [dp + 3.2, [31, -46]]],
        DL: [[dp + .8, [26, -36]], [dp + 2.2, [23.5, -36.5]], [dp + 3.2, [27, -43]]], DC: [[dp + 2.4, [9, -42]], [dp + 3.4, [12, -45]]] },
      ball: [[dp + .2, '@L'], [dp + .8, '@E'], ...carry('E', dp + .85, dp + 2.2, 3), [dp + 2.7, '@L'], [dp + 3.2, '@L'], [dp + 3.6, '@E'], ...shot(dp + 3.6, -2.4, .8)],
      arrows: [[dp + .4, dp + 2.7, [22.6, -16], [32, -40]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_A[name] || BASE_R[name] || DRILL[name];
    return !keys ? b : t <= keys[0][0] ? keys[0][1] : trackSmooth(keys, t);
  }
  function keyPos(ph, k) { if (typeof k[1] === 'string') { const p = posOf(ph, k[1].slice(1), k[0]); return [p[0], p[1], 0, 0]; } return [k[1], k[2], k[3] || 0, k[4] || 0]; }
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
    const add = (n, o) => { const p = makePerson({ skin: i, hair: i + 2, num: NUM[n], ...o }); p.scale.setScalar(1.15); scene.add(p); S.pl[n] = p; i++; };
    for (const n of Object.keys(BASE_A)) add(n, { shirt: RED, shorts: RED_S, socks: RED_S });
    for (const n of Object.keys(BASE_R)) add(n, n === 'rGK' ? { shirt: 0x1f9e5a, shorts: 0x1f9e5a, socks: 0x1f9e5a } : { shirt: NAV, shorts: NAV, socks: NAV });
    for (const n of Object.keys(DRILL)) add(n, n === 'G' ? { shirt: 0x1f9e5a, shorts: 0x1f9e5a, socks: 0x1f9e5a } : (n === 'E' || n === 'L') ? { shirt: YEL, shorts: 0x222226, socks: YEL } : { shirt: BLU, shorts: 0x222226, socks: BLU });
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.sq = makeSquare(-9, 33.5, -52.5, -13); scene.add(S.sq);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [35.5, 10.2, -13.4], [25.2, 0, -34], 56], [T.ZUR - .05, [34, 11, -12], [22, 0, -36], 56],                       // gancho
      [T.ZUR, [41, 4.5, -20], [30, 1, -30], 42], [T.UNO - .05, [40, 4.5, -23], [30, 1, -31], 40],                         // zurdo, a la derecha
      [T.UNO, [29, 26.6, 2.3], [23.4, 0, -35.2], 56], [T.DOS - .05, [28.5, 26, 1], [23.4, 0, -35.2], 56],                 // 1 · abierto
      [T.DOS, [37, 9, -16], [27, 0, -33], 56], [T.VEN - .05, [35, 9, -15], [24, 0, -35], 56],                             // 2 · hacia dentro
      [T.VEN, [34, 17, -4], [12, 0, -40], 56], [T.TAPA - .05, [33, 17, -5], [12, 0, -40], 56],               //   ve la portería
      [T.TAPA, [25, 15, -9], [11, 0, -42], 56], [T.TRES - .05, [24, 15, -10], [11, 0, -42], 56],
      [T.TRES, [34.6, 26.6, 11.3], [27.1, 0, -26], 56], [T.DOBLA - .05, [34.6, 27, 11], [26, 0, -28], 56],                // 3 · el lateral
      [T.DOBLA, [33, 26, 0], [20, 0, -36], 54], [T.ABIERTO - .05, [32.5, 26, -1], [20, 0, -36], 54],              //   dobla y centra
      [T.ABIERTO, [25.6, 21.7, 8.7], [22.5, 0, -22.2], 56], [T.ENT - .05, [25.6, 22.5, 9.5], [22.5, 0, -23], 56],        //   o va por dentro
      [T.ENT, [20, 42, -4], [19, 0, -32], 56], [T.DECIDE - .05, [20, 41, -5], [19, 0, -32], 56],                 // la tarea
      [T.DECIDE, [30, 20, -4], [24, 0, -32], 56], [T.DOSP - .05, [29, 20, -6], [23, 0, -33], 56],
      [T.DOSP, [28, 22, -10], [22, 0, -40], 56], [T.SIG - .05, [27.5, 22, -9], [22, 0, -40], 56],
      [T.SIG, [20, 42, -4], [19, 0, -32], 56], [T.END + 4, [20, 41, -6], [19, 0, -33], 56],
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    S.sq.visible = !!ph.drill; const drill = !!ph.drill, tb = Math.min(t, T.SIG - .01);
    const bp = ballAt(ph, tb);
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    for (const [n, p] of Object.entries(S.pl)) {
      const isDrill = n in DRILL; const vis = drill === isDrill;
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      const fn = tt => posOf(ph, n, Math.max(ph.t0, Math.min(tt, phEnd - .01, T.SIG - .01)));
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      p.rotation.y = heading(fn, t, [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      pose(p, q);
      if (g.sp < .5) idle(p, t, n.length * 1.7, Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      const on = focus.includes(n) && t < T.SIG;
      tint(p, (on || (drill && t >= T.SIG)) ? 0 : .78);
      if (on) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.25 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    rollBall(S.ball, bp[0], bp[1], .22 + bp[2], .22);
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && t < T.SIG) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
