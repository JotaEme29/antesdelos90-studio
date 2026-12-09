// «El padre que entrena desde la grada» (Míster Toni, 3D). Enseñanza para padres: una sola voz da instrucciones.
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; los azules defienden la portería de z = +52.5.
// Grada en la banda izquierda (x = -43), junto al lateral izquierdo, Leo (azul, n.º 3).
(function () {
  const { ease, lerp, clamp } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RED = 0xc8282e, RED_S = 0xf0f0f0, TONI = 0x34508a, DAD = 0x8a6a3a;
  let S;
  const place = (o, x, z, vis = true) => { o.position.x = x; o.position.z = z; o.visible = vis; };
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    const stand = makeStand(16, 5); stand.position.set(-43, 0, 34); stand.rotation.y = Math.PI / 2; scene.add(stand); S.stand = stand;
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni);
    S.dad = makePerson({ shirt: DAD, shorts: 0x2a2a34, tracksuit: true, skin: 1, hair: 4 }); scene.add(S.dad);
    S.leo = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: 2, hair: 3, num: 3 }); scene.add(S.leo);
    S.blues = [...Array(6)].map((_, i) => { const k = makePerson({ kid: true, shirt: i ? BLUE : 0xe8c020, shorts: BLUE_S, socks: i ? BLUE : 0xe8c020, skin: i, hair: i + 2, num: i ? i + 4 : 1 }); scene.add(k); return k; });
    S.reds = [...Array(6)].map((_, i) => { const k = makePerson({ kid: true, shirt: i ? RED : 0x222226, shorts: RED_S, socks: i ? RED : 0x222226, skin: i + 2, hair: i, num: i ? i + 6 : 1 }); scene.add(k); return k; });
    S.ball = makeBall(); scene.add(S.ball);
    S.cones = [...Array(6)].map(() => { const c = makeCone(1.2); scene.add(c); return c; });
    const L = [-30, 1.65, 31], Leo = [-24, 1.0, 22];
    S.keys = [
      [0, [-50, 6.5, 44], [-22, 0, 22], 46], [T.SAB - .05, [-48, 5.5, 41], [-22, 0, 22], 44],                           // la grada y el campo
      [T.SAB, [-31.5, 1.6, 16.5], [-36, 1.45, 20], 38], [T.GRITA - .05, [-31.8, 1.6, 17], [-36, 1.45, 20], 34],          // Toni: «quédate atrás»
      [T.GRITA, [-34.6, 1.7, 39.6], [-38.3, 1.65, 37], 34], [T.MEDIO - .05, [-34.9, 1.7, 39.3], [-38.3, 1.65, 37], 30],        // el padre: «¡sube, sube!»
      [T.MEDIO, [-21, 2.0, 27], [-24, 1.0, 18], 46], [T.GOL - .05, [-20.5, 2.0, 26], [-24, 1.0, 18], 42],               // Leo, a mitad de camino
      [T.GOL, [-31, 4.2, 14], [-14, 0, 40], 56], [T.GOL + 1.6, [-30, 4.6, 22], [-8, 0, 48], 56], [T.LUNES - .05, [-30, 4.6, 23], [-6, 0, 50], 56],                        // gol por su espalda
      [T.LUNES, [-31, 1.7, -4.5], [-36, 1.45, 0], 44], [T.ENSENA - .05, [-31.4, 1.7, -4], [-36, 1.45, 0], 40],          // el lunes: Toni y el padre
      [T.ENSENA, [-38.5, 3.2, 4], [-22, 0, -6], 50], [T.SIG - .05, [-38, 3.0, 3], [-22, 0, -6], 48],                    // la tarea: el lateral espera
      [T.SIG, [-34.6, 1.7, 39.6], [-38.3, 1.65, 37], 36], [T.DECIDE - .05, [-34.9, 1.7, 39.3], [-38.3, 1.65, 37], 32],        // el padre aplaude
      [T.DECIDE, [-13, 3.6, 33], [-23, .8, 21], 50], [T.DOS - .05, [-12.5, 3.4, 30], [-21.5, .8, 16], 48],                // Leo corta el balón
      [T.DOS, [-32, 1.6, 16.8], [-36, 1.45, 20], 34], [T.PREG - .05, [-32.4, 1.6, 17.2], [-36, 1.45, 20], 30],          // Toni, tranquilo
      [T.PREG, [-50, 6.5, 44], [-22, 0, 22], 46], [T.END + 4, [-52, 7, 46], [-22, 0, 22], 46],                          // la grada otra vez
    ];
  };
  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'dusk') { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 14, -30); hemi.intensity = .75; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#2a3a6a', '#f2a060'); }
    else { sun.intensity = 1.7; sun.color.set(0xfff2dc); sun.position.set(-30, 40, 25); hemi.intensity = .6; hemi.color.set(0xd8e8ff); r.toneMappingExposure = .92; setSky(scene, '#4a8ad8', '#cfe6ff'); }
  }
  const hideAll = () => { [S.toni, S.dad, S.leo, S.ball, ...S.blues, ...S.reds, ...S.cones].forEach(o => o.visible = false); S.stand.visible = true; S.ball.position.y = .11; };
  const kid = (k, x, z, q, to) => { place(k, x, z); k.scale.setScalar(.8); if (to) face(k, [x, z], to); pose(k, q || {}); };

  // partido de fondo: azules y rojos repartidos, se mueven un poco hacia el balón
  function match(t, bp, ph) {
    const B = [[0, 49], [-8, 36], [8, 36], [-6, 12], [10, 10], [2, -4]], R = [[0, -49], [-14, 4], [12, 18], [-2, 22], [6, 28], [-26, 12]];
    S.blues.forEach((k, i) => { const p = [B[i][0] + (bp[0] - B[i][0]) * .12, B[i][1] + (bp[1] - B[i][1]) * .12]; kid(k, p[0], p[1], { run: i ? .35 : 0, phase: ph + i }, bp); });
    S.reds.forEach((k, i) => { if (i === 5) return; const p = [R[i][0] + (bp[0] - R[i][0]) * .12, R[i][1] + (bp[1] - R[i][1]) * .12]; kid(k, p[0], p[1], { run: i ? .35 : 0, phase: ph + i + 2 }, bp); });
  }

  window.renderAt = function (t) {
    const T = S.T; hideAll(); const ph = t * 11;
    place(S.toni, -36, 20); S.toni.rotation.y = Math.PI / 2 + .35; place(S.dad, -38.3, 37); S.dad.rotation.y = Math.PI / 2 - .35;
    if (t < T.LUNES || (t >= T.SIG)) {                                    // ---------- SÁBADO (partido)
      light('day');
      const second = t >= T.SIG;
      // la jugada: un rojo ataca la banda de Leo
      const w = S.reds[5];
      let bp, wp, lp;
      if (!second) {
        lp = t < T.MEDIO ? [-24, 26] : track([[T.MEDIO, [-24, 26]], [T.MEDIO + 1.4, [-24, 18]]], t);        // Leo da dos pasos arriba… y se queda
        bp = track([[0, [2, 4]], [T.MEDIO, [-6, 2]], [T.GOL - .3, [-22, 8]], [T.GOL + .2, [-23, 10]], [T.GOL + 1.4, [-17, 34]], [T.GOL + 2.2, [-3, 52]]], t);
        wp = track([[0, [-26, 4]], [T.GOL - .3, [-24, 8]], [T.GOL + 1.3, [-18, 33]], [T.GOL + 2.2, [-14, 38]]], t);
      } else {
        lp = track([[T.SIG, [-24, 28]], [T.DECIDE + .2, [-24, 28]], [T.DECIDE + 1.2, [-22.6, 23]], [T.DECIDE + 2.4, [-21, 16]]], t);
        wp = track([[T.SIG, [-24, 4]], [T.DECIDE + 1.0, [-23, 21]], [T.DECIDE + 1.6, [-23.5, 22]]], t);
        bp = t < T.DECIDE + 1.1 ? [wp[0] + .5, wp[1] + .8] : track([[T.DECIDE + 1.1, [-22.6, 22.4]], [T.DECIDE + 2.4, [-20.6, 15]]], t);
      }
      match(t, bp, ph);
      kid(w, wp[0], wp[1], { run: .8, phase: ph + 4, mood: .5 }, [bp[0], bp[1] + 1]);
      const watch = t >= T.MEDIO && t < T.GOL;
      const lost = !second && t >= T.GOL + 1.6;
      const won = second && t >= T.DECIDE + 1.1;
      kid(S.leo, lp[0], lp[1], {
        run: (t > T.MEDIO && t < T.MEDIO + 1.4) || (second && t > T.DECIDE + .2 && t < T.DECIDE + 2.4) ? .7 : 0, phase: ph,
        look: watch ? Math.sin(t * 3.2) * .9 : 0, mood: lost ? -1 : (won ? 1 : (watch ? -.6 : .2)), handsHead: lost ? .9 : 0, armsUp: won && t > T.DECIDE + 2.2 ? .7 : 0,
      }, watch ? null : bp);
      if (watch) S.leo.rotation.y = Math.PI + Math.sin(t * 1.6) * .9;                                        // mira a la grada… y al banquillo
      place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
      // Toni: pide «atrás» con la mano (y luego tranquilo)
      pose(S.toni, t >= T.SAB && t < T.GRITA ? { armsUp: .45 + .1 * Math.sin(t * 5), mood: .3 } : (second || t >= T.DOS ? { hold: 1, mood: .7 } : { hold: 1, mood: t >= T.GOL ? -.5 : .2 }));
      // el padre: grita (brazos arriba) o aplaude
      if (second) pose(S.dad, { clap: t, mood: 1 });
      else pose(S.dad, t >= T.GRITA && t < T.GOL ? { armsUp: .8 + .2 * Math.sin(t * 9), mood: 1, look: .15 } : { mood: t >= T.GOL ? -.4 : .3 });
    } else {                                                             // ---------- EL LUNES (entrenamiento)
      light('dusk');
      place(S.toni, -36, -1); S.toni.rotation.y = t < T.ENSENA ? -Math.PI / 2 + .9 : Math.PI / 2 + .6;
      place(S.dad, -36.2, 1.6); S.dad.rotation.y = t < T.INVITA ? Math.PI / 2 + 1.4 : Math.PI / 2 + .9;
      pose(S.toni, { hold: 1, mood: .7, look: t < T.ENSENA ? 0 : .3 });
      pose(S.dad, { mood: t < T.INVITA ? -.3 : .4, look: t >= T.ENSENA ? Math.sin(t * 1.2) * .2 : 0 });
      // la tarea: 2 contra 2 en banda; el lateral espera y corta; conos marcando el carril
      [[-30, -14], [-30, 2], [-18, -14], [-18, 2], [-24, -14], [-24, 2]].forEach((p, i) => place(S.cones[i], p[0], p[1]));
      const u = ((t - T.LUNES) % 4.2) / 4.2;
      const a = [-25 + 2 * Math.sin(u * 6.28), -12 + 12 * u], l = [-24, 1 - 2.5 * ease(clamp((u - .45) / .4))];
      kid(S.reds[1], a[0], a[1], { run: .7, phase: ph }, l);
      kid(S.leo, l[0], l[1], { run: u > .45 && u < .85 ? .6 : 0, phase: ph + 1, mood: .4 }, a);
      kid(S.blues[3], -21, -8 + 3 * u, { run: .4, phase: ph + 2 }, a); kid(S.reds[2], -27, -6 + 4 * u, { run: .4, phase: ph + 3 }, a);
      const bp = u < .8 ? [a[0] + .4, a[1] + .7] : [l[0] + .3, l[1] - .8 - (u - .8) * 10];
      place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
    }
    S.ball.position.y = Math.max(S.ball.position.y, .11);
    camAt(S.cam, S.keys, t);
    S.r.render(S.scene, S.cam);
  };
})();
