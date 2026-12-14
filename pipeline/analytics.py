#!/usr/bin/env python3
"""Descarga estadísticas por vídeo y del canal → data/metrics.json y data/report.md"""
import json, os, sys, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import items, DATA, now
METRICS = "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained"
def main():
    pub = [(s, m) for s, _, m in items() if m.get("status") == "published" and m.get("video_id")]
    os.makedirs(DATA, exist_ok=True)
    if not pub: print("Aún no hay vídeos publicados."); return
    from yt import analytics, youtube
    ya, yt = analytics(), youtube()
    fuera = []                                        # vídeos del canal que no están medidos desde la cola (duplicados, frenados aún subidos, subidos a mano)
    try: pub, fuera = canal_completo(yt, pub)
    except Exception as e: print("lista de subidas no disponible:", e)
    start = min(m.get("published_at", now().isoformat())[:10] for _, m in pub); end = now().date().isoformat()
    ids = [m["video_id"] for _, m in pub]; rows = {}
    for k in range(0, len(ids), 200):
        r = ya.reports().query(ids="channel==MINE", startDate=start, endDate=end, metrics=METRICS, dimensions="video",
                               filters="video==" + ",".join(ids[k:k + 200]), maxResults=200, sort="-views").execute()
        cols = [h["name"] for h in r["columnHeaders"]]
        for row in r.get("rows", []): rows[row[0]] = dict(zip(cols[1:], row[1:]))
    ch = yt.channels().list(part="statistics", mine=True).execute()["items"][0]["statistics"]
    live = {}                                        # contadores en tiempo real (Analytics tarda 1-3 días)
    for k in range(0, len(ids), 50):
        for v in yt.videos().list(part="statistics", id=",".join(ids[k:k + 50])).execute().get("items", []):
            st = v["statistics"]; live[v["id"]] = {"live_views": int(st.get("viewCount", 0)), "live_likes": int(st.get("likeCount", 0)), "live_comments": int(st.get("commentCount", 0))}
    out = {"updated": now().isoformat(timespec="seconds"), "channel": ch, "videos": []}
    for slug, m in pub:
        out["videos"].append({"slug": slug, "id": m["video_id"], "title": m["title"], "published_at": m.get("published_at"), "series": m.get("series"),
                              **rows.get(m["video_id"], {}), **live.get(m["video_id"], {})})
    out["fuera_de_cola"] = fuera
    pls = []                                          # listas de reproducción del canal y sus vídeos
    for pl in yt.playlists().list(part="snippet,status,contentDetails", mine=True, maxResults=50).execute().get("items", []):
        its = yt.playlistItems().list(part="snippet", playlistId=pl["id"], maxResults=50).execute().get("items", [])
        pls.append({"id": pl["id"], "title": pl["snippet"]["title"], "description": pl["snippet"].get("description", ""), "privacy": pl["status"]["privacyStatus"],
                    "videos": [{"pos": i["snippet"]["position"], "id": i["snippet"]["resourceId"].get("videoId"), "title": i["snippet"]["title"]} for i in its]})
    out["playlists"] = pls
    # histórico de vistas para comparar vídeos a la misma edad (no es justo comparar uno de 13 h con otro de 3 días)
    hp = os.path.join(DATA, "history.csv"); new = not os.path.isfile(hp); ts = now()
    with open(hp, "a") as f:
        if new: f.write("ts,video_id,views,likes\n")
        for v in out["videos"]: f.write(f"{ts.isoformat(timespec='minutes')},{v['id']},{v.get('live_views', 0)},{v.get('live_likes', 0)}\n")
    hist = {}
    for line in open(hp).read().splitlines()[1:]:
        t, i, n, _ = line.split(","); hist.setdefault(i, []).append((dt.datetime.fromisoformat(t), int(n)))
    pubat = {m["video_id"]: dt.datetime.fromisoformat(m["publish_at"]) for _, m in pub if m.get("publish_at")}
    def at24(i):                                      # vistas en la medición más cercana a las 24 h (entre 16 y 36 h)
        if i not in pubat: return "–"
        c = [(abs((t - pubat[i]).total_seconds() / 3600 - 24), n) for t, n in hist.get(i, []) if 16 <= (t - pubat[i]).total_seconds() / 3600 <= 36]
        return min(c)[1] if c else "–"
    def age(i): return f"{int((ts - pubat[i]).total_seconds() // 3600)} h" if i in pubat else "–"
    L = [f"# Informe @antesdelos90 · {end}", "", f"Suscriptores: {ch.get('subscriberCount')} · Vistas totales: {ch.get('viewCount')} · Vídeos: {ch.get('videoCount')}", "",
         "Vistas/likes/comentarios en directo; el resto viene de YouTube Analytics, que va 1-3 días por detrás.", "",
         "| Vídeo | Publicado hace | Vistas | Vistas a 24 h | Likes | Coment. | Min vistos | Dur. media (s) | % visto | Subs |", "|---|---|---|---|---|---|---|---|---|---|"]
    for v in sorted(out["videos"], key=lambda v: -(v.get("live_views") or v.get("views") or 0)):
        L.append(f"| [{v['title']}](https://youtu.be/{v['id']}) | {age(v['id'])} | {v.get('live_views', v.get('views', 0))} | {at24(v['id'])} | {v.get('live_likes', v.get('likes', 0))} | {v.get('live_comments', v.get('comments', 0))} | "
                 f"{v.get('estimatedMinutesWatched', 0)} | {v.get('averageViewDuration', 0)} | {round(v.get('averageViewPercentage', 0) or 0, 1)} | {v.get('subscribersGained', 0)} |")
    if fuera:
        L += ["", "## En el canal pero fuera de la cola", "", "Vídeos subidos que la cola no mide como publicados (duplicados, frenados que siguen subidos, subidos a mano). Los públicos se miden arriba; los demás, revisar en YouTube Studio.", "",
              "| Vídeo | Estado en YouTube | En la cola |", "|---|---|---|"]
        L += [f"| [{x['title'][:70]}](https://youtu.be/{x['id']}) | {x['privacy']}{' · programado ' + x['publish_at'] if x.get('publish_at') else ''} | {x['cola']} |" for x in fuera]
    try: L += deep(ya, yt, pub, out, ts, pubat)          # análisis fino (si una consulta falla, el informe básico sigue)
    except Exception as e: L += ["", f"_Análisis fino no disponible: {str(e)[:200]}_"]
    json.dump(out, open(os.path.join(DATA, "metrics.json"), "w"), ensure_ascii=False, indent=2)
    open(os.path.join(DATA, "report.md"), "w").write("\n".join(L) + "\n"); print("\n".join(L))
    try:                                              # audiencia: edad, países, fuentes, búsquedas (data/audiencia.json)
        import audience; audience.main(ya)
    except Exception as e: print("audiencia no disponible:", e)

