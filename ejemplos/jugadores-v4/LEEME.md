# Prueba · jugadores v4 (26-12-2026)

Miguel (26-12), tras ver un Short de @futbolesperado con jugadores «casi reales»: «haz una prueba. Sería el próximo salto de mejora».

- Jugadores con esqueleto y animaciones capturadas en vez de cápsulas: `engine3d/players.js` (`loadAthletes`, `makeAthlete`, `poseAthlete`).
- Cuerpo y animaciones: Universal Animation Library de Quaternius, **CC0** (`engine3d/assets/ual/`). Ropa pintada por zonas en el shader (camiseta, manga con ribete, pantalón, medias, botas, pelo), dorsal con nombre y número, nariz, ojos, cejas y orejas.
- Mezcla de reposo, paso, trote y sprint por velocidad, con la zancada ligada a la distancia (no patina); capas encima: inclinación en curva, carga con el hombro, golpeo con la derecha y recibir un golpe.
- Escena: Bruno (el 10, peto naranja) conduce; Leo (el 4) le alcanza, hombro con hombro, y le roba con la derecha (cámara lenta del 5,3 al 7,8 s). 10,5 s, 1080x1920, ~2 min de render (como el v3).
- Render: `cd engine3d && MOTOR3D=v3 node render3d.cjs ../ejemplos/jugadores-v4/story3d.js ../ejemplos/jugadores-v4/timings.json <salida>`.
- Pendiente si Miguel lo aprueba: caras con más detalle, más animaciones de fútbol (golpeo, control, portero), y pasar Las posiciones y Míster Toni a `makeAthlete` (niños: `height` ~1,60).
