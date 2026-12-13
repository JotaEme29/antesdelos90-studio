"""Míster Toni · «¿Cuántas horas trabaja el entrenador de tu hijo?» (3D, voz clonada de Miguel). Enseñanza para padres:
lo que se ve (entrenamiento y partido) es una parte; la semana del entrenador es todo lo que pasa antes de los 90.
Idea de Miguel (13-12). Personaje inventado. El 3D lo dibuja engine3d/ a partir de story3d.js; aquí, voz, rótulos y montaje.
Base: queue/2026-12-09-mister-toni-grada/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "¿Cuántas horas trabaja el entrenador de tu hijo?",
    "Muchos padres creen que son dos entrenamientos y un partido.",
    "Martes, doce menos veinte de la noche.",
    "Toni sigue delante de la pantalla.",
    "Prepara la sesión del miércoles: tres tareas, quién va con quién, dónde va cada cono.",
    "Miércoles. Llega antes que nadie.",
    "Charla de cinco minutos.",
    "Después apunta quién faltó y por qué.",
    "Viernes por la noche. Hace la convocatoria.",
    "Le cuesta más que cualquier sesión: alguno se queda fuera.",
    "Sábado. Una hora antes, monta el campo.",
    "Habla con el jugador que hoy no juega.",
    "Luego, el partido.",
    "Domingo. Le escribe un padre: ¿por qué mi hijo no fue titular?",
    "Lo que ves es el entrenamiento y el partido.",
    "Lo que no ves es todo lo que pasa antes de los noventa.",
    "¿Cuántas horas crees tú que le dedica el entrenador de tu hijo?",
]
KEYS = ["horas", "hijo?", "creen", "doce", "veinte", "pantalla.", "sesión", "tareas,", "antes", "nadie.", "charla", "faltó",
        "convocatoria.", "cuesta", "fuera.", "hora", "monta", "no", "juega.", "partido.", "domingo.", "titular?", "ves", "noventa.", "dedica"]
V = C.voice_clock(SCRIPT)
LAB = dict(PADRES="Muchos padres creen", MAR="Martes, doce menos", PANT="Toni sigue delante", PREP="Prepara la sesión del",
           MIE="Miércoles. Llega antes", CHARLA="Charla de cinco", APUNTA="Después apunta quién", VIE="Viernes por la noche",
           CUESTA="Le cuesta más", SAB="Sábado. Una hora", HABLA="Habla con el jugador", PARTIDO="Luego, el partido",
           DOM="Domingo. Le escribe", MSG="¿por qué mi hijo", VES="Lo que ves es", NOVES="Lo que no ves", PREG="¿Cuántas horas crees")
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
    C.toptitle(b, t, .15, T["MAR"], "¿CUÁNTAS HORAS", "TRABAJA UN ENTRENADOR?")
    C.badge(b, t, T["MAR"], T["MIE"], "MARTES · 23:40", "prepara la sesión")
    C.badge(b, t, T["MIE"], T["VIE"], "MIÉRCOLES", "llega el primero")
    C.badge(b, t, T["VIE"], T["SAB"], "VIERNES · NOCHE", "la convocatoria")
    C.badge(b, t, T["SAB"], T["DOM"], "SÁBADO · 1 H ANTES", "día de partido")
    C.badge(b, t, T["DOM"], T["VES"], "DOMINGO")
    C.phonemsg(b, t, T["MSG"] - .2, T["VES"], "Mensaje de un padre", "¿Por qué mi hijo no fue titular?")
    C.toptitle(b, t, T["VES"], T["NOVES"], "LO QUE VES:", "ENTRENAR Y JUGAR")
    if T["NOVES"] <= t < T["END"]:
        s = T["NOVES"]; C.checklist(b, t, [(s + .3, "Preparar la sesión"), (s + .8, "Llegar el primero"), (s + 1.3, "Apuntar quién faltó"),
                                          (s + 1.8, "La convocatoria"), (s + 2.3, "Hablar con el que no juega"), (s + 2.8, "Los mensajes")],
                                    title="LO QUE NO VES", y=300, step=90)
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Cuántas horas le", "dedica el de tu hijo?", "Míster Toni · Lo que pasa antes de los 90")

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
    else:
        if "--skip3d" not in sys.argv:
            import concurrent.futures as cf
            n = int(round(TOTAL * FPS)); half = n // 2
            with cf.ThreadPoolExecutor(2) as ex:
                list(ex.map(render3d, [[FR, "--range", "0", str(half)], [FR, "--range", str(half), str(n + 1)]]))
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("MAR", "MIE", "VIE", "SAB", "DOM", "NOVES")], hits=[T["MSG"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "135-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
