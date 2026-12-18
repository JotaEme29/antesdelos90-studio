"""Míster Toni n.º 8 · «El crack que no pasa el balón» (3D, voz clonada de Miguel). Enseñanza para entrenadores, jugadores y
padres: no se le quita el regate al crack; se le enseña a mirar («si te salen dos, alguien está solo») con una pregunta y una
regla en el entrenamiento, y se pide a los demás que sigan desmarcándose. Personajes inventados (Bruno, el 10; vuelve Hugo).
Anunciado al final del n.º 7; cierre «Mañana, en Míster Toni…» (experimento 14–20 dic).
Base: queue/2026-12-18-mister-toni-descanso/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "Bruno, el diez, regatea a cualquiera.",
    "¿Le pides que pase o lo dejas jugar?",
    "Bruno recibe en el centro y se va de uno.",
    "Le salen dos más: el pivote y un central.",
    "Al salir los dos, la defensa se cierra y Hugo se queda solo por la izquierda.",
    "Levanta el brazo.",
    "Bruno no lo ve y la pierde.",
    "A la siguiente, Hugo ya no sube.",
    "Se queda atrás, quieto.",
    "Toni no lo castiga.",
    "Después del partido, le enseña la jugada en la pizarra.",
    "Y le hace dos preguntas: ¿cuántos te salieron?",
    "¿Y quién quedó libre?",
    "En el entrenamiento, cuatro contra cuatro.",
    "Una regla: si te sale uno, regatea.",
    "El gol vale uno.",
    "Si te salen dos, el gol vale doble cuando das el pase al libre.",
    "Y a los demás les pide que sigan desmarcándose, aunque no les llegue.",
    "Sábado.",
    "Bruno se va de uno.",
    "Le salen dos.",
    "Esta vez levanta la cabeza.",
    "Hugo, solo.",
    "Gol.",
    "Hugo corre a celebrarlo con Bruno.",
    "Toni, desde la banda, asiente.",
    "Alguna la sigue perdiendo.",
    "Pero ya mira.",
    "Regatear no es el problema.",
    "El problema es no mirar: si te salen dos, casi siempre hay alguien solo.",
    "Mañana, en Míster Toni: el primer día del nuevo en el equipo.",
    "¿Qué es peor en un equipo: el que no la suelta o el que nunca se atreve a regatear?",
]
KEYS = ["Bruno,", "diez,", "cualquiera.", "pase", "jugar?", "uno.", "dos", "pivote", "central.", "Hugo", "solo", "brazo.", "pierde.",
        "sube.", "quieto.", "castiga.", "pizarra.", "salieron?", "libre?", "cuatro", "uno,", "regatea.", "doble", "libre.",
        "desmarcándose,", "Sábado.", "cabeza.", "solo.", "Gol.", "asiente.", "perdiendo.", "mira.", "Regatear", "problema.",
        "mirar:", "solo.", "Mañana,", "nuevo", "peor", "suelta", "regatear?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Le pides que", RECIBE="Bruno recibe en", SALEN="Le salen dos más", HSOLO="Al salir los dos", BRAZO="Levanta el brazo",
           PIERDE="Bruno no lo ve", SIGUIENTE="A la siguiente", MIRANDO="Se queda atrás", NOCAST="Toni no lo castiga",
           PIZ="Después del partido", PREGS="Y le hace dos", LIBRE="¿Y quién quedó", ENTRENO="En el entrenamiento",
           REGLA1="Una regla: si", REGLA2="Si te salen dos, el gol", DEMAS="Y a los demás", SABADO="Sábado", SEVA="Bruno se va de uno",
           SALEN2="Le salen dos Esta", LEVANTA="Esta vez levanta", HSOLO2="Hugo, solo", GOL="Gol Hugo corre", CELEB="Hugo corre a celebrarlo",
           ASIENTE="Toni, desde la banda", PERDIENDO="Alguna la sigue", MIRA="Pero ya mira", LECCION="Regatear no es",
           NOMIRAR="El problema es no", SIG="Mañana, en Míster", PREG="¿Qué es peor en")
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
    C.toptitle(b, t, .15, T["RECIBE"], "EL CRACK QUE", "NO PASA EL BALÓN")
    C.namecard(b, t, T["RECIBE"] + .2, T["SALEN"], "BRUNO · EL 10", "regatea a cualquiera")
    C.badge(b, t, T["SALEN"] + .2, T["HSOLO"], "LE SALEN DOS")
    C.namecard(b, t, T["HSOLO"] + .2, T["PIERDE"], "HUGO · EL 3", "solo por la izquierda")
    C.badge(b, t, T["SIGUIENTE"], T["NOCAST"], "A LA SIGUIENTE…", "Hugo ya no sube")
    C.badge(b, t, T["NOCAST"], T["PIZ"], "TONI NO LO CASTIGA")
    if T["PREGS"] <= t < T["ENTRENO"]:
        C.checklist(b, t, [(T["PREGS"] + .3, "1. ¿Cuántos te salieron?"), (T["LIBRE"], "2. ¿Quién quedó libre?")], title="DOS PREGUNTAS", y=300, step=90)
    C.badge(b, t, T["ENTRENO"], T["REGLA1"], "ENTRENAMIENTO", "4 contra 4")
    if T["REGLA1"] <= t < T["SABADO"]:
        C.checklist(b, t, [(T["REGLA1"] + .3, "Te sale uno: regatea (vale 1)"), (T["REGLA2"] + .3, "Te salen dos: pase al libre"),
                           (T["REGLA2"] + 1.6, "Ese gol vale doble"), (T["DEMAS"] + .3, "Los demás: desmarcarse")], title="LA REGLA", y=300, step=90)
    C.badge(b, t, T["SABADO"], T["LEVANTA"], "SÁBADO", "la misma jugada")
    C.badge(b, t, T["LEVANTA"] + .1, T["GOL"], "LEVANTA LA CABEZA")
    C.flash(b, t, T["GOL"], "GOL", "pase de Bruno")
    C.badge(b, t, T["PERDIENDO"], T["LECCION"], "NO TODO CAMBIA", "pero ya mira")
    if T["LECCION"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["LECCION"] + .2, "Regatear no es el problema"), (T["NOMIRAR"] + .2, "Si te salen dos,"),
                           (T["NOMIRAR"] + 1.6, "casi siempre hay uno solo")], title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "EL PRIMER DÍA DEL NUEVO", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "¿QUÉ ES PEOR: NO SOLTARLA", "O NO ATREVERSE?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿No soltarla o no atreverse?", "Mañana: el nuevo", "Míster Toni · Lo que pasa antes de los 90")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("RECIBE", "SIGUIENTE", "PIZ", "ENTRENO", "SABADO", "SIG")], hits=[T["PIERDE"], T["GOL"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "443-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
