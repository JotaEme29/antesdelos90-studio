# Prueba · jugadores v4 (26-12-2026)

Miguel (26-12), tras ver un Short de @futbolesperado con jugadores «casi reales»: «haz una prueba. Sería el próximo salto de mejora».

- Jugadores con esqueleto y animaciones capturadas en vez de cápsulas: `engine3d/players.js` (`loadAthletes`, `makeAthlete`, `poseAthlete`).
- Cuerpo y animaciones: Universal Animation Library de Quaternius, **CC0** (`engine3d/assets/ual/`). Ropa pintada por zonas en el shader (camiseta, manga con ribete, pantalón, medias, botas, pelo), dorsal con nombre y número, nariz, ojos, cejas y orejas.
- Mezcla de reposo, paso, trote y sprint por velocidad, con la zancada ligada a la distancia (no patina); capas encima: inclinación en curva, carga con el hombro, golpeo con la derecha y recibir un golpe.
- Escena: Bruno (el 10, peto naranja) conduce; Leo (el 4) le alcanza, hombro con hombro, y le roba con la derecha (cámara lenta del 5,3 al 7,8 s). 10,5 s, 1080x1920, ~2 min de render (como el v3).
- Render: `cd engine3d && MOTOR3D=v3 node render3d.cjs ../ejemplos/jugadores-v4/story3d.js ../ejemplos/jugadores-v4/timings.json <salida>`.
- Pendiente si Miguel lo aprueba: caras con más detalle, más animaciones de fútbol (golpeo, control, portero), y pasar Las posiciones y Míster Toni a `makeAthlete` (niños: `height` ~1,60).

## Segunda versión (26-12, tras Miguel: «Se ve muy mal. Movimientos poco naturales, lageados, poco fluidos. El número le va saltando en la espalda»)
- **Saltos de piernas**: la fase de la zancada se dividía por un ciclo que cambiaba con la velocidad; ahora se integra (`athleteGait`). Ciclos medidos en la propia animación.
- **Dorsal**: pintado en la tela desde el shader (se dobla con ella); ya no es una placa pegada a un hueso.
- **Gestos a mano fuera**: el despeje es una captura real (CMU 10_03) pasada al maniquí; la carga con el hombro se quitó (no hay captura). Velocidades de partido para que la cadencia sea la de la captura.
- Jugada nueva: Bruno conduce y se la deja larga; Leo sale en diagonal, llega antes, frena y despeja. 7,5 s.

## Tercera versión (26-12, Miguel: «parece que el jugador va corriendo con calambre»)
- Las carreras del maniquí (de videojuego: brazos rígidos y puños cerrados) se sustituyen por **carreras reales de la CMU** (andar 02_01, trote 16_35, carrera 09_01): ciclos sacados por autocorrelación del pie, girados hacia +Z y con la costura suavizada (`makeCycle`, `loadRunCycles`, `applyCycle`).
- Cadencia limitada a 1,7 ciclos/s: a más velocidad el pie patina un poco, pero las piernas no se aceleran.
- Leo corre a ~5,5 m/s (antes ~7): a esa velocidad las capturas se ven naturales.

## Para Míster Toni (26-12, Miguel: «haz todas esas mejoras y ese motor lo usamos primero en Míster Toni»)
- Cadetes (`kid`: cabeza algo mayor; alturas 1,62–1,72), Toni con chándal de manga y pantalón largos, cara con ojos (blanco, iris, brillo), cejas, nariz, orejas y boca que se abre al hablar (`talk`).
- Gestos reales de la CMU en `W.GESTOS` (tramo de cada toma) y carreras reales; parado, cada uno «espera» con su desfase (nadie congelado).
- Modelo de historia: `ejemplos/mister-toni-v4/` (muestra en `build/muestra-mister-toni-v4.mp4` al renderizarla).
