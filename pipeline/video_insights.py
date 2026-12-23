#!/usr/bin/env python3
"""Análisis de cada vídeo publicado con Gemini + su curva de retención (desde el 23-12-2026).
Gemini ve el vídeo en YouTube, recibe la curva de retención de Analytics (qué % sigue en cada segundo) y explica
qué pasa en pantalla y en la voz en cada caída y cada subida → data/analisis/<slug>.md (uno por vídeo, a partir de 48 h,
cuando ya hay curva). También analiza vídeos de referencia de otros canales: data/referencias.txt (una URL por línea,
opcional « | nota») → data/analisis/ref-<id>.md. Como mucho ANALISIS_MAX (3) vídeos nuevos por pasada."""
import json, os, re, sys, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DATA, ROOT, now
import gemini

OUT = os.path.join(DATA, "analisis")

PROPIO = """Eres analista de contenido de YouTube Shorts para @antesdelos90 (fútbol: táctica explicada por un entrenador e historias del día a día
de un equipo de fútbol base, para adultos de España y Latinoamérica que llegan por el feed de Shorts). Mira y escucha este vídeo entero.

Título: {title} · Serie: {series} · Duración: {dur} s
Datos: {views} vistas, «se quedan» {stay} %, {spk} suscriptores por 1000 vistas, media del canal en «se quedan» {avg_stay} % y {avg_spk} subs/1000.
Lo que dice la voz:
{script}

Curva de retención (segundo → % de espectadores que siguen; más de 100 = lo vuelven a ver):
{curve}

Cruza la curva con lo que se ve y se oye en cada segundo. Responde SOLO con este JSON:
{{"resumen": "en dos frases, por qué este vídeo funcionó o no frente a la media",
"gancho": "qué pasa en los 3 primeros segundos y si retiene (con el dato)",
"caidas": [{{"s": segundo, "de": %, "a": %, "que_pasa": "qué se ve y se dice justo ahí", "por_que": "por qué se van, concreto"}}],
"subidas_o_mesetas": [{{"s": segundo, "que_pasa": "...", "por_que": "por qué aguantan o lo repiten"}}],
"suscripcion": "qué en el vídeo invita (o no) a suscribirse",
"copiar": ["lo que hay que repetir en el siguiente de esta serie (máx. 3, concreto)"],
"cambiar": ["lo que hay que cambiar en el siguiente de esta serie (máx. 3, concreto: qué frase, qué plano, qué segundo)"],
"demanda": "qué parece querer ver este público a partir de este vídeo (temas, formato)"}}"""

REFERENCIA = """Eres analista de contenido de vídeos cortos. Este es un vídeo de OTRO canal que funciona bien; lo miramos para aprender, no para copiarlo tal cual.
Nuestro canal: @antesdelos90, fútbol explicado por un entrenador (posiciones, sistemas) e historias del día a día de un equipo de fútbol base
en 3D, con voz en off, para adultos de España y Latinoamérica. Nota de quien lo eligió: {nota}
Mira y escucha el vídeo entero. Responde SOLO con este JSON:
{{"de_que_va": "una frase", "gancho": "qué hace en los 2 primeros segundos (texto, imagen, voz) y por qué engancha",
"estructura": ["cada bloque con su segundo aproximado: qué hace y cuánto dura"], "ritmo": "cambios de plano por cada 10 s, frases, música, efectos",
"en_pantalla": "cómo usa el texto, flechas, colores, subtítulos", "cierre": "cómo pide el comentario, la suscripción o el siguiente vídeo",
"ideas_para_nosotros": ["ideas concretas que podemos aplicar a nuestro formato (máx. 4), diciendo en qué serie"],
"no_copiar": "lo que no encaja con nosotros"}}"""

def script_of(slug):
    p = os.path.join(ROOT, "queue", slug, "voz.txt")
    if not os.path.isfile(p): return "(sin texto de voz)"
    return "\n".join(l for l in open(p).read().splitlines() if l.strip() and not l.startswith("#"))

