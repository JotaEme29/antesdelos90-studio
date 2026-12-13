// «¿El entrenador tiene algo contra ti?» (Míster Toni n.º 5, 3D). El suplente que no sabe qué le falta.
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; banquillo en la banda izquierda (x = -36, z = 0).
// Casa de Dani (habitación) en x = 150, z = 0. Los azules atacan hacia z = -52.5.
(function () {
  const { ease, lerp, clamp, mat, basic, box, cyl } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RED = 0xc8282e, RED_S = 0xf0f0f0, TONI = 0x34508a, DAD = 0x6a5a4a;
  const OX = 150;
  let S;
  const place = (o, x, z, vis = true) => { o.position.x = x; o.position.z = z; o.position.y = 0; o.visible = vis; };
  const kid = (k, x, z, q, to) => { place(k, x, z); k.scale.setScalar(.8); if (to) face(k, [x, z], to); pose(k, q || {}); };

  function makeRoom() {
    const g = new THREE.Group(); const Wd = 5, D = 4.4, Hh = 2.7;
    const room = new THREE.Mesh(new THREE.BoxGeometry(Wd, Hh, D), new THREE.MeshStandardMaterial({ color: 0x46526a, side: THREE.BackSide, roughness: .95 }));
    room.position.y = Hh / 2; room.receiveShadow = true; g.add(room);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(Wd, D), mat(0x6a5038)); floor.rotation.x = -Math.PI / 2; floor.position.y = .01; floor.receiveShadow = true; g.add(floor);
    const bed = box(1.1, .45, 2.0, mat(0x2a3a5a)); bed.position.set(-1.6, .225, -1.0); g.add(bed);
    const pillow = box(.7, .12, .35, basic(0xeeeeee)); pillow.position.set(-1.6, .5, -1.8); g.add(pillow);
    const shirt = box(.5, .6, .03, mat(BLUE)); shirt.position.set(.6, 1.6, -2.18); g.add(shirt);              // la camiseta del equipo en la pared
    const nc = document.createElement('canvas'); nc.width = 64; nc.height = 64; const x = nc.getContext('2d'); x.fillStyle = '#fff'; x.font = 'bold 44px Arial'; x.textAlign = 'center'; x.fillText('14', 32, 46);
    const num = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(nc), transparent: true })); num.position.set(.6, 1.62, -2.16); g.add(num);
    const ball = makeBall(); ball.scale.setScalar(1.4); ball.position.set(1.4, .16, -1.4); g.add(ball);
    const boots = box(.3, .12, .2, mat(0x141414)); boots.position.set(1.0, .06, -.6); g.add(boots);
    const door = box(.9, 2.0, .05, mat(0x8a6a3a)); door.position.set(1.6, 1.0, 2.18); g.add(door);
    const pl = new THREE.PointLight(0xffd8a0, 8, 7, 1.6); pl.position.set(0, 2.3, 0); pl.castShadow = true; pl.shadow.mapSize.set(512, 512); g.add(pl);
    g.userData.pl = pl; return g;
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    S.room = makeRoom(); S.room.position.set(OX, 0, 0); scene.add(S.room);
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni);
    S.dad = makePerson({ shirt: DAD, shorts: 0x2a2a34, tracksuit: true, skin: 1, hair: 4 }); scene.add(S.dad);
    S.dani = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: 4, hair: 1, num: 14 }); scene.add(S.dani);
    S.bib = box(.5, .45, .3, mat(0xf0e020)); S.bib.position.y = 1.0; S.bib.visible = false;                      // peto de suplente
    S.blues = [...Array(8)].map((_, i) => { const k = makePerson({ kid: true, shirt: i ? BLUE : 0xe8c020, shorts: BLUE_S, socks: i ? BLUE : 0xe8c020, skin: i, hair: i + 2, num: i ? i + 2 : 1 }); scene.add(k); return k; });
    S.reds = [...Array(8)].map((_, i) => { const k = makePerson({ kid: true, shirt: i ? RED : 0x222226, shorts: RED_S, socks: i ? RED : 0x222226, skin: i + 2, hair: i, num: i ? i + 3 : 1 }); scene.add(k); return k; });
    S.subs = [...Array(3)].map((_, i) => { const k = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: i + 1, hair: i, num: 15 + i }); scene.add(k); return k; });
    S.ball = makeBall(); scene.add(S.ball);
    S.cones = [...Array(4)].map(() => { const c = makeCone(1.2); scene.add(c); return c; });
    S.bench = box(3.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-36, .45, 0); scene.add(S.bench);
    const O = (x, y, z) => [OX + x, y, z];
    S.keys = [
      [0, [-32.2, 1.5, 2.6], [-36, .8, -.3], 42], [T.BANCA - .05, [-32.5, 1.5, 2.4], [-36, .8, -.3], 38],            // Dani en el banquillo
      [T.BANCA, [-30, 2.4, 6], [-30, .6, -4], 48], [T.CASA - .05, [-29.5, 2.6, 6.5], [-28, .6, -4], 46],             // el partido sin él
      [T.CASA, O(.9, 1.5, 1.4), O(-1.4, .7, -.8), 46], [T.MAR - .05, O(.7, 1.45, 1.1), O(-1.4, .7, -.8), 42],        // en casa
      [T.MAR, [-26.4, 1.5, 4.8], [-27.2, 1.1, .8], 44], [T.NOSABE - .05, [-26.6, 1.5, 4.4], [-27.2, 1.1, .8], 40],         // Toni le pregunta
      [T.NOSABE, [-29.4, 1.2, 2.6], [-28.2, .9, .2], 38], [T.MIRANDO - .05, [-29.3, 1.2, 2.4], [-28.2, .9, .2], 36], // Dani no sabe
      [T.MIRANDO, [-25.0, 1.6, 3.6], [-26.6, 1.3, 1.2], 38], [T.SEMANA - .05, [-25.2, 1.6, 3.8], [-26.6, 1.3, 1.2], 36],     // «te quedas mirando»
      [T.SEMANA, [-8.5, 4.5, 7.5], [-12.5, .4, 0], 44], [T.SAB - .05, [-9, 4.2, 7], [-12.5, .4, 0], 42],                   // la semana: pierde y presiona
      [T.SAB, [-30, 2.4, 6], [-34, .8, 0], 46], [T.PIERDE - .05, [-26, 3, 8], [-24, .6, -4], 46],                    // sábado: entra
      [T.PIERDE, [-12, 5.5, 4], [-18, .4, -12], 46], [T.NADA - .05, [-12.5, 5.2, 3], [-19, .4, -13], 44],            // pierde… y va el primero
      [T.NADA, [-30.4, 1.5, -3.2], [-35.2, 1.0, .9], 42], [T.PREG - .05, [-30.9, 1.5, -2.8], [-35.2, 1.0, .9], 38],    // Toni y Dani
      [T.PREG, [-30, 2.6, -4.5], [-35.2, .9, .9], 44], [T.END + 4, [-28.5, 3.4, -6], [-35.2, .9, .9], 46],
    ];
  };

  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    S.room.userData.pl.intensity = mode === 'room' ? 8 : 0;
    if (mode === 'room') { sun.intensity = 0; hemi.intensity = .25; hemi.color.set(0x6070a0); r.toneMappingExposure = 1.05; setSky(scene, '#05070d', '#0b1020'); }
    else if (mode === 'dusk') { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 14, -30); hemi.intensity = .75; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#2a3a6a', '#f2a060'); }
    else { sun.intensity = 1.7; sun.color.set(0xfff2dc); sun.position.set(-30, 40, 25); hemi.intensity = .6; hemi.color.set(0xd8e8ff); r.toneMappingExposure = .92; setSky(scene, '#4a8ad8', '#cfe6ff'); }
  }
  const hideAll = () => { [S.toni, S.dad, S.dani, S.ball, ...S.blues, ...S.reds, ...S.subs, ...S.cones].forEach(o => o.visible = false); S.bench.visible = false; S.ball.position.y = .11; if (S.toni.userData.clip) S.toni.userData.clip.visible = true; };

  // partido de fondo (los azules atacan hacia z negativo)
  function match(t, bp, ph, skip) {
    const B = [[0, 49], [-18, 30], [-6, 32], [6, 32], [18, 30], [-12, 10], [10, 8], [0, -6]];
    const R = [[0, -49], [-14, -30], [0, -30], [14, -30], [-20, -12], [10, -14], [0, 2], [-24, -4]];
    S.blues.forEach((k, i) => { if (skip && skip.includes('b' + i)) return; const p = [B[i][0] + (bp[0] - B[i][0]) * .22, B[i][1] + (bp[1] - B[i][1]) * .22]; kid(k, p[0], p[1], { run: i ? .45 : 0, phase: ph + i }, bp); });
    S.reds.forEach((k, i) => { if (skip && skip.includes('r' + i)) return; const p = [R[i][0] + (bp[0] - R[i][0]) * .22, R[i][1] + (bp[1] - R[i][1]) * .22]; kid(k, p[0], p[1], { run: i ? .45 : 0, phase: ph + i + 3 }, bp); });
  }
  function benchKids(t, withDani) {
    S.bench.visible = true;
    S.subs.forEach((k, i) => { kid(k, -36, -1.1 + i * .75 + (i > 0 ? .75 : 0), { sit: 1, mood: .2 }, [-30, 0]); k.position.y = .2; });
    if (withDani) { kid(S.dani, -36, -.35, { sit: 1, headDown: .6, mood: -.6 }, [-30, -.35]); S.dani.position.y = .2; }
  }

  window.renderAt = function (t) {
    const T = S.T; hideAll(); const ph = t * 11; S.follow = null;
    if (t < T.CASA) {                                                       // sábado: Dani en el banquillo
      light('day');
      const bp = [-14 + 10 * Math.sin(t * .5), -8 + 12 * Math.sin(t * .37)];
      match(t, bp, ph); place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
      benchKids(t, true);
      place(S.toni, -34.5, 3.2); face(S.toni, [-34.5, 3.2], bp); pose(S.toni, { hold: 1, mood: .2 });
    } else if (t < T.MAR) {                                                 // en casa
      light('room');
      kid(S.dani, OX - 1.25, -.7, { sit: 1, headDown: .5, mood: -.8 }, [OX + 1, -.2]); S.dani.position.y = .05;
      place(S.dad, OX + 1.3, 1.4); face(S.dad, [OX + 1.3, 1.4], [OX - 1.2, -.7]); pose(S.dad, { mood: -.2 });
    } else if (t < T.SEMANA) {                                              // martes: Toni pregunta
      light('dusk');
      [[-22, -6], [-14, -6], [-22, 6], [-14, 6]].forEach((p, i) => place(S.cones[i], p[0], p[1]));
      place(S.toni, -26.2, 1.4); face(S.toni, [-26.2, 1.4], [-28.2, .2]);
      pose(S.toni, t >= T.MIRANDO ? { armsUp: .3 + .1 * Math.sin(t * 4), mood: .3 } : { hold: 1, mood: .5 });
      kid(S.dani, -28.2, .2, { mood: t >= T.MIRANDO ? .1 : -.4, headDown: t >= T.NOSABE && t < T.MIRANDO ? .7 : .1 }, [-26.2, 1.4]);
    } else if (t < T.SAB) {                                                 // la semana: rondo 3 contra 3, Dani pierde… y presiona
      light('dusk');
      [[-17, -5], [-7, -5], [-17, 5], [-7, 5]].forEach((p, i) => place(S.cones[i], p[0], p[1]));
      const cyc = 3.2, u = ((t - T.SEMANA) % cyc) / cyc, react = t >= T.NOPARA;
      const dp0 = [-13, 1.5], rp = [-11 + 2.5 * ease(clamp((u - .35) / .4)), 1.5 - 3 * ease(clamp((u - .35) / .5))];
      let dp = dp0, bp;
      if (u < .35) bp = [dp0[0] + .4, dp0[1] - .6];                          // Dani con el balón
      else if (!react || u < .45) bp = [rp[0] + .4, rp[1] + .5];             // se lo roban
      else { dp = [lerp(dp0[0], rp[0] - .4, ease(clamp((u - .45) / .3))), lerp(dp0[1], rp[1] + .3, ease(clamp((u - .45) / .3)))]; bp = u < .8 ? [rp[0] + .4, rp[1] + .5] : [dp[0] + .3, dp[1] - .6]; }
      if (!react && u >= .35) bp = [rp[0] + .4, rp[1] + .5];
      kid(S.dani, dp[0], dp[1], { run: react && u > .45 && u < .8 ? .8 : 0, phase: ph, mood: react ? .6 : -.3, look: !react && u > .4 ? Math.sin(t * 2) * .4 : 0 }, bp);
      kid(S.reds[1], rp[0], rp[1], { run: u > .35 ? .6 : .2, phase: ph + 2 }, [rp[0], rp[1] - 4]);
      [[-15, -3], [-9, -3]].forEach((p, i) => kid(S.reds[2 + i], p[0], p[1], { run: .2, phase: ph + i }, bp));
      [[-15.5, 3.5], [-8.5, 3.5]].forEach((p, i) => kid(S.blues[1 + i], p[0], p[1], { run: .2, phase: ph + i + 4 }, bp));
      place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
      place(S.toni, -19.5, 6.5); face(S.toni, [-19.5, 6.5], [-12, 0]); pose(S.toni, { hold: 1, mood: react ? .8 : .2 });
    } else if (t < T.NADA) {                                                // sábado, minuto 60
      light('day');
      if (t < T.PIERDE) {                                                   // entra al campo
        const bp = [-10 + 6 * Math.sin(t * .5), -6]; match(t, bp, ph, ['b5']); place(S.ball, bp[0], bp[1]);
        benchKids(t, false);
        const dp = track([[T.SAB, [-35.2, 1.2]], [T.ENTRA, [-35.2, 1.2]], [T.PIERDE, [-26, -1]]], t);
        S.follow = dp;
        kid(S.dani, dp[0], dp[1], { run: t > T.ENTRA ? .8 : 0, phase: ph, mood: .6 }, t > T.ENTRA ? [-20, -3] : [-30, 0]);
        place(S.toni, -34.2, 1.8); face(S.toni, [-34.2, 1.8], [-30, 0]); pose(S.toni, t < T.ENTRA ? { armsUp: .4, mood: .6 } : { hold: 1, mood: .6 });
      } else {                                                              // pierde y es el primero en ir
        const u = t - T.PIERDE;
        const rp = track([[T.PIERDE, [-18, -10]], [T.PIERDE + 3.5, [-14, -2]]], t);
        const dp = track([[T.PIERDE, [-18.6, -11.2]], [T.PIERDE + .8, [-18.6, -11.2]], [T.PIERDE + 3.2, [-14.6, -2.8]]], t);
        const bp = u < .6 ? [-18.6 + u * 1.2, -11.2 + u * 1.5] : (u < 3.2 ? [rp[0] + .4, rp[1] + .6] : [dp[0] + .4, dp[1] - .6]);
        match(t, bp, ph, ['b5', 'r6']);
        kid(S.reds[6], rp[0], rp[1], { run: .7, phase: ph + 2, mood: u > 3.2 ? -.4 : .2 }, [rp[0] + 1, rp[1] + 4]);
        S.follow = dp;
        kid(S.dani, dp[0], dp[1], { run: u > .8 && u < 3.2 ? .9 : 0, phase: ph, mood: u > 3.2 ? 1 : .4, armsUp: u > 3.6 ? .5 : 0 }, bp);
        place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
        place(S.toni, -34.2, 1.8); face(S.toni, [-34.2, 1.8], bp); pose(S.toni, u > 3.2 ? { clap: t, mood: 1 } : { hold: 1, mood: .4 });
      }
    } else {                                                                // después del partido: Toni y Dani
      light(t < T.PREG ? 'dusk' : 'dusk'); S.bench.visible = true;
      place(S.toni, -35.0, 1.05); face(S.toni, [-35.0, 1.05], [-35.8, .2]);
      pose(S.toni, t >= T.ANTES && t < T.MEJORA ? { headDown: .3, mood: .1 } : { mood: .7 });
      const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.2; u.arms[1].el.rotation.x = -.2; if (u.clip) u.clip.visible = false;   // la mano al hombro
      kid(S.dani, -35.8, .2, { mood: t >= T.MEJORA ? 1 : .4 }, [-34.6, 1.6]);
      place(S.ball, -35, -.8);
    }
    S.ball.position.y = Math.max(S.ball.position.y, .11);
    camAt(S.cam, S.keys, t);
    if (S.follow) { const f = S.follow; S.cam.position.set(f[0] + 5, 3, f[1] + 7); S.cam.lookAt(f[0] - 1, .7, f[1] - 2.5); if (S.cam.fov !== 46) { S.cam.fov = 46; S.cam.updateProjectionMatrix(); } }   // sigue a Dani
    S.r.render(S.scene, S.cam);
  };
})();
