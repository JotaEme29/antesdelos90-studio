// Míster Toni n.º 15 · «Minutos para todos o juegan los mejores» (29-12-2026). Motor de personas v5 (modelo ejemplos/mister-toni-v5):
// Toni = Rocketbox Male_Adult_05; jugadores = futbolistas Rocketbox con la equipación del equipo (azul) y del rival (rojo); solo
// capturas reales (carreras y gestos CMU); planos abiertos, de perfil o de espalda; nada de cara de frente de cerca ni boca que habla.
// Un lugar (el campo, el sábado), un salto de tiempo (el lunes), tres personajes con nombre (Toni, Dani, Bruno).
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  const BLUE = 0x2460ce, NAVY = 0x10182c, RED = 0xc0392b, WHITE = 0xf2f2f2;
  const TL = -34;                                   // línea de banda (x)
  const face = (p, tx, tz) => Math.atan2(tx - p[0], tz - p[1]);
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.6; sun.color.set(0xffd2a0); sun.position.set(-60, 40, -20); hemi.intensity = 1.05; hemi.color.set(0xb8ccff); r.toneMappingExposure = 1.05;
    setSky(scene, '#3a5a96', '#f2b27a');
    await loadAthletes();
    await loadHuman('Male_Adult_05'); await loadHuman('Sports_Male_02'); await loadHuman('Sports_Male_03');
    S.toni = makeHuman('Male_Adult_05', { height: 1.80 });
    await loadRunCycles(S.toni); await loadGestures(S.toni);
    scene.add(S.toni);
    const mk = (name, num, hgt, who, seed, rival) => { const p = makeHuman(who, { height: hgt, seed, kit: rival ? { name: '', num, shirt: RED, shorts: WHITE, socks: RED } : { name, num, shirt: BLUE, shorts: NAVY, socks: BLUE } }); scene.add(p); return p; };
    S.dani = mk('Dani', 14, 1.64, 'Sports_Male_03', 2.1);
    // con peto amarillo mientras espera fuera (se ve sin sonido que es el suplente); al entrar, la camiseta del equipo
    S.daniP = makeHuman('Sports_Male_03', { height: 1.64, seed: 2.1, kit: { name: 'Dani', num: 14, shirt: 0xf2cf2e, shorts: NAVY, socks: BLUE, numColor: '#10182c' } }); scene.add(S.daniP);
    // en el campo: azules (atacan hacia +z) y rojos; [nombre, dorsal, altura, modelo, base x, base z]
    S.blue = [['Bruno', 10, 1.70, 'Sports_Male_02', -22, 6], ['Pablo', 7, 1.67, 'Sports_Male_03', -29, -5], ['Leo', 4, 1.72, 'Sports_Male_02', -16, -14],
              ['Hugo', 3, 1.66, 'Sports_Male_03', -21, -15], ['Álex', 6, 1.64, 'Sports_Male_02', -17, -3], ['Marcos', 8, 1.68, 'Sports_Male_03', -12, 4]]
      .map(([n, num, hg, who, bx, bz], i) => ({ p: mk(n, num, hg, who, i * 3.3 + 1), bx, bz, ph: i * 1.7 }));
    S.red = [[9, -20, 10], [11, -22, 1], [5, -15, -8], [2, -20, -12], [8, -11, 0], [7, -19, 2]]
      .map(([num, bx, bz], i) => ({ p: mk('', num, 1.68, i % 2 ? 'Sports_Male_02' : 'Sports_Male_03', i * 2.7 + 5, true), bx, bz, ph: i * 2.3 + .6 }));
    S.ball = makeBall(); scene.add(S.ball);
    S.cones = []; for (let i = 0; i < 5; i++) { const c = makeCone(); c.position.set(-24 + i * 2.2, 0, -7); c.visible = false; scene.add(c); S.cones.push(c); }
  };
  // tiempo del partido: tras el pitido final (TERMINAN) los jugadores frenan poco a poco
  const tw = t => { const E = S.T.TERMINAN; return t < E ? t : E + 1.4 * (1 - Math.exp(-(t - E) / 1.4)); };
  const wander = (o, t) => { const u = tw(t); const cz = 3.5 * Math.sin(.13 * u); return [o.bx + 3.6 * Math.sin(.47 * u + o.ph), o.bz + cz + 4.2 * Math.sin(.31 * u + o.ph * 1.3)]; };
  window.renderAt = function (t) {
    const { cam, r, scene, T } = S;
    const MON = t >= T.LUNES && t < T.PRUEBA, CORRO = t >= T.PRUEBA, MATCH = t < T.LUNES;
    const C0 = T.CUMPLE + .4;                        // entra Dani, sale Pablo (el 7)
    // ---------- funciones de posición ----------
    // el cambio: Pablo (el 7) llega a la línea, se dan la mano (C0 → C0 + 1,1) y Dani entra corriendo
    const SIDE_D = [TL - 2.4, -2.2], HAND_D = [TL - 1.3, -3.3], HAND_P = [TL - .3, -3.5], ENTRY = [-26, -4.5], OUT7 = [TL - 3.4, -6.2];
    const L7 = T.VIERNES + 1.5, H1 = C0 + 1.1;
    const seg = (u, a, b, A, B) => { const e = ease(clamp((u - a) / (b - a))); return [lerp(A[0], B[0], e), lerp(A[1], B[1], e)]; };
    const fnDani = u => {
      if (u < C0 - 1.6) return SIDE_D;
      if (u < H1) return seg(u, C0 - 1.6, C0, SIDE_D, HAND_D);
      if (u < H1 + 3.0) return seg(u, H1, H1 + 3.0, HAND_D, ENTRY);
      const w = wander(S.blue[1], u), m = ease(clamp((u - H1 - 3.0) / 2.5)); return [lerp(ENTRY[0], w[0], m), lerp(ENTRY[1], w[1], m)];
    };
    const fnPablo = u => {
      const w0 = wander(S.blue[1], Math.min(u, L7)); if (u < L7) return w0;
      if (u < H1) return seg(u, L7, C0, w0, HAND_P);
      return seg(u, H1, H1 + 3.2, HAND_P, OUT7);
    };
    const BR = [TL + 3.4, 2.6];                      // Bruno se acerca a la banda a protestar
    const fnBruno = u => { const w = wander(S.blue[0], u); const k = ease(clamp((u - (T.BRUNO - 1.6)) / 1.5)) * (1 - ease(clamp((u - (T.CLARO + .4)) / 2))); return [lerp(w[0], BR[0], k), lerp(w[1], BR[1], k)]; };
    const TONI = [TL - 1.6, 1.4];
    // ---------- partido (hasta el lunes) ----------
    const all = [...S.blue, ...S.red];
    all.forEach(o => { o.p.visible = MATCH; });
    S.dani.visible = true; S.daniP.visible = false; S.cones.forEach(c => { c.visible = MON || CORRO; });
    if (MATCH) {
      const fns = all.map(o => o === S.blue[0] ? fnBruno : o === S.blue[1] ? fnPablo : (u => wander(o, u)));
      // balón: de un jugador a otro cada 2,3 s (pase corto que frena) y conducido entre pases
      const carriers = [0, 4, 5, 0, 2, 4, 5, 3, 0];
      const ballAt = u => {
        const seg = Math.floor(u / 2.3), v = u - seg * 2.3;
        const a = fns[carriers[(seg + carriers.length - 1) % carriers.length]](u), b = fns[carriers[seg % carriers.length]](u);
        const s = passU(clamp(v / .8)); return [lerp(a[0], b[0], s) + .6, lerp(a[1], b[1], s) + .5];
      };
      const bz = tw(t) === t ? ballAt(t) : ballAt(T.TERMINAN);
      rollBall(S.ball, bz[0], bz[1]);
      all.forEach((o, i) => {
        const fn = fns[i], xz = fn(t); o.p.position.set(xz[0], 0, xz[1]);
        const g = athleteGait(o.p, fn, 0, t);
        const isB = o === S.blue[0], prot = isB && t > T.BRUNO - .1 && t < T.CLARO + .4;
        const shake = o === S.blue[1] && t >= C0 && t < H1;
        o.p.rotation.y = prot ? face(xz, TONI[0], TONI[1]) : shake ? face(xz, HAND_D[0], HAND_D[1]) : (g.sp > .5 ? heading(fn, t, null) : face(xz, bz[0], bz[1]));
        poseAthlete(o.p, { sp: (prot || shake) ? 0 : g.sp, phase: g.phase, t, gesture: prot ? 'protestar' : shake ? 'darlamano' : null, gt: prot ? t - T.BRUNO : shake ? t - C0 : t + i * 1.9 });
      });
      // Dani: calienta en la banda con peto; escucha a Toni; va a la línea, da la mano a Pablo y entra corriendo
      const peto = t < H1; S.dani.visible = !peto; S.daniP.visible = peto; const D = peto ? S.daniP : S.dani;
      const xz = fnDani(t); D.position.set(xz[0], 0, xz[1]);
      const g = athleteGait(D, fnDani, 0, t);
      if (t < C0 - 1.6) {
        const listen = t > T.VIERNES + .6;
        D.rotation.y = listen ? face(xz, TONI[0], TONI[1]) : face(xz, -20, 2);
        poseAthlete(D, { sp: 0, t, gesture: listen ? 'escuchar' : 'calentar', gt: listen ? t - T.VIERNES : t });
      } else if (t >= C0 && t < H1) { D.rotation.y = face(xz, HAND_P[0], HAND_P[1]); poseAthlete(D, { sp: 0, t, gesture: 'darlamano', gt: t - C0 }); }
      else { D.rotation.y = g.sp > .5 ? heading(fnDani, t, null) : face(xz, bz[0], bz[1]); poseAthlete(D, { sp: g.sp, phase: g.phase, t }); }
      // Toni: de pie en la banda mirando el partido; al «viernes» se gira a Dani y le señala el campo
      S.toni.position.set(TONI[0], 0, TONI[1]);
      const toD = t > T.VIERNES && t < H1;
      S.toni.rotation.y = toD ? face(TONI, SIDE_D[0], SIDE_D[1]) : face(TONI, -20, 0);
      const tg = (t > T.VIERNES + 2.2 && t < C0 - 1.4) ? 'señalar' : null;
      poseAthlete(S.toni, { sp: 0, t, gesture: tg, gt: t - T.VIERNES - 2.2 });
    } else if (MON) {
      // el lunes: el campo vacío y Dani, el primero en llegar
      const A = [-32, -10], B = [-26.8, -5.6], u0 = T.LUNES;
      const fn = u => { const e = ease(clamp((u - u0) / 2.8)); return [lerp(A[0], B[0], e), lerp(A[1], B[1], e)]; };
      const xz = fn(t); S.dani.position.set(xz[0], 0, xz[1]); const g = athleteGait(S.dani, fn, u0, t);
      S.dani.rotation.y = g.sp > .5 ? heading(fn, t, null) : face(xz, -24, -4);
      poseAthlete(S.dani, { sp: g.sp, phase: g.phase, t });
      S.toni.position.set(-25, 0, -4); S.toni.rotation.y = face([-25, -4], xz[0], xz[1]);
      poseAthlete(S.toni, { sp: 0, t, gesture: t > u0 + 1.4 ? 'saludar' : null, gt: t - u0 - 1.4 });
      rollBall(S.ball, -22.4, -6.4);
    } else {
      // «Pruébalo el sábado»: Toni, antes del partido, dice a cada uno sus minutos (de espaldas a cámara)
      const kids = [S.dani, S.blue[0].p, S.blue[2].p, S.blue[3].p, S.blue[4].p, S.blue[5].p];
      kids.forEach((p, i) => { p.visible = true; const a = (i - 2.5) * .36; const xz = [-22 + Math.sin(a) * 3.4, Math.cos(a) * 3.4];
        p.position.set(xz[0], 0, xz[1]); p.rotation.y = face(xz, -22, 0);
        poseAthlete(p, { sp: 0, t, gesture: i % 2 ? 'escuchar' : 'esperar', gt: t + i * 2.3 }); });
      S.toni.position.set(-22, 0, 0); S.toni.rotation.y = 0;
      poseAthlete(S.toni, { sp: 0, t, gesture: 'hablar', gt: t - T.PRUEBA });
      rollBall(S.ball, -20.6, -1.1);
    }
    // ---------- cámara: abierta, de perfil o de espalda (Miguel, 26-12) ----------
    const K = (a, b) => ease(clamp((t - a) / Math.max(.01, b - a)));
    if (t < T.CASI) { const u = K(T.ENFADO, T.CASI); cam.position.set(lerp(-45.5, -43, u), lerp(4.4, 3.8, u), lerp(-9.5, -7.5, u)); cam.lookAt(-27, .9, 4.5); cam.fov = 46; }
    else if (t < T.VIERNES) { const u = K(T.CASI, T.VIERNES); cam.position.set(TL - 2.2 + .4 * u, 2.1, 9.2 - .8 * u); cam.lookAt(TL - 1, 1.25, 0); cam.fov = 42; }
    else if (t < C0 - 1.0) { const u = K(T.VIERNES, C0 - 1.0); cam.position.set(-29.5 - .6 * u, 2.6, -8.5 + .5 * u); cam.lookAt(TL - 2, 1.1, -.4); cam.fov = 44; }
    else if (t < T.BRUNO) { const u = K(C0 - 1.0, T.BRUNO); cam.position.set(TL + 5.5 - .5 * u, 2.1, -11 + .8 * u); cam.lookAt(TL - .6 + 1.5 * u, 1.0, -3.2); cam.fov = 46; }
    else if (t < T.CLARO) { const u = K(T.BRUNO, T.CLARO); cam.position.set(TL + 1.0, 2.3, 14.5 - 1.0 * u); cam.lookAt(TL + .9, 1.1, 2); cam.fov = 50; }
    else if (t < T.TERMINAN) { const u = K(T.CLARO, T.TERMINAN); cam.position.set(TL - 9 + 1.0 * u, 2.9, 4.6 - .5 * u); cam.lookAt(-27, 1.0, -3); cam.fov = 44; }
    else if (t < T.LUNES) { const u = K(T.TERMINAN, T.LUNES); cam.position.set(-50 + 2 * u, 13 - u, -22 + 2 * u); cam.lookAt(-20, 0, 0); cam.fov = 44; }
    else if (MON) { const u = K(T.LUNES, T.PRUEBA); cam.position.set(-37.5 + .6 * u, 2.6, -15.5 + .6 * u); cam.lookAt(-25, 1, -4); cam.fov = 46; }
    else { const u = K(T.PRUEBA, T.PRUEBA + 8); cam.position.set(-20.2 - .4 * u, 2.6 + .3 * u, -6.6 - .4 * u); cam.lookAt(-22.4, 1.0, 2.6); cam.fov = 46; }
    cam.position.x += .012 * Math.sin(t * 1.3); cam.position.y += .008 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(scene, cam);
  };
})();
