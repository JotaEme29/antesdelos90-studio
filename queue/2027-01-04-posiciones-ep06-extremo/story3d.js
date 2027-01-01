// Las posiciones · Ep. 6 · El extremo (3D, motor v3 y movimiento fluido v3.1). Modelo: el Ep. 5 (mediapunta).
// Nico, el 11 del equipo de Toni (azul), es el extremo izquierdo de un 1-4-3-3; Hugo, el 3, es su lateral; el lateral rival es el
// rD1. T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; los azules defienden z = +52.5 y atacan hacia z
// negativo (su izquierda es x negativa; la línea de banda izquierda, x = -34). Cada momento empieza ya en movimiento; solo van en color
// los que cuentan y hay una sola flecha cada vez. Los tres tipos van dentro del quinto momento, con el juego en marcha.
(function () {
  const { ease, lerp, clamp } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_B = { GK: [0, 48], HUGO: [-26, 22], LEO: [-10, 36], CB5: [10, 36], RB: [26, 22], PIV: [-6, 24], MARCOS: [7, 22], BRUNO: [4, 9], NICO: [-27, 0], RW: [27, 0], N9: [0, -6] };
  const BASE_R = { rGK: [0, -48], rD1: [-21, -8], rD2: [-7, -10], rD3: [7, -10], rD4: [21, -8], rM1: [-21, 12], rM2: [-7, 14], rM3: [7, 14], rM4: [21, 12], rF1: [-4, 27], rF2: [6, 28] };
  const NUM = { GK: 1, HUGO: 3, LEO: 4, CB5: 5, RB: 2, PIV: 6, MARCOS: 8, BRUNO: 10, NICO: 11, RW: 7, N9: 9, rGK: 1, rD1: 3, rD2: 4, rD3: 5, rD4: 2, rM1: 7, rM2: 8, rM3: 6, rM4: 11, rF1: 9, rF2: 10 };
  const OFF = [0, -1.1];
  const off = n => n[0] === 'r' ? [0, 1.1] : OFF;                         // el rival ataca hacia z positivo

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

  // ---------------------------------------------------------------- guion de cada tramo
  // pos: {nombre: [[t, [x, z]], ...]}; carry: [[t0, t1, quién lleva el balón]]; ball: [[t, x, z, altura] | [t, '@nombre']];
  // focus: [[t, [en color]], ...]; arrows: [[t0, t1, [x,z], [x,z]]] (una cada vez)
  function phases(T) {
    const P = [];
    const B1 = { ...BASE_B }, R1 = { ...BASE_R };
    // 0 · gancho: Nico conduce hacia la cámara pegado a la banda izquierda, con un rival detrás; se la da a Álex
    P.push({ t0: 0, base: { ...B1, ...R1 }, focus: [[0, ['NICO']]],
      pos: { NICO: [[0, [-25, 16]], [T.LOOP + .8, [-26.5, 6]], [T.F1, [-22, -4]]], rM1: [[0, [-23, 21]], [T.LOOP + .8, [-24, 10]], [T.F1, [-21, 12]]] },
      carry: [[0, T.LOOP + .8, 'NICO'], [T.LOOP + 2.2, 99, 'PIV']], ball: [[T.LOOP + .8, '@NICO'], [T.LOOP + 2.2, '@PIV']] });
    // 1 · con balón: pegado al lateral rival no sirve; se separa antes de pedirla y recibe con el cuerpo abierto
    const f1 = T.F1, b1 = T.F1B, c1 = T.F1C, d1 = T.F1D, s1 = T.SIG;
    const B1a = { ...B1, NICO: [-22, -4] }, R1a = { ...R1, rD1: [-21, -7] };
    P.push({ t0: f1, base: { ...B1a, ...R1a }, focus: [[f1, ['NICO', 'rD1', 'PIV']]],
      pos: { NICO: [[b1 + .2, [-22, -4]], [b1 + 2.6, [-29, 3]], [c1, [-29, 3]], [c1 + 1.2, [-23, -4.5]], [c1 + 3.2, [-29.5, 3.5]], [d1 + 1.6, [-29.5, 3.2]], [s1 + 4, [-30, -8]]],
        rD1: [[c1 + .4, [-21, -7]], [c1 + 1.4, [-22.6, -6.2]], [c1 + 3.4, [-24, -4]], [d1 + 2, [-25, -5]], [s1 + 4, [-27, -13]]],
        PIV: [[f1, [-6, 24]], [d1, [-8, 20]]] },
      carry: [[f1, d1 + .4, 'PIV'], [d1 + 1.5, 99, 'NICO']],
      ball: [[d1 + .4, '@PIV'], [d1 + 1.5, '@NICO']],
      arrows: [[b1 + .2, c1, [-22, -4.6], [-28.4, 2.4]], [c1 + .3, c1 + 1.6, [-29, 2.4], [-23.4, -3.6]], [d1, d1 + 1.6, [-8, 19], [-28.6, 3.6]], [s1, T.F2, [-29.8, 2], [-30, -8]]] });
    // 2 · en ataque. Giro: «crees que va siempre pegado a la línea»: Nico y Hugo en la misma línea, amontonados
    const f2 = T.F2, cr = T.CREES, re = T.REAL, fs = T.F2S, fq = T.F2Q, fe = T.F2E;
    const B2 = { GK: [0, 30], LEO: [-9, 12], CB5: [9, 12], HUGO: [-27, -12], RB: [25, -12], PIV: [-4, -8], MARCOS: [8, -18], BRUNO: [-9, -24], NICO: [-31.5, -28], RW: [26, -30], N9: [1, -37] };
    const R2 = { rGK: [0, -50], rD1: [-24, -40], rD2: [-8, -42], rD3: [6, -42], rD4: [19, -40], rM1: [-21, -28], rM2: [-8, -27], rM3: [6, -26], rM4: [19, -24], rF1: [-4, -6], rF2: [6, -8] };
    P.push({ t0: f2, base: { ...B2, ...R2 }, focus: [[f2, ['NICO', 'HUGO', 'PIV']], [cr, ['NICO', 'HUGO', 'rD1', 'rM1']]],
      pos: { HUGO: [[cr + .3, [-27, -12]], [cr + 2.6, [-31.5, -20]]], NICO: [[f2, [-31, -26]], [cr + 1, [-31.5, -28]]] },
      carry: [[f2, 99, 'PIV']], ball: [[0, '@PIV']],
      arrows: [[cr + .3, re, [-27, -12.6], [-31, -19.4]]] });
    // «en realidad, se compensa»: el lateral sube por fuera y el extremo entra por dentro
    const B2r = { ...B2, HUGO: [-31.5, -20], NICO: [-31.5, -28] };
    P.push({ t0: re, base: { ...B2r, ...R2 }, focus: [[re, ['NICO', 'HUGO', 'rD1', 'rM1']]],
      pos: { HUGO: [[fs, [-31.5, -20]], [fs + 2.6, [-32, -37]]], NICO: [[fs + 1.2, [-31.5, -28]], [fs + 3.4, [-18, -34]]],
        rD1: [[fs + 1.6, [-24, -40]], [fs + 3.6, [-21, -39]]], PIV: [[re, [-4, -8]], [fq - .4, [-8, -12]]] },
      carry: [[re, fs + 3.0, 'PIV'], [fs + 4.0, 99, 'HUGO']], ball: [[fs + 3.0, '@PIV'], [fs + 4.0, '@HUGO']],
      arrows: [[fs, fs + 1.8, [-31.5, -20.6], [-32, -36]], [fs + 1.8, fq, [-31, -28.6], [-19, -33.8]]] });
    // si el lateral se queda, el extremo da la amplitud; y si el lateral rival está solo, lo encara; con ayuda, la suelta
    const B2q = { ...B2, HUGO: [-22, -8], NICO: [-24, -28], BRUNO: [-10, -26] };
    P.push({ t0: fq, base: { ...B2q, ...R2 }, focus: [[fq, ['NICO', 'HUGO', 'rD1']], [fe, ['NICO', 'rD1', 'rM1', 'BRUNO']]],
      pos: { NICO: [[fq + .3, [-24, -28]], [fq + 2.6, [-32, -30]], [fe, [-32, -30]], [fe + 1.6, [-29, -35]], [fe + 3.2, [-28, -36]]],
        rD1: [[fe + .4, [-24, -40]], [fe + 2, [-27, -38]]], rM1: [[fe + 2.6, [-21, -28]], [fe + 4.4, [-26, -34]]],
        BRUNO: [[fe + 3, [-10, -26]], [fe + 5, [-14, -33]]] },
      carry: [[fq, fq + 2.2, 'HUGO'], [fq + 3.2, fe + 5.2, 'NICO'], [fe + 6.2, 99, 'BRUNO']],
      ball: [[fq + 2.2, '@HUGO'], [fq + 3.2, '@NICO'], [fe + 5.2, '@NICO'], [fe + 6.2, '@BRUNO']],
      arrows: [[fq + .3, fq + 2.4, [-24.6, -28], [-31.4, -29.8]], [fe + .2, fe + 2.6, [-31.8, -30.6], [-28.6, -35]], [fe + 4.6, T.F3, [-27.4, -36], [-14.6, -33]]] });
    // 3 · al perder: presiona en el acto al que le roba y le tapa el pase hacia dentro; si no llega, vuelve corriendo
    const f3 = T.F3, b3 = T.F3B, c3 = T.F3C;
    const B3 = { ...B2, NICO: [-28, -35], HUGO: [-24, -14], BRUNO: [-13, -30] }, R3 = { ...R2, rD1: [-27, -38.5], rM1: [-22, -30] };
    P.push({ t0: f3, base: { ...B3, ...R3 }, focus: [[f3, ['NICO', 'rD1']], [b3, ['NICO', 'rD1', 'rM2']], [c3, ['NICO', 'rD1', 'rM1']]],
      pos: { NICO: [[f3, [-28, -35]], [f3 + .8, [-27.6, -36]], [b3 + .2, [-27.6, -36.4]], [b3 + 1.6, [-25.4, -39.2]], [b3 + 3.4, [-25.6, -39.6]], [c3 + .2, [-25.6, -39.6]], [c3 + 3.6, [-27, -20]]],
        rD1: [[f3 + .2, [-27, -38.5]], [f3 + .8, [-28, -39.6]], [b3 + 3, [-29, -41]]], rM1: [[c3, [-22, -30]], [c3 + 2.4, [-30, -26]]] },
      carry: [[f3, f3 + .8, 'NICO'], [f3 + .8, b3 + 4.2, 'rD1'], [c3 + 1.8, 99, 'rM1']],
      ball: [[b3 + 4.2, '@rD1'], [c3 + 1.8, '@rM1']],
      arrows: [[b3 + .2, b3 + 2.0, [-27.4, -35.4], [-25.8, -38.6]], [c3 + .3, T.F4, [-25.8, -38.8], [-27, -21]]] });
    // 4 · en defensa: vigila al lateral rival y cierra el pasillo interior; si el rival sale, que salga por fuera
    const f4 = T.F4, b4 = T.F4B, c4 = T.F4C, d4 = T.F4D;
    const B4 = { GK: [0, 42], HUGO: [-22, 0], LEO: [-8, 6], CB5: [8, 6], RB: [22, 0], PIV: [-3, -10], MARCOS: [8, -12], BRUNO: [-10, -14], NICO: [-20, -22], RW: [20, -24], N9: [2, -32] };
    const R4 = { rGK: [0, -50], rD2: [-9, -41], rD3: [9, -41], rD1: [-27, -32], rD4: [26, -33], rM3: [1, -30], rM2: [-12, -26], rM1: [-24, -12], rM4: [24, -14], rF1: [-5, -2], rF2: [6, -4] };
    P.push({ t0: f4, base: { ...B4, ...R4 }, focus: [[f4, ['NICO', 'rD2', 'rD1']], [b4, ['NICO', 'rD1', 'rD2', 'rM2']]],
      pos: { NICO: [[b4 + .2, [-20, -22]], [b4 + 2.2, [-19.6, -29.4]]], rD1: [[c4 + .4, [-27, -32]], [c4 + 2.6, [-28, -26]]] },
      carry: [[f4, c4 + .4, 'rD2'], [c4 + 1.6, 99, 'rD1']], ball: [[c4 + .4, '@rD2'], [c4 + 1.6, '@rD1']],
      arrows: [[b4 + .2, c4, [-20, -22.6], [-19.8, -28.8]], [c4 + .3, d4, [-9.4, -40.4], [-26.4, -32.4]]] });
    // si se queda arriba esperando: el lateral y el extremo rivales, dos contra uno a Hugo
    const B4d = { ...B4, NICO: [-15, -34] }, R4d = { ...R4, rD1: [-28, -24], rM1: [-22, -10] };
    P.push({ t0: d4, base: { ...B4d, ...R4d }, focus: [[d4, ['NICO', 'rD1', 'rM1', 'HUGO']]],
      pos: { rD1: [[d4 + .3, [-28, -24]], [d4 + 3.4, [-30, -2]]], rM1: [[d4 + .2, [-22, -10]], [d4 + 2.2, [-21, -4]]], HUGO: [[d4 + .8, [-22, 0]], [d4 + 2.4, [-23, -2]]],
        NICO: [[d4, [-15, -34]], [d4 + 1, [-15.6, -33.4]]] },
      carry: [[d4, d4 + 1.6, 'rD1'], [d4 + 2.6, d4 + 3.2, 'rM1'], [d4 + 4.0, 99, 'rD1']],
      ball: [[d4 + 1.6, '@rD1'], [d4 + 2.6, '@rM1'], [d4 + 3.2, '@rM1'], [d4 + 4.0, '@rD1']],
      arrows: [[d4 + .3, T.F5, [-28, -23.4], [-30, -3.4]]] });
    // 5 · al recuperar: Álex roba; Nico corre en diagonal al espacio a la espalda del lateral rival, que estaba adelantado
    const f5 = T.F5, b5 = T.F5B, c5 = T.F5C;
    const B5 = { GK: [0, 44], HUGO: [-22, 12], LEO: [-8, 18], CB5: [8, 18], RB: [22, 10], PIV: [-6, 6], MARCOS: [6, 2], BRUNO: [-4, -6], NICO: [-27, -4], RW: [24, -6], N9: [1, -14] };
    const R5 = { rGK: [0, -50], rD1: [-26, -2], rD2: [-8, -22], rD3: [7, -22], rD4: [20, -18], rM1: [-18, 8], rM2: [-5, 5], rM3: [5, 9], rM4: [18, 8], rF1: [-4, 20], rF2: [6, 22] };
    const tp = T.TIPOS, t1 = T.TIP1, t2 = T.TIP2, t3 = T.TIP3;
    P.push({ t0: f5, base: { ...B5, ...R5 }, focus: [[f5, ['PIV', 'rM2', 'NICO', 'rD1']], [b5, ['NICO', 'rD1', 'PIV']]],
      pos: { rM2: [[f5, [-5, 5]], [f5 + .6, [-5.6, 6]], [f5 + 1.6, [-4, 8]]], PIV: [[f5, [-6.4, 7.4]], [f5 + .6, [-6, 6]]],
        NICO: [[b5 + .3, [-27, -4]], [b5 + 3.6, [-19, -26]], [c5 + 2.4, [-15, -34]], [tp + 1, [-14, -37]]],
        rD1: [[b5 + .6, [-26, -2]], [b5 + 4, [-24, -18]], [c5 + 2.6, [-20, -28]]], rD2: [[b5 + 1, [-8, -22]], [c5 + 2, [-11, -30]]] },
      carry: [[f5, f5 + .6, 'rM2'], [f5 + .6, b5 + 2.0, 'PIV'], [b5 + 3.6, 99, 'NICO']],
      ball: [[b5 + 2.0, '@PIV'], [b5 + 3.6, '@NICO']],
      arrows: [[b5 + .3, c5, [-26.6, -4.6], [-19.4, -25.2]], [c5, tp, [-19, -26.6], [-15.4, -33.4]]] });
    // con el juego en marcha, los tres tipos: Nico encara, centra y el 9 remata
    const B5t = { ...B5, NICO: [-14, -37], N9: [2, -36], BRUNO: [-6, -28], RW: [20, -34], MARCOS: [4, -20], PIV: [-4, -10] }, R5t = { ...R5, rD1: [-19, -30], rD2: [-10, -42], rD3: [5, -42], rGK: [0, -50] };
    P.push({ t0: tp, base: { ...B5t, ...R5t }, focus: [[tp, ['NICO', 'rD2']], [t3, ['NICO', 'N9', 'rD3']]],
      pos: { NICO: [[tp, [-14, -37]], [t1 + 1.6, [-12, -41]], [t2 + 1.6, [-14, -44]], [t3 + 1, [-16, -45]]],
        rD2: [[tp + .4, [-10, -42]], [t1 + 2, [-11.5, -43]]], N9: [[t2, [2, -36]], [t3 + 1.6, [-2, -46]]] },
      carry: [[tp, t3 + 1.2, 'NICO'], [t3 + 2.4, t3 + 2.6, 'N9']],
      ball: [[t3 + 1.2, '@NICO'], [t3 + 2.4, '@N9'], [t3 + 2.6, '@N9'], [t3 + 3.2, 2.5, -52.5, 1.0], [T.EXIGE, 2.5, -52.3, 0]],
      arrows: [[t3 + .8, t3 + 2.4, [-15.4, -45], [-2.6, -45.6]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_B[name] || BASE_R[name];
    if (!keys) return b;
    if (t <= keys[0][0]) return keys[0][1];
    return trackSmooth(keys, t);
  }
  function keyPos(ph, k) { if (typeof k[1] === 'string') { const n = k[1].slice(1), p = posOf(ph, n, k[0]), o = off(n); return [p[0] + o[0], p[1] + o[1], 0]; } return [k[1], k[2], k[3]]; }
  function ballAt(ph, t) {
    for (const c of ph.carry || []) if (t >= c[0] && t < c[1]) {
      const fn = tt => posOf(ph, c[2], tt), p = fn(t), dir = c[2][0] === 'r' ? 1 : -1;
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
    sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 30, -30); hemi.intensity = .85; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#24345e', '#f0a060');
    S.pl = {}; let i = 0;
    for (const n of Object.keys(BASE_B)) {
      const gk = n === 'GK'; const p = makePerson({ kid: true, shirt: gk ? 0xe8c020 : BLUE, shorts: BLUE_S, socks: gk ? 0xe8c020 : BLUE, skin: i, hair: i + 2, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    for (const n of Object.keys(BASE_R)) {
      const gk = n === 'rGK'; const p = makePerson({ kid: true, shirt: gk ? 0x222226 : RIV, shorts: RIV_S, socks: gk ? 0x222226 : RIV, skin: i + 1, hair: i, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.pl.NICO.userData.ring.material.color.set(0xffcc00);
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    const CK = (t, cx, cz, h, dx, dz, fov, lx, lz) => [t, [cx + dx * .74, h * .74, cz + dz * .74], [cx + (lx || 0), 0, cz + (lz || 0)], fov];   // plano más cerrado que el Ep. 5
    S.keys = [
      [0, [-26.4, 2.4, 6], [-25.6, 1.3, 15], 40], [T.PROM - .3, [-27, 2.5, 3.5], [-26.6, 1.3, 11], 40],              // Nico de frente, conduciendo
      CK(T.PROM + .4, -20, 0, 18, 14, 18, 50), CK(T.F1 - .05, -21, -1, 20, 12, 18, 50),
      CK(T.F1, -22, 0, 19, 14, 17, 50), CK(T.F1D - .05, -24, 0, 20, 14, 16, 50),                                    // 1 · se separa
      CK(T.F1D, -20, 6, 24, 16, 22, 48), CK(T.SIG - .05, -26, 2, 22, 14, 16, 48),                                   // 1 · pase, cuerpo abierto
      CK(T.SIG, -26, -2, 20, 14, 16, 50), CK(T.F2 - .05, -27, -6, 20, 14, 14, 50),
      CK(T.F2, -24, -22, 26, 18, 14, 54), CK(T.CREES - .05, -25, -24, 26, 18, 14, 54),                               // 2 · ataque
      CK(T.CREES, -31, -24, 18, 12, 10, 50), CK(T.REAL - .05, -31, -25, 18, 12, 9, 50),                             // giro: los dos en la línea
      CK(T.REAL, -26, -26, 24, 18, 12, 54), CK(T.F2Q - .05, -25, -30, 24, 18, 10, 54),                              // se compensan
      CK(T.F2Q, -27, -26, 22, 16, 12, 52), CK(T.F2E - .05, -27, -28, 22, 16, 12, 52),
      CK(T.F2E, -26, -34, 18, 14, 10, 50), CK(T.F3 - .05, -22, -34, 20, 16, 10, 52),                                // encara / la suelta
      CK(T.F3, -27, -36, 14, 12, 9, 48), CK(T.F3C - .05, -26, -37, 14, 12, 9, 48),                                  // 3 · presiona
      CK(T.F3C, -26, -30, 20, 14, 14, 52), CK(T.F4 - .05, -26, -24, 20, 14, 14, 52),
      CK(T.F4, -16, -28, 30, 18, 14, 56), CK(T.F4B + 2.5, -19, -28, 22, 14, 12, 52), CK(T.F4D - .05, -22, -28, 24, 16, 12, 54),  // 4 · pasillo interior
      CK(T.F4D, -22, -14, 30, 20, 16, 58), CK(T.F5 - .05, -24, -8, 30, 20, 16, 58),                                 // 4 · dos contra uno
      CK(T.F5, -12, 2, 24, 18, 18, 54), CK(T.F5B + .6, -16, -6, 26, 18, 18, 54), CK(T.F5C - .05, -18, -20, 28, 18, 16, 56),   // 5 · diagonal
      CK(T.F5C, -17, -28, 24, 16, 14, 54), CK(T.TIPOS - .05, -15, -33, 24, 16, 14, 54),
      CK(T.TIPOS, -10, -38, 28, 18, 16, 56), CK(T.EXIGE - .05, -8, -44, 28, 18, 16, 56),                            // tipos, con el juego en marcha
      [T.EXIGE, [2.4, 2.0, 22.6], [0, 4.3, 30], 40], [T.PREG - .05, [1.8, 2.0, 23.4], [0, 4.3, 30], 38],            // la carta
      [T.PREG, [1.8, 2.0, 23.4], [0, 4.3, 30], 38], [T.NEXT - .05, [1.4, 2.0, 23.8], [0, 4.3, 30], 38],
      [T.NEXT, [-8, 10, 40], [2, 0, 20], 48], [T.END + 4, [-6, 12, 34], [2, 0, 12], 48],                             // el siguiente: el delantero centro
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    const solo = t >= T.EXIGE;                                         // de la carta en adelante, solo Nico (y el 9, el delantero, al final)
    const bp = ballAt(ph, Math.min(t, T.EXIGE - .01));
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    const ballRaw = tt => ballAt(ph, Math.max(ph.t0, Math.min(tt, phEnd - .01, T.EXIGE - .01)));
    for (const [n, p] of Object.entries(S.pl)) {
      const keyed = (ph.pos && ph.pos[n]) || (ph.carry || []).some(c => c[2] === n);
      const fn = tt => { tt = Math.max(ph.t0, Math.min(tt, phEnd - .01)); const q = posOf(ph, n, tt); if (keyed) return q;
        const b = ballRaw(tt); return [q[0] + clamp((b[0] - q[0]) * .07, -1.6, 1.6), q[1] + clamp((b[1] - q[1]) * .04, -1.0, 1.0)]; };
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      const vis = !solo || (n === 'NICO' && t < T.NEXT) || (n === 'N9' && t >= T.NEXT);
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      p.rotation.y = heading(fn, t, [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      const still = g.sp < .5;
      if (solo && n === 'NICO') {                                        // carta: Nico posando
        p.position.set(0, 0, 30); p.rotation.y = Math.PI; q.run = 0; q.mood = .6;
        if (t >= T.FIS && t < T.TEC) { q.run = .7; p.position.z = 30 - ((t - T.FIS) % 1.6) * .8; }
        if (t >= T.TEC && t < T.TAC) q.kick = clamp(Math.sin((t - T.TEC) * 3) * .5 + .5);
        if (t >= T.PREG) { p.position.set(0, 0, 30); q.armsUp = .35; }
      }
      if (n === 'N9' && t >= T.NEXT) { const u = clamp((t - T.NEXT) / 7); p.position.set(2, 0, 26 - 14 * u); p.rotation.y = Math.PI; q.run = .5; }
      pose(p, q);
      if (still && !solo) idle(p, t, n.length * 1.7, Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      const on = focus.includes(n) || t < T.F1 && n === 'NICO';
      tint(p, solo ? 0 : (on ? 0 : .78));
      if (on && !solo) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.35 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    S.ball.visible = !solo; rollBall(S.ball, bp[0], bp[1], .25 + bp[2], .24);
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && !solo) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    // del primer momento a la carta: cámara al hombro que sigue a Nico y al balón (media de ±0,8 s para que no tiemble)
    if (t >= T.PROM + .4 && t < T.EXIGE) {
      let ax = 0, az = 0, dd = 0, n = 0;
      for (let k = -4; k <= 4; k++) {
        const tt = clamp(t + k * .2, T.PROM + .4, T.EXIGE - .02), p2 = curPhase(tt), nx = posOf(p2, 'NICO', tt), bx = ballAt(p2, tt);
        const grp = tt >= T.CREES && tt < T.F2Q ? ['NICO', 'HUGO'] : tt >= T.F4D && tt < T.F5 ? ['HUGO', 'rD1', 'rM1'] : null;   // el giro: los dos; el 2 contra 1: Hugo y los dos rivales
        if (grp) { const ps = grp.map(g => posOf(p2, g, tt)); const mx = ps.reduce((a, q) => a + q[0], 0) / ps.length, mz = ps.reduce((a, q) => a + q[1], 0) / ps.length;
          ax += mx; az += mz; dd += Math.min(14, 6 + Math.max(...ps.map(q => Math.hypot(q[0] - mx, q[1] - mz))) * 1.2); n++; continue; }
        const d = Math.hypot(nx[0] - bx[0], nx[1] - bx[1]), wb = .45 * clamp(1 - d / 22);   // balón lejos: manda Nico
        ax += nx[0] * (1 - wb) + bx[0] * wb; az += nx[1] * (1 - wb) + bx[1] * wb; dd += Math.min(d, 14); n++;
      }
      ax /= n; az /= n; dd /= n;
      const hh = 11 + Math.min(14, dd * .45), u = clamp((t - T.PROM - .4) / 1.2);
      const cx = ax + 10 + hh * .15, cz = az + 9 + hh * .35;
      cam.position.set(lerp(cam.position.x, cx, u), lerp(cam.position.y, hh, u), lerp(cam.position.z, cz, u));
      cam.fov = 50; cam.lookAt(ax, 0, az - 1); cam.updateProjectionMatrix();
    }
    r.render(scene, cam);
  };
})();
