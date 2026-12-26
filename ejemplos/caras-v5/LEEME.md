# Prueba de caras v3 · personas realistas (26-12-2026)

Miguel, tras la v2 («se ve demasiado irreal»): «sigue buscando alternativas».

- Personas de la **Microsoft Rocketbox Avatar Library** (licencia MIT, uso comercial libre): cuerpo y cara modelados con texturas reales, 81 huesos y 175 formas de la cara.
- `engine3d/humans.js`: `loadHuman(nombre)`, `makeHuman(nombre, { height })`; se posan con `poseAthlete` y las mismas capturas de la CMU (cada esqueleto hornea las suyas: `loadGestures(persona)`).
- Cara (`faceHuman`): 15 visemas sincronizados con la voz (`pipeline/lipsync.py` → `vis`), parpadeo natural, mirada con sacadas, cabeza hacia quien escucha, cejas que acompañan.
- Toni: Male_Adult_05 (poco pelo y barba canosa). Bruno: Male_Child_01 (aparenta menos de 15 años: para los cadetes conviene un adulto joven a 1,65–1,72 m).
- Pendiente: vestirlos con la equipación del equipo y el chándal de Toni (la ropa es parte de su textura), y pasar las carreras.
- Muestra: `build/prueba-caras-v5.mp4`.
