"""«Once conos» v4: la historia de Toni en 3D (estilo vídeos de historia de TikTok), con voz.
Empieza en el peor momento (vestuario, 0-5 al descanso), vuelve a «cinco días antes» y cierra con la tarea.
El 3D lo dibuja engine3d/ (three.js en Chromium sin cabeza) a partir de story3d.js; aquí van la voz, los rótulos y el montaje.
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]    (VOICE_DIR=build/<slug> para la voz)"""
import sys, os, json, subprocess, glob
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS, YEL, ease, finish
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

SCRIPT = [
    "Descanso. El equipo de Toni pierde cero a cinco.",
    "Y lo raro es que toda la semana ganó veinticinco a cero.",
    "¿Contra quién?",
    "Cinco días antes.",
    "Toni, treinta y cuatro años, entrenador de infantiles.",
    "Lunes: regate al cono.",
    "Martes: de cono a cono.",
    "Miércoles: pase a la espalda del cono.",
    "Ni un fallo.",
    "Jueves, partidillo contra once conos.",
    "El cono no presiona. No protesta.",
    "Y de portero, ni se tira.",
    "Veinticinco a cero. Gran semana de trabajo.",
    "Como Toni, muchísimos equipos de base todavía entrenan así.",
    "Pero el sábado el rival no es un cono.",
    "Son once chavales de su nivel.",
    "Aprietan. Le tapan el pase.",
    "Y su equipo no sabe qué hacer.",
    "Saben el gesto. Pero nunca decidieron con alguien encima.",
    "El cono nunca les hizo pensar.",
    "El lunes siguiente, Toni guardó los conos.",
    "Dos contra uno a portería.",
    "Si el defensor te cierra, pasa. Si no, encara.",
    "¿Y tu equipo? ¿Entrena para ganar a los conos, o al rival del sábado?",
]
KEYS = ["cero", "cinco.", "veinticinco", "quién?", "antes.", "Toni,", "regate", "cono.", "fallo.", "conos.", "presiona.", "protesta.", "tira.",
        "así.", "cono.", "nivel.", "Aprietan.", "pase.", "qué", "hacer.", "gesto.", "decidieron", "encima.", "pensar.", "guardó", "pasa.", "encara."]
V = C.voice_clock(SCRIPT)
LAB = dict(RARO="Y lo raro", QUIEN="¿Contra quién?", ANTES="Cinco días antes", TONI="Toni, treinta y cuatro", LUN="Lunes: regate",
           MAR="Martes: de cono", MIE="Miércoles: pase", NIUN="Ni un fallo", JUE="Jueves, partidillo", NOP="El cono no presiona",
           GK="Y de portero", V25="Veinticinco a cero. Gran", COMO="Como Toni", SAB="Pero el sábado", SON="Son once chavales",
           APR="Aprietan", NOSABE="Y su equipo no sabe", GESTO="Saben el gesto", PENSAR="El cono nunca les", LUNSIG="El lunes siguiente",
           DOS="Dos contra uno", SI="Si el defensor", PREG="¿Y tu equipo?")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 3.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.badge(b, t, .2, T["RARO"], "0-5", "al descanso")
    C.toptitle(b, t, T["QUIEN"], T["ANTES"], "¿CONTRA", "QUIÉN?")
    C.blackcard(b, t, T["ANTES"] - .15, T["ANTES"] + 1.05, "CINCO DÍAS ANTES")
    C.namecard(b, t, T["TONI"], T["LUN"] - .1, "TONI", "34 años · entrenador de infantiles")
    C.badge(b, t, T["LUN"], T["MAR"], "LUNES", "18:30 · regate al cono")
    C.badge(b, t, T["MAR"], T["MIE"], "MARTES", "de cono a cono")
    C.badge(b, t, T["MIE"], T["NIUN"], "MIÉRCOLES", "pase a la espalda del cono")
    C.badge(b, t, T["JUE"], T["V25"], "JUEVES", "partidillo vs 11 conos")
    C.badge(b, t, T["V25"], T["COMO"], "25-0", "a los conos")
    C.toptitle(b, t, T["COMO"] + .2, T["SAB"], "ASÍ SE ENTRENA", "TODAVÍA")
    C.badge(b, t, T["SAB"], T["NOSABE"], "SÁBADO", "11:00 · el partido de verdad")
    C.badge(b, t, T["NOSABE"], T["GESTO"], "0-5", "al descanso")
    C.toptitle(b, t, T["GESTO"], T["LUNSIG"], "SABEN EL GESTO,", "NO DECIDIR")
    C.badge(b, t, T["LUNSIG"], T["DOS"], "LUNES", "siguiente · sin conos")
    C.badge(b, t, T["DOS"], T["PREG"], "2 vs 1", "si te cierra, pasa · si no, encara")
    if not (T["ANTES"] - .15 <= t < T["ANTES"] + 1.05) and t < T["END"]:
        C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Entrenas para ganar", "a conos o al rival?", "Te leo en comentarios")

def scene(t, img=None):
    base = img if img is not None else Image.open(os.path.join(FR, f"f{int(round(t * FPS)):05d}.jpg")).convert("RGB")
    lay = Image.new("RGBA", (W2, H2), (0, 0, 0, 0)); overlay(lay, t)
    bb = lay.getbbox()
    if bb:
        small = lay.resize((W, H), Image.LANCZOS); base = base.convert("RGBA"); base.alpha_composite(small); base = base.convert("RGB")
    return base

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        tmp = os.path.join(BUILD, "sheet3d"); render3d([tmp, "--times", ",".join(f"{x:.2f}" for x in ts)])
        ims = [scene(x, Image.open(os.path.join(tmp, f"t{x:.2f}.jpg")).convert("RGB")).resize((540, 960)) for x in ts]
        sh = Image.new("RGB", (540 * len(ims), 960)); [sh.paste(im, (540 * i, 0)) for i, im in enumerate(ims)]; sh.save(out, quality=85)
    else:
        if "--skip3d" not in sys.argv:
            import concurrent.futures as cf
            n = int(round(TOTAL * FPS)); half = n // 2
            with cf.ThreadPoolExecutor(2) as ex:
                list(ex.map(render3d, [[FR, "--range", "0", str(half)], [FR, "--range", str(half), str(n + 1)]]))
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T["ANTES"] - .1, T["SAB"] - .1, T["LUNSIG"] - .1, T["END"] - .1], hits=[.1, T["V25"], T["NOSABE"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "184-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
