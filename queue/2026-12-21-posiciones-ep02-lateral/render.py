"""Las posiciones · Ep. 2 · El lateral (formato del 14-12-2026; 3D, voz clonada). Hugo, el 3 del equipo de Toni, es el
lateral izquierdo. Mismo esquema que el Ep. 1 (queue/2026-12-17-posiciones-ep01-central): gancho con la posición y la pregunta →
promesa «cinco momentos» → barra de 5 momentos jugados en 3D → giro «crees que / en realidad» (en ataque: depende del extremo,
lateral y extremo se compensan) → tres tipos con un jugador (selección, sin escudos) → carta del puesto → próximo episodio y pregunta.
Contenido técnico: especialista en fútbol (encargo A, 18-12). Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "El lateral, ¿qué hace?",
    "Cinco momentos del partido.",
    "Si entiendes estos cinco, entiendes al lateral.",
    "Uno: con balón.",
    "Se abre pegado a la banda, con el cuerpo de cara al campo.",
    "Si el extremo rival sale a presionarlo, se la pasa al compañero que queda libre.",
    "Dos: en ataque.",
    "Crees que el lateral siempre va por la banda.",
    "En realidad, depende del extremo.",
    "Si el extremo se queda abierto, el lateral sube por dentro.",
    "Si el extremo se mete por dentro, el lateral sube por fuera y centra.",
    "Tres: al perder el balón.",
    "Si está cerca, presiona al que lo roba.",
    "Si está lejos, vuelve corriendo en diagonal, hacia su portería, no hacia la banda.",
    "Mientras vuelve, el pivote o el central cubre su espacio.",
    "Cuatro: en defensa.",
    "Contra el extremo rival, se coloca de lado y no se lanza.",
    "Lo lleva hacia la banda, lejos de la portería.",
    "Si el balón está en la otra banda, se cierra hacia los centrales y vigila el segundo palo.",
    "Cinco: al recuperar.",
    "Si recupera él, primero mira hacia delante: un pase al espacio para el extremo.",
    "Si recupera un compañero, se abre rápido para darle una opción por fuera.",
    "Hay tres tipos de lateral.",
    "El que sube y centra, como Nuno Mendes.",
    "El que se mete por dentro como un centrocampista, como Alexander-Arnold.",
    "Y el que defiende primero y gana duelos, como Piero Hincapié.",
    "¿Qué le exige el puesto?",
    "Mentalidad: volver aunque esté cansado y valentía en el uno contra uno.",
    "Físico: velocidad y resistencia para subir y bajar todo el partido.",
    "Técnica: control orientado, pase, centro y entrada sin tirarse al suelo.",
    "Táctica: saber cuándo subir, por dónde, y mantenerse en línea con los centrales.",
    "En el episodio tres, el pivote.",
    "¿Qué lateral quieres en tu equipo: el que llega a línea de fondo o el que nunca deja pasar al extremo rival?",
]
KEYS = ["lateral,", "hace?", "Cinco", "banda,", "campo.", "libre.", "banda.", "extremo.", "abierto,", "dentro.", "fuera", "centra.",
        "presiona", "diagonal,", "portería,", "cubre", "lado", "lanza.", "segundo", "palo.", "delante:", "espacio", "fuera.", "tres",
        "Mendes.", "Alexander-Arnold.", "Hincapié.", "exige", "pivote.", "fondo", "rival?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PROM="Cinco momentos del", F1="Uno: con balón.", F1B="Se abre pegado", F1C="Si el extremo rival", F2="Dos: en ataque.",
           CREES="Crees que el lateral", REAL="En realidad, depende", F2B="Si el extremo se queda", F2C="Si el extremo se mete",
           F3="Tres: al perder", F3B="Si está cerca", F3C="Si está lejos", F3D="Mientras vuelve", F4="Cuatro: en defensa.",
           F4B="Contra el extremo rival", F4C="Lo lleva hacia", F4D="Si el balón está en la otra", F5="Cinco: al recuperar.",
           F5B="Si recupera él", F5C="Si recupera un compañero", TIPOS="Hay tres tipos", TIP1="El que sube y centra",
           TIP2="El que se mete por dentro como", TIP3="Y el que defiende", EXIGE="¿Qué le exige", MEN="Mentalidad: volver",
           FIS="Físico: velocidad", TEC="Técnica: control", TAC="Táctica: saber", NEXT="En el episodio tres", PREG="¿Qué lateral quieres")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 3.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["F1"], "CON BALÓN"), (T["F2"], "EN ATAQUE"), (T["F3"], "AL PERDER"), (T["F4"], "EN DEFENSA"), (T["F5"], "AL RECUPERAR")]
POR, ENG, ECU = ((200, 16, 46), (0, 102, 51)), ((245, 245, 245), (206, 17, 36)), ((255, 209, 0), (0, 56, 147))

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.epbadge(b, t, .1, T["END"], "LAS POSICIONES", "EP. 2")
    C.toptitle(b, t, .15, T["F1"] - .05, "EL LATERAL,", "¿QUÉ HACE?", y=340)
    C.namecard(b, t, T["PROM"] + .2, T["F1"] - .1, "HUGO · EL 3", "lateral izquierdo del equipo de Toni", y=1150)
    C.phasebar(b, t, STEPS, T["TIPOS"] - .05)
    C.twist(b, t, T["CREES"], T["REAL"], T["F2B"] + .2, ("SIEMPRE VA", "POR LA BANDA"), ("DEPENDE", "DEL EXTREMO"), y=560)
    C.badge(b, t, T["F2B"] + .2, T["F2C"], "EXTREMO ABIERTO", "lateral por dentro", y=600)
    C.badge(b, t, T["F2C"] + .2, T["F3"], "EXTREMO DENTRO", "lateral por fuera", y=600)
    C.badge(b, t, T["F3B"] + .2, T["F3C"], "CERCA", "presiona", y=600)
    C.badge(b, t, T["F3C"] + .2, T["F4"], "LEJOS", "vuelve en diagonal", y=600)
    C.badge(b, t, T["F4B"] + .2, T["F4D"], "DE LADO", "sin lanzarse", y=600)
    C.badge(b, t, T["F4D"] + .2, T["F5"], "BALÓN LEJOS", "se cierra", y=600)
    C.typecards(b, t, [(T["TIP1"], "SUBE Y CENTRA", "NUNO MENDES", "Portugal", *POR),
                       (T["TIP2"], "SE METE POR DENTRO", "ALEXANDER-ARNOLD", "Inglaterra", *ENG),
                       (T["TIP3"], "DEFIENDE PRIMERO", "PIERO HINCAPIÉ", "Ecuador", *ECU)], T["EXIGE"] - .05, y=330)
    C.toptitle(b, t, T["TIPOS"], T["TIP1"], "TRES TIPOS", "DE LATERAL", y=340)
    C.poscard(b, t, T["EXIGE"], T["NEXT"] - .05, "LATERAL", "3", [(T["MEN"], "MENTALIDAD", "Volver cansado y valentía en el 1 contra 1"),
              (T["FIS"], "FÍSICO", "Velocidad y resistencia: subir y bajar"), (T["TEC"], "TÉCNICA", "Control orientado, pase, centro, entrada"),
              (T["TAC"], "TÁCTICA", "Cuándo subir, por dónde y en línea")], y=300)
    C.nextep(b, t, T["NEXT"], T["END"], "EL PIVOTE", y=420)
    C.toptitle(b, t, T["PREG"], T["END"], "¿QUÉ LATERAL", "QUIERES?", y=560)
    cap_hide = (T["TIPOS"] <= t < T["EXIGE"]) or (T["EXIGE"] <= t < T["NEXT"])       # con tarjetas y carta, solo la voz
    if t < T["END"] and not cap_hide: C.caption_chunks(b, t, WORDS, KEYS, y=1330)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Sube o no deja pasar?", "¿Qué lateral quieres?", "Las posiciones · Ep. 3: el pivote")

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
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "148-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
