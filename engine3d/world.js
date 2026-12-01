// antesdelos90 · mundo 3D low-poly (v1, 01-12-2026). Se carga en Chromium sin cabeza junto a three.min.js.
// Personajes con cara (niños y adultos), conos, campo con focos, grada, vestuario, balón y cámara de cine.
// Inspirado en los vídeos de historias en 3D que funcionan en TikTok: lugares reales, protagonista con cara, luz con ambiente.
(function () {
  const W = window; const T3 = THREE;
  const mat = (c, o = {}) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0, flatShading: true }, o));
  const basic = c => new T3.MeshBasicMaterial({ color: c });
  const box = (w, h, d, m) => { const g = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); g.castShadow = true; g.receiveShadow = true; return g; };
  const cyl = (r1, r2, h, m, s = 10) => { const g = new T3.Mesh(new T3.CylinderGeometry(r1, r2, h, s), m); g.castShadow = true; return g; };
  const sph = (r, m, w = 14, h = 10) => { const g = new T3.Mesh(new T3.SphereGeometry(r, w, h), m); g.castShadow = true; return g; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  W.U = { clamp, ease, lerp, mat, basic, box, cyl, sph };

  // ---------------------------------------------------------------- personaje
  const SKINS = [0xf0c8a0, 0xc99064, 0x8d5a3b, 0xe2b48a, 0x6b4128];
  const HAIRS = [0x2a1a10, 0x4a2e18, 0x111111, 0x8a5a2a, 0x1c1c1c];
  // opts: shirt, shorts, socks, skin(i), hair(i), kid(bool), num, tracksuit(bool), gk
  W.makePerson = function (o = {}) {
    const s = o.kid ? .78 : 1.0;
    const root = new T3.Group(); const body = new T3.Group(); root.add(body);
    const skin = mat(SKINS[(o.skin || 0) % SKINS.length], { flatShading: false, roughness: .7 }); const hair = mat(HAIRS[(o.hair || 0) % HAIRS.length]);
    const shirt = mat(o.shirt || 0x2460ce); const shorts = mat(o.shorts || 0x10182c); const socks = mat(o.socks || 0xeeeeee); const boot = mat(0x141414);
    const legs = [];
    for (const sx of [-1, 1]) {
      const hip = new T3.Group(); hip.position.set(sx * .13, .88, 0); body.add(hip);
      const thigh = cyl(.075, .065, .42, o.tracksuit ? shorts : skin); thigh.position.y = -.21; hip.add(thigh);
      const knee = new T3.Group(); knee.position.y = -.42; hip.add(knee);
      const shin = cyl(.065, .055, .42, o.tracksuit ? shorts : socks); shin.position.y = -.21; knee.add(shin);
      const foot = box(.12, .08, .24, boot); foot.position.set(0, -.44, .05); knee.add(foot);
      legs.push({ hip, knee });
    }
    if (!o.tracksuit) { const sh = box(.42, .2, .26, shorts); sh.position.y = .9; body.add(sh); }
    const torso = box(.46, .52, .26, shirt); torso.position.y = 1.24; body.add(torso);
    if (o.num) {                                                       // dorsal en la espalda
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.font = 'bold 44px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(o.num), 32, 34);
      const p = new T3.Mesh(new T3.PlaneGeometry(.26, .26), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(c), transparent: true }));
      p.position.set(0, 1.26, -.135); p.rotation.y = Math.PI; body.add(p);
    }
    const arms = [];
    for (const sx of [-1, 1]) {
      const sh = new T3.Group(); sh.position.set(sx * .29, 1.45, 0); body.add(sh);
      const up = cyl(.06, .055, .3, shirt); up.position.y = -.15; sh.add(up);
      const el = new T3.Group(); el.position.y = -.3; sh.add(el);
      const fo = cyl(.05, .045, .28, o.tracksuit ? shirt : skin); fo.position.y = -.14; el.add(fo);
      const hand = sph(.055, skin, 8, 6); hand.position.y = -.3; el.add(hand);
      arms.push({ sh, el, hand });
    }
    const neck = cyl(.07, .07, .1, skin); neck.position.y = 1.54; body.add(neck);
    const head = new T3.Group(); head.position.y = 1.62; body.add(head);
    const hs = .19; const skull = sph(hs, skin, 16, 12); skull.position.y = hs; head.add(skull);
    const hairC = new T3.Mesh(new T3.SphereGeometry(hs * 1.05, 16, 10, 0, Math.PI * 2, 0, Math.PI * .42), hair); hairC.position.y = hs + .02; hairC.rotation.x = -.35; head.add(hairC);
    const eyeM = basic(0x111111); const white = basic(0xffffff);
    const eyes = [];
    for (const sx of [-1, 1]) {
      const w = sph(.027, white, 8, 6); w.position.set(sx * .07, hs + .03, hs * .9); w.scale.z = .5; head.add(w);
      const e = sph(.017, eyeM, 8, 6); e.position.set(sx * .07, hs + .03, hs * .98); head.add(e); eyes.push(e);
      const br = box(.07, .014, .01, hair); br.position.set(sx * .07, hs + .09, hs * .95); br.rotation.z = -sx * .1; head.add(br); eyes.push(br);
    }
    const mouth = box(.08, .018, .01, basic(0x5a2020)); mouth.position.set(0, hs - .07, hs * .96); head.add(mouth);
    if (o.cap) { const cp = cyl(.2, .2, .07, mat(o.cap)); cp.position.y = hs + .13; head.add(cp); const v = box(.2, .02, .16, mat(o.cap)); v.position.set(0, hs + .1, .2); head.add(v); }
    let clip = null;
    if (o.clipboard) { clip = box(.22, .3, .02, mat(0x8a6a3a)); const pap = box(.18, .24, .005, basic(0xf4f4f4)); pap.position.z = .015; clip.add(pap); clip.position.set(0, -.32, .08); clip.rotation.x = -.6; arms[0].el.add(clip); }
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
    const g = new T3.Group(); const L = 105, Wd = 68;
    const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d');
    for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#3f8f45' : '#46994c'; x.fillRect(0, i * 64, 512, 64); }
    for (let k = 0; k < 4000; k++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; x.fillRect(Math.random() * 512, Math.random() * 1024, 2, 2); }
    const tex = new T3.CanvasTexture(c); tex.anisotropy = 4;
    const grass = new T3.Mesh(new T3.PlaneGeometry(Wd + 10, L + 10), new T3.MeshStandardMaterial({ map: tex, roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
    const outer = new T3.Mesh(new T3.PlaneGeometry(400, 400), mat(0x2f6a36)); outer.rotation.x = -Math.PI / 2; outer.position.y = -.02; outer.receiveShadow = true; g.add(outer);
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
    const r = new T3.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(w, h); r.setPixelRatio(1);
    r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFSoftShadowMap; r.outputColorSpace = T3.SRGBColorSpace; r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    document.body.appendChild(r.domElement);
    const scene = new T3.Scene(); const cam = new T3.PerspectiveCamera(40, w / h, .05, 900);
    const hemi = new T3.HemisphereLight(0xcfe0ff, 0x30402a, .9); scene.add(hemi);
    const sun = new T3.DirectionalLight(0xffd9a8, 2.2); sun.position.set(-40, 30, 20); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); sun.shadow.bias = -.0005;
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
    const u = a === b ? 0 : ease((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
    cam.position.set(lerp(a[1][0], b[1][0], u), lerp(a[1][1], b[1][1], u), lerp(a[1][2], b[1][2], u));
    cam.lookAt(lerp(a[2][0], b[2][0], u), lerp(a[2][1], b[2][1], u), lerp(a[2][2], b[2][2], u));
    const f = lerp(a[3] || 40, b[3] || 40, u); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  };
  W.track = function (keys, t) {                                      // keys: [[t, [x, z]], ...]
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) { const [t0, a] = keys[i], [t1, b] = keys[i + 1]; if (t <= t1) { const u = ease((t - t0) / Math.max(1e-6, t1 - t0)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; } }
    return keys[keys.length - 1][1];
  };
  W.speed = function (fn, t) { const a = fn(t - .05), b = fn(t); return Math.hypot(b[0] - a[0], b[1] - a[1]) / .05; };
  W.face = function (obj, from, to) { if (Math.hypot(to[0] - from[0], to[1] - from[1]) > .01) obj.rotation.y = Math.atan2(to[0] - from[0], to[1] - from[1]); };
})();
