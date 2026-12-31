# Modo táctico v1 · prueba (31-12-2026)

Miguel, 31-12, con tres Shorts de referencia (@lavueltadeltraje: «¿Juegas de central?» y «Mediocentro defensivo»; @como_se_juega_fut: 4-3-3 contra 3-5-2):
«Para los vídeos largos de posiciones o sistemas, que usamos solo fichas circulares, podemos hacerlo más pro como esto. Incluso hacer el canal cada vez más profesional y menos caricatura.»

- **Estilo de marca**: césped estilizado oscuro (sin estadio), líneas blancas finas, acento amarillo de «Antes de los 90»; rótulos con Inter Display.
- **11 contra 11** con jugadores con esqueleto y carreras capturadas (`makeAthlete` + `loadRunCycles`, v4), colores de equipo, sin escudos.
- **Cámara alta lateral** (estilo retransmisión táctica) que sigue el juego despacio; ataque de izquierda a derecha.
- **Un dibujo cada vez**: aro y etiqueta del protagonista («EL 10»), aros rojos en los que presionan, zona entre líneas (rectángulo amarillo), flecha de pase con halo.
- **Rótulos** (`render.py`): cabecera de capítulo en tres pisos (antetítulo amarillo «EL 4-2-3-1 · CAPÍTULO 3», título «EL MEDIAPUNTA», subtítulo), pastilla numerada por paso, marca arriba a la derecha y subtítulo con la clave en amarillo.
- 16:9 (1920x1080), 15,5 s, sin voz (es una prueba de estilo). Render: ~1,5 min de 3D aquí.
- Uso: `python ejemplos/tactico-v1/render.py build/prueba-modo-tactico-v1.mp4` (o `--sheet 0.6 4.6 8.2 12.4`).
- Si Miguel lo aprueba: los largos pasan a este modo (cada capítulo, una escena; tiempos con `V.at`), y luego una versión 9:16 para Las posiciones y los Explicados.
