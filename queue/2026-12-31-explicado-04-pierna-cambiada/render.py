"""Explicado por un entrenador · N.º 4 · ¿Por qué Lamine y Saka juegan con la pierna cambiada? (segundo Short diario, 14:00 Madrid;
45–75 s; «¿Por qué…? Te lo explico»; 3D motor v3 y movimiento fluido v3.1; voz clonada).
Anunciado en el «Sígueme» del n.º 3. Comprobado el 30-12 en dos fuentes: los dos son zurdos y su puesto es extremo derecho en 2026-27
(FotMob: Lamine, RW, pie izquierdo, titular de extremo derecho en todos sus partidos hasta el 02-12; Saka, RW, pie izquierdo;
ESPN, «Yamal, Saka, Salah: why left-footed right wingers are hot right now»). Los dos vuelven ahora de lesión (Telemundo 03-12;
SI 11-12; bdnews24 24-12): por eso el guion dice dónde juegan, sin hablar de partidos de estos días.
Mecanismo: recibe abierto (fija a su defensor lejos de los centrales), se mete hacia dentro con la zurda (ve la portería: tiro al palo
largo o pase entre centrales; decide según lo que tape el defensor), y la banda la ocupa el lateral (dobla por fuera si el extremo se
mete; va por dentro o se queda si el extremo sigue abierto). El sistema no decide: se compensan.
Tarea: 2 contra 2 en la banda (extremo y lateral contra lateral y central, con portero); tres toques para decidir; gol tras doblar, 2 puntos.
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
    "¿Por qué Lamine y Saka juegan con la pierna cambiada?",
    "Te lo explico.",
    "Los dos son zurdos. Y juegan en la banda derecha.",
    "Tres claves. Y la tercera casi nadie la mira.",
    "Uno: reciben abiertos, pegados a la línea.",
    "Así su lateral se abre y deja un hueco con el central.",
    "Dos: se meten hacia dentro con la zurda.",
    "Desde ahí ven la portería: tiro al palo largo o pase entre los centrales.",
    "Si el defensor tapa el tiro, pasan. Si tapa el pase, tiran.",
    "Tres: ¿y la banda? La ocupa su lateral.",
    "Si el extremo se mete, el lateral dobla por fuera y centra.",
    "Si el extremo se queda abierto, el lateral va por dentro.",
    "Uno fuera y otro dentro: siempre se compensan.",
    "¿Cómo se entrena?",
    "Dos contra dos en la banda, con portero: extremo y lateral contra lateral y central.",
    "El extremo recibe y tiene tres toques como máximo: dentro a tirar, o pase al lateral que dobla.",
    "Si pasa, ataca el área.",
    "Gol después de doblar el lateral: dos puntos.",
    "Mándaselo a tu extremo.",
    "Sígueme: mañana, por qué te quedas congelado en el uno contra uno.",
    "Con la pierna cambiada, ¿quién es el mejor? ¿Lamine, Saka o Messi?",
    "Elige uno en comentarios.",
]
KEYS = ["Lamine", "Saka", "cambiada?", "explico.", "zurdos.", "derecha.", "ganan.", "banda.", "entrena.", "Uno:", "abiertos,", "línea.",
        "defensor", "lejos", "centrales.", "Dos:", "dentro", "zurda.", "portería:", "palo", "largo", "pase", "tiro,", "pasan.", "tiran.",
        "Tres:", "lateral.", "mete,", "dobla", "fuera", "abierto,", "dentro", "atrás.", "sistema", "compensan.", "entrena?", "Dos",
        "contra", "dos", "portero.", "tres", "toques", "decidir:", "tirar,", "dobla.", "doblar", "puntos.", "Mándaselo", "extremo.", "Sígueme:", "congelado", "uno", "Lamine,", "Messi?", "comentarios.", "claves.", "hueco", "máximo:", "área."]
V = C.voice_clock(SCRIPT)
LAB = dict(EXPL="Te lo explico.", ZUR="Los dos son zurdos", PROM="Tres claves", UNO="Uno: reciben", UNOB="Así su lateral",
           DOS="Dos: se meten", VEN="Desde ahí ven", TAPA="Si el defensor tapa", TRES="Tres: ¿y la banda?", DOBLA="Si el extremo se mete",
           ABIERTO="Si el extremo se queda", SIST="Uno fuera y otro", ENT="¿Cómo se entrena?", ENTB="Dos contra dos",
           DECIDE="El extremo recibe y", DOSP="Gol después de doblar", GUARDA="Mándaselo a tu", SIG="Sígueme: mañana",
           PREG="Con la pierna cambiada, ¿quién", COM="Elige uno")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["UNO"], "ABIERTO"), (T["DOS"], "HACIA DENTRO"), (T["TRES"], "EL LATERAL"), (T["ENT"], "SE ENTRENA")]
ESP = ((198, 11, 30), (255, 196, 0)); ENG = ((255, 255, 255), (206, 17, 36)); ARG = ((117, 170, 219), (255, 255, 255))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "EXPLICADO POR UN ENTRENADOR", "N.º 4")
    # 0–7 s: el gancho en grande y el segundo bucle (plan de crecimiento)
    C.toptitle(b, t, .1, T["PROM"], "¿POR QUÉ LAMINE Y SAKA", "CON LA PIERNA CAMBIADA?", y=360)
    C.namecard(b, t, T["ZUR"] + .1, T["PROM"] - .1, "ZURDOS EN LA DERECHA", "Lamine y Saka · recreación en 3D", y=1150)
    C.toptitle(b, t, T["PROM"], T["UNO"] - .05, "TRES CLAVES", "LA 3, CASI NADIE LA MIRA", y=360)
    C.phasebar(b, t, STEPS, T["SIG"] - .05)
    C.badge(b, t, T["UNOB"] + .2, T["DOS"], "SE ABRE UN HUECO", "entre lateral y central", y=600)
    C.badge(b, t, T["VEN"] + .2, T["TAPA"], "VE LA PORTERÍA", "tiro al palo largo o pase entre centrales", y=600)
    C.badge(b, t, T["TAPA"] + .2, T["TRES"], "TAPA EL TIRO → PASA", "tapa el pase → tira", y=600)
    C.badge(b, t, T["DOBLA"] + .2, T["ABIERTO"], "EL LATERAL DOBLA", "por fuera, y centra", y=600)
    C.badge(b, t, T["ABIERTO"] + .2, T["SIST"], "EXTREMO ABIERTO", "el lateral va por dentro", y=600)
    C.toptitle(b, t, T["SIST"] + .1, T["ENT"], "UNO FUERA, OTRO DENTRO:", "SE COMPENSAN.", y=700)
    C.toptitle(b, t, T["ENT"], T["ENTB"] - .3, "¿CÓMO SE", "ENTRENA?", y=480)
    C.badge(b, t, T["ENTB"] + .2, T["DECIDE"], "2 CONTRA 2 EN LA BANDA", "extremo y lateral contra lateral y central", y=600)
    C.badge(b, t, T["DECIDE"] + .2, T["DOSP"], "3 TOQUES COMO MÁXIMO", "dentro a tirar, o pase y ataca el área", y=600)
    C.flash(b, t, T["DOSP"] + .9, "2 PUNTOS", "gol después de doblar el lateral", size=140)
    C.toptitle(b, t, T["GUARDA"], T["SIG"], "MÁNDASELO", "A TU EXTREMO", y=700)
    C.toptitle(b, t, T["SIG"], T["PREG"], "SÍGUEME", "MAÑANA: EL 1 CONTRA 1", y=340)
    C.typecards(b, t, [(T["PREG"] + 1.2, "ZURDO · DERECHA", "LAMINE", "España", *ESP), (T["PREG"] + 2.2, "ZURDO · DERECHA", "SAKA", "Inglaterra", *ENG),
                       (T["PREG"] + 3.2, "ZURDO", "MESSI", "Argentina", *ARG)], T["END"], y=330)
    C.badge(b, t, T["PREG"] + 3.6, T["END"], "¿LAMINE, SAKA O MESSI?", "elige uno en comentarios", y=1225)
    if t < T["PREG"]: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Lamine, Saka", "o Messi?", "Sígueme · mañana, congelado en el uno contra uno")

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
                    hits=[T["PROM"], T["DOSP"] + .9])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "871-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
