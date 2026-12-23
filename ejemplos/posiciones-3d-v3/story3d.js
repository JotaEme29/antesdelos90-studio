// MODELO de Las posiciones en 3D con el motor v3 y movimiento fluido v3.1 (23-12-2026), sobre el Ep. 2 · El lateral.
// Las posiciones · Ep. 2 · El lateral (3D). Hugo, el 3 del equipo de Toni (azul), es el lateral izquierdo.
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; los azules defienden z = +52.5 y atacan hacia z
// negativo (su izquierda es x negativa). El rival que le toca a Hugo es su extremo derecho (rM1). En cada momento solo van en
// color los jugadores que cuentan (los demás, en gris) y una sola flecha en el suelo. Base: Ep. 1 (el central).
(function () {
  const { ease, lerp, clamp } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_B = { GK: [0, 50], HUGO: [-27, 36], LEO: [-10, 40], CB5: [10, 40], RB: [27, 34], PIV: [0, 30], I8: [-13, 20], I10: [12, 20], LW: [-26, 4], RW: [26, 4], N9: [0, -4] };
  const BASE_R = { rGK: [0, -50], rD1: [-20, -8], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -8], rM1: [-20, 12], rM2: [-7, 12], rM3: [7, 12], rM4: [20, 12], rF1: [-6, 24], rF2: [6, 24] };
  const NUM = { GK: 1, HUGO: 3, LEO: 4, CB5: 5, RB: 2, PIV: 6, I8: 8, I10: 10, LW: 11, RW: 7, N9: 9, rGK: 1, rD1: 3, rD2: 4, rD3: 5, rD4: 2, rM1: 7, rM2: 8, rM3: 6, rM4: 11, rF1: 9, rF2: 10 };
  const OFF = [0, -1.1];
  const off = n => n[0] === 'r' ? [0, 1.1] : OFF;                         // el rival ataca hacia z positivo

  function makeRing(col) {
    const m = new THREE.Mesh(new THREE.RingGeometry(.75, 1.0, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .03; return m;
  }
  function makeArrow(col) {
    const g = new THREE.Group(); const piv = new THREE.Group(); g.add(piv);
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(.38, .02, 1), m); piv.add(shaft);           // v3.1: flecha más fina y con halo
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

  // ---------------------------------------------------------------- guion de cada momento
  // pos: {nombre: [[t, [x, z]], ...]}; carry: [[t0, t1, quién lleva el balón]]; ball: [[t, x, z, altura] | [t, '@nombre']];
  // focus: [[t, [en color]], ...]; arrows: [[t0, t1, [x,z], [x,z]]] (una cada vez)
  function phases(T) {
    const P = [];
    // 0 · gancho: Hugo con el balón, salida desde atrás
    const B1 = { GK: [0, 49], LEO: [-10, 40], CB5: [10, 40], HUGO: [-27, 36], RB: [27, 34], PIV: [0, 31], I8: [-13, 21], I10: [12, 20], LW: [-26, 4], RW: [26, 4], N9: [0, -4] };
    const R1 = { rF1: [-6, 25], rF2: [6, 25], rM1: [-20, 13], rM2: [-7, 12], rM3: [7, 12], rM4: [20, 12], rD1: [-20, -8], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -8], rGK: [0, -46] };
    P.push({ t0: 0, base: { ...B1, ...R1, HUGO: [-29, 31] }, focus: [[0, ['HUGO']]], carry: [[0, 99, 'HUGO']], ball: [[0, 0, 0, 0]] });
    // 1 · con balón: se abre pegado a la banda; Leo se la da; sale el extremo rival; pase al 8 que queda libre
    const f1 = T.F1, b1 = T.F1B, c1 = T.F1C;
    P.push({ t0: f1, base: { ...B1, ...R1 }, focus: [[f1, ['HUGO', 'LEO']], [c1, ['HUGO', 'rM1', 'I8']]],
      pos: { HUGO: [[b1, [-27, 36]], [b1 + 1.6, [-31, 30]]], rM1: [[c1, [-20, 13]], [c1 + 1.8, [-28, 25]]], I8: [[c1 + .8, [-13, 21]], [c1 + 2, [-15, 22]]] },
      carry: [[f1, b1 + 1.7, 'LEO'], [b1 + 3, c1 + 2.1, 'HUGO']],
      ball: [[b1 + 1.7, '@LEO'], [b1 + 3, '@HUGO'], [c1 + 2.1, '@HUGO'], [c1 + 3, -15, 20.6, 0]],
      arrows: [[b1 + 1.6, c1, [-10, 38.5], [-29.6, 30.2]], [c1 + 2, T.F2, [-30, 28.6], [-15.6, 21.8]]] });
    // 2 · en ataque: depende del extremo. Abierto → Hugo sube por dentro; el extremo se mete → Hugo por fuera y centra
    const f2 = T.F2, b2 = T.F2B, c2 = T.F2C;
    const B2 = { GK: [0, 30], LEO: [-9, 14], CB5: [9, 14], HUGO: [-26, 4], RB: [24, 2], PIV: [0, 0], I8: [-11, -14], I10: [10, -18], LW: [-31, -16], RW: [26, -24], N9: [0, -32] };
    const R2 = { rF1: [-4, -2], rF2: [8, -4], rM1: [-22, -20], rM2: [-7, -24], rM3: [7, -24], rM4: [20, -22], rD1: [-21, -32], rD2: [-8, -38], rD3: [8, -38], rD4: [22, -34], rGK: [0, -49] };
    P.push({ t0: f2, base: { ...B2, ...R2 }, focus: [[f2, ['HUGO', 'LW']], [b2, ['HUGO', 'LW', 'I8']], [c2, ['HUGO', 'LW', 'rD1']]],
      pos: { HUGO: [[b2 + .3, [-26, 4]], [b2 + 2.8, [-17, -13]], [c2 + .4, [-17, -13]], [c2 + 3, [-31, -32]], [c2 + 3.6, [-31.6, -35]]],
        LW: [[c2 + .2, [-31, -16]], [c2 + 2.4, [-17, -23]]], I8: [[b2 + 1, [-11, -14]], [b2 + 2.6, [-7, -16]]],
        rD1: [[c2 + .6, [-21, -32]], [c2 + 2.6, [-19, -27]]], N9: [[c2 + 2.6, [0, -32]], [c2 + 4.2, [-2, -42]]] },
      carry: [[f2, c2 + 2.4, 'LW'], [c2 + 3.3, c2 + 3.7, 'HUGO']],
      ball: [[c2 + 2.4, '@LW'], [c2 + 3.3, '@HUGO'], [c2 + 3.7, '@HUGO'], [c2 + 4.6, -2.4, -43.2, 4], [T.F3, -2.4, -43.4, 0]],
      arrows: [[b2 + .3, c2, [-26, 3], [-18, -11]], [c2 + .4, c2 + 3, [-17, -14], [-30.6, -30]], [c2 + 3.6, T.F3, [-30, -36], [-4, -43]]] });
    // 3 · al perder: cerca → presiona al que roba; lejos → vuelve en diagonal hacia su portería; Leo cubre su espacio
    const f3 = T.F3, b3 = T.F3B, c3 = T.F3C, d3 = T.F3D;
    const B3 = { ...B2, HUGO: [-28, -27], LW: [-25, -24], I8: [-10, -20], LEO: [-10, 16], CB5: [9, 16], PIV: [0, 0] };
    const R3 = { ...R2, rM1: [-22, -21], rM3: [5, -14] };
    P.push({ t0: f3, base: { ...B3, ...R3 }, focus: [[f3, ['HUGO', 'rM1', 'LW']], [c3, ['HUGO', 'rM3', 'rM1']], [d3, ['HUGO', 'LEO', 'rM1']]],
      pos: { rM1: [[b3, [-22, -21]], [b3 + .8, [-23.6, -22.4]], [b3 + 2, [-22.6, -20.4]], [c3, [-22.6, -20.4]], [c3 + .01, [-24, -18]], [c3 + 4.4, [-28, 8]]],
        HUGO: [[b3 + .2, [-28, -27]], [b3 + 1.8, [-24.6, -23.4]], [c3, [-24.6, -23.4]], [c3 + .01, [-28, -31]], [c3 + 4.6, [-12, 8]], [d3 + 2.4, [-14, 18]]],
        LW: [[b3, [-25, -24]], [b3 + 1, [-26, -26]], [c3, [-26, -26]], [c3 + .01, [-24, -36]]],
        rM3: [[c3, [5, -14]], [c3 + .01, [5, -14]], [c3 + 4.6, [3, 4]]], LEO: [[d3 + .2, [-10, 16]], [d3 + 2.4, [-21, 18]]] },
      carry: [[f3, b3 + .8, 'LW'], [b3 + .8, c3, 'rM1'], [c3, 99, 'rM3']], ball: [[0, 0, 0, 0]],
      arrows: [[b3 + .4, c3, [-28, -27], [-25, -24]], [c3 + .4, d3, [-28, -30], [-13, 5]], [d3 + .2, T.F4, [-10, 16], [-20, 18]]] });
    // 4 · en defensa: de lado, sin lanzarse, lo lleva hacia la banda; balón en la otra banda → se cierra y vigila el segundo palo
    const f4 = T.F4, b4 = T.F4B, c4 = T.F4C, d4 = T.F4D;
    const B4 = { GK: [0, 49], HUGO: [-21, 30], LEO: [-9, 38], CB5: [8, 38], RB: [20, 34], PIV: [-4, 26], I8: [-14, 20], I10: [8, 22], LW: [-22, 12], RW: [22, 12], N9: [0, 2] };
    const R4 = { rM1: [-24, 21], rF1: [-4, 34], rF2: [7, 32], rM2: [-10, 14], rM3: [4, 14], rM4: [20, 18], rD1: [-20, -6], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -6], rGK: [0, -46] };
    P.push({ t0: f4, base: { ...B4, ...R4 }, focus: [[f4, ['HUGO', 'rM1', 'LEO']], [d4, ['HUGO', 'rM4', 'rM1', 'LEO']]],
      pos: { rM1: [[c4, [-24, 21]], [c4 + 2.6, [-29.5, 29]], [d4, [-29.5, 29]], [d4 + .01, [-25, 24]], [d4 + 3, [-18, 38]]],
        HUGO: [[b4 + .2, [-21, 30]], [b4 + 1.6, [-23.4, 25.6]], [c4, [-23.4, 25.6]], [c4 + 2.6, [-27.2, 31.6]], [d4, [-27.2, 31.6]], [d4 + .01, [-22, 32]], [d4 + 3, [-13, 40]]],
        LEO: [[c4, [-9, 38]], [c4 + 2.4, [-15, 39]], [d4, [-15, 39]], [d4 + .01, [-8, 39]], [d4 + 3, [-2, 41]]],
        CB5: [[d4, [8, 38]], [d4 + 3, [10, 41]]], RB: [[d4, [20, 34]], [d4 + 3, [24, 30]]], rM4: [[d4, [20, 18]], [d4 + .01, [24, 22]], [d4 + 3, [27, 30]]] },
      carry: [[f4, d4, 'rM1'], [d4, 99, 'rM4']], ball: [[0, 0, 0, 0]],
      arrows: [[c4 + .2, d4, [-24, 22], [-29, 29]], [d4 + .3, T.F5, [-22, 33], [-14, 39.5]]] });
    // 5 · al recuperar: roba y mira hacia delante → pase al espacio para el extremo; si no hay pase, se abre por fuera
    const f5 = T.F5, b5 = T.F5B, c5 = T.F5C;
    const B5 = { ...B4, HUGO: [-26, 24], LW: [-24, 6], LEO: [-12, 38], N9: [2, 0], I10: [8, 16] };
    const R5 = { ...R4, rM1: [-25, 20], rD1: [-22, -2], rD2: [-7, -6], rF1: [-6, 32] };
    P.push({ t0: f5, base: { ...B5, ...R5 }, focus: [[f5, ['HUGO', 'rM1']], [b5, ['HUGO', 'LW', 'rD1']], [c5, ['HUGO', 'CB5']]],
      pos: { HUGO: [[f5, [-26, 24]], [f5 + .8, [-26.6, 22.6]], [c5, [-26.6, 22.6]], [c5 + .01, [-20, 34]], [c5 + 2.6, [-31, 26]]],
        rM1: [[f5, [-25, 20]], [f5 + .8, [-24, 21.6]], [f5 + 1.6, [-21, 22]]],
        LW: [[b5 + .8, [-24, 6]], [b5 + 3.2, [-29, -15]]], rD1: [[b5 + 1, [-22, -2]], [b5 + 3.2, [-25, -10]]],
        CB5: [[c5, [8, 38]], [c5 + .01, [4, 36]]] },
      carry: [[f5, f5 + .7, 'rM1'], [f5 + .7, b5 + 1, 'HUGO'], [c5, 99, 'CB5']],
      ball: [[b5 + 1, '@HUGO'], [b5 + 3.2, -28.8, -13.6, 4], [c5 - .02, -28.8, -14, 0]],
      arrows: [[b5 + .8, c5, [-26, 21], [-28.6, -11]], [c5 + .3, T.TIPOS, [-20, 33], [-30, 26.5]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_B[name] || BASE_R[name];
    if (!keys) return b;
    if (t <= keys[0][0]) return keys[0][1];
    return trackSmooth(keys, t);                                     // v3.1: velocidad continua, sin frenazos en cada clave
  }
  function keyPos(ph, k) { if (typeof k[1] === 'string') { const n = k[1].slice(1), p = posOf(ph, n, k[0]), o = off(n); return [p[0] + o[0], p[1] + o[1], 0]; } return [k[1], k[2], k[3]]; }
  function ballAt(ph, t) {
    for (const c of ph.carry || []) if (t >= c[0] && t < c[1]) {     // v3.1: conducción con toques, por delante y hacia donde corre
      const fn = tt => posOf(ph, c[2], tt), p = fn(t), dir = c[2][0] === 'r' ? 1 : -1;
      const hd = heading(fn, t, [p[0], p[1] + dir * 10]); const q = dribble(fn, t, ph.t0, hd); return [q[0], q[1], 0]; }
    const k = ph.ball; if (t <= k[0][0]) return keyPos(ph, k[0]);
    for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) {
      const a = keyPos(ph, k[i]), b = keyPos(ph, k[i + 1]), u = clamp((t - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0]));
      const lf = b[2] > 0, w = passU(u, lf); const h = lf ? Math.sin(Math.PI * u) * b[2] : 0; return [lerp(a[0], b[0], w), lerp(a[1], b[1], w), h];   // v3.1: el pase sale fuerte y frena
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
    S.pl.HUGO.userData.ring.material.color.set(0xffcc00);
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [-27.8, 2.0, 22.6], [-29, 1.55, 31.2], 34], [T.PROM - .3, [-27.9, 2.0, 22.2], [-29, 1.5, 31.2], 33],          // Hugo de frente, con el balón
      [T.PROM + .6, [-22, 26, 60], [-22, 0, 31], 52], [T.F1 - .05, [-21, 32, 62], [-21, 0, 29], 52],
      [T.F1, [-21, 34, 62], [-21, 0, 28], 52], [T.F2 - .05, [-21, 34, 60], [-21, 0, 26], 52],                            // 1 · con balón
      [T.F2, [-22, 30, 22], [-22, 0, -12], 56], [T.F2C - .05, [-22, 30, 20], [-22, 0, -14], 56],                          // 2 · en ataque
      [T.F2C, [-22, 22, 8], [-22, 0, -22], 56], [T.F3 - .05, [-20, 22, 4], [-18, 0, -28], 56],
      [T.F3, [-18, 16, -6], [-25, 0, -24], 50], [T.F3C - .05, [-18, 16, -8], [-25, 0, -24], 50],                           // 3 · cerca
      [T.F3C, [-19, 50, 6], [-19, 0, -7], 62], [T.F4 - .05, [-17, 50, 20], [-17, 0, 6], 62],                               // 3 · lejos
      [T.F4, [-22, 16, 52], [-24, 0, 27], 50], [T.F4D - .05, [-22, 16, 54], [-24, 0, 29], 50],                            // 4 · en defensa
      [T.F4D, [2, 40, 74], [2, 0, 32], 64], [T.F5 - .05, [2, 40, 74], [2, 0, 33], 64],                                // 4 · segundo palo
      [T.F5, [-22, 16, 42], [-24, 0, 20], 52], [T.F5B + .6, [-22, 20, 44], [-24, 0, 16], 52], [T.F5B + 3.2, [-22, 32, 30], [-25, 0, 2], 58], [T.F5C - .05, [-22, 32, 30], [-25, 0, 2], 58],
      [T.F5C, [-20, 18, 54], [-23, 0, 30], 52], [T.TIPOS - .05, [-20, 18, 52], [-23, 0, 30], 52],
      [T.TIPOS, [-27, 2.3, 30.4], [-27, 3.3, 37], 42], [T.EXIGE - .05, [-29.8, 2.4, 31.2], [-27, 3.3, 37], 42],          // tipos: Hugo abajo del todo
      [T.EXIGE, [-24.6, 2.0, 29.6], [-27, 4.3, 37], 40], [T.NEXT - .05, [-25.2, 2.0, 30.4], [-27, 4.3, 37], 38],        // la carta
      [T.NEXT, [12, 10, 44], [2, 0, 24], 48], [T.END + 4, [12, 12, 34], [2, 0, 12], 48],                                  // el pivote
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    const solo = t >= T.TIPOS;                                         // de los tipos en adelante, solo Hugo (y el pivote al final)
    const bp = ballAt(ph, Math.min(t, T.TIPOS - .01));
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    const ballRaw = tt => ballAt(ph, Math.max(ph.t0, Math.min(tt, phEnd - .01, T.TIPOS - .01)));
    for (const [n, p] of Object.entries(S.pl)) {
      // v3.1: posición de este momento (sin mezclar con el anterior), con el equipo que bascula un poco hacia el balón si no tiene guion
      const keyed = (ph.pos && ph.pos[n]) || (ph.carry || []).some(c => c[2] === n);
      const fn = tt => { tt = Math.max(ph.t0, Math.min(tt, phEnd - .01)); const q = posOf(ph, n, tt); if (keyed) return q;
        const b = ballRaw(tt); return [q[0] + clamp((b[0] - q[0]) * .07, -1.6, 1.6), q[1] + clamp((b[1] - q[1]) * .04, -1.0, 1.0)]; };
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      const vis = !solo || n === 'HUGO' || (n === 'PIV' && t >= T.NEXT);
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      p.rotation.y = heading(fn, t, [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      const still = g.sp < .5;
      if (t < T.PROM + .5 && n === 'HUGO') face(p, xz, [xz[0] + 1, xz[1] - 8]);
      if (solo && n === 'HUGO') {                                        // tipos y carta: Hugo posando
        p.position.set(-27, 0, 37); p.rotation.y = Math.PI; q.run = 0;
        if (t >= T.TIP1 && t < T.TIP2) { q.run = .7; p.position.z = 37 - ((t - T.TIP1) % 1.6) * .8; }
        if (t >= T.TIP2 && t < T.TIP3) q.kick = clamp(Math.sin((t - T.TIP2) * 3) * .5 + .5);
        if (t >= T.TIP3 && t < T.EXIGE) { q.armsUp = .35; q.mood = .2; }
        if (t >= T.EXIGE) q.mood = .6;
      }
      if (n === 'PIV' && t >= T.NEXT) { const u = clamp((t - T.NEXT) / 7); p.position.set(0, 0, 26 - 14 * u); p.rotation.y = Math.PI; q.run = .5; }
      if (n === 'HUGO' && ph === S.P[4] && t >= T.F4B && t < T.F4D) q.look = .4;   // de lado
      pose(p, q);
      if (still && !solo) idle(p, t, n.length * 1.7, Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      const on = focus.includes(n) || t < T.F1 && n === 'HUGO';
      tint(p, solo ? 0 : (on ? 0 : .78));
      if (on && !solo) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.35 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    S.ball.visible = !solo; rollBall(S.ball, bp[0], bp[1], .25 + bp[2], .24);   // v3.1: rueda según lo que avanza
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && !solo) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
