// «El chico que se lesiona y deja de venir» (Míster Toni n.º 12, 3D). T = tiempos de la voz (render.py).
// Lugares: Nico de frente; el rondo del jueves (se tuerce el tobillo); el banco (esguince); Toni solo en el banco al
// atardecer (el mensaje); el entrenamiento sin Nico; la charla del sábado (falta uno: un hueco con anillo); la llamada
// (Toni junto a la valla, Nico sentado en casa); el jueves en el banco con Toni; el sábado en el banquillo; la charla del
// descanso (Nico ve la espalda de Hugo, Álex la cubre); el árbitro de dieciséis años (n.º 13). En color solo quien cuenta.
// Base: queue/2026-12-23-mister-toni-capitan/story3d.js.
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
  function point(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -1.45; a.sh.rotation.z = -.35; a.el.rotation.x = -.05; }
  function phoneEar(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -2.2; a.sh.rotation.z = -.55; a.el.rotation.x = -2.3; }
  function phoneLook(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -.9; a.sh.rotation.z = -.1; a.el.rotation.x = -1.1; }
  function phone(p) {                                                      // móvil en la mano derecha
    const q = box(.08, .15, .015, mat(0x151515, { emissive: 0x2a4a80, emissiveIntensity: .5 })); q.position.set(0, -.22, .03); p.userData.arms[1].el.add(q); q.visible = false; return q;
  }
  function whistle(p) {                                                    // silbato colgado (árbitro)
    const q = cyl(.025, .025, .06, mat(0xd8d8d8), 10); q.rotation.z = Math.PI / 2; q.position.set(0, 1.08, .17); p.userData.body.add(q); return q;
  }

  // ---------------------------------------------------------------- escena
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    const mk = (o) => { const p = makePerson(o); scene.add(p); prep(p); return p; };
    const kid = (num, skin, hair) => mk({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin, hair, num });
    S.toni = mk({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true });
    S.nico = kid(11, 4, 3); S.leo = kid(4, 0, 2); S.hugo = kid(3, 3, 0); S.alex = kid(6, 2, 4); S.bruno = kid(10, 1, 3); S.dani = kid(14, 4, 1);
    S.others = [[2, 4, 2], [8, 1, 0], [9, 3, 4], [17, 0, 3], [5, 2, 1], [7, 3, 2]].map(([n, s, h]) => kid(n, s, h));
    S.team = [S.nico, S.leo, S.hugo, S.alex, S.bruno, S.dani, ...S.others];
    S.reds = [...Array(6)].map((_, i) => mk({ kid: true, shirt: RED, shorts: RED_S, socks: RED, skin: i + 2, hair: i, num: i + 4 }));
    S.ref = mk({ kid: true, shirt: 0x111111, shorts: 0x111111, socks: 0x111111, skin: 1, hair: 1 }); whistle(S.ref);
    S.phT = phone(S.toni); S.phN = phone(S.nico);
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.bench = box(4.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-38.5, .45, -20); scene.add(S.bench);
    S.sofa = box(1.8, .45, .7, mat(0x6a5a8a)); S.sofa.position.set(40, .22, 30); scene.add(S.sofa);
    S.sofaB = box(1.8, .7, .18, mat(0x5a4a7a)); S.sofaB.position.set(40, .6, 29.6); scene.add(S.sofaB);
    S.netbag = makeBag(); S.netbag.scale.set(1.1, .9, 1.1); scene.add(S.netbag);
    S.gap = makeRing(0xffd21a); scene.add(S.gap);
    S.cones = [...Array(6)].map((_, i) => { const c = makeCone(1.4); c.position.set(-6 + (i % 3) * 6, 0, 10 + Math.floor(i / 3) * 6); scene.add(c); return c; });

    const HK = [[0, 1.3, 3.2], [0, .9, 0], 40];
    const WIDE = [[0, 6.5, 10.5], [0, .6, -2], 44], WIDE2 = [[0, 6.0, 9.8], [0, .6, -2], 44];
    const BENCH = [[-34.4, 1.6, -17.4], [-38.4, .9, -20], 40], BENCH2 = [[-34.8, 1.5, -17.8], [-38.4, .9, -20], 38];
    S.keys = [
      [0, [0, 1.3, 3.4], [0, .85, 0], 38], [T.JUE - .05, [0, 1.35, 3.8], [0, .85, 0], 38],                                       // Nico de frente
      [T.JUE, [-1.0, 5.0, 9.0], [-1.0, .6, -.6], 44], [T.TUERCE + 1.0, [-1.2, 4.0, 7.5], [-1.2, .6, -.8], 44],                                    // el rondo
      [T.TUERCE + 1.0 + .001, [.3, 1.3, .9], [-2.26, .55, -2.26], 40], [T.ESG - .05, [.1, 1.25, .6], [-2.26, .55, -2.26], 38],     // se tuerce
      [T.ESG, ...BENCH], [T.MSG - .05, ...BENCH2],                                                                               // esguince, en el banco
      [T.MSG, [-36.6, 1.4, -18.7], [-38.5, 1.0, -20], 38], [T.PRIM - .05, [-35.0, 2.0, -17.0], [-38.5, .9, -20], 42],             // el mensaje, atardecer
      [T.PRIM, [-6, 9, 32], [-6, .5, 12], 46], [T.OTRO - .05, [-8, 9, 31], [-6, .5, 12], 46],                                      // entrenamiento sin Nico
      [T.OTRO, [-17, 3.2, 20], [-24, .8, 12], 42], [T.NADIE - .05, [-17.5, 3.0, 19], [-24, .8, 12], 40],                           // otro en su banda
      [T.NADIE, [-6, 12, 36], [-6, .5, 12], 48], [T.TRES - .05, [-6, 14, 40], [-6, .5, 12], 48],
      [T.TRES, ...WIDE], [T.FALTA - .05, ...WIDE2],                                                                              // la charla del sábado
      [T.FALTA, [-1.0, 3.2, 3.5], [-1.6, .3, -1.2], 40], [T.ERROR - .05, [-.8, 3.0, 3.1], [-1.6, .3, -1.2], 38],                  // el hueco
      [T.ERROR, [.3, 1.6, -1.3], [0, 1.3, -4.4], 40], [T.TARDE - .05, [.3, 1.55, -1.6], [0, 1.3, -4.4], 36],                      // Toni
      [T.TARDE, [-27.2, 1.6, 13.4], [-30.2, 1.5, 10.4], 38], [T.PENSE - .05, [-27.6, 1.6, 13.0], [-30.2, 1.5, 10.4], 36],          // Toni llama
      [T.PENSE, ...BENCH], [T.RESP - .05, ...BENCH2],                         // Nico, en casa
      [T.RESP, [-27.2, 1.6, 13.4], [-30.2, 1.5, 10.4], 38], [T.JUE2 - .05, [-27.8, 1.6, 12.8], [-30.2, 1.5, 10.4], 36],
      [T.JUE2, ...BENCH], [T.TAREA - .05, ...BENCH2],                                                                            // jueves, junto a Toni
      [T.TAREA, [-41.0, 2.0, -15.0], [-33, .4, -26], 46], [T.SAB - .05, [-40.6, 2.2, -14.6], [-32, .4, -27], 46],                 // la banda izquierda
      [T.SAB, [-33.0, 2.2, -16.0], [-38.5, .9, -20.5], 44], [T.DESC - .05, [-33.5, 2.0, -16.6], [-38.5, .9, -20.5], 42],           // sábado, el banquillo
      [T.DESC, ...WIDE], [T.VE - .05, ...WIDE2],                                                                                 // el descanso
      [T.VE, [-.2, 1.45, -1.0], [-1.4, 1.0, -3.4], 38], [T.ALEX - .05, [-.1, 1.45, -1.1], [-1.4, 1.0, -3.4], 36],                  // Nico habla
      [T.ALEX, [-1.0, 1.7, -1.0], [1.6, 1.1, -2.4], 40], [T.LECCION - .05, [-1.2, 1.9, -.6], [1.6, 1.0, -2.4], 40],                // Toni y Álex
      [T.LECCION, [0, 9, 13], [0, .6, -1.6], 44], [T.SIG - .05, [0, 12, 16], [0, .6, -1.6], 44],                                 // la lección, de lejos
      [T.SIG, [2.4, 1.9, 4.2], [0, .9, 0], 40], [T.PREG - .05, [2.8, 2.0, 4.6], [0, .9, 0], 40],                                  // el árbitro
      [T.PREG, ...HK], [T.END + 4, [0, 1.4, 4.0], [0, .9, 0], 40],                                                                // la pregunta
    ];
  };

  function hideAll() {
    for (const p of [S.toni, ...S.team, ...S.reds, S.ref]) { p.visible = false; p.userData.ring.visible = false; p.rotation.set(0, 0, 0); }
    S.ball.visible = false; S.netbag.visible = false; S.cones.forEach(c => c.visible = false); S.phT.visible = false; S.phN.visible = false;
    S.gap.visible = false; S.sofa.visible = false; S.sofaB.visible = false;
  }
  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'dusk') { sun.intensity = 1.1; sun.color.set(0xff9a50); sun.position.set(-60, 12, -30); hemi.intensity = .6; hemi.color.set(0x8a90c0); r.toneMappingExposure = 1.05; setSky(scene, '#1a2246', '#e07848'); }
    else { sun.intensity = 1.6; sun.color.set(0xffd9a8); sun.position.set(-40, 30, 20); hemi.intensity = .9; hemi.color.set(0xcfe0ff); r.toneMappingExposure = 1.05; setSky(scene, '#3f6fb8', '#cfe3f5'); }
  }

  // ---------------------------------------------------------------- planos
  function solo(t) {                                                       // Nico de frente; detrás, el equipo en gris
    light('day');
    put(S.nico, [0, 0], .8); face(S.nico, [0, 0], [.2, 6]); pose(S.nico, { mood: -.35, headDown: .2, look: .08 * Math.sin(t * .8) }); tint(S.nico, 0);
    S.ball.visible = true; S.ball.position.set(-.45, .23, .2);
    S.team.slice(1, 6).forEach((p, k) => { const xz = [-7 + k * 3.5, -8 - (k % 2) * 2]; put(p, xz, .8); face(p, xz, [xz[0] + Math.cos(t + k), xz[1] - 1]); pose(p, { mood: .3 }); tint(p, .75); });
  }

  function rondo(t) {                                                      // jueves: rondo 5 contra 2; Nico se tuerce el tobillo
    const T = S.T; light('day');
    const out = [S.nico, S.leo, S.hugo, S.bruno, S.others[1]], mid = [S.alex, S.others[2]];
    const R = (k) => { const a = -Math.PI * .75 + k / out.length * Math.PI * 2; return [3.2 * Math.cos(a), 3.2 * Math.sin(a)]; };
    const hurt = t >= T.TUERCE + .9;
    out.forEach((p, k) => { const xz = R(k); put(p, xz, .8); face(p, xz, [0, 0]); pose(p, { mood: .3 }); tint(p, p === S.nico ? 0 : .7); });
    mid.forEach((p, k) => { const xz = [Math.sin(t * 1.7 + k * 2) * 1.2, Math.cos(t * 1.3 + k) * 1.0]; put(p, xz, .8); face(p, xz, [0, 0]); pose(p, { run: .5, phase: t * 8 + k }); tint(p, .7); });
    if (!hurt) {                                                           // el balón va de uno a otro
      const seg = Math.floor(t / .9), u = ease((t % .9) / .9); const a = R(seg % 5), b = R((seg * 2 + 1) % 5);
      S.ball.visible = true; S.ball.position.set(lerp(a[0], b[0], u), .23, lerp(a[1], b[1], u));
      if (t >= T.TUERCE) ring(S.nico, t, true);
    } else {
      const xz = R(0); S.ball.visible = true; S.ball.position.set(xz[0] + .8, .23, xz[1] + .4);
      pose(S.nico, { mood: -.8, headDown: .45 }); const l = S.nico.userData.legs[1]; l.hip.rotation.x = -.5; l.knee.rotation.x = .9;
      out.concat(mid).forEach(p => { if (p !== S.nico) face(p, p.position ? [p.position.x, p.position.z] : [0, 0], xz); });
      ring(S.nico, t, true);
    }
  }

  function benchHurt(t) {                                                  // en el banco: esguince; Toni a su lado
    light('day');
    const np = [-38.5, -20]; put(S.nico, np, .8, .1); face(S.nico, np, [0, -20]); pose(S.nico, { sit: 1, mood: -.6, headDown: .35 }); tint(S.nico, 0); ring(S.nico, t, true);
    const tp = [-36.9, -20.8]; put(S.toni, tp, 1); face(S.toni, tp, np); pose(S.toni, { hold: 1, mood: -.2 }); tint(S.toni, .45);
    S.netbag.visible = true; S.netbag.position.set(-40.4, .05, -19.6);
  }

  function dusk(t) {                                                       // Toni, solo, manda el mensaje y se olvida
    const T = S.T; light('dusk');
    const tp = [-38.5, -20]; put(S.toni, tp, 1, .02); face(S.toni, tp, [0, -20]); tint(S.toni, 0);
    pose(S.toni, { sit: 1, hold: 1, mood: t < T.OLVIDA ? .1 : 0, headDown: t < T.OLVIDA ? .35 : 0, look: t >= T.OLVIDA ? .4 * Math.sin((t - T.OLVIDA) * .8) : 0 });
    if (t < T.OLVIDA) { phoneLook(S.toni); S.phT.visible = true; ring(S.toni, t, true); }
    S.netbag.visible = true; S.netbag.position.set(-37, .05, -19.6); S.cones.forEach(c => c.visible = true);
  }

  function training(t) {                                                   // la semana sin Nico: otro juega en su banda
    const T = S.T; light('day');
    S.team.filter(p => p !== S.nico).forEach((p, k) => {
      const a = t * .5 + k * .58; const xz = [-6 + 9 * Math.cos(a), 12 + 6 * Math.sin(a)]; put(p, xz, .8);
      face(p, xz, [xz[0] - Math.sin(a), xz[1] + Math.cos(a)]); pose(p, { run: .5, phase: t * 8 + k }); tint(p, .72); });
    if (t >= T.OTRO && t < T.NADIE) {                                       // el que ocupa la banda izquierda de Nico
      const p = S.others[3]; const xz = [-24 + .8 * Math.sin(t), 10 + (t - T.OTRO) * 1.4]; put(p, xz, .8); face(p, xz, [xz[0], xz[1] + 3]);
      pose(p, { run: .7, phase: t * 9 }); tint(p, 0); ring(p, t, true); S.ball.visible = true; S.ball.position.set(xz[0] + .1, .23, xz[1] + .6);
    }
    S.cones.forEach(c => c.visible = true);
  }

  const RING = (k, n) => { const an = Math.PI * .05 + k / n * Math.PI * 1.9 + Math.PI * .02; return [2.5 * Math.cos(an + Math.PI), -1.6 + 2.3 * Math.sin(an)]; };
  function charla(t, mode) {                                               // 'cuenta' (sábado, falta uno) | 'descanso' | 'leccion'
    const T = S.T; light('day');
    const tp = [0, -4.4]; put(S.toni, tp, 1); face(S.toni, tp, [0, 0]); pose(S.toni, { hold: 1, mood: .2 }); tint(S.toni, .5);
    const kids = mode === 'cuenta' ? S.team.filter(p => p !== S.nico) : S.team;
    const n = S.team.length + 1;
    kids.forEach((p, k) => { const xz = mode === 'cuenta' ? RING(k + (k >= 2 ? 1 : 0), n) : RING(k, n); put(p, xz, .8); face(p, xz, [0, -2.2]); pose(p, { mood: .2 }); tint(p, .72); });
    if (mode === 'cuenta') {
      const g = RING(2, n);
      if (t < T.FALTA) { tint(S.toni, 0); talkArm(S.toni, t, 1); ring(S.toni, t, true); }
      else if (t < T.ERROR) { S.gap.visible = true; S.gap.position.set(g[0], .04, g[1]); const s = .9 + .1 * Math.sin(t * 6); S.gap.scale.set(s, s, s); }
      else { tint(S.toni, 0); pose(S.toni, { hold: 1, mood: -.4, headDown: .35 }); ring(S.toni, t, true); }
    } else if (mode === 'descanso') {
      // Nico, al lado de Toni (sin correr); Hugo y Álex, cerca
      const NP = [-1.4, -3.4]; put(S.nico, NP, .8); face(S.nico, NP, [0, -1.6]); pose(S.nico, { mood: .2 });
      const HP = [1.2, -1.0], AP = [2.0, -2.4]; put(S.hugo, HP, .8); face(S.hugo, HP, [0, -2.6]); put(S.alex, AP, .8); face(S.alex, AP, [0, -3.4]);
      if (t < T.VE) { tint(S.toni, 0); talkArm(S.toni, t, .8); ring(S.toni, t, true); tint(S.nico, 0); }
      else if (t < T.ALEX) { tint(S.nico, 0); talkArm(S.nico, t, 1.0); ring(S.nico, t, true); tint(S.hugo, t >= T.VE + 1.2 ? 0 : .72); }
      else if (t < T.CUBRE) { tint(S.toni, 0); face(S.toni, tp, AP); point(S.toni); tint(S.alex, 0); ring(S.alex, t, true); tint(S.nico, .3); }
      else { tint(S.alex, 0); tint(S.hugo, 0); pose(S.alex, { mood: .5 }); ring(S.alex, t, true); ring(S.hugo, t, true); tint(S.nico, 0); }
    } else {
      tint(S.nico, 0); tint(S.toni, 0); ring(S.nico, t, true);
      S.team.forEach((p, k) => { if (p !== S.nico) pose(p, { mood: .8, clap: t + k * .25 }); }); pose(S.nico, { mood: .7 });
    }
  }

  function call(t) {                                                       // la llamada: Toni junto a la valla / Nico en casa
    const T = S.T; light('dusk');
    if (t >= T.PENSE && t < T.RESP) {
      const np = [-38.5, -20]; put(S.nico, np, .8, .1); face(S.nico, np, [0, -20]); pose(S.nico, { sit: 1, mood: -.35, headDown: .2 }); phoneEar(S.nico); S.phN.visible = true;
      tint(S.nico, 0); ring(S.nico, t, true);
    } else {
      const tp = [-30.2, 10.4]; put(S.toni, tp, 1); face(S.toni, tp, [-27, 13.4]); tint(S.toni, 0);
      pose(S.toni, { mood: t >= T.RESP ? .3 : .05, look: .1 * Math.sin(t) }); phoneEar(S.toni); S.phT.visible = true; ring(S.toni, t, true);
      S.cones.forEach(c => c.visible = true);
    }
  }

  function benchTask(t, sat) {                                             // jueves: Nico junto a Toni; sábado: en el banquillo
    const T = S.T; light('day');
    const np = [-38.5, -20]; put(S.nico, np, .8, .1); face(S.nico, np, [0, -20]); pose(S.nico, { sit: 1, mood: .3, look: .15 * Math.sin(t * .7) }); tint(S.nico, 0);
    if (!sat) {
      const tp = [-36.8, -20.9]; put(S.toni, tp, 1); face(S.toni, tp, [-28, -27]); pose(S.toni, { hold: 1, mood: .3 });
      tint(S.toni, t >= T.TAREA ? 0 : .4); if (t >= T.TAREA) { point(S.toni); ring(S.nico, t, true); }
      // en el campo: Hugo sube por la banda izquierda
      const hp = [-28 + .6 * Math.sin(t), -30 + ((t * 2.5) % 14)]; put(S.hugo, hp, .8); face(S.hugo, hp, [hp[0], hp[1] + 3]); pose(S.hugo, { run: .7, phase: t * 9 }); tint(S.hugo, t >= T.TAREA ? 0 : .7);
      S.team.filter(p => p !== S.nico && p !== S.hugo).forEach((p, k) => { const xz = [-18 + (k % 4) * 6 + Math.sin(t + k), -36 + Math.floor(k / 4) * 7 + Math.cos(t * .8 + k)]; put(p, xz, .8);
        face(p, xz, hp); pose(p, { run: .3, phase: t * 7 + k }); tint(p, .75); });
      S.cones.forEach(c => c.visible = true);
    } else {
      const dp = [-37.4, -20]; put(S.dani, dp, .8, .1); face(S.dani, dp, [0, -20]); pose(S.dani, { sit: 1, mood: .2 }); tint(S.dani, .6);
      ring(S.nico, t, true);
      S.team.filter(p => p !== S.nico && p !== S.dani).forEach((p, k) => { const xz = [-22 + (k % 4) * 9 + 2 * Math.sin(t * .6 + k), -30 + Math.floor(k / 4) * 10]; put(p, xz, .8);
        face(p, xz, [0, -45]); pose(p, { run: .4, phase: t * 7 + k }); tint(p, .75); });
      S.reds.forEach((p, k) => { const xz = [-20 + k * 7 + 2 * Math.cos(t * .5 + k), -38 + (k % 2) * 4]; put(p, xz, .8); face(p, xz, [0, -10]); pose(p, { run: .4, phase: t * 7 + k }); tint(p, .6); });
      const tp = [-36.0, -22.0]; put(S.toni, tp, 1); face(S.toni, tp, [-10, -32]); pose(S.toni, { hold: 1, mood: .1 }); tint(S.toni, .45);
      S.ball.visible = true; S.ball.position.set(-8 + 3 * Math.sin(t * .7), .23, -33);
    }
  }

  function referee(t) {                                                    // el siguiente: el árbitro de dieciséis años
    const T = S.T; light('day');
    const u = (t - T.SIG) * .7; const rp = [Math.sin(u) * .5, Math.cos(u) * .25]; put(S.ref, rp, .82); face(S.ref, rp, [2.5, 3]);
    pose(S.ref, { mood: -.05, look: .45 * Math.sin(t * 1.2) }); tint(S.ref, 0); ring(S.ref, t, true);
    S.ball.visible = true; S.ball.position.set(rp[0] - .5, .23, rp[1] + .3);
    [[S.leo, [-4, -5]], [S.bruno, [3, 6]], [S.reds[0], [-3, 6]], [S.reds[1], [5, -3]]].forEach(([p, xz]) => { put(p, xz, .8); face(p, xz, rp); pose(p, { mood: .1 }); tint(p, .75); });
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; hideAll();
    if (t < T.JUE) solo(t);
    else if (t < T.ESG) rondo(t);
    else if (t < T.MSG) benchHurt(t);
    else if (t < T.PRIM) dusk(t);
    else if (t < T.TRES) training(t);
    else if (t < T.TARDE) charla(t, 'cuenta');
    else if (t < T.JUE2) call(t);
    else if (t < T.SAB) benchTask(t, false);
    else if (t < T.DESC) benchTask(t, true);
    else if (t < T.LECCION) charla(t, 'descanso');
    else if (t < T.SIG) charla(t, 'leccion');
    else if (t < T.PREG) referee(t);
    else solo(t);
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
