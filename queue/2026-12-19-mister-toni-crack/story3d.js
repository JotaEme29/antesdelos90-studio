// «El crack que no pasa el balón» (Míster Toni n.º 8, 3D). T = tiempos de la voz (los calcula render.py).
// Campo: centro en el origen; los azules (Toni) defienden z = +52.5 y atacan hacia z negativo (su izquierda es x negativa: Hugo,
// lateral izquierdo, el 3). Bruno es el 10. Banquillo en la banda izquierda (x = -36). Vestuario en x = 300.
// En cada jugada solo van en color los que cuenta la voz (los demás, en gris) y una sola flecha. Entrenamiento 4 contra 4 en
// nuestro campo (x -10..10, z 18..42, porterías pequeñas en z = 18 y z = 42).
// Base: queue/2026-12-18-mister-toni-descanso/story3d.js.
(function () {
  const { ease, lerp, clamp, mat, box } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RIV = 0xf2f2f2, RIV_S = 0x2a2a30, TONI = 0x34508a, PETO = 0xf07a18, GREY = new THREE.Color(0x7d838c);
  const VX = 300;
  let S;
  const NUM = { GK: 1, HUGO: 3, LEO: 4, CB5: 5, RB: 2, PIV: 6, I8: 8, BRUNO: 10, LW: 11, RW: 7, N9: 9,
                rGK: 1, rD1: 3, rD2: 4, rD3: 5, rD4: 2, rM1: 11, rM2: 8, rM3: 6, rM4: 7, rF1: 9, rF2: 10 };
  // Toni ataca (balón en Bruno, en el centro); el rival defiende en bloque medio
  const B1 = { GK: [0, 44], LEO: [-8, 22], CB5: [8, 22], HUGO: [-24, 6], RB: [22, 10], PIV: [0, 10], I8: [-12, -4], BRUNO: [2, -4],
               LW: [-22, -26], RW: [24, -24], N9: [3, -30] };
  const R1 = { rGK: [0, -50], rD1: [21, -36], rD2: [7, -38], rD3: [-7, -38], rD4: [-21, -34], rM1: [16, -20], rM2: [3, -14], rM3: [-6, -24],
               rM4: [-18, -18], rF1: [-4, 8], rF2: [8, 6] };
  const OFF = [0, -1.1];                                                   // el balón, delante del pie (atacan hacia z negativo)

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

  // ---------------------------------------------------------------- las jugadas del partido
  function plays(T) {
    const P = [];
    // 1 · Bruno se va de uno, le salen dos (pivote y central), Hugo sube solo por la izquierda, Bruno no lo ve y la pierde
    const r = T.RECIBE, s = T.SALEN, h = T.HSOLO, p = T.PIERDE;
    P.push({ id: 1, t0: 0, t1: T.SIGUIENTE, base: { ...B1, ...R1 },
      focus: [[0, ['BRUNO']], [r, ['BRUNO', 'rM2']], [s, ['BRUNO', 'rM3', 'rD3']], [h, ['BRUNO', 'rM3', 'rD3', 'HUGO']], [p + .8, ['BRUNO', 'rM3', 'HUGO']]],
      pos: { BRUNO: [[0, [5, 9]], [r, [2, -3]], [r + 2.2, [1, -11]], [r + 3.4, [-1, -14.5]], [s + 2.6, [-2, -18.4]], [p + .6, [-2.4, -19.6]]],
        rM2: [[r + 1.4, [3, -14]], [r + 2.6, [1.6, -12.4]], [r + 3.8, [3.6, -10]]],
        rM3: [[s, [-6, -24]], [s + 2.2, [-4, -21.4]]], rD3: [[s, [-7, -38]], [s + 2.6, [0, -23]]],
        HUGO: [[h, [-24, 6]], [h + 3.2, [-26, -21]]], LW: [[h, [-22, -26]], [h + 2.2, [-13, -31]]], rD4: [[h, [-21, -34]], [h + 2.4, [-14, -35]]],
        LEO: [[p + 1.4, [-8, 22]], [p + 2.8, [-5, 12]]], rF1: [[p + 1, [-4, 8]], [p + 2.6, [-4.5, 10]]] },
      carry: [[0, p + .5, 'BRUNO']],
      ball: [[p + .5, '@BRUNO'], [p + .9, -4, -20.4, 0], [p + 1.1, -4, -20.4, 0], [p + 2.6, -4.4, 8.8, 5], [T.SIGUIENTE + 1, -4.6, 9.6, 0]],
      arrows: [[h + .3, p + .5, [-24, 5], [-26, -19]], [p + 1, T.SIGUIENTE, [-4, -19.5], [-4.4, 6.5]]] });
    // 2 · a la siguiente: Bruno vuelve a conducir; Hugo ya no sube, se queda mirando
    const q = T.SIGUIENTE;
    P.push({ id: 2, t0: q, t1: T.NOCAST, base: { ...B1, ...R1, BRUNO: [1, -6], HUGO: [-23, 4] },
      focus: [[q, ['HUGO', 'BRUNO']]],
      pos: { BRUNO: [[q, [1, -6]], [T.NOCAST, [0, -14]]], rM2: [[q + 1, [3, -14]], [T.NOCAST, [1.5, -15.5]]], HUGO: [[q, [-23, 4]], [q + 1, [-23.4, 3.6]]] },
      carry: [[q, T.NOCAST, 'BRUNO']], ball: [[q, 1, -7.1, 0]], arrows: [] });
    // 3 · sábado: la misma jugada; le salen dos, levanta la cabeza, pase a Hugo, Hugo conduce y marca; celebran juntos
    const sb = T.SABADO, sv = T.SEVA, s2 = T.SALEN2, lv = T.LEVANTA, g = T.GOL, c = T.CELEB;
    P.push({ id: 3, t0: sb, t1: T.ASIENTE, base: { ...B1, ...R1, BRUNO: [1, -8], HUGO: [-24, 2], LW: [-13, -31], rD4: [-14, -35] },
      focus: [[sb, ['BRUNO', 'rM2']], [s2, ['BRUNO', 'rM3', 'rD3', 'HUGO']], [lv + .5, ['HUGO', 'BRUNO']], [c, ['HUGO', 'BRUNO']]],
      pos: { BRUNO: [[sb, [1, -8]], [sv + 1.4, [0, -13.4]], [s2 + .8, [-1, -16.4]], [lv + .4, [-1.2, -17]], [c + .6, [-1.4, -17.4]], [c + 2.6, [-4, -21]]],
        rM2: [[sv + .4, [3, -14]], [sv + 1.1, [1.4, -12.6]], [sv + 2, [3.4, -10.4]]],
        rM3: [[s2, [-6, -24]], [s2 + 1.2, [-3.6, -19.6]], [g, [-3.6, -19.6]], [c + 1.6, [3, -13]]], rD3: [[s2, [-7, -38]], [s2 + 1.4, [-1, -22]], [g, [-1, -22]], [c + 1.6, [5, -30]]],
        HUGO: [[sb, [-24, 2]], [lv + .4, [-26, -20]], [lv + 1.1, [-26, -24]], [g - .2, [-22, -32]], [c + .3, [-21.6, -32.6]], [c + 2.5, [-6, -22]]],
        rD4: [[lv + 1.2, [-14, -35]], [g - .2, [-18, -38]]], rGK: [[g - .6, [0, -50]], [g + .3, [-3, -50.5]]] },
      carry: [[sb, lv + .4, 'BRUNO'], [lv + 1.1, g - .25, 'HUGO']],
      ball: [[lv + .4, '@BRUNO'], [lv + 1.1, '@HUGO'], [g - .25, '@HUGO'], [g + .35, -4.5, -52.4, 1.2], [g + 1.2, -4.6, -53, 0]],
      arrows: [[s2 + .4, lv + .4, [-24.5, -6], [-26, -19]], [lv + .4, lv + 1.2, [-1.6, -17.6], [-25, -24]], [g - .3, g + .5, [-22, -33], [-5, -51]]] });
    // 4 · «alguna la sigue perdiendo»: Bruno conduce, el 8 rival le roba
    const pe = T.PERDIENDO;
    P.push({ id: 4, t0: pe, t1: T.MIRA, base: { ...B1, ...R1, BRUNO: [3, -6] },
      focus: [[pe, ['BRUNO', 'rM2']]],
      pos: { BRUNO: [[pe, [3, -6]], [pe + 1.2, [2, -11]]], rM2: [[pe + .4, [3, -14]], [pe + 1.1, [2.4, -12.4]], [pe + 1.6, [3, -10]]] },
      carry: [[pe, pe + 1.15, 'BRUNO']], ball: [[pe + 1.15, '@BRUNO'], [pe + 1.7, 3.4, -9, 0], [T.MIRA + 1, 3.4, -9, 0]], arrows: [] });
    // 5 · la lección: la jugada del sábado congelada (le salen dos, Hugo solo) con la flecha del pase
    const fr = s2 + 1.3;
    P.push({ id: 5, t0: T.NOMIRAR, t1: T.SIG, freeze: fr, base: P[2].base, pos: P[2].pos, carry: [[0, 999, 'BRUNO']], ball: [[0, 0, 0, 0]],
      focus: [[T.NOMIRAR, ['BRUNO', 'rM3', 'rD3']], [T.NOMIRAR + 1.6, ['BRUNO', 'rM3', 'rD3', 'HUGO']]],
      arrows: [[T.NOMIRAR + 1.6, T.SIG, [-1.6, -17.6], [-25, -20]]] });
    return P;
  }
  const playAt = t => S.P.find(p => t >= p.t0 && t < p.t1);
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name];
    if (!keys) return b;
    if (t <= keys[0][0]) return keys[0][1];
    return track(keys, t);
  }
  function keyPos(ph, k) { if (typeof k[1] === 'string') { const p = posOf(ph, k[1].slice(1), k[0]); return [p[0] + OFF[0], p[1] + OFF[1], 0]; } return [k[1], k[2], k[3]]; }
  function ballAt(ph, t) {
    for (const c of ph.carry || []) if (t >= c[0] && t < c[1]) { const p = posOf(ph, c[2], t); return [p[0] + OFF[0], p[1] + OFF[1], 0]; }
    const k = ph.ball; if (t <= k[0][0]) return keyPos(ph, k[0]);
    for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) {
      const a = keyPos(ph, k[i]), b = keyPos(ph, k[i + 1]), u = clamp((t - k[i][0]) / Math.max(1e-6, k[i + 1][0] - k[i][0]));
      const hh = b[2] > 0 ? Math.sin(Math.PI * u) * b[2] : 0; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), hh];
    }
    const z = keyPos(ph, k[k.length - 1]); return [z[0], z[1], 0];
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
    rg.position.set(p.position.x, .03, p.position.z); const s = (p.scale.x > 1.2 ? 1.35 : .9) + .1 * Math.sin(t * 6); rg.scale.set(s, s, s);
  }

  // pizarra del vestuario: la jugada (al 10 le salen dos; el 3, solo)
  function boardPlay(x) {
    x.fillStyle = '#f7f7f4'; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = '#7a8a9a'; x.lineWidth = 3; x.strokeRect(30, 20, 452, 216);
    const dot = (cx, cy, col, lab) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, 17, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 18px Arial'; x.textAlign = 'center'; x.fillText(lab, cx, cy + 6); x.textAlign = 'left'; };
    const cross = (cx, cy) => { x.strokeStyle = '#d02020'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 13, cy - 13); x.lineTo(cx + 13, cy + 13); x.moveTo(cx + 13, cy - 13); x.lineTo(cx - 13, cy + 13); x.stroke(); };
    dot(300, 150, '#2460ce', '10'); cross(270, 100); cross(335, 100);                      // le salen dos
    dot(90, 90, '#2460ce', '3');                                                          // Hugo, solo
    x.strokeStyle = '#e0a000'; x.lineWidth = 5; x.setLineDash([12, 9]); x.beginPath(); x.moveTo(282, 146); x.lineTo(112, 96); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#e0a000'; x.font = 'bold 40px Arial'; x.fillText('?', 190, 100);
    x.fillStyle = '#d02020'; x.font = 'bold 24px Arial'; x.fillText('2 SALEN = 1 SOLO', 160, 220);
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    S.vest = makeDressingRoom(boardPlay); S.vest.position.set(VX, 0, 0); scene.add(S.vest);
    S.pl = {}; let i = 0;
    for (const n of Object.keys(B1)) {
      const gk = n === 'GK'; const p = makePerson({ kid: true, shirt: gk ? 0xe8c020 : BLUE, shorts: BLUE_S, socks: gk ? 0xe8c020 : BLUE, skin: i, hair: i + 2, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    for (const n of Object.keys(R1)) {
      const gk = n === 'rGK'; const p = makePerson({ kid: true, shirt: gk ? 0x222226 : RIV, shorts: RIV_S, socks: gk ? 0x222226 : RIV, skin: i + 1, hair: i, num: NUM[n] });
      p.scale.setScalar(1.45); scene.add(p); S.pl[n] = p; i++;
    }
    Object.values(S.pl).forEach(prep);
    S.pl.BRUNO.userData.ring.material.color.set(0xffcc00);
    S.ball = makeBall(); S.ball.scale.setScalar(2.2); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    // entrenamiento 4 contra 4: azules (Bruno y tres) contra petos naranjas; conos y dos porterías pequeñas
    S.train = new THREE.Group(); scene.add(S.train);
    for (const [cx, cz] of [[-10, 18], [10, 18], [-10, 42], [10, 42], [-10, 30], [10, 30]]) { const c = makeCone(1.4); c.position.set(cx, 0, cz); S.train.add(c); }
    const g1 = makeGoal(3, 1.2, 1); g1.position.set(0, 0, 18); S.train.add(g1); const g2 = makeGoal(3, 1.2, 1); g2.position.set(0, 0, 42); g2.rotation.y = Math.PI; S.train.add(g2);
    S.tr = {};
    const TRB = ['tB', 'tA1', 'tA2', 'tA3'], TRW = ['tW1', 'tW2', 'tW3', 'tW4'];
    TRB.forEach((n, k) => { const p = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: k + 1, hair: k + 3, num: [10, 3, 7, 9][k] }); p.scale.setScalar(1.3); scene.add(p); S.tr[n] = p; });
    TRW.forEach((n, k) => { const p = makePerson({ kid: true, shirt: PETO, shorts: BLUE_S, socks: BLUE, skin: k + 2, hair: k, num: [5, 6, 8, 4][k] }); p.scale.setScalar(1.3); scene.add(p); S.tr[n] = p; });
    Object.values(S.tr).forEach(prep);
    // Toni (banda, entrenamiento, vestuario), Bruno en el vestuario y el nuevo con su bolsa
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni); prep(S.toni);
    S.bv = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: 1, hair: 3, num: 10 }); scene.add(S.bv);
    S.nuevo = makePerson({ kid: true, shirt: 0x6a6f78, shorts: 0x3a3d44, tracksuit: true, skin: 2, hair: 1 }); scene.add(S.nuevo);
    S.bag = makeBag(); S.bag.scale.setScalar(.7); scene.add(S.bag);
    S.bench = box(3.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-38.5, .45, -2); scene.add(S.bench);
    S.P = plays(T);
    const Q = (x, y, z) => [VX + x, y, z];
    const sb = T.SABADO;
    S.keys = [
      [0, [6.2, 2.6, -3.6], [4.6, 1.6, 6], 40], [T.RECIBE - .05, [4.2, 2.6, -9.0], [2.2, 1.4, 0], 40],                     // Bruno de frente, conduce
      [T.RECIBE, [10, 15, 10], [0, 0, -10], 50], [T.SALEN - .05, [9, 15, 4], [0, 0, -14], 50],                               // se va de uno
      [T.SALEN, [6, 17, 2], [-3, 0, -18], 50], [T.HSOLO - .05, [6, 17, 2], [-3, 0, -18], 50],                                 // le salen dos
      [T.HSOLO, [-13, 48, 4], [-13, 0, -12], 60], [T.PIERDE - .05, [-13, 48, 0], [-13, 0, -16], 60],                         // Hugo, solo
      [T.PIERDE, [4, 14, -6], [-3, 0, -18], 48], [T.PIERDE + 1.2, [4, 14, -4], [-3, 0, -14], 48], [T.SIGUIENTE - .05, [2, 18, 24], [-4, 0, 4], 52],   // la pierde
      [T.SIGUIENTE, [-27, 2.4, 11], [-16, 1.2, -6], 44], [T.NOCAST - .05, [-26.4, 2.3, 9.6], [-14, 1.2, -8], 42],             // Hugo se queda mirando
      [T.NOCAST, Q(3.6, 2.1, 3.0), Q(1.8, 1.1, -2.0), 52], [T.PIZ - .05, Q(3.4, 2.0, 2.6), Q(1.8, 1.1, -2.0), 50],             // vestuario
      [T.PIZ, Q(4.4, 1.8, 1.4), Q(2.4, 1.4, -3.2), 52], [T.PREGS - .05, Q(4.2, 1.85, .8), Q(2.4, 1.5, -3.3), 50],              // la pizarra
      [T.PREGS, Q(1.3, 1.5, .3), Q(3.0, 1.15, -2.0), 50], [T.ENTRENO - .05, Q(1.5, 1.5, .1), Q(3.0, 1.15, -2.0), 46],      // Bruno piensa
      [T.ENTRENO, [24, 14, 40], [0, 0, 29], 46], [T.REGLA2 - .05, [22, 13, 36], [-1, 0, 29], 46],                               // 4 contra 4
      [T.REGLA2, [-20, 12, 34], [-3, 0, 25], 46], [T.DEMAS - .05, [-19, 12, 30], [-3, 0, 23], 46],
      [T.DEMAS, [22, 9, 20], [4, 0, 29], 46], [sb - .05, [22, 10, 18], [4, 0, 29], 46],
      [sb, [10, 15, 8], [0, 0, -12], 50], [T.SALEN2 - .05, [9, 15, 4], [0, 0, -14], 50],                                      // sábado
      [T.SALEN2, [-13, 48, 2], [-13, 0, -14], 60], [T.LEVANTA + .6, [-13, 48, -2], [-13, 0, -18], 60], [T.GOL - .3, [-12, 30, -4], [-14, 0, -30], 60],                     // pase y gol
      [T.GOL + .1, [-6, 9, -28], [-6, 0, -48], 50], [T.CELEB - .05, [-6, 9, -26], [-6, 0, -46], 50],
      [T.CELEB, [-14, 8, -12], [-6, 1, -22], 48], [T.ASIENTE - .05, [-12, 6, -15], [-4, 1.4, -21], 44],                           // celebran juntos
      [T.ASIENTE, [-32.4, 2.0, -5.4], [-36, 1.6, -2], 42], [T.PERDIENDO - .05, [-32.8, 2.0, -5.0], [-36, 1.7, -2], 40],          // Toni asiente
      [T.PERDIENDO, [10, 13, -2], [2, 0, -11], 50], [T.MIRA - .05, [9, 13, -4], [2, 0, -11], 50],                             // alguna la pierde
      [T.MIRA, [4.6, 2.5, -17.4], [1.8, 1.5, -10.6], 42], [T.NOMIRAR - .05, [4.2, 2.5, -17.8], [1.8, 1.5, -10.6], 40],                    // pero ya mira
      [T.NOMIRAR, [-6, 30, 6], [-12, 0, -16], 58], [T.SIG - .05, [-6, 31, 4], [-12, 0, -16], 58],                              // si te salen dos…
      [T.SIG, [-34, 1.9, 9], [-37, 1.2, 19], 40], [T.PREG - .05, [-34.2, 1.9, 7.5], [-37, 1.2, 15], 40],                       // el nuevo llega
      [T.PREG, [3.4, 2.6, -17.0], [1.8, 1.6, -10], 42], [T.END + 4, [3.8, 2.7, -17.8], [1.8, 1.6, -10], 44],                   // cierre: Bruno
    ];
  };

  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'vest') { sun.intensity = 0; hemi.intensity = .5; hemi.color.set(0x6070a0); r.toneMappingExposure = 1.05; setSky(scene, '#05070d', '#0b1020'); }
    else { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 30, -30); hemi.intensity = .85; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#24345e', '#f0a060'); }
  }

  function dressing(t) {                                                     // después del partido: Toni y Bruno, solos, en la pizarra
    const T = S.T; light('vest');
    const tp = t < T.PIZ ? track([[T.NOCAST, [VX + .2, 2.8]], [T.PIZ - .2, [VX + 1.4, -2.3]]], t) : [VX + 1.4, -2.3];
    S.toni.visible = true; S.toni.scale.setScalar(1.0); S.toni.position.set(tp[0], 0, tp[1]);
    const bp = [VX + 3.3, -2.0]; S.bv.visible = true; S.bv.scale.setScalar(.8); S.bv.position.set(bp[0], 0, bp[1]);
    if (t < T.PIZ) { face(S.toni, tp, [VX + 2, -3]); pose(S.toni, { walk: 1, phase: t * 8, hold: 1 }); face(S.bv, bp, [VX + 3, -3.5]); pose(S.bv, { headDown: .6, mood: -.4 }); }
    else if (t < T.PREGS) { face(S.toni, tp, [VX + 2.4, -3.5]); pose(S.toni, { mood: .1 }); const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.6; u.arms[1].sh.rotation.z = -.6;
      face(S.bv, bp, [VX + 2.4, -3.5]); pose(S.bv, { mood: -.2 }); }
    else { face(S.toni, tp, bp); pose(S.toni, { hold: 1, mood: .2 }); face(S.bv, bp, tp);
      const look = t < T.LIBRE ? 0 : -.5 + .25 * Math.sin((t - T.LIBRE) * 2); pose(S.bv, { mood: t >= T.LIBRE + .8 ? .3 : 0, look }); }
  }

  function training(t) {                                                     // 4 contra 4 con la regla de Toni
    const T = S.T; light('pitch'); S.train.visible = true;
    const r1 = T.REGLA1, r2 = T.REGLA2, d = T.DEMAS;
    const K = {
      tB: [[T.ENTRENO, [0, 36]], [r1 + .4, [0, 34]], [r1 + 2.4, [-2.4, 28.6]], [r2, [-1, 30]], [r2 + 1.2, [-1.6, 28.4]], [d, [-1.6, 28.4]], [d + .6, [1, 35]]],
      tA1: [[r2, [-8, 27]], [r2 + 1.6, [-7, 22.6]], [r2 + 2.8, [-4, 20.6]], [d, [-7, 30]]],
      tA2: [[d, [6, 33]], [d + 2.6, [8, 23]]], tA3: [[d, [-6, 37]], [d + 2.8, [-8, 27]]],
      tW1: [[r1, [3, 27]], [r1 + 1.3, [1, 31.4]], [r1 + 2.6, [2, 31]], [r2, [6, 30]]],
      tW2: [[r2, [-5, 23]], [r2 + 1, [-3.4, 26.6]]], tW3: [[r2, [3, 23]], [r2 + 1, [.4, 26.2]]], tW4: [[r2, [1, 20]], [r2 + 2.6, [-2, 19.4]]],
    };
    const BASEP = { tB: [0, 36], tA1: [-7, 30], tA2: [6, 33], tA3: [-6, 37], tW1: [3, 27], tW2: [-5, 23], tW3: [3, 23], tW4: [1, 20] };
    const at = (n, tt) => K[n] ? (tt <= K[n][0][0] ? K[n][0][1] : track(K[n], tt)) : BASEP[n];
    // balón: en el pie de Bruno; en la regla 2, pase al libre y gol en la portería pequeña
    let bp;
    const bB = tt => { const p = at('tB', tt); return [p[0], p[1] - 1.0, 0]; };
    const bA = tt => { const p = at('tA1', tt); return [p[0], p[1] - 1.0, 0]; };
    if (t < r2 + 1.2) bp = bB(t);
    else if (t < r2 + 2.0) { const a = bB(r2 + 1.2), b = bA(r2 + 2.0), u = (t - r2 - 1.2) / .8; bp = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), 0]; }
    else if (t < r2 + 2.8) bp = bA(t);
    else if (t < r2 + 3.3) { const a = bA(r2 + 2.8), u = (t - r2 - 2.8) / .5; bp = [lerp(a[0], .4, u), lerp(a[1], 17.6, u), Math.sin(Math.PI * u) * .6]; }
    else if (t < d + .2) bp = [.4, 17.6, 0];
    else bp = bB(t);
    let focus = ['tB'];
    if (t >= r1) focus = ['tB', 'tW1']; if (t >= r2) focus = ['tB', 'tW2', 'tW3', 'tA1']; if (t >= d) focus = ['tA2', 'tA3', 'tB'];
    for (const [n, p] of Object.entries(S.tr)) {
      const xz = at(n, t), pr = at(n, t - .05), sp = Math.hypot(xz[0] - pr[0], xz[1] - pr[1]) / .05;
      p.visible = true; p.position.set(xz[0], 0, xz[1]);
      face(p, xz, sp > .4 ? [xz[0] + (xz[0] - pr[0]) * 20, xz[1] + (xz[1] - pr[1]) * 20] : [bp[0], bp[1]]);
      const q = { run: clamp(sp / 6, 0, 1), phase: t * 9 + n.length };
      if (n === 'tA1' && t >= r2 + .2 && t < r2 + 1.2) q.armsUp = .7;                 // el libre la pide
      if ((n === 'tA2' || n === 'tA3') && t >= d + 1) q.armsUp = .5 + .3 * Math.abs(Math.sin(t * 4 + n.length));
      if (n === 'tA1' && t >= r2 + 3.4 && t < d) q.armsUp = 1;                        // ¡vale doble!
      pose(p, q);
      const on = focus.includes(n); tint(p, on ? 0 : .7); ring(p, t, on);
    }
    S.ball.visible = true; S.ball.scale.setScalar(2.0); S.ball.position.set(bp[0], .23 + bp[2], bp[1]); S.ball.rotation.x = t * 6;
    let arr = null;
    if (t >= r1 + .3 && t < r2) arr = [[0, 33.6], [-2.4, 29]];
    else if (t >= r2 + 1 && t < r2 + 2.6) arr = [[-1.6, 27.4], [-6.8, 23]];
    else if (t >= d + .3) arr = [[6, 32], [8, 24]];
    if (arr) setArrow(S.arrow, arr[0], arr[1], 1, .6); else S.arrow.visible = false;
    // Toni en la banda del ejercicio
    S.toni.visible = true; S.toni.scale.setScalar(1.3); const tp = [13, 30]; S.toni.position.set(tp[0], 0, tp[1]); face(S.toni, tp, [bp[0], bp[1]]);
    if (t >= d && t < d + 2.4) { pose(S.toni, { mood: .4 }); const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.5; u.arms[1].sh.rotation.z = -.4; }
    else if (t >= r2 + 3.3 && t < d) pose(S.toni, { clap: t, mood: .6 });
    else pose(S.toni, { hold: 1, mood: .1 });
    const on = t >= d && t < d + 2.4; tint(S.toni, 0); ring(S.toni, t, false); void on;
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S;
    const inVest = t >= T.NOCAST && t < T.ENTRENO;
    const inTrain = t >= T.ENTRENO && t < T.SABADO;
    [S.toni, S.bv, S.nuevo, S.bag].forEach(o => o.visible = false); S.bench.visible = false; S.train.visible = false;
    S.arrow.visible = false; S.ball.visible = false; S.ball.scale.setScalar(2.2);
    for (const p of [...Object.values(S.pl), ...Object.values(S.tr)]) { p.visible = false; p.userData.ring.visible = false; }
    S.toni.userData.ring.visible = false;
    if (inVest) dressing(t);
    else if (inTrain) training(t);
    else {
      light('pitch');
      let ph = playAt(t);
      const solo = !ph;                                                     // fuera de jugada: Toni asiente, Bruno mira, el nuevo, el cierre
      const P = ph || S.P[3];
      let tt = ph && ph.freeze ? ph.freeze : t;
      if (solo) tt = t >= T.MIRA ? S.P[3].t1 - .01 : T.CELEB + 2.6;
      const P2 = solo && t < T.PERDIENDO ? S.P[2] : P;                      // al asentir, como acaba la celebración
      let focus = []; if (ph) for (const f of ph.focus) if (t >= f[0]) focus = f[1];
      const bp = ballAt(P2, tt);
      for (const [n, p] of Object.entries(S.pl)) {
        const xz = posOf(P2, n, tt); const prev = posOf(P2, n, tt - .05) || xz;
        const sp = (ph && !ph.freeze) ? Math.hypot(xz[0] - prev[0], xz[1] - prev[1]) / .05 : 0;
        p.position.set(xz[0], 0, xz[1]); p.visible = true;
        if (solo && t >= T.MIRA && n !== 'BRUNO') { const b = posOf(P2, 'BRUNO', tt); if (Math.hypot(xz[0] - b[0], xz[1] - b[1]) < 6) { p.visible = false; continue; } }
        face(p, xz, sp > .4 ? [xz[0] + (xz[0] - prev[0]) * 20, xz[1] + (xz[1] - prev[1]) * 20] : [bp[0], bp[1]]);
        if (solo && t >= T.MIRA && n === 'BRUNO') face(p, xz, [xz[0] + .3, xz[1] - 5]);                            // de cara a la cámara
        const q = { run: clamp(sp / 7, 0, 1), phase: t * 9 + n.length };
        if (n === 'HUGO' && ph && ph.id === 1 && t >= T.BRAZO && t < T.PIERDE + 1.4) q.armsUp = .9;              // la pide
        if (n === 'HUGO' && ph && ph.id === 2) { q.mood = -.4; q.headDown = .15; }                              // ya no sube
        if (n === 'BRUNO' && ph && ph.id === 3 && t >= T.LEVANTA - .3 && t < T.LEVANTA + .4) q.look = .5;            // levanta la cabeza
        if (ph && ph.id === 3 && t >= T.CELEB + 2.2 && (n === 'HUGO' || n === 'BRUNO')) { q.armsUp = .8; q.mood = .8; }
        if (ph && ph.id === 3 && t >= T.GOL + .4 && t < T.CELEB + 2.2 && n === 'HUGO') q.mood = .8;
        if (solo && t < T.PERDIENDO && (n === 'HUGO' || n === 'BRUNO')) { q.armsUp = .6; q.mood = .8; }
        if (n === 'BRUNO' && (t >= T.MIRA && t < T.NOMIRAR || t >= T.PREG)) { q.look = .55 * Math.sin((t - T.MIRA) * 1.6); q.mood = .2; }
        if (n === 'BRUNO' && t >= T.LECCION && t < T.NOMIRAR) { q.look = .4 * Math.sin((t - T.LECCION) * 1.4); q.mood = .1; }
        pose(p, q);
        const on = focus.includes(n);
        tint(p, ph ? (on ? 0 : .78) : 0); ring(p, t, on);
      }
      // en los primeros planos de Bruno (mira, lección, cierre) el balón en su pie; fuera, el de la jugada
      if (ph && !ph.freeze || (solo && t >= T.MIRA)) { S.ball.visible = true; S.ball.position.set(bp[0], .25 + bp[2], bp[1]); S.ball.rotation.x = (ph && !ph.freeze) ? t * 6 : 0; }
      if (ph && ph.freeze) { const b = posOf(P, 'BRUNO', tt); S.ball.visible = true; S.ball.position.set(b[0] + OFF[0], .25, b[1] + OFF[1]); }
      if (solo && t >= T.MIRA) { const b = S.pl.BRUNO.position; S.ball.visible = true; S.ball.position.set(b.x + .4, .25, b.z + 1.2); }
      let arr = null; if (ph) for (const a of ph.arrows) if (t >= a[0] && t < a[1]) arr = a;
      if (arr) setArrow(S.arrow, arr[2], arr[3], ph.freeze ? 1 : ease((t - arr[0]) / .6));
      // Toni en la banda (asiente)
      S.bench.visible = true; S.toni.visible = true; S.toni.scale.setScalar(1.0);
      S.toni.position.set(-36, 0, -2); face(S.toni, [-36, -2], [-16, -14]);
      if (t >= T.ASIENTE && t < T.PERDIENDO) pose(S.toni, { hold: 1, mood: .5, headDown: .25 + .25 * Math.sin((t - T.ASIENTE) * 5) });
      else pose(S.toni, { hold: 1, mood: .1 });
      // el nuevo llega por la banda, con su bolsa
      if (t >= T.SIG && t < T.PREG + .1) {
        const np = track([[T.SIG, [-37, 26]], [T.PREG, [-37, 15]]], t);
        S.nuevo.visible = true; S.nuevo.scale.setScalar(1.0); S.nuevo.position.set(np[0], 0, np[1]); face(S.nuevo, np, [np[0], np[1] - 5]);
        pose(S.nuevo, { walk: 1, phase: t * 7, mood: -.1, headDown: .2 });
        const u = S.nuevo.userData; u.arms[1].sh.rotation.x = 0; S.bag.visible = true; S.bag.position.set(np[0] - .45, .22, np[1] + .1);
      }
    }
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
