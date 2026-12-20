"""Míster Toni n.º 10 · «El padre que pide explicaciones a la salida del partido» (3D, voz clonada de Miguel).
Enseñanza para padres (y entrenadores): en caliente se discute; al día siguiente se habla. Los minutos se hablan con el
jugador delante, con día y hora, no a la salida. Toni no es un santo: nunca explicó a las familias cómo reparte los minutos.
Personajes inventados: vuelve Dani (el suplente del n.º 5, el 14) y su padre. Anuncia el siguiente Toni (el capitán, mié 23).
Base: queue/2026-12-20-mister-toni-nuevo/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "El padre de Dani espera a Toni junto al coche.",
    "¿Se le piden explicaciones al entrenador a la salida del partido?",
    "Sábado: ganan tres a uno.",
    "Dani solo juega los últimos diez minutos.",
    "A la salida, el padre se acerca.",
    "Dani va detrás, mirando al suelo.",
    "Otros padres miran.",
    "El padre: ¿diez minutos?",
    "Viene a todos los entrenamientos.",
    "Si no cuentas con él, dilo.",
    "No está enfadado con Toni.",
    "Está triste por su hijo.",
    "Toni empieza a explicarse: es que cuando pierde el balón...",
    "Y se para.",
    "Mira a Dani.",
    "Delante del chico y en caliente, de minutos no se habla.",
    "Toni le dice: entiendo que estás molesto.",
    "El lunes a las siete lo hablamos, con Dani.",
    "De vuelta a casa, silencio en el coche.",
    "Hasta que Dani habla: ya lo hablé yo con Toni.",
    "El padre no lo sabía.",
    "El lunes, antes de entrenar, habla Dani primero: Toni me pidió que, cuando pierda el balón, vaya a recuperarlo.",
    "Y lo estoy haciendo.",
    "Toni también admite su parte: nunca explicó a las familias cómo reparte los minutos.",
    "El padre escucha.",
    "Aun así, insiste: sigo pensando que merece más minutos.",
    "Toni responde: puede ser, pero lo decido yo.",
    "Te lo explico cuando quieras, pero no a la salida.",
    "El sábado siguiente, el padre solo saluda a Toni.",
    "Y a Dani le pregunta: ¿cómo te sentiste?",
    "En caliente se discute.",
    "En frío, se habla.",
    "Mañana, en Míster Toni: el capitán, ¿el mejor o el que une al grupo?",
    "Tu hijo juega poco: ¿hablas con el entrenador o con tu hijo?",
]
KEYS = ["Dani", "coche.", "explicaciones", "salida", "tres", "diez", "detrás,", "suelo.", "¿Diez", "dilo.", "enfadado", "triste",
        "explicarse:", "para.", "caliente,", "minutos", "molesto.", "lunes", "siete", "silencio", "Toni.", "sabía.", "primero:", "haciendo.",
        "recuperarlo.", "admite", "familias", "escucha.", "más", "insiste:", "yo.", "salida.", "saluda.", "sentiste?", "discute.",
        "habla.", "frío,", "capitán,", "mejor", "une", "entrenador", "hijo?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Se le piden", SAB="Sábado: ganan", ENTRA="Dani solo juega", SALIDA="A la salida, el padre se",
           DETRAS="Dani va detrás", OTROS="Otros padres miran", DIEZ="El padre: ¿diez", DILO="Si no cuentas", NOENF="No está enfadado",
           TRISTE="Está triste", EXPL="Toni empieza a", PARA="Y se para", MIRA="Mira a Dani", CAL="Delante del chico",
           ENTIENDO="Toni le dice", LUNES7="El lunes a las siete lo", COCHE="De vuelta a casa", HASTA="Hasta que Dani",
           NOSABIA="El padre no lo sabía", LUN="El lunes, antes de entrenar", PIERDO="Toni me pidió que",
           ADMITE="Toni también admite", ESCUCHA="El padre escucha", AUNASI="Aun así, insiste", PUEDE="Toni responde", DECIDO="pero lo decido yo",
           CUANDO="Te lo explico cuando", SABSIG="El sábado siguiente", COMO="Y a Dani le pregunta", LECCION="En caliente se discute",
           SIGDIA="En frío", SIG="Mañana, en Míster Toni", PREG="Tu hijo juega poco")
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
    C.toptitle(b, t, .15, T["SAB"], "TU HIJO JUGÓ 10 MINUTOS:", "¿PIDES EXPLICACIONES?")
    C.scoreboard(b, t, T["SAB"] + .1, T["SALIDA"], "TONI", "RIVAL", 3, 1, "FINAL")
    C.namecard(b, t, T["ENTRA"] + .2, T["SALIDA"], "DANI · EL 14", "entra en los últimos diez minutos")
    C.namecard(b, t, T["SALIDA"] + .2, T["DIEZ"], "EL PADRE DE DANI", "a la salida del partido")
    if T["DIEZ"] - .1 <= t < T["NOENF"]:
        C.checklist(b, t, [(T["DIEZ"], "«¿Diez minutos?»"), (T["DIEZ"] + .9, "«Viene a todos los entrenamientos»"),
                           (T["DILO"], "«Si no cuentas con él, dilo»")], title="EL PADRE", y=300, step=90)
    C.badge(b, t, T["NOENF"], T["EXPL"], "NO ESTÁ ENFADADO", "está triste por su hijo")
    C.badge(b, t, T["EXPL"] + .1, T["CAL"], "TONI SE EXPLICA…", "y se para")
    if T["CAL"] <= t < T["COCHE"]:
        C.checklist(b, t, [(T["CAL"] + .3, "En caliente, de minutos no"), (T["ENTIENDO"], "«Entiendo que estás molesto»"),
                           (T["LUNES7"], "Lunes, a las 7, con Dani")], title="LO QUE HACE TONI", y=300, step=90)
    C.badge(b, t, T["COCHE"], T["HASTA"], "DE VUELTA A CASA", "silencio en el coche")
    C.badge(b, t, T["HASTA"] + .3, T["LUN"], "«YA LO HABLÉ YO CON TONI»", "el padre no lo sabía")
    C.badge(b, t, T["LUN"], T["ADMITE"], "LUNES · HABLA DANI PRIMERO", "«al perder el balón, voy a recuperarlo»")
    C.badge(b, t, T["ADMITE"], T["ESCUCHA"], "LA PARTE DE TONI", "no explicó cómo reparte los minutos")
    if T["ESCUCHA"] <= t < T["SABSIG"]:
        C.checklist(b, t, [(T["AUNASI"], "PADRE: Merece más minutos."), (T["PUEDE"], "TONI: Puede ser. Decido yo."),
                           (T["CUANDO"], "TONI: No a la salida.")], title="NO SE PONEN DE ACUERDO", y=300, step=90)
    C.badge(b, t, T["SABSIG"], T["COMO"], "EL SÁBADO SIGUIENTE", "a Toni, solo un saludo")
    C.flash(b, t, T["COMO"] + .9, "¿CÓMO TE SENTISTE?", "a Dani, no al entrenador", size=84)
    if T["LECCION"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["LECCION"] + .1, "En caliente se discute."), (T["SIGDIA"], "En frío, se habla.")],
                    title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "EL CAPITÁN", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "TU HIJO JUEGA POCO:", "¿ENTRENADOR O HIJO?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Entrenador o hijo?", "Mañana: el capitán", "Míster Toni · Lo que pasa antes de los 90")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("SAB", "SALIDA", "COCHE", "LUN", "SABSIG", "SIG")], hits=[T["MIRA"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "135-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
