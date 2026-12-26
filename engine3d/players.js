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
    const U = { cShirt: { value: C.shirt }, cShorts: { value: C.shorts }, cSocks: { value: C.socks }, cBoots: { value: C.boots }, cSkin: { value: C.skin }, cCuff: { value: C.cuff }, cHair: { value: new T3.Color(HAIR[(o.hair || 0) % HAIR.length]) }, tBack: { value: label(o.name, o.num ?? '') }, tFront: { value: label('', o.num ?? '') } };
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec3 rest;\nvarying vec3 vRest;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = rest;');
      sh.fragmentShader = 'uniform vec3 cShirt, cShorts, cSocks, cBoots, cSkin, cCuff, cHair;\nuniform sampler2D tBack, tFront;\nvarying vec3 vRest;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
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
          diffuseColor.rgb = c * ((c == cSkin || c == cBoots || p.y > 1.535) ? 1.0 : fab);
          // dorsal y número del pecho pintados sobre la propia tela: se doblan con ella y no se despegan
          if (p.z < -.03 && ax < .16 && p.y > 1.10 && p.y < 1.49) { vec4 d = texture2D(tBack, vec2(.5 - p.x / .30, (p.y - 1.11) / .375)); diffuseColor.rgb = mix(diffuseColor.rgb, d.rgb, d.a); }
          if (p.z > .06 && p.x > .02 && p.x < .12 && p.y > 1.30 && p.y < 1.42) { vec4 d = texture2D(tFront, vec2((p.x - .025) / .09, (p.y - 1.305) / .11)); diffuseColor.rgb = mix(diffuseColor.rgb, d.rgb, d.a); } }`);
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
    root.add(W.blob(.6));
    // animaciones: todas suenan a la vez y se mezclan por peso (sin estado: el tiempo de cada una se fija en cada fotograma)
    const mixer = new T3.AnimationMixer(root); const A = {};
    for (const n of ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop']) { const a = mixer.clipAction(G.clip(n)); a.play(); a.setEffectiveWeight(0); A[n] = a; }
    root.userData = { mixer, A, bones, H, rest: {} };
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
    W.CYCLES = out.sort((x, y) => x.speed - y.speed); return W.CYCLES;
  };
  W.athleteGait = function (p, fn, t0, t, step = .033) {
    const H = p.userData.H; let ph = 0, a = fn(t0);
    for (let u = t0 + step; u <= t + 1e-9; u += step) { const b = fn(u); const sp = Math.hypot(b[0] - a[0], b[1] - a[1]) / step; ph += step * W.cadence(sp, H); a = b; }
    const [, , sp] = W.vel(fn, t, .12); return { sp, phase: ph };
  };
  const QA = new T3.Quaternion(), EA = new T3.Euler();
  const turn = (b, x, y, z) => { if (!b) return; EA.set(x, y, z); QA.setFromEuler(EA); b.quaternion.multiply(QA); };
  // q: sp (m/s), phase (ciclos, de athleteGait), t (s), kick (0..1, pierna derecha), shoulder (-1..1: carga con el hombro),
  //    lean (-1..1: inclinación en curva), look (rad, cabeza), hit (0..1: encaja un golpe, solo el tronco)
  W.poseAthlete = function (p, q) {
    const u = p.userData, sp = q.sp || 0;
    const [wI, wW, wJ, wS] = weights(sp); const tot = wI + wW + wJ + wS || 1;
    const ph = ((q.phase || 0) % 1 + 1) % 1;
    const set = (n, w, time) => { const a = u.A[n]; a.setEffectiveWeight(w / tot); a.time = time; };
    set('Idle_Loop', wI, ((q.t || 0) + (q.seed || 0)) % u.A.Idle_Loop.getClip().duration);
    set('Walk_Loop', wW, ph * u.A.Walk_Loop.getClip().duration); set('Jog_Fwd_Loop', wJ, ph * u.A.Jog_Fwd_Loop.getClip().duration); set('Sprint_Loop', wS, ph * u.A.Sprint_Loop.getClip().duration);
    if (W.CYCLES) { u.A.Walk_Loop.setEffectiveWeight(0); u.A.Jog_Fwd_Loop.setEffectiveWeight(0); u.A.Sprint_Loop.setEffectiveWeight(0); u.A.Idle_Loop.setEffectiveWeight(1); }
    u.mixer.update(0);
    if (W.CYCLES) {                                                   // carreras reales encima del reposo
      const c = W.cycleMix(sp), wm = clamp(sp / .6);
      if (c && wm > 0) { const hy1 = W.applyCycle(p, c.a, ph, wm); let hy = hy1; if (c.k > 0) { const hy2 = W.applyCycle(p, c.b, ph, c.k * wm); hy = lerp(hy1, hy2, c.k); }
        p.position.y = (hy - c.a.hipY) * u.H * wm; }
    }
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
  W.KICKX = 1; W.KICKS = 1;                                          // signo de los ejes (se ajusta en la prueba)

  // ---------------------------------------------------------------- capturas reales de fútbol (CMU, uso libre también comercial)
  // Un BVH de la base de datos de captura de movimiento de Carnegie Mellon (assets/cmu) se pasa al maniquí: para cada hueso se toma
  // el giro respecto a la T del primer fotograma de la captura y se aplica sobre la T del maniquí (mismo frente +Z, y arriba).
  const MAP = { hips: 'Hips', spine001: 'LowerBack', spine002: 'Spine', spine003: 'Spine1', neck: 'Neck', head: 'Head',
    shoulderL: 'LeftShoulder', upperarmL: 'LeftArm', forearmL: 'LeftForeArm', handL: 'LeftHand',
    shoulderR: 'RightShoulder', upperarmR: 'RightArm', forearmR: 'RightForeArm', handR: 'RightHand',
    thighL: 'LeftUpLeg', shinL: 'LeftLeg', footL: 'LeftFoot', toeL: 'LeftToeBase', thighR: 'RightUpLeg', shinR: 'RightLeg', footR: 'RightFoot', toeR: 'RightToeBase' };
  const MOC = {};
  // devuelve la captura «horneada» a 60 fps: por fotograma, el giro local de cada hueso del maniquí y la posición de la cadera
  W.loadMocap = async function (name, ref) {
    if (MOC[name]) return MOC[name];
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
    const keyOf = new Map(); for (const k in tb) keyOf.set(tb[k], k);
    const QT0 = {}, restL = {}; for (const k in tb) { QT0[k] = tb[k].getWorldQuaternion(new T3.Quaternion()).premultiply(ref.getWorldQuaternion(new T3.Quaternion()).invert()); restL[k] = tb[k].quaternion.clone(); }
    const top = tb.root || tb.hips; const parentW0 = top.parent.getWorldQuaternion(new T3.Quaternion()).premultiply(ref.getWorldQuaternion(new T3.Quaternion()).invert());
    const hipT = tb.hips.getWorldPosition(new T3.Vector3()); ref.worldToLocal(hipT);          // altura de la cadera del maniquí (sin escala)
    const sc = (hipT.y) / (hip0.y - foot0.y + .0001);
    const dur = bvh.clip.duration, n = Math.floor(dur * 60); const F = [];
    const D = new T3.Quaternion(), tmp = new T3.Quaternion();
    for (let i = 1; i <= n; i++) {
      sample(Math.min(dur, i / 60));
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
    return MOC[name] = { F, dur: n / 60, n, hipY: hipT.y, hipsParentW };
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
    const u = p.userData, f = (((ph % 1) + 1) % 1) * c.len, i = Math.floor(f), a = f - i, A = c.fr[i], B = c.fr[(i + 1) % c.len], q = new T3.Quaternion();
    for (const k in A.L) { if (!u.bones[k]) continue; q.copy(A.L[k]).slerp(B.L[k], a); u.bones[k].quaternion.slerp(q, w); }
    return lerp(A.hy, B.hy, a);
  };
})();
