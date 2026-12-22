// Las posiciones · Ep. 3 · El pivote (3D). Álex, el 6 del equipo de Toni (azul), es el pivote de un 1-4-3-3.
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; los azules defienden z = +52.5 y atacan hacia z
// negativo (su izquierda es x negativa). El delantero rival que lo vigila es rF1. En cada momento solo van en color los
// jugadores que cuentan (los demás, en gris) y una sola flecha en el suelo. Base: Ep. 2 (el lateral).
(function () {
  const { ease, lerp, clamp } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_B = { GK: [0, 50], HUGO: [-27, 36], LEO: [-10, 40], CB5: [10, 40], RB: [27, 34], ALEX: [0, 30], I8: [-13, 20], I10: [12, 20], LW: [-26, 4], RW: [26, 4], N9: [0, -4] };
  const BASE_R = { rGK: [0, -50], rD1: [-20, -8], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -8], rM1: [-20, 12], rM2: [-7, 12], rM3: [7, 12], rM4: [20, 12], rF1: [-6, 24], rF2: [6, 24] };
  const NUM = { GK: 1, HUGO: 3, LEO: 4, CB5: 5, RB: 2, ALEX: 6, I8: 8, I10: 10, LW: 11, RW: 7, N9: 9, rGK: 1, rD1: 3, rD2: 4, rD3: 5, rD4: 2, rM1: 7, rM2: 8, rM3: 6, rM4: 11, rF1: 9, rF2: 10 };
  const OFF = [0, -1.1];
  const off = n => n[0] === 'r' ? [0, 1.1] : OFF;                         // el rival ataca hacia z positivo

  function makeRing(col) {
    const m = new THREE.Mesh(new THREE.RingGeometry(.75, 1.0, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .03; return m;
  }
  function makeArrow(col) {
    const g = new THREE.Group(); const piv = new THREE.Group(); g.add(piv);
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(.6, .02, 1), m); piv.add(shaft);
    const sh = new THREE.Shape(); sh.moveTo(-1.2, 0); sh.lineTo(1.2, 0); sh.lineTo(0, 2.2); sh.lineTo(-1.2, 0);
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

  // ---------------------------------------------------------------- guion de cada momento
  // pos: {nombre: [[t, [x, z]], ...]}; carry: [[t0, t1, quién lleva el balón]]; ball: [[t, x, z, altura] | [t, '@nombre']];
  // focus: [[t, [en color]], ...]; arrows: [[t0, t1, [x,z], [x,z]]] (una cada vez). Un salto de posición a t + .01 es un corte.
  function phases(T) {
    const P = [];
    const B1 = { GK: [0, 49], LEO: [-11, 40], CB5: [11, 40], HUGO: [-28, 33], RB: [28, 33], ALEX: [0, 30], I8: [-14, 21], I10: [13, 21], LW: [-27, 4], RW: [27, 4], N9: [0, -4] };
    const R1 = { rF1: [-5, 29], rF2: [9, 27], rM1: [-22, 14], rM2: [-8, 13], rM3: [6, 13], rM4: [22, 14], rD1: [-20, -8], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -8], rGK: [0, -46] };
    // 0 · gancho: Álex con el balón
    P.push({ t0: 0, base: { ...B1, ...R1 }, focus: [[0, ['ALEX']]], carry: [[0, 99, 'ALEX']], ball: [[0, 0, 0, 0]] });
    // 1 · con balón: se ofrece fuera de la sombra del 9 rival; recibe de lado. Giro: el 9 lo marca, Álex se mueve y se lo lleva → pase al interior
    const f1 = T.F1, b1 = T.F1B, c1 = T.F1C, cr = T.CREES, d1 = T.F1D;
    P.push({ t0: f1, base: { ...B1, ...R1, ALEX: [-7, 33] }, focus: [[f1, ['LEO', 'ALEX', 'rF1']], [c1, ['LEO', 'ALEX']], [cr, ['LEO', 'ALEX', 'rF1']], [d1, ['LEO', 'ALEX', 'rF1', 'I8']]],
      pos: { ALEX: [[b1 + .3, [-7, 33]], [b1 + 2.4, [1, 31]], [c1 + 1.6, [1, 31]], [c1 + 2.4, [2, 30.4]], [cr, [2, 30.4]], [cr + .01, [-4, 31]], [d1 + .2, [-4, 31]], [d1 + 2.4, [7, 27]]],
        rF1: [[cr, [-5, 29]], [cr + .01, [-4, 28.6]], [d1 + .3, [-4, 28.6]], [d1 + 2.5, [5, 25.6]]],
        I8: [[d1, [-14, 21]], [d1 + 1.6, [-11, 24]]] },
      carry: [[f1, c1 + .4, 'LEO'], [c1 + 1.4, cr, 'ALEX'], [cr + .01, d1 + 2.3, 'LEO']],
      ball: [[c1 + .4, '@LEO'], [c1 + 1.4, '@ALEX'], [cr, '@ALEX'], [cr + .01, '@LEO'], [d1 + 2.3, '@LEO'], [d1 + 3.3, -11, 22.9, 0]],
      arrows: [[b1 + .3, c1, [-7, 31.8], [0.6, 30.2]], [cr + .4, T.REAL, [-11, 38.8], [-4.4, 30]], [d1 + .2, d1 + 2.3, [-4, 30], [6.4, 26.6]], [d1 + 2.3, T.F2, [-11, 38.8], [-11, 25]]] });
    // 2 · en ataque: detrás del balón, a un pase; Hugo encerrado en la banda → se la da a Álex → cambio de juego al lateral derecho; luego vigila al 9 rival
    const f2 = T.F2, b2 = T.F2B, c2 = T.F2C, d2 = T.F2D;
    const B2 = { GK: [0, 30], LEO: [-10, 12], CB5: [10, 12], HUGO: [-29, -12], RB: [22, -8], ALEX: [-8, -2], I8: [-15, -20], I10: [10, -22], LW: [-27, -30], RW: [24, -30], N9: [0, -36] };
    const R2 = { rF1: [-2, 6], rF2: [12, -8], rM1: [-24, -6], rM2: [-14, -10], rM3: [2, -16], rM4: [18, -18], rD1: [-27, -24], rD2: [-9, -36], rD3: [7, -36], rD4: [22, -30], rGK: [0, -49] };
    P.push({ t0: f2, base: { ...B2, ...R2 }, focus: [[f2, ['HUGO', 'ALEX']], [c2, ['HUGO', 'ALEX', 'rM1', 'rD1', 'RB']], [d2, ['ALEX', 'LEO', 'CB5', 'rF1']]],
      pos: { HUGO: [[f2, [-29, -12]], [b2 + 2, [-29, -18]]], ALEX: [[b2 + .2, [-8, -2]], [b2 + 2, [-16, -8]], [c2 + 3.2, [-16, -8]], [d2, [-14, -6]], [d2 + 2.6, [-4, 1]]],
        rM1: [[c2, [-24, -6]], [c2 + 1.4, [-27, -14]]], rD1: [[c2, [-27, -24]], [c2 + 1.4, [-28, -21]]],
        RB: [[c2 + 2, [22, -8]], [c2 + 3.4, [23, -12]]], rF1: [[d2, [-2, 6]], [d2 + 2, [0, 6]]] },
      carry: [[f2, c2 + 1.6, 'HUGO'], [c2 + 2.4, c2 + 3, 'ALEX'], [c2 + 4.6, 99, 'RB']],
      ball: [[c2 + 1.6, '@HUGO'], [c2 + 2.4, '@ALEX'], [c2 + 3, '@ALEX'], [c2 + 4.6, '@RB']],
      arrows: [[b2 + .2, c2, [-8, -2.6], [-15.4, -7.6]], [c2 + .2, c2 + 1.6, [-27, -14], [-17, -9]], [c2 + 2.8, d2, [-15, -9], [22, -12]], [d2 + .3, T.F3, [-13, -5.4], [-4.6, .4]]] });
    // 3 · al perder: cerca → presiona en el momento al que roba; lejos → no se lanza, se coloca delante de los centrales y tapa el pase al 9
    const f3 = T.F3, b3 = T.F3B, c3 = T.F3C, d3 = T.F3D;
    const B3 = { ...B2, HUGO: [-27, -20], ALEX: [-12, -10], I8: [-15, -18], LEO: [-10, 14], CB5: [10, 14], RB: [26, -14] };
    const R3 = { ...R2, rM2: [-12, -14], rF1: [0, 10], rM3: [6, -20] };
    P.push({ t0: f3, base: { ...B3, ...R3 }, focus: [[f3, ['I8', 'rM2', 'ALEX']], [c3, ['rM3', 'ALEX', 'rF1']], [d3, ['rM3', 'ALEX', 'rF1', 'LEO', 'CB5']]],
      pos: { rM2: [[f3 + .4, [-12, -14]], [f3 + 1.2, [-14, -17]], [b3, [-14, -17]], [b3 + .8, [-12.6, -14.6]], [c3, [-12.6, -14.6]], [c3 + .01, [-12, -14]]],
        ALEX: [[b3 + .1, [-12, -10]], [b3 + 1.2, [-12.6, -13.2]], [c3, [-12.6, -13.2]], [c3 + .01, [-2, -6]], [c3 + 1, [-2, -6]], [d3 + 2.2, [1, 6]]],
        I8: [[c3, [-15, -18]], [c3 + .01, [-15, -18]]], rM3: [[c3, [6, -20]], [c3 + .01, [6, -20]], [c3 + 2.4, [5, -12]], [d3 + 2.6, [4, -6]]],
        LEO: [[d3, [-10, 14]], [d3 + 2.4, [-7, 18]]], CB5: [[d3, [10, 14]], [d3 + 2.4, [7, 18]]], rF1: [[d3, [0, 10]], [d3 + 2.4, [1, 16]]] },
      carry: [[f3, f3 + 1, 'I8'], [f3 + 1, c3, 'rM2'], [c3 + .01, 99, 'rM3']], ball: [[0, 0, 0, 0]],
      arrows: [[b3 + .2, c3, [-12, -10.4], [-12.4, -13]], [d3 + .2, T.F4, [-1.6, -5], [.8, 5]]] });
    // 4 · en defensa: delante de los centrales; balón a la banda → se mueve hacia ese lado sin dejar el centro; sale Leo → Álex baja a su sitio
    const f4 = T.F4, b4 = T.F4B, c4 = T.F4C, d4 = T.F4D;
    const B4 = { GK: [0, 49], HUGO: [-22, 37], LEO: [-8, 40], CB5: [8, 40], RB: [22, 37], ALEX: [0, 32], I8: [-12, 24], I10: [12, 24], LW: [-22, 16], RW: [22, 16], N9: [0, 6] };
    const R4 = { rM2: [-6, 14], rF2: [6, 26], rF1: [-4, 30], rM1: [-24, 16], rM3: [6, 12], rM4: [22, 16], rD1: [-20, -6], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -6], rGK: [0, -46] };
    P.push({ t0: f4, base: { ...B4, ...R4 }, focus: [[f4, ['ALEX', 'LEO', 'CB5', 'rF2']], [c4, ['ALEX', 'rM1', 'rF2', 'LEO']], [d4, ['ALEX', 'LEO', 'rF1']]],
      pos: { ALEX: [[b4 + .2, [0, 32]], [b4 + 1.6, [3, 30]], [c4 + .8, [3, 30]], [c4 + 3, [-6, 31]], [d4 + 1.4, [-6, 31]], [d4 + 3.2, [-8, 38]]],
        rF2: [[b4, [6, 26]], [b4 + 1.4, [4, 28]], [c4 + .8, [4, 28]], [c4 + 3, [-2, 28]]],
        rM1: [[c4 + .6, [-24, 16]], [c4 + 2.4, [-26, 22]]], HUGO: [[c4 + 1, [-22, 37]], [c4 + 3, [-24, 31]]], I8: [[c4 + 1, [-12, 24]], [c4 + 3, [-18, 24]]],
        LEO: [[c4 + 1, [-8, 40]], [c4 + 3, [-10, 40]], [d4 + .2, [-10, 40]], [d4 + 1.8, [-8, 32]]], CB5: [[c4 + 1, [8, 40]], [c4 + 3, [4, 40]]],
        I10: [[c4 + 1, [12, 24]], [c4 + 3, [6, 24]]], RB: [[c4 + 1, [22, 37]], [c4 + 3, [16, 38]]],
        rF1: [[d4, [-4, 30]], [d4 + 1.6, [-8, 30]]] },
      carry: [[f4, c4 + .4, 'rM2'], [c4 + 1.6, 99, 'rM1']], ball: [[c4 + .4, '@rM2'], [c4 + 1.6, '@rM1']],
      arrows: [[b4 + .2, c4, [0, 31.4], [2.6, 30.4]], [c4 + .8, d4, [2, 30.4], [-5.4, 31]], [d4 + 1.4, T.F5, [-6, 31.6], [-7.8, 37.4]]] });
    // 5 · al recuperar: corta un pase y mira hacia delante → pase rápido al extremo que arranca; si lo presionan, asegura con el central
    const f5 = T.F5, b5 = T.F5B, c5 = T.F5C;
    const B5 = { ...B4, ALEX: [-5, 30], LW: [-22, 14], I8: [-14, 22], N9: [-2, 4] };
    const R5 = { ...R4, rM2: [-10, 16], rF2: [4, 27], rD1: [-18, -2], rM1: [-25, 20], rD2: [-6, -4] };
    P.push({ t0: f5, base: { ...B5, ...R5 }, focus: [[f5, ['ALEX', 'rM2', 'rF2']], [b5, ['ALEX', 'LW', 'rD1']], [c5, ['ALEX', 'rM2', 'CB5']]],
      pos: { ALEX: [[f5 + .4, [-5, 30]], [f5 + 1.2, [-3, 28]], [c5, [-3, 28]], [c5 + .01, [-3, 28]]],
        LW: [[b5 + .6, [-22, 14]], [b5 + 3.4, [-27, -6]], [c5, [-27, -6]], [c5 + .01, [-22, 14]]], rD1: [[b5 + .8, [-18, -2]], [b5 + 3.4, [-21, -8]], [c5, [-21, -8]], [c5 + .01, [-18, -2]]],
        rM2: [[c5, [-10, 16]], [c5 + .01, [-8, 20]], [c5 + 1.6, [-4, 25]]] },
      carry: [[b5 + 1, b5 + 1.1, 'ALEX'], [c5 + .01, c5 + 2, 'ALEX']],
      ball: [[f5, -10, 15, 0], [f5 + 1.3, '@ALEX'], [b5 + 1.1, '@ALEX'], [b5 + 3.2, -26.6, -5, 3], [c5, -26.6, -5.2, 0], [c5 + .01, '@ALEX'], [c5 + 2, '@ALEX'], [c5 + 3, 8, 38.9, 0]],
      arrows: [[b5 + .6, c5, [-3, 26.6], [-26, -3]], [c5 + 1.8, T.TIPOS, [-2, 27.6], [7, 38]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_B[name] || BASE_R[name];
    if (!keys) return b;
    if (t <= keys[0][0]) return keys[0][1];
    return track(keys, t);
  }
  function keyPos(ph, k) { if (typeof k[1] === 'string') { const n = k[1].slice(1), p = posOf(ph, n, k[0]), o = off(n); return [p[0] + o[0], p[1] + o[1], 0]; } return [k[1], k[2], k[3]]; }
  function ballAt(ph, t) {
    for (const c of ph.carry || []) if (t >= c[0] && t < c[1]) { const p = posOf(ph, c[2], t), o = off(c[2]); return [p[0] + o[0], p[1] + o[1], 0]; }
    const k = ph.ball; if (t <= k[0][0]) return keyPos(ph, k[0]);
    for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) {
      const a = keyPos(ph, k[i]), b = keyPos(ph, k[i + 1]), u = clamp((t - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0]));
      const h = b[2] > 0 ? Math.sin(Math.PI * u) * b[2] : 0; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), h];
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
    S.pl.ALEX.userData.ring.material.color.set(0xffcc00);
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [1.2, 2.0, 21.6], [0, 1.55, 30.2], 34], [T.PROM - .3, [1.1, 2.0, 21.2], [0, 1.5, 30.2], 33],                  // Álex de frente, con el balón
      [T.PROM + .6, [-2, 26, 62], [-2, 0, 32], 52], [T.F1 - .05, [-2, 30, 64], [-2, 0, 31], 52],
      [T.F1, [-3, 26, 60], [-3, 0, 28], 50], [T.CREES - .05, [-2, 26, 59], [-3, 0, 28], 50],                           // 1 · con balón
      [T.CREES, [-3, 28, 62], [-3, 0, 27], 52], [T.F2 - .05, [-3, 28, 62], [-3, 0, 27], 52],                           // 1 · el giro
      [T.F2, [-20, 23, 15], [-21, 0, -14], 54], [T.F2C - .05, [-20, 23, 14], [-21, 0, -15], 54],                       // 2 · detrás del balón
      [T.F2C, [-20, 28, 12], [-21, 0, -15], 56], [T.F2C + 2.9, [-20, 28, 12], [-21, 0, -15], 56], [T.F2C + 4.9, [12, 28, 10], [15, 0, -14], 58], [T.F2D - .05, [12, 28, 10], [15, 0, -14], 58],                          // 2 · cambio de juego
      [T.F2D, [0, 28, 38], [0, 0, 6], 56], [T.F3 - .05, [0, 28, 38], [0, 0, 6], 56],                              // 2 · vigila
      [T.F3, [-12, 20, 4], [-13, 0, -15], 50], [T.F3C - .05, [-12, 20, 3], [-13, 0, -15], 50],                        // 3 · cerca
      [T.F3C, [0, 40, 34], [1, 0, -2], 60], [T.F4 - .05, [0, 40, 36], [1, 0, 0], 60],                                 // 3 · lejos
      [T.F4, [0, 24, 60], [0, 0, 29], 50], [T.F4C - .05, [0, 24, 60], [0, 0, 29], 50],                                // 4 · delante de los centrales
      [T.F4C, [-7, 26, 62], [-8, 0, 28], 52], [T.F5 - .05, [-7, 26, 62], [-7, 0, 29], 52],                            // 4 · al lado del balón y baja
      [T.F5, [-6, 22, 50], [-5, 0, 26], 52], [T.F5B + .6, [-4, 28, 54], [-5, 0, 23], 56], [T.F5B + 1.2, [-4, 28, 54], [-5, 0, 22], 56], [T.F5B + 3.4, [-18, 30, 30], [-22, 0, 0], 56], [T.F5C - .05, [-18, 30, 30], [-22, 0, 0], 56],
      [T.F5C, [3, 26, 62], [2, 0, 31], 56], [T.TIPOS - .05, [3, 26, 61], [2, 0, 31], 56],
      [T.TIPOS, [0, 2.3, 30.4], [0, 4.1, 37], 42], [T.EXIGE - .05, [-2.8, 2.4, 31.2], [0, 4.1, 37], 42],                // tipos: Álex abajo del todo
      [T.EXIGE, [2.4, 2.0, 29.6], [0, 5.0, 37], 40], [T.NEXT - .05, [1.8, 2.0, 30.4], [0, 5.0, 37], 38],              // la carta
      [T.NEXT, [-2, 10, 42], [-12, 0, 20], 48], [T.END + 4, [-2, 12, 32], [-12, 0, 8], 48],                            // el interior
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    const solo = t >= T.TIPOS;                                         // de los tipos en adelante, solo Álex (y el interior al final)
    const bp = ballAt(ph, Math.min(t, T.TIPOS - .01));
    for (const [n, p] of Object.entries(S.pl)) {
      let xz = posOf(ph, n, t);
      const prev = posOf(curPhase(t - .05), n, t - .05) || xz; let sp = Math.hypot(xz[0] - prev[0], xz[1] - prev[1]) / .05; if (sp > 25) sp = 0;   // cortes de plano
      p.position.set(xz[0], 0, xz[1]);
      const vis = !solo || n === 'ALEX' || (n === 'I8' && t >= T.NEXT);
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      face(p, xz, sp > .4 ? [xz[0] + (xz[0] - prev[0]) * 20, xz[1] + (xz[1] - prev[1]) * 20] : [bp[0], bp[1]]);
      const q = { run: clamp(sp / 7, 0, 1), phase: t * 9 + n.length };
      if (t < T.PROM + .5 && n === 'ALEX') face(p, xz, [xz[0] + 1, xz[1] - 8]);
      if (solo && n === 'ALEX') {                                        // tipos y carta: Álex posando
        p.position.set(0, 0, 37); p.rotation.y = Math.PI; q.run = 0;
        if (t >= T.TIP1 && t < T.TIP2) { q.run = .7; p.position.z = 37 - ((t - T.TIP1) % 1.6) * .8; }
        if (t >= T.TIP2 && t < T.TIP3) q.kick = clamp(Math.sin((t - T.TIP2) * 3) * .5 + .5);
        if (t >= T.TIP3 && t < T.EXIGE) { q.armsUp = .35; q.mood = .2; }
        if (t >= T.EXIGE) q.mood = .6;
      }
      if (n === 'I8' && t >= T.NEXT) { const u = clamp((t - T.NEXT) / 7); p.position.set(-13, 0, 22 - 14 * u); p.rotation.y = Math.PI; q.run = .5; }
      if (n === 'ALEX' && ph === S.P[1] && t >= T.F1C && t < T.CREES) q.look = .4;   // recibe de lado
      pose(p, q);
      const on = focus.includes(n) || t < T.F1 && n === 'ALEX';
      tint(p, solo ? 0 : (on ? 0 : .78));
      if (on && !solo) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.35 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    S.ball.visible = !solo; S.ball.position.set(bp[0], .25 + bp[2], bp[1]); S.ball.rotation.x = t * 6;
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && !solo) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
