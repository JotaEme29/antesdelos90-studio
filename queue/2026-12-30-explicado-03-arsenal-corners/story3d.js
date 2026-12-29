// Explicado por un entrenador · N.º 3 · ¿Por qué el Arsenal marcaba tantos goles de córner? (3D, motor v3 y movimiento fluido v3.1).
// Base: el n.º 2 (queue/2026-12-29-explicado-02-barca-linea-alta). El Arsenal (rojo, pantalón blanco, sin escudos) ataca la portería
// de z = -52.5; el córner se saca desde x = +34 (derecha del atacante: Saka, zurdo, balón cerrado). El rival, azul marino genérico.
// Nada de jugadas reales dibujadas como tales: son córneres tipo, con lo que cuentan las fuentes (balón cerrado al área pequeña,
// el sitio del portero ocupado, salida en grupo con la señal del brazo, uno en el camino de un defensor quieto y sin agarrar, y Gabriel
// llegando desde atrás). Solo en color los que cuentan; una flecha cada vez.
(function () {
  const { ease, lerp, clamp } = U;
  const RED = 0xd8121f, RED_S = 0xf4f4f4, NAV = 0x1d2b4f, NAV_S = 0x1d2b4f, YEL = 0xf2d21a, BLU = 0x2a6fdb, GREY = new THREE.Color(0x7d838c);
  let S;
  const FLAG = [33.4, -51.9];
  // córner tipo: el Arsenal agrupado en el punto de penalti; el rival, tres en zona en el área pequeña y marcas al hombre
  const BASE_A = { TK: FLAG, G6: [-.5, -40.6], R1: [1.2, -41.2], R2: [-2.2, -41.5], S1: [2.4, -40.4], O1: [.9, -50.4], F1: [0, -34.5], CB: [-6, -16], CB2: [7, -15] };
  const BASE_R = { rGK: [0, -51.9], Z1: [-4, -49.6], Z2: [0, -48.9], Z3: [4, -49.6], M1: [-.4, -42.1], M2: [1.2, -42.6], M3: [2.6, -41.6], M4: [-9, -44], M5: [11, -45], rF: [-3, -21] };
  // la tarea (medio campo): L lanzador, A atacantes (amarillo), D defensas (azul), G portero
  const DRILL = { L: FLAG, A1: [-.4, -40.8], A2: [1.0, -41.3], A3: [-1.8, -41.6], A4: [2.1, -40.6], A5: [.4, -42.0], A6: [-.6, -39.4],
    G: [0, -51.9], D1: [-4, -49.6], D2: [0, -48.9], D3: [4, -49.6], D4: [-.4, -43.0], D5: [1.4, -43.2] };
  const NUM = { TK: 7, G6: 6, R1: 29, R2: 23, S1: 5, O1: 12, F1: 41, CB: 2, CB2: 3, rGK: 1, Z1: 4, Z2: 5, Z3: 6, M1: 3, M2: 2, M3: 8, M4: 10, M5: 11, rF: 9,
    L: 7, A1: 2, A2: 9, A3: 4, A4: 11, A5: 8, A6: 6, G: 1, D1: 3, D2: 5, D3: 4, D4: 6, D5: 2 };
  const isR = n => n[0] === 'r' || 'ZM'.includes(n[0]) || n[0] === 'D' || n === 'G';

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

  // ---------------------------------------------------------------- guion de cada tramo
  // pos: {nombre: [[t, [x, z]], ...]}; ball: [[t, x, z, arco, altura final] | [t, '@nombre']]; focus: [[t, [en color]]]; arrows: una cada vez
  // córner tipo: saque en k, llega en k + 1.4 al punto p (a 2 m de altura) y el remate entra en la portería
  const corner = (k, p, goal, arc = 7) => [[k, FLAG[0], FLAG[1], 0, 0], [k + 1.4, p[0], p[1], arc, 2.0], [k + 1.9, goal[0], -52.7, .4, 1.1], [k + 2.4, goal[0] * 1.05, -53.4, 0, 0]];
  function phases(T) {
    const P = [];
    // 0 · gancho: córner cerrado de Saka, Gabriel llega desde atrás y gol de cabeza
    P.push({ t0: 0, base: { ...BASE_A, ...BASE_R }, focus: [[0, ['TK', 'G6', 'rGK']]],
      pos: { G6: [[.3, [-.5, -40.6]], [1.1, [-1.6, -43.5]], [2.0, [1.0, -48.0]], [3.2, [3.0, -45.5]]], M1: [[.5, [-.4, -42.1]], [2.0, [-.2, -45.6]]],
        R1: [[.4, [1.2, -41.2]], [1.9, [4.6, -48.4]]], R2: [[.4, [-2.2, -41.5]], [2.0, [-6.4, -49.2]]], S1: [[.4, [2.4, -40.4]], [1.2, [.4, -43.4]]],
        M2: [[.6, [1.2, -42.6]], [2.0, [4.0, -47.6]]], M3: [[.6, [2.6, -41.6]], [1.4, [1.2, -43.9]]] },
      ball: corner(.6, [1.0, -48.5], [2.2]) });
    // 0b · «este año, uno solo»: el mismo córner, pero el rival lo despeja
    const e = T.ESTE;
    P.push({ t0: e, base: { ...BASE_A, ...BASE_R }, focus: [[e, ['G6', 'Z2']]],
      pos: { G6: [[e + .5, [-.5, -40.6]], [e + 1.4, [-1.4, -43.6]], [e + 2.3, [.6, -47.0]]], Z2: [[e + 1.2, [0, -48.9]], [e + 2.0, [.4, -48.2]]],
        R1: [[e + .5, [1.2, -41.2]], [e + 2.0, [4.4, -48.2]]], R2: [[e + .5, [-2.2, -41.5]], [e + 2.0, [-6, -49]]], M1: [[e + .6, [-.4, -42.1]], [e + 2.2, [-.2, -46]]] },
      ball: [[e + .7, FLAG[0], FLAG[1], 0, 0], [e + 2.1, .4, -48.0, 7, 2.1], [e + 3.4, -12, -33, 6, 0]] });
    // 1 · balón cerrado al área pequeña (Saka, zurdo, desde la derecha)
    const u = T.UNO, ub = T.UNOB;
    P.push({ t0: u, base: { ...BASE_A, ...BASE_R }, focus: [[u, ['TK', 'rGK']], [ub, ['TK', 'G6', 'rGK']]],
      pos: { G6: [[ub + .7, [-.5, -40.6]], [ub + 1.4, [-1.4, -43.6]], [ub + 2.4, [1.6, -48.2]], [ub + 3.6, [3.4, -45.6]]],
        R1: [[ub + .7, [1.2, -41.2]], [ub + 2.2, [4.6, -48.4]]], R2: [[ub + .7, [-2.2, -41.5]], [ub + 2.4, [-6.4, -49.2]]], S1: [[ub + .7, [2.4, -40.4]], [ub + 1.5, [.4, -43.4]]],
        M1: [[ub + .8, [-.4, -42.1]], [ub + 2.4, [-.2, -45.8]]], M3: [[ub + .8, [2.6, -41.6]], [ub + 1.6, [1.2, -43.9]]] },
      ball: corner(ub + 1.0, [1.6, -48.7], [-1.6]), arrows: [[u + .3, ub + 1.0, [32.6, -51.4], [3.4, -49.0]]] });
    // 2 · el portero no puede salir: su sitio, ocupado (uno, quieto, delante de él)
    const d = T.DOS, db = T.DOSB;
    P.push({ t0: d, base: { ...BASE_A, ...BASE_R, O1: [.9, -50.4], S1: [-1.4, -50.8] }, focus: [[d, ['rGK']], [db, ['rGK', 'O1', 'S1']]],
      pos: { rGK: [[d + .6, [0, -51.9]], [d + 1.6, [.5, -51.3]], [db + .6, [.5, -51.3]], [db + 1.4, [0, -51.8]]] },
      ball: [[0, FLAG[0], FLAG[1], 0, 0]], arrows: [[d + .4, db + 1.4, [.2, -51.2], [3.2, -47.4]]] });
    // 3 · carreras desde atrás: con el brazo salen todos; uno se queda en el camino de la marca de Gabriel, quieto; Gabriel llega lanzado
    const b = T.BRAZO, c = T.CAMINO, g = T.GAB;
    P.push({ t0: T.TRES, base: { ...BASE_A, ...BASE_R }, focus: [[T.TRES, ['G6', 'R1', 'R2', 'S1']], [c, ['S1', 'M1', 'G6']], [g, ['G6', 'M1']]],
      pos: { R1: [[b + .6, [1.2, -41.2]], [b + 2.2, [4.6, -48.4]]], R2: [[b + .6, [-2.2, -41.5]], [b + 2.4, [-6.4, -49.2]]],
        S1: [[b + .6, [2.4, -40.4]], [b + 1.8, [-.6, -43.0]]], G6: [[b + .6, [-.5, -40.6]], [b + 2.4, [-2.8, -39.2]], [g + .2, [-2.8, -39.2]], [g + 1.0, [-2.4, -43.4]], [g + 2.0, [.8, -48.2]], [g + 3.2, [2.8, -45.6]]],
        M1: [[b + .7, [-.4, -42.1]], [b + 2.4, [-2.2, -40.6]], [g + .3, [-2.2, -40.6]], [g + 1.1, [-1.2, -42.3]]],
        M2: [[b + .7, [1.2, -42.6]], [b + 2.3, [4.0, -47.6]]], M3: [[b + .7, [2.6, -41.6]], [b + 2.0, [-5.6, -48.4]]] },
      ball: corner(g + .6, [.8, -48.6], [2.0]),
      arrows: [[b + .6, c, [1.4, -41.6], [4.4, -47.6]], [c + .3, g, [2.2, -41.0], [-.2, -42.6]], [g + .2, g + 2.2, [-2.8, -39.6], [.6, -47.2]]] });
    // 4 · qué cambió: el de la pantalla agarra a su marca; falta en ataque y el córner se pierde
    const k = T.CAMBIO;
    P.push({ t0: k, base: { ...BASE_A, ...BASE_R, S1: [-.6, -43.0], M1: [-.2, -43.8] }, focus: [[k, ['S1', 'M1']], [T.MENOS, []]],
      pos: { S1: [[k + .3, [-.6, -43.0]], [k + 1.4, [-.4, -44.4]]], M1: [[k + .3, [-.2, -43.8]], [k + 1.4, [-.1, -45.2]]],
        G6: [[k + .3, [-2.8, -39.2]], [k + 1.6, [.6, -47.0]]], R1: [[k + .3, [1.2, -41.2]], [k + 1.6, [4.6, -48.4]]] },
      ball: [[k + .4, FLAG[0], FLAG[1], 0, 0], [k + 1.6, .8, -48.0, 7, 2.1], [k + 1.9, .8, -48.0, .3, 0]] });
    // 5 · la tarea: salen del punto de penalti con el brazo; cada uno a su sitio; balón cerrado; gol de primer toque
    const E = T.ENT, sa = T.SALEN, ro = T.ROLES;
    const RUN = (t0) => ({ A1: [[t0, DRILL.A1], [t0 + 1.4, [.6, -50.6]]], A2: [[t0, DRILL.A2], [t0 + 1.5, [4.4, -48.6]]], A3: [[t0, DRILL.A3], [t0 + 1.6, [.4, -48.4]]],
      A4: [[t0, DRILL.A4], [t0 + 1.7, [-6.6, -49.4]]], A5: [[t0, DRILL.A5], [t0 + 1.0, [-.2, -43.6]]], A6: [[t0, DRILL.A6], [t0 + 1.2, [0, -35.4]]],
      D4: [[t0 + .1, DRILL.D4], [t0 + 1.2, [-.4, -44.2]]], D5: [[t0 + .1, DRILL.D5], [t0 + 1.6, [3.4, -47.4]]] });
    P.push({ t0: E, drill: true, base: { ...DRILL }, focus: [[E, Object.keys(DRILL)], [sa, ['L', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6']], [ro, ['A1', 'A2', 'A3', 'A4']]],
      pos: RUN(sa + .9), ball: [[0, FLAG[0], FLAG[1], 0, 0], [ro + 1.4, FLAG[0], FLAG[1], 0, 0], [ro + 2.8, .4, -48.6, 7, 2.0], [ro + 3.3, -1.4, -52.7, .4, 1.1], [ro + 3.8, -1.5, -53.4, 0, 0]],
      arrows: [[sa + .9, ro, [-1.8, -41.8], [.3, -47.6]], [ro + .2, ro + 1.4, [-1.8, -41.8], [-6.2, -48.6]]] });
    // 5b · la regla: agarrar o empujar = córner perdido (el de la pantalla, pegado a su defensa)
    const rg = T.REGLA, endPos = q => q[q.length - 1][1]; const R0 = RUN(0); const after = Object.fromEntries(Object.entries(R0).map(([n, q]) => [n, endPos(q)]));
    P.push({ t0: rg, drill: true, base: { ...DRILL, ...after, A5: [-.3, -43.8], D4: [-.2, -44.5] }, focus: [[rg, ['A5', 'D4']]],
      pos: { A5: [[rg + .4, [-.3, -43.8]], [rg + 1.2, [-.1, -44.3]], [rg + 2.0, [-.4, -44.0]]], D4: [[rg + .4, [-.2, -44.5]], [rg + 1.2, [.1, -45.0]]] },
      ball: [[0, FLAG[0], FLAG[1], 0, 0]] });
    // 5c · dos puntos: otro córner, a la primera dentro del área pequeña
    const dp = T.DOSP;
    P.push({ t0: dp, drill: true, base: { ...DRILL }, focus: [[dp, ['L', 'A3']]], pos: RUN(dp + .15),
      ball: [[dp + .5, FLAG[0], FLAG[1], 0, 0], [dp + 1.8, .4, -48.6, 7, 2.0], [dp + 2.2, 1.6, -52.7, .4, 1.1], [dp + 2.6, 1.7, -53.4, 0, 0]] });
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
    sun.intensity = 1.5; sun.color.set(0xfff0dc); sun.position.set(40, 45, -10); hemi.intensity = .95; r.toneMappingExposure = 1.0; setSky(scene, '#1d2c4c', '#8aa4c8');
    S.pl = {}; let i = 0;
    const add = (n, o) => { const p = makePerson({ skin: i, hair: i + 2, num: NUM[n], ...o }); p.scale.setScalar(1.15); scene.add(p); S.pl[n] = p; i++; };
    for (const n of Object.keys(BASE_A)) add(n, { shirt: RED, shorts: RED_S, socks: RED_S });
    for (const n of Object.keys(BASE_R)) add(n, n === 'rGK' ? { shirt: 0x1f9e5a, shorts: 0x1f9e5a, socks: 0x1f9e5a } : { shirt: NAV, shorts: NAV_S, socks: NAV });
    for (const n of Object.keys(DRILL)) add(n, n === 'G' ? { shirt: 0x1f9e5a, shorts: 0x1f9e5a, socks: 0x1f9e5a } : (n[0] === 'A' || n === 'L') ? { shirt: YEL, shorts: 0x222226, socks: YEL } : { shirt: BLU, shorts: 0x222226, socks: BLU });
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    S.keys = [
      [0, [21, 13, -30], [3, 0, -47], 50], [T.ESTE - .05, [19, 12, -32], [2, 0, -47], 48],                               // gancho: el córner y el gol
      [T.ESTE, [-17, 12, -31], [1, 0, -46], 50], [T.UNO - .05, [-16, 12, -33], [1, 0, -46], 48],                       // «uno solo»: lo despejan
      [T.UNO, [34, 10, -37], [4, 0, -49], 46], [T.DOS - .05, [32, 9.5, -38], [3, 0, -49], 44],                          // 1 · el balón cerrado
      [T.DOS, [13, 6.5, -41], [0, 1, -50.5], 44], [T.TRES - .05, [12, 6.5, -42], [0, 1, -50.5], 42],                    // 2 · el sitio del portero
      [T.TRES, [2, 19, -24], [0, 0, -44], 52], [T.GAB - .05, [2, 18, -26], [0, 0, -44.5], 50],                          // 3 · desde atrás
      [T.GAB, [-14, 11, -34], [0, 0, -46], 50], [T.CAMBIO - .05, [-13, 11, -35], [0, 0, -46], 48],
      [T.CAMBIO, [12, 9, -36], [0, 0, -45], 46], [T.MENOS - .05, [11, 9, -37], [0, 0, -45], 44],                       // 4 · el agarrón
      [T.MENOS, [0, 22, -24], [0, 0, -48.5], 54], [T.ENT - .05, [0, 21, -26], [0, 0, -48.5], 54],                             // toda la Premier
      [T.ENT, [3, 21, -25], [2, 0, -48], 54], [T.REGLA - .05, [3, 20, -27], [2, 0, -48], 52],                            // 5 · la tarea
      [T.REGLA, [10, 8, -36], [0, 0, -45], 46], [T.DOSP - .05, [9, 8, -37], [0, 0, -45], 44],
      [T.DOSP, [20, 13, -31], [3, 0, -47], 50], [T.SIG - .05, [19, 13, -32], [3, 0, -47], 50],
      [T.SIG, [3, 21, -25], [2, 0, -48], 54], [T.END + 4, [0, 21, -27], [2, 0, -48], 54],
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
