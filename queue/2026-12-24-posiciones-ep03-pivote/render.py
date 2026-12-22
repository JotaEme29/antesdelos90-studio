"""Las posiciones · Ep. 3 · El pivote (formato del 14-12-2026; 3D, voz clonada). Álex, el 6 del equipo de Toni, es el pivote
(1-4-3-3 con un solo pivote). Mismo esquema que el Ep. 2 (queue/2026-12-21-posiciones-ep02-lateral): gancho con la posición y la
pregunta → promesa «cinco momentos» → barra de 5 momentos jugados en 3D → giro «crees que / en realidad» (con balón: a veces su
mejor jugada es no recibirla) → tres tipos con un jugador (selección, sin escudos) → carta del puesto → próximo episodio y pregunta.
Mejoras del análisis del Ep. 1 (decisión del 21-12): frases de ≤ 7 s por idea y la pregunta de nombres fija en pantalla desde los
tipos. Contenido técnico: especialista en fútbol (encargo A, 22-12). Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""

import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "El pivote, ¿qué hace?",
    "Cinco momentos del partido.",
    "Uno: con balón.",
    "Se ofrece delante de los centrales, donde el delantero rival no lo tapa.",
    "Recibe de lado, con el cuerpo abierto, para jugar hacia delante.",
    "Crees que el pivote tiene que tocar todos los balones.",
    "En realidad, a veces su mejor jugada es no recibir.",
    "Se mueve, se lleva al rival y deja libre al interior.",
    "Dos: en ataque.",
    "Se queda detrás del balón, siempre a un pase.",
    "Si un compañero queda encerrado en la banda, recibe y cambia el juego al otro lado.",
    "Y con los centrales, vigila al rival que espera la contra.",
    "Tres: al perder el balón.",
    "Si está cerca, presiona enseguida al que roba.",
    "Si no llega, no se lanza.",
    "Se coloca delante de los centrales y tapa el pase por el centro.",
    "Cuatro: en defensa.",
    "Protege el espacio delante de los centrales.",
    "Si el balón va a la banda, se mueve hacia ese lado, sin dejar libre el centro.",
    "Si un central sale, baja a tapar el hueco.",
    "Cinco: al recuperar.",
    "Primero mira hacia delante: un pase rápido sorprende al rival desordenado.",
    "Si no hay pase, asegura el balón y deja que el equipo se ordene.",
    "Hay tres tipos de pivote.",
    "El que ordena y da pausa, como Rodri.",
    "El que recupera balones, como Moisés Caicedo.",
    "Y el que rompe líneas con un pase, como Leandro Paredes.",
    "¿Qué le exige el puesto?",
    "Mentalidad: pedir el balón aunque lo presionen o acabe de fallar.",
    "Físico: resistencia para moverse todo el partido y fuerza para proteger el balón.",
    "Técnica: control orientado y pase corto y largo con las dos piernas.",
    "Táctica: mirar antes de recibir y saber cuándo presionar y cuándo retroceder.",
    "En el episodio cuatro, el interior.",
    "¿Rodri, Caicedo o Paredes?",
    "Elige uno en comentarios.",
]
KEYS = ["pivote,", "hace?", "Cinco", "centrales,", "tapa.", "lado,", "delante.", "todos", "recibir.", "libre", "interior.", "detrás",
        "pase.", "encerrado", "cambia", "contra.", "presiona", "lanza.", "tapa", "centro.", "Protege", "banda,", "sale,", "hueco.",
        "delante:", "sorprende", "asegura", "tres", "Rodri.", "Caicedo.", "Paredes.", "exige", "interior.", "Paredes?", "comentarios."]
V = C.voice_clock(SCRIPT)
LAB = dict(PROM="Cinco momentos del", F1="Uno: con balón.", F1B="Se ofrece delante", F1C="Recibe de lado", CREES="Crees que el pivote",
           REAL="En realidad, a veces", F1D="Se mueve, se lleva", F2="Dos: en ataque.", F2B="Se queda detrás", F2C="Si un compañero queda",
           F2D="Y con los centrales", F3="Tres: al perder", F3B="Si está cerca", F3C="Si no llega", F3D="Se coloca delante",
           F4="Cuatro: en defensa.", F4B="Protege el espacio", F4C="Si el balón va a la banda", F4D="Si un central sale", F5="Cinco: al recuperar.",
           F5B="Primero mira hacia", F5C="Si no hay pase", TIPOS="Hay tres tipos", TIP1="El que ordena", TIP2="El que recupera",
           TIP3="Y el que rompe", EXIGE="¿Qué le exige", MEN="Mentalidad: pedir", FIS="Físico: resistencia", TEC="Técnica: control",
           TAC="Táctica: mirar", NEXT="En el episodio cuatro", PREG="¿Rodri, Caicedo")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 3.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["F1"], "CON BALÓN"), (T["F2"], "EN ATAQUE"), (T["F3"], "AL PERDER"), (T["F4"], "EN DEFENSA"), (T["F5"], "AL RECUPERAR")]
ESP, ECU, ARG = ((198, 11, 30), (255, 196, 0)), ((255, 209, 0), (0, 56, 147)), ((108, 172, 228), (245, 245, 245))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "LAS POSICIONES", "EP. 3")
    C.toptitle(b, t, .15, T["F1"] - .05, "EL PIVOTE,", "¿QUÉ HACE?", y=340)
    C.namecard(b, t, T["PROM"] + .2, T["F1"] - .1, "ÁLEX · EL 6", "pivote del equipo de Toni", y=1150)
    C.phasebar(b, t, STEPS, T["TIPOS"] - .05)
    C.badge(b, t, T["F1B"] + .2, T["F1C"], "DELANTE", "de los centrales", y=600)
    C.badge(b, t, T["F1C"] + .2, T["CREES"], "DE LADO", "cuerpo abierto", y=600)
    C.twist(b, t, T["CREES"], T["REAL"], T["F1D"] + .3, ("TOCA TODOS", "LOS BALONES"), ("A VECES", "NO RECIBIR"), y=480)
    C.badge(b, t, T["F1D"] + .3, T["F2"], "SE LO LLEVA", "y queda libre el interior", y=600)
    C.badge(b, t, T["F2B"] + .2, T["F2C"], "DETRÁS", "siempre a un pase", y=600)
    C.badge(b, t, T["F2C"] + .2, T["F2D"], "CAMBIO", "al otro lado", y=600)
    C.badge(b, t, T["F2D"] + .2, T["F3"], "VIGILA", "al que espera la contra", y=600)
    C.badge(b, t, T["F3B"] + .2, T["F3C"], "CERCA", "presiona", y=600)
    C.badge(b, t, T["F3C"] + .2, T["F4"], "LEJOS", "tapa el centro", y=600)
    C.badge(b, t, T["F4B"] + .2, T["F4C"], "DELANTE", "de los centrales", y=600)
    C.badge(b, t, T["F4C"] + .2, T["F4D"], "HACIA ESE LADO", "sin dejar libre el centro", y=600)
    C.badge(b, t, T["F4D"] + .2, T["F5"], "SALE EL CENTRAL", "el pivote tapa el hueco", y=600)
    C.badge(b, t, T["F5B"] + .2, T["F5C"], "HACIA DELANTE", "pase rápido", y=600)
    C.badge(b, t, T["F5C"] + .2, T["TIPOS"], "ASEGURA", "y el equipo se ordena", y=600)
    C.typecards(b, t, [(T["TIP1"], "ORDENA Y DA PAUSA", "RODRI", "España", *ESP),
                       (T["TIP2"], "RECUPERA BALONES", "MOISÉS CAICEDO", "Ecuador", *ECU),
                       (T["TIP3"], "ROMPE LÍNEAS CON UN PASE", "LEANDRO PAREDES", "Argentina", *ARG)], T["EXIGE"] - .05, y=330)
    C.toptitle(b, t, T["TIPOS"], T["TIP1"], "TRES TIPOS", "DE PIVOTE", y=340)
    C.poscard(b, t, T["EXIGE"], T["NEXT"] - .05, "PIVOTE", "6", [(T["MEN"], "MENTALIDAD", "Pedir el balón con presión o tras fallar"),
              (T["FIS"], "FÍSICO", "Resistencia y fuerza en el choque"), (T["TEC"], "TÉCNICA", "Control orientado, pase corto y largo"),
              (T["TAC"], "TÁCTICA", "Mirar antes; presionar o retroceder")], y=300)
    C.nextep(b, t, T["NEXT"], T["END"], "EL INTERIOR", y=420)
    # mejora del Ep. 3: la pregunta de nombres, fija abajo desde que entra el último tipo (para el que se va antes del final)
    C.badge(b, t, T["TIP3"] + .6, T["END"], "¿RODRI, CAICEDO O PAREDES?", "elige uno en comentarios", y=1225)
    cap_hide = t >= T["TIPOS"]                                                     # con tarjetas, carta y pregunta, solo la voz
    if t < T["END"] and not cap_hide: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Cuál eliges?", "Rodri, Caicedo o Paredes", "Las posiciones · Ep. 4: el interior")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("F1", "F2", "F3", "F4", "F5", "TIPOS", "EXIGE")], hits=[T["REAL"], T["TIP1"], T["TIP2"], T["TIP3"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "140-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
