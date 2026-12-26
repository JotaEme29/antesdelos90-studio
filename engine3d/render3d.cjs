// Renderiza una historia 3D (story.js) a fotogramas JPG con Chromium sin cabeza (WebGL por SwiftShader).
// node engine3d/render3d.cjs <story.js> <timings.json> <out_dir> [--times 1,2.5,...] [--range i0 i1] [--w 1080 --h 1920 --fps 30]
// timings.json: {"T": {...tiempos de la voz...}, "TOTAL": s}. Los fotogramas salen como out_dir/f00000.jpg (o t<seg>.jpg con --times).
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const a = process.argv.slice(2); const story = a[0], timings = a[1], out = a[2];
const opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : null; };
const Wd = +(opt('w') || 1080), Hd = +(opt('h') || 1920), FPS = +(opt('fps') || 30);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: Wd, height: Hd } });
  p.on('console', m => { const s = m.text(); if (!/GPU stall|deprecated|GL Driver/.test(s)) console.log('page:', s); });
  p.on('pageerror', e => { console.error('ERROR en la historia:', e.message); process.exit(1); });
  await p.setContent('<html><body style="margin:0;background:#000"></body></html>');
  await p.addScriptTag({ path: path.join(__dirname, 'node_modules/three/build/three.min.js') });
  // motor: MOTOR3D (variable de entorno) > "motor3d" en meta.json > v3 para lo que sale desde el 28-12-2026 (Miguel, 23-12: «activamos
  // el v3 a partir del interior») > v2
  let motor = process.env.MOTOR3D;
  if (!motor) { try { const m = JSON.parse(fs.readFileSync(path.join(path.dirname(path.resolve(story)), 'meta.json'), 'utf8'));
    motor = m.motor3d || ((m.publish_at || '') >= '2026-12-28' ? 'v3' : 'v2'); } catch (e) { motor = 'v2'; } }
  console.log('motor 3D:', motor);
  await p.addScriptTag({ content: `window.MOTOR3D = ${JSON.stringify(motor)};` });
  await p.addScriptTag({ path: path.join(__dirname, 'world.js') });
  // v4 (26-12, prueba): jugadores con esqueleto y animaciones capturadas (players.js). El modelo se pasa a la página en base64.
  await p.exposeFunction('loadAsset3d', rel => fs.readFileSync(path.join(__dirname, 'assets', rel)).toString('base64'));
  await p.addScriptTag({ path: path.join(__dirname, 'vendor/gltf.js') });
  await p.addScriptTag({ path: path.join(__dirname, 'players.js') });
  await p.addScriptTag({ path: path.join(__dirname, 'humans.js') });   // personas Rocketbox (caras v3)
  await p.addScriptTag({ path: path.resolve(story) });
  const tj = JSON.parse(fs.readFileSync(timings, 'utf8'));
  await p.evaluate(([T, w, h]) => window.setupStory(T, w, h), [tj.T, Wd, Hd]);
  const cv = p.locator('canvas');
  // v2.1 (21-12): el fotograma se lee del propio lienzo justo después de dibujarlo (gl.finish + toDataURL), no con una captura de
  // pantalla: en GitHub la captura a veces llegaba con el dibujo a medias (bandas oscuras = parpadeo en los planos altos).
  const shot = async (t, file) => {
    const b64 = await p.evaluate(t => { window.renderAt(t); const c = document.querySelector('canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); if (gl) gl.finish(); return c.toDataURL('image/jpeg', .92).split(',')[1]; }, t);
    fs.writeFileSync(file, Buffer.from(b64, 'base64'));
  };
  const times = opt('times');
  if (times) { for (const t of times.split(',').map(Number)) await shot(t, path.join(out, `t${t.toFixed(2)}.jpg`)); }
  else {
    const n = Math.round(tj.TOTAL * FPS); const r0 = +(opt('range') ? a[a.indexOf('--range') + 1] : 0); const r1 = opt('range') ? +a[a.indexOf('--range') + 2] : n;
    const t0 = Date.now();
    for (let i = r0; i < Math.min(r1, n); i++) {
      const f = path.join(out, `f${String(i).padStart(5, '0')}.jpg`);
      if (!fs.existsSync(f)) await shot(i / FPS, f);
      if (i % 150 === 0) console.log('3d', i, '/', n, Math.round((Date.now() - t0) / 1000) + 's');
    }
  }
  await b.close();
})();
