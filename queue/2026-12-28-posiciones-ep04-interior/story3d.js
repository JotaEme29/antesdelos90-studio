// Las posiciones · Ep. 4 · El interior (3D, motor v3 y movimiento fluido v3.1). Base: ejemplos/posiciones-3d-v3 (modelo desde el Ep. 4).
// Marcos, el 8 del equipo de Toni (azul), es el interior izquierdo de un 1-4-3-3 con Álex (el 6) de pivote; delante, Nico (el 11),
// extremo izquierdo; detrás, Hugo (el 3), lateral izquierdo; Leo (el 4), central. T = tiempos de la voz (los calcula render.py).
// Campo: centro en el origen; los azules defienden z = +52.5 y atacan hacia z negativo (su izquierda es x negativa).
// Cada momento empieza ya en movimiento (balón rodando) y se parte en tramos con corte de cámara; solo van en color los que
// cuentan y hay una sola flecha cada vez. Contenido técnico: especialista en fútbol (encargo A, 25-12).
(function () {
  const { ease, lerp, clamp } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_B = { GK: [0, 49], HUGO: [-27, 34], LEO: [-10, 40], CB5: [10, 40], RB: [27, 34], PIV: [0, 30], MARCOS: [-13, 20], I10: [12, 20], NICO: [-26, 4], RW: [26, 4], N9: [0, -4] };
  const BASE_R = { rGK: [0, -46], rD1: [-20, -8], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -8], rM1: [-20, 14], rM2: [-8, 12], rM3: [7, 12], rM4: [20, 14], rF1: [-3, 26], rF2: [8, 27] };
  const NUM = { GK: 1, HUGO: 3, LEO: 4, CB5: 5, RB: 2, PIV: 6, MARCOS: 8, I10: 10, NICO: 11, RW: 7, N9: 9, rGK: 1, rD1: 3, rD2: 4, rD3: 5, rD4: 2, rM1: 7, rM2: 8, rM3: 6, rM4: 11, rF1: 9, rF2: 10 };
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
    // 0 · gancho: Marcos conduce por el centro del campo desde el primer segundo
    P.push({ t0: 0, base: { ...B1, ...R1 }, focus: [[0, ['MARCOS']]],
      pos: { MARCOS: [[0, [-13, 27]], [T.F1, [-12.5, 20]]], rM2: [[0, [-8, 10]], [T.F1, [-9, 9]]] },
      carry: [[0, 99, 'MARCOS']], ball: [[0, 0, 0, 0]] });
    // 1 · con balón: delante del pivote, en el hueco entre dos rivales; Leo lo encuentra, se gira y juega hacia delante
    const f1 = T.F1, b1 = T.F1B, c1 = T.F1C, d1 = T.F1D;
    P.push({ t0: f1, base: { ...B1, ...R1 }, focus: [[f1, ['MARCOS', 'LEO', 'PIV', 'rF1']], [c1 + 1.6, ['MARCOS', 'NICO']]],
      pos: { MARCOS: [[b1 + .2, [-13, 19]], [b1 + 2, [-11, 22.5]], [c1 + 1.1, [-11, 22.5]], [c1 + 2.2, [-12.5, 20.5]]],
        rF1: [[f1, [-4, 25]], [f1 + 2, [-2, 26.5]]], PIV: [[f1, [0, 30]], [f1 + 2, [1, 30.5]]],
        NICO: [[c1 + 1.6, [-26, 4]], [c1 + 3.4, [-28, 1]]], rM1: [[c1 + 2, [-20, 14]], [c1 + 3.6, [-24, 9]]] },
      carry: [[f1, c1 + .3, 'LEO'], [c1 + 1.1, c1 + 2.4, 'MARCOS'], [c1 + 3.4, 99, 'NICO']],
      ball: [[c1 + .3, '@LEO'], [c1 + 1.1, '@MARCOS'], [c1 + 2.4, '@MARCOS'], [c1 + 3.4, '@NICO']],
      arrows: [[c1, c1 + 1.6, [-10, 38.5], [-11, 23.6]], [c1 + 1.7, d1, [-12.5, 19.5], [-26.6, 3.4]]] });
    // 1b · si lo presionan por detrás: de primera con el pivote
    const B1b = { ...B1, MARCOS: [-11, 22.5], PIV: [1, 30.5] }, R1b = { ...R1, rF1: [-2, 26.5], rM2: [-10, 15] };
    P.push({ t0: d1, base: { ...B1b, ...R1b }, focus: [[d1, ['MARCOS', 'rM2', 'PIV', 'LEO']]],
      pos: { rM2: [[d1 + .1, [-10, 15]], [d1 + 1.3, [-10.6, 20.6]]], PIV: [[d1 + .8, [1, 30.5]], [d1 + 1.8, [-1, 29]]] },
      carry: [[d1, d1 + .3, 'LEO'], [d1 + 2.1, 99, 'PIV']],
      ball: [[d1 + .3, '@LEO'], [d1 + 1.1, '@MARCOS'], [d1 + 2.1, '@PIV']],
      arrows: [[d1 + 1.1, T.F2, [-11, 23.4], [-1.6, 28.4]]] });
    // 2 · en ataque: triángulo con Hugo y Nico; Nico recibe abierto y Marcos corre por dentro, entre el lateral y el central
    const f2 = T.F2, b2 = T.F2B, c2 = T.F2C;
    const B2 = { GK: [0, 30], LEO: [-9, 14], CB5: [9, 14], HUGO: [-25, -6], RB: [24, 2], PIV: [0, 0], MARCOS: [-14, -14], I10: [10, -18], NICO: [-28, -18], RW: [26, -24], N9: [0, -32] };
    const R2 = { rF1: [-4, -2], rF2: [8, -4], rM1: [-24, -12], rM2: [-9, -24], rM3: [7, -24], rM4: [20, -22], rD1: [-24, -32], rD2: [-9, -37], rD3: [8, -37], rD4: [22, -34], rGK: [0, -49] };
    P.push({ t0: f2, base: { ...B2, ...R2 }, focus: [[f2, ['MARCOS', 'HUGO', 'NICO']], [c2, ['MARCOS', 'NICO', 'rD1', 'rD2']]],
      pos: { HUGO: [[f2, [-24, -2]], [f2 + 1.2, [-25, -6]]], NICO: [[b2 + 1.6, [-28, -18]], [c2 + .4, [-31, -20]], [c2 + 1.8, [-31.5, -26]]],
        MARCOS: [[f2, [-13, -11]], [b2 + 1.4, [-14, -14]], [c2 + .6, [-15, -16]], [c2 + 3.2, [-17.5, -31]]],
        rD1: [[c2 + .2, [-24, -32]], [c2 + 1.8, [-28, -28]]], N9: [[c2 + .6, [0, -32]], [c2 + 2.6, [-4, -40]]], rD2: [[c2 + .8, [-9, -37]], [c2 + 2.8, [-6, -42]]] },
      carry: [[f2, b2 + .3, 'HUGO'], [b2 + 1.0, b2 + 1.6, 'MARCOS'], [c2 + .2, 99, 'NICO']],
      ball: [[b2 + .3, '@HUGO'], [b2 + 1.0, '@MARCOS'], [b2 + 1.6, '@MARCOS'], [c2 + .2, '@NICO']],
      arrows: [[b2 + .2, c2, [-23.5, -6], [-15, -13.6]], [c2 + .6, T.CREES, [-15, -17], [-17.6, -30]]] });
    // 2b · el giro. «Crees que espera en el área»: Marcos parado dentro y un defensa encima
    const B2b = { ...B2, MARCOS: [-6, -41], NICO: [-31, -26], N9: [3, -40], HUGO: [-24, -12] }, R2b = { ...R2, rD2: [-6.2, -43.4], rD3: [3, -42], rD1: [-28, -28] };
    P.push({ t0: T.CREES, base: { ...B2b, ...R2b }, focus: [[T.CREES, ['MARCOS', 'rD2', 'NICO']]],
      pos: { MARCOS: [[T.CREES, [-6, -41]], [T.CREES + 2, [-5, -42]]], rD2: [[T.CREES, [-6.2, -43.4]], [T.CREES + 2, [-5.2, -43.8]]] },
      carry: [[T.CREES, 99, 'NICO']], ball: [[0, 0, 0, 0]] });
    // 2c · «En realidad, llega desde atrás»: sale de lejos, el pase atrás llega cuando él llega, y remata
    const B2c = { ...B2, MARCOS: [-13, -24], NICO: [-30, -40], N9: [2, -42], HUGO: [-26, -20] }, R2c = { ...R2, rD1: [-27, -40], rD2: [-3, -44], rD3: [5, -43], rM2: [-12, -28] };
    const r2 = T.REAL, a2 = T.ANTES;
    P.push({ t0: r2, base: { ...B2c, ...R2c }, focus: [[r2, ['MARCOS', 'NICO', 'rM2']]],
      pos: { MARCOS: [[r2 + .2, [-13, -24]], [r2 + 2.6, [-11, -36]], [r2 + 3.2, [-10.6, -37]]], NICO: [[r2, [-29, -38]], [r2 + 1.4, [-28.5, -42.5]]],
        rM2: [[r2 + .4, [-12, -28]], [r2 + 2.6, [-12.5, -32]]] },
      carry: [[r2, r2 + 1.6, 'NICO'], [r2 + 2.6, a2 + .5, 'MARCOS']],
      ball: [[r2 + 1.6, '@NICO'], [r2 + 2.6, '@MARCOS'], [a2 + .5, '@MARCOS'], [a2 + 1.3, -2, -52.5, 1.2], [T.F3, -2, -52.3, 0]],
      arrows: [[r2 + .2, a2, [-13, -25], [-11, -35]], [a2 + .4, T.F3, [-10.4, -39], [-2.5, -51]]] });
    // 3 · al perder: está cerca y presiona el primero; si el rival se escapa, vuelve por dentro al lado del pivote
    const f3 = T.F3, b3 = T.F3B, c3 = T.F3C;
    const B3 = { ...B2, NICO: [-29, -22], MARCOS: [-18, -19], HUGO: [-25, -8], PIV: [-2, -4], LEO: [-10, 12] };
    const R3 = { ...R2, rM1: [-27, -24], rM2: [-12, -28], rD1: [-24, -30] };
    P.push({ t0: f3, base: { ...B3, ...R3 }, focus: [[f3, ['MARCOS', 'NICO', 'rM1']], [b3, ['MARCOS', 'rM1', 'NICO', 'PIV']]],
      pos: { NICO: [[f3, [-28, -21]], [f3 + .7, [-28.4, -22]], [b3 + .4, [-28.4, -22]], [b3 + 2, [-29, -19.5]]],
        rM1: [[f3 + .6, [-27, -24]], [f3 + 1.2, [-27.4, -22.6]], [b3 + .4, [-27, -21]], [b3 + 2, [-25.8, -18.6]]],
        MARCOS: [[b3 + .1, [-18, -19]], [b3 + 1.8, [-24.4, -18.6]]], PIV: [[b3 + .3, [-2, -4]], [b3 + 2, [-5, -6]]] },
      carry: [[f3, f3 + .7, 'NICO'], [f3 + .8, 99, 'rM1']], ball: [[0, 0, 0, 0]],
      arrows: [[b3 + .2, c3, [-18, -19], [-24, -18.8]]] });
    const B3b = { ...B3, MARCOS: [-23, -17], NICO: [-28, -19], PIV: [-4, 2], HUGO: [-24, 6], LEO: [-11, 18] }, R3b = { ...R3, rM1: [-25.4, -14] };
    P.push({ t0: c3, base: { ...B3b, ...R3b }, focus: [[c3, ['MARCOS', 'rM1', 'PIV']]],
      pos: { rM1: [[c3 + .1, [-25.4, -14]], [c3 + 4.2, [-24, 8]]], MARCOS: [[c3 + .3, [-23, -17]], [c3 + 4.4, [-7, 5]]],
        PIV: [[c3 + .3, [-4, 2]], [c3 + 4, [-2, 7]]], HUGO: [[c3 + 1, [-24, 6]], [c3 + 4, [-25, 14]]] },
      carry: [[c3, 99, 'rM1']], ball: [[0, 0, 0, 0]],
      arrows: [[c3 + .3, T.F4, [-23, -15.5], [-8, 4]]] });
    // 4 · en defensa: línea de tres con el pivote y el otro interior; balón a su banda → sale a presionar; a la otra → se cierra
    const f4 = T.F4, b4 = T.F4B, c4 = T.F4C, d4 = T.F4D;
    const B4 = { GK: [0, 49], HUGO: [-21, 33], LEO: [-8, 38], CB5: [8, 38], RB: [21, 34], MARCOS: [-9, 23], PIV: [0, 25], I10: [9, 23], NICO: [-20, 10], RW: [20, 10], N9: [0, 2] };
    const R4 = { rD2: [-6, -6], rD3: [7, -8], rD1: [-24, -4], rD4: [24, -4], rM1: [-25, 14], rM2: [-12, 10], rM3: [6, 10], rM4: [24, 14], rF1: [-4, 34], rF2: [6, 32], rGK: [0, -46] };
    P.push({ t0: f4, base: { ...B4, ...R4 }, focus: [[f4, ['MARCOS', 'PIV', 'I10']], [c4, ['MARCOS', 'PIV', 'rM2']]],
      pos: { MARCOS: [[f4, [-10, 21]], [f4 + 1.6, [-9, 23]], [c4 + 1.4, [-9, 23]], [c4 + 3, [-12.6, 15.6]]],
        I10: [[f4, [10, 21]], [f4 + 1.6, [9, 23]]], PIV: [[c4 + 1.6, [0, 25]], [c4 + 3, [-4, 24]]], rM2: [[c4, [-12, 10]], [c4 + 1.6, [-13, 11.5]]] },
      carry: [[f4, c4 + .3, 'rD2'], [c4 + 1.9, 99, 'rM2']],
      ball: [[c4 + .3, '@rD2'], [c4 + 1.9, '@rM2']],
      arrows: [[c4 + 1.4, d4, [-9, 22], [-12.4, 16.6]]] });
    const B4b = { ...B4, MARCOS: [-11, 20], PIV: [-2, 24] }, R4b = { ...R4, rM4: [24, 12] };
    P.push({ t0: d4, base: { ...B4b, ...R4b }, focus: [[d4, ['MARCOS', 'PIV', 'I10', 'rM4']]],
      pos: { MARCOS: [[d4 + .3, [-11, 20]], [d4 + 2.6, [-3, 23.5]]], PIV: [[d4 + .3, [-2, 24]], [d4 + 2.4, [4, 25]]], I10: [[d4 + .3, [9, 23]], [d4 + 2.4, [15, 18]]],
        rM4: [[d4, [24, 12]], [d4 + 2.6, [23, 18]]], RB: [[d4 + .5, [21, 34]], [d4 + 2.4, [23, 27]]] },
      carry: [[d4, 99, 'rM4']], ball: [[0, 0, 0, 0]],
      arrows: [[d4 + .3, T.F5, [-11, 21], [-4, 23.2]]] });
    // 5 · al recuperar: Álex roba y se la da; Marcos lanza a Nico al espacio y acompaña hasta el área; si no hay contra, pase seguro
    const f5 = T.F5, b5 = T.F5B, c5 = T.F5C, d5 = T.F5D;
    const B5 = { ...B4, PIV: [-3, 19], MARCOS: [-11, 17], NICO: [-21, 6], N9: [0, -1], I10: [9, 18] };
    const R5 = { ...R4, rM2: [-4, 17], rD1: [-22, -6], rD2: [-7, -8], rM1: [-26, 20], rF1: [-4, 30] };
    P.push({ t0: f5, base: { ...B5, ...R5 }, focus: [[f5, ['PIV', 'rM2', 'MARCOS']], [b5, ['MARCOS', 'NICO', 'rD1']], [c5, ['MARCOS', 'NICO', 'N9']]],
      pos: { rM2: [[f5, [-4, 16]], [f5 + .6, [-3.6, 17.4]], [f5 + 1.6, [-1, 19]]], PIV: [[f5, [-2, 20]], [f5 + .6, [-3.2, 18.6]]],
        MARCOS: [[f5 + .4, [-11, 17]], [f5 + 1.4, [-10, 16]], [b5 + 1, [-10.5, 13]], [c5, [-11, 10]], [c5 + 3.4, [-14, -18]]],
        NICO: [[b5 + .6, [-21, 6]], [b5 + 2.6, [-27, -13]], [c5 + 3.4, [-28, -30]]], rD1: [[b5 + 1, [-22, -6]], [b5 + 3, [-24, -12]]],
        N9: [[b5 + .8, [0, -1]], [c5 + 2.6, [-3, -18]]], rD2: [[b5 + .8, [-7, -8]], [c5 + 2.6, [-8, -20]]] },
      carry: [[f5, f5 + .6, 'rM2'], [f5 + .6, f5 + .9, 'PIV'], [f5 + 1.5, b5 + 1.1, 'MARCOS'], [b5 + 2.6, 99, 'NICO']],
      ball: [[f5 + .9, '@PIV'], [f5 + 1.5, '@MARCOS'], [b5 + 1.1, '@MARCOS'], [b5 + 2.6, '@NICO']],
      arrows: [[b5 + .9, c5, [-11, 12], [-26.4, -11.4]], [c5 + .3, d5, [-11, 9], [-14, -15]]] });
    const B5b = { ...B5, MARCOS: [-10, 14], PIV: [0, 22], NICO: [-22, 4] }, R5b = { ...R5, rM2: [-8, 8], rM1: [-18, 6], rM3: [4, 7], rD1: [-20, -4], rD2: [-6, -6], rF1: [-4, 22] };
    P.push({ t0: d5, base: { ...B5b, ...R5b }, focus: [[d5, ['MARCOS', 'PIV', 'rM2', 'rM1']]],
      pos: { rM2: [[d5, [-8, 7]], [d5 + 1.4, [-9, 10]]], rM1: [[d5, [-18, 5]], [d5 + 1.4, [-16, 8]]], PIV: [[d5 + 1, [0, 22]], [d5 + 2.6, [-1, 23]]] },
      carry: [[d5, d5 + .9, 'MARCOS'], [d5 + 1.7, 99, 'PIV']],
      ball: [[d5 + .9, '@MARCOS'], [d5 + 1.7, '@PIV']],
      arrows: [[d5 + .7, T.TIPOS, [-9.4, 15], [-.6, 21.4]]] });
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
    S.pl.MARCOS.userData.ring.material.color.set(0xffcc00);
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [-12.2, 2.4, 16], [-13, 1.3, 27], 40], [T.PROM - .3, [-12, 2.6, 11], [-12.8, 1.3, 21], 40],              // Marcos de frente, conduciendo
      [T.PROM + .4, [-12, 28, 50], [-12, 0, 14], 52], [T.F1 - .05, [-12, 32, 52], [-12, 0, 16], 52],
      [T.F1, [-12, 30, 52], [-10, 0, 24], 50], [T.F1C + 1.6, [-14, 32, 46], [-15, 0, 16], 54], [T.F1D - .05, [-16, 34, 42], [-17, 0, 12], 56],   // 1 · con balón
      [T.F1D, [-22, 24, 42], [-5, 0, 24], 56], [T.F2 - .05, [-22, 24, 43], [-5, 0, 25], 56],                               // 1 · de primera
      [T.F2, [-20, 30, 14], [-20, 0, -16], 56], [T.F2C - .05, [-20, 30, 12], [-20, 0, -18], 56],                            // 2 · triángulo
      [T.F2C, [-14, 26, 2], [-18, 0, -26], 56], [T.CREES - .05, [-12, 26, -2], [-16, 0, -30], 56],
      [T.CREES, [-4, 9, -24], [-6, 0, -42], 46], [T.REAL - .05, [-4, 9, -25], [-6, 0, -42], 46],                              // giro: esperando, marcado
      [T.REAL, [-24, 30, -6], [-12, 0, -34], 54], [T.F3 - .05, [-22, 30, -10], [-10, 0, -38], 54],                            // giro: llega desde atrás
      [T.F3, [-12, 16, -6], [-24, 0, -21], 50], [T.F3C - .05, [-12, 16, -7], [-24, 0, -20], 50],                               // 3 · cerca, presiona
      [T.F3C, [-15, 48, 6], [-15, 0, -5], 62], [T.F4 - .05, [-14, 48, 12], [-14, 0, 0], 62],                                   // 3 · vuelve por dentro
      [T.F4, [-2, 30, 50], [-2, 0, 20], 54], [T.F4D - .05, [-4, 30, 48], [-6, 0, 18], 54],                                     // 4 · línea de tres, sale
      [T.F4D, [4, 40, 54], [4, 0, 20], 62], [T.F5 - .05, [4, 40, 54], [4, 0, 21], 62],                                         // 4 · se cierra
      [T.F5, [-14, 16, 34], [-6, 0, 16], 50], [T.F5B + .6, [-14, 20, 30], [-12, 0, 10], 52], [T.F5C, [-14, 34, 22], [-16, 0, -6], 58], [T.F5D - .05, [-14, 34, 12], [-18, 0, -14], 58],
      [T.F5D, [-20, 18, 32], [-5, 0, 16], 52], [T.TIPOS - .05, [-20, 18, 31], [-5, 0, 16], 52],
      [T.TIPOS, [-13, 2.3, 30.4], [-13, 3.3, 37], 42], [T.EXIGE - .05, [-15.8, 2.4, 31.2], [-13, 3.3, 37], 42],             // tipos: Marcos abajo del todo
      [T.EXIGE, [-10.6, 2.0, 29.6], [-13, 4.3, 37], 40], [T.PREG - .05, [-11.2, 2.0, 30.4], [-13, 4.3, 37], 38],           // la carta
      [T.PREG, [-11.2, 2.0, 30.4], [-13, 4.3, 37], 38], [T.NEXT - .05, [-11.6, 2.0, 30.8], [-13, 4.3, 37], 38],
      [T.NEXT, [-8, 10, 40], [2, 0, 20], 48], [T.END + 4, [-6, 12, 34], [2, 0, 12], 48],                                    // pregunta y el siguiente
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    const solo = t >= T.TIPOS;                                         // de los tipos en adelante, solo Marcos (y el 10 al final)
    const bp = ballAt(ph, Math.min(t, T.TIPOS - .01));
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    const ballRaw = tt => ballAt(ph, Math.max(ph.t0, Math.min(tt, phEnd - .01, T.TIPOS - .01)));
    for (const [n, p] of Object.entries(S.pl)) {
      const keyed = (ph.pos && ph.pos[n]) || (ph.carry || []).some(c => c[2] === n);
      const fn = tt => { tt = Math.max(ph.t0, Math.min(tt, phEnd - .01)); const q = posOf(ph, n, tt); if (keyed) return q;
        const b = ballRaw(tt); return [q[0] + clamp((b[0] - q[0]) * .07, -1.6, 1.6), q[1] + clamp((b[1] - q[1]) * .04, -1.0, 1.0)]; };
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      const vis = !solo || (n === 'MARCOS' && t < T.NEXT) || (n === 'I10' && t >= T.NEXT);
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      p.rotation.y = heading(fn, t, [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      const still = g.sp < .5;
      if (solo && n === 'MARCOS') {                                      // tipos y carta: Marcos posando
        p.position.set(-13, 0, 37); p.rotation.y = Math.PI; q.run = 0;
        if (t >= T.TIP1 && t < T.TIP2) q.kick = clamp(Math.sin((t - T.TIP1) * 3) * .5 + .5);
        if (t >= T.TIP2 && t < T.TIP3) { q.run = .7; p.position.z = 37 - ((t - T.TIP2) % 1.6) * .8; }
        if (t >= T.TIP3 && t < T.EXIGE) { q.armsUp = .35; q.mood = .2; }
        if (t >= T.EXIGE) q.mood = .6;
        if (t >= T.PREG) { p.position.set(-13, 0, 37); q.mood = .6; }
      }
      if (n === 'I10' && t >= T.NEXT) { const u = clamp((t - T.NEXT) / 7); p.position.set(2, 0, 26 - 14 * u); p.rotation.y = Math.PI; q.run = .5; }
      pose(p, q);
      if (still && !solo) idle(p, t, n.length * 1.7, Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      const on = focus.includes(n) || t < T.F1 && n === 'MARCOS';
      tint(p, solo ? 0 : (on ? 0 : .78));
      if (on && !solo) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.35 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    S.ball.visible = !solo; rollBall(S.ball, bp[0], bp[1], .25 + bp[2], .24);
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && !solo) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
