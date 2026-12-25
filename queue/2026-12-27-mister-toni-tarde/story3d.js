// «El que llega siempre tarde» (Míster Toni n.º 14, 3D). T = tiempos de la voz (render.py).
// Planos: Marcos entra corriendo con la mochila (gancho); el rondo del martes ya empezado; Bruno («si llego tarde yo, no juego»);
// Toni da un paso y se frena; Marcos calienta solo a un lado; aparte, junto a la portería, al atardecer; Marcos mira al suelo;
// Toni llama a la madre; la charla (la norma no cambia); Hugo y Marcos llegan juntos y el padre de Hugo saluda; jueves: Bruno
// llega tarde y calienta solo en el mismo sitio (plano espejo); el martes siguiente, Marcos el primero en el rondo; la lección;
// la pregunta; Marcos, el interior (Las posiciones, mañana). En color solo quien cuenta. Base: queue/2026-12-25-mister-toni-lesionado.
(function () {
  const { ease, lerp, clamp, mat, box, cyl } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, TONI = 0x34508a, GREY = new THREE.Color(0x7d838c);
  let S;

  function makeRing(col) {
    const m = new THREE.Mesh(new THREE.RingGeometry(.75, 1.0, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .03; return m;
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
    rg.position.set(p.position.x, p.position.y + .03, p.position.z); const s = .9 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s);
  }
  function put(p, xz, sc, y) { p.visible = true; if (sc) p.scale.setScalar(sc); p.position.set(xz[0], y || 0, xz[1]); }
  function talkArm(p, t, k) { const a = p.userData.arms[1]; a.sh.rotation.x = -.9 - .25 * Math.sin(t * 5) * (k ?? 1); a.sh.rotation.z = -.15; a.el.rotation.x = -.6; }
  function phoneEar(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -2.2; a.sh.rotation.z = -.55; a.el.rotation.x = -2.3; }
  function wave(p, t) { const a = p.userData.arms[1]; a.sh.rotation.x = -2.6; a.sh.rotation.z = -.3 + .25 * Math.sin(t * 7); a.el.rotation.x = -.3; }
  function phone(p) {
    const q = box(.08, .15, .015, mat(0x151515, { emissive: 0x2a4a80, emissiveIntensity: .5 })); q.position.set(0, -.22, .03); p.userData.arms[1].el.add(q); q.visible = false; return q;
  }
  function backpack(p) {                                                   // mochila a la espalda
    const g = new THREE.Group(); const b = box(.34, .42, .16, mat(0x2b2f3a)); g.add(b);
    const f = box(.26, .16, .05, mat(0x3a4050)); f.position.set(0, -.08, -.1); g.add(f);
    g.position.set(0, 1.02, -.2); p.userData.body.add(g); g.visible = false; return g;
  }

  // ---------------------------------------------------------------- escena
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    const mk = (o) => { const p = makePerson(o); scene.add(p); prep(p); return p; };
    const kid = (num, skin, hair) => mk({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin, hair, num });
    S.toni = mk({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true });
    S.marcos = kid(8, 2, 1); S.bruno = kid(10, 1, 3); S.hugo = kid(3, 3, 0); S.leo = kid(4, 0, 2); S.alex = kid(6, 2, 4); S.nico = kid(11, 4, 3); S.dani = kid(14, 4, 1);
    S.others = [[2, 4, 2], [9, 3, 4], [17, 0, 3], [5, 2, 1], [7, 3, 2]].map(([n, s, h]) => kid(n, s, h));
    S.team = [S.marcos, S.bruno, S.hugo, S.leo, S.alex, S.nico, S.dani, ...S.others];
    S.dad = mk({ shirt: 0x6a7a5a, shorts: 0x3a3a44, skin: 3, hair: 0 });
    S.bagM = backpack(S.marcos); S.bagB = backpack(S.bruno); S.phT = phone(S.toni);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.cones = [...Array(8)].map((_, i) => { const c = makeCone(1.4); const a = i / 8 * Math.PI * 2; c.position.set(4.6 * Math.cos(a), 0, 4.6 * Math.sin(a)); scene.add(c); return c; });
    S.goal = makeGoal ? makeGoal() : null; if (S.goal) { S.goal.position.set(-20, 0, -34); scene.add(S.goal); }

    const WU = [[-12.5, 2.4, 2.5], [-15.5, .9, -2.5], 38], WU2 = [[-12.8, 2.3, 2.0], [-15.5, .9, -2.5], 36];   // calentar solo (plano espejo)
    const RON = [[-4, 8.5, 13], [-3.6, .4, 0], 48], RON2 = [[-3.6, 8, 12.4], [-3.4, .4, 0], 48];
    const CH = [[0, 6.5, 10.5], [0, .6, -2], 44], CH2 = [[0, 6.0, 9.8], [0, .6, -2], 44];
    S.keys = [
      [0, [-8.5, 1.5, 4.2], [-11, 1.0, 0], 40], [T.MART - .05, [-6.0, 1.6, 6.4], [-7.4, 1.0, 1.4], 42],                       // Marcos entra corriendo
      [T.MART, ...RON], [T.BRUNO - .05, ...RON2],                                                                            // el rondo ya empezó
      [T.BRUNO, [-3.4, 1.5, 6.2], [-1.8, 1.0, 2.2], 38], [T.CASTIGO - .05, [-3.2, 1.5, 6.0], [-1.8, 1.0, 2.2], 36],            // Bruno lo dice
      [T.CASTIGO, [-3.6, 1.8, 11.0], [-3.8, 1.1, 3.8], 42], [T.CALIENTA - .05, [-3.6, 1.7, 10.2], [-3.9, 1.1, 3.8], 38],       // Toni, el paso y el freno
      [T.CALIENTA, ...WU], [T.APARTE - .05, ...WU2],                                                                         // Marcos calienta solo
      [T.APARTE, [-14.6, 2.0, -30.6], [-21, 1.0, -34.2], 42], [T.HERMANA - .05, [-14.9, 2.0, -30.9], [-21, 1.0, -34.2], 40],  // aparte, junto a la portería
      [T.HERMANA, [-18.0, 1.3, -32.4], [-20.6, 1.0, -33.0], 38], [T.NOCHE - .05, [-18.2, 1.3, -32.5], [-20.6, .95, -33.0], 36], // Marcos mira al suelo
      [T.NOCHE, [27.2, 1.6, 13.4], [30.2, 1.5, 10.4], 38], [T.NORMA - .05, [27.6, 1.6, 13.0], [30.2, 1.5, 10.4], 36],          // Toni llama a la madre
      [T.NORMA, ...CH], [T.CAMINO - .05, ...CH2],                                                                            // la norma no cambia
      [T.CAMINO, [-11.5, 2.6, 14], [-15.5, .9, 3.5], 42], [T.JUEVES - .05, [-10.5, 2.6, 13.6], [-14, .9, 3.5], 42],                  // llegan juntos
      [T.JUEVES, [-3.6, 3.0, 9.6], [-9, .9, -.6], 44], [T.QUE - .05, [-3.4, 2.8, 9.2], [-6.6, .9, 1.4], 42], [T.CAL2 - .05, [-3.0, 2.2, 7.6], [-6.2, 1.0, 1.8], 40],                // Bruno llega tarde
      [T.CAL2, ...WU], [T.MARTES2 - .05, ...WU2],                                                                            // Bruno calienta solo, mismo plano
      [T.MARTES2, [1.5, 4.6, 6.4], [0, .6, -1.6], 44], [T.LECCION - .05, [1.2, 4.3, 5.8], [0, .6, -1.6], 42],          // Marcos, el primero
      [T.LECCION, [0, 9, 13], [0, .6, -1.6], 44], [T.PREG - .05, [0, 12, 16], [0, .6, -1.6], 44],                            // la lección
      [T.PREG, [0, 1.3, 3.4], [0, .9, 0], 38], [T.SIG - .05, [0, 1.35, 3.8], [0, .9, 0], 38],                                // la pregunta
      [T.SIG, [-15, 3.5, 26], [-12, 1, 14], 40], [T.END + 4, [-14, 3.8, 18], [-11, 1, 6], 40],                                    // Marcos, el interior
    ];
  };

  function hideAll() {
    for (const p of [S.toni, ...S.team, S.dad]) { p.visible = false; p.userData.ring.visible = false; p.rotation.set(0, 0, 0); }
    S.ball.visible = false; S.cones.forEach(c => c.visible = false); S.phT.visible = false; S.bagM.visible = false; S.bagB.visible = false;
  }
  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'dusk') { sun.intensity = 1.1; sun.color.set(0xff9a50); sun.position.set(-60, 12, -30); hemi.intensity = .6; hemi.color.set(0x8a90c0); r.toneMappingExposure = 1.05; setSky(scene, '#1a2246', '#e07848'); }
    else { sun.intensity = 1.6; sun.color.set(0xffd9a8); sun.position.set(-40, 30, 20); hemi.intensity = .9; hemi.color.set(0xcfe0ff); r.toneMappingExposure = 1.05; setSky(scene, '#3f6fb8', '#cfe3f5'); }
  }

  // rondo 5 contra 2 en el centro; `inside` = el que está en el rondo además de los fijos
  const R = (k, n) => { const a = -Math.PI * .5 + k / n * Math.PI * 2; return [3.2 * Math.cos(a), 3.2 * Math.sin(a)]; };
  function rondo(t, outs, g, stop) {
    const mid = [S.alex, S.others[1]];
    outs.forEach((p, k) => { const xz = R(k, outs.length); put(p, xz, .8); face(p, xz, [0, 0]); pose(p, { mood: .3 }); tint(p, g); });
    mid.forEach((p, k) => { const xz = [Math.sin(t * 1.7 + k * 2) * 1.2, Math.cos(t * 1.3 + k) * 1.0]; put(p, xz, .8); face(p, xz, [0, 0]); pose(p, { run: stop ? 0 : .5, phase: t * 8 + k }); tint(p, g); });
    S.ball.visible = true;
    if (stop) { const a = R(0, outs.length); S.ball.position.set(a[0] * .85, .23, a[1] * .85); return; }
    const n = outs.length, seg = Math.floor(t / .9), u = ease((t % .9) / .9); const a = R(seg % n, n), b = R((seg * 2 + 1) % n, n);
    S.ball.position.set(lerp(a[0], b[0], u), .23, lerp(a[1], b[1], u));
  }
  const OUTS = () => [S.bruno, S.leo, S.hugo, S.nico, S.others[0]];

  function arrive(t, p, bag, t0, t1, run) {                               // entra corriendo (Marcos) o andando (Bruno) desde la puerta
    light('day');
    const u = clamp((t - t0) / Math.max(.1, t1 - t0)); const xz = [lerp(-13, -5.2, u), lerp(-4, 2.4, u)];
    put(p, xz, .8); face(p, xz, [xz[0] + 7.8, xz[1] + 6.4]); pose(p, { run: run ? .8 : 0, phase: t * (run ? 10 : 6), mood: run ? -.2 : 0 });
    if (!run) pose(p, { run: .25, phase: t * 6, mood: .1 });
    bag.visible = true; tint(p, 0); ring(p, t, true);
    rondo(t, OUTS().filter(q => q !== p), .75, false);
    const tp = [-1.5, 5.6]; put(S.toni, tp, 1); face(S.toni, tp, xz); pose(S.toni, { hold: 1, mood: 0 }); tint(S.toni, .4);
    S.cones.forEach(c => c.visible = true);
  }

  function bruno(t) {                                                      // Bruno, con el balón bajo la suela, lo dice en voz alta
    const T = S.T; light('day');
    const bp = [-1.6, 2.2]; put(S.bruno, bp, .8); face(S.bruno, bp, [-3.6, 3.6]); pose(S.bruno, { mood: .1 }); talkArm(S.bruno, t, .8); tint(S.bruno, 0); ring(S.bruno, t, true);
    S.ball.visible = true; S.ball.position.set(bp[0] - .25, .23, bp[1] + .35);
    const mp = [-4.0, 4.0]; put(S.marcos, mp, .8); face(S.marcos, mp, bp); pose(S.marcos, { mood: -.4, headDown: .25 }); S.bagM.visible = true; tint(S.marcos, 0);
    [S.leo, S.hugo, S.nico, S.alex].forEach((p, k) => { const xz = [.8 + k * 1.4, -1.0 + (k % 2) * 1.6]; put(p, xz, .8); face(p, xz, mp); pose(p, { mood: 0 }); tint(p, .75); });
  }

  function toniStep(t) {                                                   // Toni da un paso hacia Marcos y se para
    const T = S.T; light('day');
    const u = clamp((t - T.CASTIGO - .6) / 1.4); const tp = [lerp(-1.6, -2.6, u), lerp(5.4, 3.8, u)];
    put(S.toni, tp, 1); const mp = [-5.2, 3.4]; face(S.toni, tp, mp); tint(S.toni, 0); ring(S.toni, t, true);
    const stop = t >= T.FRENA;
    pose(S.toni, { hold: 1, run: !stop && u > 0 && u < 1 ? .25 : 0, phase: t * 6, mood: stop ? -.1 : -.4, headDown: stop && t < T.DELANTE ? .2 : 0 });
    if (t >= T.DELANTE) talkArm(S.toni, t, .4);
    put(S.marcos, mp, .8); face(S.marcos, mp, tp); pose(S.marcos, { mood: -.4, headDown: .2 }); S.bagM.visible = true; tint(S.marcos, t >= T.FRENA ? 0 : .5);
    rondo(t, OUTS(), .78, true);
  }

  function warmup(t, p, bag) {                                             // calienta solo a un lado; el rondo sigue al fondo
    const T = S.T; light('day');
    const u = (t * .9) % 2; const xz = [-15.5 + .4 * Math.sin(t * 1.4), -2.5 + (u < 1 ? u : 2 - u) * 1.2 - .6];
    put(p, xz, .8); face(p, xz, [xz[0] + Math.cos(t * 1.4), xz[1] + (u < 1 ? 1 : -1)]); pose(p, { run: .5, phase: t * 8, mood: .1 });
    tint(p, 0); ring(p, t, true); bag.visible = false;
    rondo(t, OUTS().filter(q => q !== p).concat(p === S.bruno ? [S.marcos] : []), .75, false);
    S.cones.forEach(c => c.visible = true);
  }

  function aparte(t) {                                                     // al terminar, aparte, junto a la portería (a la vista de todos)
    const T = S.T; light('day');
    const tp = [-19.4, -33.9], mp = [-20.6, -33.0];
    put(S.toni, tp, .92); face(S.toni, tp, mp); pose(S.toni, { hold: 1, mood: .3 }); tint(S.toni, t < T.HERMANA ? 0 : .3);
    if (t < T.HERMANA) { talkArm(S.toni, t, .5); ring(S.toni, t, true); }
    put(S.marcos, mp, .8); face(S.marcos, mp, tp); tint(S.marcos, 0);
    pose(S.marcos, { mood: -.45, headDown: t >= T.HERMANA ? .4 : .2 }); if (t >= T.HERMANA) talkArm(S.marcos, t, .4);
    S.bagM.visible = true;
    [S.leo, S.hugo, S.alex, S.nico].forEach((p, k) => { const xz = [-25.5 + k * 1.8, -37.5 - (k % 2) * 1.4]; put(p, xz, .8); face(p, xz, [xz[0] + 1, xz[1] + 2]); pose(p, { headDown: .3, mood: .2 }); tint(p, .75); });
  }

  function callMom(t) {                                                    // esa noche, Toni llama a la madre
    light('dusk');
    const tp = [30.2, 10.4]; put(S.toni, tp, 1); face(S.toni, tp, [27, 13.4]); tint(S.toni, 0);
    pose(S.toni, { mood: .2, look: .1 * Math.sin(t) }); phoneEar(S.toni); S.phT.visible = true; ring(S.toni, t, true);
  }

  const CR = (k, n) => { const an = Math.PI * .05 + k / n * Math.PI * 1.9 + Math.PI * .02; return [2.5 * Math.cos(an + Math.PI), -1.6 + 2.3 * Math.sin(an)]; };
  function charla(t, mode) {                                               // 'norma' | 'leccion'
    light('day');
    const tp = [0, -4.4]; put(S.toni, tp, 1); face(S.toni, tp, [0, 0]); pose(S.toni, { hold: 1, mood: .2 }); tint(S.toni, 0);
    const n = S.team.length;
    S.team.forEach((p, k) => { const xz = CR(k, n); put(p, xz, .8); face(p, xz, [0, -2.2]); pose(p, { mood: .2 }); tint(p, .72); });
    if (mode === 'norma') { talkArm(S.toni, t, .8); ring(S.toni, t, true); tint(S.bruno, .2); }
    else { tint(S.marcos, 0); ring(S.marcos, t, true); S.team.forEach((p, k) => { if (p !== S.marcos) pose(p, { mood: .8, clap: t + k * .25 }); }); pose(S.marcos, { mood: .7 }); }
  }

  function together(t) {                                                   // Hugo y Marcos llegan juntos; al fondo, el padre de Hugo saluda
    const T = S.T; light('day');
    const u = clamp((t - T.CAMINO) / 5); const hp = [lerp(-19, -12, u), lerp(2, 6.4, u)], mp = [hp[0] - 1.2, hp[1] + .4];
    [[S.hugo, hp], [S.marcos, mp]].forEach(([p, xz]) => { put(p, xz, .8); face(p, xz, [xz[0] + 7, xz[1] + 4.4]); pose(p, { run: .25, phase: t * 6, mood: .5 }); tint(p, 0); });
    S.bagM.visible = true; ring(S.marcos, t, true);
    const dp = [-22, -2]; put(S.dad, dp, 1); face(S.dad, dp, [-12, 6]); pose(S.dad, { mood: .4 }); wave(S.dad, t); tint(S.dad, .15);
    S.cones.forEach(c => c.visible = true);
  }

  function bruno2(t) {                                                     // jueves: Bruno entra andando; Toni se acerca y le pregunta
    const T = S.T;
    arrive(t, S.bruno, S.bagB, T.JUEVES, T.QUE, false);
    const bp = [S.bruno.position.x, S.bruno.position.z];
    if (t >= T.QUE) {
      const tp = [bp[0] - 1.7, bp[1] - .6]; put(S.toni, tp, 1); face(S.toni, tp, bp); tint(S.toni, 0); ring(S.toni, t, true);
      pose(S.toni, { hold: 1, mood: 0 }); if (t < T.QUE + 1.2) talkArm(S.toni, t, .5);
      face(S.bruno, bp, tp); pose(S.bruno, { mood: -.2, headDown: .15 }); if (t >= T.QUE + 1.2) talkArm(S.bruno, t, .5);
    }
  }

  function firstIn(t) {                                                    // el martes siguiente: Marcos en el rondo antes que nadie
    light('day');
    const outs = [S.marcos, S.bruno, S.leo, S.hugo, S.nico];
    rondo(t, outs, .75, false); tint(S.marcos, 0); ring(S.marcos, t, true); pose(S.marcos, { mood: .6 });
    const a = S.marcos.userData.arms[0]; a.sh.rotation.x = -1.2 - .2 * Math.sin(t * 5);
    S.cones.forEach(c => c.visible = true);
    const tp = [-1.5, 5.6]; put(S.toni, tp, 1); face(S.toni, tp, [0, 0]); pose(S.toni, { hold: 1, mood: .4 }); tint(S.toni, .4);
  }

  function front(t) {                                                      // la pregunta: Marcos de frente; detrás, el equipo en gris
    light('day');
    put(S.marcos, [0, 0], .8); face(S.marcos, [0, 0], [.2, 6]); pose(S.marcos, { mood: .2, look: .08 * Math.sin(t * .8) }); tint(S.marcos, 0);
    S.ball.visible = true; S.ball.position.set(-.45, .23, .2);
    [S.bruno, S.leo, S.hugo, S.alex, S.nico].forEach((p, k) => { const xz = [-7 + k * 3.5, -8 - (k % 2) * 2]; put(p, xz, .8); face(p, xz, [xz[0] + Math.cos(t + k), xz[1] - 1]); pose(p, { mood: .3 }); tint(p, .75); });
  }

  function interior(t) {                                                   // mañana, en Las posiciones: Marcos, el interior
    const T = S.T; light('day');
    const u = clamp((t - T.SIG) / 6); const mp = [lerp(-13, -11, u), lerp(20, 10, u)];
    put(S.marcos, mp, 1.1); face(S.marcos, mp, [mp[0] + .3, mp[1] - 5]); pose(S.marcos, { run: .6, phase: t * 9, mood: .4 }); tint(S.marcos, 0); ring(S.marcos, t, true);
    S.ball.visible = true; S.ball.position.set(mp[0] + .1, .3, mp[1] - .9);
    [[S.alex, [0, 26]], [S.hugo, [-25, 28]], [S.nico, [-24, 4]], [S.leo, [-9, 36]]].forEach(([p, xz]) => { put(p, xz, 1.1); face(p, xz, mp); pose(p, { mood: .2 }); tint(p, .75); });
  }

  window.renderAt = function (t) {
    const { T, cam, r, scene } = S; hideAll();
    if (t < T.MART) arrive(t, S.marcos, S.bagM, -.4, T.MART + 1.5, true);
    else if (t < T.BRUNO) arrive(t, S.marcos, S.bagM, -.4, T.MART + 1.5, true);
    else if (t < T.CASTIGO) bruno(t);
    else if (t < T.CALIENTA) toniStep(t);
    else if (t < T.APARTE) warmup(t, S.marcos, S.bagM);
    else if (t < T.NOCHE) aparte(t);
    else if (t < T.NORMA) callMom(t);
    else if (t < T.CAMINO) charla(t, 'norma');
    else if (t < T.JUEVES) together(t);
    else if (t < T.CAL2) bruno2(t);
    else if (t < T.MARTES2) warmup(t, S.bruno, S.bagB);
    else if (t < T.LECCION) firstIn(t);
    else if (t < T.PREG) charla(t, 'leccion');
    else if (t < T.SIG) front(t);
    else interior(t);
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
