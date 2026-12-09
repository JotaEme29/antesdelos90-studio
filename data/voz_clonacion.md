# Voz clonada de Miguel: qué usamos y qué probar (01-12-2026)

Miguel (01-12): «la entonación de la voz no es del todo correcta». Hasta hoy: XTTS-v2 (Coqui), frase a frase, referencia = trozos de 10 s de su grabación del 01-12.

## Por qué sonaba rara (además del modelo)
- Se generaba **frase a frase**: cada frase empieza «de cero» y la entonación no enlaza (las frases cortas como «Aprietan.» llegaron a balbucear).
- Referencia cortada a ciegas (10 s a mitad de frase) y sin su transcripción.
- XTTS-v2: licencia **no comercial** (CPML) y proyecto abandonado.

## Prueba A/B (01-12), mismo texto, por párrafos, referencia limpia de 9 s con su texto
- A · XTTS-v2 actual (frase a frase) — `build/voz-ab/A-actual-XTTS.m4a`
- B · Chatterbox Multilingual (Resemble, **MIT, uso comercial sí**, CPU) — exaggeration 0.55, cfg 0.4
- C · Qwen3-TTS 1.7B Base (Alibaba, **Apache 2.0, uso comercial sí**, CPU lento) — clonación con texto de referencia
Se generan en GitHub Actions (rama `tts-tmp`, CPU). **Miguel (01-12): «El B y el C son los que más suenan a mí. El C sobre todo».** → Qwen3-TTS 1.7B Base es la voz clonada por defecto; Chatterbox, la alternativa.

Receta (rama `tts-tmp`, `tmp_tts/qwen_full.py`): por párrafos, referencia limpia de 9 s con su texto, cada párrafo se comprueba con faster-whisper y se repite si no casa (hasta 4 tomas); pausas de 0,4–0,55 s entre párrafos; después `atempo=0.93` para que respire. Los tiempos por palabra salen de whisper (`words.json`).

## Candidatos investigados (fuentes: cekura.ai 20-11-2026, yaps.ai 10-10-2026, cartesia.ai, neosophie.com, paper ZONOS2 arXiv 2606.24320)
- ZONOS2 8B (Zyphra, Apache 2.0): mejor dato de español abierto (WER 3,25 con Quality Mode, similitud 79). Necesita GPU.
- Fish Audio S2 Pro: mejor similitud en español (82,8) y etiquetas de expresión; uso comercial solo con licencia de pago; 24 GB de VRAM.
- IndexTTS-2.5: control fino de emoción y velocidad; comercial por acuerdo con bilibili.
- De pago: Cartesia Sonic 3.5 (similitud 85,9 en español, clonación instantánea, plan gratis), ElevenLabs (clonación profesional).
## Lo que más mejora la entonación, sea cual sea el modelo
1. Una **referencia buena**: 20–40 s de Miguel leyendo en tono de relato, sin ruido, con su texto exacto.
2. Generar **por párrafos** (2–3 frases juntas), no frase a frase.
3. Puntuación pensada para la voz (comas, «…», signos de pregunta) y números en letra.
4. Varias tomas por párrafo y elegir la mejor (descartar las que duran de más o no casan con el texto).

## 09-12-2026 · Miguel: «la voz es mía, pero se escucha de mala calidad»
Medido: la voz clonada sale apagada (energía de 7–12 kHz unos 38 dB por debajo de la voz media) porque la referencia de 9 s venía de la grabación más apagada (Fermín, 01-12: agudos −29 dB; la del 3-5-2 del 19-11 tiene −16 dB y menos ruido). Además, `atempo=0.93` metía artefactos y `engine/voice.py` le pasaba un reductor de ruido (afftdn) a una voz que no tiene ruido.
Cambios: referencia nueva de 10–15 s sacada en cada ejecución de `voice/ref_fuente.m4a` (3-5-2) con su texto de whisper (si falla, la antigua); fundidos sin clics entre párrafos; sin atempo (pausas algo más largas); cadena `POLISH` (graves limpios, menos «caja» en 280 Hz, presencia en 3,2 kHz, aire, de-esser, compresión suave, −16 LUFS); sin afftdn para la voz clonada.
Lo que más mejoraría: una referencia nueva de Miguel, 30 s leyendo en tono de relato, en una habitación sin eco y con el móvil a un palmo.