def canal_completo(yt, pub):
    """Recorre la lista de subidas del canal y devuelve (pub + públicos que faltan, lista de lo que no está en la cola como publicado)."""
    cola = {}
    for s, _, m in items():
        if m.get("video_id"): cola[m["video_id"]] = f"{s} ({m.get('status')})"
        if m.get("duplicate_video_id"): cola[m["duplicate_video_id"]] = f"{s} (duplicado)"
    medidos = {m["video_id"] for _, m in pub}
    up = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    ids, tok = [], None
    while True:
        r = yt.playlistItems().list(part="contentDetails", playlistId=up, maxResults=50, pageToken=tok).execute()
        ids += [i["contentDetails"]["videoId"] for i in r.get("items", [])]; tok = r.get("nextPageToken")
        if not tok: break
    falta = [i for i in ids if i not in medidos]; fuera = []
    for k in range(0, len(falta), 50):
        for v in yt.videos().list(part="snippet,status", id=",".join(falta[k:k + 50])).execute().get("items", []):
            st, sn = v["status"], v["snippet"]
            x = {"id": v["id"], "title": sn["title"], "privacy": st.get("privacyStatus"), "publish_at": st.get("publishAt"), "cola": cola.get(v["id"], "no está")}
            if not x["cola"].endswith("(scheduled)"): fuera.append(x)     # lo programado desde la cola es lo esperado
            if x["privacy"] == "public" and not x["publish_at"]:
                pub.append((f"fuera-de-cola-{v['id']}", {"video_id": v["id"], "title": sn["title"], "published_at": sn.get("publishedAt"), "publish_at": sn.get("publishedAt", "").replace("Z", "+00:00") or None}))
    return pub, fuera

def _q(ya, **kw):
    r = ya.reports().query(ids="channel==MINE", **kw).execute(); cols = [h["name"] for h in r["columnHeaders"]]
    return [dict(zip(cols, row)) for row in r.get("rows", [])]

def _secs(iso):                                       # PT1M5S → 65
    import re; m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or ""); return sum(int(x or 0) * k for x, k in zip(m.groups(), (3600, 60, 1))) if m else 0

