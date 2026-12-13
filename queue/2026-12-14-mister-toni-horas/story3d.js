// «¿Cuántas horas trabaja el entrenador de tu hijo?» (Míster Toni, 3D). La semana que no se ve.
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen. Despacho de Toni (casa) en x = 150, z = 0.
(function () {
  const { ease, lerp, clamp, mat, basic, box } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RED = 0xc8282e, RED_S = 0xf0f0f0, TONI = 0x34508a;
  const OX = 150;                                                    // el despacho
  let S;
  const place = (o, x, z, vis = true) => { o.position.x = x; o.position.z = z; o.visible = vis; };
  const kid = (k, x, z, q, to) => { place(k, x, z); k.scale.setScalar(.8); if (to) face(k, [x, z], to); pose(k, q || {}); };

  // pantalla del portátil: la sesión (campo con conos y flechas) o la convocatoria (lista con dos fuera)
  function screenTex(kind) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
    if (kind === 'sesion') {
      x.fillStyle = '#2f7a3a'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#f2f2f2'; x.lineWidth = 4; x.strokeRect(20, 20, 472, 280);
      x.beginPath(); x.moveTo(256, 20); x.lineTo(256, 300); x.stroke();
      x.fillStyle = '#ff8a1e'; [[80, 80], [80, 240], [200, 160], [320, 80], [320, 240], [430, 160]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, b - 14); x.lineTo(a - 11, b + 9); x.lineTo(a + 11, b + 9); x.fill(); });
      x.strokeStyle = '#ffd400'; x.lineWidth = 6; x.beginPath(); x.moveTo(100, 160); x.quadraticCurveTo(200, 60, 300, 150); x.stroke();
      x.fillStyle = '#ffd400'; x.beginPath(); x.moveTo(310, 156); x.lineTo(290, 136); x.lineTo(286, 162); x.fill();
      x.fillStyle = '#ffffff'; x.font = 'bold 30px Arial'; x.fillText('TAREA 2 · 4 vs 4 + 2', 120, 290);
    } else {
      x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 512, 320); x.fillStyle = '#1f3a7a'; x.font = 'bold 34px Arial'; x.fillText('CONVOCATORIA · SÁBADO', 24, 46);
      x.font = 'bold 26px Arial';
      ['1. Dani', '2. Hugo', '3. Leo', '4. Marcos', '5. Iker', '6. Pablo', '7. Adri', '8. Teo', '9. Nico', '10. Álex'].forEach((n, i) => {
        const cx = i < 5 ? 30 : 270, cy = 96 + (i % 5) * 46; x.fillStyle = '#222'; x.fillText(n, cx, cy);
        if (i === 7 || i === 9) { x.strokeStyle = '#d22'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 4, cy - 9); x.lineTo(cx + 150, cy - 9); x.stroke(); }
      });
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  function makeOffice() {
    const g = new THREE.Group(); const Wd = 6, D = 5, Hh = 2.8;
    const room = new THREE.Mesh(new THREE.BoxGeometry(Wd, Hh, D), new THREE.MeshStandardMaterial({ color: 0x3a4658, side: THREE.BackSide, roughness: .95 }));
    room.position.y = Hh / 2; room.receiveShadow = true; g.add(room);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(Wd, D), mat(0x5a4636)); floor.rotation.x = -Math.PI / 2; floor.position.y = .01; floor.receiveShadow = true; g.add(floor);
    const wood = mat(0x7a5232);
    const top = box(1.7, .06, .8, wood); top.position.set(0, .75, -1.95); g.add(top);
    for (const sx of [-.8, .8]) { const l = box(.06, .75, .7, wood); l.position.set(sx, .375, -1.95); g.add(l); }
    const base = box(.62, .03, .42, mat(0x2a2c30)); base.position.set(0, .795, -1.85); g.add(base);       // portátil
    const lid = box(.62, .4, .03, mat(0x2a2c30)); lid.position.set(0, 1.0, -2.07); lid.rotation.x = -.12; g.add(lid);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.56, .35), new THREE.MeshBasicMaterial({ map: screenTex('sesion') }));
    scr.position.set(0, 1.0, -2.05); scr.rotation.x = -.12; g.add(scr); g.userData.scr = scr;
    g.userData.tex = { sesion: screenTex('sesion'), conv: screenTex('conv') };
    const mug = U.cyl(.045, .04, .1, mat(0xd8d8d8)); mug.position.set(.55, .83, -1.8); g.add(mug);
    const pad = box(.24, .01, .32, basic(0xf2f2ea)); pad.position.set(-.55, .79, -1.8); pad.rotation.y = .2; g.add(pad);
    const lamp = U.cyl(.03, .08, .45, mat(0x222222)); lamp.position.set(-.72, 1.0, -2.15); g.add(lamp);
    const shade = U.cyl(.05, .14, .14, basic(0xffe2a8)); shade.position.set(-.72, 1.25, -2.15); g.add(shade);
    const chair = box(.5, .08, .5, mat(0x1e2026)); chair.position.set(0, .46, -.95); g.add(chair);
    const back = box(.5, .6, .06, mat(0x1e2026)); back.position.set(0, .8, -.68); g.add(back);
    const shelf = box(1.4, .05, .3, wood); shelf.position.set(-2.2, 1.6, -2.3); g.add(shelf);
    for (let i = 0; i < 3; i++) { const bl = makeBall(); bl.scale.setScalar(1.3); bl.position.set(-2.6 + i * .4, 1.77, -2.3); g.add(bl); }
    const bag = makeBag(); bag.position.set(1.9, 0, -1.6); g.add(bag);
    for (let i = 0; i < 6; i++) { const c = makeCone(.8); c.position.set(2.2 + (i % 2) * .12, .02 + Math.floor(i / 2) * .06, .4); g.add(c); }
    // póster del equipo
    const pc = document.createElement('canvas'); pc.width = 256; pc.height = 320; const y = pc.getContext('2d');
    y.fillStyle = '#2460ce'; y.fillRect(0, 0, 256, 320); y.fillStyle = '#fff'; y.font = 'bold 44px Arial'; y.fillText('CADETE', 40, 160); y.font = 'bold 30px Arial'; y.fillText('TEMPORADA', 40, 210);
    const post = new THREE.Mesh(new THREE.PlaneGeometry(.7, .88), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(pc) })); post.position.set(1.2, 1.75, -2.48); g.add(post);
    const pl = new THREE.PointLight(0xffd8a0, 9, 7, 1.6); pl.position.set(-.7, 1.4, -1.9); pl.castShadow = true; pl.shadow.mapSize.set(512, 512); g.add(pl);
    const glow = new THREE.PointLight(0x9fc2ff, 3, 3, 1.5); glow.position.set(0, 1.05, -1.7); g.add(glow);
    g.userData.pl = pl; g.userData.glow = glow;
    return g;
  }

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    S.pitch = makePitch(); scene.add(S.pitch);
    S.office = makeOffice(); S.office.position.set(OX, 0, 0); scene.add(S.office);
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni);
    S.blues = [...Array(10)].map((_, i) => { const k = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: i, hair: i + 2, num: i + 2 }); scene.add(k); return k; });
    S.reds = [...Array(7)].map((_, i) => { const k = makePerson({ kid: true, shirt: RED, shorts: RED_S, socks: RED, skin: i + 2, hair: i, num: i + 3 }); scene.add(k); return k; });
    S.ball = makeBall(); scene.add(S.ball);
    S.cones = [...Array(8)].map(() => { const c = makeCone(1.2); scene.add(c); return c; });
    S.bench = box(3, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-36, .45, 0); scene.add(S.bench);
    const o = [OX, 0, 0];
    const O = (x, y, z) => [OX + x, y, z];
    S.keys = [
      [0, [-14, 5, 24], [-10, .6, 6], 44], [T.PADRES - .05, [-15, 4.6, 22], [-10, .6, 6], 42],                     // el entrenamiento que ven
      [T.PADRES, [-24, 9, 26], [-10, 0, 4], 46], [T.MAR - .05, [-25, 9.5, 27], [-10, 0, 4], 46],                      // dos entrenamientos y un partido
      [T.MAR, O(1.3, 1.7, 1.1), O(0, 1.0, -1.9), 46], [T.PREP - .05, O(1.0, 1.6, .5), O(0, 1.0, -1.9), 42],           // martes 23:40: Toni con la pantalla
      [T.PREP, O(.35, 1.32, -1.15), O(0, 1.0, -2.05), 40], [T.MIE - .05, O(.3, 1.28, -1.3), O(0, 1.0, -2.05), 36],     // la sesión en la pantalla
      [T.MIE, [-4, 3.2, 12], [-10, .6, 0], 46], [T.CHARLA - .05, [-5, 3, 10], [-10, .6, 0], 44],                    // llega antes que nadie: los conos
      [T.CHARLA, [-14.5, 2.2, 6.5], [-10, 1.0, 0], 46], [T.APUNTA - .05, [-15, 2.2, 6], [-10, 1.0, 0], 44],           // la charla
      [T.APUNTA, [-6.2, 2.3, 2.2], [-10, 1.2, -.5], 44], [T.VIE - .05, [-6.6, 2.2, 2.0], [-10, 1.2, -.5], 42],        // apunta quién faltó
      [T.VIE, O(1.3, 1.7, 1.1), O(0, 1.0, -1.9), 46], [T.CUESTA - .05, O(.35, 1.32, -1.15), O(0, 1.0, -2.05), 40],   // viernes: la convocatoria
      [T.CUESTA, O(1.9, 1.45, -.3), O(0, 1.05, -1.3), 46], [T.SAB - .05, O(1.7, 1.4, -.5), O(0, 1.05, -1.3), 42],   // le cuesta
      [T.SAB, [-22, 5, 22], [-22, .6, 4], 48], [T.HABLA - .05, [-22, 4.6, 20], [-22, .6, 4], 46],                    // monta el campo
      [T.HABLA, [-31, 1.7, 5.5], [-36, .9, 0], 44], [T.PARTIDO - .05, [-31.4, 1.6, 5.0], [-36, .9, 0], 42],           // con el que no juega
      [T.PARTIDO, [-34, 7, 28], [-6, 0, 6], 44], [T.DOM - .05, [-35, 7.2, 29], [-6, 0, 6], 44],                        // el partido
      [T.DOM, O(1.5, 1.6, .8), O(-.1, 1.1, -1.3), 44], [T.VES - .05, O(1.3, 1.5, .5), O(-.1, 1.1, -1.3), 40],          // domingo: el mensaje
      [T.VES, [-34, 7, 28], [-6, 0, 6], 44], [T.NOVES - .05, [-33, 6.6, 27], [-6, 0, 6], 42],                          // lo que ves
      [T.NOVES, O(.9, 1.2, -.3), O(0, 1.0, -1.6), 50], [T.END, O(2.3, 1.7, 2.2), O(0, .7, -1.6), 52], [T.END + 4, O(2.4, 1.8, 2.3), O(0, .7, -1.6), 52], // lo que no ves
    ];
  };

  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    S.office.userData.pl.intensity = mode === 'room' ? 9 : (mode === 'roomday' ? 4 : 0);
    S.office.userData.glow.intensity = mode === 'room' ? 3 : (mode === 'roomday' ? 1 : 0);
    if (mode === 'room') { sun.intensity = 0; hemi.intensity = .18; hemi.color.set(0x6070a0); r.toneMappingExposure = 1.05; setSky(scene, '#05070d', '#0b1020'); }
    else if (mode === 'roomday') { sun.intensity = 0; hemi.intensity = 1.0; hemi.color.set(0xfff2dc); r.toneMappingExposure = 1.0; setSky(scene, '#4a8ad8', '#cfe6ff'); }
    else if (mode === 'dusk') { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 14, -30); hemi.intensity = .75; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#2a3a6a', '#f2a060'); }
    else { sun.intensity = 1.7; sun.color.set(0xfff2dc); sun.position.set(-30, 40, 25); hemi.intensity = .6; hemi.color.set(0xd8e8ff); r.toneMappingExposure = .92; setSky(scene, '#4a8ad8', '#cfe6ff'); }
  }
  const hideAll = () => { [S.toni, S.ball, ...S.blues, ...S.reds, ...S.cones].forEach(o => o.visible = false); S.ball.position.y = .11; S.bench.visible = false; };

  // Toni sentado en el despacho, mirando la pantalla
  function atDesk(t, q) {
    place(S.toni, OX, -.95); S.toni.rotation.y = Math.PI; pose(S.toni, Object.assign({ sit: 1, headDown: .25 }, q || {}));
    S.toni.userData.arms.forEach(a => { a.sh.rotation.x = -1.1; a.el.rotation.x = -.5; });                         // manos al teclado
    if (S.toni.userData.clip) S.toni.userData.clip.visible = false;
  }
  // entrenamiento: rondo/carrera entre conos (lo que ven los padres)
  function training(t, ph, n) {
    const C = [[-14, -2], [-6, -2], [-14, 8], [-6, 8]]; C.forEach((p, i) => place(S.cones[i], p[0], p[1]));
    for (let i = 0; i < n; i++) { const a = t * .7 + i * 2 * Math.PI / n; const p = [-10 + 4.2 * Math.cos(a), 3 + 4.2 * Math.sin(a)]; kid(S.blues[i], p[0], p[1], { run: .6, phase: ph + i }, [-10 + 4.2 * Math.cos(a + .3), 3 + 4.2 * Math.sin(a + .3)]); }
    place(S.ball, -10 + 1.5 * Math.cos(t * 2), 3 + 1.5 * Math.sin(t * 2)); S.ball.rotation.x = -t * 8;
    place(S.toni, -12, 9.5); face(S.toni, [-12, 9.5], [-10, 3]); pose(S.toni, { hold: 1, mood: .5 });
    if (S.toni.userData.clip) S.toni.userData.clip.visible = true;
  }
  // partido (sábado / lo que ves)
  function match(t, ph) {
    const bp = [-6 + 10 * Math.sin(t * .5), 6 + 14 * Math.sin(t * .37)];
    const B = [[0, 49], [-18, 32], [-6, 34], [6, 34], [18, 32], [-14, 14], [0, 18], [14, 14], [-16, -6], [0, -4]];
    const R = [[0, -49], [-14, -32], [0, -32], [14, -32], [-10, -10], [10, -12], [0, 4]];
    S.blues.forEach((k, i) => { const p = [B[i][0] + (bp[0] - B[i][0]) * .2, B[i][1] + (bp[1] - B[i][1]) * .2]; kid(k, p[0], p[1], { run: i ? .5 : 0, phase: ph + i }, bp); });
    S.reds.forEach((k, i) => { const p = [R[i][0] + (bp[0] - R[i][0]) * .2, R[i][1] + (bp[1] - R[i][1]) * .2]; kid(k, p[0], p[1], { run: i ? .5 : 0, phase: ph + i + 3 }, bp); });
    place(S.ball, bp[0], bp[1]); S.ball.rotation.x = -t * 8;
    place(S.toni, -36, 6); face(S.toni, [-36, 6], bp); pose(S.toni, { hold: 1, mood: .3 });
    if (S.toni.userData.clip) S.toni.userData.clip.visible = true;
  }

  window.renderAt = function (t) {
    const T = S.T; hideAll(); const ph = t * 11; S.follow = null;
    const scr = S.office.userData.scr, tex = S.office.userData.tex;
    if (t < T.MAR) { light('day'); training(t, ph, 8); }
    else if (t < T.MIE) { light('room'); scr.material.map = tex.sesion; atDesk(t, { look: Math.sin(t * .8) * .1 }); }
    else if (t < T.VIE) {                                                 // miércoles en el campo
      light('dusk');
      const C = [[-14, -2], [-6, -2], [-14, 8], [-6, 8], [-10, -6], [-10, 12]];
      if (t < T.CHARLA) {                                                 // llega el primero y pone los conos
        const k = Math.min(5, Math.floor(clamp((t - T.MIE) / Math.max(.5, T.CHARLA - T.MIE)) * 6.99));
        C.forEach((p, i) => { if (i <= k) place(S.cones[i], p[0], p[1]); });
        const nxt = C[Math.min(5, k + 1)]; const cur = C[k];
        const u = ((t - T.MIE) / Math.max(.5, T.CHARLA - T.MIE) * 6.99) % 1; const p = [lerp(cur[0], nxt[0], ease(u)) + .8, lerp(cur[1], nxt[1], ease(u))];
        place(S.toni, p[0], p[1]); face(S.toni, cur, nxt); S.follow = p; pose(S.toni, { walk: .6, phase: ph * .6, mood: .4 });
        if (S.toni.userData.clip) S.toni.userData.clip.visible = false;
      } else if (t < T.APUNTA) {                                          // charla: los jugadores en semicírculo
        C.forEach((p, i) => place(S.cones[i], p[0], p[1]));
        place(S.toni, -10, -.5); S.toni.rotation.y = 0; pose(S.toni, { armsUp: .25 + .12 * Math.sin(t * 3), mood: .6 });
        if (S.toni.userData.clip) S.toni.userData.clip.visible = false;
        for (let i = 0; i < 9; i++) { const a = Math.PI * (.12 + .76 * i / 8); kid(S.blues[i], -10 + 3.6 * Math.cos(a), -.5 + 3.3 * Math.sin(a), { mood: .3, look: 0 }, [-10, -.5]); }
      } else {                                                            // apunta quién faltó; los jugadores ya entrenan
        C.forEach((p, i) => place(S.cones[i], p[0], p[1]));
        place(S.toni, -10, -.5); S.toni.rotation.y = Math.PI / 2 + .3; pose(S.toni, { hold: 1, headDown: .8, mood: 0 });
        if (S.toni.userData.clip) S.toni.userData.clip.visible = true;
        for (let i = 0; i < 7; i++) { const a = t * .7 + i * 2 * Math.PI / 7; kid(S.blues[i], -10 + 5 * Math.cos(a), 4 + 5 * Math.sin(a), { run: .6, phase: ph + i }, [-10 + 5 * Math.cos(a + .3), 4 + 5 * Math.sin(a + .3)]); }
      }
    }
    else if (t < T.SAB) {                                                 // viernes: la convocatoria
      light('room'); scr.material.map = tex.conv;
      if (t < T.CUESTA) atDesk(t, { look: 0 });
      else { atDesk(t, { headDown: .1, mood: -.6 }); const u = S.toni.userData; u.arms.forEach((a, i) => { a.sh.rotation.x = -2.2; a.sh.rotation.z = (i ? 1 : -1) * .45; a.el.rotation.x = -1.9; }); }
    }
    else if (t < T.DOM) {                                                 // sábado
      light('day'); S.bench.visible = true;
      if (t < T.HABLA) {                                                  // monta el campo: conos, balones, nadie más
        const C = [[-26, 0], [-26, 8], [-18, 0], [-18, 8], [-22, -4], [-22, 12]];
        const k = Math.min(5, Math.floor(clamp((t - T.SAB) / Math.max(.5, T.HABLA - T.SAB)) * 6.99));
        C.forEach((p, i) => { if (i <= k) place(S.cones[i], p[0], p[1]); });
        const cur = C[k], nxt = C[Math.min(5, k + 1)]; const u = ((t - T.SAB) / Math.max(.5, T.HABLA - T.SAB) * 6.99) % 1;
        const p = [lerp(cur[0], nxt[0], ease(u)) + .8, lerp(cur[1], nxt[1], ease(u))];
        place(S.toni, p[0], p[1]); face(S.toni, cur, nxt); S.follow = p; pose(S.toni, { walk: .6, phase: ph * .6, mood: .4 });
        if (S.toni.userData.clip) S.toni.userData.clip.visible = false;
        place(S.ball, -24, 4);
      } else if (t < T.PARTIDO) {                                         // con el que hoy no juega, en el banquillo
        kid(S.blues[9], -36, 0, { sit: 1, headDown: .5, mood: -.4 }, [-30, 0]); S.blues[9].position.y = .2;
        place(S.toni, -35.2, 1.4); face(S.toni, [-35.2, 1.4], [-36, 0]); pose(S.toni, { mood: .5, headDown: .4 });
        if (S.toni.userData.clip) S.toni.userData.clip.visible = false;
        const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.0; u.arms[1].el.rotation.x = -.2;                // la mano al hombro
      } else match(t, ph);
    }
    else if (t < T.VES) {                                                 // domingo: el mensaje (despacho de día)
      light('roomday'); scr.material.map = tex.sesion;
      place(S.toni, OX - .2, -.95); S.toni.rotation.y = Math.PI - .5; pose(S.toni, { sit: 1, headDown: .7, mood: t > T.MSG ? -.5 : 0 });
      const u = S.toni.userData; u.arms.forEach(a => { a.sh.rotation.x = -1.3; a.el.rotation.x = -1.2; });       // el móvil en las manos
      if (u.clip) u.clip.visible = false;
    }
    else if (t < T.NOVES) { light('day'); match(t, ph); }
    else { light('room'); scr.material.map = tex.sesion; atDesk(t, { look: Math.sin(t * .6) * .15 }); }
    if (scr.material.map) scr.material.needsUpdate = true;
    S.ball.position.y = Math.max(S.ball.position.y, .11);
    camAt(S.cam, S.keys, t);
    if (S.follow) { const f = S.follow; S.cam.position.set(f[0] + 4.5, 2.4, f[1] + 6.5); S.cam.lookAt(f[0] - .8, .9, f[1] - 1); if (S.cam.fov !== 44) { S.cam.fov = 44; S.cam.updateProjectionMatrix(); } }   // sigue a Toni mientras pone los conos
    S.r.render(S.scene, S.cam);
  };
})();
