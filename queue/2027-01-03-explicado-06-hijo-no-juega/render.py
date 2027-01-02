"""Explicado por un entrenador · N.º 6 · ¿Por qué tu hijo no juega? Lo que el entrenador no te dice (segundo Short diario,
dom 03-01, 14:00 Madrid; 45–75 s; «¿Por qué…? Te lo explico»; 3D motor v3 y movimiento fluido v3.1; voz clonada).
Anunciado en el «Sígueme» del n.º 5. Sin datos que comprobar: concepto de entrenador (encargo A del especialista, 02-01).
Tres razones de comportamiento, no de talento: 1) pierde el balón y se queda parado (el que juega vuelve y cierra su zona);
2) el entrenador decide por lo que ve el martes (si entrena al trote, el sábado espera); 3) juega para él, no para su puesto
(el extremo se va al centro y deja la banda vacía: su lateral no tiene a quién pasar).
Tarea: 6 contra 6 con dos porterías pequeñas; al perder, 5 s para recuperarla; si la recupera, el siguiente gol vale doble.
Padre: pregunta en frío, con tu hijo delante: «¿qué tiene que mejorar para jugar más?».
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
    "¿Por qué tu hijo no juega?",
    "Te lo explico.",
    "Tres razones que casi nunca se explican.",
    "Y la tercera casi nadie la sospecha.",
    "Uno: pierde el balón y se queda parado.",
    "El que juega vuelve corriendo y cierra su zona.",
    "Dos: el entrenador decide por lo que ve el martes, no el sábado.",
    "Si entrena al trote, el sábado empieza de suplente.",
    "Tres: juega para lucirse, no para su puesto.",
    "El extremo se va al centro cuando le tocaba abrir el campo, y nadie ocupa la banda.",
    "Su lateral levanta la cabeza y no tiene a quién pasar.",
    "Las tres dependen de él, no del talento. Y las tres se entrenan.",
    "¿Cómo se entrena la primera?",
    "Seis contra seis, con dos porterías pequeñas.",
    "Al perder el balón, cinco segundos para recuperarlo.",
    "Si el equipo lo recupera a tiempo, su siguiente gol vale doble.",
    "Y si eres su padre: pregúntale al entrenador en frío, con tu hijo delante.",
    "Solo esto: ¿qué tiene que mejorar para jugar más?",
    "Mándaselo a un padre del equipo.",
    "Sígueme: cada día, un porqué del fútbol.",
    "¿Qué pesa más para jugar?",
    "¿Cómo entrena el martes o lo bueno que es con el balón?",
    "Elige en comentarios.",
]
KEYS = ["hijo", "juega?", "explico.", "razones", "nunca", "suplente.", "lucirse,", "abrir", "nadie", "banda.", "dependen", "talento.", "equipo", "entrenador", "nunca", "partido,", "tercera", "sospecha.", "Uno:", "parado.", "vuelve", "corriendo", "zona.",
        "Dos:", "martes,", "sábado.", "trote,", "espera.", "Tres:", "él,", "puesto.", "centro", "vacía.", "lateral", "pasar.",
        "talento.", "entrenan.", "entrena", "Seis", "seis,", "porterías", "cinco", "segundos", "doble.", "padre:", "frío,", "delante.",
        "mejorar", "más?", "Mándaselo", "Sígueme:", "porqué", "martes", "balón?", "comentarios."]
V = C.voice_clock(SCRIPT)
LAB = dict(EXPL="Te lo explico.", PROM="Tres razones", TERC="Y la tercera", UNO="Uno: pierde", VUELVE="El que juega vuelve",
           DOS="Dos: el entrenador", TROTE="Si entrena al trote", TRES="Tres: juega para él", EXT="El extremo se va", LAT="Su lateral levanta",
           TAL="Las tres dependen de él", ENT="¿Cómo se entrena", SEIS="Seis contra seis", CINCO="Al perder el balón", DOBLE="Si el equipo lo recupera",
           PADRE="Y si eres su padre", SOLO="Solo esto:", GUARDA="Mándaselo a un padre", SIG="Sígueme: cada día", PREG="¿Qué pesa más",
           OPC="¿Cómo entrena el martes", COM="Elige en comentarios")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["UNO"], "VUELVE"), (T["DOS"], "EL MARTES"), (T["TRES"], "SU PUESTO"), (T["ENT"], "SE ENTRENA")]

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "EXPLICADO POR UN ENTRENADOR", "N.º 6")
    # 0–7 s: el gancho en grande y el segundo bucle (plan de crecimiento)
    C.toptitle(b, t, .1, T["PROM"], "¿POR QUÉ TU HIJO", "NO JUEGA?", y=360)
    C.toptitle(b, t, T["PROM"], T["UNO"] - .05, "3 RAZONES QUE NO TE DICEN", "LA 3, CASI NADIE LA SOSPECHA", y=360)
    C.phasebar(b, t, STEPS, T["TAL"] - .05)
    C.badge(b, t, T["UNO"] + .8, T["VUELVE"], "LA PIERDE Y SE QUEDA PARADO", None, y=600)
    C.badge(b, t, T["VUELVE"] + .2, T["DOS"], "EL QUE JUEGA VUELVE", "corriendo, y cierra su zona", y=600)
    C.badge(b, t, T["DOS"] + .2, T["TROTE"], "EL MARTES CUENTA", "más que el sábado", y=600)
    C.badge(b, t, T["TROTE"] + .2, T["TRES"], "AL TROTE, EL SÁBADO, SUPLENTE", "uno presiona; el otro camina", y=600)
    C.badge(b, t, T["TRES"] + .2, T["EXT"], "JUEGA PARA LUCIRSE", "no para su puesto", y=600)
    C.badge(b, t, T["EXT"] + .4, T["LAT"], "LA BANDA, VACÍA", "le tocaba abrir el campo", y=600)
    C.badge(b, t, T["LAT"] + .2, T["TAL"], "SIN PASE", "su lateral no tiene a quién pasar", y=600)
    C.toptitle(b, t, T["TAL"], T["ENT"], "NO ES TALENTO: DEPENDE DE ÉL", "Y LAS TRES SE ENTRENAN", y=480)
    C.toptitle(b, t, T["ENT"], T["SEIS"], "¿CÓMO SE", "ENTRENA?", y=480)
    if T["SEIS"] <= t < T["PADRE"]:
        C.checklist(b, t, [(T["SEIS"] + .1, "6 contra 6, 2 porterías pequeñas"), (T["CINCO"] + .2, "Al perderla: 5 s para recuperarla"),
                           (T["DOBLE"] + .2, "Recupera en 5 s: gol doble")], y=470, step=92)
    C.badge(b, t, T["PADRE"] + .1, T["SOLO"], "SI ERES SU PADRE", "al entrenador, en frío y con tu hijo delante", y=600)
    C.badge(b, t, T["SOLO"] + .1, T["GUARDA"], "«¿QUÉ TIENE QUE MEJORAR", "para jugar más?»", y=600)
    C.toptitle(b, t, T["GUARDA"], T["SIG"], "MÁNDASELO A UN", "PADRE DEL EQUIPO", y=700)
    C.toptitle(b, t, T["SIG"], T["PREG"], "SÍGUEME · CADA DÍA", "UN PORQUÉ DEL FÚTBOL", y=480)
    C.toptitle(b, t, T["PREG"], T["END"], "¿QUÉ PESA MÁS", "PARA JUGAR?", y=480)
    C.badge(b, t, T["OPC"] + .1, T["END"], "¿CÓMO ENTRENA O LO BUENO QUE ES?", "elige en comentarios", y=1225)
    if t < T["OPC"]: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Cómo entrena el martes", "o lo bueno que es?", "Sígueme · cada día, un porqué del fútbol")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("UNO", "DOS", "TRES", "ENT", "PADRE", "SIG")],
                    hits=[T["PROM"], T["EXT"] + .6, T["DOBLE"] + 1.0])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "607-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
