# Prueba de caras v2 (26-12-2026)

Miguel: «intenta darle un buen acabado a ojos, nariz y boca y que se muevan de forma natural».

- Ojos: globo, iris de textura (anillo, pupila, dos brillos), párpado superior e inferior con pestañas; parpadeo natural (cada 2–6 s, a veces doble), mirada hacia un punto (`lookAt`) con pequeñas sacadas y la cabeza que se gira hacia él (hasta ~20°).
- Cejas arqueadas que suben al remarcar. Nariz con puente, punta, aletas y orificios. Relieve pintado: cuencas, sombra bajo la ceja, surcos junto a la nariz y bajo el labio. Cabeza con sombreado suave.
- Boca: labios, interior oscuro y dientes; **sincronizada con la voz** (`pipeline/lipsync.py voz.wav words.json salida.json` → `T.LIPS`, que se pasa como `lips` a `poseAthlete`): la energía de la voz abre y las vocales de cada palabra dan la forma (a abierta, e/i ancha, o/u redonda; m/b/p cierran).
- Arreglo: las piezas de la cara se escalaban dos veces con la altura; en los cadetes la cara quedaba 11 cm más baja (por eso la cabeza parecía rara).
- Escena: Toni habla 9,5 s con la voz del Toni n.º 14; Bruno escucha y le mira. Muestra: `build/prueba-caras-v4.mp4`.
- Los episodios siguen con planos de perfil, espalda o abiertos hasta que Miguel apruebe las caras.
