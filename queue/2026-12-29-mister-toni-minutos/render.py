"""Míster Toni n.º 15 · «Minutos para todos o juegan los mejores» (3D motor v5: personas Rocketbox con la equipación del equipo,
capturas reales, planos abiertos/de perfil/de espalda; voz clonada de Miguel). Primer Toni con las historias simples (Miguel, 28-12):
una idea en una frase («los minutos se dicen antes del partido y se cumplen, vaya como vaya»), un conflicto (empate a uno, quedan
veinte minutos y Dani no ha jugado), un lugar (el campo, el sábado), un salto de tiempo (el lunes) y tres personajes (Toni, Dani, Bruno).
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
    "Empate a uno, quedan veinte minutos y Dani no ha jugado.",
    "¿Lo metes o juegan los mejores? Lo que hizo Toni molestó a su mejor jugador.",
    "Casi todos esperarían a ir ganando y lo meterían en el último minuto.",
    "Pero el viernes, Toni le dijo a Dani: el sábado juegas los últimos veinte.",
    "Toni cumple: entra Dani.",
    "Bruno, el mejor, protesta: ¡míster, ahora no, nos jugamos el partido!",
    "Toni lo tiene claro: si los minutos dependen del marcador, el suplente nunca juega cuando importa.",
    "Y un día, ese chico deja de venir.",
    "Terminan uno a uno. El lunes, Dani es el primero en llegar.",
    "Pruébalo el sábado: antes del partido, dile a cada uno cuántos minutos juega. Y cúmplelo, vaya como vaya.",
    "¿Y tú? ¿Minutos para todos o juegan los mejores?",
    "Sígueme: el jueves, la posición de Bruno: el mediapunta.",
]
KEYS = ["Empate", "veinte", "Dani", "jugado.", "¿Lo", "metes", "mejores?", "molestó", "último", "minuto.", "viernes,", "últimos", "cumple:",
        "entra", "Bruno", "protesta", "¡míster,", "ahora", "no,", "claro:", "marcador,", "nunca", "importa.", "deja", "venir.", "uno", "lunes,",
        "primero", "Pruébalo", "sábado:", "minutos", "cúmplelo,", "¿Y", "tú?", "todos", "Sígueme:", "jueves,", "mediapunta."]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Lo metes", ENFADO="Lo que hizo Toni", CASI="Casi todos", VIERNES="Pero el viernes", CUMPLE="Toni cumple",
           BRUNO="Bruno, el mejor", CLARO="Toni lo tiene claro", DEJA="Y un día, ese chico", TERMINAN="Terminan uno a uno", LUNES="El lunes, Dani",
           PRUEBA="Pruébalo el sábado", CUMPLELO="Y cúmplelo", PREG="¿Y tú?", SIG="Sígueme")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 2.8
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.toptitle(b, t, .1, T["CASI"], "DANI AÚN", "NO HA JUGADO")
    C.badge(b, t, .1, T["CASI"], "1-1 · QUEDAN 20'", None, y=470)
    C.namecard(b, t, .3, T["ENFADO"], "DANI · EL 14", "suplente del equipo de Toni")
    C.badge(b, t, T["CASI"] + .1, T["VIERNES"], "LO DE CASI TODOS", "esperar a ir ganando")
    C.badge(b, t, T["VIERNES"] + .1, T["CUMPLE"], "EL VIERNES, TONI LE DIJO", "«Juegas los últimos 20»")
    C.flash(b, t, T["CUMPLE"] + .3, "TONI CUMPLE", "entra Dani", size=110)
    C.badge(b, t, T["BRUNO"] + .1, T["CLARO"], "BRUNO · EL 10", "su mejor jugador")
    if T["CLARO"] <= t < T["TERMINAN"]:
        C.checklist(b, t, [(T["CLARO"] + .1, "Los minutos no dependen del marcador."), (T["DEJA"] + .1, "Si no, el suplente deja de venir.")],
                    title="LO QUE PIENSA TONI", y=300, step=90)
    C.badge(b, t, T["TERMINAN"] + .1, T["LUNES"], "TERMINAN 1-1", None)
    C.badge(b, t, T["LUNES"] + .1, T["PRUEBA"], "EL LUNES", "Dani, el primero en llegar")
    if T["PRUEBA"] <= t < T["PREG"]:
        C.checklist(b, t, [(T["PRUEBA"] + .3, "Antes del partido: a cada uno, sus minutos."), (T["CUMPLELO"] + .1, "Y cúmplelo, vaya como vaya.")],
                    title="PRUÉBALO EL SÁBADO", y=300, step=90)
    C.toptitle(b, t, T["PREG"], T["END"], "¿MINUTOS PARA TODOS", "O LOS MEJORES?")
    C.nextep(b, t, T["SIG"] + .1, T["END"], "JUEVES: LA POSICIÓN DE BRUNO", y=1120)
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Minutos para todos", "o juegan los mejores?", "Elige bando · el jueves, la posición de Bruno: el mediapunta")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("CASI", "VIERNES", "CLARO", "TERMINAN", "PRUEBA", "SIG")], hits=[T["CUMPLE"] + .3, T["BRUNO"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "614-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
