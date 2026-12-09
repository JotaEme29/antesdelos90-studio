"""Míster Toni · «El padre que entrena desde la grada» (3D, voz clonada de Miguel). Enseñanza para padres: en el partido,
una sola voz da instrucciones (la del entrenador); dos voces confunden al jugador. Personajes inventados.
El 3D lo dibuja engine3d/ a partir de story3d.js; aquí van la voz, los rótulos y el montaje.
Base: queue/2026-12-04-mister-toni-niveles/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "¿Quién manda en el partido de tu hijo: el entrenador o la grada?",
    "Sábado. Toni le pide a Leo, su lateral, que se quede atrás.",
    "Desde la grada, su padre grita: ¡sube, sube!",
    "Leo se queda a mitad de camino.",
    "Ni sube ni defiende.",
    "Y por su espalda, gol del rival.",
    "El lunes, Toni no discute con el padre.",
    "Lo invita a ver el entrenamiento.",
    "Le enseña por qué ese día el lateral espera: si sube, nadie cubre su espalda.",
    "El sábado siguiente, el padre solo aplaude.",
    "Y Leo decide por sí mismo. Corta el balón.",
    "Dos voces confunden a un jugador.",
    "Una sola le deja pensar.",
    "¿Tú, desde la grada, animas o das instrucciones?",
]
KEYS = ["manda", "grada?", "atrás.", "¡sube,", "sube!", "mitad", "espalda,", "gol", "discute", "invita", "espera:", "nadie",
        "aplaude.", "mismo.", "Corta", "confunden", "sola", "pensar.", "animas", "instrucciones?"]
V = C.voice_clock(SCRIPT)
LAB = dict(SAB="Sábado. Toni le pide", GRITA="Desde la grada, su", MEDIO="Leo se queda a mitad", NI="Ni sube ni defiende",
           GOL="Y por su espalda", LUNES="El lunes, Toni no", INVITA="Lo invita a ver", ENSENA="Le enseña por qué",
           SIG="El sábado siguiente", DECIDE="Y Leo decide por", DOS="Dos voces confunden", UNA="Una sola le deja",
           PREG="¿Tú, desde la grada")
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
    C.toptitle(b, t, .15, T["SAB"], "¿QUIÉN MANDA: EL", "ENTRENADOR O LA GRADA?")
    C.badge(b, t, T["SAB"], T["GRITA"], "SÁBADO")
    C.badge(b, t, T["GRITA"], T["MEDIO"], "LA GRADA")
    C.badge(b, t, T["MEDIO"], T["LUNES"], "DOS VOCES")
    C.badge(b, t, T["LUNES"], T["SIG"], "EL LUNES")
    C.badge(b, t, T["SIG"], T["DOS"], "EL SÁBADO SIGUIENTE")
    C.toptitle(b, t, T["DOS"], T["PREG"], "UNA SOLA VOZ", "LE DEJA PENSAR")
    C.toptitle(b, t, T["PREG"], T["END"], "¿ANIMAS O DAS", "INSTRUCCIONES?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Animas o das", "instrucciones?", "Míster Toni · El sábado: todas las posiciones, explicadas")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("SAB", "LUNES", "SIG", "PREG")], hits=[T["GOL"] + 1.2])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "184-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
