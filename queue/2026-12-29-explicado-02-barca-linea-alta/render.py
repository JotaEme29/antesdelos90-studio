"""Explicado por un entrenador · N.º 2 · ¿Por qué el Barça de Flick deja la línea tan alta? (segundo Short diario, 20:00 Madrid;
45–75 s; «¿Por qué…? Te lo explico»; 3D motor v3 y movimiento fluido v3.1; voz clonada). Sin cifras: no hay ninguna de fueras de
juego de 2026-27 que se cruce en dos fuentes (especialista, encargo A, 28-12). Flick sigue (contrato hasta 2028), líder de LaLiga en
Navidad; Cubarsí y Joan García en la plantilla 2026-27. Tres piezas: presión al balón (sin presión, la línea no sube), la línea sube
junta y a la vez (orden del central, portero adelantado que cubre la espalda), lo que gana y el riesgo (línea alta sin presión).
Tarea «Sube con presión»: 4 defensas + 2 delanteros + portero contra 6 en medio campo; «¡arriba!» / «¡atrás!»; recuperar y marcar
en 6 s = 2 puntos. Primeros 7 s: imagen en movimiento, gancho en grande y segundo bucle («el secreto es el que presiona»).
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
    "¿Por qué el Barça de Flick deja la línea tan alta?",
    "Te lo explico.",
    "Defiende muy lejos de su portería.",
    "El secreto no son los defensas. Es el que presiona.",
    "Uno: sin presión al balón, la línea no sube.",
    "Un delantero presiona al que tiene el balón y otro tapa el pase por dentro.",
    "Dos: la línea sube junta y a la vez.",
    "Un central, como Cubarsí, da la orden.",
    "Y el portero, Joan García, se adelanta para cubrir la espalda.",
    "Tres: el rival juega en poco espacio y el Barça recupera arriba.",
    "El riesgo: si el rival recibe libre y mira al frente, un pase a la espalda deja a su delantero solo ante el portero.",
    "El peligro no es la línea alta. Es la línea alta sin presión.",
    "¿Cómo se entrena?",
    "Cuatro defensas, dos delanteros y el portero contra seis atacantes, en la mitad del campo.",
    "Regla: la línea solo sube cuando uno presiona al que tiene el balón.",
    "El central grita: ¡arriba!, y suben los cuatro a la vez.",
    "Si el balón queda libre, grita: ¡atrás!",
    "Recuperar y marcar en una miniportería en seis segundos: dos puntos.",
    "Sígueme: mañana, por qué el Arsenal marca tantos goles de córner.",
    "Para defender así, ¿con qué central te quedas: Cubarsí, el Cuti Romero o Johan Vásquez?",
    "Elige uno en comentarios.",
]
KEYS = ["Barça", "Flick", "alta?", "explico.", "lejos", "portería.", "secreto", "presiona.", "Uno:", "presión", "delantero", "tapa",
        "dentro.", "Dos:", "junta", "vez.", "Cubarsí,", "orden.", "portero,", "Joan", "García,", "espalda.", "Tres:", "espacio", "arriba.", "riesgo:",
        "libre", "espalda", "solo", "peligro", "sin", "presión.", "entrena?", "Cuatro", "seis", "Regla:", "solo", "sube", "presiona", "¡arriba!,",
        "cuatro", "libre,", "¡atrás!", "seis", "segundos:", "dos", "puntos.", "Sígueme:", "Arsenal", "córner.", "central", "Cubarsí,", "Romero",
        "Vásquez?", "comentarios."]
V = C.voice_clock(SCRIPT)
LAB = dict(EXPL="Te lo explico.", CENTRO="Defiende muy lejos", SECRETO="El secreto no son", UNO="Uno: sin presión", UNOB="Un delantero presiona",
           DOS="Dos: la línea", CUBARSI="Un central, como", PORTERO="Y el portero", TRES="Tres: el rival", RIESGO="El riesgo", PELIGRO="El peligro no",
           ENT="¿Cómo se entrena?", ENTB="Cuatro defensas", REGLA="Regla: la línea", ARRIBA="El central grita", ATRAS="Si el balón queda",
           SEIS="Recuperar y marcar", SIG="Sígueme: mañana", PREG="Para defender así", COM="Elige uno")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["UNO"], "PRESIÓN"), (T["DOS"], "LÍNEA JUNTA"), (T["TRES"], "GANA Y ARRIESGA"), (T["ENT"], "SE ENTRENA")]
ESP = ((198, 11, 30), (255, 196, 0)); ARG = ((117, 170, 219), (255, 255, 255)); MEX = ((0, 104, 71), (206, 17, 38))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "EXPLICADO POR UN ENTRENADOR", "N.º 2")
    # 0–7 s: el gancho en grande y el segundo bucle (plan de crecimiento)
    C.toptitle(b, t, .1, T["SECRETO"], "¿POR QUÉ EL BARÇA DE FLICK", "DEJA LA LÍNEA TAN ALTA?", y=360)
    C.toptitle(b, t, T["SECRETO"], T["UNO"] - .05, "EL SECRETO:", "EL QUE PRESIONA", y=360)
    C.namecard(b, t, T["EXPL"] + .1, T["SECRETO"] - .1, "BARÇA DE FLICK", "líder de LaLiga en Navidad", y=1150)
    C.phasebar(b, t, STEPS, T["SIG"] - .05)
    C.badge(b, t, T["UNOB"] + .2, T["DOS"], "PRESIONA Y TAPA", "uno al balón, otro el pase por dentro", y=600)
    C.badge(b, t, T["DOS"] + .2, T["CUBARSI"], "SUBEN LOS CUATRO", "una línea, no un jugador", y=600)
    C.badge(b, t, T["CUBARSI"] + .1, T["PORTERO"], "CUBARSÍ", "da la orden", y=600)
    C.badge(b, t, T["PORTERO"] + .1, T["TRES"], "JOAN GARCÍA", "se adelanta y cubre la espalda", y=600)
    C.badge(b, t, T["TRES"] + .2, T["RIESGO"], "POCO ESPACIO", "el Barça recupera arriba", y=600)
    C.badge(b, t, T["RIESGO"] + .2, T["PELIGRO"], "SIN PRESIÓN", "pase a la espalda", y=600)
    C.toptitle(b, t, T["PELIGRO"] + .1, T["ENT"], "LÍNEA ALTA SIN PRESIÓN", "= PELIGRO", y=700)
    C.toptitle(b, t, T["ENT"], T["ENTB"] + 1.2, "¿CÓMO SE", "ENTRENA?", y=480)
    C.badge(b, t, T["ENTB"] + .2, T["REGLA"], "4 + 2 + PORTERO", "contra 6 atacantes · mitad del campo", y=600)
    C.badge(b, t, T["REGLA"] + .2, T["ARRIBA"], "SOLO SUBE", "si presionan al que tiene el balón", y=600)
    C.flash(b, t, T["ARRIBA"] + .9, "¡ARRIBA!", "suben los cuatro a la vez", size=140)
    C.flash(b, t, T["ATRAS"] + 1.2, "¡ATRÁS!", "balón libre: la línea baja", size=140)
    C.badge(b, t, T["SEIS"] + .2, T["SIG"], "2 PUNTOS", "recuperar y marcar en 6 s", y=600)
    C.toptitle(b, t, T["SIG"], T["PREG"], "SÍGUEME", "MAÑANA: LOS CÓRNERS DEL ARSENAL", y=340)
    C.typecards(b, t, [(T["PREG"] + .6, "EL CENTRAL", "CUBARSÍ", "España", *ESP), (T["PREG"] + 1.6, "EL CENTRAL", "CUTI ROMERO", "Argentina", *ARG),
                       (T["PREG"] + 2.6, "EL CENTRAL", "JOHAN VÁSQUEZ", "México", *MEX)], T["END"], y=330)
    C.badge(b, t, T["PREG"] + 3.0, T["END"], "¿CUBARSÍ, ROMERO O VÁSQUEZ?", "elige uno en comentarios", y=1225)
    if t < T["PREG"]: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Cubarsí, Romero", "o Vásquez?", "Sígueme · mañana, los córners del Arsenal")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("UNO", "DOS", "TRES", "ENT", "SIG")], hits=[T["SECRETO"], T["ARRIBA"] + .9, T["ATRAS"] + 1.2])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "349-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
