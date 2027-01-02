// Míster Toni n.º 19 · «Falta el portero y nadie quiere ponerse: ¿a quién pones?» (03-01-2027). Motor de personas v5 (modelo
// n.º 18): Toni = Rocketbox Male_Adult_05; jugadores = futbolistas Rocketbox con la equipación del equipo (azul); en el partido,
// Dani con la camiseta verde de portero y el rival de rojo. Solo capturas reales (carreras y gestos CMU); planos abiertos, de
// perfil o de espalda; sin boca. Una idea: la portería no es un castigo para el que menos juega. Tres personajes (Toni, Bruno y
// Dani), un lugar (el campo, delante de la portería vacía), un salto de tiempo (al partido).
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  const BLUE = 0x2460ce, NAVY = 0x10182c, RED = 0xc0392b, WHITE = 0xf2f2f2, GK = 0x1f9d55, BLACK = 0x17191d;
  const face = (p, tx, tz) => Math.atan2(tx - p[0], tz - p[1]);
  const path = (keys, t) => t <= keys[0][0] ? keys[0][1] : t >= keys[keys.length - 1][0] ? keys[keys.length - 1][1] : trackSmooth(keys, t);
  // la charla: Toni de cara al grupo, entre el grupo y la portería vacía
  const TONI0 = [0, -44.2];
  const ARC = { Marcos: [-4.4, -41.0], Bruno: [-2.5, -40.0], Leo: [-.6, -39.5], Dani: [1.5, -39.6], Hugo: [3.4, -40.3], Alex: [5.2, -41.2] };
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.55; sun.color.set(0xffe6c8); sun.position.set(30, 42, -20); hemi.intensity = 1.0; hemi.color.set(0xc4d6ff); r.toneMappingExposure = 1.05;
    setSky(scene, '#4a78bd', '#d9e6f3');
    await loadAthletes();
    await loadHuman('Male_Adult_05'); await loadHuman('Sports_Male_02'); await loadHuman('Sports_Male_03');
    S.toni = makeHuman('Male_Adult_05', { height: 1.80 }); await loadRunCycles(S.toni); await loadGestures(S.toni); scene.add(S.toni);
    const mk = (name, num, hgt, who, seed, kit) => { const p = makeHuman(who, { height: hgt, seed, kit: kit || { name, num, shirt: BLUE, shorts: NAVY, socks: BLUE } }); scene.add(p); return p; };
    S.pl = {};
    const DEF = { Marcos: [8, 1.68, 'Sports_Male_03', 2.2], Bruno: [10, 1.70, 'Sports_Male_02', 4.1], Leo: [4, 1.72, 'Sports_Male_02', 1.3],
      Dani: [14, 1.66, 'Sports_Male_03', 6.6], Hugo: [3, 1.66, 'Sports_Male_03', 3.7], Alex: [6, 1.64, 'Sports_Male_02', 5.2] };
    for (const [n, [num, hg, who, sd]] of Object.entries(DEF)) S.pl[n] = mk(n === 'Alex' ? 'Álex' : n, num, hg, who, sd);
    await loadRunCycles(S.pl.Bruno); await loadGestures(S.pl.Bruno); await loadRunCycles(S.pl.Dani); await loadGestures(S.pl.Dani);
    S.gk = mk('Dani', 14, 1.66, 'Sports_Male_03', 6.6, { name: 'Dani', num: 14, shirt: GK, shorts: BLACK, socks: GK });
    S.red = [[9, 8, -28], [11, -9, -34], [7, 14, -36], [10, 1, -26]].map(([num, bx, bz], i) => ({ p: mk('', num, 1.68, i % 2 ? 'Sports_Male_02' : 'Sports_Male_03', i * 2.7 + 5, { name: '', num, shirt: RED, shorts: WHITE, socks: RED }), bx, bz }));
    S.ball = makeBall(); scene.add(S.ball);
  };
  function put(p, fn, t0, t, look, gesture, gt) {
    const xz = fn(t); p.position.set(xz[0], 0, xz[1]); p.visible = true;
    const g = athleteGait(p, fn, Math.max(t0, t - 6), t);
    if (g.sp > .5) { p.rotation.y = heading(fn, t, look); poseAthlete(p, { sp: g.sp, phase: g.phase, t }); }
    else { p.rotation.y = face(xz, look[0], look[1]); poseAthlete(p, { sp: 0, t, gesture: gesture || 'esperar', gt: gt ?? t }); }
    return xz;
  }
  const still = xz => () => xz;
  window.renderAt = function (t) {
    const { cam, r, T } = S;
    [S.toni, S.gk, ...Object.values(S.pl), ...S.red.map(o => o.p)].forEach(p => { p.visible = false; });
    const K = (a, b) => ease(clamp((t - a) / Math.max(.01, b - a)));
    if (t < T.PART) {
      // ---------- la charla antes del partido, delante de la portería vacía ----------
      const DANI1 = [1.2, -41.9];
      const fD = u => path([[T.SIL + .6, ARC.Dani], [T.SIL + 2.2, DANI1]], u);
      for (const [n, p] of Object.entries(S.pl)) {
        if (n === 'Dani') { put(p, fD, 0, t, TONI0, 'esperar', t + 2); continue; }
        if (n === 'Bruno') { const pointing = t > T.BRUNO + 1.4 && t < T.NORMAL; put(p, still(ARC.Bruno), 0, t, pointing ? [ARC.Dani[0] + 1.2, ARC.Dani[1] - 2.2] : TONI0, pointing ? 'señalar' : 'esperar', t - T.BRUNO - 1.4); continue; }
        put(p, still(ARC[n]), 0, t, t > T.BRUNO + 1.6 && t < T.JUNTA ? ARC.Dani : TONI0, 'esperar', t + n.length);
      }
      const talk = (t > T.JUNTA + .3 && t < T.SIL) || (t > T.REGLA + .3);
      put(S.toni, still(TONI0), 0, t, t > T.BRUNO + 1.6 && t < T.JUNTA ? ARC.Bruno : [0, -40], talk ? 'hablar' : (t > T.SIL && t < T.REGLA ? 'escuchar' : 'esperar'), t - T.JUNTA);
      rollBall(S.ball, -1.5, -45.5);
      if (t < T.BRUNO) { const u = K(0, T.BRUNO); cam.position.set(lerp(-2.2, -2.8, u), lerp(2.2, 2.5, u), lerp(-30.5, -31.5, u)); cam.lookAt(.8, 1.4, -50); cam.fov = 44; }   // por detrás del grupo: la portería vacía al fondo
      else if (t < T.NORMAL) { const u = K(T.BRUNO, T.NORMAL); cam.position.set(lerp(-9.4, -9.0, u), 2.6, lerp(-35.6, -36.2, u)); cam.lookAt(-.4, 1.1, -40.6); cam.fov = 44; }   // por detrás del grupo: Bruno señala
      else if (t < T.JUNTA) { const u = K(T.NORMAL, T.JUNTA); cam.position.set(lerp(8.2, 7.8, u), 2.2, lerp(-45.6, -45.0, u)); cam.lookAt(0, 1.0, -41.2); cam.fov = 46; }    // de lado: todos miran a Dani
      else if (t < T.SIL) { const u = K(T.JUNTA, T.SIL); cam.position.set(lerp(-8.4, -8.0, u), 3.0, lerp(-47, -46.4, u)); cam.lookAt(0, 1.0, -42.8); cam.fov = 46; }     // abierto, de lado: Toni habla
      else if (t < T.REGLA) { const u = K(T.SIL, T.REGLA); cam.position.set(1.5, lerp(4.6, 4.3, u), lerp(-33, -33.6, u)); cam.lookAt(1.2, .8, -42); cam.fov = 44; }   // de perfil: Dani da un paso
      else { const u = K(T.REGLA, T.PART); cam.position.set(lerp(.6, .8, u), 2.4, lerp(-33, -33.6, u)); cam.lookAt(.5, 1.1, -43); cam.fov = 46; }                        // por detrás del grupo
    } else {
      // ---------- el partido: Dani en la portería; el delantero conduce; Bruno vuelve corriendo y se la quita delante de Dani ----------
      const p0 = T.PART, q = T.QUITA + .9;
      const fF = u => path([[p0, [8, -27]], [q, [2.6, -40.6]], [q + .8, [2.2, -41.4]], [q + 3, [3.5, -39.5]]], u);
      const fB = u => path([[p0, [-6, -23]], [q - .2, [1.8, -40.0]], [q + .5, [1.2, -40.6]], [q + 3.6, [-6.5, -34]], [q + 9, [-9, -26]]], u);
      const xf = put(S.red[0].p, fF, p0, t, [0, -52]);
      const xb = put(S.pl.Bruno, fB, p0, t, xf);
      S.red.slice(1).forEach((o, i) => put(o.p, u => [o.bx + 2 * Math.sin(.4 * u + i), o.bz - .35 * (u - p0)], p0, t, xf));
      put(S.pl.Leo, u => path([[p0, [-3, -34]], [q, [-1.5, -41]]], u), p0, t, xf);
      put(S.pl.Hugo, u => path([[p0, [12, -32]], [q + 1, [8, -40]]], u), p0, t, xf);
      const gkGest = t > q + 1.2 && t < q + 4.2 ? 'brazosarriba' : 'esperar';
      put(S.gk, u => path([[p0, [0, -51.4]], [q, [.6, -50.6]]], u), p0, t, xf, gkGest, t - q - 1.2);
      let b;
      if (t < q) { const d = dribble(fF, t, p0, heading(fF, t, null)); b = [d[0], d[1]]; }
      else if (t < q + .5) { const a = fF(q), e = clamp((t - q) / .5); b = [lerp(a[0] - .4, xb[0] + .3, e), lerp(a[1] - .6, xb[1] + .5, e)]; }
      else { const d = dribble(fB, t, q + .5, heading(fB, t, null)); b = [d[0], d[1]]; }
      rollBall(S.ball, b[0], b[1]);
      if (t < T.PRUEBA) { const u = K(p0, T.PRUEBA); cam.position.set(lerp(.6, 1.0, u), lerp(3.6, 4.0, u), lerp(-58.5, -59.2, u)); cam.lookAt(lerp(2.5, 1, u), .5, lerp(-36, -40, u)); cam.fov = 44; }   // detrás de la portería: Dani de espaldas
      else { const u = K(T.PRUEBA, T.END + 3); cam.position.set(lerp(1.0, 2.0, u), lerp(4.6, 6.5, u), lerp(-61.6, -64, u)); cam.lookAt(0, .6, -42); cam.fov = 46; }
    }
    cam.position.x += .012 * Math.sin(t * 1.3); cam.position.y += .008 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(S.scene, cam);
  };
})();
