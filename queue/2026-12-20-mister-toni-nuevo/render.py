"""Míster Toni n.º 9 · «El primer día del nuevo» (3D, voz clonada de Miguel). Enseñanza para entrenadores, jugadores y padres:
al nuevo no se le integra con un discurso; se le integra con el balón (una regla que obliga a decir nombres y a que la toquen
todos, y parejas por puesto). Personajes inventados (Nico, el nuevo; vuelve Hugo, el 3). Anunciado al final del n.º 8.
Cierre: «Mañana, en Las posiciones: Hugo, el lateral» (el lunes no hay Toni; experimento 14–20 dic: anunciar lo siguiente).
Base: queue/2026-12-19-mister-toni-crack/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "Primer día de Nico en el equipo.",
    "Nadie le pasa el balón.",
    "¿Qué haces si eres el entrenador?",
    "Nico llega a mitad de temporada, de otra ciudad.",
    "Toni pide parejas para calentar.",
    "Las parejas ya están hechas.",
    "Nico se queda solo, con su balón.",
    "Después, un rondo: cinco pasan y dos, en medio, intentan robar.",
    "Nico la pide, pero el balón va siempre a los mismos.",
    "No es maldad.",
    "Es costumbre: se la pasan a quien conocen.",
    "Toni no da un discurso.",
    "Cambia la regla.",
    "Primero: al pedirla, dices tu nombre.",
    "Después: antes de pasar, dices el nombre del que la recibe.",
    "Si no lo dices, vas tú al medio.",
    "Y diez pases seguidos valen un punto, pero solo si la han tocado los cinco.",
    "Hugo se para.",
    "¿Cómo te llamas?",
    "Nico.",
    "¿Y tú?",
    "Hugo.",
    "A la siguiente: ¡Nico!",
    "Y se la pasa.",
    "No es un juego para romper el hielo.",
    "En el partido, decir un nombre es pedir el balón y avisar.",
    "Y Toni corrige su error: dejar las parejas libres.",
    "Al día siguiente, las parejas las hace él: lateral y extremo de la misma banda, juntos.",
    "Hugo y Nico.",
    "Hugo le explica: si yo subo por fuera, tú te metes por dentro.",
    "Al tercer día, nadie se lo pide: Hugo lo espera para calentar.",
    "Todavía no es uno más.",
    "Pero ya tiene con quién.",
    "Al nuevo no se le presenta.",
    "Se le pasa el balón.",
    "Mañana, en Las posiciones: Hugo, el lateral.",
    "Al nuevo, en su primer partido: ¿titular o suplente?",
]
KEYS = ["Nico", "Nadie", "entrenador?", "mitad", "parejas", "hechas.", "solo,", "rondo:", "mismos.", "maldad.", "costumbre:",
        "conocen.", "discurso.", "regla.", "nombre.", "nombre", "medio.", "diez", "cinco.", "¿Cómo", "¡Nico!", "hielo.",
        "avisar.", "error.", "lateral", "extremo", "fuera,", "dentro.", "tercer", "espera", "más.", "quién.", "presenta.",
        "balón.", "Hugo,", "lateral.", "¿titular", "suplente?"]
V = C.voice_clock(SCRIPT)
LAB = dict(LLEGA="Nico llega a mitad", PAREJAS="Toni pide parejas", HECHAS="Las parejas ya están", SOLO="Nico se queda solo",
           RONDO="Después, un rondo", PIDE="Nico la pide", MALDAD="No es maldad", COSTUMBRE="Es costumbre", DISC="Toni no da un",
           REGLA1="Primero: al pedirla", REGLA2="Después: antes de pasar", MEDIO="Si no lo dices", PUNTO="Y diez pases",
           PARA="Hugo se para", COMO="¿Cómo te llamas?", NICO1="Nico. ¿Y tú?", HUGO1="¿Y tú? Hugo.", SIGUI="A la siguiente: ¡Nico!",
           SEPASA="Y se la pasa. No es", HIELO="No es un juego", PARTIDO="En el partido, decir", ERROR="Y Toni corrige",
           DIASIG="Al día siguiente", HYN="Hugo y Nico. Hugo le", EXPLICA="Hugo le explica", DENTRO="tú te metes por",
           TERCER="Al tercer día", ESPERA="Hugo lo espera", TODAVIA="Todavía no es", CONQUIEN="Pero ya tiene",
           LECCION="Al nuevo no se", PASA="Se le pasa el", SIG="Mañana, en Las", PREG="Al nuevo, en su")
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
    C.toptitle(b, t, .15, T["LLEGA"], "PRIMER DÍA DEL NUEVO:", "NADIE SE LA PASA")
    C.namecard(b, t, T["LLEGA"] + .2, T["PAREJAS"], "NICO · EL NUEVO", "llega a mitad de temporada")
    C.badge(b, t, T["HECHAS"], T["RONDO"], "PAREJAS YA HECHAS", "y Nico, solo")
    C.badge(b, t, T["RONDO"] + .2, T["MALDAD"], "RONDO 5 CONTRA 2", "cinco pasan, dos roban")
    C.badge(b, t, T["MALDAD"], T["DISC"], "NO ES MALDAD", "es costumbre")
    C.badge(b, t, T["DISC"] + .1, T["REGLA1"], "NADA DE DISCURSOS", "cambia la regla")
    if T["REGLA1"] <= t < T["PARA"]:
        C.checklist(b, t, [(T["REGLA1"] + .3, "Al pedirla: tu nombre"), (T["REGLA2"] + .3, "Antes de pasar: su nombre"),
                           (T["MEDIO"] + .2, "Si no lo dices: al medio"), (T["PUNTO"] + .3, "Punto: si la tocan los 5")],
                    title="LA REGLA DE TONI", y=300, step=90)
    if T["COMO"] - .1 <= t < T["SIGUI"]:
        C.checklist(b, t, [(T["COMO"], "HUGO: ¿Cómo te llamas?"), (T["NICO1"], "NICO: Nico. ¿Y tú?"), (T["HUGO1"], "HUGO: Hugo.")],
                    title="EN EL RONDO", y=300, step=90)
    C.flash(b, t, T["SIGUI"] + .3, "¡NICO!", "y se la pasa")
    C.badge(b, t, T["PARTIDO"], T["ERROR"], "DECIR UN NOMBRE", "es pedir el balón y avisar")
    C.badge(b, t, T["ERROR"], T["DIASIG"], "EL ERROR ERA DE TONI", "dejar las parejas libres")
    C.badge(b, t, T["DIASIG"], T["EXPLICA"], "DÍA 2", "lateral y extremo, juntos")
    if T["EXPLICA"] <= t < T["TERCER"]:
        C.checklist(b, t, [(T["EXPLICA"] + .3, "Si yo subo por fuera,"), (T["DENTRO"], "tú te metes por dentro")],
                    title="HUGO LE EXPLICA", y=300, step=90)
    C.badge(b, t, T["TERCER"], T["TODAVIA"], "DÍA 3", "Hugo lo espera")
    C.badge(b, t, T["TODAVIA"], T["LECCION"], "NO ES UNO MÁS TODAVÍA", "pero ya tiene con quién")
    if T["LECCION"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["LECCION"] + .2, "Al nuevo no se le presenta."), (T["PASA"] + .1, "Se le pasa el balón.")],
                    title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "HUGO, EL LATERAL", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "AL NUEVO, SU PRIMER PARTIDO:", "¿TITULAR O SUPLENTE?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Titular o suplente?", "Mañana: Hugo, el lateral", "Míster Toni · Lo que pasa antes de los 90")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("LLEGA", "RONDO", "DISC", "DIASIG", "TERCER", "SIG")], hits=[T["SIGUI"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "127-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
