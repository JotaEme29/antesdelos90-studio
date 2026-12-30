"""Las posiciones · Ep. 5 · El mediapunta (formato del 14-12-2026; 3D, motor v3 y movimiento fluido v3.1; voz clonada).
Bruno, el 10 del equipo de Toni, es el mediapunta de un 1-4-2-3-1 (Álex y Marcos por detrás; Nico y Pablo en las bandas).
Modelo: queue/2026-12-28-posiciones-ep04-interior. Gancho en movimiento (Bruno conduce desde el primer fotograma) → promesa
«cinco momentos» + segundo bucle («en el cuarto, casi todos se equivocan») → barra de 5 momentos en 3D → «Sígueme» hacia el
segundo 20 → giro en el cuarto momento («crees que el diez no defiende / en realidad, se pone delante del pivote rival») →
decisión del lunes 28-12: los tres tipos NO son un bloque aparte: una sola tarjeta con los tres nombres dentro del quinto
momento, con el 3D en marcha y la barra todavía en «al recuperar» → carta del puesto → pregunta de nombres → Ep. 6 el lunes.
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
    "El mediapunta, ¿qué hace?",
    "Cinco momentos del partido.",
    "Y en el cuarto, casi todos se equivocan.",
    "Uno: con balón.",
    "Se coloca a la espalda de los mediocampistas rivales, delante de su defensa.",
    "Ahí nadie sabe quién lo marca.",
    "Si recibe libre, se gira y mira a la portería.",
    "Si lo presionan por la espalda, se la devuelve de primera al que se la dio y se vuelve a ofrecer.",
    "Sígueme y te explico una posición cada lunes y jueves.",
    "Dos: en ataque.",
    "Su arma es el último pase: al delantero o al extremo que entra al espacio.",
    "Si el delantero arrastra a un central, él ataca ese hueco y dispara.",
    "Tres: al perder el balón.",
    "No se lamenta: si está cerca, presiona al que roba y le tapa el pase hacia delante.",
    "Cuatro: en defensa.",
    "Crees que el diez no defiende.",
    "En realidad, se pone entre el balón y el pivote rival, para que no reciba.",
    "Si el pivote no recibe, al rival le cuesta salir por el centro.",
    "Con el delantero, son los primeros defensas del equipo.",
    "Cinco: al recuperar.",
    "Se ofrece rápido al que roba, se gira y busca al delantero o al extremo, al espacio.",
    "Si no hay espacio, la protege y el equipo sube.",
    "Hay tres tipos de mediapunta.",
    "El del último pase, como Messi.",
    "El que se gira entre rivales, en poco espacio, como el mexicano Gilberto Mora.",
    "Y el que llega al área y marca, como Dani Olmo.",
    "¿Qué le exige el puesto?",
    "Mentalidad: pedir el balón siempre, aunque el pase anterior saliera mal.",
    "Físico: cambio de ritmo en pocos metros, y repetir esfuerzos para presionar.",
    "Técnica: control para girarse, pase al hueco y disparo desde fuera del área.",
    "Táctica: buscar el sitio donde nadie llega a marcarlo.",
    "¿Messi, Gilberto Mora u Olmo?",
    "Elige uno en comentarios.",
    "El lunes, episodio seis: el extremo. Sígueme.",
]
KEYS = ["mediapunta,", "hace?", "Cinco", "cuarto,", "equivocan.", "espalda", "defensa.", "nadie", "libre,", "gira", "portería.", "espalda,",
        "primera", "ofrecer.", "Sígueme", "lunes", "último", "pase:", "espacio.", "arrastra", "hueco", "dispara.", "lamenta:", "presiona",
        "tapa", "diez", "defiende.", "delante", "pivote", "centro.", "primeros", "rápido", "gira", "protege", "sube."]
V = C.voice_clock(SCRIPT)
LAB = dict(PROM="Cinco momentos del", LOOP="Y en el cuarto", F1="Uno: con balón.", F1B="Se coloca a la espalda", F1C="Ahí nadie sabe",
           F1D="Si recibe libre", F1E="Si lo presionan", SIG="Sígueme y te explico", F2="Dos: en ataque.", F2B="Su arma es",
           F2C="Si el delantero arrastra", F3="Tres: al perder", F3B="No se lamenta", F4="Cuatro: en defensa.", CREES="Crees que el diez",
           REAL="En realidad, se pone", SINO="Si el pivote no recibe", PRIM="Con el delantero, son", F5="Cinco: al recuperar.",
           F5B="Se ofrece rápido", F5C="Si no hay espacio", TIPOS="Hay tres tipos", TIP1="El del último pase", TIP2="El que se gira entre",
           TIP3="Y el que llega al área", EXIGE="¿Qué le exige", MEN="Mentalidad: pedir", FIS="Físico: cambio", TEC="Técnica: control",
           TAC="Táctica: buscar", PREG="¿Messi, Gilberto", NEXT="El lunes, episodio")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["F1"], "CON BALÓN"), (T["F2"], "EN ATAQUE"), (T["F3"], "AL PERDER"), (T["F4"], "EN DEFENSA"), (T["F5"], "AL RECUPERAR")]
ARG, MEX, ESP = ((108, 172, 228), (245, 245, 245)), ((0, 104, 71), (206, 17, 38)), ((198, 11, 30), (255, 196, 0))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "LAS POSICIONES", "EP. 5")
    C.toptitle(b, t, .15, T["LOOP"] - .05, "EL MEDIAPUNTA,", "¿QUÉ HACE?", y=340)
    C.toptitle(b, t, T["LOOP"], T["F1"] - .05, "EN EL CUARTO,", "CASI TODOS FALLAN", y=340)
    C.namecard(b, t, T["PROM"] + .2, T["F1"] - .1, "BRUNO · EL 10", "mediapunta del equipo de Toni", y=600)
    C.phasebar(b, t, STEPS, T["EXIGE"] - .05)                                     # los tipos van DENTRO del quinto momento
    C.badge(b, t, T["F1B"] + .2, T["F1C"], "ENTRE LÍNEAS", "detrás de sus medios, delante de su defensa", y=600)
    C.badge(b, t, T["F1C"] + .2, T["F1D"], "¿QUIÉN LO MARCA?", "el medio duda, el central también", y=600)
    C.badge(b, t, T["F1D"] + .2, T["F1E"], "LIBRE", "se gira y mira a la portería", y=600)
    C.badge(b, t, T["F1E"] + .2, T["SIG"], "PRESIONADO", "de primera y se vuelve a ofrecer", y=600)
    C.badge(b, t, T["SIG"] + .1, T["F2"], "SÍGUEME", "una posición cada lunes y jueves", y=600)
    C.badge(b, t, T["F2B"] + .2, T["F2C"], "EL ÚLTIMO PASE", "al delantero o al extremo", y=600)
    C.badge(b, t, T["F2C"] + .2, T["F3"], "ATACA EL HUECO", "el que deja el central", y=600)
    C.badge(b, t, T["F3B"] + .2, T["F4"], "PRESIONA AL QUE ROBA", "si está cerca, y le tapa el pase", y=600)
    C.twist(b, t, T["CREES"], T["REAL"], T["SINO"], ("EL DIEZ", "NO DEFIENDE"), ("LE TAPA EL PASE", "AL PIVOTE RIVAL"), y=480)
    C.badge(b, t, T["SINO"] + .2, T["PRIM"], "SIN PIVOTE", "el rival sale por fuera", y=600)
    C.badge(b, t, T["PRIM"] + .2, T["F5"], "PRIMEROS DEFENSAS", "junto al delantero", y=600)
    C.badge(b, t, T["F5B"] + .2, T["F5C"], "AL ESPACIO", "se gira y la mete", y=600)
    C.badge(b, t, T["F5C"] + .2, T["TIPOS"], "SIN ESPACIO", "la protege y el equipo sube", y=600)
    C.typecards(b, t, [(T["TIP1"], "EL DEL ÚLTIMO PASE", "LIONEL MESSI", "Argentina", *ARG),
                       (T["TIP2"], "SE GIRA ENTRE RIVALES", "GILBERTO MORA", "México", *MEX),
                       (T["TIP3"], "LLEGA AL ÁREA Y MARCA", "DANI OLMO", "España", *ESP)], T["EXIGE"] - .05, y=470, h=215)
    C.poscard(b, t, T["EXIGE"], T["PREG"] - .05, "MEDIAPUNTA", "10", [(T["MEN"], "MENTALIDAD", "Pedirla siempre, aunque falle"),
              (T["FIS"], "FÍSICO", "Cambio de ritmo, repetir esfuerzos"), (T["TEC"], "TÉCNICA", "Girarse, pase al hueco, disparo"),
              (T["TAC"], "TÁCTICA", "Buscar donde nadie lo marca")], y=300)
    C.badge(b, t, T["TIP3"] + .6, T["END"], "¿MESSI, MORA U OLMO?", "elige uno en comentarios", y=1262)
    C.toptitle(b, t, T["PREG"], T["NEXT"], "¿QUÉ MEDIAPUNTA", "ELIGES?", y=340)
    C.toptitle(b, t, T["NEXT"], T["END"], "SÍGUEME", "EL LUNES, EPISODIO 6", y=340)
    C.nextep(b, t, T["NEXT"], T["END"], "EL EXTREMO", y=620)
    cap_hide = T["TIPOS"] <= t                                                   # con tarjetas, carta y pregunta, solo la voz
    if t < T["END"] and not cap_hide: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Messi, Mora", "u Olmo?", "Sígueme · Ep. 6: el extremo, el lunes")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("F1", "F2", "F3", "F4", "F5", "EXIGE")], hits=[T["LOOP"], T["REAL"], T["F2C"] + 3.4, T["TIP1"], T["TIP2"], T["TIP3"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "834-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
