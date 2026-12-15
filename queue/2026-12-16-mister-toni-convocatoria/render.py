"""Míster Toni n.º 6 · «¿Cómo le dices a un chico que este sábado no juega?» (3D, voz clonada de Miguel). Enseñanza para
entrenadores y padres: la convocatoria se explica en persona antes de publicar la lista; el padre pregunta primero a su hijo.
Personajes inventados. Primer Toni con el cierre «El viernes, en Míster Toni…» (experimento 14–20 dic). El 3D lo dibuja
engine3d/ a partir de story3d.js; aquí, voz, rótulos y montaje.
Base: queue/2026-12-15-mister-toni-suplente/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "¿Cómo le dices a un chico que este sábado no juega?",
    "Toni tiene veinticinco jugadores.",
    "Cada semana, siete se quedan fuera.",
    "Lo fácil: mandar la lista al grupo y apagar el teléfono.",
    "Toni no lo hace.",
    "El viernes, antes de la lista, habla con los siete.",
    "Uno a uno, aparte.",
    "Hugo, quince años, se queda fuera por primera vez.",
    "Toni se lo dice mirándolo a los ojos: el motivo, qué tiene que mejorar y que lo espera el lunes.",
    "Esa noche, el padre de Hugo escribe: ¿por qué mi hijo no?",
    "Toni contesta: Hugo ya lo sabe.",
    "Pregúntele a él.",
    "Y si luego quiere hablar, aquí estoy.",
    "En casa, Hugo se lo cuenta.",
    "Y el lunes es el primero en llegar.",
    "Quedarse fuera duele.",
    "Enterarse por una lista duele el doble.",
    "Este viernes, en Míster Toni: perdiendo dos a cero al descanso.",
    "¿Gritar o una sola idea?",
    "¿La convocatoria se explica a cada jugador o basta con la lista?",
]
KEYS = ["no", "juega?", "veinticinco", "siete", "fuera.", "lista", "grupo", "no", "hace.", "siete.", "Uno", "aparte.", "Hugo,",
        "primera", "ojos:", "motivo,", "mejorar", "lunes.", "noche,", "no?", "sabe.", "él.", "hablar,", "cuenta.", "primero", "duele.", "lista", "doble.",
        "viernes,", "descanso.", "Gritar", "idea?", "explica", "lista?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PLANT="Toni tiene veinticinco", SIETE="Cada semana, siete", FACIL="Lo fácil: mandar", NOLO="Toni no lo hace",
           VIER="El viernes, antes de", UNO="Uno a uno, aparte", HUGO="Hugo, quince años", OJOS="Toni se lo dice",
           NOCHE="Esa noche, el padre", CONT="Toni contesta: Hugo", PREGU="Pregúntele a él", HABLAR="Y si luego quiere", CASA="En casa, Hugo",
           LUNES="Y el lunes es", DUELE="Quedarse fuera duele", LISTA="Enterarse por una lista", SIG="Este viernes, en Míster",
           GRITAR="¿Gritar o una", PREG="¿La convocatoria se")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 3.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.toptitle(b, t, .15, T["PLANT"], "¿CÓMO DECIRLE", "QUE NO JUEGA?")
    C.badge(b, t, T["PLANT"], T["SIETE"], "25 JUGADORES")
    C.badge(b, t, T["SIETE"], T["FACIL"], "7 FUERA")
    C.phonemsg(b, t, T["FACIL"] + .3, T["NOLO"], "Grupo del equipo", "Convocatoria del sábado", y=560)
    C.toptitle(b, t, T["NOLO"], T["VIER"], "TONI", "NO LO HACE")
    C.badge(b, t, T["VIER"], T["HUGO"], "VIERNES", "antes de la lista")
    C.namecard(b, t, T["HUGO"], T["NOCHE"], "HUGO", "15 años · 1.ª vez fuera")
    if T["OJOS"] <= t < T["NOCHE"]:
        C.checklist(b, t, [(T["OJOS"] + 1.4, "El motivo y qué mejorar"), (T["OJOS"] + 3.4, "Te espero el lunes")], title="EN PERSONA", y=300, step=90)
    C.phonemsg(b, t, T["NOCHE"] + .9, T["CASA"], "Padre de Hugo", "¿Por qué mi hijo no?", y=470)
    C.phonemsg(b, t, T["CONT"] + .2, T["CASA"], "Toni", "Hugo ya lo sabe.\nPregúntele a él.\nSi quiere, luego hablamos.", y=720)
    C.badge(b, t, T["CASA"], T["LUNES"], "EN CASA")
    C.badge(b, t, T["LUNES"], T["DUELE"], "LUNES", "el primero en llegar")
    if T["DUELE"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["DUELE"] + .3, "Entrenador: decirlo en persona"), (T["LISTA"], "Padre: preguntarle primero a su hijo")], title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "PERDIENDO 0-2", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "¿EXPLICARLA", "O SOLO LA LISTA?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Se explica o basta la lista?", "Este viernes: perdiendo 0-2", "Míster Toni · Lo que pasa antes de los 90")

def scene(t, img=None):
    base = img if img is not None else Image.open(os.path.join(FR, f"f{int(round(t * FPS)):05d}.jpg")).convert("RGB")
    lay = Image.new("RGBA", (W2, H2), (0, 0, 0, 0)); overlay(lay, t)
    if lay.getbbox():
        small = lay.resize((W, H), Image.LANCZOS); base = base.convert("RGBA"); base.alpha_composite(small); base = base.convert("RGB")
    return base

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        tmp = os.path.join(BUILD, "sheet3d"); render3d([tmp, "--times", ",".join(f"{x:.2f}" for x in ts)])
        ims = [scene(x, Image.open(os.path.join(tmp, f"t{x:.2f}.jpg")).convert("RGB")).resize((540, 960)) for x in ts]
        sh = Image.new("RGB", (540 * len(ims), 960)); [sh.paste(im, (540 * i, 0)) for i, im in enumerate(ims)]; sh.save(out, quality=85)
    elif "--times" in sys.argv:
        print(json.dumps({k: round(v, 2) for k, v in T.items()}), round(TOTAL, 1))
    else:
        if "--skip3d" not in sys.argv:
            import concurrent.futures as cf
            n = int(round(TOTAL * FPS)); half = n // 2
            with cf.ThreadPoolExecutor(2) as ex:
                list(ex.map(render3d, [[FR, "--range", "0", str(half)], [FR, "--range", str(half), str(n + 1)]]))
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("FACIL", "VIER", "NOCHE", "LUNES", "SIG")], hits=[T["NOLO"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "682-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
