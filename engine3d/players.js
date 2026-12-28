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
    const U = { cShirt: { value: C.shirt }, cShorts: { value: C.shorts }, cSocks: { value: C.socks }, cBoots: { value: C.boots }, cSkin: { value: C.skin }, cCuff: { value: C.cuff }, cHair: { value: new T3.Color(HAIR[(o.hair || 0) % HAIR.length]) }, tBack: { value: label(o.name, o.num ?? '') }, tFront: { value: label('', o.num ?? '') }, uTrack: { value: o.tracksuit ? 1 : 0 }, uBeard: { value: o.beard || 0 }, uBald: { value: o.bald || 0 }, uHairLow: { value: o.kid ? .018 : 0 } };
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec3 rest;\nvarying vec3 vRest;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = rest;');
      sh.fragmentShader = 'uniform vec3 cShirt, cShorts, cSocks, cBoots, cSkin, cCuff, cHair;\nuniform sampler2D tBack, tFront;\nuniform float uTrack, uBeard, uBald, uHairLow;\nvarying vec3 vRest;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p = vRest; float ax = abs(p.x); vec3 c;
          if (p.y > 1.535 && ax < .115) {                                                      // cuello y cabeza, con el pelo pintado
            float hy = 1.772 - uHairLow - .12 * clamp((.07 - p.z) / .17, 0., 1.) + .012 * sin(p.x * 160.0);
            hy += .035 * uBald * smoothstep(-.02, .08, p.z);                                   // poco pelo (o.bald): entradas
            bool crown = uBald > .5 && p.y > 1.795 - .05 * clamp((.02 - p.z) / .12, 0., 1.) && ax < .07;   // coronilla sin pelo
            c = (p.y > hy && p.y > 1.60 && !crown) ? mix(cSkin, cHair, 1. - .45 * uBald) * (.9 + .1 * sin(p.x * 520.0 + p.z * 300.0)) : cSkin;
            // barba corta (o.beard 0..1): mandíbula, mentón y bigote, con poro de vello; sin tocar labios ni mejillas altas
            if (uBeard > 0. && c == cSkin && p.y > 1.58 && p.y < 1.69 && p.z > -.01) {
              float jaw = (1. - smoothstep(1.632 - .012 * smoothstep(.04, .085, ax), 1.656 - .01 * smoothstep(.04, .085, ax), p.y)) * (1. - smoothstep(.080, .092, ax)) * smoothstep(-.015, .01, p.z);   // mandíbula y mentón
              float big = .7 * smoothstep(1.657, 1.661, p.y) * (1. - smoothstep(1.666, 1.671, p.y)) * (1. - smoothstep(.018, .026, ax)) * step(.085, p.z);   // bigote
              float pat = .8 * (1. - smoothstep(1.685, 1.70, p.y)) * smoothstep(.078, .084, ax) * smoothstep(-.012, -.002, p.z) * (1. - smoothstep(.018, .03, p.z));   // patillas
              float mou = (abs(p.y - 1.655) < .006 && ax < .022 && p.z > .09) ? 0. : 1.;          // labios
              jaw = max(jaw, max(big, pat));
              float hilo = .75 + .25 * fract(sin(dot(p.xy * 900.0, vec2(12.9898, 78.233))) * 43758.5453);
              c = mix(cSkin, cHair * .9, clamp(jaw * mou * uBeard * hilo, 0., .85)); }
            // relieve pintado (caras 2): cuencas de los ojos, sombra bajo la ceja, surcos junto a la nariz y bajo el labio
            if (p.z > .06 && p.y > 1.6 && p.y < 1.76) { vec2 q = vec2(ax - .034, p.y - 1.716);
              float ao = .17 * exp(-dot(q, q) / (.017 * .017)) + .10 * exp(-pow((p.y - 1.728) / .006, 2.) - pow((ax - .036) / .02, 2.))
                       + .07 * exp(-pow((ax - .022 - (1.69 - p.y) * .35) / .004, 2.)) * step(1.645, p.y) * step(p.y, 1.69)
                       + .08 * exp(-pow((p.y - 1.638) / .005, 2.) - pow(ax / .02, 2.));
              c *= 1. - ao; } }
          else if (ax > .19 && p.y > 1.30) c = uTrack > .5 ? (ax < .70 ? cShirt : (ax < .725 ? cCuff : cSkin))   // chándal: manga larga
                                                 : (ax < .285 ? cShirt : (ax < .305 ? cCuff : cSkin)); // brazos: manga corta con ribete
          else if (uTrack > .5 && p.y <= .95 && p.y > .115) c = (p.y < .15 ? cCuff : cShorts) * (abs(ax - .09) < .006 && p.y > .2 ? 1.6 : 1.0);   // pantalón largo con raya
          else if (p.y > .95) c = (p.y > 1.505 && ax < .11 && uTrack < .5) ? cCuff : cShirt;                  // tronco, cuello de la camiseta
          else if (p.y > .74) c = cShorts;                                                     // pantalón
          else if (p.y > .50) c = cSkin;                                                       // rodilla
          else if (p.y > .115) c = p.y > .465 ? cCuff : cSocks;                                // medias con vuelta
          else c = cBoots;                                                                     // botas
          float fab = .96 + .04 * sin(p.y * 900.0 + p.x * 300.0);                              // trama muy leve de la tela
          diffuseColor.rgb = c * ((c == cSkin || c == cBoots || p.y > 1.535) ? 1.0 : fab);
          // dorsal y número del pecho pintados sobre la propia tela: se doblan con ella y no se despegan
          if (p.z < -.03 && ax < .16 && p.y > 1.10 && p.y < 1.49) { vec4 d = texture2D(tBack, vec2(.5 - p.x / .30, (p.y - 1.11) / .375)); diffuseColor.rgb = mix(diffuseColor.rgb, d.rgb, d.a); }
          if (p.z > .06 && p.x > .02 && p.x < .12 && p.y > 1.30 && p.y < 1.42) { vec4 d = texture2D(tFront, vec2((p.x - .025) / .09, (p.y - 1.305) / .11)); diffuseColor.rgb = mix(diffuseColor.rgb, d.rgb, d.a); } }`);
    };
    root.traverse(n => {
      if (!n.isSkinnedMesh) return;
      let g = n.geometry.clone(); g.deleteAttribute('normal'); if (g.attributes.uv) g.deleteAttribute('uv');
      if (!W.NOMERGE) { g = W.BufferGeometryUtils.mergeVertices(g, 1e-5); } g.computeVertexNormals();          // caras 2 (26-12): sombreado suave, sin facetas
      n.geometry = g; g.setAttribute('rest', g.attributes.position.clone()); n.material = mat;
    });
    // piezas rígidas pegadas a un hueso: se colocan en reposo (coordenadas del maniquí) y se enganchan con attach
    root.updateMatrixWorld(true);
    // (26-12) sin multiplicar por H: el root ya tiene la escala; antes se aplicaba dos veces y en los cadetes la cara bajaba 11 cm
    const stick = (obj, bone, pos) => { obj.position.copy(pos); root.add(obj); root.updateMatrixWorld(true); bone.attach(obj); };
    const hairM = new T3.MeshStandardMaterial({ color: HAIR[(o.hair || 0) % HAIR.length], roughness: .95 });
    const skinM = new T3.MeshStandardMaterial({ color: C.skin, roughness: .6 }), dark = new T3.MeshBasicMaterial({ color: 0x1a1410 });
    const face = W.NOFACE ? null : W.buildFace(o, C, bones, stick, hairM, skinM);
    for (const sx of [-1, 1]) { const ear = new T3.Mesh(new T3.SphereGeometry(.024, 10, 8), skinM); ear.scale.set(.45, 1, .75); stick(ear, bones.head, new T3.Vector3(sx * .086, 1.70, -.005)); }
    root.add(W.blob(.6));
    // animaciones: todas suenan a la vez y se mezclan por peso (sin estado: el tiempo de cada una se fija en cada fotograma)
    const mixer = new T3.AnimationMixer(root); const A = {};
    for (const n of ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop']) { const a = mixer.clipAction(G.clip(n)); a.play(); a.setEffectiveWeight(0); A[n] = a; }
    if (o.kid) bones.head.scale.setScalar(1.06);
    // (sin escalar la cabeza en x/y ni el cuello: deformaba el cráneo y bajaba la cara)                                        // cabeza algo más ancha (el maniquí la tiene alargada)                     // cadetes: la cabeza algo mayor en proporción
    root.userData = { mixer, A, bones, H, rest: {}, face, seed: (o.num || 0) * 1.37 + (o.skin || 0) };
    for (const k of ['thighR', 'shinR', 'footR', 'thighL', 'shinL', 'spine001', 'spine002', 'spine003', 'neck', 'head', 'upperarmL', 'upperarmR', 'hips']) if (bones[k]) root.userData.rest[k] = bones[k].quaternion.clone();
    return root;
  };
  // ciclos medidos en la propia animación (velocidad del pie de apoyo × duración; 26-12): metros por ciclo de dos zancadas
  // a 1,83 m. Los tres empiezan con el apoyo del pie izquierdo, así que se pueden mezclar a la misma fase.
  const CYC = { Walk_Loop: 1.36, Jog_Fwd_Loop: 4.8, Sprint_Loop: 4.35 };
  const weights = sp => { const wI = clamp(1 - sp / .5), wW = clamp(sp / .5) * clamp((2.4 - sp) / 1.0), wJ = clamp((sp - 1.4) / 1.0) * clamp((6.6 - sp) / 1.2), wS = clamp((sp - 5.4) / 1.2);
    return [wI, wW, wJ, wS]; };
  const cycOf = (sp, H) => { const [, wW, wJ, wS] = weights(sp); const m = wW + wJ + wS; return m < 1e-6 ? 1e9 : (wW * CYC.Walk_Loop + wJ * CYC.Jog_Fwd_Loop + wS * CYC.Sprint_Loop) / m * H; };
  // fase de la zancada SIN saltos: se integra la cadencia (velocidad / metros por ciclo) desde t0. Antes se dividía la distancia
  // total por un ciclo que cambiaba con la velocidad, y las piernas pegaban saltos al acelerar o frenar (Miguel, 26-12: «lageados»).
  // ciclos por segundo para una velocidad. Con carreras reales (W.CYCLES), la cadencia se limita a 1,7 ciclos/s: por encima, el
  // pie patina un poco, pero las piernas no se aceleran como si tuviera un calambre (Miguel, 26-12).
  W.cadence = function (sp, H) {
    if (!W.CYCLES) return sp / cycOf(sp, H);
    const c = W.cycleMix(sp); if (!c) return 0;
    const d = lerp(c.a.dist, c.b.dist, c.k) * H; return Math.min(sp / d, 1.7);
  };
  W.cycleMix = function (sp) {                                        // dos ciclos vecinos por velocidad y cuánto del segundo
    const C = W.CYCLES; if (!C || sp < .05) return null;
    if (sp <= C[0].speed) return { a: C[0], b: C[0], k: 0 };
    for (let i = 0; i < C.length - 1; i++) if (sp <= C[i + 1].speed) return { a: C[i], b: C[i + 1], k: (sp - C[i].speed) / (C[i + 1].speed - C[i].speed) };
    return { a: C[C.length - 1], b: C[C.length - 1], k: 0 };
  };
  W.loadRunCycles = async function (ref, names = ['02_01', '16_35', '09_01']) {
    const out = []; for (const n of names) out.push(W.makeCycle(await W.loadMocap(n, ref)));
    W.CYCLES = out.sort((x, y) => x.speed - y.speed); (W.CYCLESBY = W.CYCLESBY || {})[ref.userData.skel || 'ual'] = W.CYCLES; return W.CYCLES;
  };
  // cada esqueleto (maniquí 'ual', personas Rocketbox 'rb') tiene sus propias capturas horneadas
  W.useSkel = function (p) { const k = p.userData.skel || 'ual'; if (W.CYCLESBY) W.CYCLES = W.CYCLESBY[k]; if (W.GESTBY) W.GEST = W.GESTBY[k] || W.GEST; };
  W.athleteGait = function (p, fn, t0, t, step = .033) {
    W.useSkel(p);
    const H = p.userData.H; let ph = 0, a = fn(t0);
    for (let u = t0 + step; u <= t + 1e-9; u += step) { const b = fn(u); const sp = Math.hypot(b[0] - a[0], b[1] - a[1]) / step; ph += step * W.cadence(sp, H); a = b; }
    const [, , sp] = W.vel(fn, t, .12); return { sp, phase: ph };
  };
  const QA = new T3.Quaternion(), EA = new T3.Euler();
  const turn = (b, x, y, z) => { if (!b) return; EA.set(x, y, z); QA.setFromEuler(EA); b.quaternion.multiply(QA); };
  // q: sp (m/s), phase (ciclos, de athleteGait), t (s), kick (0..1, pierna derecha), shoulder (-1..1: carga con el hombro),
  //    lean (-1..1: inclinación en curva), look (rad, cabeza), hit (0..1: encaja un golpe, solo el tronco)
  W.poseAthlete = function (p, q) {
    W.useSkel(p);
    const u = p.userData, sp = q.sp || 0;
    const [wI, wW, wJ, wS] = weights(sp); const tot = wI + wW + wJ + wS || 1;
    const ph = ((q.phase || 0) % 1 + 1) % 1;
    const set = (n, w, time) => { const a = u.A[n]; a.setEffectiveWeight(w / tot); a.time = time; };
    if (u.mixer) {
    set('Idle_Loop', wI, ((q.t || 0) + (q.seed || 0)) % u.A.Idle_Loop.getClip().duration);
    set('Walk_Loop', wW, ph * u.A.Walk_Loop.getClip().duration); set('Jog_Fwd_Loop', wJ, ph * u.A.Jog_Fwd_Loop.getClip().duration); set('Sprint_Loop', wS, ph * u.A.Sprint_Loop.getClip().duration);
    if (W.CYCLES) { u.A.Walk_Loop.setEffectiveWeight(0); u.A.Jog_Fwd_Loop.setEffectiveWeight(0); u.A.Sprint_Loop.setEffectiveWeight(0); u.A.Idle_Loop.setEffectiveWeight(1); }
    u.mixer.update(0); } else if (u.restQ) u.restQ.forEach(([b, q0]) => b.quaternion.copy(q0));   // personas: se parte del reposo
    if (W.CYCLES) {                                                   // carreras reales encima del reposo
      const c = W.cycleMix(sp), wm = clamp(sp / .6);
      if (c && wm > 0) { const hy1 = W.applyCycle(p, c.a, ph, wm); let hy = hy1; if (c.k > 0) { const hy2 = W.applyCycle(p, c.b, ph, c.k * wm); hy = lerp(hy1, hy2, c.k); }
        p.position.y = (hy - c.a.hipY) * u.H * wm; }
    }
    // gestos reales (W.GEST): el pedido (q.gesture, desde hace q.gt s, peso q.gw) o, parado, «esperar» con su propio desfase
    if (W.GEST) { const wm = clamp(sp / .6); const gn = q.gesture || (W.GEST.esperar ? 'esperar' : null);
      if (gn && W.GEST[gn] && wm < 1) { const g = W.GEST[gn], gt = q.gesture ? (q.gt || 0) : (q.t || 0) + u.seed * 3.1;
        const hy = W.applyCycle(p, g, gt / g.sec, (q.gw ?? 1) * (1 - wm)); p.position.y = lerp(p.position.y, (hy - g.hipY) * u.H, (q.gw ?? 1) * (1 - wm)); } }
    if (u.face) W.animateFace(p, q); else if (u.morph) W.faceHuman(p, q);
    const B = u.bones;
    // capas por encima de la animación (giros locales de cada hueso)
    if (q.lean) { turn(B.spine001, 0, 0, .10 * q.lean); turn(B.hips, 0, 0, .06 * q.lean); }
    if (q.shoulder) { const s = q.shoulder; turn(B.spine002, 0, -.10 * s, .16 * s); turn(B.spine003, 0, -.06 * s, .10 * s); turn(s > 0 ? B.upperarmR : B.upperarmL, 0, 0, .25 * s); }
    if (q.kick) {                                                  // golpeo con la derecha: cadera atrás y luego adelante
      const k = q.kick, back = Math.sin(Math.PI * clamp(k / .45)) * (k < .45 ? 1 : 0), fwd = Math.sin(Math.PI * clamp((k - .4) / .6));
      turn(B.thighR, (-0.9 * back + 1.15 * fwd) * W.KICKX, 0, 0); turn(B.shinR, (1.2 * back + .3 * fwd) * W.KICKS, 0, 0);
      turn(B.spine001, -.12 * fwd * W.KICKX, 0, 0);
    }
    if (q.hit) { turn(B.spine002, -.10 * q.hit, 0, 0); turn(B.neck, .08 * q.hit, 0, 0); }
    if (q.look) turn(B.head, 0, q.look, 0);
  };
  W.TALK = false;                                                     // boca que habla: apagada (Miguel, 26-12: «parece que está balbuceando»)
  W.KICKX = 1; W.KICKS = 1;                                          // signo de los ejes (se ajusta en la prueba)

  // ---------------------------------------------------------------- capturas reales de fútbol (CMU, uso libre también comercial)
  // Un BVH de la base de datos de captura de movimiento de Carnegie Mellon (assets/cmu) se pasa al maniquí: para cada hueso se toma
  // el giro respecto a la T del primer fotograma de la captura y se aplica sobre la T del maniquí (mismo frente +Z, y arriba).
  // (las clavículas no se pasan: el hombro de la CMU no es una clavícula y subía los hombros hasta la barbilla; 26-12)
  const MAP = { hips: 'Hips', spine001: 'LowerBack', spine002: 'Spine', spine003: 'Spine1', neck: 'Neck', head: 'Head',
    upperarmL: 'LeftArm', forearmL: 'LeftForeArm', handL: 'LeftHand',
    upperarmR: 'RightArm', forearmR: 'RightForeArm', handR: 'RightHand',
    thighL: 'LeftUpLeg', shinL: 'LeftLeg', footL: 'LeftFoot', toeL: 'LeftToeBase', thighR: 'RightUpLeg', shinR: 'RightLeg', footR: 'RightFoot', toeR: 'RightToeBase' };
  const MOC = {};
  // devuelve la captura «horneada» a 60 fps: por fotograma, el giro local de cada hueso del maniquí y la posición de la cadera
  W.loadMocap = async function (name, ref, range) {               // range = [desde, hasta] en segundos (solo se hornea ese tramo)
    const key = (ref.userData.skel || 'ual') + ':' + name + (range ? '@' + range.join('-') : ''); if (MOC[key]) return MOC[key];
    const txt = atob(await W.loadAsset3d('cmu/' + name + '.bvh'));
    const bvh = new W.BVHLoader().parse(txt);
    const sRoot = new T3.Group(); sRoot.add(bvh.skeleton.bones[0]);
    const sb = {}; bvh.skeleton.bones.forEach(b => sb[b.name] = b);
    const mx = new T3.AnimationMixer(sRoot); const act = mx.clipAction(bvh.clip); act.play();
    const sample = t => { act.time = t; mx.update(0); sRoot.updateMatrixWorld(true); };
    // referencia: la T del primer fotograma (captura) y la postura de reposo del maniquí
    sample(0); const QS0 = {}; for (const k in MAP) QS0[k] = sb[MAP[k]].getWorldQuaternion(new T3.Quaternion());
    const hip0 = sb.Hips.getWorldPosition(new T3.Vector3()); const foot0 = sb.LeftFoot.getWorldPosition(new T3.Vector3());
    const tb = ref.userData.bones; ref.updateMatrixWorld(true);
    // 28-12 (Miguel: «los jugadores siempre parecen tener los brazos detrás»): las personas Rocketbox están modeladas con los brazos
    // en «A» (45° abajo) y la captura empieza en «T». Para pasar la captura, la referencia se pone en T (brazo horizontal hacia su lado);
    // sin esto, cada gesto bajaba el brazo de más y lo llevaba hacia atrás. En el maniquí (ya en T) no cambia nada.
    const saveQ = [];
    { const refQ = ref.getWorldQuaternion(new T3.Quaternion()), refQi = refQ.clone().invert();
      for (const [ua, fa] of [['upperarmL', 'forearmL'], ['upperarmR', 'forearmR']]) {
        const U = tb[ua], F = tb[fa]; if (!U || !F) continue;
        const d = F.getWorldPosition(new T3.Vector3()).sub(U.getWorldPosition(new T3.Vector3())).applyQuaternion(refQi).normalize();
        if (Math.abs(d.y) < .2) continue;
        const want = new T3.Vector3(d.x, 0, d.z).normalize();
        const qW = refQ.clone().multiply(new T3.Quaternion().setFromUnitVectors(d, want)).multiply(refQi);
        saveQ.push([U, U.quaternion.clone()]);
        const uw = U.getWorldQuaternion(new T3.Quaternion()), pw = U.parent.getWorldQuaternion(new T3.Quaternion());
        U.quaternion.copy(pw.invert().multiply(qW.multiply(uw))); ref.updateMatrixWorld(true);
      } }
    const keyOf = new Map(); for (const k in tb) keyOf.set(tb[k], k);
    const QT0 = {}, restL = {}; for (const k in tb) { QT0[k] = tb[k].getWorldQuaternion(new T3.Quaternion()).premultiply(ref.getWorldQuaternion(new T3.Quaternion()).invert()); restL[k] = tb[k].quaternion.clone(); }
    saveQ.forEach(([b, q]) => b.quaternion.copy(q)); ref.updateMatrixWorld(true);
    const top = tb.root || tb.hips; const parentW0 = top.parent.getWorldQuaternion(new T3.Quaternion()).premultiply(ref.getWorldQuaternion(new T3.Quaternion()).invert());
    const hipT = tb.hips.getWorldPosition(new T3.Vector3()); ref.worldToLocal(hipT);          // altura de la cadera del maniquí (sin escala)
    const sc = (hipT.y) / (hip0.y - foot0.y + .0001);
    const dur = bvh.clip.duration, r0 = range ? Math.max(1 / 60, range[0]) : 1 / 60, r1 = range ? Math.min(dur, range[1]) : dur, n = Math.floor((r1 - r0) * 60) + 1; const F = [];
    const D = new T3.Quaternion(), tmp = new T3.Quaternion();
    for (let i = 0; i < n; i++) {
      sample(Math.min(dur, r0 + i / 60));
      const NW = new Map(), L = {};
      const walk = (b, pW) => {
        const k = keyOf.get(b); let w;
        if (k && MAP[k] && sb[MAP[k]]) { D.copy(sb[MAP[k]].getWorldQuaternion(tmp)).multiply(QS0[k].clone().invert()); w = D.clone().multiply(QT0[k]); }
        else w = pW.clone().multiply(k ? restL[k] : b.quaternion);
        if (k) L[k] = pW.clone().invert().multiply(w);
        for (const c of b.children) if (c.isBone) walk(c, w);
      };
      walk(top, parentW0);
      const hp = sb.Hips.getWorldPosition(new T3.Vector3());
      const fl = sb.LeftToeBase.getWorldPosition(new T3.Vector3()).y, fr = sb.RightToeBase.getWorldPosition(new T3.Vector3()).y;
      F.push({ L, hip: [(hp.x - hip0.x) * sc, (hp.y - foot0.y) * sc, (hp.z - hip0.z) * sc], fl: (fl - foot0.y) * sc, fr: (fr - foot0.y) * sc });
    }
    const hipsParentW = parentW0.clone().multiply(restL.root || new T3.Quaternion());
    return MOC[key] = { F, dur: n / 60, n, hipY: hipT.y, hipsParentW, hipsRestL: restL.hips.clone() };
  };
  // pone la captura en el jugador (por encima de lo que haya: w = 0..1 de mezcla). t en segundos de la captura (con interpolación).
  // Devuelve la posición de la cadera en el suelo (x, z) de la captura, en metros del maniquí, para mover al jugador con ella.
  W.applyMocap = function (p, m, t, w = 1, keepHipXZ = true) {
    const u = p.userData, f = clamp(t * 60, 0, m.n - 1.001), i = Math.floor(f), a = f - i, A = m.F[i], B = m.F[i + 1];
    const q = new T3.Quaternion();
    for (const k in A.L) { if (!u.bones[k] || !B.L[k]) continue; q.copy(A.L[k]).slerp(B.L[k], a); u.bones[k].quaternion.slerp(q, w); }
    const hx = lerp(A.hip[0], B.hip[0], a), hy = lerp(A.hip[1], B.hip[1], a), hz = lerp(A.hip[2], B.hip[2], a);
    return [hx, hy, hz];
  };
})();

// ---------------------------------------------------------------- carrera real (3.ª prueba, 26-12; Miguel: «parece que el jugador
// va corriendo con calambre»). Las carreras del maniquí de Quaternius son de videojuego (brazos rígidos, puños cerrados). Aquí se
// sacan ciclos de carreras REALES de la CMU: de un apoyo del pie izquierdo al siguiente, a mitad de la toma, girados para correr
// hacia +Z y con la costura del bucle suavizada. poseAthlete los usa en vez de los de Quaternius si están cargados (W.CYCLES).
(function () {
  const W = window, T3 = THREE, { clamp, lerp } = W.U;
  // bucle de un gesto (hablar, esperar, señalar…): todo el tramo horneado, girado para mirar a +Z al empezar, en el sitio y con la
  // costura suavizada (o sin bucle: once = true, se queda en el último fotograma)
  W.makeLoop = function (m, once = false) {
    const F = m.F, len = F.length, P = m.hipsParentW;
    const Wa = P.clone().multiply(F[0].L.hips), Wr = P.clone().multiply(m.hipsRestL), D = Wa.multiply(Wr.invert());
    const fw = new T3.Vector3(0, 0, 1).applyQuaternion(D); const yaw = Math.atan2(fw.x, fw.z);
    const corr = P.clone().invert().multiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0, 1, 0), -yaw)).multiply(P);
    const fr = F.map(f => { const L = {}; for (const k in f.L) L[k] = f.L[k].clone(); L.hips = corr.clone().multiply(L.hips); return { L, hy: f.hip[1] }; });
    const S = Math.min(20, Math.floor(len / 4));
    if (!once) for (let i = 0; i < S; i++) { const w = (i + 1) / (S + 1), f = fr[len - S + i], g = fr[0]; for (const k in f.L) f.L[k].slerp(g.L[k], w * w); f.hy = lerp(f.hy, g.hy, w * w); }
    return { fr, len, sec: len / 60, hipY: m.hipY, once };
  };
  W.makeCycle = function (m, pick = .5) {
    const F = m.F, n = F.length, y = F.map(f => f.fl);
    // periodo por autocorrelación de la altura del pie izquierdo (un ciclo = dos zancadas)
    const mean = y.reduce((s, v) => s + v, 0) / n; let bestL = 0, bestC = -1e9;
    for (let L = 28; L <= Math.min(100, n - 10); L++) { let c = 0; for (let i = 0; i + L < n; i++) c += (y[i] - mean) * (y[i + L] - mean); c /= (n - L); if (c > bestC) { bestC = c; bestL = L; } }
    if (!bestL || n < bestL + 4) throw new Error('sin ciclo');
    // empieza en el apoyo del izquierdo (mínimo) más cerca de la mitad de la toma que deje un ciclo entero
    let a = 0, mv = 1e9; const c0 = Math.max(0, Math.floor((n - bestL) * pick) - bestL / 2), c1 = Math.min(n - bestL - 1, c0 + bestL);
    for (let i = c0; i <= c1; i++) if (y[i] < mv) { mv = y[i]; a = i; }
    const b = a + bestL;
    const dx = F[b].hip[0] - F[a].hip[0], dz = F[b].hip[2] - F[a].hip[2]; const yaw = Math.atan2(dx, dz), dist = Math.hypot(dx, dz);
    // giro para que corra hacia +Z (en el espacio del padre de la cadera)
    const P = m.hipsParentW, Pi = P.clone().invert(), Ry = new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0, 1, 0), -yaw);
    const corr = Pi.clone().multiply(Ry).multiply(P);
    const len = b - a, fr = [];
    for (let i = 0; i < len; i++) { const L = {}; for (const k in F[a + i].L) L[k] = F[a + i].L[k].clone(); L.hips = corr.clone().multiply(L.hips); fr.push({ L, hy: F[a + i].hip[1] }); }
    // costura: los últimos 8 fotogramas se acercan al primero
    for (let i = 0; i < 8; i++) { const w = (i + 1) / 9, f = fr[len - 8 + i], g = fr[0]; for (const k in f.L) f.L[k].slerp(g.L[k], w * w); f.hy = lerp(f.hy, g.hy, w * w); }
    return { fr, len, dist, sec: len / 60, speed: dist / (len / 60), hipY: m.hipY };
  };
  // pone un ciclo en la fase ph (0..1) con peso w
  W.applyCycle = function (p, c, ph, w) {
    const u = p.userData, f = c.once ? clamp(ph, 0, .9999) * (c.len - 1) : (((ph % 1) + 1) % 1) * c.len, i = Math.floor(f), a = f - i, A = c.fr[i], B = c.fr[c.once ? Math.min(i + 1, c.len - 1) : (i + 1) % c.len], q = new T3.Quaternion();
    for (const k in A.L) { if (!u.bones[k]) continue; q.copy(A.L[k]).slerp(B.L[k], a); u.bones[k].quaternion.slerp(q, w); }
    return lerp(A.hy, B.hy, a);
  };
})();

// ---------------------------------------------------------------- gestos reales para Míster Toni (CMU; tramo de cada toma en s)
(function () {
  const W = window, { clamp } = W.U;
  W.GESTOS = {
    esperar:    ['40_10', 6, 12],         // de pie, natural, brazos sueltos (28-12: el tramo 15–33 tenía las manos en la cintura; Miguel: «brazos detrás»)
    escuchar:   ['18_08', 0, 11],         // de pie en una conversación, escuchando
    hablar:     ['19_08', 1.4, 10],       // explica con las manos (Toni hablando)
    protestar:  ['18_10', 0, 7.5],        // gestos de enfado (un padre que grita, una protesta)
    señalar:    ['13_27', 6, 10.5],       // señala con el brazo estirado (adelante y a su izquierda): «id a los conos»
    saludar:    ['13_27', 1, 3.5],        // saluda con los brazos
    brazosarriba: ['13_27', 19.5, 22.5],  // levanta los dos brazos
    celebrar:   ['49_02', 8.7, 17.4],     // salta de alegría
    sentado:    ['22_03', 1.5, 5.5],      // sentado con la cara entre las manos (triste); necesita banco o suelo
    consolar:   ['23_03', 1.7, 4.5, true],// se agacha a consolar (una vez)
    calentar:   ['14_06', 0, 6.5],        // saltos de tijera (calentamiento)
    darlamano:  ['18_01', 0, 2.5, true],  // camina y da la mano (una vez)
  };
  W.GEST = {};
  W.loadGestures = async function (ref, names = Object.keys(W.GESTOS)) {
    const k = ref.userData.skel || 'ual'; W.GESTBY = W.GESTBY || {}; const G = W.GESTBY[k] = W.GESTBY[k] || {};
    for (const n of names) { const [c, a, b, once] = W.GESTOS[n]; G[n] = W.makeLoop(await W.loadMocap(c, ref, [a, b]), !!once); }
    W.GEST = G; return G;
  };
})();

// ---------------------------------------------------------------- caras v2 (26-12; Miguel: «intenta darle un buen acabado a ojos,
// nariz y boca y que se muevan de forma natural»). Piezas pegadas al hueso de la cabeza, en coordenadas de reposo del maniquí
// (cara plana en z ≈ 0,113–0,118 entre y = 1,62 y 1,73):
// - ojos: globo con iris de textura (anillo, pupila, brillo), párpado superior e inferior con pestañas; parpadeo natural (cada
//   2–6 s, a veces doble), miradas con pequeños saltos (sacadas) hacia un punto (q.lookAt) y párpado que acompaña a la mirada;
// - cejas arqueadas que suben al remarcar una palabra;
// - nariz con puente, punta y aletas;
// - boca con labio superior e inferior, interior oscuro y dientes; se abre y cambia de forma con la voz (q.lips = [abrir, ancho,
//   redondo], de pipeline/lipsync.py: energía de la voz + vocales de cada palabra), suavizada.
(function () {
  const W = window, T3 = THREE, { clamp, lerp } = W.U;
  let IRIS = {};
  function irisTex(col) {
    const k = col.toString(16); if (IRIS[k]) return IRIS[k];
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const base = new T3.Color(col), dark = base.clone().multiplyScalar(.45), light = base.clone().lerp(new T3.Color(0xffffff), .25);
    const g = x.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, '#' + light.getHexString()); g.addColorStop(.7, '#' + base.getHexString()); g.addColorStop(1, '#' + dark.getHexString());
    x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 1.2; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; x.beginPath(); x.moveTo(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22); x.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); x.stroke(); }
    x.fillStyle = '#0b0908'; x.beginPath(); x.arc(64, 64, 22, 0, Math.PI * 2); x.fill();                    // pupila
    x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 61, 0, Math.PI * 2); x.stroke(); // anillo
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(80, 46, 9, 0, Math.PI * 2); x.fill();          // brillo
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(50, 82, 4, 0, Math.PI * 2); x.fill();
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return IRIS[k] = t;
  }
  const mk = (geo, mat, cast = false) => { const m = new T3.Mesh(geo, mat); m.castShadow = cast; return m; };
  W.buildFace = function (o, C, bones, stick, hairM, skinM) {
    const F = { eyes: [], brows: [] };
    const skinD = new T3.MeshStandardMaterial({ color: C.skin.clone().multiplyScalar(.9), roughness: .6 });
    const white = new T3.MeshStandardMaterial({ color: 0xf2eee6, roughness: .25 });
    const irisM = new T3.MeshStandardMaterial({ map: irisTex(o.eyes ?? 0x5a3a1e), roughness: .2, transparent: true });
    const lash = new T3.MeshStandardMaterial({ color: 0x1a120c, roughness: .8 });
    const R = .0118;
    for (const sx of [-1, 1]) {
      const g = new T3.Group(); stick(g, bones.head, new T3.Vector3(sx * .034, 1.713, .1035));
      const ball = new T3.Group(); g.add(ball);                       // gira para mirar
      ball.add(mk(new T3.SphereGeometry(R, 20, 14), white));
      const ir = mk(new T3.CircleGeometry(R * .56, 24), irisM); ir.position.z = R * .985; ball.add(ir);
      // párpados: casquetes algo mayores que el globo; el superior baja al parpadear y acompaña la mirada
      const up = new T3.Group(); g.add(up); const lu = mk(new T3.SphereGeometry(R * 1.13, 22, 10, 0, Math.PI * 2, 0, Math.PI * .5), skinD); up.add(lu);
      const eu = mk(new T3.TorusGeometry(R * 1.13, .0012, 5, 22, Math.PI), lash); eu.rotation.x = Math.PI / 2; eu.rotation.z = Math.PI; up.add(eu);
      const dn = new T3.Group(); g.add(dn); const ld = mk(new T3.SphereGeometry(R * 1.1, 22, 8, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), skinD); dn.add(ld);
      F.eyes.push({ g, ball, up, dn, sx });
      // ceja arqueada
      const bg = new T3.Group(); stick(bg, bones.head, new T3.Vector3(sx * .036, 1.736, .1135));
      const curve = new T3.QuadraticBezierCurve3(new T3.Vector3(-sx * .017, -.002, 0), new T3.Vector3(0, .0045, .002), new T3.Vector3(sx * .018, -.004, -.004));
      bg.add(mk(new T3.TubeGeometry(curve, 10, .0028, 6, false), hairM)); F.brows.push({ g: bg, y0: bg.position.y, sx });
    }
    // nariz: puente, punta y aletas
    const ng = new T3.Group(); stick(ng, bones.head, new T3.Vector3(0, 1.692, .114));
    const bridge = mk(new T3.CapsuleGeometry(.0072, .022, 4, 10), skinM); bridge.position.set(0, .012, .002); bridge.rotation.x = -.32; ng.add(bridge);
    const tip = mk(new T3.SphereGeometry(.0105, 14, 10), skinM); tip.position.set(0, -.002, .009); tip.scale.set(1, .9, .95); ng.add(tip);
    for (const sx of [-1, 1]) { const al = mk(new T3.SphereGeometry(.0072, 10, 8), skinM); al.position.set(sx * .0095, -.004, .003); al.scale.set(.9, .8, 1); ng.add(al);
      const hole = mk(new T3.SphereGeometry(.0026, 8, 6), new T3.MeshBasicMaterial({ color: 0x2a1610 })); hole.position.set(sx * .0055, -.0095, .006); hole.scale.set(1.2, .5, 1); ng.add(hole); }
    // boca
    const lipC = C.skin.clone().lerp(new T3.Color(0xb05a50), .42).multiplyScalar(.92);
    const lipM = new T3.MeshStandardMaterial({ color: lipC, roughness: .4 });
    const mg = new T3.Group(); stick(mg, bones.head, new T3.Vector3(0, 1.656, .114));
    const cav = mk(new T3.SphereGeometry(.0175, 18, 10), new T3.MeshBasicMaterial({ color: 0x24100e })); cav.scale.set(1, .1, .25); cav.position.z = -.001; mg.add(cav);
    const teeth = mk(new T3.BoxGeometry(.022, .004, .003), new T3.MeshStandardMaterial({ color: 0xf1ece0, roughness: .3 })); teeth.position.set(0, .0022, .0005); mg.add(teeth);
    const ul = mk(new T3.SphereGeometry(.0185, 18, 10), lipM); ul.scale.set(1, .26, .4); ul.position.set(0, .0036, .0014); mg.add(ul);
    const ll = mk(new T3.SphereGeometry(.0172, 18, 10), lipM); ll.scale.set(1, .32, .44); ll.position.set(0, -.0038, .0014); mg.add(ll);
    for (const sx of [-1, 1]) { const cn = mk(new T3.SphereGeometry(.0028, 8, 6), new T3.MeshBasicMaterial({ color: lipC.clone().multiplyScalar(.6) })); cn.position.set(sx * .0185, 0, -.001); cn.visible = false; mg.add(cn); F['corner' + sx] = cn; }
    // dirección «al frente» y punto entre los ojos, en el espacio del hueso de la cabeza (en reposo, mirando a +Z)
    const mf = new T3.Object3D(), mb = new T3.Object3D(); stick(mf, bones.head, new T3.Vector3(0, 1.713, .11)); stick(mb, bones.head, new T3.Vector3(0, 1.713, -.05));
    F.fwd = mf.position.clone().sub(mb.position).normalize(); F.eyeMid = mf.position.clone();
    Object.assign(F, { mg, cav, teeth, ul, ll, ng, seed: (o.num || 0) * 2.31 + (o.skin || 0) * .7 + (o.hair || 0) * 1.3 });
    return F;
  };
  // parpadeo sin estado: los instantes salen de un azar fijo por personaje
  const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function blinkAt(t, seed) {
    let tt = rnd(seed) * 2, k = 0, b = 0;
    while (tt < t + .3 && k < 400) { const d = t - tt; if (d > -0.02 && d < .32) { b = Math.max(b, d < .08 ? d / .08 : 1 - (d - .08) / .22); }
      if (rnd(seed + k * 3.7) < .18) { const d2 = t - (tt + .35); if (d2 > -0.02 && d2 < .3) b = Math.max(b, d2 < .07 ? d2 / .07 : 1 - (d2 - .07) / .2); }   // doble
      tt += 2 + rnd(seed + k * 1.9) * 4; k++; }
    return clamp(b);
  }
  // mirada: hacia q.lookAt (punto del mundo) con pequeñas sacadas cada 0,4–1,5 s
  function saccade(t, seed) { let tt = 0, k = 0, cur = [0, 0]; while (tt < t && k < 200) { cur = [(rnd(seed + k) - .5) * .12, (rnd(seed + k + 50) - .5) * .07]; tt += .4 + rnd(seed + k * 2.3) * 1.1; k++; } return cur; }
  const V = new T3.Vector3(), Q = new T3.Quaternion(), M = new T3.Matrix4();
  W.animateFace = function (p, q) {
    const F = p.userData.face, t = q.t || 0;
    // boca
    const L = q.lips || [0, 0, 0], open = clamp(L[0]), wide = clamp(L[1] || 0), round = clamp(L[2] || 0);
    const sxw = 1 + .14 * wide - .28 * round;
    F.cav.scale.set(sxw * (.9 - .12 * open), .1 + .42 * open, .25 + .1 * open); F.cav.position.y = -.0035 * open;
    F.teeth.visible = open > .25; F.teeth.scale.x = sxw * .85;
    F.ul.position.y = .0036 + .001 * open; F.ul.scale.set(sxw, .26, .4 + .08 * round); F.ul.position.z = .0014 + .002 * round;
    F.ll.position.y = -.0038 - .0075 * open; F.ll.scale.set(sxw * (1 - .08 * open), .32, .44 + .08 * round); F.ll.position.z = .0014 + .002 * round;
    F['corner-1'].position.x = -.0185 * sxw; F['corner1'].position.x = .0185 * sxw; F['corner-1'].position.y = F['corner1'].position.y = -.0025 * open;
    // cabeza que mira a q.lookAt (corrige la postura de la captura; hasta ~35°)
    if (q.lookAt && q.headAim !== false && p.userData.bones.head) { const hb = p.userData.bones.head; p.updateMatrixWorld(true); V.set(q.lookAt[0], q.lookAt[1], q.lookAt[2]); hb.worldToLocal(V);
      const f = F.fwd; V.sub(F.eyeMid);
      const qq = new T3.Quaternion().setFromUnitVectors(f, V.clone().normalize()); const ang = 2 * Math.acos(Math.min(1, Math.abs(qq.w)));
      if (ang > 1e-4) { const k = Math.min(1, .35 / ang) * .85; hb.quaternion.multiply(new T3.Quaternion().slerp(qq, k)); } }
    // ojos: mirada (en el espacio de cada ojo) + sacadas; parpadeo; el párpado superior sigue la mirada vertical
    const sc = saccade(t, F.seed), bl = blinkAt(t, F.seed);
    for (const e of F.eyes) {
      let yaw = sc[0], pitch = sc[1];
      if (q.lookAt) { e.g.updateMatrixWorld(true); V.set(q.lookAt[0], q.lookAt[1], q.lookAt[2]); e.g.worldToLocal(V); yaw += clamp(Math.atan2(V.x, V.z), -.45, .45); pitch += clamp(Math.atan2(V.y, Math.hypot(V.x, V.z)), -.3, .3); }
      e.ball.rotation.set(-pitch, yaw, 0);
      e.up.rotation.x = lerp(-.42 - pitch * .7, .75, bl);                // abierto ↔ cerrado
      e.dn.rotation.x = .62 - pitch * .25 + .12 * bl;
    }
    // cejas: suben con la energía de la voz (remarca) o con q.brow (-1 fruncido … 1 sorpresa)
    const br = clamp((q.brow || 0) + .6 * clamp(open - .55) , -1, 1);
    for (const b of F.brows) { b.g.position.y = b.y0 + .0035 * br * p.userData.H; b.g.rotation.z = b.sx * -.12 * Math.min(0, br); }
    // cabeza: acompaña levemente lo que dice (asiente con la energía)
    if (q.lips && p.userData.bones.head) { const nod = .05 * (open - .3) + .02 * Math.sin(t * 2.1 + F.seed); EAx(p.userData.bones.head, nod, .03 * Math.sin(t * 0.9 + F.seed)); }
  };
  const E = new T3.Euler(), QQ = new T3.Quaternion();
  function EAx(b, x, y) { E.set(x, y, 0); QQ.setFromEuler(E); b.quaternion.multiply(QQ); }
})();