def curve_txt(pts, dur):
    pts = [(round(x * dur), round(100 * y)) for x, y in pts]
    seen, out = set(), []
    for s, y in pts:
        if s in seen: continue
        seen.add(s); out.append(f"{s}s {y}%")
    return ", ".join(out)

def md(title, url, r, extra=""):
    L = [f"# {title}", "", f"{url} · analizado {now().date()} con {gemini.model()}", extra, ""]
    for k, v in r.items():
        L.append(f"**{k.replace('_', ' ').capitalize()}:**")
        if isinstance(v, list):
            for x in v: L.append("- " + (", ".join(f"{a}: {b}" for a, b in x.items()) if isinstance(x, dict) else str(x)))
        else: L.append(str(v))
        L.append("")
    return "\n".join(L) + "\n"

def main():
    if not gemini.key(): print("Sin GEMINI_API_KEY: no hay análisis con Gemini."); return
    os.makedirs(OUT, exist_ok=True); maxn = int(os.environ.get("ANALISIS_MAX", "3")); print("Gemini: hasta", maxn, "análisis en esta pasada", flush=True); done = 0
    met = json.load(open(os.path.join(DATA, "metrics.json")))
    vs = met["videos"]; st = [v["stay"] for v in vs if v.get("stay")]; sp = [v.get("spk", 0) for v in vs if v.get("views")]
    avg_stay = round(sum(st) / len(st), 1) if st else "–"; avg_spk = round(sum(sp) / len(sp), 1) if sp else "–"
    for v in sorted(vs, key=lambda v: v.get("published_at") or "", reverse=True):
        if done >= maxn: break
        f = os.path.join(OUT, v["slug"] + ".md")
        if os.path.isfile(f) or not v.get("retention") or not v.get("dur") or not v.get("published_at"): continue
        if now() - dt.datetime.fromisoformat(v["published_at"].replace("Z", "+00:00")) < dt.timedelta(hours=48): continue
        url = f"https://www.youtube.com/watch?v={v['id']}"; print("análisis de", v["slug"], url, flush=True)
        try:
            r = gemini.ask_json(PROPIO.format(title=v["title"], series=v.get("series") or "–", dur=v["dur"], views=v.get("views") or v.get("live_views"),
                                              stay=v.get("stay", "–"), spk=v.get("spk", "–"), avg_stay=avg_stay, avg_spk=avg_spk,
                                              script=script_of(v["slug"]), curve=curve_txt(v["retention"], v["dur"])), youtube_url=url)
            open(f, "w").write(md(v["title"], url, r, f"{v.get('views')} vistas · se quedan {v.get('stay', '–')} % · {v.get('spk', '–')} subs/1000"))
            done += 1; print("análisis:", v["slug"])
        except Exception as e: print("análisis no disponible", v["slug"], str(e)[:200])
    rp = os.path.join(DATA, "referencias.txt")
    if not os.path.isfile(rp): return
    for line in open(rp).read().splitlines():
        if done >= maxn: break
        line = line.strip()
        if not line or line.startswith("#"): continue
        url, _, nota = (x.strip() for x in line.partition("|"))
        m = re.search(r"(?:v=|shorts/|youtu\.be/)([\w-]{11})", url)
        if not m: print("referencia no es de YouTube (Gemini solo ve enlaces de YouTube):", url); continue
        f = os.path.join(OUT, f"ref-{m.group(1)}.md")
        if os.path.isfile(f): continue
        try:
            r = gemini.ask_json(REFERENCIA.format(nota=nota or "–"), youtube_url=f"https://www.youtube.com/watch?v={m.group(1)}")
            open(f, "w").write(md("Referencia: " + (r.get("de_que_va") or m.group(1)), url, r, f"Nota: {nota}" if nota else ""))
            done += 1; print("referencia:", m.group(1))
        except Exception as e: print("referencia no disponible", url, str(e)[:200])

if __name__ == "__main__": main()
