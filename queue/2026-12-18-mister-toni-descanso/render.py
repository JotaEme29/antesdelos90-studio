"""Míster Toni n.º 7 · «Perdiendo dos a cero al descanso: ¿gritar o una sola idea?» (3D, voz clonada de Miguel). Enseñanza
para entrenadores: al descanso, primero respirar, luego una pregunta y UNA idea que se pueda hacer («si sube un lateral, el otro
se queda»). Personajes inventados (vuelven Hugo y Leo). Anunciado al final del n.º 6; cierre «Mañana, en Míster Toni…»
(experimento 14–20 dic). El 3D lo dibuja engine3d/ a partir de story3d.js; aquí, voz, rótulos y montaje.
Base: queue/2026-12-16-mister-toni-convocatoria/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "Toni pierde dos a cero al descanso.",
    "¿Grita o da una sola idea?",
    "Los dos goles fueron iguales.",
    "Hugo, el lateral izquierdo, sube al ataque.",
    "Y el lateral derecho, también.",
    "Atrás solo quedan Leo y el otro central.",
    "Pierden el balón y llega un pase largo a la espalda de Hugo.",
    "Leo sale a la banda a cerrar, y en el centro no queda nadie.",
    "Gol.",
    "En el vestuario, un jugador señala a Hugo.",
    "Toni lo corta: aquí no se señala a nadie.",
    "Primero, agua y respirar.",
    "Después, una pregunta: ¿por dónde nos llegaron los goles?",
    "Lo dicen ellos: por la espalda de los laterales, cuando suben los dos.",
    "Y una sola idea en la pizarra: si sube un lateral, el otro se queda.",
    "Se mete por dentro, junto a los centrales.",
    "Atrás quedan tres.",
    "Hugo puede seguir subiendo: por su banda es por donde más atacamos.",
    "Segunda parte.",
    "La misma jugada.",
    "Leo sale a la banda, pero detrás están el otro central y el lateral derecho.",
    "Despejan.",
    "Toni no grita.",
    "Solo levanta el pulgar.",
    "Terminan uno a dos.",
    "Pierden, pero ya no les llegan.",
    "Gritar sin decir qué hacer no corrige nada.",
    "Una idea clara, sí.",
    "Mañana, en Míster Toni: el crack que no pasa el balón.",
    "Al descanso, perdiendo: ¿levantar la voz o una idea con calma?",
]
KEYS = ["cero", "descanso.", "Grita", "idea?", "iguales.", "Hugo,", "izquierdo,", "derecho,", "Leo", "central.", "largo", "espalda",
        "banda", "centro", "Gol.", "señala", "corta:", "nadie.", "agua", "respirar.", "pregunta:", "goles?", "ellos:", "laterales.",
        "sola", "otro", "queda.", "dentro,", "tres.", "subiendo:", "atacamos.", "Segunda", "misma", "detrás", "derecho.", "Despejan.",
        "grita.", "pulgar.", "uno", "dos.", "llegan.", "Gritar", "nada.", "clara,", "Mañana,", "crack", "voz", "calma?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Grita o da una", GOLES="Los dos goles fueron", HUGO="Hugo, el lateral izquierdo", RB="Y el lateral derecho",
           ATRAS="Atrás solo quedan Leo", PIERDEN="Pierden el balón y", LEOSALE="Leo sale a la banda a", GOL="Gol",
           VEST="En el vestuario, un", CORTA="Toni lo corta", AGUA="Primero, agua y", PREGUNTA="Después, una pregunta",
           DICEN="Lo dicen ellos", IDEA="Y una sola idea", DENTRO="Se mete por dentro", TRES="Atrás quedan tres",
           HSIGUE="Hugo puede seguir", SEGUNDA="Segunda parte", MISMA="La misma jugada", LEO2="Leo sale a la banda, pero",
           DESPEJAN="Despejan", NOGRITA="Toni no grita", PULGAR="Solo levanta el pulgar", TERMINAN="Terminan uno a dos",
           PIERDEN2="Pierden, pero ya", LECCION="Gritar sin decir", CLARA="Una idea clara", SIG="Mañana, en Míster",
           PREG="Al descanso, perdiendo")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 3.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")
BLUE, RIVC = (36, 96, 206), (235, 235, 235)

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.toptitle(b, t, .15, T["GOLES"], "0-2 AL DESCANSO", "¿GRITAR O UNA IDEA?")
    C.badge(b, t, T["GOLES"], T["VEST"], "PRIMERA PARTE")
    C.namecard(b, t, T["HUGO"] + .2, T["RB"], "HUGO", "lateral izquierdo · sube")
    C.namecard(b, t, T["RB"] + .2, T["ATRAS"], "EL OTRO LATERAL", "también sube")
    C.namecard(b, t, T["ATRAS"] + .2, T["PIERDEN"], "LEO Y EL OTRO CENTRAL", "2 CONTRA 2")
    C.flash(b, t, T["GOL"], "GOL", "0-2")
    C.badge(b, t, T["VEST"], T["AGUA"], "VESTUARIO", "descanso")
    C.toptitle(b, t, T["CORTA"] + .2, T["AGUA"], "AQUÍ NO SE SEÑALA", "A NADIE")
    if T["AGUA"] <= t < T["IDEA"]:
        C.checklist(b, t, [(T["AGUA"] + .2, "1. Agua y respirar"), (T["PREGUNTA"] + .2, "2. Una pregunta"),
                           (T["DICEN"] + .4, "3. Lo dicen ellos")], title="EL DESCANSO", y=300, step=90)
    C.toptitle(b, t, T["IDEA"] + .3, T["HSIGUE"], "SI SUBE UN LATERAL,", "EL OTRO SE QUEDA")
    C.badge(b, t, T["HSIGUE"], T["SEGUNDA"], "HUGO SIGUE SUBIENDO", "por su banda atacamos")
    C.badge(b, t, T["SEGUNDA"], T["LEO2"], "SEGUNDA PARTE", "la misma jugada")
    C.namecard(b, t, T["LEO2"] + .2, T["DESPEJAN"] + .8, "ATRÁS, TRES", "los otros dos cubren")
    C.badge(b, t, T["NOGRITA"], T["TERMINAN"], "TONI NO GRITA")
    C.bigscore(b, t, T["TERMINAN"], T["LECCION"], "TONI", "RIVAL", 1, 2, "FINAL", BLUE, (200, 200, 200), y=560)
    if T["LECCION"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["LECCION"] + .2, "Gritar sin decir qué hacer: nada"), (T["CLARA"], "Una idea clara: sí")], title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "EL CRACK QUE NO PASA", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "¿LEVANTAR LA VOZ", "O UNA IDEA CON CALMA?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Voz alta o una idea?", "Mañana: el crack", "Míster Toni · Lo que pasa antes de los 90")

def scene(t, img=None):
    base = img if img is not None else Image.open(os.path.join(FR, f"f{int(round(t * FPS)):05d}.jpg")).convert("RGB")
    lay = Image.new("RGBA", (W2, H2), (0, 0, 0, 0)); overlay(lay, t)
    if lay.getbbox():
        small = lay.resize((W, H), Image.LANCZOS); base = base.convert("RGBA"); base.alpha_composite(small); base = base.convert("RGB")
    return base

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        tmp = os.path.join(BUILD, "sheet3d"); render3d([tmp, "--times", ",".join(f"{x:.2f}" for x in ts)])
        ims = [scene(x, Image.open(os.path.join(tmp, f"t{x:.2f}.jpg")).convert("RGB")).resize((540, 960)) for x in ts]
        sh = Image.new("RGB", (540 * len(ims), 960)); [sh.paste(im, (540 * i, 0)) for i, im in enumerate(ims)]; sh.save(out, quality=85)
    elif "--times" in sys.argv:
        print(json.dumps({k: round(v, 2) for k, v in T.items()}), round(TOTAL, 1))
    else:
        if "--skip3d" not in sys.argv:
            import concurrent.futures as cf
            n = int(round(TOTAL * FPS)); half = n // 2
            with cf.ThreadPoolExecutor(2) as ex:
                list(ex.map(render3d, [[FR, "--range", "0", str(half)], [FR, "--range", str(half), str(n + 1)]]))
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("GOLES", "VEST", "IDEA", "SEGUNDA", "SIG")], hits=[T["GOL"], T["DESPEJAN"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "281-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
