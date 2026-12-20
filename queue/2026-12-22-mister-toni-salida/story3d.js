// «El padre que pide explicaciones a la salida del partido» (Míster Toni n.º 10, 3D). T = tiempos de la voz (render.py).
// Lugares: la salida del campo de noche (estacionamiento con coches y farolas, fuera de la valla, x > 40), el banco en el
// partido del sábado (tarde), el coche por dentro de vuelta a casa, la banda del campo el lunes por la tarde y un corro del
// equipo para anunciar el siguiente (el capitán). En color solo el padre, Dani (el 14, del n.º 5) y Toni; el resto en gris.
// Base: queue/2026-12-20-mister-toni-nuevo/story3d.js y queue/2026-12-15-mister-toni-suplente/story3d.js (Dani y su padre).
(function () {
  const { ease, lerp, clamp, mat, basic, box, cyl } = U;
  const BLUE = 0x2460ce, BLUE_S = 0x10182c, RED = 0xc8282e, RED_S = 0xf0f0f0, TONI = 0x34508a, DAD = 0x6a5a4a, GREY = new THREE.Color(0x7d838c);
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
  // gestos
  function crossArms(p) { const a = p.userData.arms; a.forEach((x, i) => { x.sh.rotation.x = -.55; x.sh.rotation.z = (i ? 1 : -1) * .55; x.el.rotation.x = -1.75; x.el.rotation.y = 0; }); }
  function talkArm(p, t, k) { const a = p.userData.arms[1]; a.sh.rotation.x = -.9 - .25 * Math.sin(t * 5) * (k ?? 1); a.sh.rotation.z = -.15; a.el.rotation.x = -.6; }
  function openHand(p) { const a = p.userData.arms[1]; a.sh.rotation.x = -.7; a.sh.rotation.z = -.35; a.el.rotation.x = -.5; }

  function makeCar(col) {
    const g = new THREE.Group(); const paint = mat(col, { roughness: .4, metalness: .25, flatShading: false });
    const body = box(4.3, .72, 1.85, paint); body.position.y = .62; g.add(body);
    const glass = box(2.25, .58, 1.62, mat(0x1b2633, { roughness: .15, metalness: .6 })); glass.position.set(-.25, 1.27, 0); g.add(glass);
    const roof = box(2.0, .07, 1.6, paint); roof.position.set(-.3, 1.58, 0); g.add(roof);
    for (const [sx, sz] of [[-1.35, -.88], [1.35, -.88], [-1.35, .88], [1.35, .88]]) { const w = cyl(.36, .36, .26, mat(0x111111), 16); w.rotation.x = Math.PI / 2; w.position.set(sx, .36, sz); g.add(w); }
    for (const sz of [-.62, .62]) {
      const hl = box(.04, .14, .34, basic(0xfff1c8)); hl.position.set(2.16, .74, sz); g.add(hl);
      const tl = box(.04, .12, .3, basic(0xb01a1a)); tl.position.set(-2.16, .76, sz); g.add(tl);
    }
    return g;
  }
  function makeLamp() {
    const g = new THREE.Group(); const pole = cyl(.08, .1, 5.2, mat(0x50565e), 8); pole.position.y = 2.6; g.add(pole);
    const head = box(.7, .14, .3, basic(0xffe2a8)); head.position.set(.3, 5.2, 0); g.add(head);
    const pl = new THREE.PointLight(0xffc98a, 30, 22, 1.6); pl.position.set(.3, 4.9, 0); g.add(pl); g.userData.pl = pl; return g;
  }
  // el coche por dentro (de vuelta a casa): dos asientos, salpicadero, volante; mira hacia z +
  function makeInterior() {
    const g = new THREE.Group(); const dark = mat(0x1d2128), seat = mat(0x2c3038);
    const floor = box(2.2, .1, 3.2, dark); floor.position.y = .05; g.add(floor);
    for (const sx of [-.48, .48]) {
      const s = box(.62, .16, .6, seat); s.position.set(sx, .42, -.1); g.add(s);
      const bk = box(.62, .85, .14, seat); bk.position.set(sx, .9, -.45); bk.rotation.x = -.12; g.add(bk);
      const hr = box(.34, .22, .12, seat); hr.position.set(sx, 1.48, -.52); g.add(hr);
    }
    const dash = box(2.1, .4, .6, dark); dash.position.set(0, .95, 1.05); g.add(dash);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(.19, .025, 8, 24), mat(0x111111)); wheel.position.set(-.48, 1.12, .7); wheel.rotation.x = -.5; g.add(wheel);
    const roof = box(2.1, .06, 2.4, dark); roof.position.set(0, 1.85, -.1); g.add(roof);
    for (const sx of [-1.02, 1.02]) { const post = box(.07, .95, .07, dark); post.position.set(sx, 1.4, 1.1); post.rotation.x = .4; g.add(post);
      const door = box(.06, .55, 2.2, dark); door.position.set(sx, .75, 0); g.add(door); }
    const glow = new THREE.PointLight(0x7a9cff, 1.4, 4, 1.5); glow.position.set(0, 1.0, .6); g.add(glow);   // luz del salpicadero
    const pass = new THREE.PointLight(0xffb060, 0, 7, 1.4); g.add(pass); g.userData.pass = pass;           // farolas que pasan
    return g;
  }

  // ---------------------------------------------------------------- escena
  // estacionamiento: x 44..76, z -22..22; el coche del padre en [58, 7]; la puerta del campo en [43, 0]
  const DADCAR = [58, 7.2], GATE = [43.5, 0];
  window.setupStory = function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene } = Wd; S = { T, ...Wd };
    scene.add(makePitch());
    const asph = new THREE.Mesh(new THREE.PlaneGeometry(36, 48), mat(0x33363c, { roughness: 1 })); asph.rotation.x = -Math.PI / 2; asph.position.set(60, .012, 0); asph.receiveShadow = true; scene.add(asph);
    const lm = basic(0xdedede);
    for (let k = 0; k < 7; k++) for (const sz of [4.6, 10]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.1, 5), lm); l.rotation.x = -Math.PI / 2; l.position.set(49 + k * 3.2, .02, sz + 2.4 * (sz > 5 ? 0 : -1) - (sz > 5 ? 0 : 0)); scene.add(l); }
    S.cars = [];
    const cols = [0xb8bcc4, 0x7a1e22, 0x22344e, 0xe8e8e8, 0x2a2a2e, 0x5a6a52, 0x8c8f96];
    [[50.6, 7.2], [53.8, 7.2], [DADCAR[0], DADCAR[1]], [61.2, 7.2], [67.6, 7.2], [52.2, -6.5], [58.6, -6.5], [65, -6.5]].forEach(([x, z], i) => {
      const c = makeCar(i === 2 ? 0x3d5f8a : cols[i % cols.length]); c.position.set(x, 0, z); c.rotation.y = Math.PI / 2; scene.add(c); S.cars.push(c);
    });
    S.lamps = [[47, 1], [55.5, 10.6], [63, 1], [72, 13]].map(([x, z]) => { const l = makeLamp(); l.position.set(x, 0, z); scene.add(l); return l; });
    S.room = makeInterior(); S.room.position.set(160, 0, 0); scene.add(S.room);

    S.dad = makePerson({ shirt: DAD, shorts: 0x2a2a34, tracksuit: true, skin: 1, hair: 4 }); scene.add(S.dad); prep(S.dad);
    S.dani = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: 4, hair: 1, num: 14 }); scene.add(S.dani); prep(S.dani);
    S.toni = makePerson({ shirt: TONI, shorts: TONI, tracksuit: true, skin: 3, hair: 2, clipboard: true }); scene.add(S.toni); prep(S.toni);
    S.parents = [0xc04848, 0x5a8a4a, 0xe0b030].map((c, i) => { const p = makePerson({ shirt: c, shorts: 0x2a2a34, tracksuit: true, skin: i + 2, hair: i }); scene.add(p); prep(p); return p; });
    S.blues = [...Array(7)].map((_, i) => { const k = makePerson({ kid: true, shirt: BLUE, shorts: BLUE_S, socks: BLUE, skin: i, hair: i + 2, num: [2, 3, 4, 6, 8, 10, 9][i] }); scene.add(k); prep(k); return k; });
    S.reds = [...Array(5)].map((_, i) => { const k = makePerson({ kid: true, shirt: RED, shorts: RED_S, socks: RED, skin: i + 2, hair: i, num: i + 4 }); scene.add(k); prep(k); return k; });
    // brazalete del capitán (en el 4, Leo)
    const arm = cyl(.065, .065, .06, mat(0xffd21a, { emissive: 0x806000, emissiveIntensity: .3 }), 12); arm.position.y = -.12; S.blues[2].userData.arms[0].sh.add(arm); S.band = arm;
    S.ball = makeBall(); S.ball.scale.setScalar(2.0); scene.add(S.ball);
    S.bag = new THREE.Group(); { const b = box(.62, .3, .3, mat(0x16223e)); b.position.y = .15; S.bag.add(b); const st = box(.64, .05, .31, mat(0xd8d8d8)); st.position.y = .2; S.bag.add(st); } scene.add(S.bag);   // bolsa de deporte de Dani
    S.netbag = makeBag(); S.netbag.scale.set(1.1, .9, 1.1); scene.add(S.netbag); // bolsa de balones de Toni
    S.bench = box(4.4, .08, .45, mat(0x9a6a3a)); S.bench.position.set(-38.5, .45, 4); scene.add(S.bench);
    S.cones = [...Array(6)].map((_, i) => { const c = makeCone(1.4); c.position.set(-22 + (i % 3) * 5, 0, -14 + Math.floor(i / 3) * 6); scene.add(c); return c; });

    const C = DADCAR;
    S.keys = [
      [0, [52.0, 1.9, 1.0], [57.4, 1.3, 5.4], 40], [T.PREGH - .05, [53.6, 1.7, 2.6], [57.4, 1.35, 5.4], 36],                  // el padre espera junto al coche
      [T.PREGH, [47.5, 7, -9], [56, .8, 3], 44], [T.SAB - .05, [48.5, 6.5, -8], [56, .8, 3], 44],                              // plano abierto, noche
      [T.SAB, [-31.5, 2.2, 10.5], [-37.8, .9, 4.2], 42], [T.ENTRA - .05, [-31.8, 2.2, 10.0], [-37.8, .9, 4.2], 40],             // sábado: Dani en el banco
      [T.ENTRA, [-31.5, 2.2, 10.5], [-37.0, .9, 4.0], 42], [T.SALIDA - .05, [-31.0, 2.3, 10.0], [-35.5, .9, 3.4], 44],           // entra al final
      [T.SALIDA, [50.5, 2.6, -5.5], [50, .9, 1.5], 44], [T.DETRAS + 1.5, [51.5, 2.4, -4.5], [52, .9, 2.5], 44], [T.DIEZ - .05, [52.0, 2.3, -3.2], [53.6, 1.0, 3.6], 42],                 // la salida
      [T.DIEZ, [52.6, 1.75, 2.0], [55.6, 1.45, 5.6], 38], [T.NOENF - .05, [52.9, 1.75, 2.4], [55.6, 1.45, 5.6], 34],            // el padre
      [T.NOENF, [53.0, 1.55, 2.2], [55.0, 1.5, 4.9], 36], [T.EXPL - .05, [53.2, 1.55, 2.5], [55.0, 1.5, 4.9], 32],              // triste por su hijo
      [T.EXPL, [58.6, 1.8, -1.2], [54.1, 1.2, 4.15], 40], [T.MIRA - .05, [58.2, 1.8, -.7], [54.1, 1.2, 4.15], 38],                 // Toni empieza
      [T.MIRA, [55.4, 1.8, 3.6], [52.3, .9, 1.4], 40], [T.CAL - .05, [55.3, 1.75, 3.4], [52.3, .9, 1.4], 38],                  // mira a Dani
      [T.CAL, [58.6, 1.8, -1.2], [54.1, 1.2, 4.15], 40], [T.COCHE - .05, [57.9, 1.75, -.4], [54.1, 1.2, 4.15], 36],                // en caliente no
      [T.COCHE, [160, 1.48, 2.7], [160, 1.15, -.1], 40], [T.NOSABIA - .05, [160, 1.48, 2.5], [160, 1.15, -.1], 38],              // el coche por dentro
      [T.NOSABIA, [159.6, 1.52, 1.7], [159.52, 1.3, -.1], 36], [T.LUN - .05, [159.6, 1.52, 1.6], [159.52, 1.3, -.1], 34],
      [T.LUN, [-30.5, 1.9, -1.5], [-36.4, 1.1, -7.0], 42], [T.ADMITE - .05, [-31.0, 1.9, -2.0], [-36.4, 1.1, -7.0], 40],        // lunes en la banda
      [T.ADMITE, [-38.8, 1.7, -3.2], [-36.2, 1.4, -5.8], 38], [T.ESCUCHA - .05, [-38.6, 1.7, -3.4], [-36.2, 1.4, -5.8], 36],  // Toni admite
      [T.ESCUCHA, [-34.4, 1.7, -6.7], [-37.3, 1.4, -7.3], 38], [T.PUEDE - .05, [-34.6, 1.7, -6.8], [-37.3, 1.4, -7.3], 36],   // el padre
      [T.PUEDE, [-38.8, 1.7, -3.2], [-36.2, 1.4, -5.8], 38], [T.SABSIG - .05, [-38.6, 1.7, -3.4], [-36.2, 1.4, -5.8], 36],    // Toni
      [T.SABSIG, [53.5, 1.8, -1.5], [56, 1.2, 4], 42], [T.COMO - .05, [53.8, 1.8, -1.0], [56, 1.2, 4], 40],                     // sábado siguiente
      [T.COMO, [54.4, 1.6, 2.4], [56.4, 1.2, 5.0], 38], [T.LECCION - .05, [54.6, 1.6, 2.6], [56.4, 1.2, 5.0], 34],              // ¿cómo te sentiste?
      [T.LECCION, [50, 9, -7], [57, .8, 5], 44], [T.SIG - .05, [50.5, 10.5, -8], [57, .8, 5], 44],                              // la lección: de lejos
      [T.SIG, [0, 4.2, 9.5], [0, .8, 0], 44], [T.PREG - .05, [0, 5.4, 10.5], [0, .8, 0], 44],                                  // mañana: el capitán
      [T.PREG, [54.4, 1.6, 2.4], [56.4, 1.2, 5.0], 38], [T.END + 4, [54.0, 1.7, 1.8], [56.4, 1.2, 5.0], 40],                    // la pregunta
    ];
  };

  function hideAll() {
    for (const p of [S.dad, S.dani, S.toni, ...S.parents, ...S.blues, ...S.reds]) { p.visible = false; p.userData.ring.visible = false; p.rotation.set(0, 0, 0); }
    S.ball.visible = false; S.bag.visible = false; S.netbag.visible = false; S.cones.forEach(c => c.visible = false); S.band.visible = false;
  }
  function light(mode) {
    const { scene, sun, hemi, r } = S;
    if (mode === S.sky) return; S.sky = mode;
    const night = mode === 'night' || mode === 'car';
    S.lamps.forEach(l => l.userData.pl.intensity = night ? 48 : 0);
    if (night) { sun.intensity = .45; sun.color.set(0x9fb4ff); sun.position.set(30, 40, -30); hemi.intensity = mode === 'car' ? .2 : .75; hemi.color.set(0x6a7ab0); r.toneMappingExposure = 1.35; setSky(scene, '#04060d', '#16203a'); }
    else { sun.intensity = 1.5; sun.color.set(0xffb070); sun.position.set(-60, 30, -30); hemi.intensity = .85; hemi.color.set(0x9fb8ff); r.toneMappingExposure = 1.0; setSky(scene, '#24345e', '#f0a060'); }
  }

  // ---------------------------------------------------------------- planos
  function parking(t) {                                                    // noche, a la salida
    const T = S.T; light('night');
    const dadP = [56.4, 5.4];
    put(S.dad, dadP, 1); tint(S.dad, 0);
    if (t < T.SALIDA) {                                                    // espera junto al coche, de brazos cruzados
      face(S.dad, dadP, GATE); pose(S.dad, { look: .1 * Math.sin(t * .8) }); crossArms(S.dad); ring(S.dad, t, true);
      for (const [k, p] of S.parents.entries()) { const pp = [49 + k * 4, -2.5 - k]; put(p, pp, 1); face(p, pp, [pp[0] + 3, pp[1] + 6]); pose(p, { walk: 1, phase: t * 6 + k }); p.position.x += (t * .8) % 4; tint(p, .7); }
      return;
    }
    // Toni sale con la bolsa de balones; Dani detrás; el padre va hacia Toni
    const tp = track([[T.SALIDA, [45, -.5]], [T.SALIDA + 2.2, [53.2, 3.4]]], t);
    const tw = t < T.SALIDA + 2.2;
    put(S.toni, tp, 1.0); face(S.toni, tp, tw ? [tp[0] + 4, tp[1] + 2] : [55.4, 5.0]); tint(S.toni, 0);
    const dp = track([[T.SALIDA, [56.4, 5.4]], [T.SALIDA + 2.2, [55.0, 4.9]]], t); put(S.dad, dp, 1); face(S.dad, dp, tp);
    const kp = track([[T.SALIDA + .6, [44.5, -2]], [T.DETRAS + 2.2, [52.3, 1.4]]], t); put(S.dani, kp, .8);
    const kw = t < T.DETRAS + 2.2; face(S.dani, kp, kw ? [kp[0] + 4, kp[1] + 2] : [54, 4.2]);
    pose(S.dani, kw ? { walk: 1, phase: t * 6.5, headDown: .55, mood: -.2 } : { headDown: .55, mood: -.3 }); tint(S.dani, 0);
    S.bag.visible = true; S.bag.position.set(kp[0] - .25, 0, kp[1] + .35);
    // otros padres que se dan la vuelta
    for (const [k, p] of S.parents.entries()) { const pp = [60 + k * 1.6, -1.5 - k * 1.2]; put(p, pp, 1); face(p, pp, t >= T.OTROS + k * .25 ? [55, 4.5] : [pp[0] + 2, pp[1] - 6]); pose(p, {}); tint(p, .7); }
    S.netbag.visible = true;
    if (t < T.DIEZ) {
      pose(S.toni, tw ? { walk: 1, phase: t * 6.5 } : { mood: .1 }); pose(S.dad, t < T.SALIDA + 2.2 ? { walk: 1, phase: t * 6 } : { mood: -.3 });
      S.netbag.position.set(tp[0] + .2, .05, tp[1] - .3);
      ring(S.dad, t, t < T.DETRAS); ring(S.dani, t, t >= T.DETRAS && t < T.OTROS);
    } else if (t < T.EXPL) {                                               // el padre habla
      const tP = [53.2, 3.4]; put(S.toni, tP, 1); face(S.toni, tP, [55.0, 4.9]); pose(S.toni, { mood: 0 }); S.netbag.position.set(tP[0] - .6, .05, tP[1] + .3);
      if (t < T.NOENF) { pose(S.dad, { mood: -.4 }); talkArm(S.dad, t, t > T.DILO ? 1.4 : 1); }
      else { face(S.dad, [55.0, 4.9], [52.3, 1.4]); pose(S.dad, { mood: -.5, headDown: .2 }); }                        // mira a su hijo
    } else {                                                               // Toni: empieza, se para, mira a Dani, baja el tono
      const tP = [53.2, 3.4]; put(S.toni, tP, 1); S.netbag.visible = false;
      pose(S.dad, { mood: -.3 }); crossArms(S.dad);
      if (t < T.PARA) { face(S.toni, tP, [55.0, 4.9]); pose(S.toni, {}); talkArm(S.toni, t, 1.3); }
      else if (t < T.CAL) { face(S.toni, tP, t < T.MIRA ? [55.0, 4.9] : [52.3, 1.4]); pose(S.toni, { mood: -.1 }); ring(S.dani, t, t >= T.MIRA); }
      else { face(S.toni, tP, [55.0, 4.9]); pose(S.toni, { mood: .1 }); if (t >= T.ENTIENDO) openHand(S.toni); if (t >= T.LUNES7) { face(S.dad, [55.0, 4.9], tP); pose(S.dad, { mood: -.1 }); } }
      tint(S.dani, 0);
    }
  }

  function bench(t) {                                                      // sábado por la tarde: Dani en el banco, entra al final
    const T = S.T; light('day');
    const enter = T.ENTRA + 1.2;
    const dp = t < enter ? [-38.5, 4] : track([[enter, [-37.6, 4]], [enter + 2, [-33, 2.4]]], t);
    put(S.dani, dp, .8, 0); tint(S.dani, 0); ring(S.dani, t, true);
    if (t < enter) { face(S.dani, dp, [-20, 2]); pose(S.dani, { sit: 1, mood: -.2, look: .25 * Math.sin(t * .7) }); }
    else { face(S.dani, dp, [-20, 0]); pose(S.dani, { run: .7, phase: t * 9 }); }
    const tp = [-39.2, 1.2]; put(S.toni, tp, 1); face(S.toni, tp, t < T.ENTRA ? [-20, 2] : dp); pose(S.toni, { hold: 1 }); tint(S.toni, t < T.ENTRA ? .6 : 0);
    if (t >= T.ENTRA && t < enter + .6) { const u = S.toni.userData; u.arms[1].sh.rotation.x = -1.4; u.arms[1].sh.rotation.z = -.3; }
    for (const [k, p] of [...S.blues.slice(0, 4), ...S.reds.slice(0, 4)].entries()) {             // el partido, de fondo
      const red = k >= 4, i = k % 4; const xz = [-26 + i * 5 + 2.5 * Math.sin(t * .9 + k), (red ? -3 : 3) + i * 1.5 + 2 * Math.cos(t * .7 + k)];
      put(p, xz, .8); face(p, xz, [xz[0] + Math.cos(t + k), xz[1] + Math.sin(t + k)]); pose(p, { run: .5, phase: t * 8 + k }); tint(p, .7);
    }
    S.ball.visible = true; S.ball.position.set(-18 + 3 * Math.sin(t * .9), .23, 2 * Math.cos(t * 1.1));
  }

  function car(t) {                                                        // de vuelta a casa
    const T = S.T; light('car'); const o = S.room.position;
    const dp = [o.x - .48, o.z - .1], kp = [o.x + .48, o.z - .1];
    put(S.dad, dp, 1, .02); S.dad.rotation.y = 0; pose(S.dad, { sit: 1, mood: -.2, look: t >= T.HASTA + 1.2 ? -.55 : 0 }); tint(S.dad, 0);
    const u = S.dad.userData; u.arms.forEach(a => { a.sh.rotation.x = -1.1; a.el.rotation.x = -.5; });               // manos al volante
    put(S.dani, kp, .8, .14); S.dani.rotation.y = 0; tint(S.dani, 0);
    pose(S.dani, { sit: 1, headDown: t < T.HASTA ? .5 : .1, mood: t >= T.HASTA ? .1 : -.2, look: t >= T.HASTA && t < T.NOSABIA ? .45 : 0 });
    const ps = S.room.userData.pass; const ph = (t * .45) % 1; ps.intensity = 9 * Math.max(0, Math.sin(ph * Math.PI)); ps.position.set(1.6, 2.2, 3 - ph * 7);
  }

  function monday(t) {                                                     // lunes por la tarde, en la banda
    const T = S.T; light('day');
    const tp = [-36.0, -5.6], dp = [-37.3, -7.3], kp = [-35.4, -7.6];
    put(S.toni, tp, 1); put(S.dad, dp, 1); put(S.dani, kp, .8);
    face(S.toni, tp, t < T.ADMITE ? kp : dp); face(S.dad, dp, t < T.ADMITE ? kp : tp); face(S.dani, kp, t < T.ADMITE ? dp : tp);
    pose(S.toni, { hold: 1, mood: .1 }); pose(S.dad, { mood: -.1 }); pose(S.dani, { mood: .2 });
    if (t < T.ADMITE) { talkArm(S.dani, t, .8); ring(S.dani, t, true); }
    else if (t < T.ESCUCHA) { openHand(S.toni); ring(S.toni, t, true); pose(S.toni, { mood: -.05, headDown: .15 }); }
    else if (t < T.PUEDE) { crossArms(S.dad); if (t >= T.AUNASI) talkArm(S.dad, t, .7); ring(S.dad, t, true); face(S.dad, dp, tp); }
    else { face(S.toni, tp, dp); openHand(S.toni); ring(S.toni, t, true); face(S.dad, dp, tp); crossArms(S.dad); }
    for (const p of [S.toni, S.dad, S.dani]) tint(p, 0);
    S.cones.forEach(c => c.visible = true);
    for (const [k, p] of S.blues.entries()) {                              // el equipo entrena al fondo (gris)
      const a = t * .6 + k * .9; const xz = [-17 + 6 * Math.cos(a), -11 + 5 * Math.sin(a)];
      put(p, xz, .8); face(p, xz, [xz[0] - Math.sin(a), xz[1] + Math.cos(a)]); pose(p, { run: .55, phase: t * 8 + k }); tint(p, .75);
    }
  }

  function nextSat(t) {                                                    // el sábado siguiente, junto al coche
    const T = S.T; light('night');
    const dp = [56.4, 5.4]; put(S.dad, dp, 1); tint(S.dad, 0);
    const tp = track([[T.SABSIG, [47.5, 2.4]], [T.SABSIG + 2.2, [56, 2.6]], [T.COMO + 1, [60, 1.6]], [T.LECCION, [63, -1]]], t); put(S.toni, tp, 1); tint(S.toni, 0);
    face(S.toni, tp, [tp[0] + 3, tp[1]]); pose(S.toni, { walk: 1, phase: t * 6.5 });
    S.netbag.visible = true; S.netbag.position.set(tp[0] - .3, .05, tp[1] + .3);
    const kp = track([[T.SABSIG + 1.2, [45, 1.5]], [T.COMO, [55.2, 4.0]]], t); put(S.dani, kp, .8); tint(S.dani, 0);
    const kw = t < T.COMO; face(S.dani, kp, kw ? [kp[0] + 4, kp[1] + 1] : dp); pose(S.dani, kw ? { walk: 1, phase: t * 6.5 } : { mood: t > T.COMO + 1.5 ? .3 : 0 });
    S.bag.visible = true; S.bag.position.set(kp[0] - .25, 0, kp[1] + .35);
    if (t < T.COMO) { face(S.dad, dp, tp); const nod = clamp((t - T.SABSIG - 1.6) / .4) * (1 - clamp((t - T.SABSIG - 2.6) / .4)); pose(S.dad, { headDown: .45 * nod, mood: .1 }); ring(S.toni, t, false); }
    else { face(S.dad, dp, kp); pose(S.dad, { mood: .3 }); const a = S.dad.userData.arms[1]; a.sh.rotation.x = -.6; a.sh.rotation.z = .25; a.el.rotation.x = -.4; ring(S.dani, t, true); }
    for (const [k, p] of S.parents.entries()) { const pp = [62 + k * 1.8, -5 - k]; put(p, pp, 1); face(p, pp, [pp[0] + 1, pp[1] + 4]); pose(p, {}); tint(p, .7); }
  }

  function lesson(t) {                                                     // de lejos: padre e hijo al coche; Toni se va
    const T = S.T; light('night');
    const a = track([[T.LECCION, [55.6, 4.6]], [T.SIG, [57.6, 5.2]]], t);
    put(S.dad, a, 1); put(S.dani, [a[0] - .9, a[1] - .5], .8); face(S.dad, a, [60, 5.4]); face(S.dani, [a[0] - .9, a[1] - .5], [60, 5.4]);
    pose(S.dad, { walk: 1, phase: t * 5 }); pose(S.dani, { walk: 1, phase: t * 5 + 1, mood: .3 }); tint(S.dad, 0); tint(S.dani, 0);
    S.bag.visible = true; S.bag.position.set(a[0] - 1.1, 0, a[1] - .1);
    const tp = track([[T.LECCION, [62, -2]], [T.SIG, [68, -3]]], t); put(S.toni, tp, 1); face(S.toni, tp, [72, -3]); pose(S.toni, { walk: 1, phase: t * 6 }); tint(S.toni, .55);
  }

  function huddle(t) {                                                     // mañana: el capitán (corro del equipo)
    const T = S.T; light('day');
    put(S.toni, [0, -2.4], 1); face(S.toni, [0, -2.4], [0, 1]); pose(S.toni, { hold: 1, mood: .3 }); tint(S.toni, .55);
    const all = [...S.blues, S.dani];
    all.forEach((p, k) => { const an = Math.PI * .1 + k / all.length * Math.PI * 1.8; const xz = [2.4 * Math.cos(an + Math.PI), 2.4 * Math.sin(an) * .9 + .4]; put(p, xz, .8); face(p, xz, [0, -.6]); pose(p, { mood: .2 }); tint(p, p === S.blues[2] ? 0 : .7); });
    S.band.visible = true; ring(S.blues[2], t, true);
    const u = S.blues[2].userData; u.arms[0].sh.rotation.z = .25;
  }

  window.renderAt = function (t) {
    const { T, scene, cam, r } = S; hideAll();
    if (t < T.SAB) parking(t);
    else if (t < T.SALIDA) bench(t);
    else if (t < T.COCHE) parking(t);
    else if (t < T.LUN) car(t);
    else if (t < T.SABSIG) monday(t);
    else if (t < T.LECCION) nextSat(t);
    else if (t < T.SIG) lesson(t);
    else if (t < T.PREG) huddle(t);
    else { nextSat(T.COMO + 3 + (t - T.PREG) * .2); }
    camAt(cam, S.keys, t);
    r.render(scene, cam);
  };
})();
