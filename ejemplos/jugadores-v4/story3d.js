// PRUEBA del motor de jugadores v4 (26-12-2026, Miguel: «haz una prueba. Sería el próximo salto de mejora»).
// Entrenamiento del equipo de Toni: Bruno (el 10, con peto naranja) conduce hacia la portería; Leo (el 4, central) le persigue,
// se pone a su altura, hombro con hombro, y le roba el balón con la derecha. Cámara de retransmisión detrás, un plano a cámara
// lenta del robo y salida de Leo con el balón. Sin voz ni rótulos: es para comparar los jugadores con los del motor v3.
// Campo: centro en el origen; se ataca hacia z negativo (portería en z = -52,5). Jugadores a tamaño real (1,78 m).
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  // tiempo del vídeo -> tiempo de la jugada (del 5,3 al 7,8 del vídeo, la jugada va al 40 %: cámara lenta del robo)
  const SL0 = 5.3, SL1 = 7.8, SLK = .4;
  const sceneT = t => t < SL0 ? t : t < SL1 ? SL0 + (t - SL0) * SLK : SL0 + (SL1 - SL0) * SLK + (t - SL1);
  const KICK0 = 5.45, KICK1 = 6.05, CONTACT = 5.78;                 // golpeo de Leo (tiempo de la jugada)

  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = { ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.6; sun.color.set(0xffc590); sun.position.set(-60, 34, -10); hemi.intensity = .85; hemi.color.set(0xa8c0ff); r.toneMappingExposure = 1.0;
    setSky(scene, '#24345e', '#f0a060');
    await loadAthletes();
    S.bruno = makeAthlete({ num: 10, name: 'Bruno', shirt: 0xff6a12, socks: 0x2460ce, shorts: 0x10182c, stripe: 0xffd2a8, skin: 0, hair: 0, height: 1.74 });
    S.leo = makeAthlete({ num: 4, name: 'Leo', shirt: 0x2460ce, socks: 0x2460ce, shorts: 0x10182c, skin: 2, hair: 2, height: 1.82 });
    scene.add(S.bruno, S.leo);
    S.gk = makeAthlete({ num: 1, shirt: 0xe8c020, socks: 0xe8c020, shorts: 0x222226, stripe: 0x222226, skin: 1, hair: 4, height: 1.85 }); scene.add(S.gk);
    S.extra = [];                                                   // compañeros al fondo, trotando
    for (let i = 0; i < 4; i++) { const p = makeAthlete({ num: [6, 8, 3, 11][i], shirt: i % 2 ? 0xff6a12 : 0x2460ce, socks: 0x2460ce, skin: i + 3, hair: i + 1 }); scene.add(p); S.extra.push(p); }
    S.ball = makeBall(); scene.add(S.ball);
    // recorridos (s de la jugada, [x, z])
    const B = [[0, [6, -12]], [2, [4.7, -19.6]], [4, [3.2, -27.2]], [5.5, [2.3, -32.6]], [6.5, [2.0, -35.2]], [7.6, [1.9, -36.4]], [9.5, [1.9, -36.6]]];
    S.fB = tt => trackSmooth(B, tt);
    const at = (tt, dx, dz) => { const p = S.fB(tt); return [p[0] + dx, p[1] + dz]; };
    const L = [[0, [3.2, -5.0]], [1.4, [3.3, -13.6]], [2.6, at(2.6, -1.6, 1.4)], [3.3, at(3.3, -.62, .25)], [4.0, at(4.0, -.58, .1)], [4.7, at(4.7, -.6, .05)],
      [5.3, at(5.3, -.62, -.25)], [5.9, at(5.9, -.55, -.75)], [6.9, [-1.2, -38.4]], [7.7, [-2.8, -41.0]], [9.5, [-5.0, -47.5]]];
    S.fL = tt => trackSmooth(L, tt);
    // balón: Bruno conduce hasta el golpeo; sale raso hacia la izquierda; Leo lo recoge y conduce
    S.hB = tt => heading(S.fB, tt);
    // conducción de Bruno: en el duelo, el balón va más pegado (se lo protege)
    S.dribB = tt => { const p = S.fB(tt), hd = S.hB(tt), fr = (pathDist(S.fB, 0, tt) / 4.2) % 1, tight = clamp((tt - 2.6) / .6);
      const ahead = lerp(.8 + .8 * Math.sin(Math.PI * fr), .55 + .3 * Math.sin(Math.PI * fr), tight); return [p[0] + Math.sin(hd) * ahead + .12 * tight, p[1] + Math.cos(hd) * ahead]; };
    S.pk = S.dribB(CONTACT);
    S.T2 = 7.0; S.hL = tt => heading(S.fL, tt);
    S.p2 = dribble(S.fL, S.T2, S.T2, S.hL(S.T2));
    S.ballAt = tt => {
      if (tt < CONTACT) return S.dribB(tt);
      if (tt < S.T2) { const u = passU((tt - CONTACT) / (S.T2 - CONTACT)); return [lerp(S.pk[0], S.p2[0], u), lerp(S.pk[1], S.p2[1], u)]; }
      return dribble(S.fL, tt, S.T2, S.hL(tt));
    };
    S.ring = new THREE.Mesh(new THREE.RingGeometry(.34, .4, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .0, depthWrite: false }));
    S.ring.rotation.x = -Math.PI / 2; scene.add(S.ring);
  };
  const avg = (fn, tt, w = .35) => { let x = 0, z = 0, n = 0; for (let k = -4; k <= 4; k++) { const p = fn(tt + k * w / 4); x += p[0]; z += p[1]; n++; } return [x / n, z / n]; };
  function drive(p, fn, tt, t0, look, extra = {}) {
    const xz = fn(tt); p.position.set(xz[0], 0, xz[1]);
    p.rotation.y = heading(fn, tt, look);
    const [, , sp] = vel(fn, tt, .15);
    const h1 = heading(fn, tt - .2, look), h2 = heading(fn, tt + .2, look); let dh = h2 - h1; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    poseAthlete(p, Object.assign({ sp, dist: pathDist(fn, t0, tt), t: tt, lean: clamp(-dh * 1.2, -1, 1) * clamp(sp / 4) }, extra));
    return xz;
  }
  window.renderAt = function (t) {
    const tt = sceneT(t), { cam, r, scene } = S;
    const bp = S.ballAt(tt);
    const duel = clamp((tt - 3.0) / .4) * (1 - clamp((tt - 5.4) / .3));          // hombro con hombro
    const bump = [3.55, 4.25, 4.95].reduce((m, c) => Math.max(m, Math.exp(-Math.pow((tt - c) / .12, 2))), 0);
    const kick = tt > KICK0 && tt < KICK1 ? (tt - KICK0) / (KICK1 - KICK0) : 0;
    drive(S.bruno, S.fB, tt, 0, tt > 6.2 ? bp : null, { shoulder: -.8 * duel, hit: bump * .8 * duel + (tt > CONTACT && tt < 6.4 ? .5 * Math.sin(Math.PI * (tt - CONTACT) / .62) : 0) });
    drive(S.leo, S.fL, tt, 0, null, { shoulder: .9 * duel * (1 - .5 * bump), kick });
    // portero y compañeros
    S.gk.position.set(clamp(bp[0] * .15, -2, 2), 0, -51); S.gk.rotation.y = Math.atan2(bp[0] - S.gk.position.x, bp[1] + 51); poseAthlete(S.gk, { sp: 0, t: tt, seed: 1.3 });
    S.extra.forEach((p, i) => { const f = u => [-26 + i * 3.5 + 2 * Math.sin(u * .4 + i), -14 - i * 6 + 5 * Math.sin(u * .25 + i * 2)]; drive(p, f, tt, 0); });
    rollBall(S.ball, bp[0], bp[1], .11, .11);
    // anillo suave bajo el balón en el robo
    const ro = clamp((tt - 5.35) / .25) * (1 - clamp((tt - 6.5) / .4)); S.ring.material.opacity = .85 * ro; S.ring.position.set(bp[0], .02, bp[1]); S.ring.scale.setScalar(1 + .15 * Math.sin(tt * 8));
    // cámara
    if (t < SL0) {                                                    // detrás de la jugada, a la altura de la tele de abajo
      const m = avg(tt => { const a = S.fB(tt), b = S.fL(tt); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, tt);
      cam.position.set(m[0] + 1.1, 2.7, m[1] + 8.4 - .3 * t); cam.lookAt(m[0] - .1, 1.0, m[1] - 4); cam.fov = 40;
    } else if (t < SL1) {                                             // cámara lenta: de frente y de lado, cerca del robo
      const u = (t - SL0) / (SL1 - SL0); const a = S.fB(tt), b = S.fL(tt), c = [(a[0] + b[0] + bp[0]) / 3, (a[1] + b[1] + bp[1]) / 3];
      const m = [lerp(c[0], S.pk[0], .3), lerp(c[1], S.pk[1], .3)];
      cam.position.set(m[0] + 2.6 - .9 * u, 1.2 + .2 * u, m[1] - 5.6 + .4 * u); cam.lookAt(m[0] - .2, .85, m[1] + .3); cam.fov = 38;
    } else {                                                          // Leo sale con el balón
      const m = avg(S.fL, tt); const u = clamp((t - SL1) / 3);
      cam.position.set(m[0] + 3.2 - .8 * u, 2.9, m[1] + 7.5 - .8 * u); cam.lookAt(m[0] - .6, 1.0, m[1] - 5); cam.fov = 40;
    }
    // cámara al hombro (muy leve)
    cam.position.x += .015 * Math.sin(t * 1.3) + .007 * Math.sin(t * 3.1); cam.position.y += .01 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(scene, cam);
  };
})();
