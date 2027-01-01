// Míster Toni n.º 18 · «El hijo del presidente: ¿lo convocas?» (02-01-2027). Motor de personas v5 (modelo n.º 17): Toni =
// Rocketbox Male_Adult_05; el presidente = Male_Adult_14 (ropa de calle); jugadores = futbolistas Rocketbox con la equipación del
// equipo (azul) y los petos rojos del entrenamiento. Solo capturas reales (carreras y gestos CMU); planos abiertos, de perfil o de
// espalda; sin boca. Una idea: el hijo del presidente juega por lo que hace en el campo, con las reglas de todos. Tres personajes
// (Toni, Samu y el presidente), un lugar (el campo), un salto de tiempo (el martes y el sábado siguientes).
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  const BLUE = 0x2460ce, NAVY = 0x10182c, RED = 0xc0392b, WHITE = 0xf2f2f2;
  const face = (p, tx, tz) => Math.atan2(tx - p[0], tz - p[1]);
  const path = (keys, t) => t <= keys[0][0] ? keys[0][1] : t >= keys[keys.length - 1][0] ? keys[keys.length - 1][1] : trackSmooth(keys, t);
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.55; sun.color.set(0xffe6c8); sun.position.set(-40, 40, 30); hemi.intensity = 1.0; hemi.color.set(0xc4d6ff); r.toneMappingExposure = 1.05;
    setSky(scene, '#4a78bd', '#d9e6f3');
    await loadAthletes();
    await loadHuman('Male_Adult_05'); await loadHuman('Male_Adult_14'); await loadHuman('Sports_Male_02'); await loadHuman('Sports_Male_03');
    S.toni = makeHuman('Male_Adult_05', { height: 1.80 }); await loadRunCycles(S.toni); await loadGestures(S.toni); scene.add(S.toni);
    S.pres = makeHuman('Male_Adult_14', { height: 1.76 }); await loadRunCycles(S.pres); await loadGestures(S.pres); scene.add(S.pres);
    const mk = (name, num, hgt, who, seed, rival) => { const p = makeHuman(who, { height: hgt, seed, kit: rival ? { name: '', num, shirt: RED, shorts: WHITE, socks: RED } : { name, num, shirt: BLUE, shorts: NAVY, socks: BLUE } }); scene.add(p); return p; };
    S.samu = mk('Samu', 15, 1.67, 'Sports_Male_03', 7.7); await loadRunCycles(S.samu); await loadGestures(S.samu);
    // compañeros (azul) y petos rojos: [nombre, dorsal, altura, modelo, base x, base z]
    S.blue = [['Leo', 4, 1.72, 'Sports_Male_02', -12, -8], ['Bruno', 10, 1.70, 'Sports_Male_02', -20, 4], ['Marcos', 8, 1.68, 'Sports_Male_03', -14, 8],
      ['Álex', 6, 1.64, 'Sports_Male_02', -22, -6], ['Hugo', 3, 1.66, 'Sports_Male_03', -8, 2]]
      .map(([n, num, hg, who, bx, bz], i) => ({ p: mk(n, num, hg, who, i * 3.3 + 1), bx, bz, ph: i * 1.7 }));
    await loadRunCycles(S.blue[0].p); await loadGestures(S.blue[0].p);
    S.red = [[9, -16, -2], [11, -10, 10], [7, -24, 0], [8, -15, -12], [5, -18, 12]]
      .map(([num, bx, bz], i) => ({ p: mk('', num, 1.68, i % 2 ? 'Sports_Male_02' : 'Sports_Male_03', i * 2.7 + 5, true), bx, bz, ph: i * 2.3 + .6 }));
    S.ball = makeBall(); scene.add(S.ball);
  };
  // el partidillo: cada uno se mueve alrededor de su sitio; el balón va de un azul a otro cada 1,7 s
  const wander = (o, u) => [o.bx + 3.0 * Math.sin(.47 * u + o.ph), o.bz + 3.4 * Math.sin(.31 * u + o.ph * 1.3) + 2.0 * Math.sin(.13 * u)];
  const ORDER = [0, 2, 1, 4, 3, 1, 0, 4, 2, 3];
  function ballOf(u) {
    const k = Math.floor(u / 1.7), e = passU(clamp((u - k * 1.7) / .9));
    const a = S.blue[ORDER[((k % 10) + 10) % 10]], b = S.blue[ORDER[(((k + 1) % 10) + 10) % 10]];
    const pa = wander(a, k * 1.7 + .9), pb = wander(b, (k + 1) * 1.7);
    return [lerp(pa[0], pb[0], e), lerp(pa[1] + .6, pb[1] + .6, e)];
  }
  // pone a una persona en su sitio: corre/anda si se mueve; si no, el gesto (o «esperar»), mirando a (lx, lz)
  function put(p, fn, t0, t, look, gesture, gt) {
    const xz = fn(t); p.position.set(xz[0], 0, xz[1]); p.visible = true;
    const g = athleteGait(p, fn, Math.max(t0, t - 6), t);
    if (g.sp > .5) { p.rotation.y = heading(fn, t, look); poseAthlete(p, { sp: g.sp, phase: g.phase, t }); }
    else { p.rotation.y = face(xz, look[0], look[1]); poseAthlete(p, { sp: 0, t, gesture: gesture || 'esperar', gt: gt ?? t }); }
    return xz;
  }
  // el partidillo de fondo (todos menos Samu); devuelve la posición del balón
  function drill(t, t0, skipRed) {
    const b = ballOf(t);
    S.blue.forEach(o => put(o.p, u => wander(o, u), t0, t, b));
    S.red.forEach((o, i) => { if (i !== skipRed) put(o.p, u => { const w = wander(o, u), q = ballOf(u); return [lerp(w[0], q[0], .25), lerp(w[1], q[1], .25)]; }, t0, t, b); });
    rollBall(S.ball, b[0], b[1]);
    return b;
  }
  window.renderAt = function (t) {
    const { cam, r, T } = S;
    [S.toni, S.pres, S.samu, ...S.blue.map(o => o.p), ...S.red.map(o => o.p)].forEach(p => { p.visible = false; });
    const K = (a, b) => ease(clamp((t - a) / Math.max(.01, b - a)));
    const PRES0 = [-36.6, 3.0], TONI0 = [-35.2, -6.0];
    if (t < T.VIERNES) {
      // ---------- el entrenamiento: todos corren al balón; Samu llega tarde, andando; el presidente mira desde fuera ----------
      const b = drill(t, 0);
      const C0 = [-17, 1];
      const fS = u => { const q = ballOf(u - 2.6); return [lerp(C0[0], q[0], .3) - 2.5, lerp(C0[1], q[1], .3) + 1.5]; };
      put(S.samu, fS, 0, t, b);
      put(S.pres, () => PRES0, 0, t, [-18, 2], 'esperar', t);
      put(S.toni, () => TONI0, 0, t, b, 'esperar', t + 3);
      if (t < T.SAMU) { const u = K(0, T.SAMU); cam.position.set(lerp(-41.2, -41.8, u), lerp(2.3, 2.9, u), lerp(5.0, 5.6, u)); cam.lookAt(lerp(-24, -21, u), .3, lerp(1, 1.5, u)); cam.fov = 48; }   // por detrás del presidente
      else { const u = K(T.SAMU, T.VIERNES); const s = S.samu.position; cam.position.set(s.x - 9 + u, 3.2, s.z + 7); cam.lookAt(s.x + 2, .9, s.z - 1); cam.fov = 44; }       // Samu, de lado, andando
    } else if (t < T.APARTE) {
      // ---------- viernes: el presidente se acerca a Toni en la línea; Toni escucha; «lo fácil: convocarlo» ----------
      drill(t, 0);
      const fP = u => path([[T.VIERNES - .4, PRES0], [T.VIERNES + 3.0, [-36.0, -4.4]]], u);
      const xp = put(S.pres, fP, T.VIERNES - .4, t, TONI0, t > T.VIERNES + 3.0 && t < T.FACIL + .4 ? 'señalar' : 'hablar', t - T.VIERNES - 3.0);
      put(S.toni, () => TONI0, 0, t, t < T.VIERNES + 2.4 ? [-18, 2] : xp, t < T.FACIL ? 'escuchar' : 'esperar', t - T.VIERNES);
      if (t < T.FACIL) { const u = K(T.VIERNES, T.FACIL); cam.position.set(lerp(-41.6, -42.0, u), 3.6, lerp(2.5, 2.0, u)); cam.lookAt(-34.0, .6, -4.2); cam.fov = 50; }   // de perfil, abierto
      else { const u = K(T.FACIL, T.APARTE); cam.position.set(lerp(-39.5, -40, u), 2.5, lerp(-9.5, -10.5, u)); cam.lookAt(-20, .8, 1); cam.fov = 48; }                    // por detrás de Toni: mira el grupo
    } else if (t < T.PRES) {
      // ---------- Toni habla primero con Samu, aparte (en la esquina del campo, lejos del grupo) ----------
      drill(t, 0);
      const SAMU = [-30.4, -21.0], TONI = [-33.2, -21.2];
      put(S.samu, u => path([[T.APARTE - 1, [-27, -15]], [T.APARTE + 1.2, SAMU]], u), T.APARTE - 1, t, TONI, t > T.APARTE + 1.4 ? 'escuchar' : 'esperar', t - T.APARTE);
      put(S.toni, () => TONI, 0, t, SAMU, t > T.APARTE + 1.2 ? 'hablar' : 'esperar', t - T.APARTE);
      const u = K(T.APARTE, T.PRES); cam.position.set(lerp(-32.6, -32.2, u), 2.2, lerp(-12.4, -12.0, u)); cam.lookAt(-31.8, 1.0, -21.1); cam.fov = 44;   // de perfil, los dos
    } else if (t < T.MARTES) {
      // ---------- al presidente, lo mismo; protesta y se va sin contestar ----------
      drill(t, 0);
      const P0 = [-36.0, -4.4], TONI = [-35.0, -6.2];
      const fP = u => path([[T.PRES + 2.8, P0], [T.PRES + 7.0, [-39.0, 8.0]]], u);
      const xp = put(S.pres, fP, T.PRES, t, TONI, t > T.PRES + .8 ? 'protestar' : 'escuchar', t - T.PRES - .8);
      put(S.toni, () => TONI, 0, t, t < T.PRES + 3.2 ? xp : [-18, 2], t < T.PRES + 2.6 ? 'hablar' : 'esperar', t - T.PRES);
      const u = K(T.PRES, T.MARTES); cam.position.set(lerp(-30.8, -31.4, u), 2.5, lerp(-10.5, -9.5, u)); cam.lookAt(-36.4, 1.1, -3.8 + 2 * u); cam.fov = 46;
    } else if (t < T.JUEGA) {
      // ---------- el martes: un rojo conduce; Samu llega el primero, presiona y la recupera ----------
      const m0 = T.MARTES;
      S.blue.forEach(o => put(o.p, u => wander(o, u), m0, t, [-15, 0]));
      const fR = u => path([[m0 - .5, [-11, 6]], [m0 + 1.4, [-14.5, 1.2]], [m0 + 2.0, [-15.2, .4]], [m0 + 3.0, [-14.8, 1.6]], [m0 + 6, [-12, 5]]], u);
      const fS = u => path([[m0 - .5, [-24, 5.5]], [m0 + .2, [-23, 5]], [m0 + 2.0, [-15.8, -.6]], [m0 + 2.6, [-15.6, -.4]], [m0 + 4.6, [-21, -6]]], u);
      S.red.forEach((o, i) => { if (i) put(o.p, u => wander(o, u), m0, t, [-15, 0]); });
      const xr = put(S.red[0].p, fR, m0 - .5, t, [-18, -2]);
      const xs = put(S.samu, fS, m0 - .5, t, xr);
      let b;
      if (t < m0 + 2.0) { b = dribble(fR, t, m0 - .5, heading(fR, t, null)); b = [b[0], b[1]]; }
      else if (t < m0 + 2.6) { const a = fR(m0 + 2.0), e = clamp((t - m0 - 2.0) / .6); b = [lerp(a[0] - .6, xs[0] - .4, e), lerp(a[1] - .7, xs[1] - .6, e)]; }
      else { const q = dribble(fS, t, m0 + 2.6, heading(fS, t, null)); b = [q[0], q[1]]; }
      rollBall(S.ball, b[0], b[1]);
      const u = K(m0, T.JUEGA); cam.position.set(lerp(-31, -30, u), 7.0, lerp(12, 10, u)); cam.lookAt(lerp(-17, -18, u), 0, lerp(1, -1, u)); cam.fov = 44;
    } else {
      // ---------- el sábado: Samu entra al campo; Leo le da la mano; Toni, en la línea, de espaldas ----------
      const s0 = T.JUEGA;
      const fS = u => path([[s0 - .3, [-36.2, 4]], [s0 + 2.6, [-28.6, 3.2]], [s0 + 6, [-28.4, 3.0]], [s0 + 12, [-20, -2]], [s0 + 30, [-14, -6]]], u);
      const xs = put(S.samu, fS, s0 - .3, t, [-27.4, 2.8], t > s0 + 2.6 && t < s0 + 5.4 ? 'darlamano' : 'esperar', t - s0 - 2.6);
      const fL = u => path([[s0, [-24, 1]], [s0 + 2.4, [-27.4, 2.8]], [s0 + 6, [-27.4, 2.8]], [s0 + 12, [-18, -6]]], u);
      put(S.blue[0].p, fL, s0, t, xs, t > s0 + 2.6 && t < s0 + 5.4 ? 'darlamano' : 'esperar', t - s0 - 2.6);
      S.blue.slice(1).forEach(o => put(o.p, u => wander(o, u), s0, t, [-18, 0]));
      S.red.forEach(o => put(o.p, u => wander(o, u), s0, t, [-18, 0]));
      rollBall(S.ball, -17, 1.5);
      put(S.toni, () => [-36.0, -1.0], 0, t, [-20, 2], t > s0 + 5.6 && t < s0 + 8 ? 'brazosarriba' : 'esperar', t - s0 - 5.6);
      if (t < T.PRUEBA) { const u = K(s0, T.PRUEBA); cam.position.set(lerp(-32.6, -33.2, u), 2.4, lerp(10.5, 11.5, u)); cam.lookAt(-29.5, 1.0, 2.6); cam.fov = 44; }   // de lado, abierto
      else { const u = K(T.PRUEBA, T.END + 3); cam.position.set(-40.5 - u, 2.4 + .3 * u, -4.5 - u); cam.lookAt(-24, 1.0, 3 + 2 * u); cam.fov = 48; }                    // por detrás de Toni
    }
    cam.position.x += .012 * Math.sin(t * 1.3); cam.position.y += .008 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(S.scene, cam);
  };
})();
