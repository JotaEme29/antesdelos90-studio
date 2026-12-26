// PRUEBA de caras v3 (26-12-2026; Miguel: «se ve demasiado irreal… sigue buscando alternativas»): personas realistas de la
// Microsoft Rocketbox Avatar Library (MIT) con su cara modelada y sus formas de hablar (visemas), parpadeo, mirada y cejas.
// Toni (Male_Adult_05: poco pelo y barba) habla con la voz del Toni n.º 14 (boca: pipeline/lipsync.py → T.VIS); Bruno
// (Male_Child_01) le escucha y le mira. El cuerpo se mueve con las mismas capturas reales de la CMU que el maniquí.
(function () {
  let S;
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.5; sun.color.set(0xffd8b0); sun.position.set(-30, 30, 40); hemi.intensity = 1.0; hemi.color.set(0xc0d0ff); r.toneMappingExposure = 1.05;
    setSky(scene, '#24345e', '#f0a060');
    await loadHuman(window.TONI || 'Male_Adult_05'); await loadHuman('Male_Child_01');
    S.toni = makeHuman(window.TONI || 'Male_Adult_05', { height: 1.80 });
    await loadGestures(S.toni, ['esperar', 'escuchar', 'hablar']);
    S.bruno = makeHuman('Male_Child_01', { height: 1.68 });
    scene.add(S.toni, S.bruno);
    S.toni.position.set(0, 0, 0); S.toni.rotation.y = .5;
    S.bruno.position.set(1.0, 0, 1.6); S.bruno.rotation.y = Math.PI + .55;
  };
  const face = p => { const v = new THREE.Vector3(); p.updateMatrixWorld(true); p.userData.bones.head.getWorldPosition(v); return [v.x, v.y + .09, v.z]; };
  window.renderAt = function (t) {
    const { cam, r, scene, T } = S;
    const vis = T.VIS[Math.min(T.VIS.length - 1, Math.floor(t * 30))];
    poseAthlete(S.bruno, { sp: 0, t, gesture: 'escuchar', gt: t + 1, gw: .8, lookAt: face(S.toni) });
    poseAthlete(S.toni, { sp: 0, t, gesture: 'hablar', gt: t, gw: .55, vis, lookAt: face(S.bruno) });
    const th = face(S.toni), bh = face(S.bruno);
    if (t < 6.2) { const u = t / 6.2; cam.position.set(th[0] + .55 - .1 * u, th[1] + .01, th[2] + 1.0 - .2 * u); cam.lookAt(th[0], th[1] - .02, th[2]); cam.fov = 32; }
    else { const u = (t - 6.2) / 3.3; cam.position.set(bh[0] - .5, bh[1] + .03, bh[2] - .9 + .1 * u); cam.lookAt(bh[0], bh[1] - .02, bh[2]); cam.fov = 32; }
    cam.updateProjectionMatrix(); r.render(scene, cam);
  };
})();
