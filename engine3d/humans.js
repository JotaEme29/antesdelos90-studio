// antesdelos90 · personas realistas (prueba de caras v3, 26-12-2026; Miguel: «se ve demasiado irreal… sigue buscando alternativas»).
// Personajes de la Microsoft Rocketbox Avatar Library (licencia MIT: uso libre, también comercial; assets/rocketbox/CREDITOS.md):
// cuerpo y cara modelados y texturizados, esqueleto Biped de 81 huesos y 175 formas de la cara (15 visemas para hablar, 52 de
// ARKit: parpadeo, mirada, cejas, sonrisa…). Se mueven con las MISMAS capturas reales que el maniquí (players.js: loadRunCycles,
// loadGestures), porque sus huesos se nombran con las mismas claves (hips, spine001…, thighL…).
(function () {
  const W = window, T3 = THREE, { clamp, lerp } = W.U;
  const TL = new T3.TextureLoader(), HUM = {};
  const tex = async (rel, srgb = true) => {
    const b64 = await W.loadAsset3d(rel); const t = await TL.loadAsync('data:image/' + (rel.endsWith('png') ? 'png' : 'jpeg') + ';base64,' + b64);
    if (srgb) t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const KEYS = { root: 'Bip01', hips: 'Bip01_Pelvis', spine001: 'Bip01_Spine', spine002: 'Bip01_Spine1', spine003: 'Bip01_Spine2', neck: 'Bip01_Neck', head: 'Bip01_Head',
    upperarmL: 'Bip01_L_UpperArm', forearmL: 'Bip01_L_Forearm', handL: 'Bip01_L_Hand', upperarmR: 'Bip01_R_UpperArm', forearmR: 'Bip01_R_Forearm', handR: 'Bip01_R_Hand',
    thighL: 'Bip01_L_Thigh', shinL: 'Bip01_L_Calf', footL: 'Bip01_L_Foot', toeL: 'Bip01_L_Toe0', thighR: 'Bip01_R_Thigh', shinR: 'Bip01_R_Calf', footR: 'Bip01_R_Foot', toeR: 'Bip01_R_Toe0',
    eyeL: 'Bip01_LEye', eyeR: 'Bip01_REye' };
  // name: carpeta de assets/rocketbox (p. ej. 'Male_Adult_05')
  W.loadHuman = async function (name) {
    if (HUM[name]) return HUM[name];
    const A = 'rocketbox/' + name + '/';
    const b64 = await W.loadAsset3d(A + name + '_facial.fbx'); const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
    const o = new W.FBXLoader().parse(bin, '');
    const has = async f => { try { return await tex(A + f, !/normal/.test(f)); } catch (e) { return null; } };
    const T = { hc: await has('head_color.jpg'), hn: await has('head_normal.jpg'), bc: await has('body_color.jpg'), bn: await has('body_normal.jpg'), op: await has('opacity.png') };
    o.traverse(n => {
      if (!n.isMesh) return; n.castShadow = true; n.receiveShadow = true; n.frustumCulled = false;
      const ms = [].concat(n.material).map(m => {
        const k = m.name || '';
        if (/head/.test(k)) return new T3.MeshStandardMaterial({ map: T.hc, normalMap: T.hn, roughness: .55, name: k });
        if (/body/.test(k)) return new T3.MeshStandardMaterial({ map: T.bc, normalMap: T.bn, roughness: .78, name: k });
        return new T3.MeshStandardMaterial({ map: T.op || T.hc, transparent: true, alphaTest: .35, side: T3.DoubleSide, roughness: .8, depthWrite: true, name: k });
      });
      n.material = Array.isArray(n.material) ? ms : ms[0];
    });
    o.userData.bodyImg = T.bc && T.bc.image;
    return HUM[name] = o;
  };
  // equipación del equipo sobre la textura de los futbolistas Rocketbox (Sports_Male_02/03): la piel y las botas se quedan; camiseta,
  // pantalón y medias se pintan con los colores del equipo (los pliegues los da el mapa de relieve) y se escriben dorsal y nombre.
  // Zonas de la textura (1024 px): columnas de los lados = piernas (pantalón v<215, medias 330–600); centro (304–736) = camiseta.
  W.kitTexture = function (img, kit) {
    const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
    x.drawImage(img, 0, 0, N, N); const D = x.getImageData(0, 0, N, N), d = D.data;
    const col = h => { const k = new T3.Color(h); return [k.r * 255, k.g * 255, k.b * 255]; };
    const SH = col(kit.shirt ?? 0x2460ce), SO = col(kit.shorts ?? 0x10182c), SK = col(kit.socks ?? kit.shirt ?? 0x2460ce), TR = col(kit.trim ?? 0xffffff);
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
      const i = (v * N + u) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      const skin = r > g && g > b && r - b > 35 && g / (r + 1) > .5 && r > 90;
      const trim = r > 150 && g < 120 && b < 90;                       // ribete naranja del original
      const side = u < 304 || u > 736; let t = null;
      if (skin) continue;
      if (side) { if (v < 215) t = SO; else if (v >= 330 && v < 600) t = (v > 330 && v < 352) ? TR : SK; }
      else if (v < 870) t = trim ? TR : SH;
      if (!t) continue;
      const l = (r + g + b) / 765, f = .86 + .14 * Math.min(1, l * 1.6);  // matiz muy leve del original (sin rayas)
      d[i] = t[0] * f; d[i + 1] = t[1] * f; d[i + 2] = t[2] * f;
    }
    x.putImageData(D, 0, 0);
    // dorsal y nombre en la espalda (en la textura están girados 180°)
    x.save(); x.translate(512, 190); x.rotate(Math.PI); x.fillStyle = kit.numColor || '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'bold 150px Arial'; x.fillText(String(kit.num ?? ''), 0, 0);
    if (kit.name) { x.font = 'bold 44px Arial'; x.fillText(kit.name.toUpperCase(), 0, -150); }
    x.restore();
    if (kit.num !== undefined) { x.fillStyle = kit.numColor || '#ffffff'; x.font = 'bold 46px Arial'; x.textAlign = 'center'; x.fillText(String(kit.num), 545, 600); }   // número del pecho
    const tx = new T3.CanvasTexture(c); tx.colorSpace = T3.SRGBColorSpace; tx.anisotropy = 4; tx.flipY = true; return tx;
  };

  // o: height (m), seed
  W.makeHuman = function (name, o = {}) {
    const root = W.SkeletonUtils.clone(HUM[name]);
    let mesh = null; const byName = {};
    root.traverse(n => { if (n.isBone) byName[n.name] = n; if (n.isSkinnedMesh && n.morphTargetDictionary) mesh = n; if (n.isMesh) { n.frustumCulled = false; n.castShadow = true; } });
    const base = 1.83;                                                 // los Rocketbox adultos miden ~1,83 m (en cm en el FBX)
    const H = .01 * (o.height || base) / base; root.scale.setScalar(H);
    const bones = {}; for (const k in KEYS) if (byName[KEYS[k]]) bones[k] = byName[KEYS[k]];
    const restQ = []; root.traverse(n => { if (n.isBone) restQ.push([n, n.quaternion.clone()]); });
    if (o.kit && HUM[name].userData.bodyImg) { const kt = W.kitTexture(HUM[name].userData.bodyImg, o.kit);
      root.traverse(n => { if (!n.isMesh) return; const ms = [].concat(n.material).map(m => /body/.test(m.name) ? Object.assign(m.clone(), { map: kt }) : m); n.material = Array.isArray(n.material) ? ms : ms[0]; }); }
    const M = {}; if (mesh) for (const k in mesh.morphTargetDictionary) M[k.replace(/^.*\./, '')] = mesh.morphTargetDictionary[k];
    { const bl = W.blob(.6); bl.scale.setScalar(1 / H); bl.position.y = .015 / H; root.add(bl); }
    root.userData = { skel: 'rb', bones, H, restQ, morph: mesh, M, eyeRest: [bones.eyeL && bones.eyeL.quaternion.clone(), bones.eyeR && bones.eyeR.quaternion.clone()], seed: o.seed ?? (name.length * 1.7 + (o.height || 0) * 3) };
    return root;
  };
  // ---------------------------------------------------------------- cara: visemas, parpadeo, mirada y cejas
  const VIS = ['AA_VI_00_Sil', 'AA_VI_01_PP', 'AA_VI_02_FF', 'AA_VI_03_TH', 'AA_VI_04_DD', 'AA_VI_05_KK', 'AA_VI_06_CH', 'AA_VI_07_SS', 'AA_VI_08_nn', 'AA_VI_09_RR', 'AA_VI_10_aa', 'AA_VI_11_E', 'AA_VI_12_I', 'AA_VI_13_O', 'AA_VI_14_U'];
  const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function blinkAt(t, seed) {
    let tt = rnd(seed) * 2, k = 0, b = 0;
    while (tt < t + .3 && k < 400) { const d = t - tt; if (d > -0.02 && d < .3) b = Math.max(b, d < .07 ? d / .07 : 1 - (d - .07) / .2);
      if (rnd(seed + k * 3.7) < .15) { const d2 = t - (tt + .33); if (d2 > -0.02 && d2 < .28) b = Math.max(b, d2 < .07 ? d2 / .07 : 1 - (d2 - .07) / .2); }
      tt += 2.2 + rnd(seed + k * 1.9) * 3.8; k++; }
    return clamp(b);
  }
  function saccade(t, seed) { let tt = 0, k = 0, cur = [0, 0]; while (tt < t && k < 300) { cur = [(rnd(seed + k) - .5) * .10, (rnd(seed + k + 50) - .5) * .05]; tt += .5 + rnd(seed + k * 2.3) * 1.3; k++; } return cur; }
  const V = new T3.Vector3(), Q = new T3.Quaternion(), E = new T3.Euler();
  // q.vis: 15 pesos de visemas (pipeline/lipsync.py --visemas), q.lookAt [x,y,z], q.brow (-1..1), q.smile (0..1)
  W.faceHuman = function (p, q) {
    const u = p.userData, inf = u.morph.morphTargetInfluences, M = u.M, t = q.t || 0;
    inf.fill(0);
    const set = (k, v) => { const i = M[k]; if (i !== undefined) inf[i] = clamp(v); };
    if (q.vis) for (let i = 0; i < 15; i++) set(VIS[i], q.vis[i] * .9);
    const b = blinkAt(t, u.seed); set('AK_09_EyeBlinkLeft', .12 + .88 * b); set('AK_10_EyeBlinkRight', .12 + .88 * b);   // párpado algo caído: mirada relajada
    const talk = q.vis ? 1 - q.vis[0] : 0;
    set('AK_03_BrowInnerUp', clamp((q.brow || 0) + .25 * talk * (.5 + .5 * Math.sin(t * 1.7 + u.seed))));
    set('AK_04_BrowOuterUpLeft', .15 * talk); set('AK_05_BrowOuterUpRight', .15 * talk);
    if (q.brow < 0) { set('AK_01_BrowDownLeft', -q.brow); set('AK_02_BrowDownRight', -q.brow); }
    if (q.smile) { set('AK_44_MouthSmileLeft', q.smile); set('AK_45_MouthSmileRight', q.smile); set('AK_07_CheekSquintLeft', q.smile * .5); set('AK_08_CheekSquintRight', q.smile * .5); }
    // cabeza hacia lo que mira (como mucho ~20°) y ojos con sacadas
    const hb = u.bones.head;
    if (q.lookAt && hb) { p.updateMatrixWorld(true); V.set(q.lookAt[0], q.lookAt[1], q.lookAt[2]);
      const hp = hb.getWorldPosition(new T3.Vector3()), fw = new T3.Vector3(0, 0, 1).applyQuaternion(p.getWorldQuaternion(new T3.Quaternion()));
      const want = V.clone().sub(hp).normalize(), cur = new T3.Vector3(0, 0, 1).applyQuaternion(hb.getWorldQuaternion(new T3.Quaternion()));
      // giro en el mundo de la dirección «frente del cuerpo» a la del objetivo, limitado, aplicado al hueso de la cabeza
      const qq = new T3.Quaternion().setFromUnitVectors(fw, want); const ang = 2 * Math.acos(Math.min(1, Math.abs(qq.w)));
      const k = ang > 1e-4 ? Math.min(1, .35 / ang) * .8 : 0; const wq = new T3.Quaternion().slerp(qq, k);
      const parentW = hb.parent.getWorldQuaternion(new T3.Quaternion()), hw = hb.getWorldQuaternion(new T3.Quaternion());
      hb.quaternion.copy(parentW.clone().invert().multiply(wq.multiply(hw)));
    }
    if (q.vis && hb) { E.set(.03 * talk * Math.sin(t * 2.3 + u.seed), .02 * Math.sin(t * .9 + u.seed), 0); hb.quaternion.multiply(Q.setFromEuler(E)); }
    const sc = saccade(t, u.seed);
    [u.bones.eyeL, u.bones.eyeR].forEach((e, i) => { if (!e) return; e.quaternion.copy(u.eyeRest[i]); E.set(sc[1], sc[0], 0); e.quaternion.multiply(Q.setFromEuler(E)); });
  };
})();
