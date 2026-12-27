// Explicado por un entrenador · N.º 1 · ¿Por qué nadie le quitaba el balón a España? (3D, motor v3 y movimiento fluido v3.1).
// Base: ejemplos/posiciones-3d-v3 (modelo desde el Ep. 4). España (rojo) contra un rival celeste (sin escudos ni nombres en
// pantalla: el rival es genérico); España ataca hacia z negativo. T = tiempos de la voz (los calcula render.py).
// Tres mecanismos (especialista, encargo A, 27-12): nunca solo (dos pases y uno atrás), escalonados (amplitud y a la espalda de
// los medios; si cierra dentro, fuera; si abre, dentro) y presión tras pérdida (tres cerca: uno presiona, los otros cierran).
// Tarea: 4 contra 4 + 3 comodines en 30 x 25 m (dos toques; 5 s para recuperar = punto doble). Solo en color los que cuentan.
(function () {
  const { ease, lerp, clamp } = U;
  const RED = 0xc60b1e, RED_S = 0x1b2a6b, CEL = 0x7fb4e0, CEL_S = 0x16161a, YEL = 0xf2d21a, WHT = 0xf2f2f2, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_B = { GK: [0, 49], CB1: [-9, 30], CB2: [9, 30], LB: [-24, 20], RB: [24, 20], S6: [0, 16], S8: [-10, 6], S10: [10, 6], LW: [-22, -6], RW: [22, -6], S9: [0, -12] };
  const BASE_R = { aGK: [0, -48], aD1: [-18, -24], aD2: [-6, -26], aD3: [6, -26], aD4: [18, -24], aM1: [-17, -6], aM2: [-6, -4], aM3: [6, -4], aM4: [17, -6], aF1: [-4, 6], aF2: [5, 8] };
  const DRILL = { D1: [-8, 9], D2: [8, 9], D3: [-8, -9], D4: [8, -9], Y1: [-4, 4], Y2: [4, 4], Y3: [-4, -4], Y4: [4, -4], C1: [0, 0], C2: [-15.5, 0], C3: [15.5, 0] };
  const NUM = { GK: 1, CB1: 4, CB2: 3, LB: 24, RB: 2, S6: 16, S8: 20, S10: 8, LW: 17, RW: 19, S9: 7, aGK: 1, aD1: 3, aD2: 2, aD3: 6, aD4: 4, aM1: 7, aM2: 5, aM3: 8, aM4: 11, aF1: 9, aF2: 10,
    D1: 1, D2: 2, D3: 3, D4: 4, Y1: 5, Y2: 6, Y3: 7, Y4: 8, C1: 9, C2: 10, C3: 11 };
  const isR = n => n[0] === 'a' || n[0] === 'Y';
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
    // 0 · gancho: España se la pasa en su campo y los dos delanteros rivales corren detrás sin tocarla, desde el primer fotograma
    const B0 = { ...BASE_B }, R0 = { ...BASE_R };
    P.push({ t0: 0, base: { ...B0, ...R0 }, focus: [[0, ['S6', 'S8', 'S10', 'CB1', 'aF1', 'aF2']]],
      pos: { aF1: [[0, [-3, 9]], [1.3, [-1, 13.5]], [2.8, [-8, 9]], [4.6, [-8, 24]], [6.4, [-2, 17]], [8.2, [6, 10]]],
        aF2: [[0, [5, 9]], [1.6, [3, 14]], [3.4, [-3, 12]], [5.4, [2, 18]], [7.4, [8, 9]]],
        S8: [[0, [-10, 6]], [1.6, [-11, 5.5]]], CB1: [[2.6, [-9, 30]], [3.4, [-9, 27]]], S10: [[5.4, [10, 6]], [6.6, [11, 4.5]]] },
      carry: [[0, .8, 'S6'], [1.7, 2.5, 'S8'], [3.4, 4.0, 'CB1'], [5.0, 5.7, 'S6'], [6.6, 7.5, 'S10'], [8.4, 99, 'S6']],
      ball: [[.8, '@S6'], [1.7, '@S8'], [2.5, '@S8'], [3.4, '@CB1'], [4.0, '@CB1'], [5.0, '@S6'], [5.7, '@S6'], [6.6, '@S10'], [7.5, '@S10'], [8.4, '@S6']] });
    // 1 · nunca solo: el que tiene el balón tiene dos pases a los lados y uno por detrás; si presionan a uno, el otro queda libre
    const u = T.UNO, b = T.UNOB, c = T.UNOC;
    const B1 = { ...BASE_B, S6: [0, 14], S8: [-8, 12], S10: [8, 12], CB1: [-3, 21] }, R1 = { ...BASE_R, aF1: [-2, 6], aF2: [6, 10] };
    P.push({ t0: u, base: { ...B1, ...R1 }, focus: [[u, ['S6', 'S8', 'S10', 'CB1']], [c, ['S6', 'S8', 'S10', 'aF1']]],
      pos: { S6: [[u, [0, 15]], [u + 1.4, [0, 14]]], aF1: [[c, [-2, 7]], [c + 1.3, [-4.6, 11]]], S10: [[c + 1.4, [8, 12]], [c + 2.4, [9, 11]]] },
      carry: [[u, c + 1.7, 'S6'], [c + 2.5, 99, 'S10']],
      ball: [[c + 1.7, '@S6'], [c + 2.5, '@S10']],
      arrows: [[b + .2, b + 1.5, [-.8, 13.4], [-6.6, 12.2]], [b + 1.5, b + 2.8, [.8, 13.4], [6.6, 12.2]], [b + 2.8, c, [-.4, 15], [-2.7, 19.6]], [c + 1.3, T.DOS, [.8, 13.4], [6.6, 12.2]]] });
    // 2 · escalonados: los extremos abren, los interiores se meten a la espalda de los medios
    const d = T.DOS, e = T.DOSB, f = T.DOSC;
    const B2 = { GK: [0, 46], CB1: [-10, 22], CB2: [10, 22], LB: [-20, 12], RB: [20, 12], S6: [0, 8], S8: [-9, 2], S10: [9, 2], LW: [-16, -10], RW: [16, -10], S9: [0, -18] };
    const R2 = { aGK: [0, -48], aD1: [-16, -22], aD2: [-6, -24], aD3: [6, -24], aD4: [16, -22], aM1: [-14, -5], aM2: [-5, -4], aM3: [5, -4], aM4: [14, -5], aF1: [-4, 12], aF2: [5, 14] };
    P.push({ t0: d, base: { ...B2, ...R2 }, focus: [[d, ['S6', 'S8', 'S10', 'S9']], [e, ['LW', 'RW', 'S6']], [f, ['S8', 'S10', 'aM2', 'aM3']]],
      pos: { LW: [[e + .1, [-16, -10]], [e + 1.8, [-25, -11]]], RW: [[e + .1, [16, -10]], [e + 1.8, [21, -11]]],
        S8: [[f + .1, [-9, 2]], [f + 2.2, [-10, -11]]], S10: [[f + .3, [9, 2]], [f + 2.4, [10, -11]]] },
      carry: [[d, 99, 'S6']], ball: [[0, 0, 0, 0]],
      arrows: [[e + .1, f, [-16, -10], [-24.4, -11]], [f + .1, T.DOSD, [-9, 1], [-10, -9.6]]] });
    // 2b · si el rival cierra por dentro, por fuera; si abre, por dentro
    const g = T.DOSD, h = T.DOSE;
    const B2b = { ...B2, LW: [-25, -11], RW: [21, -11], S8: [-10, -11], S10: [10, -11] };
    P.push({ t0: g, base: { ...B2b, ...R2 }, focus: [[g, ['S6', 'LW', 'aM1', 'aM2']]],
      pos: { aM1: [[g + .1, [-14, -5]], [g + 1.4, [-9, -6]]], aM2: [[g + .1, [-5, -4]], [g + 1.4, [-3, -6]]], aM3: [[g + .1, [5, -4]], [g + 1.4, [3, -6]]], aM4: [[g + .1, [14, -5]], [g + 1.4, [9, -6]]],
        S6: [[g, [0, 8]], [g + 1.4, [-2, 7]]] },
      carry: [[g, g + 1.6, 'S6'], [g + 2.7, 99, 'LW']], ball: [[g + 1.6, '@S6'], [g + 2.7, '@LW']],
      arrows: [[g + 1.2, h, [-1.4, 6], [-23.6, -10]]] });
    const R2c = { ...R2, aM1: [-9, -6], aM2: [-3, -6], aM3: [3, -6], aM4: [9, -6] };
    P.push({ t0: h, base: { ...B2b, ...R2c }, focus: [[h, ['S6', 'S10', 'aM3', 'aM4']]],
      pos: { aM3: [[h + .1, [3, -6]], [h + 1.0, [3, -2]]], aM4: [[h + .1, [9, -6]], [h + 1.0, [16, -5]]], aM1: [[h + .1, [-9, -6]], [h + 1.0, [-15, -5]]], aM2: [[h + .1, [-3, -6]], [h + 1.0, [-4, -2]]] },
      carry: [[h, h + 1.0, 'S6'], [h + 1.8, 99, 'S10']], ball: [[h + 1.0, '@S6'], [h + 1.8, '@S10']],
      arrows: [[h + .7, T.TRES, [.6, 6.6], [9.4, -9.6]]] });
    // 3 · al perderlo: el rival roba cerca del área y ya hay tres alrededor; uno presiona y los otros cierran el pase
    const p = T.TRES, q = T.TRESB, r = T.TRESC;
    const B3 = { GK: [0, 40], CB1: [-9, 6], CB2: [9, 6], LB: [-20, -8], RB: [20, -8], S6: [2, -12], S8: [-5, -21], S10: [7, -22], LW: [-24, -28], RW: [24, -30], S9: [-1, -33] };
    const R3 = { aGK: [0, -48], aD1: [-15, -38], aD2: [-5, -40], aD3: [5, -40], aD4: [15, -38], aM1: [-13, -26], aM2: [-3, -29], aM3: [11, -27], aM4: [19, -23], aF1: [-4, -6], aF2: [6, -4] };
    P.push({ t0: p, base: { ...B3, ...R3 }, focus: [[p, ['S10', 'aM3']], [q, ['S10', 'S8', 'S6', 'aM3']], [r, ['S10', 'S8', 'S6', 'aM3', 'aM2', 'aF2']]],
      pos: { S10: [[p, [6, -20]], [p + 1.0, [8, -24]], [q, [9, -24]], [r + .2, [9, -23.5]], [r + 1.7, [10.4, -21.6]]],
        aM3: [[p + .8, [11, -27]], [p + 1.2, [9.6, -25.4]], [q + .2, [10, -25]], [r + 1.7, [11.6, -20.6]]],
        S8: [[q + .1, [-5, -21]], [q + 1.8, [6.5, -22.5]]], S6: [[q + .2, [2, -12]], [q + 1.8, [9.5, -17.5]]], aF2: [[p, [6, -4]], [r, [8, -8]]] },
      carry: [[p, p + 1.15, 'S10'], [p + 1.25, r + 1.8, 'aM3'], [r + 2.0, 99, 'S10']], ball: [[0, 0, 0, 0]],
      arrows: [[r + .1, r + 1.8, [9, -23], [11, -21.4]], [r + 1.9, T.ENT, [10.4, -21], [9.8, -18.6]]] });
    // 4 · la tarea: 4 contra 4 + 3 comodines en 30 x 25 m; dos toques; si la pierden, 5 s para recuperarla
    const E = T.ENTB, R1t = T.R1, R2t = T.R2;
    const s1 = E + .2, s2 = s1 + 1.3, s3 = s2 + 1.3, s4 = s3 + 1.3, s5 = s4 + 1.3;
    const lo = R2t + .6;
    const LOOP = { carry: [], ball: [] }; const cyc = ['C3', 'D1', 'C1', 'D2', 'C2', 'D3'];
    for (let k = 0, tt = s5; tt + .5 < R2t - .3; k++, tt += 1.3) { const n = cyc[k % cyc.length]; LOOP.carry.push([tt + .1, tt + .5, n]); LOOP.ball.push([tt + .1, '@' + n], [tt + .5, '@' + n]); }
    P.push({ t0: T.ENT, drill: true, base: { ...DRILL }, focus: [[T.ENT, Object.keys(DRILL)], [R2t, ['D3', 'D4', 'D2', 'Y3']]],
      pos: { D1: [[s1, [-8, 9]], [s1 + 1.2, [-11, 11]]], D2: [[s2, [8, 9]], [s2 + 1.2, [11, 10]]], C1: [[s3, [0, 0]], [s3 + 1.2, [1, -2]]],
        Y1: [[s1, [-4, 4]], [s1 + 1.6, [-3, 7]], [s3 + 1, [3, 2]]], Y2: [[s2, [4, 4]], [s2 + 1.6, [7, 5]], [s4 + 1, [5, -1]]],
        Y3: [[R1t, [-4, -4]], [lo + .2, [-2.4, -8.4]], [lo + 1.6, [-5, -10]], [lo + 2.6, [-6, -9]]], Y4: [[R1t, [4, -4]], [lo + 2.2, [2, -6]]],
        D3: [[lo + .4, [-8, -9]], [lo + 1.7, [-5.4, -9.6]]], D4: [[lo + .3, [8, -9]], [lo + 1.6, [-.6, -7.8]]], D2: [[lo + .4, [11, 10]], [lo + 2.2, [4, 2]]] },
      carry: [[T.ENT, s1, 'D1'], [s1 + .7, s1 + 1.1, 'C2'], [s2 + .1, s2 + .5, 'D2'], [s3 + .1, s3 + .5, 'C1'], [s4 + .1, s4 + .5, 'D4'], ...LOOP.carry,
        [R2t + .3, lo - .1, 'D4'], [lo + .5, lo + 1.7, 'Y3'], [lo + 2.0, 99, 'D3']],
      ball: [[s1, '@D1'], [s1 + .7, '@C2'], [s1 + 1.1, '@C2'], [s2 + .1, '@D2'], [s2 + .5, '@D2'], [s3 + .1, '@C1'], [s3 + .5, '@C1'], [s4 + .1, '@D4'], [s4 + .5, '@D4'],
        ...LOOP.ball, [R2t + .3, '@D4'], [lo - .1, '@D4'], [lo + .5, '@Y3']],
      arrows: [[lo + .6, lo + 1.8, [-.6, -7.4], [-4.4, -9.4]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_B[name] || BASE_R[name] || DRILL[name];
    let q = !keys ? b : t <= keys[0][0] ? keys[0][1] : trackSmooth(keys, t);
    return ph.drill ? DMAP(q) : q;
  }
  // la tarea se dibuja en local (30 m de largo en x, 25 de ancho en z) y se coloca a lo largo del campo, lejos del círculo central
  const DMAP = q => [q[1], q[0] - 21];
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
    for (const n of Object.keys(BASE_B)) add(n, n === 'GK' ? { shirt: 0x1f9e5a, shorts: 0x1f9e5a, socks: 0x1f9e5a } : { shirt: RED, shorts: RED_S, socks: 0x10121a });
    for (const n of Object.keys(BASE_R)) add(n, n === 'aGK' ? { shirt: 0x222226, shorts: 0x222226, socks: 0x222226 } : { shirt: CEL, shorts: CEL_S, socks: WHT });
    for (const n of Object.keys(DRILL)) add(n, n[0] === 'D' ? { shirt: RED, shorts: RED_S, socks: 0x10121a } : n[0] === 'Y' ? { shirt: YEL, shorts: 0x222226, socks: YEL } : { shirt: WHT, shorts: WHT, socks: WHT });
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.sq = makeSquare(-12.5, 12.5, -36, -6); scene.add(S.sq);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [8, 7, 28], [0, 0, 12], 46], [T.UNO - .05, [5, 9, 30], [-1, 0, 12], 46],                                   // gancho: a ras, se la pasan
      [T.UNO, [30, 21, 14], [3, 0, 13.4], 46], [T.DOS - .05, [30, 22, 13.4], [3, 0, 13.2], 46],                                  // 1 · nunca solo
      [T.DOS, [-9, 34, 30], [-9, 0, 0], 52], [T.DOSD - .05, [-12, 44, 10], [-12, 0, -5], 58],                                // 2 · escalonados
      [T.DOSD, [-12, 44, 10], [-12, 0, -5], 58], [T.DOSE - .05, [-12, 44, 10], [-12, 0, -5], 58], [T.DOSE, [5, 34, 29], [5, 0, 0], 52], [T.TRES - .05, [5, 34, 28], [5, 0, 0], 52],
      [T.TRES, [16, 24, -4], [6, 0, -21], 50], [T.FIFA - .05, [16, 26, -2], [6, 0, -18], 50],                          // 3 · al perderlo
      [T.FIFA, [18, 34, 6], [5, 0, -16], 54], [T.ENT - .05, [18, 36, 8], [5, 0, -16], 54],
      [T.ENT, [0, 40, 12], [0, 0, -20], 52], [T.SIG - .05, [2, 40, 11], [0, 0, -20], 52],                                   // 4 · la tarea
      [T.SIG, [0, 44, 14], [0, 0, -21], 54], [T.END + 4, [-3, 44, 12], [0, 0, -21], 54],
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
    S.sq.visible = drill;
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
      const ringOn = on && (!drill || t >= T.R2);
      if (ringOn) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.25 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    rollBall(S.ball, bp[0], bp[1], .22 + bp[2], .22);
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && t < T.SIG) setArrow(S.arrow, ph.drill ? DMAP(arr[2]) : arr[2], ph.drill ? DMAP(arr[3]) : arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
