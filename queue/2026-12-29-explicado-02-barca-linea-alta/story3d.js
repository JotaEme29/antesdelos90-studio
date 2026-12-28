// Explicado por un entrenador · N.º 2 · ¿Por qué el Barça de Flick deja la línea tan alta? (3D, motor v3 y movimiento fluido v3.1).
// Base: el n.º 1 (queue/2026-12-28-explicado-01-espana-balon). Barça (granate, pantalón azul) defiende la portería de z positivo
// (su portero en z ≈ 49 de base); el rival (blanco, genérico, sin escudos ni nombres) ataca hacia z positivo.
// Tres piezas (especialista, encargo A, 28-12): presión al balón (uno presiona, otro tapa el pase por dentro), la línea sube junta
// (orden del central, portero adelantado), lo que gana (recupera arriba) y el riesgo (rival libre → pase a la espalda).
// Tarea «Sube con presión» en medio campo: 4 defensas + 2 delanteros + portero contra 6; ¡arriba! / ¡atrás!; recuperar y marcar en
// una miniportería en 6 s. Solo en color los que cuentan; una flecha cada vez.
(function () {
  const { ease, lerp, clamp } = U;
  const GRA = 0xa3123f, GRA_S = 0x16306e, WHI = 0xf0f0f0, WHI_S = 0xf0f0f0, YEL = 0xf2d21a, GREY = new THREE.Color(0x7d838c);
  let S;
  // Barça: línea alta (z = 6), portero adelantado (z = 26)
  const BASE_B = { GK: [0, 26], CB1: [-6, 6], CB2: [6, 6], LB: [-19, 7], RB: [19, 7], P6: [0, -6], I8: [-11, -13], I10: [10, -14], LW: [-20, -24], RW: [20, -24], F9: [0, -26] };
  const BASE_R = { aGK: [0, -49], aD1: [-18, -35], aD2: [-6, -37], aD3: [6, -37], aD4: [18, -35], aM1: [-16, -21], aM2: [-4, -22], aM3: [6, -21], aM4: [16, -19], aF1: [-5, 1], aF2: [5, -1] };
  // la tarea (medio campo, de z = -2 a z = 52): D = defensas, F = delanteros que presionan, G = portero, A = atacantes (amarillo)
  const DRILL = { G: [0, 44], D1: [-10.5, 20], D2: [-3.5, 20], D3: [3.5, 20], D4: [10.5, 20], F1: [-4, 8], F2: [4, 8],
    A1: [-14, 3], A2: [-8, 1], A3: [0, -1], A4: [8, 1], A5: [14, 3], A6: [0, 12] };
  const NUM = { GK: 13, CB1: 5, CB2: 24, LB: 18, RB: 23, P6: 16, I8: 8, I10: 20, LW: 11, RW: 19, F9: 9, aGK: 1, aD1: 3, aD2: 2, aD3: 6, aD4: 4, aM1: 7, aM2: 5, aM3: 8, aM4: 11, aF1: 9, aF2: 10,
    G: 1, D1: 3, D2: 4, D3: 5, D4: 2, F1: 9, F2: 10, A1: 7, A2: 8, A3: 6, A4: 10, A5: 11, A6: 9 };
  const isR = n => n[0] === 'a' || n[0] === 'A';
  const off = n => isR(n) ? [0, 1.1] : [0, -1.1];

  function makeRing(col) {
    const m = new THREE.Mesh(new THREE.RingGeometry(.75, 1.0, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .03; return m;
  }
  function makeArrow(col) {
    const g = new THREE.Group(); const piv = new THREE.Group(); g.add(piv);
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(.38, .02, 1), m); piv.add(shaft);
    const glowM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Mesh(new THREE.BoxGeometry(1.3, .01, 1), glowM); glow.position.y = -.005; shaft.add(glow);
    const sh = new THREE.Shape(); sh.moveTo(-1.0, 0); sh.lineTo(1.0, 0); sh.lineTo(0, 2.0); sh.lineTo(-1.0, 0);
    const head = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); head.rotation.x = Math.PI / 2; piv.add(head);
    g.userData = { piv, shaft, head }; g.position.y = .05; return g;
  }
  function setArrow(a, p, q, e) {
    if (!p || e <= 0) { a.visible = false; return; } a.visible = true;
    const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) * e;
    const { piv, shaft, head } = a.userData; const sl = Math.max(.01, L - 2.0);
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
  // pos: {nombre: [[t, [x, z]], ...]}; carry: [[t0, t1, quién lleva el balón]]; ball: [[t, x, z, altura] | [t, '@nombre']];
  // focus: [[t, [en color]], ...]; arrows: [[t0, t1, [x,z], [x,z]]] (una cada vez)
  function phases(T) {
    const P = [];
    // 0 · gancho: el rival saca el balón jugando en su campo; el Barça, muy arriba, con medio campo vacío a su espalda
    P.push({ t0: 0, base: { ...BASE_B, ...BASE_R }, line: ['CB1', 'CB2', 'LB', 'RB'], focus: [[0, ['CB1', 'CB2', 'LB', 'RB']], [T.SECRETO, ['F9', 'I10', 'aD3', 'aM3']]],
      pos: { aD2: [[0, [-6, -37]], [1.8, [-7, -39]]], aD3: [[2.6, [6, -37]], [4, [8, -38]]], F9: [[2.2, [0, -26]], [5.5, [4, -32]]], I10: [[4, [10, -14]], [7, [8, -20]]],
        CB1: [[1, [-6, 6]], [6, [-6, 3]]], CB2: [[1, [6, 6]], [6, [6, 3]]], LB: [[1, [-19, 7]], [6, [-18, 4]]], RB: [[1, [19, 7]], [6, [18, 4]]] },
      carry: [[0, .9, 'aD2'], [2.4, 3.2, 'aD3'], [5.0, 99, 'aD2']], ball: [[.9, '@aD2'], [2.4, '@aD3'], [3.2, '@aD3'], [5.0, '@aD2']] });
    // 1 · presión al balón: el 9 sale a por el que la tiene, el interior tapa el pase por dentro; sin salida, juega atrás
    const u = T.UNO, b = T.UNOB;
    const B1 = { ...BASE_B, F9: [-1, -27], I10: [11, -15] }, R1 = { ...BASE_R, aD3: [6, -36] };
    P.push({ t0: u, base: { ...B1, ...R1 }, focus: [[u, ['aD3', 'F9', 'CB1', 'CB2', 'LB', 'RB']], [b, ['aD3', 'F9', 'I10', 'aM3']]],
      pos: { F9: [[b + .1, [-1, -27]], [b + 1.9, [4.6, -33.6]]], I10: [[b + 1.6, [11, -15]], [b + 3.6, [7.2, -24.5]]], aD3: [[b + 2.4, [6, -36]], [b + 3.2, [7, -38]]] },
      carry: [[u, b + 4.2, 'aD3'], [b + 5.4, 99, 'aGK']], ball: [[b + 4.2, '@aD3'], [b + 5.4, '@aGK']],
      arrows: [[b + .1, b + 1.8, [-1, -26], [4.3, -32.5]], [b + 1.8, b + 3.8, [11, -14.5], [7.4, -23.6]], [b + 4.2, T.DOS, [6.5, -37.5], [1, -47.5]]] });
    // 2 · la línea sube junta (orden de Cubarsí) y el portero se adelanta
    const d = T.DOS, c = T.CUBARSI, g = T.PORTERO;
    const B2 = { ...BASE_B, F9: [4, -36], I10: [7, -25] }, R2 = { ...BASE_R, aD3: [7, -39] };
    const up = z => [[d + .5, z], [d + 3.0, z - 9]];
    P.push({ t0: d, base: { ...B2, ...R2 }, focus: [[d, ['CB1', 'CB2', 'LB', 'RB']], [c, ['CB1', 'CB2', 'LB', 'RB']], [g, ['GK', 'CB1', 'CB2', 'LB', 'RB']]],
      pos: { CB1: [[d + .5, [-6, 6]], [d + 3.0, [-6, -3]]], CB2: [[d + .5, [6, 6]], [d + 3.0, [6, -3]]], LB: [[d + .5, [-19, 7]], [d + 3.0, [-19, -2]]], RB: [[d + .5, [19, 7]], [d + 3.0, [19, -2]]],
        GK: [[g + .2, [0, 26]], [g + 2.4, [0, 17]]], P6: [[d + .5, [0, -6]], [d + 3.0, [0, -14]]] },
      carry: [[d, 99, 'aGK']], ball: [[0, 0, -48.2, 0]],
      line: ['CB1', 'CB2', 'LB', 'RB'], arrows: [[g + .2, T.TRES, [0, 25], [0, 18.6]]] });
    // 3 · lo que gana: el portero rival tiene que jugar en un campo pequeño y el Barça recupera arriba
    const r = T.TRES;
    const B3 = { ...BASE_B, GK: [0, 17], CB1: [-6, -3], CB2: [6, -3], LB: [-19, -2], RB: [19, -2], P6: [0, -14], F9: [4, -36], I10: [7, -25] };
    P.push({ t0: r, base: { ...B3, ...R2 }, focus: [[r, ['aGK', 'aM1', 'I8', 'LB']]],
      pos: { aM1: [[r + .2, [-16, -21]], [r + 1.6, [-17, -24]]], I8: [[r + 1.0, [-11, -13]], [r + 2.6, [-15.6, -22]]], LB: [[r + 1.0, [-19, -2]], [r + 2.8, [-19, -12]]] },
      carry: [[r, r + .6, 'aGK'], [r + 2.0, r + 2.5, 'aM1'], [r + 2.9, 99, 'I8']], ball: [[r + .6, '@aGK'], [r + 2.0, '@aM1', 0], [r + 2.5, '@aM1'], [r + 2.9, '@I8']],
      arrows: [[r + 1.0, T.RIESGO, [-11, -13], [-15, -20.6]]] });
    // 3b · el riesgo: un rival recibe libre (nadie lo presiona), mira al frente y la mete a la espalda; el portero sale
    const k = T.RIESGO;
    const B3b = { ...B3, P6: [-4, -12], I10: [12, -18], F9: [-3, -30] }, R3b = { ...BASE_R, aM3: [6, -15], aF2: [5, -4], aF1: [-6, -3] };
    P.push({ t0: k, base: { ...B3b, ...R3b }, focus: [[k, ['aM3']], [k + 2.4, ['aM3', 'aF2', 'CB2', 'GK']]],
      pos: { aF2: [[k + 3.2, [5, -4]], [k + 5.6, [8, 13]], [k + 7.4, [7, 20]]], CB2: [[k + 3.4, [6, -3]], [k + 6.2, [7.6, 9]], [k + 7.6, [7.2, 13]]],
        CB1: [[k + 3.6, [-6, -3]], [k + 6.6, [-3, 6]]], GK: [[k + 4.4, [0, 17]], [k + 7.4, [5, 21]]] },
      carry: [[k, k + 3.6, 'aM3'], [k + 5.8, 99, 'aF2']], ball: [[k + 3.6, '@aM3'], [k + 5.8, '@aF2']],
      arrows: [[k + 3.0, T.PELIGRO + 1.5, [6.4, -14], [8, 12]]] });
    // 4 · la tarea: ¡arriba! con presión; ¡atrás! con el balón libre; recuperar y marcar en una miniportería en 6 s
    const E = T.ENTB, Rg = T.REGLA, Ar = T.ARRIBA, At = T.ATRAS, Sx = T.SEIS;
    P.push({ t0: T.ENT, drill: true, base: { ...DRILL }, focus: [[T.ENT, Object.keys(DRILL)], [Rg, ['A3', 'F1', 'F2', 'D1', 'D2', 'D3', 'D4']],
      [At, ['A1', 'A3', 'D1', 'D2', 'D3', 'D4']], [Sx, ['A1', 'A2', 'F1']]],
      pos: { F1: [[Rg + .3, [-4, 8]], [Rg + 2.2, [-1, 1.8]], [At + .6, [-1, 1.8]], [At + 2.2, [-7, 4]], [Sx + .4, [-7, 4]], [Sx + 1.3, [-7.6, 1.8]]],
        F2: [[Rg + .6, [4, 8]], [Rg + 2.4, [3.4, 4]]],
        D1: [[Ar + .9, [-10.5, 20]], [Ar + 3.0, [-10.5, 12]], [At + 1.2, [-10.5, 12]], [At + 3.0, [-10.5, 19]]], D2: [[Ar + .9, [-3.5, 20]], [Ar + 3.0, [-3.5, 12]], [At + 1.2, [-3.5, 12]], [At + 3.0, [-3.5, 19]]],
        D3: [[Ar + .9, [3.5, 20]], [Ar + 3.0, [3.5, 12]], [At + 1.2, [3.5, 12]], [At + 3.0, [3.5, 19]]], D4: [[Ar + .9, [10.5, 20]], [Ar + 3.0, [10.5, 12]], [At + 1.2, [10.5, 12]], [At + 3.0, [10.5, 19]]],
        G: [[Ar + .9, [0, 44]], [Ar + 3.0, [0, 37]], [At + 1.2, [0, 37]], [At + 3.0, [0, 43]]], A6: [[Ar + .9, [0, 12]], [Ar + 3.0, [0, 6]]] },
      carry: [[T.ENT, At + .4, 'A3'], [At + 1.2, Sx + .2, 'A1'], [Sx + 1.5, 99, 'F1']],
      ball: [[At + .4, '@A3'], [At + 1.2, '@A1'], [Sx + .2, '@A1'], [Sx + 1.0, '@F1']],
      line: ['D1', 'D2', 'D3', 'D4'], lineFrom: Ar, arrows: [[Rg + .3, Rg + 2.4, [-4, 7.4], [-1.2, 2.6]], [At + .4, At + 1.6, [-.6, -1.6], [-13, 2]], [Sx + 1.6, T.SIG, [-7.6, 1.6], [-12, -2.2]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_B[name] || BASE_R[name] || DRILL[name];
    let q = !keys ? b : t <= keys[0][0] ? keys[0][1] : trackSmooth(keys, t);
    return ph.drill ? DMAP(q) : q;
  }
  // la tarea se dibuja en local (30 m de largo en x, 25 de ancho en z) y se coloca a lo largo del campo, lejos del círculo central
  const DMAP = q => q;
  function keyPos(ph, k) { if (typeof k[1] === 'string') { const n = k[1].slice(1), p = posOf(ph, n, k[0]), o = off(n); return [p[0] + o[0], p[1] + o[1], 0]; } return [k[1], k[2], k[3]]; }
  function ballAt(ph, t) {
    for (const c of ph.carry || []) if (t >= c[0] && t < c[1]) {
      const fn = tt => posOf(ph, c[2], tt), p = fn(t), dir = isR(c[2]) ? 1 : -1;
      const hd = heading(fn, t, [p[0], p[1] + dir * 10]); const q = dribble(fn, t, ph.t0, hd); return [q[0], q[1], 0]; }
    const k = ph.ball; if (t <= k[0][0]) return keyPos(ph, k[0]);
    for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) {
      const a = keyPos(ph, k[i]), b = keyPos(ph, k[i + 1]), u = clamp((t - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0]));
      const lf = b[2] > 0, w = passU(u, lf); const h = lf ? Math.sin(Math.PI * u) * b[2] : 0; return [lerp(a[0], b[0], w), lerp(a[1], b[1], w), h];
    }
    const z = keyPos(ph, k[k.length - 1]); return [z[0], z[1], 0];
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.6; sun.color.set(0xffd2a0); sun.position.set(-50, 40, 20); hemi.intensity = .9; r.toneMappingExposure = 1.02; setSky(scene, '#3a5a8c', '#f2b070');
    S.pl = {}; let i = 0;
    const add = (n, o) => { const p = makePerson({ skin: i, hair: i + 2, num: NUM[n], ...o }); p.scale.setScalar(1.15); scene.add(p); S.pl[n] = p; i++; };
    for (const n of Object.keys(BASE_B)) add(n, n === 'GK' ? { shirt: 0x1f9e5a, shorts: 0x1f9e5a, socks: 0x1f9e5a } : { shirt: GRA, shorts: GRA_S, socks: GRA_S });
    for (const n of Object.keys(BASE_R)) add(n, n === 'aGK' ? { shirt: 0x222226, shorts: 0x222226, socks: 0x222226 } : { shirt: WHI, shorts: WHI_S, socks: WHI });
    for (const n of Object.keys(DRILL)) add(n, n === 'G' ? { shirt: 0x1f9e5a, shorts: 0x1f9e5a, socks: 0x1f9e5a } : n[0] === 'A' ? { shirt: YEL, shorts: 0x222226, socks: YEL } : { shirt: GRA, shorts: GRA_S, socks: GRA_S });
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.sq = makeSquare(-25, 25, -2, 52); scene.add(S.sq);
    S.mg = []; for (const x of [-12, 12]) { const g = makeGoal(3, 1.2, 1); g.position.set(x, 0, -3.2); g.rotation.y = Math.PI; scene.add(g); S.mg.push(g); }
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    // la línea de cuatro: una banda amarilla fina que une a los defensas (sube una línea, no un jugador)
    S.lineBar = new THREE.Mesh(new THREE.BoxGeometry(1, .02, .5), new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: .55, depthWrite: false })); S.lineBar.position.y = .05; scene.add(S.lineBar);
    S.P = phases(T);
    S.keys = [
      [0, [0, 17, 44], [0, 0, 2], 54], [T.SECRETO - .05, [0, 16, 40], [0, 0, -2], 54],                                // gancho: detrás de la portería del Barça, el campo vacío
      [T.SECRETO, [26, 20, -10], [4, 0, -26], 50], [T.UNO - .05, [26, 20, -12], [4, 0, -28], 50],                         // el que presiona
      [T.UNO, [28, 22, -16], [3, 0, -26], 50], [T.DOS - .05, [28, 22, -18], [4, 0, -28], 50],                             // 1 · presión al balón
      [T.DOS, [-6, 24, 44], [0, 0, -2], 56], [T.PORTERO - .05, [-5, 23, 42], [0, 0, -3], 56],                                // 2 · la línea, de lado
      [T.PORTERO, [-22, 22, 46], [0, 0, 12], 52], [T.TRES - .05, [-21, 22, 44], [0, 0, 10], 52],
      [T.TRES, [-30, 30, 10], [-8, 0, -16], 54], [T.RIESGO - .05, [-30, 30, 8], [-8, 0, -16], 54],                    // 3 · recupera arriba
      [T.RIESGO, [26, 22, -24], [4, 0, -6], 50], [T.ENT - .05, [24, 24, -20], [4, 0, 6], 52],                              // 3b · el riesgo
      [T.ENT, [0, 30, 56], [0, 0, 8], 58], [T.SIG - .05, [0, 30, 54], [0, 0, 8], 58],                                   // 4 · la tarea
      [T.SIG, [0, 28, 50], [0, 0, 8], 52], [T.END + 4, [-3, 28, 48], [0, 0, 8], 52],
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    const drill = !!ph.drill, tb = Math.min(t, T.SIG - .01);
    const bp = ballAt(ph, tb);
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    const ballRaw = tt => ballAt(ph, Math.max(ph.t0, Math.min(tt, phEnd - .01, T.SIG - .01)));
    S.sq.visible = drill; S.mg.forEach(g => { g.visible = drill; });
    for (const [n, p] of Object.entries(S.pl)) {
      const isDrill = n in DRILL; const vis = drill === isDrill;
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      const keyed = (ph.pos && ph.pos[n]) || (ph.carry || []).some(c => c[2] === n);
      const fn = tt => { tt = Math.max(ph.t0, Math.min(tt, phEnd - .01, T.SIG - .01)); const q = posOf(ph, n, tt); if (keyed || drill) return q;
        const b = ballRaw(tt); return [q[0] + clamp((b[0] - q[0]) * .07, -1.6, 1.6), q[1] + clamp((b[1] - q[1]) * .04, -1.0, 1.0)]; };
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      p.rotation.y = heading(fn, t, [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      pose(p, q);
      if (g.sp < .5) idle(p, t, n.length * 1.7, Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      const on = focus.includes(n) && t < T.SIG;
      tint(p, (on || (drill && t >= T.SIG)) ? 0 : .78);
      const ringOn = on && (!drill || t >= T.REGLA);
      if (ringOn) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.25 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    rollBall(S.ball, bp[0], bp[1], .22 + bp[2], .22);
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && t < T.SIG) setArrow(S.arrow, ph.drill ? DMAP(arr[2]) : arr[2], ph.drill ? DMAP(arr[3]) : arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    S.lineBar.visible = false;
    if (ph.line && t < T.SIG && t >= (ph.lineFrom || ph.t0)) { const ps = ph.line.map(n => S.pl[n].position); const x0 = Math.min(...ps.map(q => q.x)), x1 = Math.max(...ps.map(q => q.x)), z = ps.reduce((a, q) => a + q.z, 0) / ps.length;
      S.lineBar.visible = true; S.lineBar.scale.x = x1 - x0 + 2; S.lineBar.position.x = (x0 + x1) / 2; S.lineBar.position.z = z; }
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
