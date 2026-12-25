"""Las posiciones · Ep. 4 · El interior (formato del 14-12-2026; 3D, motor v3 y movimiento fluido v3.1; voz clonada).
Marcos, el 8 del equipo de Toni, es el interior izquierdo (1-4-3-3 con Álex de pivote). Modelo: ejemplos/posiciones-3d-v3.
Gancho con la posición y la pregunta → promesa «cinco momentos» → barra de 5 momentos jugados en 3D → giro «crees que / en
realidad» (en ataque: no espera en el área, llega desde atrás en el último momento) → tres tipos con un jugador (selección, sin
escudos) → carta del puesto → pregunta de nombres → experimento de la semana del 28-12: «Sígueme para el episodio cinco».
Mejoras: frases ≤ 7 s, pregunta de nombres fija desde el tercer tipo (Ep. 3), cada momento empieza ya en movimiento (análisis del
Ep. 2: caída en el segundo 7) y despedida corta (Gemini). Contenido: especialista en fútbol (encargo A, 25-12).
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
    "El interior, ¿qué hace?",
    "Cinco momentos del partido.",
    "Uno: con balón.",
    "Se coloca por delante del pivote, a un lado, en el hueco entre dos rivales.",
    "Si el central lo encuentra libre, se gira y juega hacia delante.",
    "Si lo presionan por detrás, juega de primera con el pivote.",
    "Dos: en ataque.",
    "Con el lateral y el extremo, forma un triángulo en su banda.",
    "Si el extremo recibe abierto, corre por dentro, al hueco entre el lateral rival y su central.",
    "Crees que el interior tiene que esperar en el área para marcar.",
    "En realidad, llega desde atrás, en el último momento.",
    "Si llega antes, lo marcan.",
    "Tres: al perder el balón.",
    "Suele estar cerca, así que es el primero en presionar al que roba.",
    "Si el rival se escapa, vuelve por dentro, al lado del pivote.",
    "Cuatro: en defensa.",
    "Con el pivote y el otro interior, cierra el centro, sin huecos entre ellos.",
    "Si el balón va a su banda, sale a presionar al mediocampista rival.",
    "Si va a la otra banda, se cierra hacia el centro.",
    "Cinco: al recuperar.",
    "Si el rival está desordenado, busca rápido al extremo, al espacio.",
    "Y acompaña la jugada hasta el área.",
    "Si no hay contra, da un pase seguro y el equipo se ordena.",
    "Hay tres tipos de interior.",
    "El que organiza y marca el ritmo, como Pedri.",
    "El de ida y vuelta, que defiende y ataca, como Fede Valverde.",
    "Y el que llega al área y marca, como Scott McTominay.",
    "¿Qué le exige el puesto?",
    "Mentalidad: correr sin balón aunque no le llegue, y pedirlo rodeado de rivales.",
    "Físico: resistencia para ir de área a área, y cambio de ritmo para llegar.",
    "Técnica: control para girarse, pase corto, conducción y remate desde fuera del área.",
    "Táctica: saber cuándo llegar al área y cuándo quedarse con el pivote por si se pierde el balón.",
    "¿Pedri, Valverde o McTominay?",
    "Elige uno en comentarios.",
    "Sígueme para el episodio cinco: el mediapunta.",
]
KEYS = ["interior,", "hace?", "Cinco", "pivote,", "hueco", "libre,", "gira", "delante.", "detrás,", "primera", "triángulo", "abierto,",
        "dentro,", "esperar", "área", "atrás,", "último", "marcan.", "cerca,", "presionar", "escapa,", "pivote.", "cierra", "huecos",
        "presionar", "centro.", "balón.", "desordenado,", "espacio.", "acompaña", "seguro", "ordena.", "Pedri.", "Valverde.", "McTominay.",
        "exige", "McTominay?", "comentarios.", "Sígueme", "mediapunta."]
V = C.voice_clock(SCRIPT)
LAB = dict(PROM="Cinco momentos del", F1="Uno: con balón.", F1B="Se coloca por delante", F1C="Si el central lo encuentra", F1D="Si lo presionan",
           F2="Dos: en ataque.", F2B="Con el lateral y el extremo", F2C="Si el extremo recibe", CREES="Crees que el interior",
           REAL="En realidad, llega", ANTES="Si llega antes", F3="Tres: al perder", F3B="Suele estar cerca", F3C="Si el rival se escapa",
           F4="Cuatro: en defensa.", F4B="Con el pivote y el otro", F4C="Si el balón va a su banda", F4D="Si va a la otra banda",
           F5="Cinco: al recuperar.", F5B="Si el rival está desordenado", F5C="Y acompaña", F5D="Si no hay contra", TIPOS="Hay tres tipos",
           TIP1="El que organiza", TIP2="El de ida y vuelta", TIP3="Y el que llega al área", EXIGE="¿Qué le exige", MEN="Mentalidad: correr",
           FIS="Físico: resistencia", TEC="Técnica: control", TAC="Táctica: saber", PREG="¿Pedri, Valverde", NEXT="Sígueme para")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["F1"], "CON BALÓN"), (T["F2"], "EN ATAQUE"), (T["F3"], "AL PERDER"), (T["F4"], "EN DEFENSA"), (T["F5"], "AL RECUPERAR")]
ESP, URU, SCO = ((198, 11, 30), (255, 196, 0)), ((108, 172, 228), (245, 245, 245)), ((0, 94, 184), (245, 245, 245))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "LAS POSICIONES", "EP. 4")
    C.toptitle(b, t, .15, T["F1"] - .05, "EL INTERIOR,", "¿QUÉ HACE?", y=340)
    C.namecard(b, t, T["PROM"] + .2, T["F1"] - .1, "MARCOS · EL 8", "interior izquierdo del equipo de Toni", y=1150)
    C.phasebar(b, t, STEPS, T["TIPOS"] - .05)
    C.badge(b, t, T["F1B"] + .2, T["F1C"], "EN EL HUECO", "entre dos rivales", y=600)
    C.badge(b, t, T["F1C"] + .2, T["F1D"], "LIBRE", "se gira y juega hacia delante", y=600)
    C.badge(b, t, T["F1D"] + .2, T["F2"], "PRESIONADO", "de primera al pivote", y=600)
    C.badge(b, t, T["F2B"] + .2, T["F2C"], "TRIÁNGULO", "lateral, extremo e interior", y=600)
    C.badge(b, t, T["F2C"] + .2, T["CREES"], "EXTREMO ABIERTO", "corre por dentro", y=600)
    C.twist(b, t, T["CREES"], T["REAL"], T["F3"], ("ESPERA", "EN EL ÁREA"), ("LLEGA DESDE ATRÁS", "EN EL ÚLTIMO MOMENTO"), y=480)
    C.badge(b, t, T["F3B"] + .2, T["F3C"], "CERCA", "el primero en presionar", y=600)
    C.badge(b, t, T["F3C"] + .2, T["F4"], "SE ESCAPA", "vuelve al lado del pivote", y=600)
    C.badge(b, t, T["F4B"] + .2, T["F4C"], "CIERRA EL CENTRO", "sin huecos", y=600)
    C.badge(b, t, T["F4C"] + .2, T["F4D"], "BALÓN EN SU BANDA", "sale a presionar", y=600)
    C.badge(b, t, T["F4D"] + .2, T["F5"], "EN LA OTRA BANDA", "se cierra al centro", y=600)
    C.badge(b, t, T["F5B"] + .2, T["F5C"], "AL ESPACIO", "rápido, al extremo", y=600)
    C.badge(b, t, T["F5C"] + .2, T["F5D"], "ACOMPAÑA", "hasta el área", y=600)
    C.badge(b, t, T["F5D"] + .2, T["TIPOS"], "SIN CONTRA", "pase seguro", y=600)
    C.typecards(b, t, [(T["TIP1"], "ORGANIZA Y MARCA EL RITMO", "PEDRI", "España", *ESP),
                       (T["TIP2"], "IDA Y VUELTA", "FEDE VALVERDE", "Uruguay", *URU),
                       (T["TIP3"], "LLEGA AL ÁREA Y MARCA", "SCOTT McTOMINAY", "Escocia", *SCO)], T["EXIGE"] - .05, y=330)
    C.toptitle(b, t, T["TIPOS"], T["TIP1"], "TRES TIPOS", "DE INTERIOR", y=340)
    C.poscard(b, t, T["EXIGE"], T["PREG"] - .05, "INTERIOR", "8", [(T["MEN"], "MENTALIDAD", "Correr sin balón y pedirlo rodeado"),
              (T["FIS"], "FÍSICO", "De área a área y cambio de ritmo"), (T["TEC"], "TÉCNICA", "Girarse, pase corto, conducción, remate"),
              (T["TAC"], "TÁCTICA", "Cuándo llegar y cuándo quedarse")], y=300)
    # la pregunta de nombres, fija abajo desde que entra el último tipo (mejora del Ep. 3)
    C.badge(b, t, T["TIP3"] + .6, T["END"], "¿PEDRI, VALVERDE O McTOMINAY?", "elige uno en comentarios", y=1225)
    C.toptitle(b, t, T["PREG"], T["NEXT"], "¿QUÉ INTERIOR", "ELIGES?", y=340)
    # experimento 28-12: «Sígueme para el episodio cinco», en voz y en pantalla
    C.toptitle(b, t, T["NEXT"], T["END"], "SÍGUEME", "PARA EL EPISODIO 5", y=340)
    C.nextep(b, t, T["NEXT"], T["END"], "EL MEDIAPUNTA", y=620)
    cap_hide = t >= T["TIPOS"]                                                     # con tarjetas, carta y pregunta, solo la voz
    if t < T["END"] and not cap_hide: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Pedri, Valverde", "o McTominay?", "Sígueme · Ep. 5: el mediapunta")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("F1", "F2", "F3", "F4", "F5", "TIPOS", "EXIGE")], hits=[T["REAL"], T["ANTES"] + .5, T["TIP1"], T["TIP2"], T["TIP3"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "682-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
