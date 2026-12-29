#!/usr/bin/env python3
"""Renderiza y sube a YouTube, programados, los vídeos con status 'approved'.
Cada vídeo sube como privado con publishAt: YouTube lo hace público solo a esa hora."""
import os, subprocess, sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import datetime as dt
from common import items, save_meta, ROOT, BUILD, now, parse
from googleapiclient.http import MediaFileUpload
from googleapiclient.errors import HttpError

def render(slug, d, voice=False, fmt="short"):
    os.makedirs(BUILD, exist_ok=True); out = os.path.join(BUILD, f"{slug}.mp4")
    if voice: subprocess.run([sys.executable, os.path.join(ROOT, "engine", "voice.py"), d], check=True)
    if fmt == "cine" and not os.path.isfile(out):              # formato cine: cada vídeo trae su propio render.py
        env = dict(os.environ, VOICE_DIR=os.path.join(BUILD, slug))
        subprocess.run([sys.executable, os.path.join(d, "render.py"), out], check=True, env=env)
    if not os.path.isfile(out):
        subprocess.run([sys.executable, os.path.join(ROOT, "engine", "render_spec.py"), os.path.join(d, "spec.json"), out], check=True)
    return out

def has_voice(d):
    sys.path.insert(0, os.path.join(ROOT, "engine")); from voice import find_voice; return find_voice(d) is not None

def next_slot(taken):
    """Siguiente hueco libre a las 19:30 (Madrid), desde mañana."""
    from zoneinfo import ZoneInfo
    tz = ZoneInfo("Europe/Madrid"); day = now().astimezone(tz).date() + dt.timedelta(days=1)
    while True:
        cand = dt.datetime.combine(day, dt.time(19, 30), tz)
        if all(abs((cand - t).total_seconds()) > 3 * 3600 for t in taken): return cand.isoformat()
        day += dt.timedelta(days=1)

