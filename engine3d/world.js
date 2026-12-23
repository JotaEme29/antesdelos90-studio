// antesdelos90 · mundo 3D low-poly (v1, 01-12-2026). Se carga en Chromium sin cabeza junto a three.min.js.
// Personajes con cara (niños y adultos), conos, campo con focos, grada, vestuario, balón y cámara de cine.
// Inspirado en los vídeos de historias en 3D que funcionan en TikTok: lugares reales, protagonista con cara, luz con ambiente.
(function () {
  const W = window; const T3 = THREE;
  const V3 = (W.MOTOR3D || 'v2') === 'v3';   // v3 (23-12, «más real»): estadio, césped de retransmisión, sombras de contacto y cámara viva
  W.V3 = V3;
  const mat = (c, o = {}) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0, flatShading: true }, o));
  const basic = c => new T3.MeshBasicMaterial({ color: c });
  const box = (w, h, d, m) => { const g = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); g.castShadow = true; g.receiveShadow = true; return g; };
  const cyl = (r1, r2, h, m, s = 10) => { const g = new T3.Mesh(new T3.CylinderGeometry(r1, r2, h, s), m); g.castShadow = true; return g; };
  const sph = (r, m, w = 14, h = 10) => { const g = new T3.Mesh(new T3.SphereGeometry(r, w, h), m); g.castShadow = true; return g; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  W.U = { clamp, ease, lerp, mat, basic, box, cyl, sph };

  // ---------------------------------------------------------------- personaje (v2, 19-12-2026)
  // Miguel, 19-12: «los jugadores con el cuerpo cuadrado, con la cabeza despegada o de color marrón, quizás se pueda mejorar».
  // v2: cuerpo redondeado (torso torneado, brazos y piernas en cápsula, botas redondas), cuello que entra en la cabeza,
  // piel con tonos naturales y sombreado suave (sin aspecto de barro), nariz, orejas y pelo que cubre la nuca.
  // Misma interfaz y mismas articulaciones que la v1 (userData: body, legs, arms, head, mouth, clip): las historias no cambian.
  const SKINS = [0xf2cfae, 0xdcae88, 0xb98260, 0xeac39f, 0x8a5c40];
  const HAIRS = [0x2a1a10, 0x4a2e18, 0x111111, 0x8a5a2a, 0x1c1c1c];
  const smooth = (c, o = {}) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: .75, metalness: 0, flatShading: false }, o));
  const cap = (r, len, m) => { const g = new T3.Mesh(new T3.CapsuleGeometry(r, len, 6, 14), m); g.castShadow = true; return g; };
  let TORSO = null;
  function torsoGeo() {                                              // torso torneado: cintura, pecho y hombros redondeados
    if (TORSO) return TORSO;
    const P = [[.001, .97], [.185, .98], [.195, 1.08], [.215, 1.22], [.228, 1.36], [.222, 1.45], [.185, 1.51], [.11, 1.555], [.001, 1.565]].map(([r, y]) => new T3.Vector2(r, y));
    TORSO = new T3.LatheGeometry(P, 28); TORSO.scale(1, 1, .64); TORSO.computeVertexNormals(); return TORSO;
  }
  // opts: shirt, shorts, socks, skin(i), hair(i), kid(bool), num, tracksuit(bool), gk
  W.makePerson = function (o = {}) {
    const s = o.kid ? .78 : 1.0;
    const root = new T3.Group(); const body = new T3.Group(); root.add(body);
    const sc = SKINS[(o.skin || 0) % SKINS.length];
    const skin = smooth(sc, { roughness: .55, emissive: sc, emissiveIntensity: .1 }); const hair = smooth(HAIRS[(o.hair || 0) % HAIRS.length], { roughness: .9 });
    const shirt = smooth(o.shirt || 0x2460ce); const shorts = smooth(o.shorts || 0x10182c); const socks = smooth(o.socks || 0xeeeeee); const boot = smooth(0x141414, { roughness: .5 });
    const legs = [];
    for (const sx of [-1, 1]) {
      const hip = new T3.Group(); hip.position.set(sx * .115, .9, 0); body.add(hip);
      const thigh = cap(.078, .3, o.tracksuit ? shorts : skin); thigh.position.y = -.21; hip.add(thigh);
      const knee = new T3.Group(); knee.position.y = -.42; hip.add(knee);
      const shin = cap(.064, .3, o.tracksuit ? shorts : socks); shin.position.y = -.2; knee.add(shin);
      const foot = cap(.058, .13, boot); foot.rotation.x = Math.PI / 2; foot.scale.set(1, 1, .8); foot.position.set(0, -.43, .05); knee.add(foot);
      legs.push({ hip, knee });
    }
    if (!o.tracksuit) { const sh = new T3.Mesh(new T3.CylinderGeometry(.19, .2, .22, 24), shorts); sh.scale.z = .7; sh.position.y = .91; sh.castShadow = true; body.add(sh); }
    const torso = new T3.Mesh(torsoGeo(), shirt); torso.castShadow = true; body.add(torso);
    if (o.num) {                                                       // dorsal en la espalda
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.font = 'bold 44px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(o.num), 32, 34);
      const p = new T3.Mesh(new T3.PlaneGeometry(.26, .26), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(c), transparent: true }));
      p.position.set(0, 1.27, -.152); p.rotation.y = Math.PI; body.add(p);
    }
    const arms = [];
    for (const sx of [-1, 1]) {
      const sh = new T3.Group(); sh.position.set(sx * .255, 1.44, 0); body.add(sh);
      const sleeve = cap(.06, .07, shirt); sleeve.position.y = -.07; sh.add(sleeve);             // manga corta
      const up = cap(.052, .2, o.tracksuit ? shirt : skin); up.position.y = -.16; sh.add(up);
      const el = new T3.Group(); el.position.y = -.3; sh.add(el);
      const fo = cap(.047, .19, o.tracksuit ? shirt : skin); fo.position.y = -.13; el.add(fo);
      const hand = sph(.054, skin, 12, 10); hand.position.y = -.3; el.add(hand);
      arms.push({ sh, el, hand });
    }
    const neck = cyl(.062, .068, .2, skin, 14); neck.position.y = 1.58; body.add(neck);              // entra en el torso y en la cabeza
    const head = new T3.Group(); head.position.y = 1.6; body.add(head);
    const hs = .178; const skull = sph(hs, skin, 24, 18); skull.scale.set(1, 1.07, 1.03); skull.position.y = hs; head.add(skull);
    const jaw = sph(hs * .8, skin, 18, 12); jaw.scale.set(1, .7, .9); jaw.position.set(0, hs * .62, 0); head.add(jaw);
    const nose = sph(.026, skin, 10, 8); nose.scale.set(1, 1.2, 1); nose.position.set(0, hs - .02, hs * 1.0); head.add(nose);
    for (const sx of [-1, 1]) { const ear = sph(.04, skin, 10, 8); ear.scale.set(.5, 1, .8); ear.position.set(sx * hs * 1.0, hs + .0, -.01); head.add(ear); }
    const hairC = new T3.Mesh(new T3.SphereGeometry(hs * 1.07, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), hair); hairC.scale.set(1, 1.04, 1.04); hairC.position.y = hs + .01; hairC.rotation.x = -.42; hairC.castShadow = true; head.add(hairC);
    const nape = sph(hs * .98, hair, 18, 12); nape.scale.set(1, .75, .85); nape.position.set(0, hs + .02, -.045); head.add(nape);   // nuca
    const eyeM = basic(0x1a1410); const white = basic(0xffffff);
    for (const sx of [-1, 1]) {
      const w = sph(.03, white, 10, 8); w.position.set(sx * .066, hs + .03, hs * .9); w.scale.z = .45; head.add(w);
      const e = sph(.018, eyeM, 10, 8); e.position.set(sx * .066, hs + .03, hs * .97); head.add(e);
      const br = cap(.008, .05, hair); br.rotation.z = Math.PI / 2 - sx * .12; br.position.set(sx * .066, hs + .085, hs * .95); head.add(br);
    }
    const mouth = box(.07, .016, .01, basic(0x7a3a34)); mouth.position.set(0, hs - .075, hs * .99); head.add(mouth);
    if (o.cap) { const cp = cyl(.19, .19, .07, smooth(o.cap)); cp.position.y = hs + .15; head.add(cp); const v = box(.2, .02, .16, smooth(o.cap)); v.position.set(0, hs + .12, .2); head.add(v); }
    let clip = null;
    if (o.clipboard) { clip = box(.22, .3, .02, mat(0x8a6a3a)); const pap = box(.18, .24, .005, basic(0xf4f4f4)); pap.position.z = .015; clip.add(pap); clip.position.set(0, -.32, .08); clip.rotation.x = -.6; arms[0].el.add(clip); }
    if (V3) {
      for (const sx of [-1, 1]) { const hl = sph(.007, basic(0xffffff), 6, 4); hl.position.set(sx * .066 + .008, hs + .04, hs * 1.0); head.add(hl); }   // brillo en los ojos
      if (!o.tracksuit) { const col = new T3.Mesh(new T3.TorusGeometry(.085, .018, 8, 24), smooth(new T3.Color(o.shirt || 0x2460ce).multiplyScalar(.6))); col.rotation.x = Math.PI / 2; col.scale.z = .8; col.position.y = 1.55; body.add(col);
        for (const l of legs) { const band = new T3.Mesh(new T3.CylinderGeometry(.068, .068, .05, 14), smooth(new T3.Color(o.socks || 0xeeeeee).multiplyScalar(.55))); band.position.y = -.07; l.knee.add(band); } }
      root.add(W.blob());
    }
    root.scale.setScalar(s);
    root.userData = { body, legs, arms, head, mouth, kid: !!o.kid, clip };
    return root;
  };
  // pose: run (0..1), phase, sit, headDown, armsUp, clap(t), handsHead, mood (-1 triste .. 1 contento), look (rad), kick (0..1)
  W.pose = function (p, q = {}) {
    const u = p.userData; const ph = q.phase || 0; const run = q.run || 0; const walk = q.walk || 0;
    const sw = Math.sin(ph) * (run * .9 + walk * .45);
    u.body.position.y = Math.abs(Math.cos(ph)) * .05 * run;
    u.body.rotation.x = run * .18;
    u.legs.forEach((l, i) => { const k = i ? 1 : -1; l.hip.rotation.x = k * sw; l.knee.rotation.x = Math.max(0, -k * Math.sin(ph + .6)) * (run * 1.2 + walk * .5); });
    u.arms.forEach((a, i) => { const k = i ? -1 : 1; a.sh.rotation.set(k * sw * .9, 0, (i ? -1 : 1) * .08); a.el.rotation.x = -(run * .9 + walk * .2); });
    if (q.sit) { u.body.position.y = -.42; u.legs.forEach(l => { l.hip.rotation.x = -1.5; l.knee.rotation.x = 1.5; }); u.arms.forEach(a => { a.sh.rotation.x = -.5; a.el.rotation.x = -.9; }); }
    if (q.kick) { u.legs[1].hip.rotation.x = -1.1 * q.kick + .5 * (1 - q.kick); u.legs[1].knee.rotation.x = .3; }
    if (q.armsUp) u.arms.forEach((a, i) => { a.sh.rotation.x = -2.8 * q.armsUp; a.sh.rotation.z = (i ? -1 : 1) * .35 * q.armsUp; });
    if (q.handsHead) u.arms.forEach((a, i) => { a.sh.rotation.x = -2.4 * q.handsHead; a.sh.rotation.z = (i ? 1 : -1) * .5 * q.handsHead; a.el.rotation.x = -2.0 * q.handsHead; });
    if (q.clap) { const c = Math.abs(Math.sin(q.clap * 9)); u.arms.forEach((a, i) => { a.sh.rotation.x = -1.2; a.sh.rotation.z = 0; a.sh.rotation.y = (i ? 1 : -1) * (.5 + .35 * c); a.el.rotation.x = -.8; }); }
    if (q.hold) { u.arms[0].sh.rotation.x = -.9; u.arms[0].el.rotation.x = -.9; }        // sujeta la libreta
    u.head.rotation.x = (q.headDown || 0) * .7; u.head.rotation.y = q.look || 0;
    const m = q.mood || 0; u.mouth.scale.x = 1 + .4 * Math.abs(m); u.mouth.rotation.z = 0; u.mouth.position.y = (u.mouth.userData.y0 ??= u.mouth.position.y) + (m < 0 ? -.012 : .0);
    u.mouth.scale.y = m > .3 ? 2.2 : 1;
  };

  // ---------------------------------------------------------------- objetos
  let BLOBT = null;
  W.blob = function (r = .55) {                                       // sombra de contacto bajo los pies (v3): pega al jugador al suelo
    if (!BLOBT) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
      g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); BLOBT = new T3.CanvasTexture(c); }
    const m = new T3.Mesh(new T3.PlaneGeometry(r * 2, r * 2), new T3.MeshBasicMaterial({ map: BLOBT, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .015; m.renderOrder = 1; return m;
  };
  W.makeCone = function (s = 1) {
    const g = new T3.Group(); const o = mat(0xff7a1a, { roughness: .6 });
    const base = box(.34 * s, .03 * s, .34 * s, mat(0xe0620c)); base.position.y = .015 * s; g.add(base);
    const c = new T3.Mesh(new T3.ConeGeometry(.13 * s, .46 * s, 16, 1, true), o); c.position.y = .26 * s; c.castShadow = true; g.add(c);
    const band = new T3.Mesh(new T3.CylinderGeometry(.075 * s, .095 * s, .08 * s, 16, 1, true), mat(0xf6f6f2)); band.position.y = .25 * s; g.add(band);
    return g;
  };
  W.makeBall = function () {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#fafafa'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#151515';
    for (const [a, b] of [[16, 16], [64, 14], [110, 18], [40, 46], [90, 48]]) { x.beginPath(); for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2; x.lineTo(a + 9 * Math.cos(an), b + 9 * Math.sin(an)); } x.fill(); }
    if (V3) {                                                          // v3: balón de paneles, más liso y con brillo
      c.width = 512; c.height = 256; x.fillStyle = '#f7f7f5'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#1b1b1f'; x.strokeStyle = '#9a9a9a'; x.lineWidth = 2;
      for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) { const a = k * 85 + (row % 2) * 42 + 20, b = 40 + row * 88, R = row === 1 ? 26 : 20;
        x.beginPath(); for (let j = 0; j < 5; j++) { const an = j / 5 * Math.PI * 2 - Math.PI / 2; x.lineTo(a + R * Math.cos(an), b + R * Math.sin(an)); } x.closePath(); x.fill(); x.stroke(); }
      const tx = new T3.CanvasTexture(c); tx.colorSpace = T3.SRGBColorSpace; tx.anisotropy = 4;
      const mm = new T3.Mesh(new T3.SphereGeometry(.11, 32, 24), new T3.MeshStandardMaterial({ map: tx, roughness: .35 })); mm.castShadow = true; return mm;
    }
    const m = new T3.Mesh(new T3.SphereGeometry(.11, 16, 12), new T3.MeshStandardMaterial({ map: new T3.CanvasTexture(c), roughness: .5 }));
    m.castShadow = true; return m;
  };
  W.makeGoal = function (w = 7.32, h = 2.44, d = 2) {
    const g = new T3.Group(); const pm = mat(0xffffff, { roughness: .4 });
    for (const sx of [-1, 1]) { const p = cyl(.06, .06, h, pm, 8); p.position.set(sx * w / 2, h / 2, 0); g.add(p); }
    const bar = cyl(.06, .06, w, pm, 8); bar.rotation.z = Math.PI / 2; bar.position.y = h; g.add(bar);
    const pts = []; const st = .4;
    for (let x = -w / 2; x <= w / 2 + .01; x += st) pts.push(x, h, 0, x, h * .7, -d, x, h * .7, -d, x, 0, -d);
    for (let y = 0; y <= h * .7 + .01; y += st) pts.push(-w / 2, y, -d, w / 2, y, -d);
    for (const sx of [-1, 1]) for (let z = 0; z >= -d; z -= st) pts.push(sx * w / 2, 0, z, sx * w / 2, h + (h * .7 - h) * (-z / d), z);
    const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    g.add(new T3.LineSegments(geo, new T3.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: .55 })));
    return g;
  };
  // campo: 68 x 105, centro en el origen, portería rival en z = -52.5 (hacia donde mira la cámara por defecto)
  W.makePitch = function (o = {}) {
    if (V3) return W.makeStadium(o);
    const g = new T3.Group(); const L = 105, Wd = 68;
    const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d');
    for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#3f8f45' : '#46994c'; x.fillRect(0, i * 64, 512, 64); }
    for (let k = 0; k < 4000; k++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; x.fillRect(Math.random() * 512, Math.random() * 1024, 2, 2); }
    const tex = new T3.CanvasTexture(c); tex.anisotropy = 4;
    const grass = new T3.Mesh(new T3.PlaneGeometry(Wd + 10, L + 10), new T3.MeshStandardMaterial({ map: tex, roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
    // hierba de fuera: cuatro franjas alrededor del césped, sin pisarlo (v2.1, 21-12: un plano grande debajo del césped se
    // colaba por encima en los planos altos del render de GitHub y daba fotogramas oscuros sueltos)
    { const om = mat(0x2f6a36), ex = (Wd + 10) / 2, ez = (L + 10) / 2, R = 200;
      for (const [x0, x1, z0, z1] of [[-R, -ex, -R, R], [ex, R, -R, R], [-ex, ex, ez, R], [-ex, ex, -R, -ez]]) {
        const o = new T3.Mesh(new T3.PlaneGeometry(x1 - x0, z1 - z0), om); o.rotation.x = -Math.PI / 2; o.position.set((x0 + x1) / 2, -.02, (z0 + z1) / 2); o.receiveShadow = true; g.add(o); } }
    const lm = basic(0xf2f2f2); const line = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0); const m = new T3.Mesh(new T3.PlaneGeometry(.12, len), lm); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x1 - x0, z1 - z0); m.position.set((x0 + x1) / 2, .01, (z0 + z1) / 2); g.add(m); };
    const hx = Wd / 2, hz = L / 2;
    line(-hx, -hz, hx, -hz); line(-hx, hz, hx, hz); line(-hx, -hz, -hx, hz); line(hx, -hz, hx, hz); line(-hx, 0, hx, 0);
    for (const s of [-1, 1]) { line(-20.15, s * hz, -20.15, s * (hz - 16.5)); line(20.15, s * hz, 20.15, s * (hz - 16.5)); line(-20.15, s * (hz - 16.5), 20.15, s * (hz - 16.5));
      line(-9.15, s * hz, -9.15, s * (hz - 5.5)); line(9.15, s * hz, 9.15, s * (hz - 5.5)); line(-9.15, s * (hz - 5.5), 9.15, s * (hz - 5.5)); }
    const ring = new T3.Mesh(new T3.RingGeometry(9.09, 9.21, 64), lm); ring.rotation.x = -Math.PI / 2; ring.position.y = .01; g.add(ring);
    const g1 = W.makeGoal(); g1.position.z = -hz; g.add(g1); const g2 = W.makeGoal(); g2.position.z = hz; g2.rotation.y = Math.PI; g.add(g2);
    // valla y focos
    const fm = mat(0x5a6470); for (const s of [-1, 1]) { const f = box(.05, 1.1, L + 16, fm); f.position.set(s * (hx + 6), .55, 0); g.add(f); }
    g.userData.lamps = [];
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const pole = cyl(.25, .35, 24, mat(0x7a8088), 8); pole.position.set(sx * (hx + 9), 12, sz * (hz - 8)); g.add(pole);
      const lamp = box(3.2, 1.6, .5, new T3.MeshBasicMaterial({ color: 0xfff6dc })); lamp.position.set(sx * (hx + 9), 24.2, sz * (hz - 8)); lamp.lookAt(0, 0, 0); g.add(lamp);
      g.userData.lamps.push(lamp);
    }
    return g;
  };
  // v3 (23-12): estadio. Césped de retransmisión (franjas de corte, matices y relieve), vallas publicitarias, gradas con público,
  // techo y focos. Mismo sistema de coordenadas que makePitch (68 x 105, centro en el origen; el banco de Toni en x = -38,5 cabe).
  W.makeStadium = function (o = {}) {
    const g = new T3.Group(); const L = 105, Wd = 68, hx = Wd / 2, hz = L / 2, MX = 9, MZ = 9;   // margen de césped
    const GW = Wd + 2 * MX, GL = L + 2 * MZ;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 2048; const x = c.getContext('2d');
    const PXZ = 2048 / GL, band = 5.5 * PXZ;                          // franjas de corte de 5,5 m a lo largo
    for (let i = 0; i * band < 2048; i++) { x.fillStyle = i % 2 ? '#4f9e4c' : '#5fae58'; x.fillRect(0, i * band, 1024, band + 1); }
    const PXX = 1024 / GW, bx = 5.5 * PXX * 2;                        // y un damero muy suave a lo ancho
    for (let j = 0; j * bx < 1024; j += 2) { x.fillStyle = 'rgba(255,255,255,.025)'; x.fillRect(j * bx, 0, bx, 2048); }
    for (let k = 0; k < 60000; k++) { const v = Math.random(); x.fillStyle = v < .5 ? `rgba(20,60,20,${Math.random() * .12})` : `rgba(160,210,120,${Math.random() * .08})`; x.fillRect(Math.random() * 1024, Math.random() * 2048, 1 + Math.random() * 2, 2 + Math.random() * 4); }
    for (let k = 0; k < 40; k++) { const gx = Math.random() * 1024, gy = Math.random() * 2048, rr = 40 + Math.random() * 120; const gr = x.createRadialGradient(gx, gy, 0, gx, gy, rr);
      gr.addColorStop(0, `rgba(${Math.random() < .5 ? '30,70,25' : '120,160,70'},.08)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(gx - rr, gy - rr, rr * 2, rr * 2); }
    // desgaste en las áreas y en el centro
    for (const [zz, rr] of [[-hz + 6, 10], [hz - 6, 10], [0, 12]]) { const gx = 512, gy = (zz + GL / 2) * PXZ, R = rr * PXX; const gr = x.createRadialGradient(gx, gy, 0, gx, gy, R);
      gr.addColorStop(0, 'rgba(120,110,60,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(gx - R, gy - R, R * 2, R * 2); }
    const tex = new T3.CanvasTexture(c); tex.anisotropy = 8; tex.colorSpace = T3.SRGBColorSpace;
    const bc = document.createElement('canvas'); bc.width = 512; bc.height = 1024; const y = bc.getContext('2d'); y.fillStyle = '#808080'; y.fillRect(0, 0, 512, 1024);
    for (let k = 0; k < 50000; k++) { y.fillStyle = Math.random() < .5 ? '#6a6a6a' : '#9a9a9a'; y.fillRect(Math.random() * 512, Math.random() * 1024, 1, 2); }
    const bump = new T3.CanvasTexture(bc); bump.wrapS = bump.wrapT = T3.RepeatWrapping; bump.repeat.set(6, 6);
    const grass = new T3.Mesh(new T3.PlaneGeometry(GW, GL), new T3.MeshStandardMaterial({ map: tex, bumpMap: bump, bumpScale: .6, roughness: .95 }));
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
    { const om = mat(0x2b5c31, { flatShading: false }), ex = GW / 2, ez = GL / 2, R = 220;                    // fuera del césped (anillo, sin pisarlo)
      for (const [x0, x1, z0, z1] of [[-R, -ex, -R, R], [ex, R, -R, R], [-ex, ex, ez, R], [-ex, ex, -R, -ez]]) {
        const q = new T3.Mesh(new T3.PlaneGeometry(x1 - x0, z1 - z0), om); q.rotation.x = -Math.PI / 2; q.position.set((x0 + x1) / 2, -.02, (z0 + z1) / 2); q.receiveShadow = true; g.add(q); } }
    const lm = new T3.MeshBasicMaterial({ color: 0xf4f4f0, transparent: true, opacity: .92 });
    const line = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0); const m = new T3.Mesh(new T3.PlaneGeometry(.12, len), lm); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x1 - x0, z1 - z0); m.position.set((x0 + x1) / 2, .01, (z0 + z1) / 2); g.add(m); };
    line(-hx, -hz, hx, -hz); line(-hx, hz, hx, hz); line(-hx, -hz, -hx, hz); line(hx, -hz, hx, hz); line(-hx, 0, hx, 0);
    for (const s of [-1, 1]) { line(-20.15, s * hz, -20.15, s * (hz - 16.5)); line(20.15, s * hz, 20.15, s * (hz - 16.5)); line(-20.15, s * (hz - 16.5), 20.15, s * (hz - 16.5));
      line(-9.15, s * hz, -9.15, s * (hz - 5.5)); line(9.15, s * hz, 9.15, s * (hz - 5.5)); line(-9.15, s * (hz - 5.5), 9.15, s * (hz - 5.5));
      const pen = new T3.Mesh(new T3.CircleGeometry(.12, 16), lm); pen.rotation.x = -Math.PI / 2; pen.position.set(0, .011, s * (hz - 11)); g.add(pen);
      const arc = new T3.Mesh(new T3.RingGeometry(9.09, 9.21, 48, 1, s < 0 ? Math.PI * .2 : Math.PI * 1.2, Math.PI * .6), lm); arc.rotation.x = -Math.PI / 2; arc.position.set(0, .011, s * (hz - 11)); g.add(arc); }
    const ring = new T3.Mesh(new T3.RingGeometry(9.09, 9.21, 64), lm); ring.rotation.x = -Math.PI / 2; ring.position.y = .01; g.add(ring);
    const spot = new T3.Mesh(new T3.CircleGeometry(.15, 16), lm); spot.rotation.x = -Math.PI / 2; spot.position.y = .011; g.add(spot);
    for (const s of [-1, 1]) { const gl = W.makeGoal(); gl.position.z = s * hz; if (s > 0) gl.rotation.y = Math.PI; g.add(gl);
      for (const sx of [-1, 1]) { const f = cyl(.02, .02, 1.5, mat(0xeeeeee), 6); f.position.set(sx * hx, .75, s * hz); g.add(f);                       // banderines
        const fl = new T3.Mesh(new T3.PlaneGeometry(.4, .3), new T3.MeshStandardMaterial({ color: 0xf0d020, side: T3.DoubleSide })); fl.position.set(sx * hx + .2, 1.35, s * hz); g.add(fl); } }
    // vallas publicitarias (LED) a 6 m de las bandas y 6 m de las líneas de fondo
    const ac = document.createElement('canvas'); ac.width = 1024; ac.height = 64; const z = ac.getContext('2d');
    const grd = z.createLinearGradient(0, 0, 1024, 0); grd.addColorStop(0, '#0c1424'); grd.addColorStop(.5, '#14223e'); grd.addColorStop(1, '#0c1424'); z.fillStyle = grd; z.fillRect(0, 0, 1024, 64);
    z.font = 'bold 40px Arial'; z.textBaseline = 'middle';
    for (let i = 0; i < 2; i++) { z.fillStyle = i % 2 ? '#ffd21a' : '#ffffff'; z.fillText(i % 2 ? '@antesdelos90' : 'ANTES DE LOS 90', 60 + i * 512, 34); }
    const adT = new T3.CanvasTexture(ac); adT.wrapS = T3.RepeatWrapping; adT.colorSpace = T3.SRGBColorSpace;
    const adBoard = (len, px, pz, ry) => { const t = adT.clone(); t.needsUpdate = true; t.repeat.set(len / 24, 1);
      const m = new T3.Mesh(new T3.BoxGeometry(len, .9, .12), [mat(0x222831), mat(0x222831), mat(0x222831), mat(0x222831),
        new T3.MeshBasicMaterial({ map: t }), new T3.MeshBasicMaterial({ map: t })]); m.position.set(px, .45, pz); m.rotation.y = ry; m.castShadow = true; g.add(m); };
    adBoard(L + 2 * MZ - 2, -(hx + MX - 1), 0, Math.PI / 2); adBoard(L + 2 * MZ - 2, hx + MX - 1, 0, Math.PI / 2);
    adBoard(Wd - 18, 0, -(hz + MZ - 1), 0); adBoard(Wd - 18, 0, hz + MZ - 1, 0);
    // gradas: cuatro tribunas inclinadas con público (instancias) y techo
    const seatM = mat(0x2a3140, { flatShading: false }), crowdCols = [0x2a4f9a, 0x23356a, 0x9aa0aa, 0x8a3a3a, 0x2a2a2e, 0x8a7a4a, 0x3a5a8a, 0x5a606a];
    const tribune = (len, depth, cx, cz, ry) => {
      const t = new T3.Group(); t.position.set(cx, 0, cz); t.rotation.y = ry; g.add(t);
      const rows = 26, rise = .42, run = .8;
      const wall = box(len, 1.6, .3, mat(0x39404c)); wall.castShadow = false; wall.position.set(0, .8, 0); t.add(wall);
      for (let r = 0; r < rows; r += 1) { const st = new T3.Mesh(new T3.BoxGeometry(len, rise, run), seatM); st.position.set(0, 1.6 + r * rise - rise / 2, -(.4 + r * run)); st.receiveShadow = true; t.add(st); }
      const n = Math.floor(len / .62) * rows; const geo = new T3.SphereGeometry(.2, 6, 4); geo.scale(1, 1.5, .9); const im = new T3.InstancedMesh(geo, new T3.MeshStandardMaterial({ roughness: .9 }), n);
      const M = new T3.Matrix4(), C = new T3.Color(); let k = 0;
      for (let r = 0; r < rows; r++) for (let i = 0; i < Math.floor(len / .62); i++) { if (Math.random() < .12) continue;
        M.makeTranslation(-len / 2 + .31 + i * .62 + (Math.random() - .5) * .12, 1.6 + r * rise + .3, -(.45 + r * run)); im.setMatrixAt(k, M);
        C.setHex(crowdCols[(Math.random() * crowdCols.length) | 0]).multiplyScalar(.55 + Math.random() * .3); im.setColorAt(k, C); k++; }
      im.count = k; t.add(im);
      const roof = box(len + 2, .4, rows * run * .55, mat(0x59606c)); roof.castShadow = false; roof.position.set(0, 1.6 + rows * rise + 4.5, -(rows * run * .72)); t.add(roof);
      const lights = new T3.Mesh(new T3.BoxGeometry(len * .9, .25, .25), new T3.MeshBasicMaterial({ color: 0xfff7e0 })); lights.position.set(0, roof.position.y - .3, roof.position.z + rows * run * .27); t.add(lights);
      const back = box(len + 2, rows * rise + 6, .4, mat(0x2b313b)); back.castShadow = false; back.position.set(0, (rows * rise + 6) / 2, -(rows * run + .6)); t.add(back);
    };
    const off = 3.5;
    tribune(L + 2 * MZ + 4, 0, -(hx + MX + off), 0, Math.PI / 2); tribune(L + 2 * MZ + 4, 0, hx + MX + off, 0, -Math.PI / 2);
    tribune(Wd + 2 * MX, 0, 0, -(hz + MZ + off), 0); tribune(Wd + 2 * MX, 0, 0, hz + MZ + off, Math.PI);
    g.userData.lamps = [];
    return g;
  };
  W.makeStand = function (n = 14, seed = 3) {
    const g = new T3.Group(); const cm = mat(0x9aa3ad);
    for (let r = 0; r < 3; r++) { const s = box(22, .45, 1.2, cm); s.position.set(0, .25 + r * .45, r * 1.2); g.add(s); }
    const cols = [0xc04848, 0x3a6ab0, 0xe0b030, 0x5a8a4a, 0x7a4a9a, 0xdddddd, 0x303030];
    for (let i = 0; i < n; i++) { const r = i % 3; const p = W.makePerson({ shirt: cols[(i * 5 + seed) % cols.length], shorts: 0x2a2a34, tracksuit: true, skin: i + seed, hair: i });
      p.position.set(-10 + (i * 7.3 % 20), .45 + r * .45, r * 1.2 + .1); p.rotation.y = Math.PI; g.add(p); p.userData.seat = true; }
    return g;
  };
  // vestuario: sala de 10 x 7, puerta al sur (z = +3.5), pizarra al norte
  W.makeDressingRoom = function (board) {
    const g = new T3.Group(); const Wd = 10, D = 7, H = 3.2;
    const tc = document.createElement('canvas'); tc.width = tc.height = 256; const x = tc.getContext('2d');
    x.fillStyle = '#cfd6da'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#a9b2b8'; x.lineWidth = 3;
    for (let i = 0; i <= 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
    const tile = new T3.CanvasTexture(tc); tile.wrapS = tile.wrapT = T3.RepeatWrapping; tile.repeat.set(4, 2);
    const room = new T3.Mesh(new T3.BoxGeometry(Wd, H, D), new T3.MeshStandardMaterial({ map: tile, side: T3.BackSide, roughness: .9 }));
    room.position.y = H / 2; room.receiveShadow = true; g.add(room);
    const floor = new T3.Mesh(new T3.PlaneGeometry(Wd, D), mat(0x6b7780)); floor.rotation.x = -Math.PI / 2; floor.position.y = .005; floor.receiveShadow = true; g.add(floor);
    const wood = mat(0x9a6a3a);
    for (const [px, pz, ry, len] of [[-Wd / 2 + .4, 0, Math.PI / 2, D - 1], [Wd / 2 - .4, 0, Math.PI / 2, D - 1], [0, -D / 2 + .4, 0, Wd - 1.6]]) {
      const b = box(len, .08, .45, wood); b.position.set(px, .48, pz); b.rotation.y = ry; g.add(b);
      for (let k = -1; k <= 1; k += 2) { const l = box(.06, .48, .4, mat(0x444444)); l.position.set(px + (ry ? 0 : k * len / 2.4), .24, pz + (ry ? k * len / 2.4 : 0)); l.rotation.y = ry; g.add(l); }
    }
    for (let i = 0; i < 5; i++) {                                    // camisetas colgadas
      const sh = box(.42, .55, .04, mat(0x2460ce)); sh.position.set(-4 + i * .9, 1.9, -D / 2 + .05); g.add(sh);
    }
    const bc = document.createElement('canvas'); bc.width = 512; bc.height = 256; const y = bc.getContext('2d');
    y.fillStyle = '#f7f7f4'; y.fillRect(0, 0, 512, 256); y.strokeStyle = '#2a4aa0'; y.lineWidth = 5; y.fillStyle = '#2a4aa0'; y.font = 'bold 54px Arial';
    (board || (ctx => { ctx.fillText('25-0', 40, 90); ctx.strokeRect(300, 40, 170, 170); })) (y);
    const bd = new T3.Mesh(new T3.PlaneGeometry(2.0, 1.0), new T3.MeshStandardMaterial({ map: new T3.CanvasTexture(bc) }));
    bd.position.set(2.4, 1.95, -D / 2 + .02); g.add(bd); g.userData.board = bd;
    const lampM = new T3.Mesh(new T3.BoxGeometry(1.6, .08, .3), new T3.MeshBasicMaterial({ color: 0xfffbe8 })); lampM.position.set(0, H - .05, 0); g.add(lampM);
    const pl = new T3.PointLight(0xfff1d6, 18, 14, 1.6); pl.position.set(0, H - .4, 0); pl.castShadow = true; pl.shadow.mapSize.set(512, 512); g.add(pl);
    return g;
  };
  W.makeBag = function () { const g = new T3.Group(); const b = cyl(.35, .3, .6, mat(0x1a2a4a), 12); b.position.y = .3; g.add(b); return g; };

  // ---------------------------------------------------------------- escena, luz y cámara
  W.makeWorld = function (w, h) {
    const r = new T3.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true }); r.setSize(w, h); r.setPixelRatio(1);   // v2.1 (21-12): profundidad logarítmica, sin parpadeo del césped en planos altos
    r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFSoftShadowMap; r.outputColorSpace = T3.SRGBColorSpace; r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    document.body.appendChild(r.domElement);
    const scene = new T3.Scene(); const cam = new T3.PerspectiveCamera(40, w / h, .05, 900);
    const hemi = new T3.HemisphereLight(0xcfe0ff, 0x30402a, .9); scene.add(hemi);
    const sun = new T3.DirectionalLight(0xffd9a8, 2.2); sun.position.set(-40, 30, 20); sun.castShadow = true;
    sun.shadow.mapSize.set(V3 ? 4096 : 2048, V3 ? 4096 : 2048); Object.assign(sun.shadow.camera, V3 ? { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 260 } : { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); sun.shadow.bias = -.0005; if (V3) sun.shadow.normalBias = .02;
    scene.add(sun); scene.add(sun.target);
    const fill = new T3.PointLight(0xffffff, 1.2, 6, 1.5); cam.add(fill); fill.position.set(.4, .3, 0); scene.add(cam);   // luz de relleno pegada a la cámara (caras en primer plano)
    return { r, scene, cam, hemi, sun, fill };
  };
  // cielo con degradado (atardecer, noche, día)
  W.setSky = function (scene, top, bottom) {
    const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bottom); x.fillStyle = gr; x.fillRect(0, 0, 2, 256);
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; scene.background = t; scene.fog = new T3.Fog(new T3.Color(bottom), 120, 420);
  };
  // cámara: keys = [[t, [px,py,pz], [lx,ly,lz], fov?], ...] con transición suave; 'cut' entre planos = dos keys al mismo t
  W.camAt = function (cam, keys, t) {
    let a = keys[0], b = keys[0];
    for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
    if (t > keys[keys.length - 1][0]) a = b = keys[keys.length - 1];
    const cut = b[0] - a[0] < .1;                                    // v2.1 (21-12): tramo corto = corte seco, sin fotograma a medio camino
    const u = a === b ? 0 : cut ? (t < b[0] ? 0 : 1) : ease((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
    cam.position.set(lerp(a[1][0], b[1][0], u), lerp(a[1][1], b[1][1], u), lerp(a[1][2], b[1][2], u));
    if (V3) { const h = .5 + .5 * Math.min(1, cam.position.y / 6);       // v3: cámara al hombro, un movimiento muy leve (menos en planos cerrados)
      cam.position.x += .018 * h * Math.sin(t * 1.3) + .008 * h * Math.sin(t * 3.1); cam.position.y += .012 * h * Math.sin(t * 1.7 + 1); }
    cam.lookAt(lerp(a[2][0], b[2][0], u), lerp(a[2][1], b[2][1], u), lerp(a[2][2], b[2][2], u));
    const f = lerp(a[3] || 40, b[3] || 40, u); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  };
  W.track = function (keys, t) {                                      // keys: [[t, [x, z]], ...]
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) { const [t0, a] = keys[i], [t1, b] = keys[i + 1]; if (t <= t1) { const u = ease((t - t0) / Math.max(1e-6, t1 - t0)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; } }
    return keys[keys.length - 1][1];
  };
  // ---------------------------------------------------------------- movimiento fluido (v3.1, 23-12; Miguel: «la fluidez, el balón
  // como se mueve, los jugadores. Se siente muy fluido»). Todo sin estado: cada fotograma se calcula solo con t.
  // trackSmooth: como track, pero la velocidad es continua (curva de Hermite con tangentes de Catmull-Rom); solo frena donde el
  // jugador se para de verdad (dos claves seguidas en el mismo sitio, o el principio y el final).
  W.trackSmooth = function (keys, t) {
    const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
    const [t1, p1] = keys[i], [t2, p2] = keys[i + 1]; const h = Math.max(1e-6, t2 - t1), s = (t - t1) / h;
    const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .05;
    const tan = (j) => {                                               // tangente (m/s) en la clave j
      if (j <= 0 || j >= n - 1) return [0, 0];
      const [ta, pa] = keys[j - 1], [tb, pb] = keys[j], [tc, pc] = keys[j + 1];
      if (same(pa, pb) || same(pb, pc)) return [0, 0];
      const d = Math.max(1e-6, tc - ta); return [(pc[0] - pa[0]) / d, (pc[1] - pa[1]) / d];
    };
    const m1 = tan(i), m2 = tan(i + 1); const s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
    return [h00 * p1[0] + h10 * h * m1[0] + h01 * p2[0] + h11 * h * m2[0], h00 * p1[1] + h10 * h * m1[1] + h01 * p2[1] + h11 * h * m2[1]];
  };
  // distancia recorrida desde t0 hasta t (para que la zancada y el balón vayan al ritmo del suelo: sin patinar)
  W.pathDist = function (fn, t0, t, step = .08) {
    let d = 0, a = fn(t0); for (let u = t0 + step; u < t; u += step) { const b = fn(u); d += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; }
    const b = fn(t); return d + Math.hypot(b[0] - a[0], b[1] - a[1]);
  };
  // velocidad suavizada (m/s y dirección) mirando ±w segundos
  W.vel = function (fn, t, w = .2) { const a = fn(t - w), b = fn(t + w); const vx = (b[0] - a[0]) / (2 * w), vz = (b[1] - a[1]) / (2 * w); return [vx, vz, Math.hypot(vx, vz)]; };
  // orientación sin saltos: hacia donde corre cuando corre, hacia el balón cuando está parado, y una mezcla entre medias
  W.heading = function (fn, t, look) {
    const [vx, vz, sp] = W.vel(fn, t, .25); const p = fn(t);
    const aRun = Math.atan2(vx, vz), aLook = look ? Math.atan2(look[0] - p[0], look[1] - p[1]) : aRun;
    const k = clamp((sp - .4) / 1.6); let d = aRun - aLook; d = Math.atan2(Math.sin(d), Math.cos(d)); return aLook + d * k;
  };
  // pose de carrera ligada a la distancia: zancada de ~2,6 m (a escala de los jugadores del motor), trote y paso según la velocidad
  W.gait = function (fn, t, t0, stride = 2.6) {
    const [, , sp] = W.vel(fn, t, .15); const d = W.pathDist(fn, t0, t);
    return { run: clamp((sp - 1.2) / 5), walk: clamp(sp / 1.2) * (1 - clamp((sp - 1.2) / 3)), phase: d / stride * Math.PI * 2, sp };
  };
  // balón que rueda: el giro sale de dónde está (sin estado), así rueda cuando se mueve y se queda quieto cuando para
  W.rollBall = function (ball, x, z, y = .25, r = .25) { ball.position.set(x, y, z); ball.rotation.set(z / r, 0, -x / r); };
  // conducción: el balón va por delante, en la dirección de la carrera, y se aleja y vuelve con cada toque (cada ~2 zancadas)
  W.dribble = function (fn, t, t0, heading) {
    const p = fn(t); const g = W.gait(fn, t, t0); const fr = (W.pathDist(fn, t0, t) / 4.8) % 1;
    const ahead = .75 + (g.sp > .5 ? .9 * Math.sin(Math.PI * fr) : 0);
    return [p[0] + Math.sin(heading) * ahead, p[1] + Math.cos(heading) * ahead];
  };
  // pase: sale fuerte y frena (raso) o en parábola (por alto)
  W.passU = function (u, lofted) { u = clamp(u); return lofted ? u : 1 - Math.pow(1 - u, 2.2); };
  // el que no participa no está congelado: se balancea un poco, cambia el apoyo y mueve la cabeza hacia el balón
  W.idle = function (p, t, seed, toBall) {
    const u = p.userData; const k = Math.sin(t * 1.1 + seed) * .5 + .5;
    u.body.rotation.z = .03 * Math.sin(t * .9 + seed); u.body.position.y += .01 * Math.sin(t * 2.2 + seed);
    if (toBall !== undefined) { let d = toBall - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); u.head.rotation.y = clamp(d, -.9, .9); }
    u.legs[0].knee.rotation.x += .08 * k; u.legs[1].knee.rotation.x += .08 * (1 - k);
  };
  W.speed = function (fn, t) { const a = fn(t - .05), b = fn(t); return Math.hypot(b[0] - a[0], b[1] - a[1]) / .05; };
  W.face = function (obj, from, to) { if (Math.hypot(to[0] - from[0], to[1] - from[1]) > .01) obj.rotation.y = Math.atan2(to[0] - from[0], to[1] - from[1]); };
})();
