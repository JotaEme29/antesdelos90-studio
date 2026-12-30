// Las posiciones · Ep. 5 · El mediapunta (3D, motor v3 y movimiento fluido v3.1). Modelo: queue/2026-12-28-posiciones-ep04-interior.
// Bruno, el 10 del equipo de Toni (azul), es el mediapunta de un 1-4-2-3-1: detrás, Álex (6) y Marcos (8); en las bandas, Nico (11)
// y el 7; delante, el 9. T = tiempos de la voz (los calcula render.py).
// Campo: centro en el origen; los azules defienden z = +52.5 y atacan hacia z negativo (su izquierda es x negativa).
// Cada momento empieza ya en movimiento y se parte en tramos con corte de cámara; solo van en color los que cuentan y hay una sola
// flecha cada vez. Decisión del 28-12: los tres tipos van DENTRO del quinto momento, con el juego en marcha (sin bloque aparte).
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
    // 0 · gancho: Bruno conduce hacia la cámara desde el primer fotograma, con un rival detrás; se la da a Leo y se va al hueco
    P.push({ t0: 0, base: { ...B1, ...R1 }, focus: [[0, ['BRUNO']]],
      pos: { BRUNO: [[0, [2, 20]], [T.LOOP + .8, [3.6, 11]], [T.F1, [4, 9]]], rM2: [[0, [-1, 24]], [T.LOOP + .8, [1, 15]], [T.F1, [-4, 14]]] },
      carry: [[0, T.LOOP + .8, 'BRUNO'], [T.LOOP + 2.2, 99, 'LEO']], ball: [[T.LOOP + .8, '@BRUNO'], [T.LOOP + 2.2, '@LEO']] });
    // 1 · con balón: a la espalda de los medios rivales, delante de su defensa; nadie sabe quién lo marca; Leo lo encuentra libre
    const f1 = T.F1, b1 = T.F1B, c1 = T.F1C, d1 = T.F1D;
    P.push({ t0: f1, base: { ...B1, ...R1 }, focus: [[f1, ['BRUNO', 'LEO']], [b1, ['BRUNO', 'rM2', 'rM3', 'rD3']], [d1, ['BRUNO', 'LEO', 'rM3', 'rD3']]],
      pos: { BRUNO: [[b1 + .2, [4, 9]], [b1 + 2.6, [1, 3]], [d1 + 1.4, [1, 3]], [d1 + 3.6, [0, -3]]],
        rM3: [[c1, [7, 14]], [c1 + 1, [5.6, 12.2]], [c1 + 1.8, [6.4, 13]]], rD3: [[c1 + .2, [7, -10]], [c1 + 1.2, [4.8, -7]], [c1 + 2, [6, -8.6]]] },
      carry: [[f1, d1 + .2, 'LEO'], [d1 + 1.4, 99, 'BRUNO']],
      ball: [[d1 + .2, '@LEO'], [d1 + 1.4, '@BRUNO']],
      arrows: [[d1, d1 + 1.5, [-10, 34.6], [.8, 4.6]], [d1 + 1.6, T.F1E, [1, 2], [0, -4.5]]] });
    // 1b · si lo presionan por detrás: de primera a Marcos y se vuelve a ofrecer (y Marcos se la vuelve a dar: «Sígueme»)
    const e1 = T.F1E, s1 = T.SIG;
    const B1b = { ...B1, BRUNO: [1, 3], MARCOS: [7, 20] }, R1b = { ...R1, rD2: [-3, -6], rD3: [6, -8.6] };
    P.push({ t0: e1, base: { ...B1b, ...R1b }, focus: [[e1, ['BRUNO', 'rD2', 'LEO', 'MARCOS']], [s1, ['BRUNO', 'MARCOS']]],
      pos: { rD2: [[e1 + .2, [-3, -6]], [e1 + 1.5, [.4, 1.3]], [e1 + 3, [-.6, .2]]],
        BRUNO: [[e1 + 1.6, [1, 3]], [e1 + 3.8, [-6, -1]], [s1 + 3, [-6, -1.5]], [T.F2, [-7, -5]]],
        MARCOS: [[e1 + 2.4, [7, 20]], [s1 + 2, [5.6, 15]]] },
      carry: [[e1, e1 + .3, 'LEO'], [e1 + 2.4, s1 + 2, 'MARCOS'], [s1 + 3.1, 99, 'BRUNO']],
      ball: [[e1 + .3, '@LEO'], [e1 + 1.4, '@BRUNO'], [e1 + 1.5, '@BRUNO'], [e1 + 2.4, '@MARCOS'], [s1 + 2, '@MARCOS'], [s1 + 3.1, '@BRUNO']],
      arrows: [[e1 + 1.3, e1 + 2.6, [1, 3.6], [6.6, 18.8]], [e1 + 2.6, s1 + 1.8, [1, 2], [-5.4, -.6]], [s1 + 1.8, T.F2, [5.4, 14], [-5.4, .4]]] });
    // 2 · en ataque: entre líneas, último pase a Nico que entra al espacio
    const f2 = T.F2, b2 = T.F2B, c2 = T.F2C;
    const B2 = { GK: [0, 30], LEO: [-9, 12], CB5: [9, 12], HUGO: [-25, -12], RB: [25, -12], PIV: [-4, -6], MARCOS: [8, -16], NICO: [-27, -30], RW: [26, -30], BRUNO: [-3, -27], N9: [1, -37] };
    const R2 = { rGK: [0, -50], rD1: [-19, -40], rD2: [-6, -42], rD3: [6, -42], rD4: [19, -40], rM1: [-19, -24], rM2: [-7, -25], rM3: [6, -25], rM4: [19, -24], rF1: [-4, -6], rF2: [6, -8] };
    P.push({ t0: f2, base: { ...B2, ...R2 }, focus: [[f2, ['BRUNO', 'MARCOS']], [b2, ['BRUNO', 'NICO', 'rD1', 'N9']]],
      pos: { BRUNO: [[f2, [-3, -27]], [f2 + 1.4, [-1, -31]], [b2 + 2.2, [-1.5, -32.5]]],
        MARCOS: [[f2, [8, -15]], [f2 + .6, [8, -16.5]]],
        NICO: [[b2 + .4, [-27, -30]], [b2 + 3.2, [-16, -46]], [c2, [-13, -48.5]]], rD1: [[b2 + .8, [-19, -40]], [b2 + 3.4, [-17.5, -44]]] },
      carry: [[f2, f2 + .6, 'MARCOS'], [f2 + 1.5, b2 + 2.2, 'BRUNO'], [b2 + 3.2, 99, 'NICO']],
      ball: [[f2 + .6, '@MARCOS'], [f2 + 1.5, '@BRUNO'], [b2 + 2.2, '@BRUNO'], [b2 + 3.2, '@NICO']],
      arrows: [[b2 + .3, b2 + 2.2, [-26, -31], [-16.5, -44.5]], [b2 + 2.2, c2, [-1.5, -33.6], [-15, -45.6]]] });
    // 2b · el 9 arrastra a un central y Bruno ataca ese hueco y dispara
    const B2b = { ...B2, BRUNO: [-1, -30], N9: [1, -38], RW: [22, -34], NICO: [-24, -34], MARCOS: [10, -24] }, R2b = { ...R2, rM4: [18, -30] };
    P.push({ t0: c2, base: { ...B2b, ...R2b }, focus: [[c2, ['N9', 'rD3', 'BRUNO']], [c2 + 1.8, ['BRUNO', 'RW', 'rD2', 'rD3']]],
      pos: { N9: [[c2 + .2, [1, -38]], [c2 + 1.8, [9, -35]]], rD3: [[c2 + .4, [6, -42]], [c2 + 2, [10, -38]]],
        BRUNO: [[c2 + .8, [-1, -30]], [c2 + 2.8, [1, -40]], [c2 + 3.3, [1.2, -41]]] },
      carry: [[c2, c2 + 1.9, 'RW'], [c2 + 2.8, c2 + 3.1, 'BRUNO']],
      ball: [[c2 + 1.9, '@RW'], [c2 + 2.8, '@BRUNO'], [c2 + 3.1, '@BRUNO'], [c2 + 3.9, -3, -52.5, 1.2], [T.F3, -3, -52.3, 0]],
      arrows: [[c2 + .2, c2 + 1.8, [1.5, -37.6], [8.4, -35.2]], [c2 + 1.8, c2 + 3.1, [-1, -31], [1, -39]], [c2 + 3.1, T.F3, [1, -41.4], [-2.6, -51]]] });
    // 3 · al perder: no se lamenta; presiona al que roba y le tapa el pase hacia delante
    const f3 = T.F3, b3 = T.F3B;
    const B3 = { ...B2, BRUNO: [0, -27], N9: [4, -36], NICO: [-24, -32], RW: [22, -32], MARCOS: [8, -17], PIV: [-4, -9] }, R3 = { ...R2, rM2: [-3, -29.5] };
    P.push({ t0: f3, base: { ...B3, ...R3 }, focus: [[f3, ['BRUNO', 'rM2']], [b3, ['BRUNO', 'rM2', 'rF1']]],
      pos: { BRUNO: [[f3, [0, -26]], [f3 + .8, [0, -26.8]], [b3 + .2, [0, -26.6]], [b3 + 1.8, [-3.4, -20.6]], [T.F4, [-3.6, -20]]],
        rM2: [[f3 + .2, [-3, -29.5]], [f3 + .8, [-1, -27.9]], [b3 + .4, [-2, -24.4]], [b3 + 2.6, [-4, -22.6]]] },
      carry: [[f3, f3 + .8, 'BRUNO'], [f3 + .8, b3 + 3.2, 'rM2'], [b3 + 4.4, 99, 'rD2']],
      ball: [[b3 + 3.2, '@rM2'], [b3 + 4.4, '@rD2']],
      arrows: [[b3 + .2, b3 + 1.8, [0, -26], [-3.2, -21.4]]] });
    // 4 · en defensa: el rival sale jugando; «crees que el diez no defiende» (Bruno de paseo, el pivote recibe y se gira)
    const f4 = T.F4, cr = T.CREES, re = T.REAL, si = T.SINO;
    const B4 = { GK: [0, 42], HUGO: [-22, 0], LEO: [-8, 6], CB5: [8, 6], RB: [22, 0], PIV: [-5, -12], MARCOS: [6, -12], NICO: [-20, -24], RW: [20, -24], BRUNO: [0, -26], N9: [3, -34] };
    const R4 = { rGK: [0, -50], rD2: [-9, -41], rD3: [9, -41], rD1: [-26, -33], rD4: [26, -33], rM3: [1, -30], rM2: [-10, -18], rM1: [-24, -14], rM4: [24, -14], rF1: [-5, -2], rF2: [6, -4] };
    P.push({ t0: f4, base: { ...B4, ...R4 }, focus: [[f4, ['rD3', 'rD2', 'N9', 'BRUNO']]],
      pos: { N9: [[f4 + .4, [3, -34]], [f4 + 1.2, [1, -35]]] },
      carry: [[f4, f4 + .3, 'rD3'], [f4 + 1.3, 99, 'rD2']], ball: [[f4 + .3, '@rD3'], [f4 + 1.3, '@rD2']] });
    const B4c = { ...B4, BRUNO: [6, -24], N9: [1, -35] };
    P.push({ t0: cr, base: { ...B4c, ...R4 }, focus: [[cr, ['BRUNO', 'rM3', 'rD2']]],
      pos: { BRUNO: [[cr, [5, -25]], [cr + 2.2, [8, -21]]], rM3: [[cr + 1.8, [1, -30]], [re, [1.4, -26]]] },
      carry: [[cr, cr + .8, 'rD2'], [cr + 1.8, 99, 'rM3']], ball: [[cr + .8, '@rD2'], [cr + 1.8, '@rM3']],
      arrows: [[cr + .6, re, [-8.4, -40], [.4, -31]]] });
    // «en realidad, se pone delante del pivote rival»: el 9 va al central, Bruno a la línea entre el balón y el pivote
    P.push({ t0: re, base: { ...B4, ...R4 }, focus: [[re, ['BRUNO', 'rM3', 'rD2', 'N9']]],
      pos: { N9: [[re + .3, [3, -34]], [re + 2.4, [-5, -38]]], BRUNO: [[re + .3, [3, -26]], [re + 2.4, [-2, -33]]], rD2: [[re, [-9, -41]], [re + 2.4, [-9, -40]]] },
      carry: [[re, 99, 'rD2']], ball: [[0, 0, 0, 0]],
      arrows: [[re + .3, si, [3, -26.6], [-1.6, -32]]] });
    // si el pivote no recibe, el rival tiene que salir por fuera; el 9 y el 10, primeros defensas
    const B4s = { ...B4, BRUNO: [-2, -33], N9: [-5, -38] }, R4s = { ...R4, rD2: [-9, -40] };
    P.push({ t0: si, base: { ...B4s, ...R4s }, focus: [[si, ['rD2', 'rD1', 'BRUNO', 'rM3']], [T.PRIM, ['BRUNO', 'N9']]],
      pos: { NICO: [[si + 1, [-20, -24]], [si + 3.2, [-23.5, -29]]], BRUNO: [[si, [-2, -33]], [si + 2, [-3, -33.5]]], N9: [[si + .8, [-5, -38]], [si + 2.4, [-7, -36]]] },
      carry: [[si, si + .6, 'rD2'], [si + 1.8, 99, 'rD1']], ball: [[si + .6, '@rD2'], [si + 1.8, '@rD1']],
      arrows: [[si + .4, T.PRIM, [-9, -39.4], [-25, -33.2]]] });
    // 5 · al recuperar: Marcos roba, Bruno se ofrece, se gira y la mete al espacio a Nico
    const f5 = T.F5, b5 = T.F5B, c5 = T.F5C;
    const B5 = { GK: [0, 44], HUGO: [-22, 10], LEO: [-8, 18], CB5: [8, 18], RB: [22, 10], PIV: [-5, 10], MARCOS: [-4, 6], NICO: [-22, -4], RW: [22, -4], BRUNO: [5, -1], N9: [0, -12] };
    const R5 = { rGK: [0, -50], rD1: [-20, -18], rD2: [-7, -21], rD3: [7, -21], rD4: [20, -18], rM1: [-18, 8], rM2: [-3, 3], rM3: [5, 9], rM4: [18, 8], rF1: [-4, 20], rF2: [6, 22] };
    P.push({ t0: f5, base: { ...B5, ...R5 }, focus: [[f5, ['MARCOS', 'rM2', 'BRUNO']], [b5, ['BRUNO', 'NICO', 'rD1', 'N9']]],
      pos: { rM2: [[f5, [-3, 3.5]], [f5 + .6, [-3.6, 5]], [f5 + 1.6, [-2, 7]]], MARCOS: [[f5, [-4.5, 7.5]], [f5 + .6, [-4, 6]]],
        BRUNO: [[f5 + .3, [5, -1]], [f5 + 1.8, [2, -4]], [b5 + .2, [2, -4]], [b5 + 1.6, [1, -8]]],
        NICO: [[b5 + .4, [-22, -4]], [b5 + 3.2, [-25, -27]], [c5, [-25.5, -30]]], rD1: [[b5 + .8, [-20, -18]], [b5 + 3.4, [-22, -24]]],
        N9: [[b5 + .4, [0, -12]], [b5 + 3.2, [-3, -22]]] },
      carry: [[f5, f5 + .6, 'rM2'], [f5 + .6, f5 + 1.3, 'MARCOS'], [f5 + 2.0, b5 + 1.6, 'BRUNO'], [b5 + 2.8, 99, 'NICO']],
      ball: [[f5 + 1.3, '@MARCOS'], [f5 + 2.0, '@BRUNO'], [b5 + 1.6, '@BRUNO'], [b5 + 2.8, '@NICO']],
      arrows: [[f5 + 1.1, b5 + .6, [-3.4, 4.4], [1.6, -2.6]], [b5 + 1.0, c5, [1, -9], [-23.6, -25.4]]] });
    // 5b · si no hay espacio: la protege y el equipo sube; y con el juego en marcha, los tres tipos (decisión del 28-12)
    const B5c = { GK: [0, 44], HUGO: [-22, 12], LEO: [-8, 22], CB5: [8, 22], RB: [22, 12], PIV: [4, 6], MARCOS: [-4, 4], NICO: [-24, -14], RW: [24, -14], BRUNO: [0, -10], N9: [0, -22] };
    const R5c = { rGK: [0, -50], rD1: [-18, -26], rD2: [-6, -27], rD3: [6, -27], rD4: [18, -26], rM1: [-16, -14], rM2: [-5, -15], rM3: [6, -15], rM4: [17, -14], rF1: [-3, -2], rF2: [5, -3] };
    const tp = T.TIPOS, t1 = T.TIP1, t2 = T.TIP2, t3 = T.TIP3, ex = T.EXIGE;
    P.push({ t0: c5, base: { ...B5c, ...R5c }, focus: [[c5, ['BRUNO', 'rM2', 'MARCOS', 'PIV']], [tp, ['BRUNO', 'MARCOS']]],
      pos: { rM2: [[c5, [-5, -15]], [c5 + 1.6, [-1.6, -12.2]], [tp + .6, [-2, -11]], [t1 + 1.5, [-4, -14]]],
        BRUNO: [[c5, [0, -10]], [c5 + 2.4, [.6, -8]], [tp + .5, [.6, -8]], [t1 + 1.2, [-1, -19]], [t2 + 2, [-2, -22]], [t3 + 2, [-6, -21]], [ex, [-7, -22]]],
        MARCOS: [[c5 + .4, [-4, 4]], [c5 + 3.4, [-5, -4]]], PIV: [[c5 + .4, [4, 6]], [c5 + 3.4, [4, -2]]],
        HUGO: [[c5 + .6, [-22, 12]], [c5 + 3.6, [-24, 0]]], RB: [[c5 + .6, [22, 12]], [c5 + 3.6, [24, 0]]],
        LEO: [[c5 + .6, [-8, 22]], [c5 + 3.6, [-9, 10]]], CB5: [[c5 + .6, [8, 22]], [c5 + 3.6, [9, 10]]],
        rM3: [[t1 + .6, [6, -15]], [t2 + 1, [3, -19]]], rD2: [[t2, [-6, -27]], [t2 + 1.6, [-4, -24]]], NICO: [[t2, [-24, -14]], [t3 + 1.6, [-20, -30]]] },
      carry: [[c5, tp + .5, 'BRUNO'], [tp + 1.3, t1 + 1, 'MARCOS'], [t1 + 2.2, t3 + 1.4, 'BRUNO'], [t3 + 2.6, 99, 'NICO']],
      ball: [[tp + .5, '@BRUNO'], [tp + 1.3, '@MARCOS'], [t1 + 1, '@MARCOS'], [t1 + 2.2, '@BRUNO'], [t3 + 1.4, '@BRUNO'], [t3 + 2.6, '@NICO']],
      arrows: [[c5 + .4, tp, [-4, 3], [-5, -3]]] });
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
    S.pl.BRUNO.userData.ring.material.color.set(0xffcc00);
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [2.6, 2.4, 11], [2, 1.3, 20], 40], [T.PROM - .3, [3.2, 2.5, 9], [2.6, 1.3, 17], 40],                       // Bruno de frente, conduciendo
      [T.PROM + .4, [4, 18, 26], [2, 0, 9], 50], [T.F1 - .05, [5, 20, 24], [2, 0, 6], 50],
      [T.F1, [7, 19, 22], [2, 0, 4], 50], [T.F1D - .05, [6, 20, 20], [2, 0, 2], 52],                                   // 1 · entre líneas
      [T.F1D, [-12, 24, 42], [-3, 0, 12], 46], [T.F1E - .05, [-10, 22, 28], [-1, 0, 2], 48],                             // 1 · libre, se gira
      [T.F1E, [-14, 22, 22], [2, 0, 7], 50], [T.SIG - .05, [-14, 23, 20], [1, 0, 6], 50],                               // 1 · de primera
      [T.SIG, [-8, 22, 26], [-1, 0, 6], 52], [T.F2 - .05, [-8, 24, 20], [-4, 0, -1], 52],
      [T.F2, [2, 30, 0], [-5, 0, -32], 56], [T.F2C - .05, [-4, 30, -4], [-8, 0, -36], 56],                             // 2 · último pase
      [T.F2C, [16, 24, -14], [2, 0, -40], 54], [T.F3 - .05, [14, 22, -18], [0, 0, -44], 54],                            // 2 · ataca el hueco
      [T.F3, [9, 16, -10], [-1, 0, -25], 50], [T.F4 - .05, [9, 16, -8], [-2, 0, -23], 50],                              // 3 · presiona
      [T.F4, [0, 40, -4], [0, 0, -31], 58], [T.CREES - .05, [0, 40, -6], [0, 0, -31], 58],                              // 4 · el rival sale
      [T.CREES, [12, 22, -10], [3, 0, -28], 54], [T.REAL - .05, [12, 22, -10], [3, 0, -27], 54],                         // giro: de paseo
      [T.REAL, [8, 26, -12], [-3, 0, -33], 54], [T.SINO - .05, [7, 26, -12], [-3, 0, -33], 54],                         // giro: delante del pivote
      [T.SINO, [0, 40, -8], [-10, 0, -32], 60], [T.PRIM - .05, [-2, 40, -8], [-12, 0, -32], 60],
      [T.PRIM, [7, 13, -17], [-4, 0, -36], 50], [T.F5 - .05, [6, 13, -18], [-4, 0, -36], 50],                          // el 9 y el 10, de espaldas
      [T.F5, [12, 20, 18], [0, 0, 0], 52], [T.F5B + .6, [10, 24, 14], [-4, 0, -6], 54], [T.F5C - .05, [2, 32, 10], [-10, 0, -14], 58],   // 5 · al espacio
      [T.F5C, [12, 18, 6], [0, 0, -8], 52], [T.TIPOS - .05, [12, 18, 4], [0, 0, -10], 52],                              // 5 · la protege
      [T.TIPOS, [6, 30, 22], [0, 0, -18], 54], [T.EXIGE - .05, [4, 30, 16], [-3, 0, -24], 54],                         // tipos, con el juego en marcha
      [T.EXIGE, [2.4, 2.0, 22.6], [0, 4.3, 30], 40], [T.PREG - .05, [1.8, 2.0, 23.4], [0, 4.3, 30], 38],                // la carta
      [T.PREG, [1.8, 2.0, 23.4], [0, 4.3, 30], 38], [T.NEXT - .05, [1.4, 2.0, 23.8], [0, 4.3, 30], 38],
      [T.NEXT, [-8, 10, 40], [2, 0, 20], 48], [T.END + 4, [-6, 12, 34], [2, 0, 12], 48],                                    // el siguiente: el extremo
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    const solo = t >= T.EXIGE;                                         // de la carta en adelante, solo Bruno (y Nico, el extremo, al final)
    const bp = ballAt(ph, Math.min(t, T.EXIGE - .01));
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    const ballRaw = tt => ballAt(ph, Math.max(ph.t0, Math.min(tt, phEnd - .01, T.EXIGE - .01)));
    for (const [n, p] of Object.entries(S.pl)) {
      const keyed = (ph.pos && ph.pos[n]) || (ph.carry || []).some(c => c[2] === n);
      const fn = tt => { tt = Math.max(ph.t0, Math.min(tt, phEnd - .01)); const q = posOf(ph, n, tt); if (keyed) return q;
        const b = ballRaw(tt); return [q[0] + clamp((b[0] - q[0]) * .07, -1.6, 1.6), q[1] + clamp((b[1] - q[1]) * .04, -1.0, 1.0)]; };
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      const vis = !solo || (n === 'BRUNO' && t < T.NEXT) || (n === 'NICO' && t >= T.NEXT);
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      p.rotation.y = heading(fn, t, [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      const still = g.sp < .5;
      if (solo && n === 'BRUNO') {                                       // carta: Bruno posando
        p.position.set(0, 0, 30); p.rotation.y = Math.PI; q.run = 0; q.mood = .6;
        if (t >= T.FIS && t < T.TEC) { q.run = .7; p.position.z = 30 - ((t - T.FIS) % 1.6) * .8; }
        if (t >= T.TEC && t < T.TAC) q.kick = clamp(Math.sin((t - T.TEC) * 3) * .5 + .5);
        if (t >= T.PREG) { p.position.set(0, 0, 30); q.armsUp = .35; }
      }
      if (n === 'NICO' && t >= T.NEXT) { const u = clamp((t - T.NEXT) / 7); p.position.set(2, 0, 26 - 14 * u); p.rotation.y = Math.PI; q.run = .5; }
      pose(p, q);
      if (still && !solo) idle(p, t, n.length * 1.7, Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      const on = focus.includes(n) || t < T.F1 && n === 'BRUNO';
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
