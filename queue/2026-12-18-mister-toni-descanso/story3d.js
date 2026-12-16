// «Perdiendo dos a cero al descanso: ¿gritar o una sola idea?» (Míster Toni n.º 7, 3D).
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; los azules (Toni) defienden z = +52.5 y atacan hacia z
// negativo (su izquierda es x negativa: Hugo, lateral izquierdo; Leo, central izquierdo). Banquillo en la banda izquierda (x = -36).
// Vestuario en x = 300. En cada jugada solo van en color los que cuenta la voz (los demás, en gris) y una sola flecha.
// Base: queue/2026-12-17-posiciones-ep01-central/story3d.js (jugadas) y queue/2026-12-16-mister-toni-convocatoria (vestuario).
(function () {
  const { ease, lerp, clamp, mat, basic, box } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, TONI = 0x34508a, GREY = new THREE.Color(0x7d838c);
  const VX = 300;
  let S;
  const NUM = { GK: 1, HUGO: 3, LEO: 4, CB5: 5, RB: 2, PIV: 6, I8: 8, I10: 10, LW: 11, RW: 7, N9: 9,
                rGK: 1, rD1: 3, rD2: 4, rD3: 5, rD4: 2, rM1: 11, rM2: 8, rM3: 6, rRW: 7, rF1: 9, rF2: 10 };
  // ataque de Toni (balón arriba, por la izquierda); el rival espera con dos delanteros y su extremo derecho (x negativa)
  const B1 = { GK: [0, 38], LEO: [-7, 8], CB5: [7, 8], HUGO: [-24, 0], RB: [24, 0], PIV: [0, -6], I8: [-14, -18], I10: [12, -20],
               LW: [-12, -34], RW: [26, -32], N9: [0, -38] };
  const R1 = { rGK: [0, -50], rD1: [20, -42], rD2: [6, -44], rD3: [-6, -44], rD4: [-20, -40], rM1: [16, -28], rM2: [4, -30], rM3: [-8, -28],
               rRW: [-18, -6], rF1: [-5, 14], rF2: [6, 14] };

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

  // ---------------------------------------------------------------- las dos jugadas (la de los goles y la de la segunda parte)
  function plays(T) {
    const P = [];
    // 1 · primera parte: suben los dos laterales, pérdida, pase largo a la espalda de Hugo, Leo sale y el centro queda vacío
    const p0 = T.PIERDEN, l0 = T.LEOSALE;
    P.push({ t0: T.GOLES, t1: T.VEST + .9, base: { ...B1, ...R1 },
      focus: [[T.GOLES, ['HUGO', 'RB']], [T.ATRAS, ['LEO', 'CB5', 'rF1', 'rF2']], [p0, ['HUGO', 'rRW', 'LEO', 'CB5']], [l0, ['LEO', 'rRW', 'rF1', 'CB5']]],
      pos: { HUGO: [[T.HUGO + .2, [-24, 0]], [T.HUGO + 2.6, [-28, -24]]], RB: [[T.RB + .2, [24, 0]], [T.RB + 2.4, [27, -22]]],
        I8: [[p0, [-14, -18]], [p0 + 1, [-16, -20]]], rD4: [[p0 + .4, [-20, -40]], [p0 + 1.3, [-27, -27]]],
        rRW: [[p0 + 1.3, [-18, -6]], [p0 + 3.8, [-26, 27]], [l0 + 1.9, [-26, 33]]],
        LEO: [[l0 + .2, [-7, 8]], [l0 + 2.2, [-20, 30]], [l0 + 3, [-21, 32]]], CB5: [[l0 + .2, [7, 8]], [l0 + 2.4, [7, 36]]],
        rF1: [[l0 + .3, [-5, 14]], [l0 + 2.6, [-3, 42]]], rF2: [[l0 + .3, [6, 14]], [l0 + 2.5, [8, 37]]],
        GK: [[l0 + 1, [0, 38]], [l0 + 2.6, [-2, 49]]] },
      ball: [[T.GOLES, -14, -17, 0], [p0, -14, -17, 0], [p0 + .8, -27.6, -23.4, 0], [p0 + 1.3, -27.4, -25.4, 0], [p0 + 3.6, -26, 27.2, 10],
        [l0 + 1.9, -25.8, 33.2, 0], [l0 + 2.7, -3, 43, 3], [l0 + 3.1, -3, 43, 0], [l0 + 3.5, 1, 52.6, .8], [T.VEST + 1, 1, 52.8, 0]],
      arrows: [[T.HUGO + .2, T.RB, [-24, 0], [-28, -22]], [T.RB + .2, T.ATRAS, [24, 0], [27, -20]],
        [p0 + 1.2, l0, [-27, -24], [-26, 25]], [l0 + .2, l0 + 2.6, [-7, 9], [-19.5, 28.5]], [l0 + 2.6, T.VEST, [-3, 16], [-3, 40]]] });
    // 2 · segunda parte: la misma jugada, pero el lateral derecho se ha quedado dentro, junto a los centrales: atrás, tres
    const m0 = T.MISMA, q0 = T.LEO2;
    const B2 = { ...B1, HUGO: [-27, -20], RB: [16, 7], LEO: [-8, 8], CB5: [5, 8] };
    P.push({ t0: T.SEGUNDA, t1: T.NOGRITA, base: { ...B2, ...R1 },
      focus: [[T.SEGUNDA, ['HUGO', 'RB', 'LEO', 'CB5']], [q0, ['LEO', 'CB5', 'RB', 'rRW', 'rF1']]],
      pos: { HUGO: [[m0, [-27, -20]], [m0 + 1, [-28, -24]]], rD4: [[m0 + .4, [-20, -40]], [m0 + 1.3, [-27, -27]]],
        rRW: [[m0 + 1.3, [-18, -6]], [m0 + 3.4, [-26, 26]], [q0 + 4.4, [-26, 33]]],
        LEO: [[q0 + .3, [-8, 8]], [q0 + 2.6, [-21, 31]]], CB5: [[q0 + .3, [5, 8]], [q0 + 2.8, [-4, 38]], [q0 + 5.2, [-3.6, 39]]],
        RB: [[q0 + .3, [16, 7]], [q0 + 2.8, [6, 38]]], rF1: [[q0 + .4, [-5, 14]], [q0 + 3, [-3, 41]]], rF2: [[q0 + .4, [6, 14]], [q0 + 3, [8, 38]]],
        GK: [[q0 + 1, [0, 38]], [q0 + 3, [-1, 48]]] },
      ball: [[T.SEGUNDA, -14, -17, 0], [m0 + .2, -14, -17, 0], [m0 + 1, -27.6, -23.4, 0], [m0 + 1.4, -27.4, -25.4, 0], [m0 + 3.4, -26, 26.2, 10],
        [q0 + 4.4, -25.8, 33.2, 0], [q0 + 5.5, -3.6, 39.6, 3], [q0 + 5.7, -3.6, 39.6, 0], [q0 + 7.2, -24, 8, 12], [T.NOGRITA + 2, -30, 0, 0]],
      arrows: [[m0 + 1.2, q0, [-27, -24], [-26, 24]], [q0 + .3, q0 + 2.8, [-8, 9], [-20, 29]], [q0 + 2.8, T.DESPEJAN, [5, 10], [-3, 36]],
        [T.DESPEJAN, T.NOGRITA, [-4, 39], [-22, 10]]] });
    // 3 · el próximo episodio: el crack que no pasa (el 10 conduce solo; dos compañeros piden el balón)
    P.push({ t0: T.SIG, t1: T.PREG, base: { ...B1, I10: [4, 0], LW: [-14, -14], N9: [8, -20], RW: [22, -10], ...R1, rM1: [10, -14], rM2: [-2, -16], rM3: [-12, -20], rRW: [-20, 2] },
      focus: [[T.SIG, ['I10', 'LW', 'N9']]],
      pos: { I10: [[T.SIG, [4, 4]], [T.SIG + 4.2, [6, -22]]], rM2: [[T.SIG + 1, [-2, -16]], [T.SIG + 3, [4, -12]]], rM1: [[T.SIG + 1.5, [10, -14]], [T.SIG + 3.6, [8, -18]]] },
      ball: [[T.SIG, 4.4, 3, 0], [T.SIG + 4.2, 6.3, -23, 0]], arrows: [] });
    return P;
  }
  const playAt = t => S.P.find(p => t >= p.t0 && t < p.t1);
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name];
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
  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) m.color.copy(c).lerp(GREY, g);
  }

  // pizarra del vestuario: la idea del descanso (dibujada una vez; la cámara solo la mira desde «una sola idea»)
  function boardIdea(x) {
    x.fillStyle = '#2a4aa0'; 
    x.strokeStyle = '#7a8a9a'; x.lineWidth = 3; x.strokeRect(40, 66, 432, 170); x.beginPath(); x.moveTo(40, 150); x.lineTo(472, 150); x.stroke();
    const dot = (cx, cy, col, lab) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, 15, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 18px Arial'; x.textAlign = 'center'; x.fillText(lab, cx, cy + 6); x.textAlign = 'left'; };
    const arr = (a, b, c, d, col) => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 5; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke();
      const an = Math.atan2(d - b, c - a); x.beginPath(); x.moveTo(c, d); x.lineTo(c - 16 * Math.cos(an - .45), d - 16 * Math.sin(an - .45)); x.lineTo(c - 16 * Math.cos(an + .45), d - 16 * Math.sin(an + .45)); x.fill(); };
    dot(190, 205, '#2460ce', '4'); dot(320, 205, '#2460ce', '5');                       // los centrales
    dot(80, 190, '#2460ce', '3'); arr(80, 172, 80, 92, '#e0a000');                       // Hugo sube
    dot(390, 205, '#2460ce', '2'); arr(450, 140, 412, 196, '#d02020');                   // el otro se mete por dentro
    x.fillStyle = '#d02020'; x.font = 'bold 22px Arial'; x.fillText('3 ATRÁS', 210, 172);
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    S.vest = makeDressingRoom(boardIdea); S.vest.position.set(VX, 0, 0); scene.add(S.vest);
    S.pl = {}; let i = 0;
    for (const n of Object.keys(B1)) {
      const gk = n === 'GK'; const p = makePerson({ kid: true, shirt: gk ? 0xe8c020 : BLUE, shorts: BLUE_S, socks: gk ? 0xe8c020 : BLUE, skin: i, hair: i + 2, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    for (const n of Object.keys(R1)) {
      const gk = n === 'rGK'; const p = makePerson({ kid: true, shirt: gk ? 0x222226 : RIV, shorts: RIV_S, socks: gk ? 0x222226 : RIV, skin: i + 1, hair: i, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    // vestuario: Toni, Hugo, Leo y ocho compañeros (otros muñecos, a tamaño real)
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni);
    S.hugo = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: 2, hair: 3, num: 3 }); scene.add(S.hugo);
    S.leo = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: 1, hair: 0, num: 4 }); scene.add(S.leo);
    S.kids = [...Array(8)].map((_, k) => { const p = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: k + 3, hair: k + 1, num: [2, 5, 6, 7, 8, 9, 10, 11][k] }); scene.add(p); return p; });
    S.bench = box(3.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-38.5, .45, 12); scene.add(S.bench);
    S.P = plays(T);
    const Q = (x, y, z) => [VX + x, y, z];
    S.keys = [
      [0, Q(3.6, 1.8, 2.9), Q(-2.2, .9, -.8), 50], [T.GOLES - .05, Q(2.9, 1.6, 2.4), Q(-2.6, .9, -.4), 44],              // vestuario: 0-2
      [T.GOLES, [-20, 13, 14], [-18, 0, -8], 50], [T.HUGO + .1, [-22, 13, 12], [-22, 0, -10], 50],                         // la jugada
      [T.HUGO + 2.6, [-26, 14, 4], [-27, 0, -20], 50], [T.RB - .05, [-26, 14, 4], [-27, 0, -20], 50],                       // Hugo sube
      [T.RB, [28, 14, 6], [26, 0, -16], 50], [T.ATRAS - .05, [27, 14, 2], [26, 0, -20], 50],                                 // el otro, también
      [T.ATRAS, [0, 15, 42], [0, 0, 11], 50], [T.PIERDEN - .05, [-1, 15, 43], [0, 0, 11], 50],                              // 2 contra 2
      [T.PIERDEN, [-30, 11, -8], [-27, 0, -24], 50], [T.PIERDEN + 1.4, [-30, 12, -6], [-27, 0, -20], 50],                  // la pérdida
      [T.PIERDEN + 3.4, [-14, 15, 44], [-24, 0, 24], 52], [T.LEOSALE - .05, [-14, 15, 44], [-22, 0, 24], 52],              // el pase largo
      [T.LEOSALE, [-4, 15, 48], [-12, 0, 28], 52], [T.GOL - .05, [-2, 13, 62], [-5, 0, 42], 52], [T.VEST + .85, [2, 11, 64], [0, 0, 46], 50],
      [T.VEST + .9, Q(3.4, 1.7, 2.6), Q(-3, .8, .2), 46], [T.CORTA - .05, Q(2.8, 1.6, 2.2), Q(-3.2, .8, .4), 42],          // señala a Hugo
      [T.CORTA, Q(-2.6, 1.6, 1.6), Q(1.1, 1.4, -2.4), 44], [T.AGUA - .05, Q(-2.8, 1.6, 1.4), Q(1.1, 1.4, -2.4), 42],        // Toni lo corta
      [T.AGUA, Q(3.6, 2.1, 3.0), Q(-2.4, .7, -.6), 52], [T.DICEN - .05, Q(3.4, 2.0, 2.8), Q(-2.4, .7, -.6), 50],            // respiran, la pregunta
      [T.DICEN, Q(1.8, 1.5, 1.6), Q(-3.8, .9, 1.2), 44], [T.IDEA - .05, Q(1.6, 1.5, 1.4), Q(-3.8, .9, 1.2), 42],              // lo dicen ellos
      [T.IDEA, Q(1.4, 1.9, .6), Q(2.4, 1.85, -3.5), 46], [T.HSIGUE - .05, Q(2.0, 1.95, -.4), Q(2.4, 1.9, -3.5), 44],         // la pizarra
      [T.HSIGUE, Q(-2.2, 1.4, 1.6), Q(-4.4, .9, .4), 42], [T.SEGUNDA - .05, Q(-2.4, 1.4, 1.7), Q(-4.4, .9, .4), 40],          // Hugo levanta la cabeza
      [T.SEGUNDA, [2, 16, 42], [2, 0, 8], 52], [T.MISMA - .05, [2, 16, 42], [2, 0, 8], 52],                            // segunda parte: tres atrás
      [T.MISMA, [-30, 11, -8], [-27, 0, -24], 50], [T.MISMA + 1.4, [-30, 12, -6], [-27, 0, -20], 50],                      // la misma pérdida
      [T.MISMA + 3.2, [-14, 15, 44], [-22, 0, 24], 52], [T.LEO2 - .05, [-12, 15, 46], [-18, 0, 26], 52],
      [T.LEO2, [-4, 18, 60], [-6, 0, 30], 56], [T.DESPEJAN - .05, [-4, 18, 62], [-6, 0, 34], 56], [T.NOGRITA - .05, [-8, 18, 50], [-14, 0, 22], 54],
      [T.NOGRITA, [-32.2, 1.8, 16.6], [-36, 1.5, 12], 42], [T.TERMINAN - .05, [-32.6, 1.9, 15.8], [-36, 1.8, 12], 40],       // Toni y el pulgar
      [T.TERMINAN, [0, 46, 64], [0, 0, 6], 56], [T.LECCION - .05, [0, 50, 70], [0, 0, 4], 56],                             // final 1-2
      [T.LECCION, [-33, 1.9, 16], [-36, 1.4, 12], 40], [T.SIG - .05, [-33.4, 1.85, 15.4], [-36, 1.4, 12], 38],              // la lección
      [T.SIG, [10, 12, 18], [4, 0, -6], 50], [T.PREG - .05, [10, 12, 4], [6, 0, -20], 50],                                 // el crack
      [T.PREG, Q(.6, 1.6, .4), Q(2.0, 1.6, -2.6), 44], [T.END + 4, Q(-.4, 1.7, 1.2), Q(2.0, 1.6, -2.6), 46],              // cierre
    ];
  };

  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'vest') { sun.intensity = 0; hemi.intensity = .5; hemi.color.set(0x6070a0); r.toneMappingExposure = 1.05; setSky(scene, '#05070d', '#0b1020'); }
    else { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 30, -30); hemi.intensity = .85; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#24345e', '#f0a060'); }
  }
  const kid = (k, x, z, q, to) => { k.position.set(x, 0, z); k.visible = true; k.scale.setScalar(.8); if (to) face(k, [x, z], to); pose(k, q || {}); };

  function dressing(t) {                                                     // el vestuario, descanso
    const T = S.T; light('vest');
    const L = (k, z, q) => { kid(k, VX - 4.6, z, Object.assign({ sit: 1 }, q), [VX, z]); k.position.y = .25; };
    const B = (k, x, q) => { kid(k, VX + x, -2.9, Object.assign({ sit: 1 }, q), [VX + x, 0]); k.position.y = .25; };
    const calm = t >= T.AGUA ? 1 : 0; const sad = { headDown: calm ? .25 : .6, mood: calm ? -.1 : -.6 };
    L(S.hugo, .4, { headDown: t >= T.HSIGUE ? 0 : .7, mood: t >= T.HSIGUE ? .4 : -.7 });
    L(S.leo, -.6, sad); L(S.kids[0], 1.4, sad); L(S.kids[1], -1.6, sad);
    [-3, -1.9, -.8].forEach((x, j) => B(S.kids[2 + j], x, sad));
    // el que señala a Hugo (de pie), hasta que Toni lo corta
    const pointer = S.kids[5];
    if (t >= T.VEST && t < T.CORTA + 1.6) { kid(pointer, VX - 2.8, -1.0, { mood: -.5 }, [VX - 4.6, .4]); const u = pointer.userData; u.arms[1].sh.rotation.x = -1.5; u.arms[1].el.rotation.x = 0; }
    else B(pointer, .3, sad);
    // uno levanta la mano: «por la espalda de los laterales»
    const hand = S.kids[6];
    L(hand, 2.4, sad); if (t >= T.DICEN && t < T.IDEA) { const u = hand.userData; u.arms[0].sh.rotation.x = -2.8; u.arms[0].el.rotation.x = 0; }
    kid(S.kids[7], VX - 4.6, -2.4, Object.assign({ sit: 1 }, sad), [VX, -2.4]); S.kids[7].position.y = .25;
    // Toni: entra por la puerta; corta; pregunta; en la pizarra
    S.toni.visible = true;
    let tp = [VX + .6, -1.2];
    if (t < T.GOLES) tp = track([[0, [VX + 1.2, 3.2]], [T.GOLES - .3, [VX + .6, -.4]]], t);
    else if (t >= T.IDEA && t < T.HSIGUE) tp = [VX + 1.3, -2.9];
    S.toni.position.set(tp[0], 0, tp[1]);
    if (t < T.GOLES) { face(S.toni, tp, [VX - 2, -.5]); pose(S.toni, { walk: t < T.GOLES - .3 ? 1 : 0, phase: t * 9, hold: 1, mood: -.2 }); }
    else if (t >= T.IDEA && t < T.HSIGUE) { face(S.toni, tp, [VX - 2, 1]); pose(S.toni, { mood: .2 }); const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.6; u.arms[1].sh.rotation.z = -.9; }
    else if (t >= T.CORTA && t < T.AGUA) { face(S.toni, tp, [VX - 2.6, 1.8]); pose(S.toni, { mood: -.1 }); const u = S.toni.userData; u.arms[0].sh.rotation.x = -1.4; u.arms[0].el.rotation.x = -.2; }
    else { face(S.toni, tp, [VX - 3, 0]); pose(S.toni, { hold: 1, mood: t >= T.HSIGUE ? .4 : .1 }); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S;
    const ph = playAt(t);
    const inVest = (t < T.GOLES) || (t >= T.VEST + .9 && t < T.SEGUNDA) || t >= T.PREG;
    const bench = t >= T.NOGRITA && t < T.TERMINAN || t >= T.LECCION && t < T.SIG;
    [S.toni, S.hugo, S.leo, ...S.kids].forEach(o => o.visible = false); S.bench.visible = false;
    S.arrow.visible = false; S.ball.visible = false;
    for (const p of Object.values(S.pl)) { p.visible = false; p.userData.ring.visible = false; }
    if (inVest) dressing(t);
    else {
      light('pitch');
      const P = ph || S.P[1];                                              // fuera de una jugada (pulgar, final, lección): como acaba la 2.ª
      const tt = ph ? t : Math.min(t, T.NOGRITA + 1.9);
      let focus = []; if (ph) for (const f of ph.focus) if (t >= f[0]) focus = f[1];
      const bp = ballAt(P, tt);
      for (const [n, p] of Object.entries(S.pl)) {
        let xz = posOf(P, n, tt); const prev = posOf(P, n, tt - .05) || xz; const sp = ph ? Math.hypot(xz[0] - prev[0], xz[1] - prev[1]) / .05 : 0;
        p.position.set(xz[0], 0, xz[1]); p.visible = true;
        face(p, xz, sp > .4 ? [xz[0] + (xz[0] - prev[0]) * 20, xz[1] + (xz[1] - prev[1]) * 20] : [bp[0], bp[1]]);
        const q = { run: clamp(sp / 7, 0, 1), phase: t * 9 + n.length };
        if (ph && ph === S.P[2] && (n === 'LW' || n === 'N9')) q.armsUp = .5 + .4 * Math.abs(Math.sin(t * 4 + n.length));   // ¡pásala!
        if (!ph && t >= T.TERMINAN && t < T.LECCION && n.startsWith('r')) q.armsUp = 0;
        pose(p, q);
        const on = focus.includes(n);
        tint(p, ph ? (on ? 0 : .78) : 0);
        if (on) { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.35 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
      }
      if (ph) { S.ball.visible = true; S.ball.position.set(bp[0], .25 + bp[2], bp[1]); S.ball.rotation.x = t * 6; }
      let arr = null; if (ph) for (const a of ph.arrows) if (t >= a[0] && t < a[1]) arr = a;
      if (arr) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6));
      // Toni en la banda (pulgar arriba; luego, tranquilo con la libreta)
      S.bench.visible = true; S.toni.visible = true; S.toni.scale.setScalar(1.0);
      S.toni.position.set(-36, 0, 12); face(S.toni, [-36, 12], [-20, 14]);
      if (t >= T.PULGAR && t < T.TERMINAN) { pose(S.toni, { mood: .6 }); const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.7; u.arms[1].el.rotation.x = -1.4; }
      else pose(S.toni, { hold: 1, mood: bench ? .3 : 0 });
    }
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
