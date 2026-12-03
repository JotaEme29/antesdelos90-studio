"""Míster Toni · «Cada nivel de entrenador de fútbol base» (3D, voz clonada de Miguel, formato POV por niveles).
Referencia de Miguel (03-12): «POV: Cada Nivel de Entrenador de Fútbol» (MUNDO POV, ~medio millón de vistas).
Cinco entrenadores en fila (gancho), una escena por nivel y vuelta a la fila con la pregunta.
El 3D lo dibuja engine3d/ a partir de story3d.js; aquí van la voz, los rótulos y el montaje.
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]    (VOICE_DIR=build/<slug> para la voz)"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "¿En qué nivel está tu entrenador?",
    "Nivel uno: el padre que se quedó con el equipo.",
    "¡Todos a por el balón!",
    "Nivel dos: el de los conos.",
    "Una hora de vueltas… y ni un balón.",
    "Nivel tres: el de la pizarra.",
    "Un cuatro, tres, tres… a niños de ocho años.",
    "Nivel cuatro: el que grita desde la banda.",
    "Toda la segunda parte.",
    "Nadie le oye.",
    "Nivel cinco: Toni.",
    "Balón, rival y una decisión en cada tarea.",
    "El sábado ni grita: sus jugadores ya saben qué hacer.",
    "Porque el partido se gana antes de los noventa.",
    "¿Y el tuyo, en qué nivel está?",
]
KEYS = ["nivel", "entrenador?", "padre", "balón!", "conos.", "vueltas…", "ni", "pizarra.", "ocho", "grita", "Nadie", "Toni.", "decisión",
        "grita:", "saben", "antes", "noventa.", "tuyo,"]
V = C.voice_clock(SCRIPT)
LAB = dict(N1="Nivel uno", TODOS="¡Todos a por", N2="Nivel dos", VUELTAS="Una hora de vueltas", N3="Nivel tres", CUATRO="Un cuatro, tres",
           N4="Nivel cuatro", TODA="Toda la segunda", NADIE="Nadie le oye", N5="Nivel cinco", BALON="Balón, rival y",
           SAB="El sábado ni grita", PORQUE="Porque el partido", PREG="¿Y el tuyo")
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
    C.toptitle(b, t, .15, T["N1"], "¿EN QUÉ NIVEL", "ESTÁ TU MÍSTER?")
    C.badge(b, t, T["N1"], T["N2"], "NIVEL 1", "el padre voluntario")
    C.badge(b, t, T["N2"], T["N3"], "NIVEL 2", "el de los conos")
    C.badge(b, t, T["N3"], T["N4"], "NIVEL 3", "el de la pizarra")
    C.badge(b, t, T["N4"], T["N5"], "NIVEL 4", "el que grita")
    C.badge(b, t, T["N5"], T["SAB"], "NIVEL 5", "Toni")
    C.namecard(b, t, T["BALON"], T["SAB"], "BALÓN · RIVAL · DECISIÓN", "en cada tarea")
    C.badge(b, t, T["SAB"], T["PORQUE"], "SÁBADO", "ni grita")
    C.toptitle(b, t, T["PORQUE"], T["PREG"], "SE GANA ANTES", "DE LOS 90")
    C.toptitle(b, t, T["PREG"], T["END"], "¿Y EL TUYO,", "EN QUÉ NIVEL?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿En qué nivel", "está el tuyo?", "Te leo en comentarios")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("N1", "N2", "N3", "N4", "N5", "SAB", "PREG")], hits=[T["NADIE"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "148-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
