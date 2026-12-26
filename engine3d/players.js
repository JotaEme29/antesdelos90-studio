// antesdelos90 · jugadores v4 (prueba del 26-12-2026; Miguel: «sería el próximo salto de mejora»).
// En vez de cápsulas, un cuerpo humano con esqueleto (53 huesos) y animaciones capturadas: el maniquí de la Universal Animation
// Library de Quaternius (CC0, assets/ual). Se viste por zonas (camiseta, pantalón, piel, medias, botas), con pelo, dorsal y nombre.
// Sin estado: cada fotograma sale solo de t (la zancada va ligada a la distancia recorrida, como gait de world.js).
(function () {
  const W = window, T3 = THREE, { clamp, lerp } = W.U;
  let G = null;                                                   // gltf cargado
  W.loadAthletes = async function () {
    if (G) return G;
    const b64 = await W.loadAsset3d('ual/mannequin.glb');
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
    G = await new Promise((ok, ko) => new W.GLTFLoader().parse(bin, '', ok, ko));
    G.clip = n => G.animations.find(a => a.name === n);
    return G;
  };
  const SKIN = [0xe9c3a0, 0xd2a37e, 0xa8714e, 0xf0d0b4, 0x7a4e34];
  const HAIR = [0x2a1a10, 0x4a2e18, 0x121212, 0x7a4f26, 0x1c1c1c];
  function label(txt, num) {                                     // dorsal: nombre pequeño arriba y número grande
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (txt) { x.font = 'bold 44px Arial'; x.fillText(txt.toUpperCase(), 128, 46); }
    x.font = 'bold 210px Arial'; x.fillText(String(num), 128, 196);
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  // o: shirt, shorts, socks, boots, skin (i), hair (i), num, name, height (m, 1,78 por defecto), stripe (color de las mangas)
  W.makeAthlete = function (o = {}) {
    const root = W.SkeletonUtils.clone(G.scene);
    const H = (o.height || 1.78) / 1.83; root.scale.setScalar(H);
    const C = { shirt: new T3.Color(o.shirt ?? 0x2460ce), shorts: new T3.Color(o.shorts ?? 0x10182c), socks: new T3.Color(o.socks ?? o.shirt ?? 0x2460ce),
      boots: new T3.Color(o.boots ?? 0x151515), skin: new T3.Color(SKIN[(o.skin || 0) % SKIN.length]), cuff: new T3.Color(o.stripe ?? 0xffffff) };
    const bones = {}; let mesh = null;
    root.traverse(n => { if (n.isBone) bones[n.name.replace(/^DEF-?/, '').replace(/[^a-zA-Z0-9]/g, '')] = n; if (n.isSkinnedMesh) { n.castShadow = true; n.frustumCulled = false; if (!mesh) mesh = n; } });
    // ropa por zonas, en la postura de reposo (coordenadas del maniquí: y hacia arriba, 0 a 1,83 m; brazos en cruz). Se decide en
    // cada píxel con la posición de reposo (no por vértice): bordes limpios aunque la malla sea de pocos polígonos.
    const mat = new T3.MeshStandardMaterial({ roughness: .78, metalness: 0 });
    const U = { cShirt: { value: C.shirt }, cShorts: { value: C.shorts }, cSocks: { value: C.socks }, cBoots: { value: C.boots }, cSkin: { value: C.skin }, cCuff: { value: C.cuff }, cHair: { value: new T3.Color(HAIR[(o.hair || 0) % HAIR.length]) } };
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec3 rest;\nvarying vec3 vRest;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = rest;');
      sh.fragmentShader = 'uniform vec3 cShirt, cShorts, cSocks, cBoots, cSkin, cCuff, cHair;\nvarying vec3 vRest;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p = vRest; float ax = abs(p.x); vec3 c;
          if (p.y > 1.535 && ax < .115) {                                                      // cuello y cabeza, con el pelo pintado
            float hy = 1.772 - .12 * clamp((.07 - p.z) / .17, 0., 1.) + .012 * sin(p.x * 160.0);
            c = (p.y > hy && p.y > 1.60) ? cHair * (.9 + .1 * sin(p.x * 520.0 + p.z * 300.0)) : cSkin; }
          else if (ax > .19 && p.y > 1.30) c = ax < .285 ? cShirt : (ax < .305 ? cCuff : cSkin); // brazos: manga corta con ribete
          else if (p.y > .95) c = (p.y > 1.505 && ax < .11) ? cCuff : cShirt;                  // tronco, cuello de la camiseta
          else if (p.y > .74) c = cShorts;                                                     // pantalón
          else if (p.y > .50) c = cSkin;                                                       // rodilla
          else if (p.y > .115) c = p.y > .465 ? cCuff : cSocks;                                // medias con vuelta
          else c = cBoots;                                                                     // botas
          float fab = .96 + .04 * sin(p.y * 900.0 + p.x * 300.0);                              // trama muy leve de la tela
          diffuseColor.rgb = c * ((c == cSkin || c == cBoots || p.y > 1.535) ? 1.0 : fab); }`);
    };
    root.traverse(n => {
      if (!n.isSkinnedMesh) return;
      const g = n.geometry = n.geometry.clone(); g.setAttribute('rest', g.attributes.position.clone()); n.material = mat;
    });
    // piezas rígidas pegadas a un hueso: se colocan en reposo (coordenadas del maniquí) y se enganchan con attach
    root.updateMatrixWorld(true);
    const stick = (obj, bone, pos) => { obj.position.copy(pos).multiplyScalar(H); root.add(obj); obj.scale.multiplyScalar(H); root.updateMatrixWorld(true); bone.attach(obj); };
    const hairM = new T3.MeshStandardMaterial({ color: HAIR[(o.hair || 0) % HAIR.length], roughness: .95 });
    const skinM = new T3.MeshStandardMaterial({ color: C.skin, roughness: .6 }), dark = new T3.MeshBasicMaterial({ color: 0x1a1410 });
    const nose = new T3.Mesh(new T3.SphereGeometry(.017, 10, 8), skinM); nose.scale.set(.9, 1.3, 1.1); stick(nose, bones.head, new T3.Vector3(0, 1.70, .118));
    for (const sx of [-1, 1]) {
      const eye = new T3.Mesh(new T3.SphereGeometry(.0105, 8, 6), dark); eye.scale.z = .5; stick(eye, bones.head, new T3.Vector3(sx * .034, 1.712, .108));
      const brow = new T3.Mesh(new T3.BoxGeometry(.036, .008, .008), hairM); brow.rotation.z = -sx * .12; stick(brow, bones.head, new T3.Vector3(sx * .035, 1.734, .106));
      const ear = new T3.Mesh(new T3.SphereGeometry(.024, 8, 6), skinM); ear.scale.set(.45, 1, .75); stick(ear, bones.head, new T3.Vector3(sx * .086, 1.70, -.005));
    }
    const back = new T3.Mesh(new T3.PlaneGeometry(.30, .375), new T3.MeshBasicMaterial({ map: label(o.name, o.num ?? ''), transparent: true, depthWrite: false, toneMapped: false }));
    back.rotation.y = Math.PI; stick(back, bones.spine003 || bones.spine002, new T3.Vector3(0, 1.30, -.135));
    const front = new T3.Mesh(new T3.PlaneGeometry(.09, .11), new T3.MeshBasicMaterial({ map: label('', o.num ?? ''), transparent: true, depthWrite: false, toneMapped: false }));
    stick(front, bones.spine003 || bones.spine002, new T3.Vector3(.07, 1.36, .135));
    root.add(W.blob(.6));
    // animaciones: todas suenan a la vez y se mezclan por peso (sin estado: el tiempo de cada una se fija en cada fotograma)
    const mixer = new T3.AnimationMixer(root); const A = {};
    for (const n of ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Hit_Chest']) { const a = mixer.clipAction(G.clip(n)); a.play(); a.setEffectiveWeight(0); A[n] = a; }
    root.userData = { mixer, A, bones, H, rest: {} };
    for (const k of ['thighR', 'shinR', 'footR', 'thighL', 'shinL', 'spine001', 'spine002', 'spine003', 'neck', 'head', 'upperarmL', 'upperarmR', 'hips']) if (bones[k]) root.userData.rest[k] = bones[k].quaternion.clone();
    return root;
  };
  // ciclos: metros por ciclo completo de cada animación (dos zancadas), a 1,78 m de altura
  const CYC = { Walk_Loop: 1.75, Jog_Fwd_Loop: 3.1, Sprint_Loop: 4.6 };
  const QA = new T3.Quaternion(), EA = new T3.Euler();
  const turn = (b, x, y, z) => { if (!b) return; EA.set(x, y, z); QA.setFromEuler(EA); b.quaternion.multiply(QA); };
  // q: sp (m/s), dist (m recorridos), t (s), kick (0..1, pierna derecha), shoulder (-1..1: carga con el hombro izq./dcho.),
  //    lean (-1..1: inclinación en curva), look (rad, cabeza), hit (0..1: recibe un golpe)
  W.poseAthlete = function (p, q) {
    const u = p.userData, sp = q.sp || 0;
    const wI = clamp(1 - sp / .9), wW = clamp(sp / .9) * clamp((2.6 - sp) / 1.2), wJ = clamp((sp - 1.4) / 1.2) * clamp((6 - sp) / 1.4), wS = clamp((sp - 4.6) / 1.4);
    const tot = wI + wW + wJ + wS || 1;
    const cyc = (wW * CYC.Walk_Loop + wJ * CYC.Jog_Fwd_Loop + wS * CYC.Sprint_Loop) / Math.max(1e-6, wW + wJ + wS) * u.H;
    const ph = ((q.dist || 0) / (cyc || 1)) % 1;                 // misma fase en las tres: los apoyos coinciden y no patina
    const set = (n, w, time) => { const a = u.A[n]; a.setEffectiveWeight(w / tot); a.time = time; };
    set('Idle_Loop', wI, ((q.t || 0) + (q.seed || 0)) % u.A.Idle_Loop.getClip().duration);
    for (const n of ['Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop']) set(n, n === 'Walk_Loop' ? wW : n === 'Jog_Fwd_Loop' ? wJ : wS, ph * u.A[n].getClip().duration);
    const hit = clamp(q.hit || 0); set('Hit_Chest', hit * tot * .6, .12 + hit * .15);
    u.mixer.update(0);
    const B = u.bones;
    // capas por encima de la animación (giros locales de cada hueso)
    if (q.lean) { turn(B.spine001, 0, 0, .10 * q.lean); turn(B.hips, 0, 0, .06 * q.lean); }
    if (q.shoulder) { const s = q.shoulder; turn(B.spine002, 0, -.10 * s, .16 * s); turn(B.spine003, 0, -.06 * s, .10 * s); turn(s > 0 ? B.upperarmR : B.upperarmL, 0, 0, .25 * s); }
    if (q.kick) {                                                  // golpeo con la derecha: cadera atrás y luego adelante
      const k = q.kick, back = Math.sin(Math.PI * clamp(k / .45)) * (k < .45 ? 1 : 0), fwd = Math.sin(Math.PI * clamp((k - .4) / .6));
      turn(B.thighR, (-0.9 * back + 1.15 * fwd) * W.KICKX, 0, 0); turn(B.shinR, (1.2 * back + .3 * fwd) * W.KICKS, 0, 0);
      turn(B.spine001, -.12 * fwd * W.KICKX, 0, 0);
    }
    if (q.look) turn(B.head, 0, q.look, 0);
  };
  W.KICKX = 1; W.KICKS = 1;                                          // signo de los ejes (se ajusta en la prueba)
})();
