// «Once conos» en 3D: la historia de Toni (míster inventado), contada como los vídeos de historias de TikTok.
// Empieza en el peor momento (vestuario, 0-5 al descanso) y vuelve a «cinco días antes».
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen, se ataca hacia z = -52.5.
(function () {
  const { ease, lerp, clamp } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RED = 0xc8282e, RED_S = 0xf0f0f0, TONI = 0x34508a;
  let S;
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    // ---------- vestuario (lejos del campo)
    const room = makeDressingRoom(ctx => { ctx.textAlign = 'center'; ctx.font = 'bold 130px Arial'; ctx.fillText('25-0', 256, 135); ctx.fillStyle = '#c02828'; ctx.font = 'bold 64px Arial'; ctx.fillText('vs ¿?', 256, 220); });
    room.position.set(300, 0, 0); scene.add(room); S.room = room;
    const RX = 300;
    S.roomKids = [];
    const seats = [[-4.6, -2], [-4.6, -.6], [-4.6, .9], [4.6, -2], [4.6, -.6], [4.6, .9], [-2.4, -3.1], [-1, -3.1], [.6, -3.1], [2, -3.1]];
    seats.forEach(([x, z], i) => { const k = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, skin: i, hair: i + 1, num: i + 2 });
      k.position.set(RX + x, 0, z); k.rotation.y = x < -3 ? Math.PI / 2 : x > 3 ? -Math.PI / 2 : 0; scene.add(k); S.roomKids.push(k); });
    S.toniRoom = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true });
    S.toniRoom.position.set(RX, 0, 1.2); S.toniRoom.rotation.y = Math.PI; scene.add(S.toniRoom);
    S.roomCone = makeCone(1.6); S.roomCone.position.set(RX + .2, 0, -.6); scene.add(S.roomCone);
    // ---------- campo
    const pitch = makePitch(); scene.add(pitch); S.pitch = pitch;
    const stand = makeStand(18); stand.position.set(-43, 0, 5); stand.rotation.y = Math.PI / 2; scene.add(stand); S.stand = stand;
    S.ball = makeBall(); scene.add(S.ball);
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni);
    // estaciones de conos del entrenamiento (lunes a miércoles)
    S.slalom = [...Array(6)].map((_, i) => [-10, 8 - i * 2.2]);
    S.square = [[8, 4], [14, 4], [14, -2], [8, -2]];
    S.pcone = [2, -14];
    S.stations = [];
    for (const [x, z] of [...S.slalom, ...S.square, S.pcone]) { const c = makeCone(); c.position.set(x, 0, z); scene.add(c); S.stations.push(c); }
    // conos «rival» (jueves) y chavales rivales (sábado) en las mismas posiciones
    S.F = [[0, -51.5], [-9, -40], [-3, -42], [3, -42], [9, -40], [-9, -28], [-3.5, -30], [3.5, -30], [9, -28], [-3.5, -17], [3.5, -18]];
    S.rcones = S.F.map(([x, z]) => { const c = makeCone(2.2); c.position.set(x, 0, z); scene.add(c); return c; });
    S.reds = S.F.map(([x, z], i) => { const k = makePerson({ kid: true, shirt: i ? RED : 0x222226, shorts: RED_S, socks: i ? RED : 0x222226, skin: i + 2, hair: i, num: i + 1 }); k.position.set(x, 0, z); scene.add(k); return k; });
    S.blues = [[0, 30], [-9, 12], [-3, 14], [3, 14], [9, 12], [-8, 0], [-2.5, -2], [3.5, 0], [8, -4], [-3.5, -8], [1.5, -6]].map(([x, z], i) => {
      const k = makePerson({ kid: true, shirt: i ? BLUE : 0xe8c020, shorts: BLUE_S, socks: i ? BLUE : 0xe8c020, skin: i, hair: i + 2, num: i + 1 }); k.position.set(x, 0, z); k.userData.base = [x, z]; scene.add(k); return k; });
    // jugadores del entrenamiento
    S.k1 = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, skin: 1, hair: 0, num: 10 }); scene.add(S.k1);
    S.k2 = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, skin: 2, hair: 3, num: 7 }); scene.add(S.k2);
    S.k3 = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, skin: 0, hair: 1, num: 8 }); scene.add(S.k3);
    S.def = makePerson({ kid: true, shirt: RED, shorts: RED_S, socks: RED, skin: 4, hair: 2, num: 4 }); scene.add(S.def);
    S.bag = makeBag(); S.bag.position.set(-3, 0, 6); scene.add(S.bag);
    // cámara: un solo guion de planos para todo el vídeo
    const R = RX;
    S.keys = [
      [0, [R + 3.0, 2.4, 3.1], [R - .8, .7, -1.2], 66], [T.RARO - .05, [R + 2.4, 2.1, 2.6], [R - .8, .7, -1.2], 62],
      [T.RARO, [R + .25, 1.62, -.25], [R, 1.72, 1.2], 34], [T.QUIEN - .05, [R + .2, 1.64, -.05], [R, 1.72, 1.2], 30],
      [T.QUIEN, [R + 2.4, 1.95, .2], [R + 2.4, 1.95, -3.5], 54], [T.ANTES + .4, [R + 2.4, 1.95, -.6], [R + 2.4, 1.95, -3.5], 38],
      [T.ANTES + .4, [-30, 30, 55], [0, 0, 0], 56], [T.LUN, [-12, 6, 20], [-6, 1, 6], 56],
      [T.LUN, [-10.5, 1.0, 13], [-10, .6, 4], 56], [T.MAR, [-10.5, 1.0, 1], [-10, .5, -8], 56],
      [T.MAR, [16, 1.8, 6.5], [11, .7, 1], 58], [T.MIE, [16.5, 1.8, 6], [11, .7, 1], 56],
      [T.MIE, [-2.2, 2.3, -3.5], [2.5, .4, -15], 56], [T.NIUN, [-2, 2.2, -4.5], [2.5, .4, -15], 54],
      [T.NIUN, [-5.5, 1.6, 5.2], [-6, 1.55, 8], 34], [T.JUE, [-5.3, 1.6, 5.6], [-6, 1.55, 8], 32],
      [T.JUE, [0, 6.5, 4], [0, 0, -24], 60], [T.NOP, [0, 5.5, -2], [0, 0, -28], 60],
      [T.NOP, [-8.6, .9, -24], [-5, .6, -32], 54], [T.GK, [-8, 1.0, -27], [-5, .6, -34], 54],
      [T.GK, [5, 1.3, -43], [0, .6, -52], 58], [T.V25, [4.4, 1.2, -44.5], [0, .6, -52], 54],
      [T.V25, [-5.6, 1.6, 5.0], [-6, 1.55, 8], 32], [T.COMO, [-5.6, 1.6, 5.2], [-6, 1.55, 8], 30],
      [T.COMO, [0, 10, 30], [0, 0, 0], 64], [T.SAB, [0, 85, 70], [0, 0, -5], 64],
      [T.SAB, [0, 12, 26], [0, 0, -18], 60], [T.APR, [0, 9, 4], [0, 0, -20], 60],
      [T.APR, [6, 3.2, -6], [0, .8, -16], 56], [T.NOSABE, [5, 3, -8], [0, .8, -16], 54],
      [T.NOSABE, [-.2, 1.4, -19.8], [-.2, 1.0, -15], 50], [T.GESTO, [-.2, 1.35, -19.2], [-.2, 1.0, -15], 46],
      [T.GESTO, [R - 3.0, 1.2, -1.5], [R - 4.6, .9, -.6], 54], [T.PENSAR, [R - 2.8, 1.2, -1.4], [R - 4.6, .9, -.6], 36],
      [T.PENSAR, [R + .9, .6, .9], [R + .2, .35, -.6], 54], [T.LUNSIG, [R + .7, .7, .5], [R + .2, .35, -.6], 34],
      [T.LUNSIG, [-1.5, 1.8, 10.5], [-4, .9, 6.6], 54], [T.DOS, [-1.2, 2.0, 11.2], [-4, .9, 6.6], 54],
      [T.DOS, [1, 4.5, -21], [0, .5, -44], 58], [T.PREG, [1, 4, -24], [0, .5, -44], 56],
      [T.PREG, [-.6, 1.55, -40.5], [0, 1.45, -43], 36], [T.END + 4, [-.4, 1.55, -41.4], [0, 1.45, -43], 30],
    ];
  };

  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === 'room') { sun.intensity = 0; hemi.intensity = .55; hemi.color.set(0xfff4e0); r.toneMappingExposure = 1.1; scene.background = new THREE.Color(0x101418); scene.fog = null; }
    else if (mode === 'dusk') { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 14, -30); hemi.intensity = .75; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0;
      if (S.sky !== 'dusk') { setSky(scene, '#2a3a6a', '#f2a060'); S.sky = 'dusk'; } }
    else { sun.intensity = 1.7; sun.color.set(0xfff2dc); sun.position.set(-30, 40, 25); hemi.intensity = .6; hemi.color.set(0xd8e8ff); r.toneMappingExposure = .92;
      if (S.sky !== 'day') { setSky(scene, '#4a8ad8', '#cfe6ff'); S.sky = 'day'; } }
    if (mode === 'room') S.sky = 'room';
  }
  const place = (o, x, z, vis = true) => { o.position.x = x; o.position.z = z; o.visible = vis; };
  const hideAll = () => { S.ball.position.y = .11; [S.k1, S.k2, S.k3, S.def, S.toni, S.ball, S.bag].forEach(o => o.visible = false); S.reds.forEach(o => o.visible = false); S.blues.forEach(o => o.visible = false);
    S.rcones.forEach(o => o.visible = false); S.stations.forEach(o => o.visible = false); };

  window.renderAt = function (t) {
    const T = S.T; hideAll();
    const ph = t * 11;
    if (t < T.ANTES + .4 || (t >= T.GESTO && t < T.LUNSIG)) {                       // ---------- VESTUARIO
      light('room');
      S.roomKids.forEach((k, i) => pose(k, { sit: true, headDown: .8 + .2 * Math.sin(t * .7 + i), mood: -1 }));
      pose(S.toniRoom, { hold: 1, mood: -1, headDown: t < T.RARO ? .1 : .25, look: Math.sin(t * .5) * .15 });
      S.roomCone.visible = t >= T.PENSAR;
    } else {
      light(t >= T.SAB && t < T.GESTO ? 'day' : 'dusk');
      S.stand.visible = t >= T.SAB && t < T.GESTO;
      if (t < T.JUE) {                                                               // ---------- SEMANA (lunes a miércoles)
        S.stations.forEach(c => c.visible = true);
        // Toni entra al campo con la bolsa de conos y se queda mirando
        const tp = track([[T.ANTES + .4, [-14, 24]], [T.LUN, [-6, 8]]], t); place(S.toni, tp[0], tp[1]); S.toni.rotation.y = t < T.LUN ? Math.PI * .85 : Math.PI;
        pose(S.toni, { walk: t < T.LUN ? 1 : 0, phase: t * 7, hold: 1, mood: t >= T.NIUN ? 1 : .3, clap: t >= T.NIUN ? t : 0 });
        // lunes: eslalon
        const sl = u => { const z = 10 - 14 * u; return [-10 + 1.1 * Math.sin((10 - z) / 2.2 * Math.PI), z]; };
        const lu = clamp((t - T.LUN) / Math.max(1, T.MAR - T.LUN - .2));
        const a = sl(lu), a0 = sl(Math.max(0, lu - .02)); place(S.k1, a[0], a[1]); face(S.k1, a0, a); pose(S.k1, { run: t >= T.LUN && t < T.MAR ? .8 : 0, phase: ph, mood: .5 });
        place(S.ball, a[0] + .25 * Math.sin(S.k1.rotation.y), a[1] + .25 * Math.cos(S.k1.rotation.y)); S.ball.position.y = .11; S.ball.rotation.x = -t * 8;
        // martes: de cono a cono
        const mu = clamp((t - T.MAR) / Math.max(1, T.MIE - T.MAR - .2)) * 3.999; const i = Math.floor(mu), f = ease(mu - i);
        const P0 = S.square[i % 4], P1 = S.square[(i + 1) % 4]; const b = [lerp(P0[0], P1[0], f), lerp(P0[1], P1[1], f)];
        place(S.k2, b[0], b[1]); face(S.k2, P0, P1); pose(S.k2, { run: t >= T.MAR && t < T.MIE ? .95 : 0, phase: ph * 1.2, mood: .4 });
        // miércoles: pase a la espalda del cono
        place(S.k3, -1, -9); S.k3.rotation.y = Math.PI * .92; const kick = clamp((t - T.MIE - .6) / .3);
        pose(S.k3, { kick: t >= T.MIE ? kick * (1 - clamp((t - T.MIE - 1.0) / .3)) : 0, mood: .4 });
        if (t >= T.MIE) {
          const rp = track([[T.MIE, [6, -10]], [T.MIE + 1.6, [4, -18]]], t); place(S.k1, rp[0], rp[1]); S.k1.rotation.y = Math.PI * 1.1; pose(S.k1, { run: t < T.MIE + 1.6 ? .9 : 0, phase: ph, mood: .5 });
          const bp = t < T.MIE + .9 ? [-.8, -9.5] : track([[T.MIE + .9, [-.8, -9.5]], [T.MIE + 1.8, [4, -18.3]]], t); place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 10;
        }
        S.toni.visible = t >= T.ANTES + .4;
      } else if (t < T.V25) {                                                        // ---------- JUEVES: partidillo contra once conos
        S.rcones.forEach(c => { c.visible = true; c.scale.setScalar(1); });
        S.blues.forEach((k, i) => { k.visible = true; const [x, z] = k.userData.base; place(k, x, z - 14 - 6 * ease((t - T.JUE) / 3)); k.rotation.y = Math.PI; pose(k, { run: .25, phase: ph + i, mood: .6 }); });
        const run = u => track([[T.JUE + .2, [-5, -8]], [T.NOP, [-5, -16]], [T.NOP + 1.0, [-4.5, -24]], [T.GK - .2, [-3.5, -32]], [T.GK + .8, [-1, -42]], [T.GK + 1.1, [-.5, -44]]], u);
        const p = run(t), p0 = run(t - .05); const kb = S.blues[9]; place(kb, p[0], p[1]); face(kb, p0, p); pose(kb, { run: W_speed(run, t) > .5 ? .9 : 0, phase: ph, mood: .8, kick: t > T.GK + .9 ? clamp((t - T.GK - .9) / .2) : 0 });
        if (t < T.GK + 1.05) place(S.ball, p[0] + .25 * Math.sin(kb.rotation.y), p[1] + .25 * Math.cos(kb.rotation.y));
        else { const u = ease((t - T.GK - 1.05) / .6); place(S.ball, lerp(-.4, 1.8, u), lerp(-44.5, -53.3, u)); S.ball.position.y = .11 + .5 * Math.sin(u * Math.PI) * .6; }
        S.ball.rotation.x = -t * 9;
      } else if (t < T.COMO) {                                                       // ---------- «Gran semana de trabajo»
        S.stations.forEach(c => c.visible = true);
        place(S.toni, -6, 8); S.toni.rotation.y = Math.PI; pose(S.toni, { clap: t, mood: 1 });
      } else if (t < T.SAB) {                                                        // ---------- «muchísimos equipos todavía entrenan así»: plano cenital
        S.stations.forEach(c => c.visible = true); S.rcones.forEach(c => { c.visible = true; c.scale.setScalar(1); });
        place(S.toni, -6, 8); pose(S.toni, { clap: t, mood: 1 });
        [S.k1, S.k2, S.k3].forEach((k, i) => { const a = t * .8 + i * 2; place(k, -10 + 18 * i * .5 + 3 * Math.cos(a), -2 * i + 3 * Math.sin(a)); k.rotation.y = -a; pose(k, { run: .8, phase: ph + i }); });
      } else if (t < T.GESTO) {                                                      // ---------- SÁBADO: el rival no es un cono
        const pop = ease((t - T.SAB - .6) / .9);
        S.rcones.forEach(c => { c.visible = pop < 1; c.scale.setScalar((1 - pop) + .001); });
        S.blues.forEach((k, i) => { k.visible = true; const [x, z] = k.userData.base; place(k, x, z - 4); k.rotation.y = Math.PI; pose(k, { mood: i === 9 && t > T.APR ? -1 : 0, look: i === 9 && t > T.NOSABE ? Math.sin(t * 3) * .6 : 0 }); });
        const press = { 9: [-.9, -13.9], 10: [.8, -14.1], 6: [-1.4, -15.7], 7: [1.1, -15.9] };
        S.reds.forEach((k, i) => { k.visible = pop > 0; const base = S.F[i]; const tgt = press[i] || [base[0] * .8, base[1] + 3];
          const p = track([[T.APR - .2, base], [T.APR + 1.2, tgt]], t); place(k, p[0], p[1]); k.scale.setScalar(.78 * Math.max(.001, pop));
          face(k, p, [-.2, -15]); pose(k, { run: t > T.APR - .2 && t < T.APR + 1.2 ? .9 : .1, phase: ph + i, mood: .5 }); });
        const kb = S.blues[9]; place(kb, -.2, -15); kb.rotation.y = Math.PI;
        const st = t > T.APR + 1.4; if (!st) place(S.ball, -.2, -15.3); else { const u = ease((t - T.APR - 1.4) / .5); place(S.ball, lerp(-.2, 2, u), lerp(-15.3, -13, u)); }
        place(S.toni, 36, -10, true); S.toni.rotation.y = -Math.PI / 2; pose(S.toni, { handsHead: t > T.NOSABE ? 1 : 0, mood: -1 });
      } else {                                                                       // ---------- LUNES SIGUIENTE y el 2 contra 1
        if (t < T.DOS) {
          const n = S.stations.length; const gone = Math.floor(clamp((t - T.LUNSIG - .4) / Math.max(1, T.DOS - T.LUNSIG - .8)) * n);
          S.stations.forEach((c, i) => c.visible = i >= gone);
          S.bag.visible = true; place(S.toni, -4, 6.6); S.toni.rotation.y = Math.PI * .7; pose(S.toni, { headDown: .6, mood: .2, hold: 1 });
        } else {
          // 2 contra 1 a portería
          const A = u => track([[T.DOS, [-3, -30]], [T.DOS + 1.6, [-2, -38]]], u);
          const rep2 = t >= T.SI + 1.4;                                              // segunda vez: no le cierra → encara
          const p = A(rep2 ? t - (T.SI + 1.4) + T.DOS : t);
          place(S.k1, p[0], p[1]); S.k1.rotation.y = Math.PI; pose(S.k1, { run: .8, phase: ph, mood: .6 });
          place(S.k2, 3.5, lerp(-30, -38, ease(((rep2 ? t - (T.SI + 1.4) + T.DOS : t) - T.DOS) / 1.6))); S.k2.rotation.y = Math.PI; pose(S.k2, { run: .8, phase: ph + 1, mood: .6 });
          const dz = rep2 ? [3, -41] : track([[T.DOS + .4, [2, -44]], [T.DOS + 1.6, [-1.4, -39.4]]], t);
          place(S.def, dz[0], dz[1]); face(S.def, dz, [p[0], p[1]]); pose(S.def, { run: .6, phase: ph, mood: .3 });
          const gk = S.reds[0]; gk.visible = true; gk.scale.setScalar(.78); place(gk, 0, -51.5); gk.rotation.y = 0; pose(gk, { mood: 0 });
          let bp;
          if (!rep2) { const t1 = T.DOS + 1.7; bp = t < t1 ? [p[0] + .1, p[1] - .3] : t < t1 + .5 ? track([[t1, [p[0], p[1] - .3]], [t1 + .5, [3.5, -38.5]]], t) : track([[t1 + .5, [3.5, -38.5]], [t1 + 1.1, [2.5, -53]]], t); }
          else { const t1 = T.SI + 1.4 + 1.7; bp = t < t1 ? [p[0] + .1, p[1] - .3] : track([[t1, [p[0], p[1] - .3]], [t1 + .7, [-2.4, -53]]], t); }
          place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 9;
        }
        if (t >= T.PREG) { [S.k1, S.k2, S.def].forEach(o => o.visible = false); S.reds[0].visible = false; S.ball.visible = false;
          place(S.toni, 0, -43); S.toni.rotation.y = 0; pose(S.toni, { hold: 1, mood: .3, look: 0 }); }
      }
    }
    S.ball.position.y = Math.max(S.ball.position.y, .11);
    camAt(S.cam, S.keys, t);
    S.r.render(S.scene, S.cam);
  };
  function W_speed(fn, t) { return speed(fn, t); }
})();
