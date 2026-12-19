// «El primer día del nuevo» (Míster Toni n.º 9, 3D). T = tiempos de la voz (los calcula render.py).
// Entrenamiento en el campo de Toni. Rondo 5 contra 2 en el círculo central (cuadrado de 12 x 12 con cuatro conos).
// Nico, el nuevo, lleva todavía la camiseta verde de su antiguo club (se le reconoce siempre); el resto, de azul; los dos
// del medio del rondo, con peto naranja. Solo en color los que cuenta la voz (anillo); el resto, en gris. Una flecha cada vez.
// Día 2: parejas por puesto (Hugo y Nico, banda izquierda) y la jugada «si yo subo por fuera, tú te metes por dentro».
// Día 3: Hugo espera a Nico para calentar. Cierre: Hugo (mañana, Las posiciones) y Nico junto al banquillo.
// Base: queue/2026-12-19-mister-toni-crack/story3d.js.
(function () {
  const { ease, lerp, clamp, mat, box } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, TONI = 0x34508a, PETO = 0xf07a18, NICOC = 0x2f9e5a, GREY = new THREE.Color(0x7d838c);
  let S;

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
  function setArrow(a, p, q, e, sc) {
    if (!p || e <= 0) { a.visible = false; return; } a.visible = true; sc = sc || 1;
    const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) * e;
    const { piv, shaft, head } = a.userData; const sl = Math.max(.01, L - 2.0 * sc);
    piv.rotation.y = Math.atan2(dx, dz); shaft.scale.set(sc, 1, sl); shaft.position.z = sl / 2; head.position.z = sl; head.scale.setScalar(sc);
    a.position.x = p[0]; a.position.z = p[1];
  }
  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) m.color.copy(c).lerp(GREY, g);
  }
  function prep(p) {
    const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
    p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); S.scene.add(p.userData.ring);
  }
  function ring(p, t, on) {
    const rg = p.userData.ring; rg.visible = !!on; if (!on) return;
    rg.position.set(p.position.x, .03, p.position.z); const s = .9 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s);
  }
  function put(p, xz, sc) { p.visible = true; p.scale.setScalar(sc || 1.2); p.position.set(xz[0], 0, xz[1]); }

  // ---------------------------------------------------------------- el rondo
  // los cinco de fuera (Nico, cerca de la cámara, en z +) y los dos del medio
  const RO = { tH: [-6.4, -1.6], tL: [-2.6, -6.4], tB: [3.4, -6.4], tX: [6.4, -.8], NICO: [.4, 6.4] };
  const RN = ['tH', 'tL', 'tB', 'tX', 'NICO'];
  const PASS = .55;
  // secuencia de pases: [[t de salida, quién recibe], ...]; el primero es quien la tiene al empezar
  function seq(t0, t1, order, dt) { const s = []; let k = 0; for (let t = t0; t < t1; t += dt) s.push([t, order[k++ % order.length]]); return s; }
  function holderPos(n, t) { const p = rondoPos(n, t); return [p[0] * .86, p[1] * .86]; }     // el balón, un paso hacia dentro
  function rondoPos(n, t) {
    const b = RO[n]; const w = .35 * Math.sin(t * 1.7 + n.length * 2.1);                    // se mueven un poco por su lado
    return Math.abs(b[0]) > Math.abs(b[1]) ? [b[0], b[1] + w] : [b[0] + w, b[1]];
  }
  function ballRondo(sq, t) {
    let i = 0; while (i + 1 < sq.length && t >= sq[i + 1][0]) i++;
    if (i === 0 || t >= sq[i][0] + PASS) return { at: holderPos(sq[i][1], t), who: sq[i][1], moving: false };
    const a = holderPos(sq[i - 1][1], sq[i][0]), b = holderPos(sq[i][1], sq[i][0] + PASS), u = (t - sq[i][0]) / PASS;
    return { at: [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], who: sq[i][1], from: sq[i - 1][1], moving: true };
  }
  // dos del medio: van hacia el balón, con retraso
  function petoPos(k, sq, t) {
    const b = ballRondo(sq, t - .35).at; const side = k ? 1 : -1;
    const dx = b[0], dz = b[1], L = Math.hypot(dx, dz) || 1;
    return [b[0] * .45 + side * 1.4 * (-dz / L), b[1] * .45 + side * 1.4 * (dx / L)];
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    S.p = {};
    const kid = (n, shirt, num, i) => { const p = makePerson({ kid: true, shirt, shorts: BLUE_S, socks: shirt === NICOC ? 0xf2f2f2 : BLUE, skin: i, hair: i + 2, num }); scene.add(p); S.p[n] = p; prep(p); return p; };
    kid('tH', BLUE, 3, 0); kid('tL', BLUE, 4, 1); kid('tB', BLUE, 10, 2); kid('tX', BLUE, 7, 3);
    kid('NICO', NICOC, 17, 5);
    kid('p1', PETO, 8, 4); kid('p2', PETO, 6, 6);
    for (let k = 1; k <= 7; k++) kid('e' + k, BLUE, [2, 5, 9, 11, 14, 15, 16][k - 1], k + 6);
    for (const n of ['rA', 'rB']) { const p = makePerson({ kid: true, shirt: RIV, shorts: RIV_S, socks: RIV, skin: n === 'rA' ? 2 : 4, hair: 1, num: n === 'rA' ? 2 : 7 }); scene.add(p); S.p[n] = p; prep(p); }
    S.p.NICO.userData.ring.material.color.set(0xffcc00);
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni); prep(S.toni);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.balls = []; for (let k = 0; k < 7; k++) { const b = makeBall(); b.scale.setScalar(2.0); scene.add(b); S.balls.push(b); }   // calentamiento por parejas
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.cones = new THREE.Group(); scene.add(S.cones);
    for (const [cx, cz] of [[-7.5, -7.5], [7.5, -7.5], [-7.5, 7.5], [7.5, 7.5]]) { const c = makeCone(1.4); c.position.set(cx, 0, cz); S.cones.add(c); }
    S.bag = makeBag(); S.bag.scale.setScalar(.75); scene.add(S.bag);
    S.bench = box(3.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-38.5, .45, 4); scene.add(S.bench);

    // secuencias del rondo
    const day1 = ['tL', 'tB', 'tX', 'tB', 'tL', 'tH', 'tX', 'tL', 'tH', 'tB'];
    S.sq0 = seq(-.6, T.LLEGA, day1, 1.15);                                       // gancho: a Nico no le llega
    S.sq1 = seq(T.RONDO - .2, T.DISC, day1, 1.15);
    S.sq2 = seq(T.REGLA1 - .4, T.PUNTO + 1.2, ['tX', 'tB', 'tL', 'tH', 'tL', 'tB'], 1.2).concat([[T.PUNTO + 1.2, 'tX'], [T.PUNTO + 2.6, 'tH']]);
    S.sq3 = [[T.PARA - 1, 'tH'], [T.SIGUI + .45, 'NICO'], [T.SIGUI + 1.6, 'tL']].concat(seq(T.SIGUI + 2.8, T.ERROR, ['tB', 'NICO', 'tX', 'tH', 'NICO', 'tL'], 1.05));
    S.sq4 = seq(T.LECCION - .3, T.PASA + .1, ['tX', 'tB', 'tH'], 1.0).concat([[T.PASA + .1, 'NICO'], [T.PASA + 1.3, 'tL']]);

    S.keys = [
      [0, [5.6, 2.3, 1.2], [.2, 1.1, 6.2], 44], [T.LLEGA - .05, [5.0, 2.2, 1.8], [.2, 1.1, 6.2], 40],                    // gancho: Nico la pide
      [T.LLEGA, [-33.6, 1.8, 6.0], [-36.9, 1.2, 14], 40], [T.PAREJAS - .05, [-33.8, 1.8, 3.6], [-36.6, 1.2, 8.5], 40],       // llega con su bolsa
      [T.PAREJAS, [29, 6, 9], [4, 0, 0], 46], [T.SOLO - .05, [28, 5.5, 8], [6, 0, 0], 46],                                 // parejas
      [T.SOLO, [17.2, 1.9, 1.8], [21, 1.0, -1], 40], [T.RONDO - .05, [17.6, 1.9, 1.4], [21, 1.0, -1], 38],                  // Nico, solo
      [T.RONDO, [0, 14, 27], [0, 0, 3.5], 46], [T.PIDE - .05, [0, 14, 27], [0, 0, 3.5], 46],                                     // el rondo
      [T.PIDE, [0, 12, 25], [0, 0, 3.5], 46], [T.MALDAD - .05, [0, 12, 25], [0, 0, 3.5], 46],               // Nico la pide
      [T.MALDAD, [0, 14, 27], [0, 0, 3.5], 46], [T.DISC - .05, [0, 14, 27], [0, 0, 3.5], 46],
      [T.DISC, [5.4, 2.0, 6.0], [8.6, 1.5, 9.4], 42], [T.REGLA1 - .05, [5.8, 2.0, 6.4], [8.6, 1.5, 9.4], 40],          // Toni cambia la regla
      [T.REGLA1, [0, 14, 27], [0, 0, 3.5], 46], [T.PARA - .05, [0, 14, 27], [0, 0, 3.5], 46],                                     // rondo con la regla
      [T.PARA, [-6.8, 2.4, 14.6], [-.4, 1.1, 5.4], 40], [T.SIGUI - .05, [-6.2, 2.3, 14.0], [-.3, 1.1, 5.5], 38],                  // Hugo y Nico
      [T.SIGUI, [0, 14, 27], [0, 0, 3.5], 46], [T.HIELO - .05, [0, 14, 27], [0, 0, 3.5], 46],                             // ¡Nico! y pase
      [T.HIELO, [0, 14, 27], [0, 0, 3.5], 46], [T.ERROR - .05, [0, 14, 27], [0, 0, 3.5], 46],                                   // ya circula
      [T.ERROR, [5.4, 2.0, 6.0], [8.6, 1.5, 9.4], 42], [T.DIASIG - .05, [5.8, 2.0, 6.4], [8.6, 1.5, 9.4], 40],         // Toni corrige
      [T.DIASIG, [-11.5, 2.8, -12], [-15.3, 1, 2.5], 44], [T.EXPLICA - .05, [-11.8, 2.7, -11.4], [-15.3, 1, 2.5], 42],                      // Hugo y Nico, pareja
      [T.EXPLICA, [-24, 22, 4], [-24, 0, -8], 50], [T.TERCER - .05, [-24, 22, 3], [-24, 0, -9], 50],                     // por fuera / por dentro
      [T.TERCER, [-31.8, 2.0, -1.8], [-33.8, 1.2, 7.4], 44], [T.LECCION - .05, [-32, 2.0, -1.2], [-33.9, 1.2, 7.6], 42],   // día 3
      [T.LECCION, [0, 14, 27], [0, 0, 3.5], 46], [T.PASA - .05, [0, 14, 27], [0, 0, 3.5], 46], [T.PASA, [5.6, 2.3, 1.2], [.2, 1.1, 6.2], 44], [T.SIG - .05, [5.0, 2.2, 1.8], [.2, 1.1, 6.2], 40],                 // pase a Nico
      [T.SIG, [-30.2, 1.7, 1.8], [-31.6, 1.2, 6.4], 42], [T.PREG - .05, [-30.4, 1.7, 2.3], [-31.6, 1.25, 6.4], 40],         // Hugo
      [T.PREG, [-33.6, 1.6, 2.0], [-37.4, 1.15, 4.6], 42], [T.END + 4, [-34.0, 1.6, 2.4], [-37.4, 1.15, 4.6], 40],         // Nico, junto al banquillo
    ];
  };

  function hideAll() {
    for (const p of Object.values(S.p)) { p.visible = false; p.userData.ring.visible = false; }
    S.toni.visible = false; S.toni.userData.ring.visible = false; S.ball.visible = false; S.balls.forEach(b => b.visible = false);
    S.arrow.visible = false; S.cones.visible = false; S.bag.visible = false; S.bench.visible = true;
  }

  // rondo: sq = secuencia; focus = quiénes en color; extra(n, q) para gestos
  function rondo(t, sq, focus, extra) {
    S.cones.visible = true;
    const B = ballRondo(sq, t);
    for (const n of RN) {
      const p = S.p[n], xz = rondoPos(n, t); put(p, xz);
      face(p, xz, B.at); const q = { phase: t * 8 };
      if (extra) extra(n, q, B);
      pose(p, q); const on = focus.includes(n); tint(p, on ? 0 : .75); ring(p, t, on && focus.length < 5);
    }
    for (const [k, n] of [[0, 'p1'], [1, 'p2']]) {
      const p = S.p[n], xz = petoPos(k, sq, t), pr = petoPos(k, sq, t - .05); put(p, xz);
      face(p, xz, B.at); pose(p, { run: clamp(Math.hypot(xz[0] - pr[0], xz[1] - pr[1]) / .05 / 6, 0, 1), phase: t * 9 + k });
      tint(p, focus.includes(n) ? 0 : .75);
    }
    S.ball.visible = true; S.ball.position.set(B.at[0], .23, B.at[1]); S.ball.rotation.x = B.moving ? t * 8 : 0;
    // Toni, en la esquina del rondo
    put(S.toni, [8.6, 9.4], 1.15); face(S.toni, [8.6, 9.4], [0, 0]); pose(S.toni, { hold: 1, mood: .1 }); tint(S.toni, focus.includes('TONI') ? 0 : .6);
    return B;
  }

  // calentamiento por parejas (5 o 6 parejas en fila, pase de ida y vuelta); solo = Nico sin pareja
  function pairs(t, list, focus, nicoSolo) {
    list.forEach(([a, b], k) => {
      const x = -15 + k * 6; const pa = [x, -4], pb = [x, 4];
      put(S.p[a], pa); put(S.p[b], pb); face(S.p[a], pa, pb); face(S.p[b], pb, pa);
      const u = ((t + k * .37) % 2.4) / 2.4; const v = u < .5 ? ease(u * 2) : 1 - ease((u - .5) * 2);  // va y vuelve
      const bz = lerp(-3.2, 3.2, v); const bl = S.balls[k]; bl.visible = true; bl.position.set(x, .23, bz); bl.rotation.x = t * 6;
      pose(S.p[a], { kick: u < .08 ? 1 : 0 }); pose(S.p[b], { kick: u > .5 && u < .58 ? 1 : 0 });
      for (const n of [a, b]) { const on = focus.includes(n); tint(S.p[n], on ? 0 : .75); ring(S.p[n], t, on); }
    });
    if (nicoSolo) {                                                       // Nico, solo, toca su balón
      const np = [21, -1]; put(S.p.NICO, np); face(S.p.NICO, np, [np[0] - 3, np[1] + 1]);
      const bl = S.balls[6]; bl.visible = true; const j = Math.sin(t * 3.2); bl.position.set(np[0] - .9 + .25 * j, .23, np[1] + .5); bl.rotation.x = t * 3;
      pose(S.p.NICO, { headDown: .45, mood: -.2, kick: j > .8 ? .4 : 0 }); tint(S.p.NICO, 0); ring(S.p.NICO, t, true);
    }
    put(S.toni, [0, -12], 1.15); face(S.toni, [0, -12], [0, 0]); pose(S.toni, { hold: 1, mood: .1 }); tint(S.toni, focus.includes('TONI') ? 0 : .6);
  }

  // día 2: la jugada de la banda izquierda (atacan hacia z negativo). Hugo sube por fuera; Nico se mete por dentro
  function wing(t) {
    const T = S.T, e = T.EXPLICA, d = T.DENTRO;
    const K = {
      tH: [[e, [-22, 6]], [e + .6, [-22, 6]], [d + .2, [-30, -16]], [T.TERCER, [-30.5, -20]]],
      NICO: [[e, [-29, -9]], [d, [-28.4, -10]], [d + 1.6, [-18, -15]], [T.TERCER, [-17, -16]]],
      e3: [[e, [-9, 4]]], tL: [[e, [-10, 18]]], e2: [[e, [4, 14]]], tB: [[e, [-2, -10]]], e4: [[e, [16, -14]]],
      rA: [[e, [-25, -19]], [d + .6, [-25, -19]], [d + 2.2, [-21, -17]]], rB: [[e, [-23, 1]], [d + .2, [-26, -6]]],
    };
    for (const [n, k] of Object.entries(K)) {
      const xz = track(k, t), pr = track(k, t - .05), sp = Math.hypot(xz[0] - pr[0], xz[1] - pr[1]) / .05;
      put(S.p[n], xz, 1.45); face(S.p[n], xz, sp > .4 ? [xz[0] + (xz[0] - pr[0]) * 20, xz[1] + (xz[1] - pr[1]) * 20] : [-9, 3]);
      pose(S.p[n], { run: clamp(sp / 7, 0, 1), phase: t * 9 + n.length });
      const on = n === 'tH' || n === 'NICO' || (n === 'rA' && t >= d); tint(S.p[n], on ? 0 : .78); ring(S.p[n], t, n === 'tH' || n === 'NICO');
    }
    S.ball.visible = true; S.ball.scale.setScalar(2.4); const pv = track(K.e3, t); S.ball.position.set(pv[0], .25, pv[1] - 1.1); S.ball.rotation.x = 0;
    if (t < d) setArrow(S.arrow, [-22, 4.5], [-30, -14], ease((t - e - .3) / .6));
    else setArrow(S.arrow, [-28.4, -11], [-19, -15], ease((t - d) / .6));
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; hideAll(); S.ball.scale.setScalar(2.0);
    const D1 = [['tH', 'e1'], ['tL', 'e2'], ['tB', 'e3'], ['tX', 'e4'], ['e5', 'e6']];
    if (t < T.LLEGA) {                                                     // gancho: rondo; a Nico no le llega
      rondo(t, S.sq0, ['NICO'], (n, q) => { if (n === 'NICO' && t > 1.2) { q.armsUp = .55 + .2 * Math.sin(t * 3); q.mood = -.1; } });
    } else if (t < T.PAREJAS) {                                            // llega por la banda, con su bolsa
      const np = track([[T.LLEGA, [-37, 18]], [T.PAREJAS, [-36.5, 8]]], t); put(S.p.NICO, np, 1.2); face(S.p.NICO, np, [np[0], np[1] - 5]);
      pose(S.p.NICO, { walk: 1, phase: t * 7, headDown: .15 }); tint(S.p.NICO, 0);
      S.p.NICO.userData.arms[1].sh.rotation.x = 0; S.bag.visible = true; S.bag.position.set(np[0] - .55, .22, np[1] + .1);
      for (const [k, n] of ['tH', 'tL', 'tB', 'e1', 'e2'].entries()) { const xz = [-26 + k * 2.4, 4 + (k % 2) * 1.6]; put(S.p[n], xz); face(S.p[n], xz, [xz[0] + 1, xz[1] - 1]); pose(S.p[n], { mood: .4 }); tint(S.p[n], .75); }
    } else if (t < T.SOLO) {
      pairs(t, D1, t < T.HECHAS ? ['TONI'] : [], true);
      tint(S.toni, t < T.HECHAS ? 0 : .6);
      if (t < T.HECHAS) { const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.4; u.arms[1].sh.rotation.z = -.5; }
    } else if (t < T.RONDO) {
      pairs(t, D1, [], true);
    } else if (t < T.DISC) {                                               // rondo del día 1
      const f = t < T.MALDAD ? ['NICO'] : ['tH', 'tL', 'tB', 'tX'];
      const B = rondo(t, S.sq1, f, (n, q) => { if (n === 'NICO' && t >= T.PIDE && t < T.MALDAD) { q.armsUp = .6 + .25 * Math.sin(t * 3); } if (n === 'NICO' && t >= T.MALDAD) q.mood = -.2; });
      void B;
    } else if (t < T.REGLA1) {                                             // Toni no da un discurso: cambia la regla
      rondo(T.DISC, S.sq1, ['TONI'], (n, q) => { q.mood = .1; });
      S.ball.visible = true; const u = S.toni.userData; pose(S.toni, { mood: .3 }); u.arms[1].sh.rotation.x = -1.5; u.arms[1].sh.rotation.z = -.3;
      face(S.toni, [8.6, 9.4], [0, 0]); tint(S.toni, 0); S.toni.userData.ring.visible = false;
    } else if (t < T.PARA) {                                               // con la regla
      const B = rondo(t, S.sq2, t < T.PUNTO ? ['tH', 'tL', 'tB', 'tX', 'NICO'] : ['tH', 'tL', 'tB', 'tX', 'NICO']);
      if (B.moving && B.from) setArrow(S.arrow, holderPos(B.from, t), holderPos(B.who, t), 1, .5);
    } else if (t < T.SIGUI) {                                              // Hugo se para y pregunta
      const tt = T.PARA + .2;
      rondo(t, S.sq3, ['tH', 'NICO'], (n, q) => { if (n === 'tH' && t >= T.COMO) q.mood = .4; if (n === 'NICO' && t >= T.NICO1) q.mood = .5; });
      face(S.p.tH, S.p.tH.position ? [S.p.tH.position.x, S.p.tH.position.z] : [0, 0], RO.NICO);
      face(S.p.NICO, [S.p.NICO.position.x, S.p.NICO.position.z], RO.tH); void tt;
      put(S.p.p1, [4, -1.5]); put(S.p.p2, [2.2, -3.6]); pose(S.p.p1, {}); pose(S.p.p2, {});
      const hp = track([[T.PARA, [-6.4, -1.6]], [T.COMO - .1, [-1.1, 4.5]]], t), hq = track([[T.PARA, [-6.4, -1.6]], [T.COMO - .1, [-1.1, 4.5]]], t - .05);
      const hs = Math.hypot(hp[0] - hq[0], hp[1] - hq[1]) / .05; put(S.p.tH, hp); face(S.p.tH, hp, RO.NICO); face(S.p.NICO, RO.NICO, hp);
      pose(S.p.tH, { walk: clamp(hs / 3, 0, 1), phase: t * 8, mood: t >= T.COMO ? .4 : 0 });
      S.ball.position.set(hp[0] + .55, .23, hp[1] + .55); ring(S.p.tH, t, true);
    } else if (t < T.ERROR) {                                              // ¡Nico! y ya circula
      const f = t < T.HIELO ? ['tH', 'NICO'] : ['tH', 'tL', 'tB', 'tX', 'NICO'];
      const B = rondo(t, S.sq3, f, (n, q) => { if (n === 'NICO' && t >= T.SIGUI + .5 && t < T.HIELO) q.mood = .7; if (n === 'tH' && t < T.SIGUI + .3) q.kick = 1; });
      if (t < T.HIELO && B.moving && B.from) setArrow(S.arrow, holderPos(B.from, t), holderPos(B.who, t), 1, .5);
    } else if (t < T.DIASIG) {                                             // Toni corrige su error
      rondo(T.ERROR, S.sq3, ['TONI']); pose(S.toni, { mood: .2, headDown: .25 }); face(S.toni, [8.6, 9.4], [0, 0]); tint(S.toni, 0);
    } else if (t < T.EXPLICA) {                                            // día 2: parejas por puesto
      const D2 = [['tH', 'NICO'], ['tL', 'e2'], ['tB', 'e3'], ['tX', 'e4'], ['e5', 'e6'], ['e1', 'e7']];
      pairs(t, D2, ['tH', 'NICO'], false);
      if (t >= T.HYN) { pose(S.p.NICO, { mood: .5 }); pose(S.p.tH, { mood: .5 }); }
    } else if (t < T.TERCER) {                                             // la banda izquierda
      wing(t);
    } else if (t < T.LECCION) {                                            // día 3: Hugo lo espera
      const np = track([[T.TERCER, [-36.8, 16]], [T.ESPERA + .6, [-35.4, 8.2]]], t); put(S.p.NICO, np);
      const walking = t < T.ESPERA + .6; face(S.p.NICO, np, walking ? [np[0] + .2, np[1] - 5] : [-33, 6.4]);
      pose(S.p.NICO, walking ? { walk: 1, phase: t * 7, mood: .2 } : { mood: .6 });
      S.bag.visible = true; S.bag.position.set(np[0] - .55, .22, np[1] + .1);
      const hp = [-33, 6.4]; put(S.p.tH, hp); face(S.p.tH, hp, np);
      pose(S.p.tH, t >= T.ESPERA && t < T.ESPERA + 1.4 ? { armsUp: .55, mood: .7 } : { mood: .5 });
      S.ball.visible = true; S.ball.position.set(hp[0] - .2, .23, hp[1] - .9);
      tint(S.p.NICO, 0); tint(S.p.tH, 0);
      if (t >= T.TODAVIA) for (const [k, n] of ['tL', 'tB', 'e1', 'e2'].entries()) { const xz = [-24 - k * 1.8, 1 + (k % 2) * 2]; put(S.p[n], xz); face(S.p[n], xz, [-30, 4]); pose(S.p[n], { mood: .3 }); tint(S.p[n], .75); }
    } else if (t < T.SIG) {                                                // la lección: se le pasa el balón
      const B = rondo(t, S.sq4, t < T.PASA ? ['tH', 'tL', 'tB', 'tX'] : ['NICO'], (n, q) => { if (n === 'NICO' && t >= T.PASA + .5) q.mood = .7; });
      if (t >= T.PASA && B.moving && B.from) setArrow(S.arrow, holderPos(B.from, t), holderPos(B.who, t), 1, .5);
    } else if (t < T.PREG) {                                               // mañana: Hugo, el lateral
      const hp = [-31.6, 6.4]; put(S.p.tH, hp); face(S.p.tH, hp, [-30.2, 1.8]); pose(S.p.tH, { mood: .6 }); tint(S.p.tH, 0);
      S.ball.visible = true; S.ball.position.set(hp[0] + .35, .23, hp[1] - .85);
    } else {                                                               // al nuevo, su primer partido: ¿titular o suplente?
      const np = [-37.4, 5.2]; put(S.p.NICO, np); face(S.p.NICO, np, [-33.6, 2.0]);
      pose(S.p.NICO, { mood: 0, look: .25 * Math.sin((t - T.PREG) * .9) }); tint(S.p.NICO, 0);
      S.bag.visible = true; S.bag.position.set(np[0] - .8, .22, np[1] + .5);
    }
    if (t < T.LLEGA || (t >= T.RONDO && t < T.DIASIG) || (t >= T.LECCION && t < T.SIG)) light('day'); else light('day');
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };

  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    sun.intensity = 1.6; sun.color.set(0xffc890); sun.position.set(-50, 34, -20); hemi.intensity = .9; hemi.color.set(0xb8ccff); r.toneMappingExposure = 1.0;
    setSky(scene, '#3a5c9a', '#f2b47a');
  }
})();
