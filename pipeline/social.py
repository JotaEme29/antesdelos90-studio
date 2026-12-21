#!/usr/bin/env python3
"""Publica en TikTok, Instagram (Reels) y Facebook (Reels de la página) cada vídeo de la cola en cuanto sale en YouTube.

Cada plataforma se activa sola cuando están sus secretos en GitHub (si faltan, se salta sin error):
  TikTok:    TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN y STATE_KEY (TikTok cambia el
             refresh token al renovarlo: el nuevo se guarda cifrado con STATE_KEY en data/tokens/tiktok.enc).
             TIKTOK_MODE = "inbox" (por defecto: llega a tus borradores de TikTok y lo publicas tú con un toque)
                         o "direct" (se publica solo; hasta que TikTok apruebe la app, sale privado).
  Meta:      META_PAGE_ID, META_PAGE_TOKEN (token de página, no caduca) y, para Instagram, META_IG_USER_ID.
Se publica entre la hora de YouTube (publish_at) y 24 h después; nunca antes. El estado queda en meta.json → "social".
Texto: queue/<vídeo>/tiktok.txt sin la línea del comentario fijado. El vídeo: la versión final de la release «tiktok».
Prueba sin publicar: SOCIAL_DRY=1 python pipeline/social.py
"""
import os, sys, json, time, subprocess, urllib.request, urllib.parse, urllib.error, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import items, save_meta, now, parse, ROOT, BUILD

DRY = os.environ.get("SOCIAL_DRY") == "1"
GRAPH = "https://graph.facebook.com/v21.0"
RUPLOAD = "https://rupload.facebook.com"
TT = "https://open.tiktokapis.com/v2"
WINDOW = dt.timedelta(hours=24)
MAX_TRIES = 3
TOKFILE = os.path.join(ROOT, "data", "tokens", "tiktok.enc")


