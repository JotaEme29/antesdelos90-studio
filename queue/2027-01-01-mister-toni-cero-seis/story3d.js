// Míster Toni n.º 17 · «Después del 0-6: ¿a correr o con balón?» (31-12-2026). Motor de personas v5 (modelo n.º 16): Toni =
// Rocketbox Male_Adult_05; jugadores = futbolistas Rocketbox con la equipación del equipo (azul) y del rival (rojo; en el
// entrenamiento, los petos). Solo capturas reales (carreras y gestos CMU); planos abiertos, de perfil o de espalda; sin boca.
// Una idea: después de una goleada no se castiga corriendo, se entrena con balón lo que falló (aquí: al perder el balón arriba
// nadie presiona). Dos personajes con nombre (Toni y Bruno), un lugar (el campo), un salto de tiempo (el sábado siguiente).
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  const BLUE = 0x2460ce, NAVY = 0x10182c, RED = 0xc0392b, WHITE = 0xf2f2f2;
  const face = (p, tx, tz) => Math.atan2(tx - p[0], tz - p[1]);
  const path = (keys, t) => t <= keys[0][0] ? keys[0][1] : t >= keys[keys.length - 1][0] ? keys[keys.length - 1][1] : trackSmooth(keys, t);
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.6; sun.color.set(0xfff0d8); sun.position.set(-40, 45, 25); hemi.intensity = 1.05; hemi.color.set(0xc4d6ff); r.toneMappingExposure = 1.05;
    setSky(scene, '#3f6fb8', '#cfe2f5');
    await loadAthletes();
    await loadHuman('Male_Adult_05'); await loadHuman('Sports_Male_02'); await loadHuman('Sports_Male_03');
    S.toni = makeHuman('Male_Adult_05', { height: 1.80 }); await loadRunCycles(S.toni); await loadGestures(S.toni); scene.add(S.toni);
    const mk = (name, num, hgt, who, seed, rival) => { const p = makeHuman(who, { height: hgt, seed, kit: rival ? { name: '', num, shirt: RED, shorts: WHITE, socks: RED } : { name, num, shirt: BLUE, shorts: NAVY, socks: BLUE } }); scene.add(p); return p; };
    // azules: [nombre, dorsal, altura, modelo]. B[0] = Bruno, el 10: pregunta por las vueltas y el sábado siguiente pierde el balón y presiona; B[1..3] = los tres más cerca
    S.B = [['Bruno', 10, 1.70, 'Sports_Male_02'], ['Leo', 4, 1.72, 'Sports_Male_02'], ['Marcos', 8, 1.68, 'Sports_Male_03'], ['Álex', 6, 1.64, 'Sports_Male_02'],
      ['Hugo', 3, 1.66, 'Sports_Male_03'], ['Nico', 11, 1.67, 'Sports_Male_03']].map(([n, num, hg, who], i) => mk(n, num, hg, who, i * 3.3 + 1));
    await loadRunCycles(S.B[0]); await loadGestures(S.B[0]);
    S.R = [5, 8, 9, 7, 11, 2].map((num, i) => mk('', num, 1.68, i % 2 ? 'Sports_Male_02' : 'Sports_Male_03', i * 2.7 + 5, true));
    S.ball = makeBall(); scene.add(S.ball);
    S.cones = [[-22, 0], [22, 0], [-22, 34], [22, 34]].map(([x, z]) => { const c = makeCone(1.4); c.position.set(x, 0, z); scene.add(c); return c; });
  };
  // pone a una persona en su sitio: corre/anda si se mueve; si no, el gesto (o «esperar»), mirando a (lx, lz)
  function put(p, fn, t0, t, look, gesture, gt) {
    const xz = fn(t); p.position.set(xz[0], 0, xz[1]); p.visible = true;
    const g = athleteGait(p, fn, Math.max(t0, t - 6), t);
    if (g.sp > .5) { p.rotation.y = heading(fn, t, look); poseAthlete(p, { sp: g.sp, phase: g.phase, t }); }
    else { p.rotation.y = face(xz, look[0], look[1]); poseAthlete(p, { sp: 0, t, gesture: gesture || 'esperar', gt: gt ?? t }); }
    return xz;
  }
  // ---------- la jugada: los azules atacan hacia +z; Bruno conduce y pierde el balón arriba (P); el rojo R[0] se lo queda.
  // press = false (el 0-6): todos se dan la vuelta andando; pase a R[1] y contraataque.
  // press = true (la tarea y el sábado siguiente): los tres más cerca presionan; el balón queda suelto y lo recupera Álex (B[3]).
  const P = [2, 18];
  const BASE = [[0, 9], [-7, 21], [8, 23], [-1, 11.5], [-18, 10], [17, 14]];      // azules al perderla
  const RB = [[4.5, 21.5], [-14, 9], [12, 6], [-5, 30], [9, 32], [0, 38]];         // rojos
  function play(t, u0, press, celebrate) {
    const L = u0 + 1.0;                                                           // momento de la pérdida
    const fns = [];
    // Bruno: conduce desde atrás hasta P y la pierde
    fns[0] = u => path([[u0, [-.5, 12.5]], [L, [P[0] - .6, P[1] - .6]], [L + .6, [P[0] - .8, P[1] - .4]],
      ...(press ? [[L + 1.6, [P[0] + .4, P[1] + 1.4]], [L + 4, [P[0] + .6, P[1] + 1.8]]] : [[L + 6, [P[0] - 1.5, P[1] - 7]]])], u);
    for (let i = 1; i < 6; i++) {
      const b = BASE[i];
      const pre = [u0, [b[0] + .3 * i % 2, b[1] - 3]], at = [L, b];
      if (press && i <= 3) {
        const target = i === 1 ? [P[0] + 1.0, P[1] + 4.6] : i === 2 ? [P[0] + 4.4, P[1] + 2.2] : [P[0] + .2, P[1] - 1.6];
        fns[i] = u => path([pre, at, [L + 1.4, target], [L + 2.2, target], ...(i === 3 ? [[L + 3.2, [P[0] + .4, P[1] + 1.2]], [L + 7, [P[0] + 3, P[1] + 16]]] : [[L + 6, [target[0], target[1] + 6]]])], u);
      } else if (press) fns[i] = u => path([pre, at, [L + 6, [b[0], b[1] + 5]]], u);
      else fns[i] = u => path([pre, at, [L + 1.2, [b[0] + .3, b[1] - .6]], [L + 7, [b[0] * .7, b[1] - 8]]], u);   // se dan la vuelta, andando
    }
    // rojos
    const rf = [];
    rf[0] = u => path([[u0, [RB[0][0] + 1, RB[0][1] + 2]], [L, [P[0] + .7, P[1] + .9]], ...(press ? [[L + 1.4, [P[0] + 1.2, P[1] + 2.2]], [L + 2.3, [P[0] + 1.4, P[1] + 2.6]], [L + 6, [P[0] + 1.6, P[1] + 4]]] : [[L + .8, [P[0] + .9, P[1] + 1.4]], [L + 6, [P[0], P[1] - 4]]])], u);
    const R2 = press ? null : (u => path([[u0, RB[1]], [L + 1.0, [RB[1][0] + .5, RB[1][1] + 1.2]], [L + 1.9, [RB[1][0] + .6, RB[1][1] + 1.4]], [L + 7.5, [RB[1][0] + 6, RB[1][1] - 34]]], u));
    rf[1] = press ? (u => path([[u0, RB[1]], [L + 6, [RB[1][0] + 2, RB[1][1] + 3]]], u)) : R2;
    for (let i = 2; i < 6; i++) { const b = RB[i]; rf[i] = u => path([[u0, b], [L + 7, press ? [b[0] * .9, b[1] + 1] : [b[0] * .8, b[1] - 22]]], u); }
    // balón
    let ball;
    if (t < L) ball = dribble(fns[0], t, u0, heading(fns[0], t, null));
    else if (!press) {
      if (t < L + 1.0) { const x = rf[0](t); ball = [x[0] - .2, x[1] - .7]; }
      else if (t < L + 1.9) { const a = rf[0](L + 1.0), e = passU((t - L - 1.0) / .9), b = R2(L + 1.9); ball = [lerp(a[0] - .2, b[0], e), lerp(a[1] - .7, b[1] - .7, e)]; }
      else ball = dribble(R2, t, L + 1.9, Math.PI);
    } else {
      if (t < L + 1.9) { const x = rf[0](t); ball = [x[0] - .3, x[1] - .6]; }
      else if (t < L + 2.6) { const a = rf[0](L + 1.9), e = passU((t - L - 1.9) / .7), b = fns[3](L + 2.6); ball = [lerp(a[0] - .3, b[0], e), lerp(a[1] - .6, b[1] + .6, e)]; }
      else ball = dribble(fns[3], t, L + 2.6, 0);
    }
    rollBall(S.ball, ball[0], ball[1]);
    S.B.forEach((p, i) => put(p, fns[i], u0, t, ball, celebrate && t > L + 3.2 && i < 3 ? 'brazosarriba' : 'esperar', t - L - 3.2));
    S.R.forEach((p, i) => put(p, rf[i], u0, t, ball));
    return { L, ball };
  }
  window.renderAt = function (t) {
    const { cam, r, T } = S;
    S.toni.visible = false; [...S.B, ...S.R].forEach(p => { p.visible = false; });
    const train = t >= T.BRUNO && t < T.SIGUIENTE;
    S.cones.forEach(c => { c.visible = train; });
    const K = (a, b) => ease(clamp((t - a) / Math.max(.01, b - a)));
    let L0 = 0;
    if (t < T.BRUNO) {
      // ---------- el sábado: el 0-6. alguien la pierde arriba, todos se dan la vuelta andando, pase y contraataque ----------
      L0 = play(t, -.3, false).L;
      const u = K(0, T.BRUNO); cam.position.set(lerp(-11, -15, u), lerp(5.5, 7.5, u), lerp(10, 2, u)); cam.lookAt(lerp(0, -6, u), .3, lerp(16, 8, u)); cam.fov = 44;
    } else if (t < T.PERDIAN) {
      // ---------- el lunes: Toni en el centro con un balón; Bruno llega el primero; luego llegan los demás y lo escuchan ----------
      const TONI = [0, -1.5];
      rollBall(S.ball, .7, -.9);
      put(S.toni, () => TONI, 0, t, t < T.TONI ? [-4, -2] : [-3.5, -5], t > T.TONI + .3 ? 'hablar' : 'esperar', t - T.TONI);
      const fBr = u => path([[T.BRUNO - .8, [-8, -4.6]], [T.BRUNO + 1.8, [-3.2, -2.4]]], u);
      put(S.B[0], fBr, T.BRUNO - .5, t, TONI, t > T.BRUNO + 2.0 && t < T.CASI + .6 ? 'hablar' : t >= T.TONI ? 'escuchar' : 'esperar', t - T.BRUNO - 2.0);
      // los demás llegan andando, con la cabeza baja, y se ponen en semicírculo
      const SPOT = [[-3.6, -4.4], [-1.6, -5.6], [-4.6, -.2], [.6, -5.9], [-2.4, .9]];
      [1, 2, 3, 4, 5].forEach((bi, k) => {
        const s0 = T.CASI - 1.2 + k * .45, from = [-17 - k * 1.2, -12 + k * 2.2];
        const fn = u => path([[s0, from], [s0 + 5.2, SPOT[k]]], u);
        put(S.B[bi], fn, s0, t, TONI, t >= T.TONI + .4 ? 'escuchar' : 'esperar', t - T.TONI);
      });
      if (t < T.CASI) { const u = K(T.BRUNO, T.CASI); cam.position.set(lerp(-3.2, -2.2, u), 2.6, lerp(17, 14, u)); cam.lookAt(lerp(-3.4, -1.8, u), 1.0, -2); cam.fov = 44; }
      else if (t < T.TONI) { const u = K(T.CASI, T.TONI); cam.position.set(-1 - .6 * u, 4.2, 8.5 - .6 * u); cam.lookAt(-7, .6, -5); cam.fov = 50; }
      else { const u = K(T.TONI, T.PERDIAN); cam.position.set(lerp(4.6, 4.0, u), 2.6, lerp(3.2, 2.4, u)); cam.lookAt(-2.4, 1.0, -3.2); cam.fov = 44; }   // por detrás de Toni
    } else if (t < T.SEIS) {
      // ---------- el error del 0-6, otra vez (plano alto): pierden el balón arriba y todos caminan ----------
      L0 = play(t, T.PERDIAN - .7, false).L;
      const u = K(T.PERDIAN, T.SEIS); cam.position.set(lerp(-8, -9.5, u), 7.5, lerp(7, 3, u)); cam.lookAt(0, 0, lerp(15, 10, u)); cam.fov = 46;
    } else if (t < T.SIGUIENTE) {
      // ---------- la tarea: seis contra seis; al perder, los tres más cerca presionan cinco segundos ----------
      const reps = Math.max(0, Math.floor((t - T.SEIS) / 6.5)), u0 = T.SEIS + .2 + reps * 6.5;
      play(t, u0, true, false);
      put(S.toni, () => [-25.5, 15], 0, t, [0, 18], 'esperar', t);
      const u = K(T.SEIS, T.SIGUIENTE); cam.position.set(lerp(-12, -11, u), 8, lerp(10, 12, u)); cam.lookAt(2, 0, 19.5); cam.fov = 46;
    } else {
      // ---------- el sábado siguiente: Bruno la pierde arriba, él y los dos más cerca presionan y la recuperan; Toni, de espaldas, en la banda ----------
      L0 = play(t, T.SIGUIENTE + .3, true, true).L;
      put(S.toni, () => [-35.4, 12], 0, t, [0, 18], t > L0 + 2.8 && t < L0 + 6.5 ? 'brazosarriba' : 'esperar', t - L0 - 2.8);
      if (t < T.PRUEBA) { const u = K(T.SIGUIENTE, T.PRUEBA); cam.position.set(lerp(-10, -11, u), 6.5, lerp(11, 13, u)); cam.lookAt(2, 0, 19.5); cam.fov = 44; }
      else { const u = K(T.PRUEBA, T.END + 3); cam.position.set(-39.5 - u, 2.3 + .3 * u, 7.5 - u); cam.lookAt(-30, 1.0, 16 + 2 * u); cam.fov = 48; }   // por detrás de Toni
    }
    void L0;
    cam.position.x += .012 * Math.sin(t * 1.3); cam.position.y += .008 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(S.scene, cam);
  };
})();
