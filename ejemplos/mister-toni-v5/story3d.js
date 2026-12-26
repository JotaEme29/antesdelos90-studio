// MODELO de Míster Toni con PERSONAS REALISTAS (v5, 26-12-2026; Miguel: «ahora las caras son más reales. Pero igual deben ser plano
// ampliado y con uniformes de fútbol»): Toni = Rocketbox Male_Adult_05; jugadores = futbolistas Rocketbox (Sports_Male_02/03)
// con la equipación del equipo de Toni (kitTexture: camiseta azul, pantalón marino, medias azules, dorsal y nombre). Planos
// abiertos, de perfil o de espalda. Base: el modelo v4 (abajo, su descripción original).
// MODELO de Míster Toni con el motor de jugadores v4 (26-12-2026; Miguel: «haz todas esas mejoras y ese motor lo usamos primero
// en Míster Toni»). Todo lo que se mueve sale de capturas reales (CMU): carreras (loadRunCycles) y gestos (loadGestures: esperar,
// escuchar, hablar, protestar, señalar, saludar, brazosarriba, celebrar, sentado, consolar, calentar, darlamano). Jugadores cadetes (kid, 1,62–1,72 m)
// con la equipación del equipo de Toni; Toni, adulto, con chándal. Nada hecho a mano.
// Escena de muestra: Toni explica una regla a cinco jugadores (de perfil y por detrás, sin primeros planos de cara), señala los conos y salen trotando; Bruno lo celebra.
(function () {
  const { ease, lerp, clamp } = U;
  let S;
  const BLUE = 0x2460ce, NAVY = 0x10182c;
  window.setupStory = async function (T, w, h) {
    const Wd = makeWorld(w, h); const { scene, sun, hemi, r } = Wd; S = window.STORY = { T, ...Wd };
    scene.add(makePitch());
    sun.intensity = 1.6; sun.color.set(0xffc590); sun.position.set(-60, 34, -10); hemi.intensity = 1.05; hemi.color.set(0xb0c6ff); r.toneMappingExposure = 1.05;
    setSky(scene, '#24345e', '#f0a060');
    await loadAthletes();
    await loadHuman('Male_Adult_05'); await loadHuman('Sports_Male_02'); await loadHuman('Sports_Male_03');
    S.toni = makeHuman('Male_Adult_05', { height: 1.80 });
    await loadRunCycles(S.toni); await loadGestures(S.toni);          // capturas horneadas para el esqueleto de las personas
    const kids = [['Leo', 4, 1.72, 'Sports_Male_02'], ['Hugo', 3, 1.66, 'Sports_Male_03'], ['Álex', 6, 1.64, 'Sports_Male_02'], ['Marcos', 8, 1.68, 'Sports_Male_03'], ['Bruno', 10, 1.70, 'Sports_Male_02']];
    S.kids = kids.map(([name, num, hgt, who], i) => { const p = makeHuman(who, { height: hgt, seed: i * 3.3 + 1, kit: { name, num, shirt: BLUE, shorts: NAVY, socks: BLUE } }); scene.add(p); return p; });
    scene.add(S.toni);
    S.cones = []; for (let i = 0; i < 6; i++) { const c = makeCone(); c.position.set(-6 + i * 2.4, 0, -14); scene.add(c); S.cones.push(c); }
    S.ball = makeBall(); S.ball.position.set(1.2, .11, -1.2); scene.add(S.ball);
    // corro: Toni en (0, 0) mirando a +z; los cinco en semicírculo delante
    S.home = S.kids.map((_, i) => { const a = (i - 2) * .42; return [Math.sin(a) * 3.4, Math.cos(a) * 3.4]; });
    S.dest = S.kids.map((_, i) => [-6 + i * 2.4 + .8, -12.6]);
  };
  window.renderAt = function (t) {
    const { cam, r, scene } = S;
    // Toni: habla (0–4,2), indica los conos (4,2–6) y vuelve a esperar
    S.toni.position.set(0, 0, 0); S.toni.rotation.y = t < 4.2 ? 0 : lerp(0, Math.PI * .85, ease(clamp((t - 4.2) / .8)));
    const tg = t < 4.2 ? 'hablar' : t < 7.0 ? 'señalar' : 'esperar';
    poseAthlete(S.toni, { sp: 0, t, gesture: tg, gt: t < 4.2 ? t : t - 4.2 });   // sin talk (Miguel, 26-12: parece que balbucea)
    S.kids.forEach((p, i) => {
      const go = 4.9 + i * .18;                                       // salen trotando hacia los conos
      const fn = u => { const k = ease(clamp((u - go) / 3.4)); const a = S.home[i], b = S.dest[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
      const xz = fn(t); p.position.set(xz[0], 0, xz[1]);
      const g = athleteGait(p, fn, 0, t);
      p.rotation.y = t < go ? Math.atan2(-xz[0], -xz[1]) : heading(fn, t, null);
      const cele = i === 4 && t > 7.6;
      poseAthlete(p, { sp: g.sp, phase: g.phase, t, gesture: cele ? 'celebrar' : (t < go ? (i % 2 ? 'escuchar' : 'esperar') : null), gt: cele ? t - 7.6 : t + i * 2.3 });
    });
    // cámara (Miguel, 26-12: «hasta que no manejemos bien el rostro… tomas de perfil, espalda, de toma amplia»): nunca la cara
    // de frente y de cerca. Primero, plano medio-amplio de lado y algo por detrás de Toni, con los chicos de frente al fondo.
    if (t < 4.2) { const u = t / 4.2; cam.position.set(2.0 - .6 * u, 2.4, -5.6 + .4 * u); cam.lookAt(-.3 + .2 * u, 1.05, 2.2); cam.fov = 46; }
    else { const u = ease(clamp((t - 4.2) / 4.8)); cam.position.set(6.5 - 1.5 * u, 3.2 + 1.2 * u, 7.5 - 1.0 * u); cam.lookAt(-1.5 * u, .9, -5 * u); cam.fov = 44; }
    cam.position.x += .012 * Math.sin(t * 1.3); cam.position.y += .008 * Math.sin(t * 1.7 + 1);
    cam.updateProjectionMatrix(); r.render(scene, cam);
  };
})();
