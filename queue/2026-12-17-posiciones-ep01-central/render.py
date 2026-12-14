"""Las posiciones · Ep. 1 · El central (piloto del formato nuevo, 14-12-2026; 3D, voz clonada).
Miguel, 14-12: «no lo lancemos tan simple… fácil de entender, deseable de ver, más dinámico y llamativo», en serie como
Míster Toni y adaptando lo que funciona en inglés («What does a CB actually do?», POV, tipos con jugador, carta del puesto).
Formato: gancho con la posición y la pregunta → promesa «cinco momentos» → barra de 5 momentos (con balón, ataque, al
perder, defensa, al recuperar) jugados en 3D por el equipo de Toni (Leo, el 4, es el central) → giro «crees que / en
realidad» → tres tipos con un jugador → carta del puesto (mentalidad, físico, técnica, táctica) → próximo episodio y pregunta.
El 3D lo dibuja engine3d/ con story3d.js; aquí, voz, rótulos y montaje. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "El central, ¿qué hace?",
    "Cinco momentos del partido.",
    "Si entiendes estos cinco, entiendes al central.",
    "Uno: con balón.",
    "Conduce hasta que un rival sale a presionarlo.",
    "Entonces, pase al compañero que ha quedado libre.",
    "Dos: en ataque.",
    "Adelanta la línea hasta el medio campo.",
    "Y vigila al delantero que espera la contra.",
    "Tres: al perder el balón.",
    "Crees que el central persigue al delantero.",
    "En realidad, primero mira el balón.",
    "Si nadie presiona al rival que tiene el balón, toda la línea retrocede.",
    "Si un compañero lo presiona, la línea se adelanta y el central sale a anticipar al delantero.",
    "Cuatro: en defensa.",
    "Si el lateral sale al extremo, el central se cierra detrás para cubrirlo.",
    "Y siempre entre el delantero y su propia portería.",
    "Cinco: al recuperar.",
    "Mira primero hacia delante: un pase rápido encuentra al rival desordenado.",
    "Si lo presionan, asegura: pase al compañero libre o despeje lejos.",
    "Hay tres tipos de central.",
    "El que sale a anticipar, como Cuti Romero.",
    "El que saca el balón jugando, como Pau Cubarsí.",
    "Y el líder que manda en la línea y gana por arriba, como Van Dijk.",
    "¿Qué le exige el puesto?",
    "Mentalidad: calma con balón, voz para mandar y olvidar rápido el error.",
    "Físico: arrancada, salto y fuerza en el choque.",
    "Técnica: pase corto y largo, control orientado, cabeceo y entrada limpia.",
    "Táctica: anticipar el pase y decidir cuándo salir y cuándo retroceder.",
    "En el episodio dos, el lateral.",
    "¿Qué central quieres en tu equipo: el que saca el balón jugando o el que nunca pierde un duelo?",
]
KEYS = ["central,", "hace?", "Cinco", "Conduce", "presionarlo.", "libre.", "Adelanta", "línea", "contra.", "persigue", "balón.",
        "retrocede.", "delantero.", "cubrirlo.", "portería.", "delante:", "asegura:", "tres", "anticipar,", "jugando,", "líder",
        "Romero.", "Cubarsí.", "Dijk.", "exige", "lateral.", "jugando", "duelo?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PROM="Cinco momentos del", F1="Uno: con balón.", F1B="Conduce hasta que", F1C="Entonces, pase al", F2="Dos: en ataque.",
           F2B="Adelanta la línea", F2C="Y vigila al delantero", F3="Tres: al perder", CREES="Crees que el central", REAL="En realidad, primero",
           F3B="Si nadie presiona", F3C="Si un compañero lo", F4="Cuatro: en defensa.", F4B="Si el lateral sale", F4C="Y siempre entre",
           F5="Cinco: al recuperar.", F5B="Mira primero hacia", F5C="Si lo presionan,", TIPOS="Hay tres tipos", TIP1="El que sale a anticipar",
           TIP2="El que saca el balón jugando, como", TIP3="Y el líder", EXIGE="¿Qué le exige", MEN="Mentalidad: calma", FIS="Físico: arrancada",
           TEC="Técnica: pase corto", TAC="Táctica: anticipar", NEXT="En el episodio dos", PREG="¿Qué central quieres")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 3.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["F1"], "CON BALÓN"), (T["F2"], "EN ATAQUE"), (T["F3"], "AL PERDER"), (T["F4"], "EN DEFENSA"), (T["F5"], "AL RECUPERAR")]
ARG, ESP, NED = ((108, 172, 228), (245, 245, 245)), ((198, 11, 30), (255, 196, 0)), ((255, 102, 0), (245, 245, 245))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "LAS POSICIONES", "EP. 1")
    C.toptitle(b, t, .15, T["F1"] - .05, "EL CENTRAL,", "¿QUÉ HACE?", y=340)
    C.namecard(b, t, T["PROM"] + .2, T["F1"] - .1, "LEO · EL 4", "central del equipo de Toni", y=1150)
    C.phasebar(b, t, STEPS, T["TIPOS"] - .05)
    C.twist(b, t, T["CREES"], T["REAL"], T["F3B"] + .2, ("PERSIGUE", "AL DELANTERO"), ("MIRA PRIMERO", "EL BALÓN"), y=560)
    C.typecards(b, t, [(T["TIP1"], "SALE A ANTICIPAR", "CUTI ROMERO", "Argentina", *ARG),
                       (T["TIP2"], "SACA EL BALÓN JUGANDO", "PAU CUBARSÍ", "España", *ESP),
                       (T["TIP3"], "LÍDER Y JUEGO AÉREO", "VAN DIJK", "Países Bajos", *NED)], T["EXIGE"] - .05, y=330)
    C.toptitle(b, t, T["TIPOS"], T["TIP1"], "TRES TIPOS", "DE CENTRAL", y=340)
    C.poscard(b, t, T["EXIGE"], T["NEXT"] - .05, "CENTRAL", "4", [(T["MEN"], "MENTALIDAD", "Calma con balón, voz y olvidar el error"),
              (T["FIS"], "FÍSICO", "Arrancada, salto y fuerza en el choque"), (T["TEC"], "TÉCNICA", "Pase corto y largo, cabeceo, entrada limpia"),
              (T["TAC"], "TÁCTICA", "Anticipar y decidir: salir o retroceder")], y=300)
    C.nextep(b, t, T["NEXT"], T["END"], "EL LATERAL", y=420)
    C.toptitle(b, t, T["PREG"], T["END"], "¿QUÉ CENTRAL", "QUIERES?", y=640)
    cap_hide = (T["TIPOS"] <= t < T["EXIGE"]) or (T["EXIGE"] <= t < T["NEXT"])       # con tarjetas y carta, solo la voz
    if t < T["END"] and not cap_hide: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Juega o gana duelos?", "¿Qué central quieres?", "Las posiciones · Ep. 2: el lateral")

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
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "184-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
