// PRUEBA de caras v2 (26-12-2026; Miguel: «intenta darle un buen acabado a ojos, nariz y boca y que se muevan de forma natural»).
// Toni habla (voz clonada del Toni n.º 14, primeros 9,5 s) con la boca sincronizada (pipeline/lipsync.py → T.LIPS), parpadea y
// mira a Bruno; Bruno escucha, parpadea y le mira. Solo es una prueba: los episodios siguen sin primeros planos de cara.
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.5; sun.color.set(0xffd2a0); sun.position.set(-30, 30, 40); hemi.intensity = 1.1; hemi.color.set(0xb8ccff); r.toneMappingExposure = 1.08;
    setSky(scene, '#24345e', '#f0a060');
    await loadAthletes();
    S.toni = makeAthlete({ tracksuit: true, shirt: 0x2b3d6e, shorts: 0x2b3d6e, stripe: 0xffffff, boots: 0xe8e8e8, skin: 3, hair: 1, beard: .75, bald: .8, height: 1.80, eyes: 0x4a6a3a });
    await loadGestures(S.toni, ['esperar', 'escuchar', 'hablar']);
    S.bruno = makeAthlete({ kid: true, name: 'Bruno', num: 10, height: 1.70, skin: 0, hair: 0, shirt: 0x2460ce, shorts: 0x10182c, socks: 0x2460ce, eyes: 0x3a2414 });
    scene.add(S.toni, S.bruno);
    S.toni.position.set(0, 0, 0); S.toni.rotation.y = .5;
    S.bruno.position.set(1.0, 0, 1.6); S.bruno.rotation.y = Math.PI + .55;
  };
  const head = p => { const v = new THREE.Vector3(); p.updateMatrixWorld(true); p.userData.face.mg.getWorldPosition(v); return [v.x, v.y + .04, v.z]; };   // cara: entre boca y ojos
  window.renderAt = function (t) {
    const { cam, r, scene, T } = S;
    const L = T.LIPS[Math.min(T.LIPS.length - 1, Math.floor(t * 30))] || [0, 0, 0];
    poseAthlete(S.bruno, { sp: 0, t, gesture: "escuchar", gt: t + 1, gw: .8, lookAt: head(S.toni) });
    poseAthlete(S.toni, { sp: 0, t, gesture: 'hablar', gt: t, gw: .55, lips: L, lookAt: head(S.bruno) });
    const th = head(S.toni), bh = head(S.bruno);
    if (t < 6.2) { const u = t / 6.2; cam.position.set(th[0] + .55 - .1 * u, th[1] + .02, th[2] + 1.05 - .25 * u); cam.lookAt(th[0], th[1], th[2]); cam.fov = 32; }
    else { const u = (t - 6.2) / 3.3; cam.position.set(bh[0] - .55, bh[1] + .04, bh[2] - .9 + .1 * u); cam.lookAt(bh[0], bh[1], bh[2]); cam.fov = 32; }
    cam.updateProjectionMatrix(); r.render(scene, cam);
  };
})();
