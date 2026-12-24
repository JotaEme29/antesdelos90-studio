// «El árbitro de dieciséis años y la grada» (Míster Toni n.º 13, 3D). T = tiempos de la voz (render.py).
// Lugares: el árbitro de frente con la grada detrás (gancho y pregunta); el gol anulado de Bruno (portería de z = -52,5);
// Toni protesta junto al banco (x = -38,5) con la grada detrás (x = -45); la grada grita; minuto veinte; el árbitro mira a la
// grada antes de pitar; Toni lo mira y se da cuenta; «perdona, me pasé» en la línea; aplaude a los suyos; la grada aplaude y
// uno sigue gritando; la charla del descanso (con el árbitro habla Leo); Leo pregunta «¿qué viste?»; el apretón de manos;
// la lección; el que llega siempre tarde (n.º 14). En color solo quien cuenta. Base: queue/2026-12-25-mister-toni-lesionado.
(function () {
  const { ease, lerp, clamp, mat, box, cyl } = U;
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
  function mats(p) { const ms = []; p.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.isMeshStandardMaterial) ms.push([o.material, o.material.color.clone()]); }); return ms; }
  function prep(p) { p.userData.mats = mats(p); p.userData.ring = makeRing(0xffffff); S.scene.add(p.userData.ring); }
  function ring(p, t, on) {
    const rg = p.userData.ring; rg.visible = !!on; if (!on) return;
    rg.position.set(p.position.x, p.position.y + .03, p.position.z); const s = .9 + .1 * Math.sin(t * 6); rg.scale.set(s, s, s);
  }
  function put(p, xz, sc, y) { p.visible = true; if (sc) p.scale.setScalar(sc); p.position.set(xz[0], y || 0, xz[1]); }
  function talkArm(p, t, k) { const a = p.userData.arms[1]; a.sh.rotation.x = -.9 - .25 * Math.sin(t * 5) * (k ?? 1); a.sh.rotation.z = -.15; a.el.rotation.x = -.6; }
  function armUp(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -2.9; a.sh.rotation.z = -.15; a.el.rotation.x = -.05; }
  function shake(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -1.15; a.sh.rotation.z = .05; a.el.rotation.x = -.25; }
  function chest(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -.6; a.sh.rotation.z = .5; a.el.rotation.x = -1.9; }
  function whistle(p) {                                                    // silbato colgado (árbitro)
    const q = cyl(.025, .025, .06, mat(0xd8d8d8), 10); q.rotation.z = Math.PI / 2; q.position.set(0, 1.08, .17); p.userData.body.add(q); return q;
  }
  const ang = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  function turn(p, a0, a1, u) { let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.rotation.y = a0 + d * clamp(u, 0, 1); }

  // ---------------------------------------------------------------- escena
  const BENCH = [-38.5, -20], TP = [-37.2, -20.6], LINE = [-34.6, -18.8];
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    // la grada detrás del banco de Toni, mirando al campo
    S.stand = makeStand(18, 4); S.stand.position.set(-45.2, 0, -20); S.stand.rotation.y = -Math.PI / 2; scene.add(S.stand);
    S.fans = S.stand.children.filter(o => o.userData.seat); S.fans.forEach(f => { f.userData.mats = mats(f); });
    const mk = (o) => { const p = makePerson(o); scene.add(p); prep(p); return p; };
    const kid = (num, skin, hair) => mk({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin, hair, num });
    S.toni = mk({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true });
    S.leo = kid(4, 0, 2); S.bruno = kid(10, 1, 3); S.hugo = kid(3, 3, 0); S.alex = kid(6, 2, 4); S.dani = kid(14, 4, 1);
    S.others = [[2, 4, 2], [8, 1, 0], [9, 3, 4], [17, 0, 3], [5, 2, 1], [7, 3, 2]].map(([n, s, h]) => kid(n, s, h));
    S.team = [S.leo, S.bruno, S.hugo, S.alex, S.dani, ...S.others];
    S.reds = [...Array(7)].map((_, i) => mk({ kid: true, shirt: i ? RED : 0x222226, shorts: RED_S, socks: i ? RED : 0x222226, skin: i + 2, hair: i, num: i ? i + 4 : 1 }));
    S.ref = mk({ kid: true, shirt: 0x111111, shorts: 0x111111, socks: 0x111111, skin: 1, hair: 1 }); whistle(S.ref);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.bench = box(4.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(BENCH[0], .45, BENCH[1]); scene.add(S.bench);
    S.bag = makeBag(); scene.add(S.bag);

    const HK = [[-25.2, 1.35, -17.3], [-30, 1.15, -18.2], 42], HK2 = [[-24.9, 1.4, -17.2], [-30, 1.15, -18.2], 40];
    const GRADA = [[-34.2, 3.0, -13.8], [-45, 1.5, -20.5], 44], GRADA2 = [[-34.8, 2.8, -14.6], [-45, 1.5, -20.5], 42];
    S.keys = [
      [0, ...HK], [T.MIN5 - .05, ...HK2],                                                                                     // el árbitro, la grada detrás
      [T.MIN5, [-12, 3.6, -31], [-3, .5, -46], 42], [T.TONI - .05, [-11, 3.2, -33], [-4, .5, -47], 40],                      // el gol anulado
      [T.TONI, [-31.0, 1.7, -18.0], [-37.4, 1.5, -20.6], 44], [T.GRADA - .05, [-31.5, 1.7, -18.3], [-37.4, 1.5, -20.6], 42],   // Toni protesta
      [T.GRADA, ...GRADA], [T.MIN20 - .05, ...GRADA2],                                                                         // la grada grita
      [T.MIN20, [-16, 5.5, -8], [-25, .3, -20], 46], [T.NOMIRA - .05, [-16.5, 5.0, -9], [-25, .3, -20], 44],                            // minuto veinte
      [T.NOMIRA, [-24.4, 1.5, -16.2], [-28, 1.1, -19.2], 40], [T.MIRA - .05, [-24.8, 1.5, -16.6], [-28, 1.1, -19.2], 36],      // mira a la grada
      [T.MIRA, [-32.4, 1.6, -18.0], [-37.2, 1.4, -20.6], 38], [T.ERROR - .05, [-32.8, 1.6, -18.3], [-37.2, 1.4, -20.6], 34],   // Toni lo mira
      [T.ERROR, [-31.2, 2.2, -16.4], [-39.2, 1.4, -20.5], 46], [T.LINEA - .05, [-31.6, 2.1, -16.8], [-39.2, 1.4, -20.5], 44],      // la grada lo copia
      [T.LINEA, [-31.2, 1.7, -15.2], [-34.4, 1.2, -18.8], 42], [T.APLAUDE - .05, [-31.6, 1.7, -15.6], [-34.4, 1.2, -18.8], 38],// «perdona, me pasé»
      [T.APLAUDE, [-29.4, 1.8, -18.2], [-35.0, 1.3, -19.0], 44], [T.PADRES - .05, [-29.8, 1.8, -18.4], [-35.0, 1.3, -19.0], 42], // aplaude a los suyos
      [T.PADRES, ...GRADA], [T.UNO - .05, ...GRADA2],                                                                          // la grada aplaude
      [T.UNO, ...GRADA2], [T.NOCONT - .05, [-35.2, 2.7, -15.0], [-45, 1.5, -20.5], 40],   // uno sigue gritando
      [T.NOCONT, [-30.2, 1.8, -16.8], [-35.2, 1.3, -19.2], 44], [T.DESC - .05, [-30.6, 1.8, -17.1], [-35.2, 1.3, -19.2], 42],    // Toni no contesta
      [T.DESC, [0, 6.0, 9.8], [0, .6, -2], 44], [T.HABLA - .05, [0, 5.6, 9.2], [0, .6, -2], 44],                               // la charla del descanso
      [T.HABLA, [.4, 1.7, -3.4], [-2.44, .95, -1.1], 40], [T.SEG - .05, [.2, 1.7, -3.2], [-2.44, .95, -1.1], 38],                // Leo
      [T.SEG, [6, 4.0, 2], [-2, .6, -9], 46], [T.LEO - .05, [5, 3.6, 0], [-2, .6, -9], 44],                                   // segunda parte
      [T.LEO, [1.6, 1.7, -5.4], [-2.4, 1.0, -8.0], 42], [T.SIGUE - .05, [1.4, 1.7, -5.6], [-2.4, 1.0, -8.0], 40],              // «¿qué viste?»
      [T.SIGUE, [6, 4.5, 2], [-4, .6, -12], 46], [T.FINAL - .05, [5, 4.2, 0], [-4, .6, -12], 46],                             // el partido sigue
      [T.FINAL, [3.4, 1.5, -.5], [0, 1.0, -.3], 42], [T.LECCION - .05, [3.1, 1.5, -.5], [0, 1.0, -.3], 38],              // gracias por arbitrar
      [T.LECCION, [-28.6, 3.6, -12.6], [-40.5, 1.3, -20.5], 46], [T.SIG - .05, [-29.4, 3.4, -13.4], [-40.5, 1.3, -20.5], 44],  // la lección
      [T.SIG, [5, 2.6, -7], [-9, .8, 7], 46], [T.PREG - .05, [4.6, 2.5, -6.6], [-9, .8, 7], 44],                         // el que llega tarde
      [T.PREG, ...HK], [T.END + 4, ...HK2],                                                                                    // la pregunta
    ];
  };

  function hideAll() {
    for (const p of [S.toni, ...S.team, ...S.reds, S.ref]) { p.visible = false; p.userData.ring.visible = false; p.rotation.set(0, 0, 0); }
    S.ball.visible = false; S.bag.visible = false;
  }
  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'dusk') { sun.intensity = 1.1; sun.color.set(0xff9a50); sun.position.set(-60, 12, -30); hemi.intensity = .6; hemi.color.set(0x8a90c0); r.toneMappingExposure = 1.05; setSky(scene, '#1a2246', '#e07848'); }
    else { sun.intensity = 1.6; sun.color.set(0xffd9a8); sun.position.set(-40, 30, 20); hemi.intensity = .9; hemi.color.set(0xcfe0ff); r.toneMappingExposure = 1.05; setSky(scene, '#3f6fb8', '#cfe3f5'); }
  }
  // la grada: 'shout' (brazos arriba), 'clap', 'still'; g = gris (0 color, 1 gris); one = índice del que sigue gritando
  function fans(t, mode, g, one) {
    S.fans.forEach((f, k) => {
      const gg = one != null ? (k === one ? 0 : .8) : g; tint(f, gg);
      const m = (one != null && k === one) ? 'shout' : mode;
      if (m === 'shout') pose(f, { armsUp: (one != null && k === one) ? .85 + .15 * Math.sin(t * 6) : .55 + .45 * Math.abs(Math.sin(t * 3.2 + k * 1.3)), mood: -.4 });
      else if (m === 'clap') pose(f, { clap: t + k * .21, mood: .6 });
      else pose(f, { mood: .1, look: .2 * Math.sin(t * .5 + k) });
    });
  }
  // el partido de fondo: los dos equipos se mueven alrededor de un centro
  function match(t, cx, cz, g, skip) {
    S.team.forEach((p, k) => { if (skip && skip.includes(p)) return; const a = t * .35 + k * .63, xz = [cx - 10 + (k % 4) * 6.5 + 2.2 * Math.sin(a), cz - 9 + Math.floor(k / 4) * 8 + 2 * Math.cos(a * .8)];
      put(p, xz, .8); face(p, xz, [cx, cz - 6]); pose(p, { run: .45, phase: t * 8 + k }); tint(p, g); });
    S.reds.forEach((p, k) => { if (skip && skip.includes(p)) return; const a = t * .33 + k * .9, xz = k === 0 ? [cx * .2, -51] : [cx - 9 + (k % 3) * 8 + 2 * Math.cos(a), cz - 13 + Math.floor(k / 3) * 7 + 1.8 * Math.sin(a)];
      put(p, xz, .8); face(p, xz, [cx, cz]); pose(p, { run: k ? .4 : 0, phase: t * 8 + k }); tint(p, g); });
  }

  // ---------------------------------------------------------------- planos
  const RP = [-30, -18.2];
  function hook(t) {                                                       // el árbitro de frente; detrás, la grada que grita
    light('day');
    put(S.ref, RP, .92); face(S.ref, RP, [-26, -17.6]); pose(S.ref, { mood: -.15, look: .25 * Math.sin(t * 1.1) }); tint(S.ref, 0); ring(S.ref, t, true);
    if (Math.sin(t * 2.4) > .55) armUp(S.ref);
    put(S.toni, TP, 1); face(S.toni, TP, [-20, -22]); pose(S.toni, { armsUp: .7 + .3 * Math.sin(t * 3), mood: -.3 }); tint(S.toni, .7);
    fans(t, 'shout', .7);
  }

  function goal(t) {                                                       // minuto cinco: gol de Bruno; el árbitro lo anula
    const T = S.T; light('day');
    match(t, -4, -38, .75, [S.bruno, S.reds[0]]);
    const t0 = T.MIN5, ts = t0 + 1.3, tg = ts + .55;
    const bp = t < ts ? [lerp(-7, -3.5, ease((t - t0) / 1.3)), lerp(-35, -42, ease((t - t0) / 1.3))] : [-3.5 + (t - ts) * .6, -42 - (t - ts) * .8];
    put(S.bruno, bp, .8); tint(S.bruno, 0);
    const gk = [lerp(0, -1.6, clamp((t - ts) / .5)), -51.2]; put(S.reds[0], gk, .8); face(S.reds[0], gk, bp); tint(S.reds[0], .75); pose(S.reds[0], { mood: 0 });
    S.ball.visible = true;
    if (t < ts) { face(S.bruno, bp, [-1, -52]); pose(S.bruno, { run: .9, phase: t * 10 }); S.ball.position.set(bp[0] + .3, .23, bp[1] - .7); }
    else { const u = clamp((t - ts) / .55); S.ball.position.set(lerp(-3.2, -1.2, u), .23 + .9 * Math.sin(u * Math.PI * .5), lerp(-42.7, -53.4, u));
      if (t < T.ANULA + .6) { face(S.bruno, bp, [-8, -40]); pose(S.bruno, { armsUp: 1, mood: 1, run: .3, phase: t * 8 }); }
      else { face(S.bruno, bp, [-12, -37]); pose(S.bruno, { handsHead: 1, mood: -.6 }); } }
    const rp = [-12, -36.5]; put(S.ref, rp, .92); face(S.ref, rp, [-4, -44]); pose(S.ref, { mood: 0 }); tint(S.ref, 0);
    if (t >= T.ANULA + .3) { armUp(S.ref); ring(S.ref, t, true); } else ring(S.bruno, t, true);
  }

  function toniProtest(t) {                                                // Toni protesta; la grada, detrás, en gris
    light('day');
    put(S.toni, TP, 1); face(S.toni, TP, [-24, -26]); pose(S.toni, { armsUp: .75 + .25 * Math.sin(t * 4), mood: -.5 }); tint(S.toni, 0); ring(S.toni, t, true);
    fans(t, 'still', .75);
  }

  function gradaShout(t, toniCol) {                                        // la grada grita (en color); Toni, delante
    light('day');
    put(S.toni, TP, 1); face(S.toni, TP, [-24, -26]); pose(S.toni, { armsUp: .7 + .3 * Math.sin(t * 4), mood: -.5 }); tint(S.toni, toniCol ? 0 : .7);
    fans(t, 'shout', 0);
  }

  function min20(t) {                                                      // minuto veinte: cada vez que pita, gritos
    light('day');
    match(t, -20, -18, .78);
    const rp = [-24 + 2 * Math.sin(t * .4), -20 + 1.5 * Math.cos(t * .5)]; put(S.ref, rp, .92); face(S.ref, rp, [-18, -24]); tint(S.ref, 0); ring(S.ref, t, true);
    const beat = (t % 1.6) < .7; pose(S.ref, { mood: -.2 }); if (beat) armUp(S.ref);
    S.ball.visible = true; S.ball.position.set(-18 + 2 * Math.sin(t * .7), .23, -24 + 1.5 * Math.cos(t * .6));
    put(S.toni, TP, 1); face(S.toni, TP, [-24, -26]); pose(S.toni, { armsUp: beat ? .8 : .2, mood: -.4 }); tint(S.toni, .7);
    fans(t, beat ? 'shout' : 'still', .55);
  }

  const RP2 = [-28, -19.2];
  function noMira(t) {                                                     // el árbitro, antes de pitar, mira a la grada
    const T = S.T; light('day');
    put(S.ref, RP2, .92); tint(S.ref, 0); ring(S.ref, t, true);
    const u = (t - T.NOMIRA) / (T.MIRA - T.NOMIRA);                         // mira el juego... y se gira hacia la grada
    const k = clamp(Math.sin(u * Math.PI * 2.2 - .6) * 1.4, 0, 1);
    turn(S.ref, ang(RP2, [-18, -26]), ang(RP2, [-45, -20]), k * .8); pose(S.ref, { mood: -.4, headDown: k * .15 });
    S.ball.visible = true; S.ball.position.set(-23 + Math.sin(t), .23, -23);
    [[S.hugo, [-23.5, -22]], [S.reds[2], [-22.5, -24]]].forEach(([p, xz]) => { put(p, xz, .8); face(p, xz, [-23, -23]); pose(p, { run: .3, phase: t * 7 }); tint(p, .75); });
    fans(t, 'shout', .7);
  }

  function toniLooks(t) {                                                  // Toni lo mira bien
    light('day');
    put(S.toni, TP, 1); face(S.toni, TP, RP); pose(S.toni, { hold: 1, mood: -.25, headDown: .05 }); tint(S.toni, 0); ring(S.toni, t, true);
    fans(t, 'still', .75);
  }

  function toniError(t) {                                                  // se da cuenta: la grada lo copia a él
    const T = S.T; light('day');
    put(S.toni, TP, 1); turn(S.toni, ang(TP, RP), ang(TP, [-45, -20.5]), (t - T.ERROR - .6) / 1.0);
    pose(S.toni, { hold: 1, mood: -.6, headDown: .1 }); tint(S.toni, 0); ring(S.toni, t, true);
    fans(t, 'shout', t >= T.ERROR + 1.2 ? 0 : .7);
  }

  function linea(t) {                                                      // «perdona, me pasé»
    const T = S.T; light('day');
    const u = ease(clamp((t - T.LINEA) / 1.6)); const tp = [lerp(TP[0], LINE[0], u), lerp(TP[1], LINE[1], u)];
    const rp = [lerp(-30, -33.3, u), lerp(-18.2, -18.4, u)];
    put(S.toni, tp, 1); face(S.toni, tp, rp); tint(S.toni, 0); put(S.ref, rp, .92); face(S.ref, rp, tp); tint(S.ref, 0); pose(S.ref, { mood: .1 });
    if (u < 1) pose(S.toni, { hold: 1, walk: 1, run: .25, phase: t * 7 }); else { pose(S.toni, { hold: 1, mood: .2, headDown: .1 }); chest(S.toni); }
    ring(S.toni, t, true);
    fans(t, 'still', .75);
  }

  function aplaude(t) {                                                    // aplaude a los suyos: «¡vamos, chicos! Decide él»
    const T = S.T; light('day');
    put(S.toni, LINE, 1); face(S.toni, LINE, [-20, -26]); pose(S.toni, { clap: t, mood: .7 }); tint(S.toni, 0); ring(S.toni, t, true);
    const ue = ease(clamp((t - T.APLAUDE) / 2.5)), rp = [lerp(-33.3, -27, ue), lerp(-18.4, -27, ue)]; put(S.ref, rp, .92); face(S.ref, rp, [-24, -32]); pose(S.ref, { run: .5, phase: t * 8 }); tint(S.ref, .75);
    fans(t, 'still', .75);
  }

  function padres(t, one) {                                                // la grada aplaude; uno sigue gritando
    light('day');
    put(S.toni, LINE, 1); face(S.toni, LINE, [-20, -26]); pose(S.toni, { clap: t, mood: .6 }); tint(S.toni, .7);
    fans(t, "clap", 0, one ? 4 : null);
  }

  function noContesta(t) {                                                 // Toni no le contesta: mira el partido
    light('day');
    put(S.toni, LINE, 1); face(S.toni, LINE, [-20, -22]); pose(S.toni, { hold: 1, mood: .3 }); tint(S.toni, 0); ring(S.toni, t, true);
    fans(t, "clap", .8, 4); S.fans[4] && tint(S.fans[4], .55);
  }

  const RING = (k, n) => { const an = Math.PI * .05 + k / n * Math.PI * 1.9 + Math.PI * .02; return [2.5 * Math.cos(an + Math.PI), -1.6 + 2.3 * Math.sin(an)]; };
  function charla(t) {                                                     // el descanso: con el árbitro habla Leo
    const T = S.T; light('day');
    const tp = [0, -4.4]; put(S.toni, tp, 1); face(S.toni, tp, [0, 0]); tint(S.toni, 0);
    const n = S.team.length; S.team.forEach((p, k) => { const xz = RING(k, n); put(p, xz, .8); face(p, xz, [0, -2.2]); pose(p, { mood: .2 }); tint(p, .72); });
    if (t < T.HABLA) { pose(S.toni, { hold: 1, mood: .2 }); talkArm(S.toni, t, 1); ring(S.toni, t, true); }
    else { pose(S.toni, { hold: 1, mood: .3 }); talkArm(S.toni, t, .5); tint(S.leo, 0); pose(S.leo, { mood: .5, headDown: .1 * Math.abs(Math.sin(t * 3)) }); ring(S.leo, t, true); }
  }

  const R3 = [-2.0, -8.4];
  function second(t) {                                                     // segunda parte: Leo pregunta «¿qué viste?»
    const T = S.T; light('day');
    match(t, -2, -6, .78, [S.leo]);
    put(S.ref, R3, .92); tint(S.ref, 0); pose(S.ref, { mood: 0 });
    if (t < T.LEO) {                                                        // la jugada dudosa: el árbitro pita
      armUp(S.ref); face(S.ref, R3, [-6, -14]); ring(S.ref, t, true);
      const lp = [-6.5, -11]; put(S.leo, lp, .8); face(S.leo, lp, R3); pose(S.leo, { mood: 0 }); tint(S.leo, .4);
      S.ball.visible = true; S.ball.position.set(-5.5, .23, -13.5);
    } else {
      const u = ease(clamp((t - T.LEO) / 1.4)); const lp = [lerp(-6.5, -2.9, u), lerp(-11, -7.6, u)];
      put(S.leo, lp, .8); face(S.leo, lp, R3); tint(S.leo, 0); ring(S.leo, t, true); face(S.ref, R3, lp);
      if (u < 1) pose(S.leo, { walk: 1, run: .25, phase: t * 7 }); else { pose(S.leo, { mood: .1 }); talkArm(S.leo, t, .4); }
      if (t >= T.EXPLICA) { talkArm(S.ref, t, 1); pose(S.leo, { mood: .2, headDown: .12 * Math.abs(Math.sin(t * 2.5)) }); ring(S.ref, t, true); }
      S.ball.visible = true; S.ball.position.set(-5.5, .23, -13.5);
    }
  }

  function sigue(t) {                                                      // y el partido sigue
    const T = S.T; light('day');
    match(t, -4, -10, .7);
    const rp = [-2 + (t - T.SIGUE) * 1.2, -8.4]; put(S.ref, rp, .92); face(S.ref, rp, [6, -12]); pose(S.ref, { run: .5, phase: t * 8 }); tint(S.ref, 0);
    const lp = [-3 - (t - T.SIGUE) * .8, -7.6 + (t - T.SIGUE) * .6]; put(S.leo, lp, .8); face(S.leo, lp, [-8, -2]); pose(S.leo, { run: .5, phase: t * 8 }); tint(S.leo, 0);
    rollBall(S.ball, -5.5 + (t - T.SIGUE) * 4, -13.5 + (t - T.SIGUE) * 1.2, .23); S.ball.visible = true;
  }

  function hands(t) {                                                      // al final: «gracias por arbitrar»
    light('dusk');
    const rp = [0, -.9], tp = [-.15, .1], lp = [.75, .05];
    put(S.ref, rp, .92); face(S.ref, rp, [.2, .2]); pose(S.ref, { mood: .6 }); tint(S.ref, 0);
    put(S.toni, tp, 1); face(S.toni, tp, rp); pose(S.toni, { hold: 1, mood: .6 }); shake(S.toni); tint(S.toni, 0);
    put(S.leo, lp, .8); face(S.leo, lp, rp); pose(S.leo, { mood: .7 }); tint(S.leo, 0);
    if (Math.sin(t * 1.4) > 0) shake(S.ref);
  }

  function leccion(t) {                                                    // la grada copia al entrenador
    light('day');
    put(S.toni, LINE, 1); face(S.toni, LINE, [-20, -26]); pose(S.toni, { clap: t, mood: .8 }); tint(S.toni, 0); ring(S.toni, t, true);
    fans(t, 'clap', 0);
  }

  function late(t) {                                                       // el siguiente: el que llega siempre tarde
    const T = S.T; light('dusk');
    const n = S.team.length; S.team.forEach((p, k) => { if (p === S.dani) return; const xz = RING(k, n); put(p, xz, .8); face(p, xz, [0, -2.2]); pose(p, { mood: .2 }); tint(p, .72); });
    const tp = [0, -4.4]; put(S.toni, tp, 1); face(S.toni, tp, [-8, 4]); pose(S.toni, { hold: 1, mood: -.1 }); tint(S.toni, .3);
    const u = (t - T.SIG) / (T.PREG - T.SIG); const dp = [lerp(-14, -3, u), lerp(12, 2, u)];
    put(S.dani, dp, .8); face(S.dani, dp, [0, -1]); pose(S.dani, { run: .9, phase: t * 10 }); tint(S.dani, 0); ring(S.dani, t, true);
    S.bag.visible = true; S.bag.position.set(-1.5, 0, -6);
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; hideAll();
    if (t < T.MIN5) hook(t);
    else if (t < T.TONI) goal(t);
    else if (t < T.GRADA) toniProtest(t);
    else if (t < T.MIN20) gradaShout(t, false);
    else if (t < T.NOMIRA) min20(t);
    else if (t < T.MIRA) noMira(t);
    else if (t < T.ERROR) toniLooks(t);
    else if (t < T.LINEA) toniError(t);
    else if (t < T.APLAUDE) linea(t);
    else if (t < T.PADRES) aplaude(t);
    else if (t < T.UNO) padres(t, false);
    else if (t < T.NOCONT) padres(t, true);
    else if (t < T.DESC) noContesta(t);
    else if (t < T.SEG) charla(t);
    else if (t < T.SIGUE) second(t);
    else if (t < T.FINAL) sigue(t);
    else if (t < T.LECCION) hands(t);
    else if (t < T.SIG) leccion(t);
    else if (t < T.PREG) late(t);
    else hook(t);
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
