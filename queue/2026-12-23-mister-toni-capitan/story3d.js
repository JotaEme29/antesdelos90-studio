// «El capitán: ¿el mejor o el que une al grupo?» (Míster Toni n.º 11, 3D). T = tiempos de la voz (render.py).
// Lugares: el campo de entrenamiento (corro en el centro), el banco al atardecer (Toni piensa), el partido del sábado
// (gol en contra en la portería de z = -52.5), el corro del lunes (qué hace un capitán y la votación), a solas junto a la
// valla, el corro del sábado siguiente y Álex (el 6) para anunciar Las posiciones Ep. 3. En color solo quien cuenta.
// Base: queue/2026-12-22-mister-toni-salida/story3d.js.
(function () {
  const { ease, lerp, clamp, mat, basic, box, cyl } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RED = 0xc8282e, RED_S = 0xf0f0f0, TONI = 0x34508a, GREY = new THREE.Color(0x7d838c);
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
  function openArms(p, k) { p.userData.arms.forEach((a, i) => { a.sh.rotation.x = -.5 * k; a.sh.rotation.z = (i ? -1 : 1) * 1.15 * k; a.el.rotation.x = -.2; }); }
  function oneArmUp(p) { const a = p.userData.arms[0]; a.sh.rotation.x = -2.6; a.sh.rotation.z = .3; a.el.rotation.x = -.2; }
  function band(p) {                                                       // brazalete amarillo en el brazo izquierdo
    const b = cyl(.065, .065, .07, mat(0xffd21a, { emissive: 0x806000, emissiveIntensity: .35 }), 12); b.position.y = -.12; p.userData.arms[0].sh.add(b); return b;
  }
  function paper(p) {                                                      // papelito en la mano derecha
    const q = box(.12, .01, .16, basic(0xf6f6f2)); q.position.set(0, -.2, .05); p.userData.arms[1].el.add(q); q.visible = false; return q;
  }

  // ---------------------------------------------------------------- escena
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    const mk = (o) => { const p = makePerson(o); scene.add(p); prep(p); return p; };
    const kid = (num, skin, hair) => mk({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin, hair, num });
    S.toni = mk({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true });
    S.bruno = kid(10, 1, 3); S.leo = kid(4, 0, 2); S.hugo = kid(3, 3, 0); S.alex = kid(6, 2, 4);
    S.others = [[2, 4, 2], [8, 1, 0], [9, 3, 4], [14, 4, 1], [11, 0, 3], [5, 2, 1], [7, 3, 2]].map(([n, s, h]) => kid(n, s, h));
    S.team = [S.bruno, S.leo, S.hugo, S.alex, ...S.others];
    S.reds = [...Array(6)].map((_, i) => mk({ kid: true, shirt: RED, shorts: RED_S, socks: RED, skin: i + 2, hair: i, num: i + 4 }));
    S.bandB = band(S.bruno); S.bandL = band(S.leo);
    S.papers = S.team.map(paper);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.bench = box(4.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-38.5, .45, -20); scene.add(S.bench);
    S.netbag = makeBag(); S.netbag.scale.set(1.1, .9, 1.1); scene.add(S.netbag);
    S.cones = [...Array(6)].map((_, i) => { const c = makeCone(1.4); c.position.set(-6 + (i % 3) * 6, 0, 10 + Math.floor(i / 3) * 6); scene.add(c); return c; });

    const HK = [[0, 1.3, 4.4], [0, .9, 0], 40];
    const WIDE = [[0, 6.5, 10.5], [0, .6, -2], 44], WIDE2 = [[0, 6.0, 9.8], [0, .6, -2], 44];
    const TONIC = [[.3, 1.6, -1.3], [0, 1.3, -4.4], 40], LEOC = [[-.1, 1.4, -2.1], [-2.1, 1.3, -.4], 38], BRUC = [[.3, 1.4, -1.9], [2.2, 1.3, -.2], 38];
    S.keys = [
      [0, [-.55, 1.2, 2.6], [-.55, .95, 0], 38], [T.LEO - .3, [-.55, 1.25, 2.8], [-.55, .95, 0], 38],                            // Bruno
      [T.LEO - .3 + .001, [.55, 1.2, 2.6], [.55, .95, 0], 38], [T.PREGH - .05, [.55, 1.25, 2.8], [.55, .95, 0], 38],            // Leo
      [T.PREGH, ...HK], [T.TOCA - .05, [0, 1.4, 5.0], [0, .9, 0], 40],                                                           // los dos
      [T.TOCA, ...WIDE], [T.CORRO - .05, ...WIDE2],                                                                               // el corro
      [T.CORRO, [.3, 1.55, -2.0], [2.2, 1.0, -.2], 40], [T.NADIE - .05, [.4, 1.5, -1.8], [2.2, 1.0, -.2], 38],                    // Bruno, de broma
      [T.NADIE, ...TONIC], [T.DECIDE - .05, [.3, 1.55, -1.6], [0, 1.3, -4.4], 38],                                                 // Toni no dice nada
      [T.DECIDE, [-33.5, 2.2, -16.5], [-38.5, .9, -20], 42], [T.ERROR - .05, [-35.5, 1.6, -18.2], [-38.5, .9, -20], 38],           // el banco, atardecer
      [T.ERROR, [-36.8, 1.15, -18.9], [-38.5, 1.0, -20], 36], [T.SAB - .05, [-36.9, 1.1, -19.0], [-38.5, 1.0, -20], 34],
      [T.SAB, [6, 4.5, -38], [0, .8, -50], 44], [T.REPROCHA - .05, [6.5, 4.5, -37], [0, .8, -50], 44],                              // gol en contra
      [T.REPROCHA, [-5.6, 1.7, -45.4], [-5.4, 1.0, -39.6], 38], [T.RECOGE - .05, [-5.5, 1.7, -45.0], [-5.4, 1.0, -39.6], 36],      // Bruno reprocha, desde Hugo
      [T.RECOGE, [3, 2.4, -43], [0, .8, -51], 44], [T.JUNTA - .05, [3, 2.4, -24], [0, .8, -31], 44],                                // Leo lleva el balón
      [T.JUNTA, [5.8, 1.9, -31.4], [0, 1.0, -31.7], 44], [T.BANCO - .05, [5.4, 1.9, -31.4], [0, 1.0, -31.7], 42],                  // tranquilos
      [T.BANCO, [-35.0, 1.7, -19.8], [-37.6, 1.3, -22.5], 40], [T.LUN - .05, [-35.2, 1.7, -20.0], [-37.6, 1.3, -22.5], 38],        // Toni lo ve
      [T.LUN, ...WIDE], [T.EXPLICA - .05, ...WIDE2],                                                                              // lunes, corro
      [T.EXPLICA, [-2.2, 1.6, -1.0], [0, 1.25, -4.4], 40], [T.VOTAN - .05, [-2.0, 1.6, -1.4], [0, 1.25, -4.4], 38],                 // Toni explica
      [T.VOTAN, [0, 4.8, 7.4], [0, .6, -1.6], 42], [T.SALE - .05, [0, 4.4, 6.8], [0, .6, -1.6], 42],                                // votan
      [T.SALE, ...LEOC], [T.SERIO - .05, [-.2, 1.4, -2.0], [-2.1, 1.3, -.4], 36],                                                  // Leo
      [T.SERIO, ...BRUC], [T.SOLAS - .05, [.4, 1.35, -1.8], [2.2, 1.3, -.2], 34],                                                  // Bruno serio
      [T.SOLAS, [-26.5, 1.6, 13.6], [-30.2, 1.6, 10.6], 40], [T.ESFUERZO - .05, [-27.0, 1.6, 13.2], [-30.2, 1.6, 10.6], 38],       // a solas
      [T.ESFUERZO, [-29.9, 1.35, 8.9], [-29.0, 1.35, 11.6], 38], [T.RESP - .05, [-29.8, 1.35, 9.0], [-29.0, 1.35, 11.6], 36],        // Bruno
      [T.RESP, [-26.5, 1.6, 13.6], [-30.2, 1.6, 10.6], 40], [T.SAB2 - .05, [-25.5, 2.4, 15.5], [-29, 1.0, 9], 44],                 // Bruno se va
      [T.SAB2, ...WIDE], [T.MIRA - .05, ...WIDE2],                                                                                // sábado, corro
      [T.MIRA, [1.0, 1.35, -.6], [-2.1, .95, -.4], 38], [T.DUDA - .05, [.9, 1.35, -.7], [-2.1, .95, -.4], 36],                    // Leo mira a Bruno
      [T.DUDA, ...BRUC], [T.HACE - .05, [.4, 1.4, -1.8], [2.2, 1.3, -.2], 36],                                                     // Bruno habla
      [T.HACE, [0, 5.0, 9.0], [0, .7, -1.6], 44], [T.LECCION - .05, [0, 6.0, 10.5], [0, .7, -1.6], 44],
      [T.LECCION, [0, 9, 13], [0, .6, -1.6], 44], [T.SIG - .05, [0, 12, 16], [0, .6, -1.6], 44],                                  // la lección, de lejos
      [T.SIG, [2.6, 1.9, 4.2], [0, .8, 0], 40], [T.PREG - .05, [2.9, 2.0, 4.6], [0, .8, 0], 40],                                  // Álex, el pivote
      [T.PREG, ...HK], [T.END + 4, [0, 1.45, 5.2], [0, .9, 0], 40],                                                                // la pregunta
    ];
  };

  function hideAll() {
    for (const p of [S.toni, ...S.team, ...S.reds]) { p.visible = false; p.userData.ring.visible = false; p.rotation.set(0, 0, 0); }
    S.ball.visible = false; S.netbag.visible = false; S.cones.forEach(c => c.visible = false); S.bandB.visible = false; S.bandL.visible = false;
    S.papers.forEach(q => q.visible = false);
  }
  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'dusk') { sun.intensity = 1.1; sun.color.set(0xff9a50); sun.position.set(-60, 12, -30); hemi.intensity = .6; hemi.color.set(0x8a90c0); r.toneMappingExposure = 1.05; setSky(scene, '#1a2246', '#e07848'); }
    else { sun.intensity = 1.6; sun.color.set(0xffd9a8); sun.position.set(-40, 30, 20); hemi.intensity = .9; hemi.color.set(0xcfe0ff); r.toneMappingExposure = 1.05; setSky(scene, '#3f6fb8', '#cfe3f5'); }
  }

  // ---------------------------------------------------------------- planos
  function duo(t, both) {                                                  // Bruno y Leo, de frente
    const T = S.T; light('day');
    put(S.bruno, [-.55, 0], .8); put(S.leo, [.55, 0], .8); face(S.bruno, [-.55, 0], [-.3, 6]); face(S.leo, [.55, 0], [.3, 6]);
    pose(S.bruno, { mood: .5, look: .1 * Math.sin(t) }); pose(S.leo, { mood: .1, headDown: .15 });
    S.ball.visible = true; S.ball.position.set(-.95, .23, -.25);
    tint(S.bruno, 0); tint(S.leo, 0);
    for (const [k, p] of S.others.slice(0, 4).entries()) { const xz = [-6 + k * 4, -7 - (k % 2) * 2]; put(p, xz, .8); face(p, xz, [xz[0] + Math.cos(t + k), xz[1] + 1]); pose(p, { mood: .2 }); tint(p, .75); }
  }

  const RING = (k, n) => { const an = Math.PI * .05 + k / n * Math.PI * 1.9 + Math.PI * .02; return [2.5 * Math.cos(an + Math.PI) * 1.0, -1.6 + 2.3 * Math.sin(an)]; };
  // el corro: Toni en [0, -4.4] mirando a +z; los chicos alrededor de [0, -1.6]. Leo y Bruno delante, a izquierda y derecha.
  function corroPos(p) {
    if (p === S.leo) return [-2.1, -.4]; if (p === S.bruno) return [2.2, -.2];
    const rest = S.team.filter(x => x !== S.leo && x !== S.bruno); const k = rest.indexOf(p); return RING(k + 1, rest.length + 2);
  }
  function corro(t, mode) {                                                // mode: 'broma' | 'lunes' | 'sabado'
    const T = S.T; light('day');
    const tp = [0, -4.4]; put(S.toni, tp, 1); face(S.toni, tp, [0, 0]); pose(S.toni, { hold: 1, mood: .2 });
    for (const p of S.team) { const xz = corroPos(p); put(p, xz, .8); face(p, xz, [0, -2.2]); pose(p, { mood: .2 }); }
    const grey = .72; S.team.forEach(p => tint(p, grey)); tint(S.toni, .5);
    if (mode === 'broma') {
      tint(S.bruno, 0); S.bandB.visible = t >= T.CORRO + .6;
      if (t >= T.CORRO + .6 && t < T.NADIE) { oneArmUp(S.bruno); pose(S.bruno, { mood: .9 }); oneArmUp(S.bruno); }
      if (t >= T.CORRO && t < T.NADIE) ring(S.bruno, t, true);
      if (t >= T.RIEN && t < T.NADIE) S.team.forEach((p, k) => { if (p !== S.bruno) { face(p, corroPos(p), corroPos(S.bruno)); pose(p, { mood: .9, clap: t + k * .3 }); } });
      if (t >= T.NADIE) { tint(S.toni, 0); ring(S.toni, t, true); pose(S.toni, { hold: 1, mood: -.1 }); }
    } else if (mode === 'lunes') {
      tint(S.toni, 0);
      if (t < T.VOTAN) { if (t >= T.EXPLICA) { talkArm(S.toni, t, 1); ring(S.toni, t, true); } }
      else if (t < T.SALE) { S.team.forEach((p, k) => { S.papers[k].visible = true; const a = p.userData.arms[1]; a.sh.rotation.x = -.6; a.el.rotation.x = -.9; }); if (t >= T.ULTIMA) ring(S.toni, t, true); }
      else if (t < T.SERIO) { tint(S.leo, 0); S.bandL.visible = true; pose(S.leo, { mood: .3, headDown: .25 }); ring(S.leo, t, true); S.team.forEach((p, k) => { if (p !== S.leo && p !== S.bruno) pose(p, { mood: .6, clap: t + k * .3 }); }); }
      else { tint(S.bruno, 0); tint(S.leo, .4); S.bandL.visible = true; pose(S.bruno, { mood: -.45, headDown: .2 }); ring(S.bruno, t, true); }
    } else {                                                               // sábado siguiente: Leo con el brazalete
      tint(S.leo, 0); S.bandL.visible = true; tint(S.toni, .6);
      const L = corroPos(S.leo), B = corroPos(S.bruno);
      if (t < T.MIRA) { pose(S.leo, { mood: -.05, headDown: .3 }); ring(S.leo, t, true); }
      else if (t < T.DUDA) { face(S.leo, L, B); pose(S.leo, { mood: .2 }); openArms(S.leo, .35); tint(S.bruno, 0); ring(S.leo, t, true); }
      else if (t < T.HACE) { tint(S.bruno, 0); face(S.leo, L, B); face(S.bruno, B, [0, -1.6]); ring(S.bruno, t, true);
        if (t < T.DICE) pose(S.bruno, { mood: -.1, headDown: .25 }); else { pose(S.bruno, { mood: .4 }); talkArm(S.bruno, t, 1.2); } }
      else { tint(S.bruno, 0); S.team.forEach((p, k) => pose(p, { mood: .8, clap: t + k * .25 })); ring(S.leo, t, true); }
    }
  }

  function dusk(t) {                                                       // Toni, solo en el banco, al atardecer
    const T = S.T; light('dusk');
    const tp = [-38.5, -20]; put(S.toni, tp, 1, .02); face(S.toni, tp, [0, -20]); tint(S.toni, 0);
    pose(S.toni, { sit: 1, hold: 1, headDown: t >= T.ERROR ? .35 : .15, mood: t >= T.ERROR ? -.2 : .1, look: t < T.ERROR ? .15 * Math.sin(t * .6) : 0 });
    S.netbag.visible = true; S.netbag.position.set(-37, .05, -19.6);
    S.cones.forEach(c => c.visible = true);
  }

  function match(t) {                                                      // sábado: gol en contra, Bruno reprocha, Leo junta
    const T = S.T; light('day');
    const reds = S.reds;
    // rivales celebran junto a la portería
    reds.forEach((p, k) => { const xz = [3 + (k % 3) * 1.6, -46 + Math.floor(k / 3) * 1.8 + (t - T.SAB) * .3]; put(p, xz, .8); face(p, xz, [0, -20]);
      pose(p, t < T.RECOGE ? { armsUp: .8 + .2 * Math.sin(t * 7 + k), mood: .9 } : { walk: 1, phase: t * 6 + k }); tint(p, .55); });
    const bp = [-4.8, -38.8], hp = [-7.6, -42.2];
    put(S.bruno, bp, .8); face(S.bruno, bp, hp); put(S.hugo, hp, .8); face(S.hugo, hp, bp); pose(S.hugo, { headDown: .5, mood: -.4 });
    if (t >= T.REPROCHA) { openArms(S.bruno, 1); pose(S.bruno, { mood: -.6 }); openArms(S.bruno, 1); } else pose(S.bruno, { mood: -.3 });
    tint(S.bruno, t >= T.REPROCHA && t < T.JUNTA ? 0 : .55); tint(S.hugo, t >= T.REPROCHA && t < T.RECOGE ? 0 : (t >= T.JUNTA ? 0 : .55));
    if (t >= T.REPROCHA && t < T.RECOGE) ring(S.bruno, t, true);
    // Leo: al fondo de la portería, recoge el balón y lo lleva hacia el centro
    const lp = track([[T.SAB, [1.5, -49]], [T.RECOGE, [.5, -51.5]], [T.RECOGE + 1.0, [0, -52.2]], [T.JUNTA - .3, [0, -31]]], t);
    put(S.leo, lp, .8); tint(S.leo, t >= T.RECOGE ? 0 : .55);
    if (t < T.RECOGE + 1.0) { face(S.leo, lp, [0, -53]); pose(S.leo, t < T.RECOGE ? { mood: -.2 } : { walk: 1, phase: t * 6 }); S.ball.visible = true; S.ball.position.set(0, .23, -53.2); }
    else if (t < T.JUNTA) { face(S.leo, lp, [0, 0]); pose(S.leo, { walk: 1, phase: t * 6.5 }); const u = S.leo.userData; u.arms.forEach(a => { a.sh.rotation.x = -1.0; a.el.rotation.x = -.5; });
      S.ball.visible = true; S.ball.position.set(lp[0], .78, lp[1] + .32); ring(S.leo, t, true); }
    else { S.ball.visible = true; S.ball.position.set(0, .23, -30.4); }
    // el corrito de Leo con tres
    const three = [[S.hugo, [-1.5, -32.4]], [S.alex, [1.5, -32.4]], [S.others[1], [0, -33.4]]];
    if (t >= T.JUNTA) {
      put(S.leo, [0, -30.6], .8); face(S.leo, [0, -30.6], [0, -32.6]); pose(S.leo, { mood: .2 }); talkArm(S.leo, t, .8); ring(S.leo, t, t < T.BANCO);
      for (const [p, xz] of three) { put(p, xz, .8); face(p, xz, [0, -30.6]); pose(p, { mood: .1 }); tint(p, t < T.BANCO ? 0 : .3); }
      put(S.bruno, [-6, -36], .8); face(S.bruno, [-6, -36], [0, -31]); pose(S.bruno, { mood: -.2 }); tint(S.bruno, .6);
    } else {
      put(S.alex, [4, -36], .8); face(S.alex, [4, -36], [0, -45]); pose(S.alex, { mood: -.3 }); tint(S.alex, .6);
      put(S.others[1], [-2, -36], .8); face(S.others[1], [-2, -36], [0, -45]); pose(S.others[1], { mood: -.3 }); tint(S.others[1], .6);
    }
    // Toni en el banco, de pie
    const tp = [-37.6, -22.5]; put(S.toni, tp, 1); face(S.toni, tp, [0, -31]); pose(S.toni, { hold: 1, mood: t >= T.JUNTA ? .2 : -.2 });
    tint(S.toni, t >= T.BANCO ? 0 : .5); if (t >= T.BANCO) ring(S.toni, t, true);
  }

  function alone(t) {                                                      // a solas, junto a la valla
    const T = S.T; light('day');
    const tp = [-30.2, 10.4]; put(S.toni, tp, 1); tint(S.toni, 0);
    const bp = track([[T.SEVA, [-29.0, 11.6]], [T.SAB2, [-24.5, 15.5]]], t); put(S.bruno, bp, .8); tint(S.bruno, 0);
    face(S.toni, tp, [-29.0, 11.6]);
    if (t < T.SEVA) { face(S.bruno, bp, tp); pose(S.bruno, { mood: -.4, headDown: t < T.ESFUERZO ? .35 : .05 });
      if (t >= T.ESFUERZO && t < T.RESP) { talkArm(S.bruno, t, 1.1); ring(S.bruno, t, true); }
      pose(S.toni, { mood: .1 }); if (t < T.ESFUERZO || t >= T.RESP) { if (t >= T.OTRA || t >= T.RESP) talkArm(S.toni, t, .6); ring(S.toni, t, true); } }
    else { face(S.bruno, bp, [-20, 20]); pose(S.bruno, { walk: 1, phase: t * 6, mood: -.3 }); pose(S.toni, { mood: -.15, headDown: .2 }); }
    S.cones.forEach(c => c.visible = true);
    S.team.filter(p => p !== S.bruno).forEach((p, k) => { const a = t * .6 + k * .8; const xz = [-2 + 7 * Math.cos(a), 12 + 5 * Math.sin(a)]; put(p, xz, .8);
      face(p, xz, [xz[0] - Math.sin(a), xz[1] + Math.cos(a)]); pose(p, { run: .5, phase: t * 8 + k }); tint(p, .75); });
  }

  function pivot(t) {                                                      // mañana: Álex, el 6
    const T = S.T; light('day');
    const u = (t - T.SIG) * .8; const ap = [Math.sin(u) * .6, Math.cos(u) * .3]; put(S.alex, ap, .8); face(S.alex, ap, [3, 3]);
    pose(S.alex, { mood: .4, look: .5 * Math.sin(t * 1.3) }); tint(S.alex, 0); ring(S.alex, t, true);
    S.ball.visible = true; S.ball.position.set(ap[0] + .2, .23, ap[1] + .25);
    [[S.leo, [-4, -5]], [S.hugo, [-9, 2]], [S.bruno, [3, 7]], [S.others[1], [5, 1]]].forEach(([p, xz]) => { put(p, xz, .8); face(p, xz, ap); pose(p, { mood: .2 }); tint(p, .75); });
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; hideAll();
    if (t < T.TOCA) duo(t);
    else if (t < T.DECIDE) corro(t, 'broma');
    else if (t < T.SAB) dusk(t);
    else if (t < T.LUN) match(t);
    else if (t < T.SOLAS) corro(t, 'lunes');
    else if (t < T.SAB2) alone(t);
    else if (t < T.SIG) corro(t, 'sabado');
    else if (t < T.PREG) pivot(t);
    else duo(t);
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
