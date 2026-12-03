// «Cada nivel de entrenador de fútbol base» (Míster Toni, 3D). Formato POV por niveles (referencia de Miguel: MUNDO POV).
// Cinco entrenadores en fila (gancho y cierre) y una escena por nivel. T = tiempos de la voz (los calcula render.py).
// Campo: centro en el origen; se ataca hacia z = -52.5.
(function () {
  const { ease, lerp, clamp } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RED = 0xc8282e, RED_S = 0xf0f0f0, TONI = 0x34508a;
  let S;
  const place = (o, x, z, vis = true) => { o.position.x = x; o.position.z = z; o.visible = vis; };
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    const pitch = makePitch(); scene.add(pitch);
    const stand = makeStand(16); stand.position.set(-43, 0, -14); stand.rotation.y = Math.PI / 2; scene.add(stand); S.stand = stand;
    // los cinco entrenadores (gancho y cierre): fila en el centro del campo, mirando a cámara (+z)
    S.coaches = [
      makePerson({ shirt: 0x6f8f4f, shorts: 0x34445e, tracksuit: true, skin: 1, hair: 3 }),                 // 1 · el padre (polo y vaqueros)
      makePerson({ shirt: 0xd04020, shorts: 0x1a1a1a, tracksuit: true, skin: 0, hair: 2, cap: 0xd04020 }),  // 2 · el de los conos
      makePerson({ shirt: 0xf2f2f2, shorts: 0x2a2a30, tracksuit: true, skin: 4, hair: 1, clipboard: true }),// 3 · el de la pizarra
      makePerson({ shirt: 0x1c1c22, shorts: 0x1c1c22, tracksuit: true, skin: 2, hair: 0 }),                 // 4 · el que grita
      makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }),        // 5 · Toni
    ];
    S.coaches.forEach(c => scene.add(c));
    S.dad = makePerson({ shirt: 0x6f8f4f, shorts: 0x34445e, tracksuit: true, skin: 1, hair: 3 }); scene.add(S.dad);
    S.conesGuy = makePerson({ shirt: 0xd04020, shorts: 0x1a1a1a, tracksuit: true, skin: 0, hair: 2, cap: 0xd04020 }); scene.add(S.conesGuy);
    S.shout = makePerson({ shirt: 0x1c1c22, shorts: 0x1c1c22, tracksuit: true, skin: 0, hair: 0 }); scene.add(S.shout);
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni);
    S.blues = [...Array(8)].map((_, i) => { const k = makePerson({ kid: true, shirt: i ? BLUE : 0xe8c020, shorts: BLUE_S, socks: i ? BLUE : 0xe8c020, skin: i, hair: i + 2, num: i + 2 }); scene.add(k); return k; });
    S.reds = [...Array(6)].map((_, i) => { const k = makePerson({ kid: true, shirt: i ? RED : 0x222226, shorts: RED_S, socks: i ? RED : 0x222226, skin: i + 2, hair: i, num: i + 1 }); scene.add(k); return k; });
    S.ball = makeBall(); scene.add(S.ball);
    S.cones = [];
    for (let i = 0; i < 12; i++) { const c = makeCone(1.3); scene.add(c); S.cones.push(c); }
    S.lap = [[-9, -4], [9, -4], [9, -22], [-9, -22]];                                    // vueltas al cuadrado de conos
    S.lap.forEach((p, i) => { place(S.cones[i], p[0], p[1]); });
    for (let i = 4; i < 12; i++) { const k = i - 4; const p = S.lap[Math.floor(k / 2)], q = S.lap[(Math.floor(k / 2) + 1) % 4]; place(S.cones[i], lerp(p[0], q[0], (k % 2 + 1) / 3), lerp(p[1], q[1], (k % 2 + 1) / 3)); }
    // vestuario con la pizarra del 4-3-3
    const room = makeDressingRoom(ctx => {
      ctx.fillStyle = '#2a4aa0'; ctx.font = 'bold 46px Arial'; ctx.textAlign = 'left'; ctx.fillText('4-3-3', 22, 56);
      const dots = [[60, 128], [180, 98], [180, 158], [180, 218], [180, 38], [300, 68], [300, 128], [300, 188], [430, 58], [430, 128], [430, 198]];
      dots.forEach(([x, y], i) => { ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fillStyle = '#2a4aa0'; ctx.fill(); });
      ctx.strokeStyle = '#c02828'; ctx.lineWidth = 6; for (const [a, b] of [[[180, 98], [300, 68]], [[300, 128], [430, 128]], [[180, 218], [430, 198]], [[300, 188], [430, 58]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
    });
    room.position.set(300, 0, 0); scene.add(room); S.room = room;
    S.roomKids = [[-1.9, -.4], [-.7, -.2], [.5, -.2], [1.7, -.4], [-1.3, .9], [.1, 1.0], [1.3, .9]].map(([x, z], i) => {
      const k = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, skin: i, hair: i + 1, num: i + 3 }); k.position.set(300 + x + 2.4, 0, z - .6); k.rotation.y = Math.PI; scene.add(k); return k; });
    S.board = makePerson({ shirt: 0xf2f2f2, shorts: 0x2a2a30, tracksuit: true, skin: 4, hair: 1, clipboard: true }); S.board.position.set(300 + 1.2, 0, -2.9); S.board.rotation.y = .5; scene.add(S.board);
    const R = 300;
    // cámara
    S.keys = [
      [0, [0, 1.4, 15.5], [0, 1.05, 0], 40], [T.N1 - .05, [0, 1.35, 13.5], [0, 1.05, 0], 40],                                   // los cinco
      [T.N1, [-12, 1.8, -3], [-1, 1.0, -8], 56], [T.TODOS, [-11, 1.8, -3.5], [-1, .9, -9], 56],                                       // el padre y el enjambre
      [T.TODOS, [5, 3.2, -2], [0, .5, -11], 54], [T.N2 - .05, [4.5, 3.0, -3], [0, .5, -11], 52],
      [T.N2, [0, 10, 4], [0, 0, -13], 58], [T.VUELTAS, [0, 9, 2], [0, 0, -13], 58],                                          // las vueltas a los conos
      [T.VUELTAS, [-1.8, 1.3, -8.6], [-.3, .9, -12.8], 42], [T.N3 - .05, [-1.6, 1.3, -9.0], [-.3, .9, -12.8], 38],          // «…y ni un balón»
      [T.N3, [R + 2.4, 1.3, 2.4], [R + 1.8, 1.6, -3.4], 56], [T.CUATRO, [R + 2.4, 1.3, 1.8], [R + 1.8, 1.6, -3.4], 50],         // vestuario: la pizarra
      [T.CUATRO, [R + 2.4, 1.35, -2.6], [R + 2.4, .7, .6], 52], [T.N4 - .05, [R + 2.4, 1.3, -2.3], [R + 2.4, .7, .6], 46],        // las caras de los niños
      [T.N4, [-28.6, 1.8, -10.6], [-32, 1.65, -11.5], 40], [T.NADIE, [-29, 1.8, -10.8], [-32, 1.65, -11.5], 34],                    // el que grita
      [T.NADIE, [-36, 5, -4], [-10, .5, -16], 54], [T.N5 - .05, [-36, 5, -6], [-10, .5, -18], 54],                              // nadie le oye
      [T.N5, [3.2, 1.6, -33.4], [.5, 1.45, -36.5], 36], [T.BALON, [3.0, 1.6, -33.8], [.5, 1.45, -36.5], 32],                          // Toni
      [T.BALON, [5, 3.6, -35], [0, .4, -45], 52], [T.SAB, [4.5, 3.4, -36.5], [0, .4, -46], 50],                                         // la tarea: 2 contra 1
      [T.SAB, [-14, 9, -10], [0, .5, -30], 58], [T.PORQUE, [-12, 7, -14], [0, .5, -34], 56],                                    // el sábado
      [T.PORQUE, [-28.6, 1.6, -18.6], [-31.5, 1.5, -21], 38], [T.PREG, [-28.9, 1.6, -19.2], [-31.5, 1.5, -21], 30],            // Toni, tranquilo
      [T.PREG, [0, 1.4, 15.5], [0, 1.05, 0], 40], [T.END + 4, [0, 1.35, 13], [0, 1.05, 0], 40],                                 // los cinco otra vez
    ];
  };
  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    if (mode === 'room') { sun.intensity = 0; hemi.intensity = .55; hemi.color.set(0xfff4e0); r.toneMappingExposure = 1.1; scene.background = new THREE.Color(0x101418); scene.fog = null; }
    else if (mode === 'dusk') { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 14, -30); hemi.intensity = .75; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#2a3a6a', '#f2a060'); }
    else { sun.intensity = 1.7; sun.color.set(0xfff2dc); sun.position.set(-30, 40, 25); hemi.intensity = .6; hemi.color.set(0xd8e8ff); r.toneMappingExposure = .92; setSky(scene, '#4a8ad8', '#cfe6ff'); }
  }
  const hideAll = () => {
    [...S.coaches, S.dad, S.conesGuy, S.shout, S.toni, S.ball, ...S.blues, ...S.reds, ...S.cones].forEach(o => o.visible = false);
    S.stand.visible = false; S.ball.position.y = .11;
  };
  const kids = (arr, n) => arr.slice(0, n).forEach(k => { k.visible = true; k.scale.setScalar(.78); });

  window.renderAt = function (t) {
    const T = S.T; hideAll(); const ph = t * 11;
    if (t < T.N1 || t >= T.PREG) {                                           // ---------- LOS CINCO EN FILA
      light('day');
      S.coaches.forEach((c, i) => { place(c, -2.4 + i * 1.2, 0); c.rotation.y = 0;
        const q = [{ mood: .4, look: .3 }, { mood: .2, clap: t * .6 }, { hold: 1, mood: 0 }, { armsUp: .6 + .3 * Math.sin(t * 6), mood: -1 }, { hold: 1, mood: .8 }][i];
        pose(c, q); });
    } else if (t < T.N2) {                                                   // ---------- NIVEL 1: el padre y «¡todos a por el balón!»
      light('day');
      const bp = [Math.sin(t * 1.3) * 5, -11 + Math.cos(t * .9) * 4]; place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
      kids(S.blues, 8); kids(S.reds, 6);
      [...S.blues, ...S.reds].forEach((k, i) => { const a = i * 2.39 + t * 1.7, r = 1.0 + (i % 4) * .45; const p = [bp[0] + r * Math.cos(a), bp[1] + r * Math.sin(a)];
        place(k, p[0], p[1]); face(k, p, bp); pose(k, { run: .9, phase: ph + i, mood: .3 }); });
      place(S.dad, -3, -6); face(S.dad, [-3, -6], bp); pose(S.dad, t >= T.TODOS ? { armsUp: .8 + .2 * Math.sin(t * 9), mood: 1 } : { mood: .5, clap: t });
    } else if (t < T.N3) {                                                   // ---------- NIVEL 2: vueltas a los conos, sin balón
      light('dusk');
      S.cones.forEach(c => c.visible = true);
      const per = u => { u = ((u % 1) + 1) % 1; const s = u * 4, i = Math.floor(s), f = s - i; const p = S.lap[i], q = S.lap[(i + 1) % 4]; return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; };
      kids(S.blues, 8);
      S.blues.forEach((k, i) => { const u = t * .045 + i * .031; const p = per(u), p0 = per(u - .002); place(k, p[0] * 1.08, p[1] + (p[1] < -13 ? -.6 : .6)); face(k, p0, p); pose(k, { run: .7, phase: ph + i, mood: t > T.VUELTAS ? -.6 : 0 }); });
      place(S.conesGuy, 0, -13); S.conesGuy.rotation.y = Math.sin(t * .8) * 1.2; pose(S.conesGuy, { hold: 0, clap: t, mood: .6 });
      place(S.ball, -.4, -12.9); S.ball.position.y = .11;                    // el balón, quieto a sus pies
    } else if (t < T.N4) {                                                   // ---------- NIVEL 3: el 4-3-3 en la pizarra a niños de 8 años
      light('room');
      S.roomKids.forEach((k, i) => pose(k, { sit: true, look: t > T.CUATRO ? Math.sin(t * 2 + i * 1.7) * .7 : 0, headDown: t > T.CUATRO ? (i % 3 === 0 ? .9 : 0) : 0, mood: t > T.CUATRO ? -.6 : 0 }));
      pose(S.board, { armsUp: .55, mood: .7, look: Math.sin(t * 1.5) * .3 });
    } else if (t < T.N5) {                                                   // ---------- NIVEL 4: el que grita desde la banda
      light('day'); S.stand.visible = true;
      kids(S.blues, 6); kids(S.reds, 6);
      const bp = [Math.sin(t * .7) * 9 - 6, -16 + Math.cos(t * .5) * 8]; place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
      S.blues.slice(0, 6).forEach((k, i) => { const p = [bp[0] + Math.cos(i * 1.05 + t * .3) * (3 + i * 1.6), bp[1] + Math.sin(i * 1.05) * (3 + i)]; place(k, p[0], p[1]); face(k, p, bp); pose(k, { run: .6, phase: ph + i }); });
      S.reds.forEach((k, i) => { const p = [bp[0] + Math.cos(i * 1.3 + 2) * (2.5 + i * 1.4), bp[1] + Math.sin(i * 1.3 + 2) * (2.5 + i)]; place(k, p[0], p[1]); face(k, p, bp); pose(k, { run: .6, phase: ph + i + 3 }); });
      place(S.shout, -32, -11.5); S.shout.rotation.y = Math.PI / 2 + .3 * Math.sin(t * 1.3);
      pose(S.shout, { armsUp: t < T.TODA ? .7 + .3 * Math.sin(t * 8) : 0, handsHead: t >= T.NADIE ? .9 : 0, mood: t >= T.NADIE ? -1 : .6, look: Math.sin(t * 4) * .2 });
      if (t >= T.TODA && t < T.NADIE) pose(S.shout, { armsUp: .9 + .1 * Math.sin(t * 11), mood: .6 });
    } else if (t < T.SAB) {                                                  // ---------- NIVEL 5: Toni y la tarea (balón, rival y decisión)
      light('dusk');
      place(S.toni, .5, -36.5); S.toni.rotation.y = t < T.BALON ? .7 : Math.PI; pose(S.toni, { hold: 1, mood: .6, look: t < T.BALON ? .2 : 0 });
      const k1 = S.blues[1], k2 = S.blues[2], df = S.reds[1], gk = S.reds[0]; [k1, k2, df, gk].forEach(k => { k.visible = true; k.scale.setScalar(.78); });
      const t0 = T.BALON; const u = t - t0;
      const A = track([[t0, [-3, -38]], [t0 + 1.6, [-2, -44]]], t); place(k1, A[0], A[1]); k1.rotation.y = Math.PI; pose(k1, { run: u > 0 && u < 1.6 ? .8 : 0, phase: ph, mood: .6 });
      const B = track([[t0, [3.5, -38]], [t0 + 1.8, [3.5, -45]]], t); place(k2, B[0], B[1]); k2.rotation.y = Math.PI; pose(k2, { run: u > 0 && u < 1.8 ? .8 : 0, phase: ph + 1, mood: .6, kick: u > 2.3 ? clamp((u - 2.3) / .2) : 0 });
      const D = track([[t0 + .3, [1, -49]], [t0 + 1.5, [-1.6, -45.4]]], t); place(df, D[0], D[1]); face(df, D, A); pose(df, { run: u > .3 && u < 1.5 ? .7 : 0, phase: ph });
      place(gk, 0, -51.5); gk.rotation.y = 0; pose(gk, {});
      let bp = [A[0] + .1, A[1] - .3];
      if (u > 1.7) bp = track([[t0 + 1.7, [A[0], A[1] - .3]], [t0 + 2.2, [3.5, -45.3]]], t);
      if (u > 2.4) bp = track([[t0 + 2.4, [3.5, -45.3]], [t0 + 3.0, [2.4, -53]]], t);
      place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 9;
    } else {                                                                 // ---------- EL SÁBADO: ni grita
      light('day'); S.stand.visible = true;
      kids(S.blues, 5); kids(S.reds, 5);
      const pts = [[-8, -26], [2, -30], [-4, -38], [5, -44], [1, -52.6]]; const u = clamp((t - T.SAB - .3) / 3.2) * 4; const i = Math.min(3, Math.floor(u)), f = ease(u - i);
      const bp = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 9;
      S.blues.slice(0, 5).forEach((k, j) => { const p = pts[j] || pts[0]; const q = [p[0], p[1] - 1.2 * ease((t - T.SAB) / 3)]; place(k, q[0], q[1]); face(k, q, bp); pose(k, { run: .4, phase: ph + j, mood: t > T.SAB + 3.6 ? 1 : .4, armsUp: t > T.SAB + 3.7 && j === 3 ? 1 : 0 }); });
      S.reds.slice(0, 5).forEach((k, j) => { const p = [pts[j + 0][0] + 2.5, pts[j][1] - 2]; place(k, p[0], p[1]); face(k, p, bp); pose(k, { run: .3, phase: ph + j + 2 }); });
      place(S.toni, -31.5, -21); S.toni.rotation.y = Math.PI / 2 + .25; pose(S.toni, { hold: 1, mood: t > T.SAB + 3.6 ? 1 : .5 });
    }
    S.ball.position.y = Math.max(S.ball.position.y, .11);
    camAt(S.cam, S.keys, t);
    S.r.render(S.scene, S.cam);
  };
})();
