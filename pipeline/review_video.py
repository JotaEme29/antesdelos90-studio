#!/usr/bin/env python3
"""Revisión del vídeo terminado con Gemini antes de subirlo (desde el 23-12-2026).
Gemini ve el vídeo entero (imagen y voz) y devuelve los fallos con su segundo. Los «graves» frenan la subida:
publish.py deja el vídeo en `failed` con el motivo y la rutina de la mañana lo arregla (o pone "review_override": true
en meta.json si el fallo no es real). Resultado en queue/<slug>/revision_video.json.
Uso a mano: GEMINI_API_KEY=... python pipeline/review_video.py queue/<slug> build/<slug>.mp4"""
import json, os, sys, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gemini

PROMPT = """Eres el revisor de calidad de un canal de YouTube Shorts y TikTok sobre fútbol (@antesdelos90), para adultos de España y Latinoamérica.
Mira y escucha ESTE vídeo vertical entero, fotograma a fotograma si hace falta, antes de responder.

Título: {title}
Lo que debe decir la voz (texto exacto):
{script}

Busca SOLO fallos reales que notaría un espectador:
- parpadeo, fotogramas negros u oscuros sueltos, saltos o tirones de cámara, cortes bruscos de imagen;
- texto cortado, que se sale de la pantalla o se monta encima de otro texto; texto ilegible (muy pequeño, poco contraste, dura menos de 1 s);
- algo importante tapado por los botones de la app (columna derecha, ~180 px) o en las franjas de arriba (~220 px) y abajo (~420 px) de 1920;
- rótulo o subtítulo que no coincide con lo que dice la voz en ese momento, o un nombre mal escrito;
- voz cortada, palabra comida o mal pronunciada (sobre todo nombres propios), silencio raro, música que tapa la voz;
- en el campo 3D: la flecha o el jugador resaltado no corresponde a lo que explica la voz, jugadores que atraviesan a otros o se teletransportan;
- un error de fútbol evidente en lo que se ve o se dice.

Gravedad: «grave» = fallo objetivo que se nota y hay que arreglar antes de publicar (parpadeo/fotogramas negros, texto cortado o tapado,
voz cortada, nombre mal escrito o mal dicho, rótulo que contradice la voz). «leve» = mejora opcional. Si dudas, «leve». No inventes fallos:
si está bien, la lista va vacía.

Responde SOLO con este JSON:
{{"aprobado": true|false, "nota": 1-10, "problemas": [{{"t": "m:ss", "tipo": "parpadeo|fotograma_negro|salto|texto_cortado|zona_segura|ilegible|desincronia|nombre|voz|musica|3d|futbol|otro", "gravedad": "grave|leve", "que": "qué pasa, concreto", "arreglo": "cómo arreglarlo"}}],
"gancho": "¿engancha en el primer segundo? por qué (una frase)", "lo_mejor": "una frase", "mejora_principal": "la mejora que más subiría la retención (una frase)"}}"""

def script_of(d):
    p = os.path.join(d, "voz.txt")
    if os.path.isfile(p): return "\n".join(l for l in open(p).read().splitlines() if l.strip() and not l.startswith("#"))
    p = os.path.join(d, "guion.md")
    return open(p).read()[:3000] if os.path.isfile(p) else "(sin guion)"

def review(d, video):
    m = json.load(open(os.path.join(d, "meta.json")))
    uri, name = gemini.upload(video)
    try: r = gemini.ask_json(PROMPT.format(title=m.get("title", ""), script=script_of(d)), video_uri=uri)
    finally: gemini.delete(name)
    probs = [p for p in r.get("problemas", []) if isinstance(p, dict)]
    r["graves"] = [p for p in probs if p.get("gravedad") == "grave"]
    r.update(modelo=gemini.model(), fecha=dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), video=os.path.basename(video))
    json.dump(r, open(os.path.join(d, "revision_video.json"), "w"), ensure_ascii=False, indent=1)
    return r

def resumen(r):
    return "; ".join(f"{p.get('t', '?')} {p.get('tipo', '')}: {p.get('que', '')}" for p in r.get("graves", []))[:450]

if __name__ == "__main__":
    if not gemini.key(): sys.exit("Falta GEMINI_API_KEY")
    r = review(sys.argv[1], sys.argv[2])
    print(json.dumps(r, ensure_ascii=False, indent=1))
    sys.exit(1 if r["graves"] else 0)
