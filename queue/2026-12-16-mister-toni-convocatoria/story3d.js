// «¿Cómo le dices a un chico que este sábado no juega?» (Míster Toni n.º 6, 3D). La convocatoria: siete fuera cada semana.
// T = tiempos de la voz (los calcula render.py). Campo: centro en el origen; banquillo en la banda izquierda (x = -36, z = 0).
// Casa de Hugo (habitación) en x = 150; vestuario (avance del próximo episodio) en x = 300.
(function () {
  const { ease, lerp, clamp, mat, basic, box } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, TONI = 0x34508a, DAD = 0x5a4a3e, BIB = 0xf0e020;
  const OX = 150, VX = 300;
  let S;
  const place = (o, x, z, vis = true) => { o.position.x = x; o.position.z = z; o.position.y = 0; o.visible = vis; };
  const kid = (k, x, z, q, to) => { place(k, x, z); k.scale.setScalar(.8); if (to) face(k, [x, z], to); pose(k, q || {}); };

  function makeRoom() {
    const g = new THREE.Group(); const Wd = 5, D = 4.4, Hh = 2.7;
    const room = new THREE.Mesh(new THREE.BoxGeometry(Wd, Hh, D), new THREE.MeshStandardMaterial({ color: 0x5a5046, side: THREE.BackSide, roughness: .95 }));
    room.position.y = Hh / 2; room.receiveShadow = true; g.add(room);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(Wd, D), mat(0x6a5038)); floor.rotation.x = -Math.PI / 2; floor.position.y = .01; floor.receiveShadow = true; g.add(floor);
    const sofa = box(2.2, .45, .9, mat(0x3a4a6a)); sofa.position.set(-.6, .225, -1.6); g.add(sofa);
    const back = box(2.2, .5, .2, mat(0x34425e)); back.position.set(-.6, .7, -2.0); g.add(back);
    const table = box(.9, .4, .6, mat(0x8a6a3a)); table.position.set(-.6, .2, -.4); g.add(table);
    const bag = box(.6, .3, .3, mat(BLUE)); bag.position.set(1.3, .15, -1.6); g.add(bag);                     // la bolsa de entrenar en el suelo
    const lamp = new THREE.PointLight(0xffd8a0, 8, 7, 1.6); lamp.position.set(0, 2.3, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(512, 512); g.add(lamp);
    g.userData.pl = lamp; return g;
  }
  const addPhone = (p) => { const ph = box(.08, .15, .015, basic(0x0c0c10)); const scr = box(.065, .125, .004, basic(0x9fd0ff)); scr.position.z = .01; ph.add(scr);
    ph.position.set(0, -.33, .07); ph.rotation.x = -.9; p.userData.arms[0].el.add(ph); p.userData.phone = ph; ph.visible = false; return ph; };

  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    S.room = makeRoom(); S.room.position.set(OX, 0, 0); scene.add(S.room);
    S.vest = makeDressingRoom(ctx => { ctx.font = 'bold 40px Arial'; ctx.fillText('DESCANSO', 40, 70); ctx.font = 'bold 90px Arial'; ctx.fillText('0 - 2', 150, 190); });
    S.vest.position.set(VX, 0, 0); scene.add(S.vest);
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni); addPhone(S.toni);
    S.dad = makePerson({ shirt: DAD, shorts: 0x2a2a34, tracksuit: true, skin: 2, hair: 4 }); scene.add(S.dad); addPhone(S.dad);
    S.hugo = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: 2, hair: 3, num: 9 }); scene.add(S.hugo);
    S.kids = [...Array(24)].map((_, i) => { const k = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: i, hair: i + 1, num: i + 2 }); scene.add(k); return k; });
    S.ball = makeBall(); scene.add(S.ball);
    S.balls = [...Array(4)].map(() => { const b = makeBall(); scene.add(b); return b; });
    S.cones = [...Array(8)].map(() => { const c = makeCone(1.2); scene.add(c); return c; });
    S.bench = box(3.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-36, .45, 0); scene.add(S.bench);
    const O = (x, y, z) => [OX + x, y, z], Q = (x, y, z) => [VX + x, y, z];
    S.keys = [
      [0, [-14.2, 1.55, 3.2], [-16, 1.3, .2], 40], [T.PLANT - .05, [-13.6, 1.8, 4.2], [-16, 1.2, .2], 42],          // Toni con la libreta
      [T.PLANT, [-2, 9, 18], [-12, 0, -2], 46], [T.FACIL - .05, [-4, 11, 20], [-16, 0, -2], 48],                     // los 25… y 7 se van a la banda
      [T.FACIL, [-14.6, 1.8, 2.5], [-16, 1.2, .3], 40], [T.NOLO - .05, [-14.8, 1.75, 2.2], [-16, 1.15, .3], 36],   // el móvil
      [T.NOLO, [-13.8, 1.7, 3.6], [-16, 1.3, .2], 42], [T.VIER - .05, [-13.2, 2, 4.4], [-16, 1.1, -.4], 46],         // no lo hace
      [T.VIER, [-24, 3.2, 9], [-32, .8, 1], 46], [T.HUGO - .05, [-26, 2.6, 8], [-32.5, .8, .6], 44],                  // uno a uno, aparte
      [T.HUGO, [-31.7, 1.35, 2.5], [-32.9, 1.05, .45], 44], [T.OJOS - .05, [-31.8, 1.35, 2.3], [-32.9, 1.05, .45], 40],  // Hugo
      [T.OJOS, [-27.7, 1.55, 3.4], [-33, 1.0, .55], 38], [T.NOCHE - .05, [-28.2, 1.5, 3.15], [-33, 1.0, .55], 34],   // Toni se lo dice
      [T.NOCHE, O(1.9, 1.5, 1.9), O(-.1, 1.0, -.6), 52], [T.CASA - .05, O(1.8, 1.45, 1.7), O(0, 1.0, -.5), 48],         // el padre escribe
      [T.CASA, O(1.2, 1.35, 1.2), O(-.6, .75, -1.5), 48], [T.LUNES - .05, O(1.0, 1.3, 1.0), O(-.6, .75, -1.5), 44],            // Hugo se lo cuenta
      [T.LUNES, [-23, 2, 12], [-29.5, .8, 4.5], 44], [T.DUELE - .05, [-20.5, 2.2, 8], [-26, .8, 0], 44],                 // lunes: el primero
      [T.DUELE, [-2, 7, 16], [-12, .5, 0], 46], [T.SIG - .05, [-3, 8, 18], [-12, .5, 0], 46],                         // entrena con el grupo
      [T.SIG, Q(0, 1.6, 3.0), Q(1.2, 1.4, -3.4), 50], [T.PREG - .05, Q(-.4, 1.6, 2.4), Q(1.6, 1.5, -3.4), 46],          // vestuario: el próximo
      [T.PREG, [-14, 1.8, 4.6], [-16, 1.2, 0], 42], [T.END + 4, [-11, 4.5, 9], [-16, 1, 0], 48],
    ];
  };

  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    S.room.userData.pl.intensity = mode === 'room' ? 8 : 0;
    if (mode === 'room' || mode === 'vest') { sun.intensity = 0; hemi.intensity = mode === 'vest' ? .5 : .25; hemi.color.set(0x6070a0); r.toneMappingExposure = 1.05; setSky(scene, '#05070d', '#0b1020'); }
    else if (mode === 'dusk') { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 14, -30); hemi.intensity = .75; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#2a3a6a', '#f2a060'); }
    else { sun.intensity = 1.7; sun.color.set(0xfff2dc); sun.position.set(-30, 40, 25); hemi.intensity = .6; hemi.color.set(0xd8e8ff); r.toneMappingExposure = .92; setSky(scene, '#4a8ad8', '#cfe6ff'); }
  }
  const hideAll = () => {
    [S.toni, S.dad, S.hugo, S.ball, ...S.balls, ...S.kids, ...S.cones].forEach(o => o.visible = false); S.bench.visible = false; S.ball.position.y = .11;
    S.toni.userData.clip.visible = true; S.toni.userData.phone.visible = false; S.dad.userData.phone.visible = false;
  };

  // entrenamiento: cuatro rondos (los 24 + Hugo), ph = fase de carrera
  const RONDOS = [[-16, -10], [-4, -10], [-16, 10], [-4, 10]];
  function training(t, ph, skip = []) {
    RONDOS.forEach((c, r) => {
      place(S.cones[r * 2], c[0] - 4, c[1] - 4); place(S.cones[r * 2 + 1], c[0] + 4, c[1] + 4);
      const a = t * .9 + r; const bp = [c[0] + 2.2 * Math.cos(a * 1.7), c[1] + 2.2 * Math.sin(a * 1.3)];
      place(S.balls[r], bp[0], bp[1]); S.balls[r].rotation.x = -t * 6;
      for (let j = 0; j < 6; j++) {
        const i = r * 6 + j; if (skip.includes(i)) continue; const k = S.kids[i];
        const an = j / 6 * Math.PI * 2 + (j > 3 ? .3 * Math.sin(t + j) : 0); const rr = j > 3 ? 1.2 : 3.4;
        kid(k, c[0] + rr * Math.cos(an), c[1] + rr * Math.sin(an), { run: j > 3 ? .6 : .15, phase: ph + i }, bp);
      }
    });
  }
  const OUT = [2, 7, 9, 13, 16, 20];                                       // los otros seis que se quedan fuera (y Hugo)

  window.renderAt = function (t) {
    const T = S.T; hideAll(); const ph = t * 11;
    if (t < T.VIER) {                                                       // el entrenamiento: 25 jugadores, 7 fuera
      light('dusk');
      const going = t >= T.SIETE ? ease(clamp((t - T.SIETE) / 2.2)) : 0;
      training(t, ph, going > 0 ? OUT : []);
      if (going > 0) OUT.concat([-1]).forEach((i, n) => {                  // siete caminan hacia la banda
        const k = i < 0 ? S.hugo : S.kids[i]; const p = [lerp(-10 + (n % 4) * 3, -33, going), lerp(-3 + n * .9, -2.6 + n * .8, going)];
        kid(k, p[0], p[1], { walk: going < 1 ? 1 : 0, phase: ph + n, headDown: .3 }, going < 1 ? [-36, p[1]] : [-10, 0]);
      });
      else kid(S.hugo, -10, 0, { run: .3, phase: ph }, [-4, -10]);
      place(S.toni, -16, .2); face(S.toni, [-16, .2], t >= T.FACIL && t < T.NOLO ? [-16, 3] : [-14, 3.5]);
      if (t >= T.FACIL && t < T.NOLO) { S.toni.userData.clip.visible = false; S.toni.userData.phone.visible = true; pose(S.toni, { hold: 1, headDown: .55, mood: 0 }); }
      else pose(S.toni, t >= T.NOLO ? { hold: 1, mood: .6 } : { hold: 1, mood: .2, headDown: .15 });
      if (t >= T.NOLO) face(S.toni, [-16, .2], [-12, 6]);
    } else if (t < T.NOCHE) {                                               // viernes: uno a uno, aparte
      light('dusk'); S.bench.visible = true;
      const one = t < T.HUGO;                                               // primero otro, luego Hugo
      const talk = one ? S.kids[OUT[0]] : S.hugo;
      place(S.toni, -33.4, 1.3); face(S.toni, [-33.4, 1.3], [-32.9, .45]);
      pose(S.toni, t >= T.OJOS ? { mood: .3, armsUp: 0 } : { hold: 1, mood: .3 });
      if (t >= T.OJOS + 3.2) { const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.15; u.arms[1].el.rotation.x = -.2; }   // la mano al hombro: «te espero el lunes»
      kid(talk, -32.9, .45, { headDown: one ? .4 : (t < T.OJOS + 2 ? .6 : .05), mood: t >= T.OJOS + 3 ? .4 : -.4 }, [-33.4, 1.3]);
      OUT.slice(one ? 1 : 0).forEach((i, n) => kid(S.kids[i], -24 + (n % 3) * 1.3, 4 + Math.floor(n / 3) * 1.4, { mood: -.2, headDown: .2 }, [-33, 1]));
      if (one) kid(S.hugo, -24 + 2.6, 5.4, { headDown: .3, mood: -.3 }, [-33, 1]);
      [0, 1, 3, 4, 5, 6, 8].forEach((i, n) => kid(S.kids[i], -6 + n * 2.2, -8 + Math.sin(n) * 3, { walk: 1, phase: ph + n }, [-6 + n * 2.2, -20]));
    } else if (t < T.LUNES) {                                               // en casa
      light('room');
      if (t < T.CASA) {                                                     // el padre escribe… y lee la respuesta
        place(S.dad, OX + .6, -.2); face(S.dad, [OX + .6, -.2], [OX + .6, 2]);
        pose(S.dad, { hold: 1, headDown: .55, mood: t >= T.PREGU ? 0 : -.5 }); S.dad.userData.phone.visible = true;
        kid(S.hugo, OX - 1.0, -1.5, { sit: 1, headDown: .5, mood: -.6 }, [OX - 1, 0]); S.hugo.position.y = .12;
      } else {                                                              // Hugo se lo cuenta
        kid(S.hugo, OX - 1.0, -1.5, { sit: 1, mood: .1, look: .5 }, [OX + .3, -.6]); S.hugo.position.y = .12;
        place(S.dad, OX - .1, -1.55); face(S.dad, [OX - .1, -1.55], [OX - 1, -1]); pose(S.dad, { sit: 1, mood: .3, look: -.4 }); S.dad.position.y = .12;
      }
    } else if (t < T.SIG) {                                                 // lunes: el primero en llegar; luego, con el grupo
      light('dusk');
      if (t < T.DUELE) {
        const p = track([[T.LUNES, [-31, 6]], [T.DUELE, [-25, 1]]], t);
        kid(S.hugo, p[0], p[1], { run: .7, phase: ph, mood: .6 }, [-20, -3]); place(S.ball, p[0] + .5, p[1] - .6); S.ball.rotation.x = -t * 8;
        place(S.toni, -28, -2.5); face(S.toni, [-28, -2.5], p); pose(S.toni, { armsUp: .25 + .1 * Math.sin(t * 5), mood: .9 });
        [[-24, -6], [-20, -6], [-24, -2], [-20, -2]].forEach((c, i) => place(S.cones[i], c[0], c[1]));
      } else {
        training(t, ph, [5]); kid(S.hugo, -16 + 3.4 * Math.cos(5 / 6 * Math.PI * 2), -10 + 3.4 * Math.sin(5 / 6 * Math.PI * 2), { run: .3, phase: ph, mood: .7 }, [-16, -10]);
        place(S.toni, -10, 1); face(S.toni, [-10, 1], [-16, -8]); pose(S.toni, { hold: 1, mood: .6 });
      }
    } else if (t < T.PREG) {                                                // el próximo episodio: el vestuario al descanso
      light('vest');
      for (let i = 0; i < 7; i++) { const k = S.kids[i]; kid(k, VX - 4.6, -2.4 + i * .8, { sit: 1, headDown: .6, mood: -.6 }, [VX, -2.4 + i * .8]); k.position.y = .25; }
      for (let i = 7; i < 11; i++) { const k = S.kids[i]; kid(k, VX - 2.6 + (i - 7) * 1.1, -2.9, { sit: 1, headDown: .5, mood: -.5 }, [VX - 2.6 + (i - 7) * 1.1, 0]); k.position.y = .25; }
      place(S.toni, VX - .4, .6); face(S.toni, [VX - .4, .6], [VX - 3, -1.5]);
      pose(S.toni, t >= T.GRITAR ? { armsUp: .35 + .25 * Math.abs(Math.sin(t * 3)), mood: -.3 } : { hold: 1, mood: -.2 });
    } else {                                                                // cierre: Toni con la lista
      light('dusk');
      training(t, ph, []); kid(S.hugo, -10, 0, { run: .3, phase: ph }, [-4, -10]);
      place(S.toni, -16, .2); face(S.toni, [-16, .2], [-13, 4]); pose(S.toni, { hold: 1, mood: .4 });
    }
    S.ball.position.y = Math.max(S.ball.position.y, .11);
    camAt(S.cam, S.keys, t);
    S.r.render(S.scene, S.cam);
  };
})();
