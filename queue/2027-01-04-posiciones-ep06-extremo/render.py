"""Las posiciones · Ep. 6 · El extremo (formato del 14-12-2026; 3D, motor v3 y movimiento fluido v3.1; voz clonada).
Nico, el 11 del equipo de Toni, es el extremo izquierdo de un 1-4-3-3 (Hugo, el 3, es su lateral). Modelo: el Ep. 5.
Gancho en movimiento (Nico conduce hacia la cámara) → «cinco momentos» + segundo bucle («en el segundo, casi todos se equivocan») →
barra de 5 momentos en 3D → «Sígueme» hacia el segundo 20 → giro en el segundo momento («crees que va siempre pegado a la línea /
en realidad, se compensa con su lateral») → tipos dentro del quinto momento → carta del puesto → pregunta → Ep. 7 el jueves.
Contenido: especialista en fútbol (encargo A, 01-01). Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "El extremo, ¿qué hace?",
    "Cinco momentos del partido.",
    "Y en el segundo, casi todos se equivocan.",
    "Uno: con balón.",
    "Antes de pedirla, se separa del lateral rival.",
    "Si recibe pegado a él, ya llega tarde.",
    "Recibe con el cuerpo abierto: ve el balón, al lateral rival y la portería.",
    "Sígueme y te explico una posición cada lunes y jueves.",
    "Dos: en ataque.",
    "Crees que el extremo va siempre pegado a la línea.",
    "En realidad, se reparte la banda con su lateral.",
    "Si el lateral sube por fuera, el extremo entra por dentro.",
    "Si el lateral se queda, el extremo se abre pegado a la línea.",
    "Si el lateral rival está solo, lo encara. Si le llega un segundo defensor, se la pasa al compañero libre.",
    "Tres: al perder el balón.",
    "Presiona en el acto al que le quitó el balón y le tapa el pase hacia dentro.",
    "Si no llega, vuelve corriendo a su sitio. Nada de protestar.",
    "Cuatro: en defensa.",
    "Vigila al lateral rival y le cierra el pase por dentro.",
    "Si el rival avanza por su banda, lo lleva hacia fuera, lejos del centro.",
    "Si el extremo se queda arriba esperando, su lateral se queda solo contra dos.",
    "Cinco: al recuperar.",
    "Si hay espacio, lo primero, la profundidad: corre al espacio a la espalda del lateral rival.",
    "En diagonal hacia la portería, no pegado a la línea.",
    "Hay tres tipos de extremo.",
    "El que encara y desborda, como Vinícius.",
    "El que presiona y no para, como el colombiano Luis Díaz.",
    "Y el que llega al área y marca, como Raphinha.",
    "¿Qué le exige el puesto?",
    "Mentalidad: volver a encarar aunque el último regate saliera mal.",
    "Físico: arrancar en dos pasos, y repetir sprints de ida y vuelta.",
    "Técnica: conducir rápido, y centrar o tirar con las dos piernas.",
    "Táctica: mirar a su lateral para saber si va por dentro o por fuera.",
    "¿Vinícius, Luis Díaz o Raphinha?",
    "Elige uno en comentarios.",
    "El jueves, episodio siete: el delantero centro. Sígueme.",
]
KEYS = ["extremo,", "hace?", "Cinco", "segundo,", "equivocan.", "separa", "rival.", "pegado", "tarde.", "abierto:", "portería.",
        "Sígueme", "lunes", "Crees", "línea.", "reparte", "banda", "fuera,", "dentro.", "abre", "encara.", "libre.",
        "acto", "tapa", "dentro.", "corriendo", "protestar.", "Vigila", "cierra", "dentro.", "fuera,", "arriba", "solo", "dos.",
        "profundidad:", "espalda", "diagonal", "línea."]
V = C.voice_clock(SCRIPT)
LAB = dict(PROM="Cinco momentos del", LOOP="Y en el segundo", F1="Uno: con balón.", F1B="Antes de pedirla", F1C="Si recibe pegado",
           F1D="Recibe con el cuerpo", SIG="Sígueme y te explico", F2="Dos: en ataque.", CREES="Crees que el extremo",
           REAL="En realidad, se reparte", F2S="Si el lateral sube", F2Q="Si el lateral se queda", F2E="Si el lateral rival",
           F3="Tres: al perder", F3B="Presiona en el acto", F3C="Si no llega", F4="Cuatro: en defensa.", F4B="Vigila al lateral",
           F4C="Si el rival avanza", F4D="Si el extremo se queda", F5="Cinco: al recuperar.", F5B="Si hay espacio, lo primero",
           F5C="En diagonal hacia", TIPOS="Hay tres tipos", TIP1="El que encara", TIP2="El que presiona y no para",
           TIP3="Y el que llega al área", EXIGE="¿Qué le exige", MEN="Mentalidad: volver", FIS="Físico: arrancar", TEC="Técnica: conducir",
           TAC="Táctica: mirar", PREG="¿Vinícius, Luis", NEXT="El jueves, episodio")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .5
TOTAL = T["END"] + 2.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["F1"], "CON BALÓN"), (T["F2"], "EN ATAQUE"), (T["F3"], "AL PERDER"), (T["F4"], "EN DEFENSA"), (T["F5"], "AL RECUPERAR")]
BRA, COL = ((255, 223, 0), (0, 151, 57)), ((252, 209, 22), (0, 56, 147))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "LAS POSICIONES", "EP. 6")
    C.toptitle(b, t, .15, T["LOOP"] - .05, "EL EXTREMO,", "¿QUÉ HACE?", y=340)
    C.toptitle(b, t, T["LOOP"], T["F1"] - .05, "EN EL SEGUNDO,", "CASI TODOS FALLAN", y=340)
    C.namecard(b, t, T["PROM"] + .2, T["F1"] - .1, "NICO · EL 11", "extremo izquierdo del equipo de Toni", y=600)
    C.phasebar(b, t, STEPS, T["EXIGE"] - .05)
    C.badge(b, t, T["F1B"] + .2, T["F1C"], "SE SEPARA", "del lateral rival, antes de pedirla", y=600)
    C.badge(b, t, T["F1C"] + .2, T["F1D"], "PEGADO A ÉL", "llega tarde", y=600)
    C.badge(b, t, T["F1D"] + .2, T["SIG"], "CUERPO ABIERTO", "balón, lateral y portería", y=600)
    C.badge(b, t, T["SIG"] + .1, T["F2"], "SÍGUEME", "una posición cada lunes y jueves", y=600)
    C.twist(b, t, T["CREES"], T["REAL"], T["F2S"], ("SIEMPRE", "PEGADO A LA LÍNEA"), ("SE REPARTE LA BANDA", "CON SU LATERAL"), y=480)
    C.badge(b, t, T["F2S"] + .2, T["F2Q"], "EL LATERAL, POR FUERA", "el extremo, por dentro", y=600)
    C.badge(b, t, T["F2Q"] + .2, T["F2E"], "EL LATERAL SE QUEDA", "el extremo se abre a la línea", y=600)
    C.badge(b, t, T["F2E"] + .2, T["F3"], "SOLO: LO ENCARA", "si llega otro: al compañero libre", y=600)
    C.badge(b, t, T["F3B"] + .2, T["F3C"], "PRESIONA EN EL ACTO", "y tapa el pase hacia dentro", y=600)
    C.badge(b, t, T["F3C"] + .2, T["F4"], "SI NO LLEGA", "vuelve corriendo a su sitio", y=600)
    C.badge(b, t, T["F4B"] + .2, T["F4C"], "LE CIERRA POR DENTRO", "y vigila al lateral rival", y=600)
    C.badge(b, t, T["F4C"] + .2, T["F4D"], "HACIA FUERA", "lejos del centro", y=600)
    C.badge(b, t, T["F4D"] + .2, T["F5"], "SE QUEDA ARRIBA", "su lateral, solo contra dos", y=600)
    C.badge(b, t, T["F5B"] + .2, T["F5C"], "PROFUNDIDAD", "a la espalda del lateral rival", y=600)
    C.badge(b, t, T["F5C"] + .2, T["TIPOS"], "EN DIAGONAL", "hacia la portería", y=600)
    C.typecards(b, t, [(T["TIP1"], "ENCARA Y DESBORDA", "VINÍCIUS", "Brasil", *BRA),
                       (T["TIP2"], "PRESIONA Y NO PARA", "LUIS DÍAZ", "Colombia", *COL),
                       (T["TIP3"], "LLEGA AL ÁREA Y MARCA", "RAPHINHA", "Brasil", *BRA)], T["EXIGE"] - .05, y=470, h=215)
    C.poscard(b, t, T["EXIGE"], T["PREG"] - .05, "EXTREMO", "11", [(T["MEN"], "MENTALIDAD", "Volver a encarar, aunque falle"),
              (T["FIS"], "FÍSICO", "Arrancar en dos pasos, ida y vuelta"), (T["TEC"], "TÉCNICA", "Conducir rápido, las dos piernas"),
              (T["TAC"], "TÁCTICA", "Mirar a su lateral: ¿dentro o fuera?")], y=300)
    C.badge(b, t, T["PREG"], T["END"], "¿VINÍCIUS, DÍAZ O RAPHINHA?", "elige uno en comentarios", y=1262)
    C.toptitle(b, t, T["PREG"], T["NEXT"], "¿QUÉ EXTREMO", "ELIGES?", y=340)
    C.toptitle(b, t, T["NEXT"], T["END"], "SÍGUEME", "EL JUEVES, EPISODIO 7", y=340)
    C.nextep(b, t, T["NEXT"], T["END"], "EL DELANTERO CENTRO", y=620)
    cap_hide = T["TIPOS"] <= t
    if t < T["END"] and not cap_hide: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Vinícius, Luis Díaz", "o Raphinha?", "Sígueme · Ep. 7: el delantero centro, el jueves")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("F1", "F2", "F3", "F4", "F5", "EXIGE")], hits=[T["LOOP"], T["REAL"], T["TIP1"], T["TIP2"], T["TIP3"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "738-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
