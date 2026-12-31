// Explicado por un entrenador · N.º 5 · ¿Por qué te quedas congelado en el uno contra uno? (3D, motor v3 y movimiento fluido v3.1).
// Base: el n.º 4. Un equipo genérico (rojo, pantalón blanco, sin escudos ni nombres) ataca la portería de z = -52.5, cerca de la
// banda derecha (x > 0). El rival, azul marino genérico. Jugadas tipo, no jugadas reales.
// En color solo pasador (P), atacante (A) y defensor (D); el resto, en gris. En la clave 3, un adulto en la banda que protesta.
// Tramos: gancho (conduce, se frena delante del defensor y se la quitan) → 1 recibe parado y sin mirar / mira antes y primer toque
// hacia delante → 2 espera con la cabeza baja / conduce hacia él y a un metro cambio de ritmo por un lado → 3 frena por miedo
// (protesta en la banda) / decisión pensada → tarea: pasillo 10 × 15 con dos porterías pequeñas (el defensor pasa y sale).
(function () {
  const { ease, lerp, clamp } = U;
  const RED = 0xd8121f, RED_S = 0xf4f4f4, NAV = 0x1d2b4f, YEL = 0xf2d21a, BLU = 0x2a6fdb, GREY = new THREE.Color(0x7d838c);
  let S;
  const BASE_A = { P: [19, -10.5], A: [24, -6], A9: [8, -22], A8: [4, -4], A11: [-8, -12] };
  const BASE_R = { D: [24, -17], R4: [12, -30], R5: [2, -28], R6: [13, -15], R8: [-4, -16] };
  const BASE_M = { M: [34.6, -11] };                                    // adulto en la banda (clave 3)
  // la tarea: pasillo x 19–29, z -24 a -9 (10 × 15 m); porterías pequeñas en z = -24; Q atacante (amarillo), K defensor (azul)
  const DRILL = { Q: [24, -9], K: [24, -24] };
  const NUM = { P: 6, A: 7, A9: 9, A8: 8, A11: 11, D: 2, R4: 4, R5: 5, R6: 6, R8: 8, Q: 7, K: 2 };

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
  function makeSquare(x0, x1, z0, z1) {                                  // el pasillo: líneas blancas y cuatro conos
    const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false });
    const seg = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); const s = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, L), m);
      s.position.set((ax + bx) / 2, .04, (az + bz) / 2); s.rotation.y = Math.atan2(bx - ax, bz - az); g.add(s); };
    seg(x0, z0, x1, z0); seg(x1, z0, x1, z1); seg(x1, z1, x0, z1); seg(x0, z1, x0, z0);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { const c = makeCone(1.6); c.position.set(x, 0, z); g.add(c); }
    for (const x of [20.6, 27.4]) { const gl = makeGoal(2.2, 1.1, 1.0); gl.position.set(x, 0, z0); g.add(gl); }   // dos porterías pequeñas
    return g;
  }

  // ---------------------------------------------------------------- guion de cada tramo
  // pos: {nombre: [[t, [x, z]], ...]}; ball: [[t, x, z, arco, altura final] | [t, '@nombre'] | [t, '@>nombre'] (delante de sus pies)];
  // focus: [[t, [en color]]]; arrows: una cada vez; prot: [t0, t1] el adulto protesta
  const carry = (who, t0, t1) => { const n = Math.max(3, Math.round((t1 - t0) * 6)); return Array.from({ length: n }, (_, i) => [t0 + (t1 - t0) * i / (n - 1), '@>' + who]); };
  const mini = (t, x, z) => [[t + .45, x, z - .3, .5, .4], [t + .7, x, z - .9, 0, 0]];   // tiro a la portería pequeña
  function phases(T) {
    const P = []; const ALL = { ...BASE_A, ...BASE_R, ...BASE_M };
    // 0 · gancho: ya conduce en el primer fotograma; se frena delante del defensor, se queda clavado y se la quitan
    const pr = T.PROM;
    P.push({ t0: 0, base: ALL, focus: [[0, ['A', 'D']]], head: { A: [1.5, .7] },
      pos: { A: [[0, [24, -4.5]], [1.1, [24, -7.8]], [1.7, [24, -8.6]]], D: [[0, [24, -16]], [1.2, [24, -12.8]], [1.8, [24, -11.2]], [pr + .5, [24, -11.2]], [pr + 1.1, [24.2, -9.4]], [pr + 2.6, [21.5, -15]]] },
      ball: [...carry('A', 0, 1.7), [pr + .6, '@>A'], [pr + 1.1, '@D'], ...carry('D', pr + 1.15, pr + 2.6)] });
    // 1 · recibe parado y sin mirar: cuando llega, el defensor ya está encima
    const u = T.UNO, l = T.LLEGA;
    P.push({ t0: u, base: ALL, focus: [[u, ['P', 'A', 'D']]], head: { A: [u, .35] },
      pos: { D: [[l - 1.2, [24, -17]], [l + .5, [24.1, -7.4]], [l + 1.4, [24.2, -6.9]]], A: [[l + .6, [24, -6]], [l + 1.4, [23.6, -5.6]]] },
      ball: [[u, '@P'], [l - .5, '@P'], [l + .4, '@A'], [l + 1.0, '@A'], [l + 1.4, '@D'], [l + 2.6, 22.6, -12, 0, 0]],
      arrows: [[l - 1.2, T.MIRA, [24, -16.5], [24, -8.2]]] });
    // 1b · mira antes y primer toque hacia delante: el defensor llega tarde
    const m = T.MIRA;
    P.push({ t0: m, base: ALL, focus: [[m, ['P', 'A', 'D']]], scan: { A: [m, m + 1.3] },
      pos: { A: [[m + 1.6, [24, -6]], [m + 2.3, [25.6, -9.4]], [m + 3.4, [26.9, -16]], [m + 4.4, [27.2, -19.5]]],
        D: [[m + .9, [24, -17]], [m + 2.2, [23.8, -11.5]], [m + 2.9, [24.6, -12.8]], [m + 4.4, [25.8, -17]]] },
      ball: [[m, '@P'], [m + .7, '@P'], [m + 1.6, '@A'], [m + 2.1, 25.9, -10.6, 0, 0], ...carry('A', m + 2.35, m + 4.4)],
      arrows: [[m + 1.5, T.DOS, [24, -6.6], [26.8, -15.5]]] });
    // 2 · espera al defensor con la cabeza baja: así decide él
    const d = T.DOS, dc = T.DECIDE;
    P.push({ t0: d, base: { ...ALL, A: [24, -5] }, focus: [[d, ['A', 'D']]], head: { A: [d, .8] },
      pos: { D: [[d + .3, [24, -15]], [d + 2.2, [24, -6.6]], [dc + .2, [24, -6.4]], [dc + .7, [23.4, -5.6]], [dc + 1.6, [22, -8]]] },
      ball: [[d, '@>A'], [dc + .3, '@>A'], [dc + .7, '@D'], ...carry('D', dc + .75, dc + 1.6)],
      arrows: [[d + .3, dc, [24, -14.4], [24, -7.4]]] });
    // 2b · conduce hacia él, cabeza arriba; a un metro, cambio de ritmo por el lado de su pie adelantado
    const c = T.CONDUCE, mt = T.METRO;
    P.push({ t0: c, base: { ...ALL, A: [24, -4], D: [24, -14] }, focus: [[c, ['A', 'D']]],
      pos: { A: [[c + .2, [24, -4]], [mt + .3, [24, -11.2]], [mt + 1.0, [26.4, -14.2]], [mt + 2.2, [27.2, -18.5]], [mt + 3.4, [27.6, -21]]],
        D: [[c + .3, [24, -14]], [mt + .3, [24, -12.4]], [mt + .9, [24.6, -12.9]], [mt + 2.2, [25.6, -16.5]], [mt + 3.4, [26.2, -19]]] },
      ball: [...carry('A', c + .2, mt + 3.4)],
      arrows: [[c + .2, mt + .3, [24, -4.6], [24, -10.6]], [mt + .3, T.TRES, [24.6, -11.8], [27.2, -19]]] });
    // 3 · decide tarde por miedo a perderla: protestan en la banda, frena y se la quitan
    const tr = T.TRES, cs = T.CASTIGA, fr = T.FRENA;
    P.push({ t0: tr, base: ALL, focus: [[tr, ['P', 'A', 'D']], [cs, ['A', 'D', 'M']]], head: { A: [cs + .4, .6] }, prot: [cs + .1, fr + 1.6],
      pos: { A: [[tr + 1.3, [24, -6]], [tr + 2.1, [24, -7.6]], [cs + .6, [24, -8.6]], [cs + 1.2, [24, -8.7]]],
        D: [[tr + .8, [24, -17]], [cs + .5, [24, -11.5]], [fr + .1, [24, -10.4]], [fr + .6, [24.3, -9.4]], [fr + 1.8, [22, -14]]] },
      ball: [[tr, '@P'], [tr + .4, '@P'], [tr + 1.3, '@A'], ...carry('A', tr + 1.35, cs + 1.2), [fr + .3, '@>A'], [fr + .6, '@D'], ...carry('D', fr + .65, fr + 1.8)] });
    // 3b · lleva la decisión pensada antes de recibir: primer toque y se va
    const lv = T.LLEVA;
    P.push({ t0: lv, base: ALL, focus: [[lv, ['P', 'A', 'D']]], scan: { A: [lv, lv + .5] },
      pos: { A: [[lv + 1.0, [24, -6]], [lv + 1.6, [25.8, -9.6]], [lv + 2.8, [27.2, -16.5]], [lv + 3.6, [27.4, -19.5]]],
        D: [[lv + .4, [24, -14]], [lv + 1.5, [23.9, -10.4]], [lv + 2.2, [24.6, -12]], [lv + 3.6, [26, -18]]] },
      ball: [[lv, '@P'], [lv + .15, '@P'], [lv + 1.0, '@A'], [lv + 1.45, 26.1, -10.8, 0, 0], ...carry('A', lv + 1.65, lv + 3.6)],
      arrows: [[lv + .9, T.ENT, [24, -6.6], [27, -16]]] });
    // 4 · la tarea: pasillo 10 × 15, dos porterías pequeñas; el defensor pasa y sale; 5 s para marcar
    const E = T.ENT, dp = T.DEFP;
    P.push({ t0: E, drill: true, base: { ...DRILL }, focus: [[E, ['Q', 'K']]],
      pos: { K: [[dp + .5, [24, -24]], [dp + 1.9, [24, -16.5]], [dp + 2.6, [24.6, -16.8]], [dp + 3.6, [26.2, -21]]],
        Q: [[dp + 1.3, [24, -9]], [dp + 1.8, [24, -10.6]], [dp + 2.4, [24, -13.6]], [dp + 3.0, [26.4, -17]], [dp + 3.5, [26.8, -20.5]]] },
      ball: [[E, '@K'], [dp + .3, '@K'], [dp + 1.3, '@Q'], ...carry('Q', dp + 1.35, dp + 3.5), ...mini(dp + 3.5, 27.4, -24)],
      arrows: [[dp + .3, dp + 1.3, [24, -23.4], [24, -10.2]], [dp + 1.4, dp + 3.4, [24, -10.6], [26.8, -20.5]]] });
    // 4b · perderla no resta: lo intenta y se la quitan; otra vez
    const rs = T.RESTA;
    P.push({ t0: rs, drill: true, base: { ...DRILL }, focus: [[rs, ['Q', 'K']]],
      pos: { K: [[rs + .3, [24, -24]], [rs + 1.4, [24, -17]], [rs + 2.0, [22.8, -15.4]], [rs + 2.5, [22.4, -14.6]], [rs + 3.4, [23, -20]]],
        Q: [[rs + .9, [24, -9]], [rs + 1.7, [23.6, -12.6]], [rs + 2.3, [22.6, -14.4]], [rs + 2.8, [22.4, -14.6]]] },
      ball: [[rs, '@K'], [rs + .1, '@K'], [rs + .9, '@Q'], ...carry('Q', rs + .95, rs + 2.3), [rs + 2.5, '@K'], ...carry('K', rs + 2.55, rs + 3.4)],
      arrows: [[rs + 1.0, rs + 2.4, [24, -10], [22.6, -14.6]]] });
    return P;
  }
  const curPhase = t => { let k = 0; S.P.forEach((p, i) => { if (t >= p.t0) k = i; }); return S.P[k]; };
  function posOf(ph, name, t) {
    const keys = ph.pos && ph.pos[name]; const b = ph.base[name] || BASE_A[name] || BASE_R[name] || BASE_M[name] || DRILL[name];
    return !keys ? b : t <= keys[0][0] ? keys[0][1] : trackSmooth(keys, t);
  }
  function keyPos(ph, k) {
    if (typeof k[1] === 'string') {
      const ahead = k[1].startsWith('@>'); const n = k[1].slice(ahead ? 2 : 1); const p = posOf(ph, n, k[0]);
      if (!ahead) return [p[0], p[1], 0, 0];
      const v = vel(tt => posOf(ph, n, tt), k[0], .2); const s = v[2] > .3 ? .75 / v[2] : 0;   // al conducir, el balón va un paso por delante
      const f = v[2] > .3 ? [v[0] * s, v[1] * s] : [0, -.55];
      return [p[0] + f[0], p[1] + f[1], 0, 0];
    }
    return [k[1], k[2], k[3] || 0, k[4] || 0];
  }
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
    sun.intensity = 1.55; sun.color.set(0xfff0dc); sun.position.set(45, 45, 10); hemi.intensity = .95; r.toneMappingExposure = 1.0; setSky(scene, '#2c4a7c', '#9ab8dc');
    S.pl = {}; let i = 0;
    const add = (n, o, sc = 1.15) => { const p = makePerson({ skin: i, hair: i + 2, num: NUM[n], ...o }); p.scale.setScalar(sc); scene.add(p); S.pl[n] = p; i++; };
    for (const n of Object.keys(BASE_A)) add(n, { shirt: RED, shorts: RED_S, socks: RED_S });
    for (const n of Object.keys(BASE_R)) add(n, { shirt: NAV, shorts: NAV, socks: NAV });
    add('M', { tracksuit: true, shirt: 0x3a4250, shorts: 0x2a303a, skin: 3, hair: 1 }, 1.22);
    for (const n of Object.keys(DRILL)) add(n, n === 'Q' ? { shirt: YEL, shorts: 0x222226, socks: YEL } : { shirt: BLU, shorts: 0x222226, socks: BLU });
    for (const p of Object.values(S.pl)) {
      const mats = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) mats.push([o.material, o.material.color.clone()]); });
      p.userData.mats = mats; p.userData.ring = makeRing(0xffffff); scene.add(p.userData.ring);
    }
    S.sq = makeSquare(19, 29, -24, -9); scene.add(S.sq);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.arrow = makeArrow(0xffcc00); scene.add(S.arrow);
    S.P = phases(T);
    const ONE = [[20.5, 11, 20], [23.8, .5, -9], 34];                   // plano del 1 contra 1: detrás del atacante, en alto
    const RUN = [[22, 11, 14], [25.5, .5, -14.5], 34];                    // sigue la carrera cuando se va
    S.keys = [
      [0, [20.5, 9, 18], [23.8, .6, -8.5], 34], [T.PROM - .05, [20.5, 9.5, 19], [23.8, .6, -8.8], 34],            // gancho
      [T.PROM, [20.5, 9.5, 19], [23.8, .6, -8.8], 34], [T.UNO - .05, [20.5, 10.5, 20], [23.8, .5, -9], 34],
      [T.UNO, ...ONE], [T.MIRA - .05, [20.4, 11, 19.6], [23.8, .5, -9], 34],                                          // 1
      [T.MIRA, ...ONE], [T.MIRA + 2.2, ...ONE], [T.DOS - .05, ...RUN],
      [T.DOS, [20.5, 9, 17], [23.8, .6, -8.5], 32], [T.CONDUCE - .05, [20.5, 9, 16.6], [23.8, .6, -8.5], 32],       // 2
      [T.CONDUCE, ...ONE], [T.METRO + .6, [21.5, 11, 15], [24.5, .5, -13], 34], [T.TRES - .05, [22, 11, 14], [25.5, .5, -14.5], 34],
      [T.TRES, [25, 15, 32], [29.2, .6, -9.5], 35], [T.LLEVA - .05, [25, 15, 31.4], [29.1, .6, -9.5], 35],                  // 3 (con la banda)
      [T.LLEVA, ...ONE], [T.LLEVA + 1.6, ...ONE], [T.ENT - .05, ...RUN],
      [T.ENT, [24, 15, 27], [24, 0, -16.5], 28], [T.DEFP - .05, [24, 14.5, 26.5], [24, 0, -16.5], 28],                      // la tarea
      [T.DEFP, [24, 14, 26], [24, 0, -16.5], 28], [T.GUARDA - .05, [24, 14, 25.6], [24, 0, -16.5], 28],
      [T.GUARDA, [24, 14, 25.6], [24, 0, -16.5], 28], [T.END + 4, [24, 15, 27], [24, 0, -16.5], 28],
    ];
  };

  function tint(p, g) {
    if (p.userData.g === g) return; p.userData.g = g;
    for (const [m, c] of p.userData.mats) { m.color.copy(c).lerp(GREY, g); }
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; const ph = curPhase(t);
    let focus = []; for (const f of ph.focus || []) if (t >= f[0]) focus = f[1];
    S.sq.visible = !!ph.drill; const drill = !!ph.drill, tb = Math.min(t, T.GUARDA - .01);
    const bp = ballAt(ph, tb);
    const phEnd = (S.P[S.P.indexOf(ph) + 1] || { t0: 1e9 }).t0;
    for (const [n, p] of Object.entries(S.pl)) {
      const isDrill = n in DRILL; const vis = drill === isDrill;
      p.visible = vis; p.userData.ring.visible = false;
      if (!vis) continue;
      const fn = tt => posOf(ph, n, Math.max(ph.t0, Math.min(tt, phEnd - .01, T.GUARDA - .01)));
      const xz = fn(t);
      p.position.set(xz[0], 0, xz[1]);
      p.rotation.y = heading(fn, t, [bp[0], bp[1]]);
      const g = gait(fn, t, ph.t0); const q = { run: g.run, walk: g.walk, phase: g.phase + n.length };
      const hd = ph.head && ph.head[n]; if (hd && t >= hd[0]) q.headDown = hd[1] * ease((t - hd[0]) / .4);
      const sc = ph.scan && ph.scan[n]; if (sc && t >= sc[0] && t < sc[1]) q.look = .9 * Math.sin((t - sc[0]) / (sc[1] - sc[0]) * Math.PI * 2);
      const pt = n === 'M' && ph.prot; if (pt && t >= pt[0] && t < pt[1]) { const k = ease((t - pt[0]) / .3) * (1 - ease((t - pt[1] + .3) / .3)); q.armsUp = k * (.55 + .3 * Math.sin((t - pt[0]) * 8)); }
      pose(p, q);
      if (g.sp < .5 && q.headDown === undefined && q.look === undefined && q.armsUp === undefined) idle(p, t, n.length * 1.7, Math.atan2(bp[0] - xz[0], bp[1] - xz[1]));
      if (n === 'M') p.rotation.y = -Math.PI / 2 + .25;                 // el adulto mira al campo
      const on = focus.includes(n) && t < T.GUARDA;
      tint(p, (on || (drill && t >= T.GUARDA)) ? 0 : .78);
      if (on && n !== 'M') { const rg = p.userData.ring; rg.visible = true; rg.position.set(p.position.x, .03, p.position.z); const s = 1.25 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s); }
    }
    rollBall(S.ball, bp[0], bp[1], .22 + bp[2], .22);
    let arr = null; for (const a of (ph.arrows || [])) if (t >= a[0] && t < a[1]) arr = a;
    if (arr && t < T.GUARDA) setArrow(S.arrow, arr[2], arr[3], ease((t - arr[0]) / .6)); else S.arrow.visible = false;
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
