"""Míster Toni n.º 19 · «Falta el portero y nadie quiere ponerse: ¿a quién pones?» (3D motor v5: personas Rocketbox, capturas
reales, planos abiertos/de perfil/de espalda, sin boca que habla; voz clonada). Historia simple (Miguel, 28-12): una idea en una
frase («la portería no es un castigo para el que menos juega»), un conflicto (Bruno señala a Dani), un lugar (el campo), un salto
de tiempo (al partido) y tres personajes (Toni, Bruno y Dani).
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))


# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "Falta el portero. Y nadie quiere ponerse.",
    "¿A quién pones? Mira lo que hizo Toni.",
    "Antes del partido. Bruno señala a Dani: Que se ponga él. Casi no juega.",
    "Lo normal sería hacerle caso: a la portería, el que menos juega.",
    "Toni junta al equipo: Aquí nadie va a la portería de castigo.",
    "¿Quién quiere probar?",
    "Y Dani da un paso al frente.",
    "Toni añade una regla: Si a Dani le llega un tiro, antes fallamos todos.",
    "En el partido, Bruno regresa a defender como nunca.",
    "Y le quita el balón al delantero, justo antes de llegar a Dani.",
    "Pruébalo el sábado: si te falta portero, pregunta quién quiere. Nunca lo elijas de castigo.",
    "¿Y tú? ¿Alguna vez te pusieron de portero por ser el peor: sí o no?",
    "Sígueme: el lunes, Nico, el extremo del equipo de Toni.",
]
KEYS = ["portero.", "nadie", "ponerse.", "¿A", "pones?", "Toni.", "Bruno", "señala", "Dani:", "él.", "casi", "juega.",
        "normal", "caso:", "portería,", "menos", "junta", "nadie", "castigo.", "¿Quién", "probar?", "Dani", "paso", "frente.",
        "regla:", "tiro", "fallamos", "todos.", "partido,", "defender", "nunca.", "antes", "quita", "delantero,", "Pruébalo", "quién", "quiere.",
        "Nunca", "castigo.", "¿Y", "tú?", "peor:", "Sígueme:", "lunes,", "Nico,", "extremo"]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿A quién pones?", BRUNO="Antes del partido.", NORMAL="Lo normal sería", JUNTA="Toni junta al equipo", QUIEN="¿Quién quiere probar?",
           SIL="Y Dani", REGLA="Toni añade una regla", PART="En el partido, Bruno", QUITA="Y le quita el balón", PRUEBA="Pruébalo el sábado",
           PREG="¿Y tú?", SIG="Sígueme")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 2.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.toptitle(b, t, .1, T["BRUNO"], "FALTA EL PORTERO", "¿A QUIÉN PONES?", y=340)
    C.namecard(b, t, T["BRUNO"] + .6, T["NORMAL"], "BRUNO · EL 10", "señala a Dani, el 14", y=1150)
    C.badge(b, t, T["NORMAL"] + .1, T["JUNTA"], "LO NORMAL", "a la portería, el que menos juega")
    C.badge(b, t, T["JUNTA"] + .1, T["SIL"], "NADIE VA DE CASTIGO", "¿quién quiere probar?")
    C.badge(b, t, T["SIL"] + .6, T["REGLA"], "DANI, EL 14", "da un paso al frente")
    C.badge(b, t, T["REGLA"] + .1, T["PART"], "LA REGLA", "si le llega un tiro, antes fallamos todos")
    C.badge(b, t, T["PART"] + .1, T["QUITA"], "EN EL PARTIDO", "Bruno regresa a defender")
    C.flash(b, t, T["QUITA"] + 1.0, "¡RECUPERADA!", "antes de llegar a Dani", size=110)
    if T["PRUEBA"] <= t < T["PREG"]:
        C.checklist(b, t, [(T["PRUEBA"] + .3, "¿Te falta portero?"), (T["PRUEBA"] + 1.6, "Pregunta quién quiere."),
                           (T["PRUEBA"] + 3.4, "Nunca de castigo.")], title="PRUÉBALO EL SÁBADO", y=300, step=90)
    C.toptitle(b, t, T["PREG"], T["END"], "¿TE PUSIERON DE PORTERO", "POR SER EL PEOR?", y=340)
    C.nextep(b, t, T["SIG"] + .1, T["END"], "EL LUNES: NICO, EL EXTREMO", y=1120)
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Te pusieron de portero", "por ser el peor?", "Sí o no · el lunes, en Las posiciones: el extremo")

def scene(t, img=None):
    base = img if img is not None else Image.open(os.path.join(FR, f"f{int(round(t * FPS)):05d}.jpg")).convert("RGB")
    lay = Image.new("RGBA", (W2, H2), (0, 0, 0, 0)); overlay(lay, t)
    if lay.getbbox():
        small = lay.resize((W, H), Image.LANCZOS); base = base.convert("RGBA"); base.alpha_composite(small); base = base.convert("RGB")
    return base

if __name__ == "__main__":
    out = sys.argv[1]
    if "--times" in sys.argv: print(json.dumps({k: round(v, 2) for k, v in T.items()}), round(TOTAL, 1)); sys.exit()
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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("BRUNO", "NORMAL", "JUNTA", "REGLA", "PART", "PRUEBA", "SIG")], hits=[T["QUITA"] + 1.0])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "580-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
