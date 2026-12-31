"""Explicado por un entrenador · N.º 5 · ¿Por qué te quedas congelado en el uno contra uno? (segundo Short diario, 14:00 Madrid;
45–75 s; «¿Por qué…? Te lo explico»; 3D motor v3 y movimiento fluido v3.1; voz clonada).
Anunciado en el «Sígueme» del n.º 4. Sin datos que comprobar: concepto de entrenador (encargo A del especialista, 31-12).
Los jugadores reales (Lamine, Vinícius, Dembélé) solo salen en la pregunta de bando, como opinión.
Tres claves: 1) recibir parado y sin mirar → mirar antes y primer control al espacio libre; 2) esperar al defensor con la cabeza baja →
conducir hacia él, cabeza arriba, y a dos metros cambio de ritmo por el lado de su pie adelantado; 3) decidir tarde por miedo a perderla
(si cada pérdida se castiga, frenas) → llevar una idea antes de recibir y, si la pierde, volver a intentarlo.
Tarea: pasillo de 10 × 15 m con dos porterías pequeñas; el defensor pasa y sale; 5 s para marcar; perderla no resta; si no lo
intenta, punto para el defensor.
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...] [--times]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "¿Por qué te quedas congelado en el uno contra uno?",
    "Te lo explico.",
    "Tres claves. Y la tercera casi nadie la mira.",
    "Uno: recibes parado y sin mirar.",
    "Cuando llega el balón, el defensor ya está encima.",
    "Mira antes y orienta el primer control al espacio libre.",
    "Dos: esperas al defensor con la cabeza baja.",
    "Así decide él.",
    "Conduce hacia él, cabeza arriba.",
    "A dos metros, cambio de ritmo por el lado de su pie adelantado.",
    "Tres: decides tarde porque tienes miedo a perderla.",
    "Si cada pérdida se castiga, frenas.",
    "Y frenando, ya no hay jugada.",
    "Lleva una idea antes de recibir. Y si la pierdes, vuelve a intentarlo.",
    "¿Cómo se entrena?",
    "Pasillo de diez por quince metros, con dos porterías pequeñas en el mismo fondo.",
    "El defensor, desde ese fondo, le pasa al atacante y sale a defender.",
    "Cinco segundos para marcar.",
    "Perderla no resta.",
    "Si no lo intenta, punto para el defensor.",
    "Mándaselo a quien se queda congelado.",
    "Sígueme: el domingo, por qué tu hijo no juega.",
    "¿Quién gana más uno contra uno?",
    "¿Lamine, Vinícius o Dembélé?",
    "Elige uno en comentarios.",
]
KEYS = ["congelado", "explico.", "claves.", "tercera", "Uno:", "parado", "mirar.", "encima.", "Mira", "antes", "libre.",
        "Dos:", "cabeza", "baja.", "decide", "él.", "Conduce", "arriba.", "metros,", "ritmo", "adelantado.", "Tres:", "tarde", "miedo",
        "castiga,", "frenas.", "frenando,", "jugada.", "idea", "intentarlo.", "entrena?", "Pasillo", "diez", "quince,", "porterías",
        "pasa", "sale", "Cinco", "segundos", "resta.", "intenta,", "punto", "Mándaselo", "congelado.", "Sígueme:", "domingo,", "juega.",
        "Lamine,", "Dembélé?", "comentarios."]
V = C.voice_clock(SCRIPT)
LAB = dict(EXPL="Te lo explico.", PROM="Tres claves.", UNO="Uno: recibes", LLEGA="Cuando llega el balón", MIRA="Mira antes y",
           DOS="Dos: esperas", DECIDE="Así decide él.", CONDUCE="Conduce hacia él", METRO="A dos metros", TRES="Tres: decides tarde",
           CASTIGA="Si cada pérdida", FRENA="Y frenando", LLEVA="Lleva una idea", ENT="¿Cómo se entrena?", PAS="Pasillo de diez",
           DEFP="El defensor, desde", CINCO="Cinco segundos", RESTA="Perderla no resta.", NOINT="Si no lo intenta",
           GUARDA="Mándaselo a quien", SIG="Sígueme: el domingo", PREG="¿Quién gana más", NOMB="¿Lamine, Vinícius", COM="Elige uno")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["UNO"], "MIRA ANTES"), (T["DOS"], "CABEZA ARRIBA"), (T["TRES"], "SIN MIEDO"), (T["ENT"], "SE ENTRENA")]
ESP = ((198, 11, 30), (255, 196, 0)); BRA = ((254, 221, 0), (0, 151, 57)); FRA = ((0, 35, 149), (237, 41, 57))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "EXPLICADO POR UN ENTRENADOR", "N.º 5")
    # 0–7 s: el gancho en grande y el segundo bucle (plan de crecimiento)
    C.toptitle(b, t, .1, T["PROM"], "¿TE QUEDAS CONGELADO", "EN EL 1 CONTRA 1?", y=360)
    C.toptitle(b, t, T["PROM"], T["UNO"] - .05, "TRES CLAVES", "LA 3, CASI NADIE LA MIRA", y=360)
    C.phasebar(b, t, STEPS, T["DEFP"] - .05)
    C.badge(b, t, T["LLEGA"] + .2, T["MIRA"], "YA ESTÁ ENCIMA", "recibiste parado y sin mirar", y=600)
    C.badge(b, t, T["MIRA"] + .2, T["DOS"], "MIRA ANTES", "y primer control al espacio libre", y=600)
    C.badge(b, t, T["DECIDE"] + .1, T["CONDUCE"], "ASÍ DECIDE ÉL", "cabeza baja, esperando", y=600)
    C.badge(b, t, T["CONDUCE"] + .2, T["METRO"], "CONDUCE HACIA ÉL", "cabeza arriba", y=600)
    C.badge(b, t, T["METRO"] + .2, T["TRES"], "A 2 METROS: ¡CAMBIO!", "por el lado de su pie adelantado", y=600)
    C.badge(b, t, T["CASTIGA"] + .2, T["FRENA"], "SI SE CASTIGA, FRENAS", "miedo a perderla", y=600)
    C.badge(b, t, T["FRENA"] + .2, T["LLEVA"], "FRENANDO, NO HAY JUGADA", None, y=600)
    C.badge(b, t, T["LLEVA"] + .2, T["ENT"], "LLEVA UNA IDEA", "y si la pierdes, otra vez", y=600)
    C.toptitle(b, t, T["ENT"], T["PAS"] - .2, "¿CÓMO SE", "ENTRENA?", y=480)
    C.badge(b, t, T["PAS"] + .1, T["DEFP"], "PASILLO 10 × 15 M", "dos porterías pequeñas en el mismo fondo", y=600)
    if T["DEFP"] <= t < T["GUARDA"]:
        C.checklist(b, t, [(T["DEFP"] + .2, "El defensor pasa y sale"), (T["CINCO"] + .1, "5 segundos para marcar"),
                           (T["RESTA"] + .1, "Perderla no resta"), (T["NOINT"] + .2, "No lo intenta: +1 defensor")], y=340, step=92)
    C.toptitle(b, t, T["GUARDA"], T["SIG"], "MÁNDASELO A QUIEN", "SE QUEDA CONGELADO", y=700)
    C.toptitle(b, t, T["SIG"], T["PREG"], "SÍGUEME · EL DOMINGO", "¿POR QUÉ TU HIJO NO JUEGA?", y=340)
    C.typecards(b, t, [(T["NOMB"], "1 CONTRA 1", "LAMINE", "España", *ESP), (T["NOMB"] + .7, "1 CONTRA 1", "VINÍCIUS", "Brasil", *BRA),
                       (T["NOMB"] + 1.4, "1 CONTRA 1", "DEMBÉLÉ", "Francia", *FRA)], T["END"], y=330)
    C.badge(b, t, T["NOMB"] + 1.8, T["END"], "¿LAMINE, VINÍCIUS O DEMBÉLÉ?", "elige uno en comentarios", y=1225)
    if t < T["NOMB"]: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Lamine, Vinícius", "o Dembélé?", "Sígueme · el domingo, por qué tu hijo no juega")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("UNO", "DOS", "TRES", "ENT", "SIG")],
                    hits=[T["PROM"], T["METRO"] + .4, T["CINCO"] + 2.0])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "676-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