# ---------------------------------------------------------------- http
def http(method, url, data=None, headers=None, form=False, raw=None, timeout=300):
    h = dict(headers or {}); body = None
    if raw is not None: body = raw
    elif data is not None:
        if form: body = urllib.parse.urlencode(data).encode(); h.setdefault("Content-Type", "application/x-www-form-urlencoded")
        else: body = json.dumps(data).encode(); h.setdefault("Content-Type", "application/json; charset=UTF-8")
    req = urllib.request.Request(url, data=body, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            txt = r.read().decode() or "{}"
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{method} {url.split('?')[0]} → HTTP {e.code}: {e.read().decode()[:400]}")
    try: return json.loads(txt)
    except json.JSONDecodeError: return {"_text": txt}


# ---------------------------------------------------------------- texto y vídeo
def caption(d, m):
    p = os.path.join(d, "tiktok.txt")
    if not os.path.isfile(p): return m.get("title", "").replace("#shorts", "").strip()
    lines = [l for l in open(p, encoding="utf-8").read().splitlines() if not l.lstrip().startswith("📌")]
    txt = "\n".join(lines).strip()
    while "\n\n\n" in txt: txt = txt.replace("\n\n\n", "\n\n")
    return txt[:2200]

def video(slug):
    os.makedirs(BUILD, exist_ok=True); path = os.path.join(BUILD, f"{slug}.mp4")
    if not os.path.isfile(path):
        subprocess.run(["gh", "release", "download", "tiktok", "-p", f"{slug}.mp4", "-D", BUILD, "--clobber"], check=True)
    return path


# ---------------------------------------------------------------- TikTok
def _openssl(args, inp):
    return subprocess.run(["openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-salt", "-a", "-pass", "env:STATE_KEY", *args],
                          input=inp, capture_output=True, check=True).stdout

def tiktok_token():
    ck, cs = os.environ["TIKTOK_CLIENT_KEY"], os.environ["TIKTOK_CLIENT_SECRET"]
    rt = os.environ["TIKTOK_REFRESH_TOKEN"]
    if os.path.isfile(TOKFILE):
        rt = json.loads(_openssl(["-d"], open(TOKFILE, "rb").read()))["refresh_token"]
    r = http("POST", f"{TT}/oauth/token/", {"client_key": ck, "client_secret": cs, "grant_type": "refresh_token", "refresh_token": rt}, form=True)
    if "access_token" not in r: raise RuntimeError(f"TikTok no renovó el token: {r}")
    if r.get("refresh_token") and r["refresh_token"] != rt:
        os.makedirs(os.path.dirname(TOKFILE), exist_ok=True)
        open(TOKFILE, "wb").write(_openssl([], json.dumps({"refresh_token": r["refresh_token"], "at": now().isoformat()}).encode()))
    return r["access_token"]

def tiktok_post(path, text, tok):
    size = os.path.getsize(path); CH = 10 * 1024 * 1024
    n = 1 if size <= 64 * 1024 * 1024 else size // CH          # TikTok: trozos de 5–64 MB; el último se lleva el resto
    chunk = size if n == 1 else CH
    src = {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": chunk, "total_chunk_count": n}
    auth = {"Authorization": f"Bearer {tok}"}
    if os.environ.get("TIKTOK_MODE", "inbox") == "direct":
        ci = http("POST", f"{TT}/post/publish/creator_info/query/", {}, headers=auth).get("data", {})
        opts = ci.get("privacy_level_options", [])
        priv = "PUBLIC_TO_EVERYONE" if "PUBLIC_TO_EVERYONE" in opts else (opts[-1] if opts else "SELF_ONLY")
        body = {"post_info": {"title": text, "privacy_level": priv, "disable_comment": False, "disable_duet": False,
                              "disable_stitch": False, "video_cover_timestamp_ms": 1000, "is_aigc": True}, "source_info": src}
        r = http("POST", f"{TT}/post/publish/video/init/", body, headers=auth)
    else:
        r = http("POST", f"{TT}/post/publish/inbox/video/init/", {"source_info": src}, headers=auth)
    data = r.get("data") or {}
    if not data.get("upload_url"): raise RuntimeError(f"TikTok init: {r}")
    with open(path, "rb") as f:
        for i in range(n):
            a = i * chunk; b = size - 1 if i == n - 1 else a + chunk - 1
            f.seek(a); part = f.read(b - a + 1)
            http("PUT", data["upload_url"], raw=part, headers={"Content-Type": "video/mp4", "Content-Range": f"bytes {a}-{b}/{size}",
                                                                 "Content-Length": str(len(part))})
    pid = data["publish_id"]; st = {}
    for _ in range(30):                                        # hasta ~5 min
        time.sleep(10)
        st = http("POST", f"{TT}/post/publish/status/fetch/", {"publish_id": pid}, headers=auth).get("data", {})
        if st.get("status") in ("SEND_TO_USER_INBOX", "PUBLISH_COMPLETE", "FAILED"): break
    if st.get("status") == "FAILED": raise RuntimeError(f"TikTok: {st.get('fail_reason')}")
    return {"publish_id": pid, "status": st.get("status", "PROCESSING")}


# ---------------------------------------------------------------- Meta (Instagram y Facebook)
def rupload(url, path, tok):
    size = os.path.getsize(path)
    with open(path, "rb") as f:
        return http("POST", url, raw=f.read(), headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(size),
                                                        "Content-Type": "application/octet-stream"})

def instagram_post(path, text):
    tok, ig = os.environ["META_PAGE_TOKEN"], os.environ["META_IG_USER_ID"]
    c = http("POST", f"{GRAPH}/{ig}/media", {"media_type": "REELS", "upload_type": "resumable", "caption": text,
                                             "share_to_feed": "true", "access_token": tok}, form=True)
    if "id" not in c: raise RuntimeError(f"Instagram: {c}")
    rupload(f"{RUPLOAD}/ig-api-upload/v21.0/{c['id']}", path, tok)
    for _ in range(60):                                        # hasta ~10 min
        time.sleep(10)
        s = http("GET", f"{GRAPH}/{c['id']}?fields=status_code,status&access_token={urllib.parse.quote(tok)}")
        if s.get("status_code") == "FINISHED": break
        if s.get("status_code") in ("ERROR", "EXPIRED"): raise RuntimeError(f"Instagram procesando: {s}")
    else: raise RuntimeError("Instagram: el vídeo no terminó de procesarse en 10 min")
    p = http("POST", f"{GRAPH}/{ig}/media_publish", {"creation_id": c["id"], "access_token": tok}, form=True)
    if "id" not in p: raise RuntimeError(f"Instagram publicar: {p}")
    return {"id": p["id"]}

def facebook_post(path, text):
    tok, page = os.environ["META_PAGE_TOKEN"], os.environ["META_PAGE_ID"]
    s = http("POST", f"{GRAPH}/{page}/video_reels", {"upload_phase": "start", "access_token": tok}, form=True)
    if "video_id" not in s: raise RuntimeError(f"Facebook: {s}")
    rupload(f"{RUPLOAD}/video-upload/v21.0/{s['video_id']}", path, tok)
    f = http("POST", f"{GRAPH}/{page}/video_reels", {"upload_phase": "finish", "video_id": s["video_id"], "video_state": "PUBLISHED",
                                                     "description": text, "access_token": tok}, form=True)
    if not f.get("success", True): raise RuntimeError(f"Facebook publicar: {f}")
    return {"id": s["video_id"]}


# ---------------------------------------------------------------- bucle
def enabled():
    on = {}
    on["tiktok"] = all(os.environ.get(k) for k in ("TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET", "TIKTOK_REFRESH_TOKEN", "STATE_KEY"))
    on["instagram"] = all(os.environ.get(k) for k in ("META_PAGE_TOKEN", "META_IG_USER_ID"))
    on["facebook"] = all(os.environ.get(k) for k in ("META_PAGE_TOKEN", "META_PAGE_ID"))
    return [p for p, v in on.items() if v or DRY]

def main():
    if os.path.exists(os.path.join(ROOT, "PAUSA")): print("Archivo PAUSA presente: no se publica nada."); return
    plats = enabled()
    if not plats: print("Ninguna red configurada (faltan secretos): nada que hacer."); return
    t = now(); fails = 0; tt_tok = None
    for slug, d, m in items():
        if m.get("status") not in ("scheduled", "published") or not m.get("publish_at") or m.get("format") == "long": continue
        pa = parse(m["publish_at"])
        if not (pa <= t <= pa + WINDOW): continue
        soc = m.setdefault("social", {})
        todo = [p for p in plats if not soc.get(p, {}).get("ok") and soc.get(p, {}).get("tries", 0) < MAX_TRIES]
        if not todo: continue
        text = caption(d, m); print(f"→ {slug}: {', '.join(todo)}")
        if DRY: print("  (prueba) texto:\n   ", text[:300].replace("\n", "\n    ")); continue
        path = video(slug)
        for p in todo:
            st = soc.setdefault(p, {}); st["tries"] = st.get("tries", 0) + 1
            try:
                if p == "tiktok":
                    tt_tok = tt_tok or tiktok_token(); res = tiktok_post(path, text, tt_tok)
                elif p == "instagram": res = instagram_post(path, text)
                else: res = facebook_post(path, text)
                st.update(res, ok=True, at=now().isoformat(timespec="seconds")); st.pop("error", None); print(f"  {p}: OK {res}")
            except Exception as e:                              # noqa: BLE001 — se apunta y se reintenta en la siguiente pasada
                st.update(error=str(e)[:400], at=now().isoformat(timespec="seconds")); fails += 1; print(f"  {p}: ERROR {e}")
        save_meta(d, m)
    sys.exit(1 if fails else 0)

if __name__ == "__main__": main()
