# engine3d · historias en 3D low-poly (v1, 01-12-2026)

Para vídeos de **historia** (como los de 3D que funcionan en TikTok): lugares reales (campo con focos, vestuario, grada),
personajes con cara (niños y adultos), conos, balón y cámara de cine. Lo dibuja three.js en Chromium sin cabeza.

- `world.js`: piezas (makePerson + pose, makeCone, makePitch, makeStand, makeDressingRoom, makeBall, setSky, camAt, track).
- `render3d.cjs`: `node engine3d/render3d.cjs <story.js> <timings.json> <out_dir> [--times 1,2] [--range i0 i1]`.
- Cada vídeo tiene su `story3d.js` (define `setupStory(T, w, h)` y `renderAt(t)`) y un `render.py` que calcula los tiempos de
  la voz, lanza el 3D (dos procesos) y pone encima rótulos y subtítulos (`C.badge`, `C.toptitle`, `C.namecard`, `C.blackcard`,
  `C.caption_chunks`). Ejemplo: `queue/2026-12-02-once-conos/`.
- Instalar: `cd engine3d && npm install` (three@0.160.0; Playwright ya está en el sistema).
- Render: ~4–5 fotogramas/s a 1080x1920 → un vídeo de 80 s tarda ~9 min de 3D + ~8 min de montaje. Se renderiza aquí, no en el workflow.

## Jugadores v4 (prueba, 26-12-2026)
- `players.js`: jugadores con esqueleto y animaciones capturadas (maniquí CC0 de Quaternius en `assets/ual/`). `await loadAthletes()` en `setupStory` (que puede ser `async`), `makeAthlete({shirt, shorts, socks, num, name, skin, hair, height})` y en cada fotograma `poseAthlete(p, {sp, dist, t, lean, shoulder, kick, hit, look})`.
- `vendor/gltf.js`: GLTFLoader y SkeletonUtils de three@0.160 empaquetados con esbuild (orden en `vendor/src.js`). `render3d.cjs` los carga siempre; las historias v2/v3 no cambian.
- Ejemplo: `ejemplos/jugadores-v4/`.

## Jugadores v4 en Míster Toni (desde el n.º 15, 29-12-2026)
- En `setupStory` (async): `await loadAthletes()`, crear a Toni, y ANTES de posar a nadie `await loadRunCycles(toni); await loadGestures(toni)`.
- Jugadores: `makeAthlete({ kid: true, name, num, height: 1.62–1.72, skin, hair, shirt, shorts, socks })`; Toni: `makeAthlete({ tracksuit: true, shirt, shorts, height: 1.80 })`.
- Cada fotograma: posición y `rotation.y` a mano; `athleteGait(p, fn, 0, t)` si se mueve; `poseAthlete(p, { sp, phase, t, gesture, gt, gw, talk, look })`. Parado y sin gesto, hace «esperar» con su propio desfase.
- Modelo: `ejemplos/mister-toni-v4/story3d.js`. Capturas y licencias: `assets/cmu/CREDITOS.md`, `assets/ual/CREDITOS.md`.
