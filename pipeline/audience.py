#!/usr/bin/env python3
"""Quién nos ve, desde dónde y cómo nos encuentra → data/audiencia.json
(edad y sexo, países, dispositivos, suscritos o no, fuentes de tráfico, términos de búsqueda, vídeos/canales que nos recomiendan).
Cada consulta va por separado: si una falla (p. ej. por umbral de privacidad con pocas vistas), el resto sigue."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DATA, now

def q(ya, **kw):
    r = ya.reports().query(ids="channel==MINE", **kw).execute(); cols = [h["name"] for h in r["columnHeaders"]]
    return [dict(zip(cols, row)) for row in r.get("rows", [])]

def main(ya=None):
    if ya is None:
        from yt import analytics; ya = analytics()
    start, end = "2026-11-01", now().date().isoformat()
    base = dict(startDate=start, endDate=end)
    Q = {
        "edad_sexo": dict(metrics="viewerPercentage", dimensions="ageGroup,gender"),
        "paises": dict(metrics="views,estimatedMinutesWatched,averageViewDuration,subscribersGained", dimensions="country", sort="-views", maxResults=25),
        "dispositivos": dict(metrics="views,estimatedMinutesWatched", dimensions="deviceType", sort="-views"),
        "suscritos": dict(metrics="views,estimatedMinutesWatched,averageViewPercentage", dimensions="subscribedStatus"),
        "fuentes": dict(metrics="views,estimatedMinutesWatched,averageViewDuration", dimensions="insightTrafficSourceType", sort="-views"),
        "busquedas": dict(metrics="views,estimatedMinutesWatched", dimensions="insightTrafficSourceDetail", filters="insightTrafficSourceType==YT_SEARCH", sort="-views", maxResults=25),
        "sugeridos": dict(metrics="views", dimensions="insightTrafficSourceDetail", filters="insightTrafficSourceType==RELATED_VIDEO", sort="-views", maxResults=25),
        "externos": dict(metrics="views", dimensions="insightTrafficSourceDetail", filters="insightTrafficSourceType==EXT_URL", sort="-views", maxResults=25),
        "compartidos": dict(metrics="shares", dimensions="sharingService", sort="-shares", maxResults=25),
        "por_dia": dict(metrics="views,subscribersGained,subscribersLost", dimensions="day", sort="day"),
        "contenido": dict(metrics="views,estimatedMinutesWatched,subscribersGained", dimensions="creatorContentType"),
        "edad_por_video": dict(metrics="viewerPercentage", dimensions="video,ageGroup", filters="video==", sort="video"),
    }
    out = {"updated": now().isoformat(timespec="seconds"), "desde": start}
    for k, kw in Q.items():
        if k == "edad_por_video": continue
        try: out[k] = q(ya, **base, **kw)
        except Exception as e: out[k] = {"error": str(e)[:300]}
    # por país, edad (para España / Latinoamérica)
    try: out["edad_espana"] = q(ya, **base, metrics="viewerPercentage", dimensions="ageGroup,gender", filters="country==ES")
    except Exception as e: out["edad_espana"] = {"error": str(e)[:300]}
    os.makedirs(DATA, exist_ok=True)
    json.dump(out, open(os.path.join(DATA, "audiencia.json"), "w"), ensure_ascii=False, indent=2)
    print(json.dumps(out, ensure_ascii=False)[:3000])

if __name__ == "__main__": main()
