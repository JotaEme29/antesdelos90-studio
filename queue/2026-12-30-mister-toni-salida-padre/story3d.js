// Míster Toni n.º 16 · «El padre que corrige a su hijo al salir del partido» (30-12-2026). Motor de personas v5 (modelo
// ejemplos/mister-toni-v5 y el n.º 15): Toni = Rocketbox Male_Adult_05; el padre de Hugo = Male_Adult_10 (ropa de calle); jugadores =
// futbolistas Rocketbox con la equipación del equipo (azul) y del rival (rojo). Solo capturas reales (carreras y gestos CMU); planos
// abiertos, de perfil o de espalda; nada de cara de frente de cerca ni boca que habla.
// Un lugar (la salida del campo, junto a la banda), un salto de tiempo (el sábado siguiente), tres personajes (Toni, Hugo y su padre).
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  const BLUE = 0x2460ce, NAVY = 0x10182c, RED = 0xc0392b, WHITE = 0xf2f2f2;
  const face = (p, tx, tz) => Math.atan2(tx - p[0], tz - p[1]);
  const path = (keys, t) => t <= keys[0][0] ? keys[0][1] : t >= keys[keys.length - 1][0] ? keys[keys.length - 1][1] : trackSmooth(keys, t);
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.5; sun.color.set(0xffd6a8); sun.position.set(-50, 35, 30); hemi.intensity = 1.05; hemi.color.set(0xb8ccff); r.toneMappingExposure = 1.05;
    setSky(scene, '#456aa6', '#f4c08a');
    await loadAthletes();
    await loadHuman('Male_Adult_05'); await loadHuman('Male_Adult_10'); await loadHuman('Sports_Male_02'); await loadHuman('Sports_Male_03');
    S.toni = makeHuman('Male_Adult_05', { height: 1.80 }); await loadRunCycles(S.toni); await loadGestures(S.toni); scene.add(S.toni);
    S.papa = makeHuman('Male_Adult_10', { height: 1.78 }); await loadRunCycles(S.papa); await loadGestures(S.papa); scene.add(S.papa);
    const mk = (name, num, hgt, who, seed, rival) => { const p = makeHuman(who, { height: hgt, seed, kit: rival ? { name: '', num, shirt: RED, shorts: WHITE, socks: RED } : { name, num, shirt: BLUE, shorts: NAVY, socks: BLUE } }); scene.add(p); return p; };
    S.hugo = mk('Hugo', 3, 1.66, 'Sports_Male_03', 3.1);
    await loadRunCycles(S.hugo); await loadGestures(S.hugo);
    // compañeros y rivales (sin nombre en la historia): [nombre, dorsal, altura, modelo, base x, base z]
    S.blue = [['Leo', 4, 1.72, 'Sports_Male_02', -16, -14], ['Álex', 6, 1.64, 'Sports_Male_02', -17, -3], ['Bruno', 10, 1.70, 'Sports_Male_02', -12, 6], ['Marcos', 8, 1.68, 'Sports_Male_03', -11, -6]]
      .map(([n, num, hg, who, bx, bz], i) => ({ p: mk(n, num, hg, who, i * 3.3 + 1), bx, bz, ph: i * 1.7 }));
    S.red = [[9, -20, -2], [11, -24, -12], [7, -19, 6], [8, -13, -2], [10, -15, -10]]
      .map(([num, bx, bz], i) => ({ p: mk('', num, 1.68, i % 2 ? 'Sports_Male_02' : 'Sports_Male_03', i * 2.7 + 5, true), bx, bz, ph: i * 2.3 + .6 }));
    S.ball = makeBall(); scene.add(S.ball);
  };
  const wander = (o, u) => { const cz = 3.0 * Math.sin(.13 * u); return [o.bx + 3.2 * Math.sin(.47 * u + o.ph), o.bz + cz + 3.6 * Math.sin(.31 * u + o.ph * 1.3)]; };
  // pone a una persona en su sitio: anda si se mueve; si no, el gesto (o «esperar»), mirando a (lx, lz)
  function put(p, fn, t0, t, look, gesture, gt) {
    const xz = fn(t); p.position.set(xz[0], 0, xz[1]);
    const g = athleteGait(p, fn, t0, t);
    if (g.sp > .5) { p.rotation.y = heading(fn, t, null); poseAthlete(p, { sp: g.sp, phase: g.phase, t }); }
    else { p.rotation.y = face(xz, look[0], look[1]); poseAthlete(p, { sp: 0, t, gesture: gesture || 'esperar', gt: gt ?? t }); }
    return xz;
  }
  window.renderAt = function (t) {
    const { cam, r, T } = S;
    const MATCH = t >= T.SIGUIENTE && t < T.SALIDA2;
    S.toni.visible = false; S.papa.visible = !MATCH;
    [...S.blue, ...S.red].forEach(o => { o.p.visible = false; });
    if (t < T.SIGUIENTE) {
      // ---------- el sábado: pierden 0-2; a la salida del campo, el padre le corrige en caliente ----------
      const HUGO = [-36.4, -4.2], PAPA = [-37.6, -2.6];
      put(S.hugo, () => HUGO, 0, t, [-40, -1], 'esperar', t);                           // mira al suelo, a un lado, sin contestar
      if (t < T.TONI + 1.2) put(S.papa, () => PAPA, 0, t, HUGO, t < T.CASI + 1.0 ? 'protestar' : 'esperar', t);
      // dos compañeros se van por detrás, con la cabeza baja (andando)
      S.blue.slice(0, 2).forEach((o, i) => { o.p.visible = true;
        const fn = u => path([[0, [-31.5 - i * 1.4, 6 + i * 2]], [13, [-38.5 - i, -16 - i * 2]]], u); put(o.p, fn, 0, t, [-40, -20]); });
      // Toni se lleva al padre aparte (donde Hugo no los oye) y le habla de espaldas a cámara
      if (t >= T.TONI - .2) {
        S.toni.visible = true;
        const fT = u => path([[T.TONI, [-30.5, -9.5]], [T.TONI + 2.0, [-36.4, -3.0]], [T.TONI + 2.6, [-36.4, -3.0]], [T.TONI + 5.2, [-36.6, -10.6]]], u);
        const fP = u => path([[T.TONI + 2.4, PAPA], [T.TONI + 5.4, [-37.6, -12.2]]], u);
        const xt = put(S.toni, fT, T.TONI - .2, t, t < T.TONI + 2.6 ? PAPA : [-37.6, -12.2], t > T.FRASE - .2 ? 'hablar' : 'esperar', t - T.FRASE);
        if (t >= T.TONI + 1.2) put(S.papa, fP, T.TONI + 1.2, t, xt, t > T.FRASE ? 'escuchar' : 'esperar', t - T.FRASE);
      }
      rollBall(S.ball, -30.2, -1.0);
    } else if (MATCH) {
      // ---------- el sábado siguiente: Hugo falla un pase fácil (se lo queda un rival) ----------
      const u0 = T.SIGUIENTE;
      const all = [...S.blue, ...S.red]; all.forEach(o => { o.p.visible = true; });
      const fns = all.map(o => (u => wander(o, u)));
      all.forEach((o, i) => put(o.p, fns[i], u0, t, [-24, -6]));
      const fH = u => path([[u0, [-27, -14]], [u0 + 1.6, [-25.5, -10.5]], [u0 + 3.4, [-25.2, -9.8]]], u);
      const xh = put(S.hugo, fH, u0, t, [-17, -4]);
      const mate = fns[1](u0 + 2.2), thief = [-20.5, -6.6];
      let b;
      if (t < u0 + 1.6) b = [xh[0] + .7, xh[1] + .6];
      else if (t < u0 + 2.3) { const e = passU(clamp((t - u0 - 1.6) / .7)); b = [lerp(xh[0] + .7, thief[0], e), lerp(xh[1] + .6, thief[1], e)]; }
      else b = [thief[0] + .5 * (t - u0 - 2.3), thief[1] + .7 * (t - u0 - 2.3)];
      S.red[3].p.position.set(lerp(S.red[3].p.position.x, thief[0] - .6, clamp((t - u0 - 1.4) / .8)), 0, lerp(S.red[3].p.position.z, thief[1] - .4, clamp((t - u0 - 1.4) / .8)));
      rollBall(S.ball, b[0], b[1]);
      S.toni.visible = true; put(S.toni, () => [-35.6, -2], u0, t, b, 'esperar', t);  // Toni en la banda, mirando el partido
      void mate;
    } else {
      // ---------- a la salida: el padre le espera, la mano en el hombro, la frase; Hugo le cuenta el partido y se van juntos ----------
      const s0 = T.SALIDA2, c0 = T.CUENTA, PAPA = [-37.2, -3.0];
      const fH = u => path([[s0, [-31.0, 3.0]], [s0 + 2.6, [-36.7, -2.5]], [c0 + 2.2, [-36.7, -2.5]], [c0 + 14, [-36.6, -21.0]]], u);
      const fP = u => path([[s0, PAPA], [c0 + 2.2, PAPA], [c0 + 14, [-37.6, -20.6]]], u);
      const xh = fH(t), xp = fP(t);
      put(S.hugo, fH, s0, t, xp, t > c0 ? 'hablar' : 'esperar', t - c0);
      const gp = t > s0 + 2.8 && t < s0 + 5.6 ? 'consolar' : t > c0 ? 'escuchar' : 'esperar';
      put(S.papa, fP, s0, t, xh, gp, gp === 'consolar' ? t - s0 - 2.8 : t - c0);
      rollBall(S.ball, -30.2, -1.0);
    }
    // ---------- cámara: abierta, de perfil o de espalda (Miguel, 26-12) ----------
    const K = (a, b) => ease(clamp((t - a) / Math.max(.01, b - a)));
    if (t < T.CASI) { const u = K(0, T.CASI); cam.position.set(lerp(-31.0, -31.8, u), lerp(2.0, 1.9, u), lerp(-7.6, -6.8, u)); cam.lookAt(-37, 1.1, -3.4); cam.fov = 40; }
    else if (t < T.TONI) { const u = K(T.CASI, T.TONI); cam.position.set(-33.5 + .6 * u, 3.2, 8 - .6 * u); cam.lookAt(-37, 1.0, -4); cam.fov = 46; }
    else if (t < T.SIGUIENTE) { const u = K(T.TONI, T.SIGUIENTE); cam.position.set(-33.6 - .4 * u, 2.7, 4.0 - 1.2 * u); cam.lookAt(-37.2, 1.0, -9); cam.fov = 46; }
    else if (t < T.SALIDA2) { const u = K(T.SIGUIENTE, T.SALIDA2); cam.position.set(-38 + 1.0 * u, 6.5, -22 + .8 * u); cam.lookAt(-23, .6, -8); cam.fov = 44; }
    else if (t < T.CUENTA + 2.2) { const u = K(T.SALIDA2, T.CUENTA + 2.2); cam.position.set(-28.5 - .6 * u, 2.4, -9.0 + .5 * u); cam.lookAt(-36.8, 1.0, -2.6); cam.fov = 42; }
    else { const u = K(T.CUENTA + 2.2, T.END + 3); cam.position.set(-35.4, 2.6 + .4 * u, 6.5 - 10 * u); cam.lookAt(-37, 1.0, -10 - 8 * u); cam.fov = 46; }
    cam.position.x += .012 * Math.sin(t * 1.3); cam.position.y += .008 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(S.scene, cam);
  };
})();
