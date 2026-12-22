#!/usr/bin/env python3
"""Comentarios del canal (desde el 23-12-2026): qué pregunta y pide la gente, para pegarnos a la demanda.
→ data/comentarios.json (todos, sin duplicar) y data/comentarios.md (los últimos 30 días, por vídeo)."""
import json, os, sys, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DATA, now

def main(yt=None):
    # La autorización del canal no incluye leer comentarios (falta el permiso youtube.force-ssl): se leen con una clave de
    # la API de YouTube (secreto YT_API_KEY, los comentarios son públicos). Ver data/gemini.md → «Comentarios».
    from googleapiclient.discovery import build
    if yt is None:
        from yt import youtube; yt = youtube()
    ch = yt.channels().list(part="id", mine=True).execute()["items"][0]["id"]
    if not os.environ.get("YT_API_KEY"): print("Sin YT_API_KEY: no se leen los comentarios."); return
    yt = build("youtube", "v3", developerKey=os.environ["YT_API_KEY"], cache_discovery=False)
    p = os.path.join(DATA, "comentarios.json")
    old = {c["id"]: c for c in json.load(open(p))} if os.path.isfile(p) else {}
    tok, n = None, 0
    while n < 10:                                                       # hasta 1000 hilos por pasada
        r = yt.commentThreads().list(part="snippet,replies", allThreadsRelatedToChannelId=ch, maxResults=100, order="time",
                                     textFormat="plainText", pageToken=tok).execute()
        for it in r.get("items", []):
            s = it["snippet"]["topLevelComment"]["snippet"]
            old[it["id"]] = {"id": it["id"], "video_id": it["snippet"].get("videoId"), "fecha": s["publishedAt"], "autor": s.get("authorDisplayName", ""),
                             "texto": s.get("textDisplay", ""), "likes": s.get("likeCount", 0), "respuestas": it["snippet"].get("totalReplyCount", 0),
                             "nuestro": s.get("authorChannelId", {}).get("value") == ch}
        tok = r.get("nextPageToken"); n += 1
        if not tok: break
    cs = sorted(old.values(), key=lambda c: c["fecha"], reverse=True)
    json.dump(cs, open(p, "w"), ensure_ascii=False, indent=1)
    titles = {}
    try:
        for v in json.load(open(os.path.join(DATA, "metrics.json")))["videos"]: titles[v["id"]] = v["title"]
    except Exception: pass
    desde = (now() - dt.timedelta(days=30)).isoformat()
    rec = [c for c in cs if c["fecha"] >= desde[:19] and not c["nuestro"]]
    L = [f"# Comentarios · {now().date()}", "", f"{len(rec)} comentarios de espectadores en los últimos 30 días ({len(cs)} en total). "
         "Sin contestar = 0 respuestas. Úsalos para temas, dudas que repetir en pantalla y la tarjeta de comentario del siguiente episodio.", ""]
    porv = {}
    for c in rec: porv.setdefault(c["video_id"], []).append(c)
    for vid, lst in sorted(porv.items(), key=lambda x: -len(x[1])):
        L += [f"## {titles.get(vid, vid)} ({len(lst)})", ""]
        L += [f"- {c['fecha'][:10]} · {c['texto'][:300].replace(chr(10), ' ')} · {c['likes']} likes{' · **sin contestar**' if not c['respuestas'] else ''}" for c in lst]
        L.append("")
    open(os.path.join(DATA, "comentarios.md"), "w").write("\n".join(L) + "\n")
    print(f"comentarios: {len(rec)} recientes, {len(cs)} en total")

if __name__ == "__main__": main()
