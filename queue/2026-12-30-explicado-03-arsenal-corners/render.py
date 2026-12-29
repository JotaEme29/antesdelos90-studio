"""Explicado por un entrenador · N.º 3 · ¿Por qué el Arsenal marcaba tantos goles de córner? (segundo Short diario, 20:00 Madrid;
45–75 s; «¿Por qué…? Te lo explico»; 3D motor v3 y movimiento fluido v3.1; voz clonada).
Anunciado en el n.º 2 («por qué el Arsenal marca tantos goles de córner»), pero en 2026-27 ya no se sostiene (especialista, encargo A,
29-12): 19 goles de córner en la Premier 2025-26, récord (The Analyst, ESPN y otras), y uno solo en sus primeros 11 partidos de
2026-27 (ESPN, dave.sport, Washington Beer Blog). Giro honesto: cómo marcaba (balón cerrado al área pequeña, el sitio del portero
ocupado, carreras desde atrás con la señal del brazo y Gabriel por la espalda) y qué cambió (los árbitros pitan más los agarrones
en los córners, en toda la Premier, y se marcan muchos menos). Nada de «bloquear» como instrucción ni de «empujar al portero»
(Regla 12): «ocupar el sitio», «ponerse en el camino, quieto, sin agarrar».
Tarea «Córner con señal»: 6 + lanzador contra 5 + portero en medio campo; salen del punto de penalti con el brazo; agarrón o empujón =
córner perdido; gol de primer toque en el área pequeña = 2 puntos.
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
    "¿Por qué el Arsenal marcaba tantos goles de córner?",
    "Te lo explico.",
    "La temporada pasada, diecinueve goles de córner: récord de la Premier.",
    "Y este año, en sus primeros once partidos, uno solo. Primero, cómo los metía. Luego, qué cambió.",
    "Uno: el balón va cerrado al área pequeña.",
    "Rice o Saka lo meten con efecto.",
    "Dos: al portero le cuesta salir.",
    "Uno o dos se ponen delante de él.",
    "Tres: carreras desde atrás.",
    "El lanzador levanta el brazo y los rematadores salen a la vez.",
    "Otro ya está quieto en el camino de un defensor. No agarra ni empuja.",
    "Y Gabriel llega lanzado por la espalda de su marca.",
    "Una cosa sí cambió: los árbitros pitan más los agarrones en los córners, en toda la Premier.",
    "Y en toda la Premier se marcan muchos menos.",
    "El córner no es suerte. Se entrena.",
    "¿Cómo se entrena?",
    "Seis más el lanzador contra cinco y el portero.",
    "Salen juntos del punto de penalti, con el brazo.",
    "Uno, delante del portero; dos, al área pequeña; otro, al segundo palo; y otro vigila la frontal.",
    "Regla: si agarras o empujas, el córner se pierde. Si agarra el defensor, penalti.",
    "Gol de primer toque: dos puntos.",
    "Sígueme: mañana, por qué Lamine y Saka juegan con la pierna cambiada.",
    "Córner en el noventa: ¿a quién se la tiras? ¿Gabriel, el Cuti Romero o Johan Vásquez?",
    "Elige uno en comentarios.",
]
KEYS = ["Arsenal", "córner?", "explico.", "diecinueve:", "récord", "Premier.", "once", "uno", "solo.", "cambió?", "Uno:", "cerrado",
        "pequeña.", "Rice", "Saka", "efecto,", "portería.", "Dos:", "portero", "salir.", "delante", "Tres:", "atrás.", "brazo", "vez.",
        "camino", "quieto,", "agarra", "empuja.", "Gabriel", "lanzado", "espalda", "árbitros", "agarrones", "Premier.", "menos.", "cambió:", "suerte.", "entrena.",
        "entrena?", "Seis", "cinco", "juntos", "penalti", "brazo.", "sitio", "segundo", "palo.", "Regla:", "agarras", "empujas,", "pierde.",
        "primer", "toque", "puntos.", "Sígueme:", "Lamine", "Saka", "cambiada.", "penalti.", "noventa", "Gabriel,", "Romero", "Vásquez?", "comentarios."]
V = C.voice_clock(SCRIPT)
LAB = dict(EXPL="Te lo explico.", REC="La temporada pasada", ESTE="Y este año, en sus", UNO="Uno: el balón", UNOB="Rice o Saka",
           DOS="Dos: al portero", DOSB="Uno o dos se ponen", TRES="Tres: carreras", BRAZO="El lanzador levanta", CAMINO="Otro ya está quieto",
           GAB="Y Gabriel llega", CAMBIO="Una cosa sí cambió", MENOS="Y en toda la Premier", SUERTE="El córner no es",
           ENT="¿Cómo se entrena?", ENTB="Seis más el", SALEN="Salen juntos", ROLES="Uno, delante del", REGLA="Regla: si agarras",
           DOSP="Gol de primer toque", SIG="Sígueme: mañana", PREG="Córner en el noventa", COM="Elige uno")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["UNO"], "BALÓN CERRADO"), (T["DOS"], "EL PORTERO"), (T["TRES"], "DESDE ATRÁS"), (T["CAMBIO"], "QUÉ CAMBIÓ"), (T["ENT"], "SE ENTRENA")]
BRA = ((254, 221, 0), (0, 156, 59)); ARG = ((117, 170, 219), (255, 255, 255)); MEX = ((0, 104, 71), (206, 17, 38))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "EXPLICADO POR UN ENTRENADOR", "N.º 3")
    # 0–7 s: el gancho en grande y el segundo bucle (plan de crecimiento)
    C.toptitle(b, t, .1, T["ESTE"], "¿POR QUÉ EL ARSENAL", "MARCABA TANTO DE CÓRNER?", y=360)
    C.namecard(b, t, T["REC"] + .1, T["ESTE"] - .1, "19 GOLES DE CÓRNER", "Premier 2025-26 · récord · recreación en 3D", y=1150)
    C.toptitle(b, t, T["ESTE"], T["UNO"] - .05, "ESTE AÑO: 1 EN 11 PARTIDOS", "¿QUÉ CAMBIÓ?", y=360)
    C.phasebar(b, t, STEPS, T["SIG"] - .05)
    C.badge(b, t, T["UNOB"] + .2, T["DOS"], "RICE O SAKA", "balón cerrado, hacia la portería", y=600)
    C.badge(b, t, T["DOSB"] + .2, T["TRES"], "ÁREA PEQUEÑA, LLENA", "al portero le cuesta salir", y=600)
    C.flash(b, t, T["BRAZO"] + .6, "¡BRAZO!", "los rematadores salen a la vez", size=140)
    C.badge(b, t, T["CAMINO"] + .2, T["GAB"], "EN EL CAMINO", "quieto, sin agarrar ni empujar", y=600)
    C.badge(b, t, T["GAB"] + .2, T["CAMBIO"], "GABRIEL", "por la espalda de su marca", y=600)
    C.flash(b, t, T["CAMBIO"] + 1.6, "¡FALTA!", "agarrón en el córner", size=140)
    C.badge(b, t, T["MENOS"] + .2, T["SUERTE"], "TODA LA PREMIER", "muchos menos goles de córner", y=600)
    C.toptitle(b, t, T["SUERTE"] + .1, T["ENT"], "EL CÓRNER NO ES SUERTE.", "SE ENTRENA.", y=700)
    C.toptitle(b, t, T["ENT"], T["ENTB"] + 1.2, "¿CÓMO SE", "ENTRENA?", y=480)
    C.badge(b, t, T["ENTB"] + .2, T["SALEN"], "6 + LANZADOR", "contra 5 defensas y el portero", y=600)
    C.badge(b, t, T["SALEN"] + .2, T["ROLES"], "SALEN JUNTOS", "del punto de penalti, con el brazo", y=600)
    C.badge(b, t, T["ROLES"] + .2, T["REGLA"], "CADA UNO, SU SITIO", "portero · área pequeña · 2.º palo · frontal", y=600)
    C.flash(b, t, T["REGLA"] + 1.0, "AGARRÓN", "= córner perdido", size=140)
    C.badge(b, t, T["DOSP"] + .2, T["SIG"], "2 PUNTOS", "gol de primer toque en el área pequeña", y=600)
    C.toptitle(b, t, T["SIG"], T["PREG"], "SÍGUEME", "MAÑANA: PIERNA CAMBIADA", y=340)
    C.typecards(b, t, [(T["PREG"] + 2.4, "DE CABEZA", "GABRIEL", "Brasil", *BRA), (T["PREG"] + 3.4, "DE CABEZA", "CUTI ROMERO", "Argentina", *ARG),
                       (T["PREG"] + 4.4, "DE CABEZA", "JOHAN VÁSQUEZ", "México", *MEX)], T["END"], y=330)
    C.badge(b, t, T["PREG"] + 4.8, T["END"], "¿GABRIEL, ROMERO O VÁSQUEZ?", "elige uno en comentarios", y=1225)
    if t < T["PREG"]: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Gabriel, Romero", "o Vásquez?", "Sígueme · mañana, Lamine y Saka a pierna cambiada")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("UNO", "DOS", "TRES", "CAMBIO", "ENT", "SIG")],
                    hits=[T["ESTE"], T["BRAZO"] + .6, T["CAMBIO"] + 1.6, T["REGLA"] + 1.0])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "706-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