def deep(ya, yt, pub, out, ts, pubat):
    """Lo que de verdad dice si un Short funciona: cuántos se quedan en vez de pasarlo (vistas comprometidas / vistas),
    cómo cae la retención segundo a segundo y dónde, de dónde vienen las vistas y cuántos suscriptores trae cada 1000 vistas."""
    start = min(m.get("published_at", ts.isoformat())[:10] for _, m in pub); end = ts.date().isoformat()
    ids = [m["video_id"] for _, m in pub]; dur = {}
    for k in range(0, len(ids), 50):
        for v in yt.videos().list(part="contentDetails", id=",".join(ids[k:k + 50])).execute().get("items", []): dur[v["id"]] = _secs(v["contentDetails"]["duration"])
    eng = {}
    try:
        for r in _q(ya, startDate=start, endDate=end, metrics="views,engagedViews", dimensions="video", filters="video==" + ",".join(ids), maxResults=200):
            eng[r["video"]] = r
    except Exception as e: print("engagedViews no disponible:", e)
    rows = []
    for v in out["videos"]:
        i = v["id"]; d = dur.get(i, 0); r = {"id": i, "title": v["title"], "dur": d, "views": v.get("views") or 0, "subs": v.get("subscribersGained") or 0}
        e = eng.get(i)
        if e and e.get("views"): r["stay"] = round(100 * e["engagedViews"] / e["views"], 1)
        try:
            cur = _q(ya, startDate=start, endDate=end, metrics="audienceWatchRatio,relativeRetentionPerformance", dimensions="elapsedVideoTimeRatio", filters=f"video=={i}")
            if cur:
                pts = [(c["elapsedVideoTimeRatio"], c["audienceWatchRatio"]) for c in cur]
                at = lambda x: min(pts, key=lambda p: abs(p[0] - x))[1]
                r["r3"] = round(100 * at(3 / d if d else .1), 0); r["r50"] = round(100 * at(.5), 0); r["r100"] = round(100 * at(.98), 0)
                drops = [(pts[k][1] - pts[k + 1][1], pts[k + 1][0]) for k in range(1, len(pts) - 1)]
                if drops: r["drop_s"] = round(max(drops)[1] * d, 1)
                r["rel"] = round(sum(c.get("relativeRetentionPerformance", 0) for c in cur) / len(cur), 2)
                v["retention"] = pts
        except Exception as ex: print("retención", i, ex)
        try:
            src = _q(ya, startDate=start, endDate=end, metrics="views", dimensions="insightTrafficSourceType", filters=f"video=={i}")
            tot = sum(c["views"] for c in src) or 1; r["feed"] = round(100 * sum(c["views"] for c in src if c["insightTrafficSourceType"] == "SHORTS") / tot)
            v["sources"] = {c["insightTrafficSourceType"]: c["views"] for c in src}
        except Exception as ex: print("fuentes", i, ex)
        r["spk"] = round(1000 * r["subs"] / r["views"], 1) if r["views"] else 0
        v.update({k: r[k] for k in ("stay", "r3", "r50", "r100", "drop_s", "rel", "feed", "spk", "dur") if k in r}); rows.append(r)
    f = lambda x: "–" if x is None else x
    L = ["", "## Análisis fino (YouTube Analytics)", "",
         "- **Se quedan**: vistas comprometidas / vistas. En Shorts es lo más parecido a «Lo vieron / Lo pasaron»: cuántos no lo pasan al instante.",
         "- **Ret. 3 s / 50 % / final**: % de espectadores que siguen en el segundo 3, a la mitad y al final (puede pasar del 100 % si lo vuelven a ver).",
         "- **Mayor caída**: segundo donde más gente se va. **vs. similares**: retención frente a vídeos de YouTube de la misma duración (1 = igual, >1 mejor).",
         "- **Feed**: % de vistas que vienen del feed de Shorts. **Subs/1000**: suscriptores por cada 1000 vistas.", "",
         "| Vídeo | Dur. | Vistas | Se quedan | Ret. 3 s | Ret. 50 % | Ret. final | Mayor caída | vs. similares | Feed | Subs/1000 |", "|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in sorted(rows, key=lambda r: -(r.get("stay") or 0)):
        L.append(f"| [{r['title'][:60]}](https://youtu.be/{r['id']}) | {r['dur']} s | {r['views']} | {f(r.get('stay'))} % | {f(r.get('r3'))} % | {f(r.get('r50'))} % | {f(r.get('r100'))} % | "
                 f"{f(r.get('drop_s'))} s | {f(r.get('rel'))} | {f(r.get('feed'))} % | {r['spk']} |")
    st = [r for r in rows if r.get("stay")]
    if st:
        avg = lambda xs: round(sum(xs) / len(xs), 1)
        L += ["", f"Media de «se quedan»: {avg([r['stay'] for r in st])} % · media de retención a 3 s: {avg([r['r3'] for r in rows if r.get('r3') is not None] or [0])} % · subs/1000 medio: {avg([r['spk'] for r in rows])}"]
    return L
if __name__ == "__main__": main()