def upload(yt, path, m):
    body = {"snippet": {"title": m["title"], "description": m.get("description", ""), "tags": m.get("tags", []),
                        "categoryId": m.get("category", "17"), "defaultLanguage": "es", "defaultAudioLanguage": "es"},
            "status": {"privacyStatus": "private", "publishAt": m["publish_at"], "selfDeclaredMadeForKids": False,
                       "embeddable": True, "license": "youtube"}}
    req = yt.videos().insert(part="snippet,status", body=body, notifySubscribers=True,
                             media_body=MediaFileUpload(path, mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        st, resp = req.next_chunk()
        if st: print(f"  subiendo… {int(st.progress() * 100)} %", flush=True)
    return resp["id"]

# 26-12 (Miguel crea una lista por serie): cada vídeo se añade solo a la lista de su serie, buscada por palabra del título.
# Hace falta el permiso youtube.force-ssl (repetir get_token.py una vez); sin él, se avisa y el vídeo se sube igual.
LISTA = {"toni": "toni", "posiciones": "posiciones", "explicado": "explicado", "largo": "explicad"}
def add_to_playlist(yt, vid, m):
    key = LISTA.get(m.get("series") or "")
    if not key: return None
    pls = yt.playlists().list(part="snippet", mine=True, maxResults=50).execute().get("items", [])
    pl = next((x for x in pls if key in x["snippet"]["title"].lower()), None)
    if not pl: return "sin lista"
    try:
        yt.playlistItems().insert(part="snippet", body={"snippet": {"playlistId": pl["id"], "resourceId": {"kind": "youtube#video", "videoId": vid}}}).execute()
        return pl["snippet"]["title"]
    except HttpError as e:
        return "pendiente: falta el permiso para listas (repetir get_token.py)" if e.resp.status in (401, 403) else f"error {e.resp.status}"

def backfill_playlists():
    """26-12: los vídeos ya subidos de cada serie que aún no están en su lista se añaden (cuando el token tenga el permiso)."""
    pend = [(s, d, m) for s, d, m in items() if m.get("video_id") and m.get("series") in LISTA and m.get("status") in ("scheduled", "published")
            and not (m.get("playlist") or "").strip() or (m.get("video_id") and str(m.get("playlist", "")).startswith(("pendiente", "error", "sin lista")))]
    if not pend: return
    try:
        from yt import youtube
        yt = youtube()
        for s, d, m in pend:
            r = add_to_playlist(yt, m["video_id"], m)
            print(f"lista · {s}: {r}")
            if r and r.startswith("pendiente"): print("  (el token no tiene el permiso de listas: repetir get_token.py)"); m["playlist"] = r; save_meta(d, m); break
            m["playlist"] = r; save_meta(d, m)
    except Exception as e: print("listas: no se pudo revisar:", str(e)[:200])

from zoneinfo import ZoneInfo
MAD = ZoneInfo("Europe/Madrid")
WINDOW_H = 30   # solo se sube lo que se publica en las próximas 30 h: hasta entonces se puede frenar

def main():
    if os.path.exists(os.path.join(ROOT, "PAUSA")): print("Archivo PAUSA presente: no se publica nada."); return
    limit = now() + dt.timedelta(hours=WINDOW_H)
    allm = list(items())
    taken = [parse(m["publish_at"]) for _, _, m in allm if m.get("publish_at") and m.get("status") in ("approved", "scheduled", "published")]
    for slug, d, m in allm:                         # vídeos con voz: en cuanto llega la grabación, se programan
        if m.get("status") == "awaiting_voice" and has_voice(d):
            pa = parse(m["publish_at"]) if m.get("publish_at") else None
            if pa and pa.astimezone(MAD).date() == now().astimezone(MAD).date():    # actualidad: sale HOY, en cuanto se pueda
                cand = max(pa, now() + dt.timedelta(minutes=75))
                while any(abs((cand - x).total_seconds()) < 1.5 * 3600 for x in taken): cand += dt.timedelta(minutes=30)
                m["publish_at"] = cand.astimezone(MAD).replace(microsecond=0).isoformat(); taken.append(cand)
            elif not pa or pa < now() + dt.timedelta(hours=3):
                m["publish_at"] = next_slot(taken); taken.append(parse(m["publish_at"]))
            m["status"] = "approved"; save_meta(d, m); print(f"voz recibida: {slug} → {m['publish_at']}")
    # 28-12: sustituir un vídeo ya subido y aún sin publicar ("replace": true en meta.json). El viejo pasa a privado y sin fecha
    # (nada se borra: Miguel puede borrarlo en YouTube Studio) y el nuevo se renderiza y se sube con la misma hora.
    rep = [(s, d, m) for s, d, m in allm if m.get("replace") and m.get("video_id") and m.get("status") == "scheduled"]
    if rep:
        from yt import youtube
        yt0 = youtube()
        for slug, d, m in rep:
            old = m["video_id"]
            try:
                it = yt0.videos().list(part="status", id=old).execute().get("items", [])
                if it:
                    st = it[0]["status"]
                    if st.get("privacyStatus") == "public": print(f"sustituir · {slug}: {old} ya es público; no se toca"); m.pop("replace", None); save_meta(d, m); continue
                    st = {k: v for k, v in st.items() if k in ("privacyStatus", "selfDeclaredMadeForKids", "containsSyntheticMedia", "embeddable", "license", "publicStatsViewable")}
                    st["privacyStatus"] = "private"
                    yt0.videos().update(part="status", body={"id": old, "status": st}).execute()
                m.setdefault("replaced", []).append(old)
                for k in ("video_id", "uploaded_at", "replace"): m.pop(k, None)
                m.update(status="approved", error=None, playlist=""); save_meta(d, m)
                print(f"sustituir · {slug}: {old} pasa a privado sin fecha; se sube de nuevo")
            except HttpError as e:
                m.pop("replace", None); m.update(error="No se pudo sustituir: " + str(e)[:300]); save_meta(d, m); print("  ERROR al sustituir", e)
    # 29-12: cambiar la hora de un vídeo ya subido y aún sin publicar ("reschedule": true y el publish_at nuevo en meta.json).
    # Solo cambia la fecha de publicación en YouTube: no se renderiza ni se sube de nuevo.
    res = [(s, d, m) for s, d, m in allm if m.get("reschedule") and m.get("video_id") and m.get("status") == "scheduled"]
    if res:
        from yt import youtube
        yt1 = youtube()
        for slug, d, m in res:
            vid = m["video_id"]
            try:
                it = yt1.videos().list(part="status", id=vid).execute().get("items", [])
                if not it:
                    m.pop("reschedule", None); m.update(error="No se pudo cambiar la hora: el vídeo no está en YouTube"); save_meta(d, m); continue
                st = it[0]["status"]
                if st.get("privacyStatus") == "public": print(f"nueva hora · {slug}: {vid} ya es público; no se toca"); m.pop("reschedule", None); save_meta(d, m); continue
                st = {k: v for k, v in st.items() if k in ("privacyStatus", "selfDeclaredMadeForKids", "containsSyntheticMedia", "embeddable", "license", "publicStatsViewable")}
                st.update(privacyStatus="private", publishAt=m["publish_at"])
                yt1.videos().update(part="status", body={"id": vid, "status": st}).execute()
                m.pop("reschedule", None); m["error"] = None; save_meta(d, m); print(f"nueva hora · {slug}: {vid} se publica {m['publish_at']}")
            except HttpError as e:
                m.pop("reschedule", None); m.update(error="No se pudo cambiar la hora: " + str(e)[:300]); save_meta(d, m); print("  ERROR al cambiar la hora", e)
    todo = [(s, d, m) for s, d, m in items() if m.get("status") == "approved" and not m.get("video_id") and parse(m["publish_at"]) <= limit]
    backfill_playlists()
    if not todo: print("Nada pendiente."); return
    from yt import youtube
    yt = youtube(); fails = 0
    want = os.environ.get("YT_CHANNEL_HANDLE", "@antesdelos90").lower()
    ch = yt.channels().list(part="snippet", mine=True).execute().get("items", [])
    got = [(c["snippet"].get("customUrl", "") or "").lower() for c in ch]
    if want not in got:
        names = ", ".join(f"{c['snippet'].get('title')} ({c['snippet'].get('customUrl')})" for c in ch) or "ninguno"
        print(f"PARADO: la autorización es del canal {names}, no de {want}. No se sube nada. Repite get_token.py eligiendo {want}.")
        sys.exit(1)
    for slug, d, m in todo:
        print("→", slug)
        try:
            path = os.path.join(d, "video.mp4") if m.get("format") in ("long", "file") else render(slug, d, voice=bool(m.get("voice")), fmt=m.get("format", "short"))
            # 23-12: Gemini ve el vídeo terminado; un fallo grave (parpadeo, texto cortado, voz cortada…) frena la subida.
            # Si Gemini no está configurado o falla, se sube igual (la revisión ayuda, no bloquea por sí sola).
            if os.environ.get("GEMINI_API_KEY") and m.get("format") != "long":
                try:
                    import review_video
                    rv = review_video.review(d, path)
                    print(f"  revisión Gemini ({rv.get('modelo')}): nota {rv.get('nota')}, {len(rv.get('problemas', []))} problemas, {len(rv['graves'])} graves")
                    if rv["graves"] and not m.get("review_override"):
                        m.update(status="failed", error="Revisión de vídeo (Gemini), fallos graves: " + review_video.resumen(rv)); fails += 1
                        print("  FRENADO:", m["error"]); save_meta(d, m); continue
                except Exception as e: print("  revisión Gemini no disponible:", str(e)[:300])
            # 17-12: el 3D tarda ~40 min y la conexión abierta antes caducaba («Broken pipe» al subir el Ep. 1).
            # Conexión nueva después de renderizar y hasta 3 intentos si se corta (sin vídeo creado no hay duplicado).
            for intento in range(3):
                try:
                    yt = youtube(); vid = upload(yt, path, m); break
                except (OSError, ConnectionError) as e:
                    if intento == 2: raise
                    print(f"  conexión cortada ({e}); reintento {intento + 2}/3", flush=True); time.sleep(20)
            thumb = os.path.join(d, "thumbnail.jpg")
            if m.get("format") == "long" and os.path.isfile(thumb):
                yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(thumb, mimetype="image/jpeg")).execute()
            try: m["playlist"] = add_to_playlist(yt, vid, m)
            except Exception as e: m["playlist"] = "error: " + str(e)[:120]
            if m.get("playlist"): print("  lista:", m["playlist"])
            m.update(video_id=vid, status="scheduled", uploaded_at=now().isoformat(timespec="seconds"), error=None)
            print(f"  OK https://youtu.be/{vid} · se publica {m['publish_at']}")
        except (HttpError, subprocess.CalledProcessError, OSError) as e:
            m.update(status="failed", error=str(e)[:500]); fails += 1; print("  ERROR", e)
        save_meta(d, m)
    sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
