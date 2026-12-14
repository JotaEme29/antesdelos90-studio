// Las posiciones · Ep. 1 · El central (3D). Leo, el 4 del equipo de Toni (azul), es el central izquierdo.
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; los azules defienden z = +52.5 y atacan hacia z negativo.
// En cada momento solo van en color los jugadores que cuentan (los demás, en gris) y una sola flecha en el suelo.
(function () {
  const { ease, lerp, clamp, mat, basic, box } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_B = { GK: [0, 50], LB: [-22, 36], LEO: [-8, 40], CB5: [8, 40], RB: [22, 36], PIV: [0, 30], I8: [-12, 22], I10: [12, 22], LW: [-24, 10], RW: [24, 10], N9: [0, 6] };
  const BASE_R = { rGK: [0, -50], rD1: [-22, -34], rD2: [-8, -38], rD3: [8, -38], rD4: [22, -34], rM1: [-20, -16], rM2: [-7, -18], rM3: [7, -18], rM4: [20, -16], rF1: [-5, -2], rF2: [6, -4] };
  const NUM = { GK: 1, LB: 3, LEO: 4, CB5: 5, RB: 2, PIV: 6, I8: 8, I10: 10, LW: 11, RW: 7, N9: 9, rGK: 1, rD1: 3, rD2: 4, rD3: 5, rD4: 2, rM1: 11, rM2: 8, rM3: 6, rM4: 7, rF1: 9, rF2: 10 };

  // ---------------------------------------------------------------- piezas propias: aro bajo los pies y flecha en el suelo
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
  function setArrow(a, p, q, e) {                                    // flecha de p a q ([x, z]) sobre el césped, crece con e (0..1)
    if (!p || e <= 0) { a.visible = false; return; } a.visible = true;
    const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) * e;
    const { piv, shaft, head } = a.userData; const sl = Math.max(.01, L - 2.0);
    piv.rotation.y = Math.atan2(dx, dz);
    shaft.scale.z = sl; shaft.position.z = sl / 2; head.position.z = sl;
    a.position.x = p[0]; a.position.z = p[1];
  }

  // ---------------------------------------------------------------- guion de cada momento
  // pos: {nombre: [[t, [x, z]], ...]}; ball: [[t, x, z, altura]]; focus: los que van en color; arrow: [t0, t1, [x,z], [x,z]] (una cada vez)
  function phases(T) {
    const P = [];
    // 0 · gancho y promesa (balón en Leo, salida desde atrás, rival en bloque medio)
    const B1 = { GK: [0, 49], LEO: [-10, 42], CB5: [10, 42], LB: [-28, 30], RB: [28, 30], PIV: [0, 32], I8: [-13, 21], I10: [12, 20], LW: [-26, 4], RW: [26, 4], N9: [0, -4] };
    const R1 = { rF1: [-6, 25], rF2: [6, 25], rM1: [-18, 10], rM2: [-6, 12], rM3: [6, 12], rM4: [18, 10], rD1: [-20, -8], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -8], rGK: [0, -46] };
    P.push({ t0: 0, base: { ...B1, ...R1 }, focus: ['LEO'], ball: [[0, -10, 41.2, 0]] });
    // 1 · con balón: conduce hasta que sale un rival; pase al que queda libre
    P.push({ t0: T.F1, base: { ...B1, ...R1 }, focus: ['LEO', 'rF1', 'I8'],
      pos: { LEO: [[T.F1B, [-10, 42]], [T.F1C, [-10, 33]]], rF1: [[T.F1B + .8, [-6, 25]], [T.F1C, [-9, 29]]], I8: [[T.F1B + 1.4, [-13, 21]], [T.F1C, [-15, 24]]] },
      ball: [[T.F1B, -10, 41.2, 0], [T.F1C, -10, 32.2, 0], [T.F1C + .4, -10, 32.2, 0], [T.F1C + 1.3, -14.6, 24.8, 0]],
      arrows: [[T.F1B, T.F1C, [-10, 42], [-10, 33.5]], [T.F1C + .2, T.F2, [-10, 32], [-14.5, 25.5]]] });
    // 2 · en ataque: la línea sube hasta el medio campo; vigila al 9 que espera la contra
    const B2 = { GK: [0, 30], LEO: [-8, 40], CB5: [8, 40], LB: [-24, -12], RB: [24, -10], PIV: [0, -2], I8: [-10, -22], I10: [10, -24], LW: [-27, -28], RW: [24, -32], N9: [0, -36] };
    const R2 = { rF1: [-4, 3], rF2: [12, -8], rM1: [-18, -30], rM2: [-6, -32], rM3: [6, -32], rM4: [18, -30], rD1: [-20, -40], rD2: [-7, -42], rD3: [7, -42], rD4: [20, -40], rGK: [0, -49] };
    P.push({ t0: T.F2, base: { ...B2, ...R2 }, focus: ['LEO', 'CB5', 'PIV', 'rF1'],
      pos: { LEO: [[T.F2B, [-8, 40]], [T.F2B + 2.4, [-7, 7]], [T.F2C + .5, [-5, 7]]], CB5: [[T.F2B, [8, 40]], [T.F2B + 2.4, [8, 7]]], GK: [[T.F2B, [0, 49]], [T.F2B + 2.4, [0, 30]]] },
      ball: [[T.F2, -26.5, -27.3, 0]], arrows: [[T.F2B, T.F2C, [-8, 38], [-7, 9]], [T.F2C, T.F3, [-5, 8.5], [-4.2, 4.6]]] });
    // 3 · al perder: crees que persigue; en realidad mira el balón; sin presión la línea baja, con presión sale a anticipar
    const B3 = { ...B2, LEO: [-5, 7], CB5: [8, 7], GK: [0, 30], LB: [-22, -4], RB: [22, -2], PIV: [2, -8], I8: [-12, -24], LW: [-26, -22] };
    const R3 = { ...R2, rM2: [-6, -14], rM1: [-18, -24] };
    const LINE = ['LEO', 'CB5', 'LB', 'RB'];
    const pos3 = { rF1: [[T.CREES, [-4, 3]], [T.CREES + 1.6, [-12, 12]], [T.REAL, [-12, 12]], [T.F3B, [-6, 6]]],
      LEO: [[T.CREES, [-5, 7]], [T.CREES + 1.7, [-11, 13.5]], [T.REAL, [-11, 13.5]], [T.F3B, [-6, 9]], [T.F3B + 2.6, [-6, 24]], [T.F3C, [-6, 24]], [T.F3C + 1.4, [-6, 17]], [T.F3C + 2.4, [-5, 14]]],
      CB5: [[T.F3B, [8, 9]], [T.F3B + 2.6, [8, 24]], [T.F3C, [8, 24]], [T.F3C + 1.4, [8, 17]]],
      LB: [[T.F3B, [-22, -4]], [T.F3B + 2.6, [-22, 22]], [T.F3C, [-22, 22]], [T.F3C + 1.4, [-22, 16]]],
      RB: [[T.F3B, [22, -2]], [T.F3B + 2.6, [22, 22]], [T.F3C, [22, 22]], [T.F3C + 1.4, [22, 16]]],
      I8: [[T.F3C, [-12, -24]], [T.F3C + 1.3, [-7.5, -15.5]]],
      rM2: [[T.F3B, [-6, -14]], [T.F3B + 3, [-6, -6]], [T.F3C, [-6, -4]]] };
    pos3.rF1.push([T.F3B + 2.6, [-6, 20]], [T.F3C + 1.4, [-5, 12]]);
    P.push({ t0: T.F3, base: { ...B3, ...R3 }, focus: ['LEO', 'rF1', 'rM2'], focus2: [T.F3C, ['LEO', 'rF1', 'rM2', 'I8']],
      pos: pos3,
      ball: [[T.F3, -6, -13.3, 0], [T.F3B, -6, -13.3, 0], [T.F3B + 3, -6, -5.3, 0], [T.F3C + 1.5, -6, -3.3, 0], [T.F3C + 2.4, -5.2, 13.5, 0]],
      arrows: [[T.CREES + .1, T.REAL, [-5, 7], [-10.5, 13]], [T.F3B + .1, T.F3C, [-6, 10], [-6, 22]], [T.F3C + 1.5, T.F4, [-6, -2], [-5.3, 12]]] });
    // 4 · en defensa: el lateral sale al extremo; el central se cierra detrás para cubrirlo; siempre entre el 9 y su portería
    const B4 = { GK: [0, 49], LB: [-20, 34], LEO: [-8, 38], CB5: [8, 38], RB: [20, 36], PIV: [-4, 26], I8: [-14, 22], I10: [8, 22], LW: [-22, 12], RW: [22, 12], N9: [0, 2] };
    const R4 = { rM1: [-26, 26], rF1: [-3, 39], rF2: [7, 34], rM2: [-10, 16], rM3: [4, 14], rM4: [18, 18], rD1: [-20, -6], rD2: [-7, -10], rD3: [7, -10], rD4: [20, -6], rGK: [0, -46] };
    P.push({ t0: T.F4, base: { ...B4, ...R4 }, focus: ['LEO', 'LB', 'rM1', 'rF1'], focus2: [T.F4C, ['LEO', 'CB5', 'rF1', 'GK']],
      pos: { rM1: [[T.F4, [-26, 26]], [T.F4B + 2, [-28, 31]]], LB: [[T.F4B + .3, [-20, 34]], [T.F4B + 2, [-25.5, 32.5]]],
        LEO: [[T.F4B + 1.2, [-8, 38]], [T.F4B + 3.2, [-15, 40]]], CB5: [[T.F4B + 1.2, [8, 38]], [T.F4B + 3.2, [-1.5, 42]]], RB: [[T.F4B + 1.2, [20, 36]], [T.F4B + 3.2, [11, 38]]],
        rF1: [[T.F4B, [-3, 39]], [T.F4B + 3, [-2, 37.5]]] },
      ball: [[T.F4, -25.4, 25.6, 0], [T.F4B + 2, -27.4, 30.6, 0]],
      arrows: [[T.F4B + .3, T.F4B + 2.6, [-20, 34], [-25, 32.5]], [T.F4B + 2.6, T.F4C, [-8, 38], [-14.5, 40]], [T.F4C + .2, T.F5, [-2, 37.5], [0, 51]]] });
    // 5 · al recuperar: corta, mira hacia delante y pase rápido a la espalda; si lo presionan, fuera
    const B5 = { ...B4, LEO: [-12, 38], CB5: [0, 41], LB: [-24, 32], N9: [2, 6], LW: [-24, 8], RW: [24, 8], I10: [10, 18] };
    const R5 = { ...R4, rM1: [-27, 30], rF1: [-6, 33], rD2: [-6, 0], rD3: [6, 0], rD1: [-18, 2], rD4: [18, 2] };
    P.push({ t0: T.F5, base: { ...B5, ...R5 }, focus: ['LEO', 'N9', 'rD2', 'rD3'], focus2: [T.F5C, ['LEO', 'rF1', 'CB5']],
      pos: { LEO: [[T.F5, [-12, 38]], [T.F5 + .7, [-9, 34]], [T.F5C, [-9, 34]], [T.F5C + .4, [-11, 40]]], rF1: [[T.F5C, [-6, 33]], [T.F5C + 1.2, [-9.5, 37.5]]],
        N9: [[T.F5B + .6, [2, 6]], [T.F5B + 3.2, [6, -16]]], rD2: [[T.F5B + 1.4, [-6, 0]], [T.F5B + 3.6, [-1, -10]]], rD3: [[T.F5B + 1.4, [6, 0]], [T.F5B + 3.6, [9, -10]]] },
      ball: [[T.F5, -27.4, 30.6, 0], [T.F5 + .7, -9.5, 33.2, 0], [T.F5B + .8, -9.5, 33.2, 0], [T.F5B + 2.8, 5.6, -14, 9], [T.F5B + 3.2, 6, -15.8, 0],
        [T.F5C - .01, 6, -15.8, 0], [T.F5C, -11, 39.2, 0], [T.F5C + 1.4, -11, 39.2, 0], [T.F5C + 2.2, -.4, 40.8, 0]],
      arrows: [[T.F5B + .6, T.F5C, [-9.5, 32], [5, -13]], [T.F5C + 1.2, T.TIPOS, [-10, 39.4], [-1.5, 40.8]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_B[name] || BASE_R[name];
    if (!keys) return b;
    if (t <= keys[0][0]) return keys[0][1];
    return track(keys, t);
  }
  function ballAt(ph, t) {
    const k = ph.ball; if (t <= k[0][0]) return [k[0][1], k[0][2], k[0][3]];
    for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) {
      const a = k[i], b = k[i + 1], u = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
      const h = b[3] > 0 ? Math.sin(Math.PI * u) * b[3] : 0; return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), h];
    }
    const z = k[k.length - 1]; return [z[1], z[2], 0];
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 30, -30); hemi.intensity = .85; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#24345e', '#f0a060');
    S.pl = {};
    let i = 0;
    for (const n of Object.keys(BASE_B)) {
      const gk = n === 'GK'; const p = makePerson({ kid: true, shirt: gk ? 0xe8c020 : BLUE, shorts: BLUE_S, socks: gk ? 0xe8c020 : BLUE, skin: i, hair: i + 2, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    for (const n of Object.keys(BASE_R)) {
      const gk = n === 'rGK'; const p = makePerson({ kid: true, shirt: gk ? 0x222226 : RIV, shorts: RIV_S, socks: gk ? 0x222226 : RIV, skin: i + 1, hair: i, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    for (const p of Object.values(S.pl)) {                            // colores originales (para el gris)
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.pl.LEO.userData.ring.material.color.set(0xffcc00);
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T); S.prev = {};
    const LEOc = BASE_B.LEO;
    S.keys = [
      [0, [-9.0, 1.9, 31.6], [-10, 1.55, 41.2], 34], [T.PROM - .3, [-9.2, 1.95, 31.0], [-10, 1.5, 41.2], 33],       // Leo de frente, con el balón
      [T.PROM + .6, [-8, 12, 58], [-9, 0, 38], 48], [T.F1 - .05, [-8, 18, 58], [-9, 0, 35], 50],                     // sube
      [T.F1, [-10, 17, 54], [-10, 0, 34], 50], [T.F2 - .05, [-12, 17, 50], [-12, 0, 29], 50],                         // 1
      [T.F2, [-7, 20, 54], [-7, 0, 32], 52], [T.F2B + .2, [-7, 20, 54], [-7, 0, 32], 52], [T.F2B + 2.6, [-6, 22, 30], [-6, 0, 4], 52], [T.F3 - .05, [-5, 20, 28], [-5, 0, 4], 50],   // 2
      [T.F3, [-6, 16, 30], [-7, 0, 8], 50], [T.REAL - .05, [-9, 13, 31], [-9, 0, 11], 48],                             // 3 · el giro, más cerca
      [T.REAL, [-9, 13, 31], [-9, 0, 11], 48], [T.F3B + .3, [-6, 22, 40], [-6, 0, 14], 52], [T.F3C, [-6, 22, 40], [-6, 0, 12], 52], [T.F4 - .05, [-6, 20, 34], [-6, 0, 8], 52],
      [T.F4, [-13, 34, 70], [-13, 0, 35], 64], [T.F5 - .05, [-12, 34, 71], [-12, 0, 35], 64],                         // 4
      [T.F5, [-9, 18, 56], [-9, 0, 34], 52], [T.F5B + .6, [-6, 22, 52], [-6, 0, 30], 52], [T.F5B + 3.0, [0, 36, 36], [2, 0, -3], 56], [T.F5C - .05, [0, 36, 35], [2, 0, -4], 56],   // 5 · pase largo
      [T.F5C, [-5, 20, 63], [-5, 0, 39], 56], [T.TIPOS - .05, [-5, 20, 62], [-5, 0, 39], 56],
      [T.TIPOS, [-10, 2.3, 32.4], [-10, 3.3, 39], 42], [T.EXIGE - .05, [-12.8, 2.4, 33.2], [-10, 3.3, 39], 42],       // tipos: Leo abajo del todo
      [T.EXIGE, [-7.6, 2.0, 31.6], [-10, 4.3, 39], 40], [T.NEXT - .05, [-8.2, 2.0, 32.4], [-10, 4.3, 39], 38],        // la carta
      [T.NEXT, [-36, 10, 40], [-28, 0, 18], 48], [T.END + 4, [-36, 12, 26], [-28, 0, 2], 48],                       // el lateral sube por la banda
    ];

  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = ph.focus; if (ph.focus2 && t >= ph.focus2[0]) focus = ph.focus2[1];
    const solo = t >= T.TIPOS;                                         // de los tipos en adelante, solo Leo (y el lateral al final)
    const bp = ballAt(ph, Math.min(t, T.TIPOS - .01));
    for (const [n, p] of Object.entries(S.pl)) {
      let xz = posOf(ph, n, t);
      if (!xz) xz = BASE_B[n] || BASE_R[n];
      const prev = posOf(curPhase(t - .05), n, t - .05) || xz; const sp = Math.hypot(xz[0] - prev[0], xz[1] - prev[1]) / .05;
      p.position.set(xz[0], 0, xz[1]);
      const vis = !solo || n === 'LEO' || (n === 'LB' && t >= T.NEXT);
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      const run = clamp(sp / 7, 0, 1);
      face(p, xz, sp > .4 ? [xz[0] + (xz[0] - prev[0]) * 20, xz[1] + (xz[1] - prev[1]) * 20] : [bp[0], bp[1]]);
      const q = { run, phase: t * 9 + n.length };
      if (solo && n === 'LEO') {                                       // tipos y carta: Leo posando
        p.position.set(-10, 0, 39); p.rotation.y = Math.PI; q.run = 0;
        if (t >= T.TIP1 && t < T.TIP2) { q.run = .7; p.position.z = 39 - ((t - T.TIP1) % 1.6) * .8; }
        if (t >= T.TIP2 && t < T.TIP3) q.kick = clamp(Math.sin((t - T.TIP2) * 3) * .5 + .5);
        if (t >= T.TIP3 && t < T.EXIGE) { const j = Math.max(0, Math.sin((t - T.TIP3) * 2.4)); p.position.y = j * .7; q.armsUp = j; }
        if (t >= T.EXIGE) { q.mood = .6; }
      }
      if (n === 'LB' && t >= T.NEXT) { const u = clamp((t - T.NEXT) / 6); p.position.set(-28, 0, 26 - 26 * u); p.rotation.y = Math.PI; q.run = .9; }
      if (n === 'LEO' && t >= T.REAL && t < T.F3B) q.look = -.5;           // mira el balón
      pose(p, q);
      const on = focus.includes(n) || t < T.F1 && n === 'LEO';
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
