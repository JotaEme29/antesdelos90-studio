#!/usr/bin/env python3
"""Gemini como «ojos» (desde el 23-12-2026, Miguel: «lo que pueda mejorar cada vez más el contenido»).
Sube un vídeo (o usa un enlace de YouTube) y le pide a Gemini una respuesta en JSON. Sin dependencias: urllib.
Secreto: GEMINI_API_KEY. Modelo: GEMINI_MODEL (si no, el Gemini «pro» más nuevo que admita vídeo; si no, «flash»)."""
import json, os, time, urllib.request, urllib.error

API = "https://generativelanguage.googleapis.com"

def key():
    return os.environ.get("GEMINI_API_KEY", "").strip()

def _req(url, data=None, headers=None, method=None, timeout=600):
    h = {"x-goog-api-key": key(), **(headers or {})}
    if isinstance(data, (dict, list)): data = json.dumps(data).encode(); h.setdefault("Content-Type", "application/json")
    r = urllib.request.Request(url, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp: return resp.read(), dict(resp.headers)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Gemini {e.code}: {e.read().decode(errors='replace')[:400]}")

_MODEL = None
_ALT = None
def model():
    """GEMINI_MODEL o el más nuevo de la familia pro (después flash) que tenga generateContent."""
    global _MODEL
    if _MODEL: return _MODEL
    if os.environ.get("GEMINI_MODEL"): _MODEL = os.environ["GEMINI_MODEL"]; return _MODEL
    body, _ = _req(f"{API}/v1beta/models?pageSize=200")
    ms = [m["name"].split("/", 1)[1] for m in json.loads(body).get("models", []) if "generateContent" in m.get("supportedGenerationMethods", [])]
    ms = [m for m in ms if m.startswith("gemini-") and not any(x in m for x in ("tts", "image", "embedding", "live", "audio", "lite", "exp", "learnlm", "robotics", "computer", "customtools"))]
    def ver(m):
        try: return float(m.split("-")[1])
        except ValueError: return 0.0
    global _ALT
    best = {}
    for fam in ("flash", "pro"):
        c = sorted([m for m in ms if f"-{fam}" in m], key=lambda m: (ver(m), "preview" not in m, m))
        if c: best[fam] = c[-1]
    if best:
        _MODEL = best.get("flash") or best["pro"]; _ALT = None   # el «pro» no tiene cuota gratuita (429): si falla, se reintenta el mismo
        print("Gemini: modelo", _MODEL, "(alternativa:", _ALT, ")", flush=True); return _MODEL
    raise RuntimeError("No hay ningún modelo Gemini disponible con esta clave")

def upload(path, mime="video/mp4"):
    """Files API (subida reanudable) → espera a que el archivo esté ACTIVE → devuelve su URI."""
    size = os.path.getsize(path)
    _, h = _req(f"{API}/upload/v1beta/files", data={"file": {"display_name": os.path.basename(path)}},
                headers={"X-Goog-Upload-Protocol": "resumable", "X-Goog-Upload-Command": "start",
                         "X-Goog-Upload-Header-Content-Length": str(size), "X-Goog-Upload-Header-Content-Type": mime})
    url = h.get("X-Goog-Upload-URL") or h.get("x-goog-upload-url")
    body, _ = _req(url, data=open(path, "rb").read(), headers={"Content-Length": str(size), "X-Goog-Upload-Offset": "0",
                                                               "X-Goog-Upload-Command": "upload, finalize"}, method="POST")
    f = json.loads(body)["file"]
    for _ in range(90):                                  # hasta ~6 min procesando
        if f.get("state") == "ACTIVE": return f["uri"], f["name"]
        if f.get("state") == "FAILED": raise RuntimeError("Gemini no pudo procesar el vídeo")
        time.sleep(4); body, _ = _req(f"{API}/v1beta/{f['name']}"); f = json.loads(body)
    raise RuntimeError("Gemini tardó demasiado en procesar el vídeo")

def delete(name):
    try: _req(f"{API}/v1beta/{name}", method="DELETE")
    except Exception: pass

def ask_json(prompt, video_uri=None, mime="video/mp4", youtube_url=None, retries=1, timeout=240):
    """Pregunta con un vídeo (archivo subido o enlace de YouTube público) y devuelve el JSON de la respuesta."""
    parts = []
    if video_uri: parts.append({"file_data": {"mime_type": mime, "file_uri": video_uri}})
    if youtube_url: parts.append({"file_data": {"file_uri": youtube_url}})
    parts.append({"text": prompt})
    req = {"contents": [{"role": "user", "parts": parts}], "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}}
    last = None
    for i in range(retries + 1):
        try:
            m = model() if i == 0 or not _ALT else _ALT
            print(f"Gemini: pregunta a {m} (intento {i + 1})", flush=True); t0 = time.time()
            body, _ = _req(f"{API}/v1beta/models/{m}:generateContent", data=req, timeout=timeout)
            print(f"Gemini: respuesta en {time.time() - t0:.0f} s", flush=True)
            r = json.loads(body); txt = "".join(p.get("text", "") for p in r["candidates"][0]["content"]["parts"])
            return json.loads(txt)
        except (RuntimeError, KeyError, json.JSONDecodeError, OSError) as e:
            last = e; print("Gemini: fallo:", str(e)[:300], flush=True); time.sleep(30 * (i + 1))
    raise RuntimeError(f"Gemini no respondió bien: {last}")
