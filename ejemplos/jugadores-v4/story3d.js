// PRUEBA del motor de jugadores v4 (26-12-2026), segunda versión tras Miguel: «Se ve muy mal. Movimientos poco naturales,
// lageados, poco fluidos. El número le va saltando en la espalda».
// Cambios: (1) la zancada se integra con la velocidad (antes pegaba saltos al acelerar o frenar), (2) el dorsal va pintado en la
// tela, (3) nada de gestos hechos a mano: el despeje es una CAPTURA REAL de un futbolista (CMU 10_03, «kick soccer ball») pasada
// al maniquí, y la carga con el hombro (no hay captura) se quita. Jugada: Bruno (el 10, peto naranja) conduce y se la deja larga;
// Leo (el 4) sale a por él en diagonal, llega antes, frena, se perfila y despeja con la derecha. Cámara lenta del despeje.
// Campo: centro en el origen; se ataca hacia z negativo. Jugadores a tamaño real.
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  const SL0 = 3.05, SL1 = 5.25, SLK = .4;                           // cámara lenta (tiempo del vídeo)
  const sceneT = t => t < SL0 ? t : t < SL1 ? SL0 + (t - SL0) * SLK : SL0 + (SL1 - SL0) * SLK + (t - SL1);
  const CLIP = '10_03', C0 = .30;                                     // la captura entra en su segundo 0,30 (ya en marcha)
  const TLONG = 2.0;                                                  // Bruno se la deja larga

  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.6; sun.color.set(0xffc590); sun.position.set(-60, 34, -10); hemi.intensity = 1.05; hemi.color.set(0xb0c6ff); r.toneMappingExposure = 1.05;
    setSky(scene, '#24345e', '#f0a060');
    await loadAthletes();
    S.bruno = makeAthlete({ num: 10, name: 'Bruno', shirt: 0xff6a12, socks: 0x2460ce, shorts: 0x10182c, stripe: 0xffd2a8, skin: 0, hair: 0, height: 1.74 });
    S.leo = makeAthlete({ num: 4, name: 'Leo', shirt: 0x2460ce, socks: 0x2460ce, shorts: 0x10182c, skin: 2, hair: 2, height: 1.82 });
    scene.add(S.bruno, S.leo);
    S.gk = makeAthlete({ num: 1, shirt: 0xe8c020, socks: 0xe8c020, shorts: 0x222226, stripe: 0x222226, skin: 1, hair: 4, height: 1.85 }); scene.add(S.gk);
    S.extra = [];
    for (let i = 0; i < 4; i++) { const p = makeAthlete({ num: [6, 8, 3, 11][i], shirt: i % 2 ? 0xff6a12 : 0x2460ce, socks: 0x2460ce, skin: i + 3, hair: i + 1 }); scene.add(p); S.extra.push(p); }
    S.ball = makeBall(); scene.add(S.ball);
    await loadRunCycles(S.leo);                                       // 3.ª prueba: carreras reales (CMU) en vez de las de videojuego
    S.mk = await loadMocap(CLIP, S.leo);
    // en la captura: cuándo toca el balón (pie derecho rápido y abajo) y dónde están cadera y pie en ese momento
    const H = S.leo.userData.H, v = new THREE.Vector3(), L = S.leo; let prev = null; S.tc = null;
    let best = 0;                                                     // golpeo = el fotograma antes de la máxima velocidad del pie
    for (let i = Math.round(C0 * 60); i < S.mk.n - 1; i++) {
      const tc = i / 60; poseAthlete(L, { sp: 0, t: 0 }); const hp = applyMocap(L, S.mk, tc, 1); L.position.set(hp[0] * H, 0, hp[2] * H); L.rotation.set(0, 0, 0); L.updateMatrixWorld(true);
      L.userData.bones.toeR.getWorldPosition(v); if (prev) { const sp = v.distanceTo(prev) * 60; if (sp > best) { best = sp; S.tc = tc - 1 / 60; S.toeC = [prev.x, prev.z]; } } prev = v.clone();
    }
    console.log('contacto en la captura', S.tc);
    const hipAt = tc => { const hp = applyMocap(L, S.mk, tc, 0); return [hp[0] * H, hp[2] * H]; };
    S.hip0 = hipAt(C0);
    // dónde se despeja: el balón espera a Leo aquí. Leo entra en la captura en TE, en dirección YAW
    S.TC = 3.35; S.TE = S.TC - (S.tc - C0);
    S.YAW = Math.PI + .55;                                            // hacia la portería, abierto: se cruza por delante de Bruno
    const rot = (x, z) => [x * Math.cos(S.YAW) + z * Math.sin(S.YAW), -x * Math.sin(S.YAW) + z * Math.cos(S.YAW)];
    S.PC = [2.4, -26.6];                                              // punto de contacto (balón)
    const toeRel = rot(S.toeC[0] - S.hip0[0], S.toeC[1] - S.hip0[1]); S.anchor = [S.PC[0] - toeRel[0], S.PC[1] - toeRel[1]];   // cadera en TE
    S.mocPos = tt => { const hp = hipAt(C0 + (tt - S.TE)); const d = rot(hp[0] - S.hip0[0], hp[1] - S.hip0[1]); return [S.anchor[0] + d[0], S.anchor[1] + d[1]]; };
    const dir = [Math.sin(S.YAW), Math.cos(S.YAW)], e = S.anchor;
    const LK = [[-1, [1.4, -9.0]], [0, [2.2, -14.0]], [1.0, [3.0, -19.0]], [S.TE - .75, [e[0] - dir[0] * 3.4, e[1] - dir[1] * 3.4]], [S.TE - .3, [e[0] - dir[0] * 1.1, e[1] - dir[1] * 1.1]], [S.TE, e], [S.TE + 1, [e[0] + dir[0] * 2.2, e[1] + dir[1] * 2.2]]];
    S.fLpath = tt => trackSmooth(LK, tt);
    S.fL = tt => { const w = clamp((tt - S.TE) / .3); if (w <= 0) return S.fLpath(tt); const a = S.fLpath(Math.min(tt, S.TE + .3)), b = S.mocPos(tt); const k = ease(w); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
    // Bruno: conduce a ~4,6 m/s, se la deja larga y frena al ver que Leo llega antes
    const BK = [[-1, [5.5, -5.0]], [0, [5.0, -9.5]], [2.0, [3.9, -18.6]], [2.9, [3.5, -22.4]], [3.7, [3.4, -24.0]], [4.6, [3.4, -24.4]], [9, [3.4, -24.5]]];
    S.fB = tt => trackSmooth(BK, tt); S.hB = tt => heading(S.fB, tt);
    S.dribB = tt => { const p = S.fB(tt), hd = S.hB(tt), fr = (pathDist(S.fB, 0, tt) / 4.4) % 1; const ahead = .75 + .7 * Math.sin(Math.PI * fr); return [p[0] + Math.sin(hd) * ahead, p[1] + Math.cos(hd) * ahead]; };
    S.pLong = S.dribB(TLONG);
    S.out = [S.PC[0] - 21, S.PC[1] - 14];                             // despeje fuera, hacia la banda
    S.ballAt = tt => {
      if (tt < TLONG) return [...S.dribB(tt), 0];
      if (tt < S.TC) { const u = passU((tt - TLONG) / (S.TC - TLONG)); return [lerp(S.pLong[0], S.PC[0], u), lerp(S.pLong[1], S.PC[1], u), 0]; }
      const u = clamp((tt - S.TC) / 1.5); return [lerp(S.PC[0], S.out[0], u), lerp(S.PC[1], S.out[1], u), 7.5 * u * (1 - u)];
    };
    S.ring = new THREE.Mesh(new THREE.RingGeometry(.34, .4, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    S.ring.rotation.x = -Math.PI / 2; scene.add(S.ring);
  };
  const avg = (fn, tt, w = .35) => { let x = 0, z = 0; for (let k = -4; k <= 4; k++) { const p = fn(tt + k * w / 4); x += p[0]; z += p[1]; } return [x / 9, z / 9]; };
  function drive(p, fn, tt, look, extra = {}) {
    const xz = fn(tt); p.position.set(xz[0], 0, xz[1]); p.rotation.y = heading(fn, tt, look);
    const g = athleteGait(p, fn, 0, tt);
    const h1 = heading(fn, tt - .25, look), h2 = heading(fn, tt + .25, look); let dh = h2 - h1; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    poseAthlete(p, Object.assign({ sp: g.sp, phase: g.phase, t: tt, lean: clamp(-dh * .8, -1, 1) * clamp(g.sp / 5) }, extra));
    return xz;
  }
  window.renderAt = function (t) {
    const tt = sceneT(t), { cam, r, scene } = S;
    const bp = S.ballAt(tt);
    drive(S.bruno, S.fB, tt, tt > 2.6 ? [bp[0], bp[1]] : null);
    // Leo: carrera y, desde TE, la captura real del despeje (mezcla de 0,3 s)
    const L = S.leo, H = L.userData.H;
    if (tt < S.TE) drive(L, S.fL, tt, null);
    else {
      const w = ease(clamp((tt - S.TE) / .3));
      const xz = S.fL(tt); const g = athleteGait(L, S.fLpath, 0, Math.min(tt, S.TE + .3));
      poseAthlete(L, { sp: g.sp * (1 - w), phase: g.phase, t: tt });
      const hp = applyMocap(L, S.mk, C0 + (tt - S.TE), w);
      L.position.set(xz[0], (hp[1] - S.mk.hipY) * H * w, xz[1]);
      const hRun = heading(S.fLpath, Math.min(tt, S.TE)); let d = S.YAW - hRun; d = Math.atan2(Math.sin(d), Math.cos(d)); L.rotation.y = hRun + d * w;
    }
    S.gk.position.set(clamp(bp[0] * .15, -2, 2), 0, -51); S.gk.rotation.y = Math.atan2(bp[0] - S.gk.position.x, bp[1] + 51); poseAthlete(S.gk, { sp: 0, t: tt, seed: 1.3 });
    S.extra.forEach((p, i) => { const f = u => [-26 + i * 3.5 + 2 * Math.sin(u * .4 + i), -14 - i * 6 + 5 * Math.sin(u * .25 + i * 2)]; drive(p, f, tt); });
    rollBall(S.ball, bp[0], bp[1], .11 + bp[2], .11);
    const ro = clamp((tt - (S.TC - .8)) / .25) * (1 - clamp((tt - S.TC) / .2)); S.ring.material.opacity = .8 * ro; S.ring.position.set(bp[0], .02, bp[1]);
    // cámara
    if (t < SL0) {                                                    // detrás de la jugada
      const m = avg(u => { const a = S.fB(u), b = S.fL(u); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, tt);
      cam.position.set(m[0] + 1.0, 2.7, m[1] + 8.6 - .3 * t); cam.lookAt(m[0] - .1, 1.0, m[1] - 4); cam.fov = 40;
    } else if (t < SL1) {                                             // cámara lenta, de lado y algo por delante del despeje
      const u = (t - SL0) / (SL1 - SL0), c = S.PC;
      cam.position.set(c[0] + 4.9 - .7 * u, 1.3, c[1] - 3.2 + .5 * u); cam.lookAt(c[0] - .5, .9, c[1] + .9 - .4 * u); cam.fov = 40;
    } else {                                                          // el balón sale hacia la banda; Leo y Bruno, de espaldas
      const u = ease(clamp((t - SL1) / 2.2)), c = S.PC, f = [lerp(c[0], c[0] - 8, u), lerp(c[1], c[1] - 6, u)];
      cam.position.set(c[0] + 2.6 + 1.0 * u, 2.4 + .9 * u, c[1] + 7.2 + 1.0 * u); cam.lookAt(f[0], 1.1 + .8 * u, f[1]); cam.fov = 44;
    }
    cam.position.x += .015 * Math.sin(t * 1.3) + .007 * Math.sin(t * 3.1); cam.position.y += .01 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(scene, cam);
  };
})();
