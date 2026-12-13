"""Míster Toni n.º 5 · «¿El entrenador tiene algo contra ti?» (3D, voz clonada de Miguel). Enseñanza para jugadores y
entrenadores: el suplente que no sabe qué le falta; el entrenador se lo dice en concreto y el jugador cambia. Personajes inventados. El 3D lo dibuja engine3d/ a partir de story3d.js; aquí, voz, rótulos y montaje.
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
    "¿El entrenador tiene algo contra ti?",
    "Eso piensa Dani, catorce años.",
    "Tres partidos seguidos de suplente.",
    "En casa lo dice claro: el entrenador no me quiere.",
    "El martes, Toni lo llama antes de entrenar.",
    "No le habla del partido.",
    "Le pregunta: ¿qué crees que te falta?",
    "Dani no sabe qué decir.",
    "Toni sí: cuando pierdes el balón, te quedas mirando.",
    "Esa semana, en cada ejercicio, Dani pierde balones.",
    "Pero ya no se para.",
    "Presiona en cuanto lo pierde.",
    "Sábado, minuto sesenta.",
    "Dani entra.",
    "Pierde un balón… y es el primero en ir a recuperarlo.",
    "Toni no tenía nada contra él.",
    "Pero tenía que habérselo dicho antes.",
    "Un jugador que sabe qué mejorar, mejora.",
    "Si un jugador no juega, ¿quién tiene que hablar primero: el entrenador o el jugador?",
]
KEYS = ["contra", "ti?", "Dani,", "suplente.", "quiere.", "martes,", "falta?", "decir.", "mirando.", "pierde", "para.", "Presiona",
        "sesenta.", "entra.", "primero", "recuperarlo.", "nada", "antes.", "mejorar,", "mejora.", "primero:", "entrenador", "jugador?"]
V = C.voice_clock(SCRIPT)
LAB = dict(DANI="Eso piensa Dani", BANCA="Tres partidos seguidos", CASA="En casa lo dice", MAR="El martes, Toni", PREG1="Le pregunta: ¿qué",
           NOSABE="Dani no sabe", MIRANDO="Toni sí: cuando", SEMANA="Esa semana, en", NOPARA="Pero ya no se", PRESIONA="Presiona en cuanto",
           SAB="Sábado, minuto sesenta", ENTRA="Dani entra.", PIERDE="Pierde un balón", NADA="Toni no tenía nada", ANTES="Pero tenía que",
           MEJORA="Un jugador que sabe", PREG="Si un jugador no")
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
    C.toptitle(b, t, .15, T["BANCA"], "¿EL ENTRENADOR", "TIENE ALGO CONTRA TI?")
    C.namecard(b, t, T["DANI"], T["CASA"], "DANI", "14 años · suplente")
    C.badge(b, t, T["BANCA"], T["CASA"], "3 PARTIDOS", "de suplente")
    C.badge(b, t, T["CASA"], T["MAR"], "EN CASA")
    C.badge(b, t, T["MAR"], T["PREG1"], "MARTES", "antes de entrenar")
    C.toptitle(b, t, T["PREG1"], T["MIRANDO"], "¿QUÉ CREES", "QUE TE FALTA?")
    C.toptitle(b, t, T["MIRANDO"], T["SEMANA"], "PIERDE EL BALÓN…", "Y SE QUEDA MIRANDO")
    C.badge(b, t, T["SEMANA"], T["PRESIONA"], "TODA LA SEMANA")
    C.toptitle(b, t, T["PRESIONA"], T["SAB"], "PIERDE…", "Y PRESIONA")
    C.badge(b, t, T["SAB"], T["NADA"], "SÁBADO · MIN. 60")
    if T["NADA"] <= t < T["PREG"]:
        C.checklist(b, t, [(T["ANTES"], "Entrenador: decirlo antes"), (T["MEJORA"], "Jugador: preguntar")], title="LA LECCIÓN", y=300, step=90)
    C.toptitle(b, t, T["PREG"], T["END"], "¿QUIÉN HABLA", "PRIMERO?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Quién habla primero?", "¿Entrenador o jugador?", "Míster Toni · Lo que pasa antes de los 90")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("CASA", "MAR", "SEMANA", "SAB", "NADA")], hits=[T["PIERDE"] + 3.2])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "282-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
