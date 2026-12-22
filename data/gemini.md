# Gemini: revisión de vídeos y análisis (desde el 23-12-2026)

Miguel, 23-12: «lo que pueda mejorar cada vez más el contenido está genial. Lo mismo si hay mejor forma de analizar los vídeos de YouTube».

## Qué hace
1. **Revisión antes de subir** (`pipeline/review_video.py`, dentro de «Publicar en YouTube»): Gemini ve y escucha el vídeo terminado y apunta cada fallo con su segundo (parpadeo, fotogramas negros, texto cortado o tapado por los botones, rótulo que no coincide con la voz, nombres mal escritos o mal dichos, voz cortada, errores del 3D). Si hay un fallo **grave**, el vídeo no se sube: queda en `failed` con el motivo y la rutina de la mañana lo arregla. Resultado: `queue/<vídeo>/revision_video.json`. Si Gemini falla o no está configurado, el vídeo se sube igual.
2. **Análisis de cada vídeo publicado** (`pipeline/video_insights.py`, dentro de «Vigilar y medir», cada 6 h): a partir de 48 h, Gemini ve el vídeo en YouTube con su curva de retención y explica qué pasa en cada caída y por qué, qué repetir y qué cambiar en el siguiente de la serie → `data/analisis/<vídeo>.md`.
3. **Referencias de otros canales**: cada enlace de YouTube en `data/referencias.txt` (Shorts que funcionan) se analiza una vez → `data/analisis/ref-<id>.md` (gancho, estructura, ritmo, ideas para nosotros). Gemini solo puede ver enlaces de YouTube, no de TikTok.
4. **Comentarios** (`pipeline/comments.py`, no necesita Gemini): `data/comentarios.md`, por vídeo, marcando los que están sin contestar. Necesita el secreto `YT_API_KEY` (ver abajo): la autorización del canal no tiene permiso para leer comentarios.

## Puesta en marcha (Miguel, una vez, ~5 min)
1. Entra en https://aistudio.google.com/apikey con tu cuenta de Google → «Create API key».
2. GitHub → el repositorio → Settings → Secrets and variables → Actions → *New repository secret*: nombre `GEMINI_API_KEY`, valor la clave.
3. **Comentarios:** en https://console.cloud.google.com, en el mismo proyecto de la autorización de YouTube → «APIs y servicios» → «Credenciales» → «Crear credenciales» → «Clave de API» (restríngela a «YouTube Data API v3») → guárdala en GitHub como secreto `YT_API_KEY`.
4. (Opcional) Variable `GEMINI_MODEL` si quieres fijar un modelo; si no, se usa el Gemini «pro» más nuevo disponible.

Coste: cada revisión es un vídeo de 1–3 min y cada análisis otro; con 1–2 vídeos al día es poco uso, pero depende de los precios y del límite gratuito de Google en cada momento (mírelo en AI Studio).

## Si un vídeo queda frenado
Lee `revision_video.json` → arregla lo grave → pon `"status": "approved"` (se vuelve a renderizar y a revisar). Si el fallo no es real, añade `"review_override": true` en `meta.json` y `"status": "approved"`.
