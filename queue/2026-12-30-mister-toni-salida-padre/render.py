"""Míster Toni n.º 16 · «El padre que corrige a su hijo al salir del partido» (3D motor v5: personas Rocketbox, capturas reales,
planos abiertos/de perfil/de espalda, sin boca que habla; voz clonada de Miguel). Historia simple (Miguel, 28-12): una idea en una
frase («al salir del partido, una sola frase: me encanta verte jugar; lo demás, en el entrenamiento»), un conflicto (el padre de Hugo
le corrige nada más acabar), un lugar (la salida del campo), un salto de tiempo (el sábado siguiente) y tres personajes (Toni, Hugo
y su padre).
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
    "Pierden cero a dos y, antes de salir del campo, el padre de Hugo ya lo corrige.",
    "¿Lo corriges o te callas? Lo que hizo su entrenador, Toni, sorprendió a ese padre.",
    "¿Por qué no subiste? ¡Te lo dije cien veces! Hugo mira al suelo. No contesta.",
    "Casi todos lo hacemos en caliente.",
    "Toni aparta al padre, lejos de Hugo, y le dice:",
    "Al salir, una sola frase: me encanta verte jugar. Lo demás, déjamelo a mí.",
    "El sábado siguiente, Hugo falla un pase fácil.",
    "A la salida, su padre le pone la mano en el hombro y le dice la frase.",
    "Y Hugo, por primera vez, le cuenta el partido.",
    "Pruébalo el sábado: al salir, una sola frase, y deja que hable él.",
    "¿Y tú? ¿Corregir es cosa del padre o del entrenador?",
    "Sígueme: mañana, el mediapunta.",
]
KEYS = ["cero", "dos", "Hugo", "corrige.", "entrenador,", "¿Lo", "corriges", "callas?", "sorprendió", "¿Por", "subiste?", "¡Te", "cien", "suelo.",
        "contesta.", "Casi", "caliente.", "aparta", "lejos", "una", "sola", "frase:", "encanta", "verte", "jugar.", "déjamelo", "mí.",
        "siguiente,", "falla", "fácil.", "mano", "hombro", "frase.", "primera", "vez,", "cuenta", "partido.", "Pruébalo", "sábado:",
        "hable", "él.", "¿Y", "tú?", "Corregir", "padre", "entrenador?", "Sígueme:", "mañana,", "mediapunta."]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Lo corriges", GRITO="¿Por qué no subiste", CASI="Casi todos", TONI="Toni aparta", FRASE="Al salir, una sola",
           SIGUIENTE="El sábado siguiente", SALIDA2="A la salida, su padre", CUENTA="Y Hugo, por primera", PRUEBA="Pruébalo el sábado",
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
    C.toptitle(b, t, .1, T["CASI"], "PIERDEN 0-2", "Y SU PADRE YA LO CORRIGE")
    C.namecard(b, t, .3, T["PREGH"], "HUGO · EL 3", "y su padre, a la salida del campo")
    C.badge(b, t, T["CASI"] + .1, T["TONI"], "LO DE CASI TODOS", "corregir en caliente")
    C.badge(b, t, T["TONI"] + .1, T["FRASE"], "TONI · EL ENTRENADOR", "aparta al padre, lejos de Hugo")
    if T["FRASE"] <= t < T["SIGUIENTE"]:
        C.checklist(b, t, [(T["FRASE"] + .3, "Al salir: «Me encanta verte jugar»"), (T["FRASE"] + 3.4, "Lo demás, déjaselo al entrenador.")],
                    title="UNA SOLA FRASE", y=300, step=90)
    C.badge(b, t, T["SIGUIENTE"] + .1, T["SALIDA2"], "EL SÁBADO SIGUIENTE", "Hugo falla un pase fácil")
    C.badge(b, t, T["SALIDA2"] + .1, T["CUENTA"], "A LA SALIDA", "la mano en el hombro y la frase")
    C.flash(b, t, T["CUENTA"] + .3, "HUGO HABLA", "por primera vez le cuenta el partido", size=110)
    if T["PRUEBA"] <= t < T["PREG"]:
        C.checklist(b, t, [(T["PRUEBA"] + .3, "Al salir, una sola frase."), (T["PRUEBA"] + 2.6, "Y deja que hable él.")],
                    title="PRUÉBALO EL SÁBADO", y=300, step=90)
    C.toptitle(b, t, T["PREG"], T["END"], "¿CORRIGE EL PADRE", "O EL ENTRENADOR?")
    C.nextep(b, t, T["SIG"] + .1, T["END"], "MAÑANA: EL MEDIAPUNTA", y=1120)
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Corregir es cosa", "del padre o del entrenador?", "Elige bando · mañana, en Las posiciones: el mediapunta")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("CASI", "TONI", "SIGUIENTE", "SALIDA2", "PRUEBA", "SIG")], hits=[T["GRITO"], T["CUENTA"] + .3])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "801-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
