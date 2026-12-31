"""Míster Toni n.º 17 · «Después del 0-6: ¿a correr o con balón?» (3D motor v5: personas Rocketbox, capturas reales, planos
abiertos/de perfil/de espalda, sin boca que habla; voz clonada de Miguel). Historia simple (Miguel, 28-12): una idea en una frase
(«después de una goleada, no castigues corriendo: entrena con balón lo que falló»), un conflicto (el primer entrenamiento tras el
0-6), un lugar (el campo), un salto de tiempo (el sábado siguiente) y dos personajes con nombre (Toni y Bruno).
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
    "Pierden cero a seis. Lunes, primer entrenamiento.",
    "¿Los pones a correr o entrenas con balón? Mira lo que hizo Toni.",
    "Bruno llega el primero: Míster, ¿cuántas vueltas?",
    "Lo normal: diez vueltas y gritos.",
    "Toni los espera con un balón:",
    "El sábado perdimos por una sola cosa. Hoy la arreglamos.",
    "Perdían el balón arriba y todos volvían caminando.",
    "Un pase del rival y contraataque.",
    "Seis contra seis.",
    "Si pierden el balón, los tres más cerca presionan cinco segundos.",
    "Si recuperan y marcan, el gol vale doble.",
    "El sábado siguiente, Bruno pierde el balón arriba.",
    "Él y los dos más cerca presionan. Y lo recuperan.",
    "Pruébalo el sábado: después de una goleada, entrena con balón el error que más goles costó.",
    "¿Y tú? Después de un cero a seis, ¿vueltas de castigo: sí o no?",
    "Sígueme: el lunes, qué hace el extremo.",
]
KEYS = ["cero", "seis.", "Lunes,", "correr", "balón?", "Mira", "Toni.", "Bruno", "primero:", "¿cuántas", "vueltas?", "normal:", "diez", "gritos.",
        "espera", "balón:", "una", "sola", "cosa.", "arreglamos.", "Perdían", "arriba", "volvían", "caminando.", "rival", "contraataque.",
        "Seis", "tres", "presionan", "cinco", "segundos.", "marcan,", "doble.", "siguiente,", "Bruno", "dos", "presionan.", "recuperan.",
        "Pruébalo", "sábado:", "goleada,", "error", "goles", "¿Y", "tú?", "castigo:", "Sígueme:", "lunes,", "extremo."]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Los pones", BRUNO="Bruno llega", CASI="Lo normal:", TONI="Toni los espera", SOLA="El sábado perdimos",
           PERDIAN="Perdían el balón", CONTRA="Un pase del rival", SEIS="Seis contra seis", REGLA="Si pierden el balón", DOBLE="Si recuperan,",
           SIGUIENTE="El sábado siguiente", RECUP="Él y los dos", PRUEBA="Pruébalo el sábado", PREG="¿Y tú?", SIG="Sígueme")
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
    C.toptitle(b, t, .1, T["BRUNO"], "PIERDEN 0-6", "¿A CORRER O CON BALÓN?")
    C.namecard(b, t, T["BRUNO"] + .1, T["CASI"], "BRUNO · EL 10", "llega el primero al entrenamiento", y=1150)
    C.badge(b, t, T["CASI"] + .1, T["TONI"], "LO NORMAL", "diez vueltas y gritos")
    C.badge(b, t, T["TONI"] + .1, T["PERDIAN"], "TONI · EL ENTRENADOR", "un balón, no vueltas")
    C.badge(b, t, T["PERDIAN"] + .1, T["SEIS"], "EL ERROR DEL 0-6", "pierden el balón arriba y caminan")
    if T["SEIS"] <= t < T["SIGUIENTE"]:
        C.checklist(b, t, [(T["SEIS"] + .2, "Seis contra seis"), (T["REGLA"] + .2, "Al perderlo: los 3 más cerca presionan 5 s"),
                           (T["DOBLE"] + .2, "Si recuperan y marcan: gol doble")], title="LA TAREA", y=300, step=90)
    C.badge(b, t, T["SIGUIENTE"] + .1, T["RECUP"], "EL SÁBADO SIGUIENTE", "Bruno pierde el balón arriba")
    C.flash(b, t, T["RECUP"] + .9, "¡RECUPERADO!", "él y los dos más cerca, a la vez", size=110)
    if T["PRUEBA"] <= t < T["PREG"]:
        C.checklist(b, t, [(T["PRUEBA"] + .3, "Después de una goleada…"), (T["PRUEBA"] + 2.4, "entrena con balón el error"),
                           (T["PRUEBA"] + 3.8, "que más goles costó.")], title="PRUÉBALO EL SÁBADO", y=300, step=90)
    C.toptitle(b, t, T["PREG"], T["END"], "DESPUÉS DE UN 0-6,", "¿VUELTAS DE CASTIGO: SÍ O NO?")
    C.nextep(b, t, T["SIG"] + .1, T["END"], "EL LUNES: EL EXTREMO", y=1120)
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "Después de un 0-6,", "¿vueltas de castigo: sí o no?", "Elige bando · el lunes, en Las posiciones: el extremo")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("CASI", "TONI", "PERDIAN", "SEIS", "SIGUIENTE", "PRUEBA", "SIG")], hits=[T["CONTRA"], T["RECUP"] + .9])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "644-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
