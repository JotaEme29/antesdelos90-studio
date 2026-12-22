# Redes: TikTok, Instagram y Facebook (automático desde el 21-12-2026, Miguel: «meta y tiktok, hagámoslo»)

Cada vídeo de la cola (Shorts; el largo horizontal, no) se publica en TikTok, Instagram Reels y Facebook Reels **en cuanto sale en YouTube** (hasta 24 h después), con el texto de `tiktok.txt` sin la línea del comentario fijado. Lo hace el workflow **Redes (TikTok y Meta)** (`.github/workflows/social.yml`, cada media hora de 19:00 a 00:30, hora de Madrid) con `pipeline/social.py`. Estado en `meta.json` → `"social"` (`ok`, ids, `error`, intentos; como mucho 3). Cada red se activa sola cuando están sus secretos en GitHub. El comentario fijado se sigue poniendo a mano.

## TikTok
- Modo `inbox` (por defecto): el vídeo llega a los **borradores** de TikTok (aviso en el móvil) y Miguel lo publica con un toque y pega el texto (en este modo la API no manda el texto). Modo `direct` (variable de GitHub `TIKTOK_MODE=direct`): se publica solo, con texto y la marca de contenido con IA (voz clonada); **hasta que TikTok apruebe la app, sale privado**.
- Puesta en marcha (Miguel, una vez, ~15 min):
  1. developers.tiktok.com → entrar con la cuenta de TikTok del canal → *Manage apps* → *Connect an app* (nombre: antesdelos90 studio).
  2. Web, privacidad y condiciones: la web del canal (`site/`, en Vercel): `/`, `/privacidad.html`, `/condiciones.html`.
  3. Productos: *Login Kit* y *Content Posting API* (activar *Direct Post*). Permisos: `user.info.basic` y `video.upload` (21-12: se empieza sin `video.publish` para que la revisión sea más sencilla; para pedirlo después, activar *Direct Post* y conectar con `TIKTOK_SCOPES=user.info.basic,video.upload,video.publish`). *Redirect URI*: `https://<la web>/tiktok.html`.
  4. Enviar la app a revisión (o usar *Sandbox* con su cuenta como usuario de prueba mientras tanto).
  5. En su ordenador: `python pipeline/tiktok_token.py CLIENT_KEY CLIENT_SECRET https://<la web>/tiktok.html` → guarda en GitHub (Settings → Secrets and variables → Actions) `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `TIKTOK_REFRESH_TOKEN` y `STATE_KEY`.
- **22-12-2026: funciona con las claves del Sandbox.** TikTok rechazó la app en Production («Applications intended strictly for personal, testing, or internal company use are not eligible»): es interna, así que no se vuelve a enviar. La cuenta antesdelos90 es *target user* del Sandbox; los secretos de GitHub y las variables de Vercel llevan las claves del Sandbox. Solo modo `inbox` (borrador); `direct` no está disponible. Primera prueba OK: Ep. 2 lateral → bandeja (SEND_TO_USER_INBOX).
- TikTok renueva el *refresh token* cada vez: el nuevo se guarda cifrado (con `STATE_KEY`) en `data/tokens/tiktok.enc`.

## Meta (Instagram y Facebook)
- Requisitos: una **página de Facebook** del canal y una cuenta de **Instagram profesional** (creador o empresa) vinculada a esa página.
- Puesta en marcha (Miguel, una vez, ~15 min):
  1. developers.facebook.com → *Crear app* → tipo «Empresa» (o caso de uso «Administrar todo en tu página» + «Gestionar mensajes y contenido en Instagram»). Como administrador de la app, en modo desarrollo ya puede publicar en sus propias cuentas sin revisión de Meta.
  2. URL de privacidad: `https://<la web>/privacidad.html`; condiciones: `/condiciones.html`.
  3. Explorador de la API Graph → su app → token de usuario con `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management`.
  4. En su ordenador: `python pipeline/meta_token.py APP_ID APP_SECRET TOKEN_CORTO` → guarda `META_PAGE_ID`, `META_PAGE_TOKEN` (no caduca) y `META_IG_USER_ID`.

## Prueba
- `SOCIAL_DRY=1 python pipeline/social.py`: dice qué publicaría y con qué texto, sin publicar nada.
- Para lanzar a mano: Actions → «Redes (TikTok y Meta)» → *Run workflow*.
