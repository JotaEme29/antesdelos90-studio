"""Explicado por un entrenador · N.º 1 · ¿Por qué nadie le quitaba el balón a España? (vuelve el Explicado el 28-12 como
segundo Short diario, 20:00 Madrid; 45–75 s; fórmula «¿Por qué…? Te lo explico»; 3D, motor v3 y movimiento fluido v3.1; voz clonada).
España campeona del Mundial 2026 (excepción de actualidad aprobada por Miguel el 26-12). Sin cifras: el único dato es el del
informe técnico de la FIFA (España dominó la presión tras pérdida), en dos fuentes. El gol de la final no se cuenta.
Primeros 7 s (plan de crecimiento): imagen ya en movimiento (España se pasa el balón y el rival corre detrás) + gancho en texto
grande + segundo bucle («el secreto está en los que no lo tienen»). Tres mecanismos (especialista, encargo A, 27-12) → la tarea
(4 contra 4 + 3 comodines) → «Sígueme» concreto → pregunta de bando con jugadores reales.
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
    "¿Por qué nadie le quitaba el balón a España?",
    "Te lo explico.",
    "El secreto no está en el que tiene el balón.",
    "Está en los que no lo tienen.",
    "Uno: el que tiene el balón nunca está solo.",
    "Siempre tiene tres pases: uno a cada lado y otro por detrás.",
    "Si el rival presiona a uno, deja libre a otro.",
    "Dos: los demás nunca se ponen en la misma línea.",
    "Unos abren el campo por las bandas.",
    "Otros se meten a la espalda de los medios rivales.",
    "Si el rival cierra por dentro, España juega por fuera.",
    "Si abre, juega por dentro.",
    "Tres: cuando lo pierde, lo recupera enseguida.",
    "Como juegan cerca, ya hay tres jugadores alrededor del balón.",
    "Uno presiona al que lo tiene y los otros cierran las líneas de pase.",
    "Según la FIFA, en eso España dominó el Mundial.",
    "¿Cómo se entrena?",
    "Cuatro contra cuatro con tres comodines, en treinta por veinticinco metros.",
    "Regla uno: dos toques como máximo.",
    "Diez pases seguidos, un punto.",
    "Regla dos: si lo pierdes, tienes cinco segundos para recuperarlo.",
    "Si lo consigues, punto doble.",
    "Sígueme: mañana, por qué el Barça de Flick deja la línea tan alta.",
    "¿Quién era el imprescindible: Rodri, Pedri o Lamine?",
    "Elige uno en comentarios.",
]
KEYS = ["España?", "explico.", "secreto", "no", "solo.", "tres", "detrás.", "libre", "misma", "línea.", "bandas.", "espalda", "dentro,",
        "fuera.", "abre,", "dentro.", "pierde,", "enseguida.", "cerca,", "tres", "presiona", "cierran", "líneas", "Diez", "punto.", "FIFA,", "dominó", "entrena?",
        "comodines,", "dos", "toques", "cinco", "segundos", "doble.", "Sígueme:", "alta.", "imprescindible:", "Rodri,", "Pedri", "Lamine?", "comentarios."]
V = C.voice_clock(SCRIPT)
LAB = dict(EXPL="Te lo explico.", SECRETO="El secreto no", NOTIENEN="Está en los que", UNO="Uno: el que tiene", UNOB="Siempre tiene tres",
           UNOC="Si el rival presiona", DOS="Dos: los demás", DOSB="Unos abren", DOSC="Otros se meten", DOSD="Si el rival cierra",
           DOSE="Si abre,", TRES="Tres: cuando lo pierde", TRESB="Como juegan cerca", TRESC="Uno presiona al", FIFA="Según la FIFA",
           ENT="¿Cómo se entrena?", ENTB="Cuatro contra cuatro", R1="Regla uno", DIEZ="Diez pases", R2="Regla dos", DOBLE="Si lo consigues",
           SIG="Sígueme: mañana", PREG="¿Quién era", COM="Elige uno")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["UNO"], "NUNCA SOLO"), (T["DOS"], "ESCALONADOS"), (T["TRES"], "AL PERDERLO"), (T["ENT"], "SE ENTRENA")]
ESP = ((198, 11, 30), (255, 196, 0))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def countdown(b, t, t0, t1, y=600):
    """5 segundos para recuperarlo: el número baja de 5 a 1 y se para (verde) cuando recuperan."""
    if not (t0 <= t < t1): return
    n = max(1, 5 - int(t - t0)); C.badge(b, t, t0, t1, f"{n} s", "para recuperarlo", y=y)

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "EXPLICADO POR UN ENTRENADOR", "N.º 1")
    # 0–7 s: el gancho en grande y el segundo bucle (plan de crecimiento)
    C.toptitle(b, t, .1, T["SECRETO"], "¿POR QUÉ NADIE LE QUITABA", "EL BALÓN A ESPAÑA?", y=360)
    C.toptitle(b, t, T["SECRETO"], T["UNO"] - .05, "EL SECRETO:", "LOS QUE NO LO TIENEN", y=360)
    C.namecard(b, t, T["EXPL"] + .1, T["UNO"] - .1, "ESPAÑA", "campeona del Mundial 2026", y=1150)
    C.phasebar(b, t, STEPS, T["SIG"] - .05)
    C.badge(b, t, T["UNOB"] + .2, T["UNOC"], "TRES PASES", "uno a cada lado y uno atrás", y=600)
    C.badge(b, t, T["UNOC"] + .2, T["DOS"], "LIBRE", "si presiona a uno, deja a otro", y=600)
    C.badge(b, t, T["DOSB"] + .2, T["DOSC"], "AMPLITUD", "abren por las bandas", y=600)
    C.badge(b, t, T["DOSC"] + .2, T["DOSD"], "A LA ESPALDA", "de los medios rivales", y=600)
    C.badge(b, t, T["DOSD"] + .2, T["DOSE"], "CIERRA DENTRO", "juega por fuera", y=600)
    C.badge(b, t, T["DOSE"] + .2, T["TRES"], "ABRE", "juega por dentro", y=600)
    C.badge(b, t, T["TRESB"] + .2, T["TRESC"], "TRES CERCA", "del balón", y=600)
    C.badge(b, t, T["TRESC"] + .2, T["FIFA"], "UNO PRESIONA", "los otros cierran las líneas de pase", y=600)
    C.badge(b, t, T["FIFA"] + .1, T["ENT"], "PRESIÓN TRAS PÉRDIDA", "informe técnico de la FIFA", y=600)
    C.toptitle(b, t, T["ENT"], T["ENTB"] + 1.2, "¿CÓMO SE", "ENTRENA?", y=480)
    C.badge(b, t, T["ENTB"] + .2, T["R1"], "4 CONTRA 4 + 3", "comodines con el que tiene el balón · 30 x 25 m", y=600)
    C.badge(b, t, T["R1"] + .2, T["R2"], "2 TOQUES", "como máximo · 10 pases = 1 punto", y=600)
    countdown(b, t, T["R2"] + 1.0, T["DOBLE"], y=600)
    C.badge(b, t, T["DOBLE"] + .1, T["SIG"], "PUNTO DOBLE", "si lo recuperas en 5 s", y=600)
    C.toptitle(b, t, T["SIG"], T["PREG"], "SÍGUEME", "MAÑANA: LA LÍNEA DEL BARÇA", y=340)
    C.typecards(b, t, [(T["PREG"] + .4, "EL PIVOTE", "RODRI", "España", *ESP), (T["PREG"] + 1.2, "EL INTERIOR", "PEDRI", "España", *ESP),
                       (T["PREG"] + 2.0, "EL EXTREMO", "LAMINE YAMAL", "España", *ESP)], T["END"], y=330)
    C.badge(b, t, T["PREG"] + 2.4, T["END"], "¿RODRI, PEDRI O LAMINE?", "elige uno en comentarios", y=1225)
    if t < T["PREG"]: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Rodri, Pedri", "o Lamine?", "Sígueme · mañana, la línea del Barça")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("UNO", "DOS", "TRES", "ENT", "SIG")], hits=[T["NOTIENEN"], T["FIFA"], T["DOBLE"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "744-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
