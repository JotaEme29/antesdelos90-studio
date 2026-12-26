# Capturas de movimiento · CMU Graphics Lab Motion Capture Database

- Fuente: http://mocap.cs.cmu.edu (conversión a BVH de Bruce Hahne, copia en github.com/una-dinosauria/cmu-mocap).
- Uso: «This data is free for use in research and commercial projects worldwide». La conversión no añade restricciones.
- Aquí: sujeto 10 (10_01 a 10_06) y sujeto 11 (11_01), «kick soccer ball» (golpeos con la derecha, con carrera corta).
- Se pasan al maniquí de Quaternius con `loadMocap` / `applyMocap` (`engine3d/players.js`).
- Carreras y paso (3.ª prueba, 26-12): 02_01 (andar), 16_35 y 35_17 (trote), 09_01 y 09_02 (carrera), 16_55, 16_08 y 16_57 (carrera y frenada). Se sacan ciclos con `makeCycle`.
