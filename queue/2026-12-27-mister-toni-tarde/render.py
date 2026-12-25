"""Míster Toni n.º 14 · «El que llega siempre tarde: ¿castigo o conversación?» (3D, voz clonada de Miguel).
Enseñanza para entrenadores (y padres): antes de castigar, pregunta por qué. Marcos (el 8, interior izquierdo, personaje nuevo
que protagoniza mañana Las posiciones Ep. 4) llega tarde por tercera semana; Bruno presiona («si llego tarde yo, no juego»);
Toni tiene el castigo en la boca y se frena: no pregunta delante de todos, lo manda calentar y entrar en la siguiente pausa;
aparte, el motivo (va por su hermana a la escuela); llama a la madre («¿cómo lo hacemos?»); la norma no cambia (se avisa antes),
cambia el camino (el padre de Hugo lo trae los martes). Contraste: Bruno llega tarde sin motivo y calienta solo, igual que todos.
Variante del formato (especialista, encargo A, 25-12): esta vez Toni no se equivoca; frena un impulso. Base: el n.º 13.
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
    "Marcos llega tarde por tercera semana seguida.",
    "¿Castigo o conversación?",
    "Martes. Llevamos quince minutos de entrenamiento.",
    "El rondo ya empezó y Marcos entra corriendo, con la mochila.",
    "Bruno lo dice en voz alta: si llego tarde yo, no juego.",
    "Toni ya tiene el castigo en la boca: el sábado no juegas.",
    "Pero se frena. No sabe por qué llega tarde.",
    "Y eso no se pregunta delante de todos.",
    "Solo le dice: calienta cinco minutos y entra en la siguiente pausa.",
    "Al terminar, aparte: ¿qué pasa los martes?",
    "Marcos recoge a su hermana en la escuela y la cuida hasta que su madre llega a casa.",
    "Y el autobús no llega antes.",
    "Esa noche, Toni llama a la madre: ¿cómo lo hacemos?",
    "La norma no cambia: si vas a llegar tarde, se avisa antes.",
    "Lo que cambia es el camino: las familias se ponen de acuerdo y, los martes, el padre de Hugo lo recoge en casa en cuanto llega su madre.",
    "Jueves. Bruno llega diez minutos tarde, sin avisar.",
    "¿Qué pasó? Me quedé dormido.",
    "Calienta solo y entra en la siguiente pausa. Igual que Marcos. Preguntar no es perdonar.",
    "El martes siguiente, Marcos está en el rondo desde el primer minuto.",
    "Antes de castigar, pregunta por qué.",
    "¿Tú qué harías: castigo o conversación?",
    "Mañana, en Las posiciones: Marcos, el interior.",
]
KEYS = ["Marcos", "tarde", "tercera", "¿Castigo", "conversación?", "quince", "minutos", "corriendo,", "Bruno", "no", "juego.", "castigo",
        "juegas.", "frena.", "por", "qué", "delante", "todos.", "calienta", "pausa.", "aparte:", "martes?", "hermana", "escuela", "autobús",
        "madre:", "¿cómo", "hacemos?", "norma", "cambia:", "avisa", "antes.", "camino:", "Hugo", "Jueves.", "avisar.", "dormido.", "Igual", "perdonar.",
        "siguiente,", "primer", "castigar,", "pregunta", "Mañana,", "interior."]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Castigo o conversación?", MART="Martes. Llevamos", ENTRA="El rondo ya empezó", BRUNO="Bruno lo dice",
           CASTIGO="Toni ya tiene", FRENA="Pero se frena", DELANTE="Y eso no se pregunta", CALIENTA="Solo le dice", APARTE="Al terminar, aparte",
           HERMANA="Marcos recoge a su hermana", BUS="Y el autobús", NOCHE="Esa noche", NORMA="La norma no cambia", CAMINO="Lo que cambia es el camino",
           JUEVES="Jueves. Bruno", QUE="¿Qué pasó?", CAL2="Calienta solo", MARTES2="El martes siguiente", LECCION="Antes de castigar",
           PREG="¿Tú qué harías", SIG="Mañana, en Las posiciones")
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
    C.toptitle(b, t, .15, T["MART"], "LLEGA TARDE POR", "TERCERA SEMANA SEGUIDA")
    C.namecard(b, t, .3, T["PREGH"] + .3, "MARCOS · EL 8", "interior izquierdo del equipo de Toni")
    C.badge(b, t, T["MART"] + .1, T["BRUNO"], "MARTES · MINUTO 15", "el rondo ya empezó")
    C.badge(b, t, T["BRUNO"] + .1, T["CASTIGO"], "BRUNO", "«Si llego tarde yo, no juego»")
    C.badge(b, t, T["CASTIGO"] + .1, T["FRENA"], "LO FÁCIL", "«El sábado no juegas»")
    C.flash(b, t, T["FRENA"] + .5, "TONI SE FRENA", "no sabe por qué llega tarde", size=100)
    C.badge(b, t, T["CALIENTA"] + .1, T["APARTE"], "SIN PREGUNTAR DELANTE DE TODOS", "calienta 5 minutos y entra")
    C.badge(b, t, T["APARTE"] + .1, T["HERMANA"], "AL TERMINAR, APARTE", "«¿Qué pasa los martes?»")
    C.badge(b, t, T["HERMANA"] + .1, T["NOCHE"], "LOS MARTES", "recoge a su hermana y la cuida")
    C.badge(b, t, T["NOCHE"] + .1, T["NORMA"], "TONI LLAMA A LA MADRE", "«¿Cómo lo hacemos?»")
    if T["NORMA"] <= t < T["JUEVES"]:
        C.checklist(b, t, [(T["NORMA"] + .1, "La norma no cambia: se avisa antes."), (T["CAMINO"] + .1, "Cambia el camino: lo recoge el padre de Hugo.")],
                    title="LO QUE HACE TONI", y=300, step=90)
    C.badge(b, t, T["JUEVES"] + .1, T["CAL2"], "JUEVES · BRUNO", "tarde y sin avisar: «me quedé dormido»")
    C.badge(b, t, T["CAL2"] + .1, T["MARTES2"], "IGUAL QUE MARCOS", "preguntar no es perdonar")
    C.badge(b, t, T["MARTES2"] + .1, T["LECCION"], "EL MARTES SIGUIENTE", "Marcos, en el rondo desde el minuto 1")
    if T["LECCION"] <= t < T["PREG"]:
        C.checklist(b, t, [(T["LECCION"] + .1, "Antes de castigar,"), (T["LECCION"] + .8, "pregunta por qué.")], title="LA LECCIÓN", y=300, step=90)
    C.toptitle(b, t, T["PREG"], T["END"], "¿CASTIGO O", "CONVERSACIÓN?")
    C.nextep(b, t, T["SIG"] + .1, T["END"], "MARCOS, EL INTERIOR", y=1120)
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Castigo o conversación?", "Una palabra.", "Mañana, en Las posiciones: Marcos, el interior")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("MART", "APARTE", "NOCHE", "NORMA", "JUEVES", "MARTES2", "SIG")], hits=[T["FRENA"] + .5, T["LECCION"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "552-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
