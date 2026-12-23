"""Míster Toni n.º 11 · «El capitán: ¿el mejor o el que une al grupo?» (3D, voz clonada de Miguel).
Enseñanza para entrenadores: el brazalete no es un premio, es una tarea. Antes de elegir se explica qué hace un capitán;
votan los jugadores y el entrenador tiene la última palabra. Toni se equivoca primero (iba a dárselo a Bruno como premio).
Personajes inventados: Bruno (el 10, del n.º 8), Leo (el 4, central), Hugo (el 3). Anuncia Las posiciones Ep. 3 (Álex, el pivote, jue 24).
Base: queue/2026-12-22-mister-toni-salida/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "Bruno es el mejor del equipo.",
    "Leo casi no habla.",
    "¿A quién le das el brazalete de capitán?",
    "Toca elegir capitán para lo que queda de temporada.",
    "En la charla, Bruno se pone el brazalete, de broma.",
    "Todos se ríen.",
    "Nadie dice nada.",
    "Toni casi lo tiene decidido: Bruno.",
    "Desde que pasa más el balón, está mejorando.",
    "Y con el brazalete, piensa, se motivará del todo.",
    "Ese es su error: usar el brazalete como premio.",
    "El sábado les marcan un gol.",
    "Bruno abre los brazos y le reprocha el gol a Hugo.",
    "Leo recoge el balón y lo lleva al centro.",
    "Junta a tres compañeros y les dice: tranquilos, a lo nuestro.",
    "Toni lo ve desde el banco.",
    "El lunes, Toni no da ningún nombre.",
    "Antes de votar, explica qué hace un capitán.",
    "Habla con el árbitro sin protestar.",
    "Junta al equipo cuando va mal.",
    "Y se fija en el que está triste.",
    "Votan en papelitos: un nombre y por qué.",
    "Toni tiene la última palabra, pero no le hace falta.",
    "Sale Leo.",
    "Bruno se queda serio.",
    "A solas, Toni le dice: eres el mejor con el balón.",
    "Eso no cambia.",
    "El brazalete es otra cosa: cuidar a los demás.",
    "Bruno responde: entonces, ¿para qué me esfuerzo?",
    "Toni no tiene una respuesta perfecta.",
    "Le dice: para ser mejor jugador.",
    "Bruno se va sin contestar.",
    "El sábado, antes del partido, Leo no sabe qué decir.",
    "Mira a Bruno y le dice: Bruno, di tú algo.",
    "Bruno duda.",
    "Y dice: vamos, todos juntos.",
    "Leo acaba de hacer de capitán.",
    "El brazalete no es un premio.",
    "Es una tarea.",
    "Mañana, en Las posiciones: Álex, el pivote.",
    "Tu capitán: ¿Bruno o Leo?",
]
KEYS = ["Bruno", "mejor", "Leo", "habla.", "brazalete", "capitán?", "elegir", "broma.", "ríen.", "nada.", "decidido:", "mejorando.",
        "motivará", "error:", "premio.", "gol.", "reprocha", "recoge", "centro.", "tranquilos,", "nuestro.", "banco.", "ningún",
        "árbitro", "protestar.", "mal.", "triste.", "papelitos:", "última", "serio.", "solas,", "cambia.", "cuidar",
        "esfuerzo?", "perfecta:", "contestar.", "decir.", "algo.", "duda.", "juntos.", "capitán.", "tarea.", "Álex,", "pivote."]
V = C.voice_clock(SCRIPT)
LAB = dict(LEO="Leo casi no habla", PREGH="¿A quién le das", TOCA="Toca elegir", CORRO="En la charla, Bruno", RIEN="Todos se ríen",
           NADIE="Nadie dice nada", DECIDE="Toni casi lo tiene", MEJORA="Desde que pasa", PIENSA="Y con el brazalete",
           ERROR="Ese es su error", SAB="El sábado les marcan", REPROCHA="Bruno abre los brazos", RECOGE="Leo recoge el balón",
           JUNTA="Junta a tres", BANCO="Toni lo ve desde", LUN="El lunes, Toni", EXPLICA="Antes de votar", ARB="Habla con el árbitro",
           JUNTAEQ="Junta al equipo cuando", TRISTE="Y se fija", VOTAN="Votan en papelitos", ULTIMA="Toni tiene la última",
           SALE="Sale Leo", SERIO="Bruno se queda serio", SOLAS="A solas, Toni", NOCAMBIA="Eso no cambia", OTRA="El brazalete es otra",
           ESFUERZO="Bruno responde", RESP="Toni no tiene una", LEDICE="Le dice: para", SEVA="Bruno se va", SAB2="El sábado, antes del", MIRA="Mira a Bruno",
           DUDA="Bruno duda", DICE="Y dice: vamos", HACE="Leo acaba de", LECCION="El brazalete no es un premio", TAREA="Es una tarea",
           SIG="Mañana, en Las posiciones", PREG="Tu capitán")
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
    C.toptitle(b, t, .15, T["TOCA"], "EL CAPITÁN:", "¿EL MEJOR O EL QUE UNE?")
    C.namecard(b, t, .3, T["LEO"], "BRUNO · EL 10", "el mejor del equipo")
    C.namecard(b, t, T["LEO"] + .1, T["PREGH"], "LEO · EL 4", "casi no habla")
    C.badge(b, t, T["CORRO"] + .2, T["DECIDE"], "EL BRAZALETE, DE BROMA", "todos se ríen")
    if T["DECIDE"] <= t < T["ERROR"]:
        C.checklist(b, t, [(T["DECIDE"] + .2, "Casi decidido: Bruno"), (T["MEJORA"], "Pasa más el balón"),
                           (T["PIENSA"], "«Se motivará del todo»")], title="LO QUE PIENSA TONI", y=300, step=90)
    C.flash(b, t, T["ERROR"] + .5, "SU ERROR", "el brazalete como premio", size=110)
    C.badge(b, t, T["SAB"] + .1, T["REPROCHA"], "SÁBADO · 0-1", "les marcan un gol")
    C.badge(b, t, T["REPROCHA"] + .2, T["RECOGE"], "BRUNO", "le reprocha el gol a Hugo")
    C.badge(b, t, T["RECOGE"] + .1, T["JUNTA"], "LEO", "recoge el balón y lo lleva al centro")
    C.badge(b, t, T["JUNTA"] + .2, T["LUN"], "«TRANQUILOS, A LO NUESTRO»", "Leo, a tres compañeros")
    if T["EXPLICA"] <= t < T["VOTAN"]:
        C.checklist(b, t, [(T["ARB"], "Habla con el árbitro sin protestar"), (T["JUNTAEQ"], "Junta al equipo cuando va mal"),
                           (T["TRISTE"], "Se fija en el que está triste")], title="QUÉ HACE UN CAPITÁN", y=300, step=90)
    C.badge(b, t, T["VOTAN"] + .1, T["SALE"], "VOTAN: UN NOMBRE Y POR QUÉ", "Toni tiene la última palabra")
    C.badge(b, t, T["SALE"], T["SOLAS"], "CAPITÁN: LEO", "Bruno se queda serio")
    if T["SOLAS"] <= t < T["SAB2"]:
        C.checklist(b, t, [(T["SOLAS"] + .6, "TONI: El mejor con el balón."), (T["OTRA"], "TONI: Es cuidar a los demás."),
                           (T["ESFUERZO"], "BRUNO: ¿Para qué me esfuerzo?"), (T["LEDICE"], "TONI: Para ser mejor jugador.")],
                    title="A SOLAS", y=300, step=90)
    C.badge(b, t, T["SAB2"] + .1, T["DICE"], "EL SÁBADO, ANTES DEL PARTIDO", "«Bruno, di tú algo»")
    C.flash(b, t, T["DICE"] + .6, "«VAMOS, TODOS JUNTOS»", "Bruno", size=80)
    if T["LECCION"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["LECCION"] + .1, "El brazalete no es un premio."), (T["TAREA"], "Es una tarea.")],
                    title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "ÁLEX, EL PIVOTE", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "TU CAPITÁN:", "¿BRUNO O LEO?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Bruno o Leo?", "Mañana: Álex, el pivote", "Míster Toni · Lo que pasa antes de los 90")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("TOCA", "DECIDE", "SAB", "LUN", "SOLAS", "SAB2", "SIG")], hits=[T["ERROR"], T["SALE"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "738-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
