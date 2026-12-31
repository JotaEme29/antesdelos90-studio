// Modo táctico v1 (31-12-2026, prueba para Miguel: «para los vídeos largos de posiciones o sistemas… más pro, menos caricatura»,
// con referencias de @lavueltadeltraje y @como_se_juega_fut). Estilo de marca: césped oscuro estilizado (sin estadio), acento amarillo
// de «Antes de los 90», 11 contra 11 con jugadores con esqueleto y carreras capturadas (makeAthlete, v4), cámara alta en diagonal,
// aro y etiqueta en el protagonista, un dibujo cada vez (aros en los que presionan, zona entre líneas, flecha de pase).
// Capítulo de muestra: el 4-2-3-1 · el mediapunta entre líneas. Blancos (4-2-3-1) atacan hacia z negativo; rojos en 4-4-2.
(function () {
  const { ease, lerp, clamp } = U;
  const YEL = 0xffd21a, WHITE = 0xf2f2f2, NAVY = 0x1a2030, RED = 0xc62a3a, BLACK = 0x17181c;
  let S;
  const OURS = { GK: [0, 46], LCB: [-9, 31], RCB: [9, 31], LB: [-25, 21], RB: [25, 21], LP: [-6.5, 17.5], RP: [6.5, 18.5], LW: [-26, 1], RW: [26, 1], AM: [-1, 4], ST: [0, -9] };
  const RIV = { rGK: [0, -48], rLB: [21, -14], rLCB: [7, -15], rRCB: [-7, -15], rRB: [-21, -14], rLM: [20, 9], rLCM: [7, 10.5], rRCM: [-7, 10.5], rRM: [-20, 9], rF1: [4, 24], rF2: [-5, 24] };
  const NUM = { GK: 1, LCB: 4, RCB: 5, LB: 3, RB: 2, LP: 6, RP: 8, LW: 11, RW: 7, AM: 10, ST: 9, rGK: 1, rLB: 3, rLCB: 4, rRCB: 5, rRB: 2, rLM: 11, rLCM: 6, rRCM: 8, rRM: 7, rF1: 9, rF2: 10 };

  function tactPitch() {
    const g = new THREE.Group(); const L = 105, Wd = 68, hx = Wd / 2, hz = L / 2, M = 7;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1600; const x = c.getContext('2d');
    const n = 18; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#1f3d2c' : '#234433'; x.fillRect(0, i * 1600 / n, 1024, 1600 / n + 1); }
    const vg = x.createRadialGradient(512, 800, 300, 512, 800, 1000); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = vg; x.fillRect(0, 0, 1024, 1600);
    for (let k = 0; k < 20000; k++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .06})`; x.fillRect(Math.random() * 1024, Math.random() * 1600, 2, 2); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(Wd + 2 * M, L + 2 * M), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
    const out = new THREE.Mesh(new THREE.RingGeometry(70, 400, 4, 1), new THREE.MeshBasicMaterial({ color: 0x0b120e })); out.rotation.x = -Math.PI / 2; out.rotation.z = Math.PI / 4; out.position.y = -.03; g.add(out);
    const lm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 });
    const line = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0); const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, len), lm); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x1 - x0, z1 - z0); m.position.set((x0 + x1) / 2, .01, (z0 + z1) / 2); g.add(m); };
    line(-hx, -hz, hx, -hz); line(-hx, hz, hx, hz); line(-hx, -hz, -hx, hz); line(hx, -hz, hx, hz); line(-hx, 0, hx, 0);
    for (const s of [-1, 1]) { line(-20.15, s * hz, -20.15, s * (hz - 16.5)); line(20.15, s * hz, 20.15, s * (hz - 16.5)); line(-20.15, s * (hz - 16.5), 20.15, s * (hz - 16.5));
      line(-9.15, s * hz, -9.15, s * (hz - 5.5)); line(9.15, s * hz, 9.15, s * (hz - 5.5)); line(-9.15, s * (hz - 5.5), 9.15, s * (hz - 5.5));
      const arc = new THREE.Mesh(new THREE.RingGeometry(9.07, 9.23, 48, 1, s < 0 ? Math.PI * .2 : Math.PI * 1.2, Math.PI * .6), lm); arc.rotation.x = -Math.PI / 2; arc.position.set(0, .011, s * (hz - 11)); g.add(arc);
      const gl = makeGoal(); gl.position.z = s * hz; if (s > 0) gl.rotation.y = Math.PI; g.add(gl); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(9.07, 9.23, 64), lm); ring.rotation.x = -Math.PI / 2; ring.position.y = .01; g.add(ring);
    return g;
  }
  const flat = (geo, col, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; return m; };
  function ringFor(col) { const g = new THREE.Group(); const a = flat(new THREE.RingGeometry(.85, 1.1, 48), col, .95); const b = flat(new THREE.CircleGeometry(.85, 48), col, .18); a.position.y = .04; b.position.y = .035; g.add(a); g.add(b); return g; }
  function tag(text, bg, fg) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.font = '900 64px Arial'; const w = Math.min(500, x.measureText(text).width + 70);
    x.fillStyle = bg; x.beginPath(); x.roundRect((512 - w) / 2, 18, w, 92, 46); x.fill();
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(6, 1.5, 1); s.renderOrder = 10; return s;
  }
  function arrow(col) {
    const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide });
    const halo = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .25, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(.32, 1), m), glow = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), halo);
    const sh = new THREE.Shape(); sh.moveTo(-.95, 0); sh.lineTo(.95, 0); sh.lineTo(0, 1.9); sh.lineTo(-.95, 0);
    const head = new THREE.Mesh(new THREE.ShapeGeometry(sh), m);
    [shaft, glow, head].forEach(o => { o.rotation.x = -Math.PI / 2; g.add(o); }); g.position.y = .06; g.userData = { shaft, glow, head }; return g;
  }
  function setArrow(a, p, q, e) {
    if (e <= 0) { a.visible = false; return; } a.visible = true;
    const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) * e, sl = Math.max(.01, L - 1.9), { shaft, glow, head } = a.userData;
    a.rotation.y = Math.atan2(dx, dz); a.position.set(p[0], .06, p[1]);
    for (const o of [shaft, glow]) { o.scale.y = sl; o.position.z = sl / 2; }
    head.position.z = sl; head.rotation.z = 0;
  }
  const path = (keys, t) => t <= keys[0][0] ? keys[0][1] : t >= keys[keys.length - 1][0] ? keys[keys.length - 1][1] : trackSmooth(keys, t);

  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.background = new THREE.Color(0x0b120e); scene.fog = new THREE.Fog(0x0b120e, 110, 220);
    scene.add(tactPitch());
    sun.intensity = 1.9; sun.color.set(0xffffff); sun.position.set(-30, 60, 25); hemi.intensity = 1.25; hemi.color.set(0xdfe8ff); hemi.groundColor.set(0x22301f); r.toneMappingExposure = 1.0;
    await loadAthletes();
    const mk = (n, rival) => {
      const gk = n === 'GK' || n === 'rGK';
      const p = makeAthlete({ height: 1.80, num: NUM[n], skin: (NUM[n] * 7 + (rival ? 3 : 0)) % 5, hair: NUM[n] % 4,
        shirt: gk ? (rival ? 0x2a7d4f : 0xe8a020) : rival ? RED : WHITE, shorts: rival ? BLACK : NAVY, socks: gk ? (rival ? 0x2a7d4f : 0xe8a020) : rival ? RED : WHITE, stripe: rival ? 0xffffff : YEL });
      scene.add(p); return p;
    };
    S.P = {}; for (const n in OURS) S.P[n] = mk(n, false); for (const n in RIV) S.P[n] = mk(n, true);
    await loadRunCycles(S.P.AM); await loadGestures(S.P.AM, ['esperar']);
    S.ball = makeBall(); scene.add(S.ball);
    S.ringAM = ringFor(YEL); scene.add(S.ringAM); S.tagAM = tag('EL 10', '#ffd21a', '#111111'); scene.add(S.tagAM);
    S.ringP = [ringFor(0xff5a5a), ringFor(0xff5a5a)]; S.ringP.forEach(o => scene.add(o));
        S.zone = new THREE.Group(); { const f = flat(new THREE.PlaneGeometry(1, 1), YEL, .16); S.zone.add(f); S.zoneEdge = []; for (let i = 0; i < 4; i++) { const e = flat(new THREE.PlaneGeometry(1, 1), YEL, .85); S.zone.add(e); S.zoneEdge.push(e); } S.zoneFill = f; } scene.add(S.zone);
    S.arr = arrow(YEL); scene.add(S.arr);
  };

  // movimiento de cada jugador: su sitio + basculación hacia el balón + un leve vaivén; los que cuentan, con su recorrido
  function fnOf(n, T) {
    const base = OURS[n] || RIV[n], rival = !!RIV[n], ph = NUM[n] * 1.7 + (rival ? 1 : 0);
    const shift = u => { const bx = ballX(u, T); return rival ? .35 * bx : .25 * bx; };
    const sway = u => [1.1 * Math.sin(.5 * u + ph), .9 * Math.sin(.37 * u + ph * 1.3)];
    const def = u => { const s = sway(u); return [base[0] + shift(u) + s[0], base[1] + s[1]]; };
    const K = {
      rLCM: [[0, [7, 10.5]], [T.PRESS, [7, 11]], [T.PRESS + 1.8, [9.4, 17.6]], [T.TURN + 1, [9, 17]]],      // salen a presionar al doble pivote
      rRCM: [[0, [-7, 10.5]], [T.PRESS + .2, [-7, 11]], [T.PRESS + 2.0, [-5.8, 15.6]], [T.TURN + 1, [-5.5, 15]]],
      AM: [[0, [-1, 4]], [T.PRESS + 1.5, [-1, 4]], [T.PASS - .6, [1.8, 2.2]], [T.PASS + .8, [1.6, 1.8]], [T.TURN + .2, [1.6, 1.4]], [T.THRU, [2.6, -6.2]], [T.THRU + 3, [3.2, -9]]],
      ST: [[0, [0, -9]], [T.TURN, [.4, -10.5]], [T.THRU - .2, [-5.5, -17]], [T.THRU + 1.4, [-7.5, -25]], [T.THRU + 3, [-8, -29]]],
      rLCB: [[0, [7, -15]], [T.TURN + .4, [6.5, -15]], [T.THRU, [4.6, -12]], [T.THRU + 2, [3.5, -14]]],
      rRCB: [[0, [-7, -15]], [T.THRU, [-6.2, -15.8]], [T.THRU + 2.4, [-7.6, -23]]],
    };
    if (K[n]) return u => { const p = path(K[n], u), s = sway(u); return [p[0] + .3 * s[0], p[1] + .3 * s[1]]; };
    return def;
  }
  function ballX(u, T) { return u < T.PASS ? 5 : u < T.THRU ? 2 : -3; }
  function ballAt(t, T, F) {
    const carry = (n, lead = .7) => { const f = F[n], p = f(t), q = f(t + .15); const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) / d * lead, p[1] + (q[1] - p[1]) / d * lead]; };
    if (t < T.PASS) { const p = F.RP(t); return [p[0] - .5, p[1] - .6]; }
    if (t < T.PASS + .8) { const a = F.RP(T.PASS), b = F.AM(T.PASS + .8), e = passU((t - T.PASS) / .8); return [lerp(a[0] - .5, b[0] + .4, e), lerp(a[1] - .6, b[1] + .6, e)]; }
    if (t < T.THRU) { const p = F.AM(t); return t < T.TURN ? [p[0] + .4, p[1] + .6] : carry('AM'); }
    if (t < T.THRU + 1.0) { const a = carry('AM'), b = F.ST(T.THRU + 1.0), e = passU((t - T.THRU) / 1.0); return [lerp(a[0], b[0], e), lerp(a[1], b[1] - .9, e)]; }
    return carry('ST', .8);
  }
  window.renderAt = function (t) {
    const { cam, r, T } = S;
    const F = {}; for (const n in S.P) F[n] = fnOf(n, T);
    const b = ballAt(t, T, F); rollBall(S.ball, b[0], b[1]);
    for (const n in S.P) {
      const p = S.P[n], fn = F[n], xz = fn(t); p.position.set(xz[0], 0, xz[1]);
      const g = athleteGait(p, fn, Math.max(0, t - 4), t);
      const look = n === 'AM' && t > T.TURN ? [xz[0] + .5, xz[1] - 5] : b;
      p.rotation.y = heading(fn, t, look);
      poseAthlete(p, { sp: g.sp, phase: g.phase, t });
    }
    // aro y etiqueta del 10
    const am = F.AM(t); S.ringAM.position.set(am[0], 0, am[1]); S.tagAM.position.set(am[0], 3.3, am[1]);
    const showP = t > T.PRESS + .6 && t < T.PASS; S.ringP.forEach((o, i) => { o.visible = showP; const q = F[i ? 'rRCM' : 'rLCM'](t); o.position.set(q[0], 0, q[1]); });
    const zA = ease(clamp((t - T.ZONE) / .5)) * (1 - ease(clamp((t - T.PASS - .9) / .5)));
    S.zone.visible = zA > .01;
    if (S.zone.visible) { const x0 = -15, x1 = 15, z0 = -12, z1 = 7 + 1.5 * clamp((t - T.ZONE) / 2), wz = z1 - z0, wx = x1 - x0, k = .25;
      S.zoneFill.scale.set(wx, wz, 1); S.zoneFill.position.set(0, .04, (z0 + z1) / 2); S.zoneFill.material.opacity = (.13 + .05 * Math.sin(t * 5)) * zA;
      const E = [[0, z0, wx, k], [0, z1, wx, k], [x0, (z0 + z1) / 2, k, wz], [x1, (z0 + z1) / 2, k, wz]];
      E.forEach(([x, z, sx, sz], i) => { const e = S.zoneEdge[i]; e.scale.set(sx, sz, 1); e.position.set(x, .045, z); e.material.opacity = .85 * zA; }); }
    if (t > T.PASS - .5 && t < T.PASS + 1.4) setArrow(S.arr, F.RP(T.PASS - .5), F.AM(T.PASS + .8), ease(clamp((t - T.PASS + .5) / .6)));
    else if (t > T.THRU - .6 && t < T.THRU + 1.8) setArrow(S.arr, F.AM(T.THRU), F.ST(T.THRU + 1), ease(clamp((t - T.THRU + .6) / .6)));
    else S.arr.visible = false;
    // cámara alta en diagonal que sigue el juego despacio
    const u = ease(clamp(t / T.END));
    const fx = lerp(2, 0, u), fz = lerp(6, -6, u);
    cam.fov = 29; cam.position.set(fx + 36, 27 - 2 * u, fz + 9); cam.lookAt(fx - 2, 0, fz);
    cam.position.x += .02 * Math.sin(t * .9); cam.position.y += .015 * Math.sin(t * 1.3);
    cam.updateProjectionMatrix(); r.render(S.scene, cam);
  };
})();
