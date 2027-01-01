"""Míster Toni n.º 18 · «El hijo del presidente: ¿lo convocas?» (3D motor v5: personas Rocketbox, capturas reales, planos
abiertos/de perfil/de espalda, sin boca que habla; voz clonada). Historia simple (Miguel, 28-12): una idea en una frase («el hijo
del presidente juega por lo que hace en el campo, con las reglas de todos»), un conflicto (el presidente pide que juegue su hijo),
un lugar (el campo), un salto de tiempo (el martes y el sábado siguientes) y tres personajes (Toni, Samu y el presidente).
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
    "Es el hijo del presidente del club. Y no se lo ha ganado.",
    "¿Lo convocas? Mira lo que hizo Toni.",
    "Samu entrena sin ganas: llega tarde a cada balón.",
    "Viernes. El presidente se acerca: Mañana juega Samu, ¿verdad?",
    "Lo fácil sería convocarlo y no tener problemas.",
    "Toni habla primero con Samu, aparte: Este sábado no vas.",
    "Si el martes y el jueves presionas cada balón, como todos, vuelves a la convocatoria.",
    "Al presidente, lo mismo: Tu hijo, con las mismas reglas que todos.",
    "El martes y el jueves, Samu presiona cada balón.",
    "El sábado, convocado: se lo ganó.",
    "Pruébalo el sábado: dile a cada uno qué tiene que hacer para jugar. También al hijo del presidente.",
    "¿Y tú? ¿Harías lo mismo, aunque te cueste el puesto: sí o no?",
    "Sígueme: el lunes, el extremo del equipo de Toni.",
]
KEYS = ["hijo", "presidente", "club.", "ganado.", "¿Lo", "convocas?", "Toni.", "Samu", "ganas:", "tarde", "balón.", "Viernes.",
        "Mañana", "juega", "¿verdad?", "fácil:", "convocarlo", "problemas.", "aparte:", "no", "vas.", "martes", "jueves", "primero",
        "presionar,", "convocatoria.", "mismo:", "reglas", "todos.", "primero", "convocado:", "ganó.", "Pruébalo", "cada", "uno",
        "jugar.", "También", "¿Y", "tú?", "puesto:", "Sígueme:", "lunes,", "extremo."]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Lo convocas?", SAMU="Samu entrena", VIERNES="Viernes. El presidente", FACIL="Lo fácil:", APARTE="Toni habla primero",
           SI="Si el martes", PRES="Al presidente,", MARTES="El martes y el jueves, Samu", JUEGA="El sábado, convocado:", PRUEBA="Pruébalo el sábado",
           PREG="¿Y tú?", SIG="Sígueme")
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
    C.toptitle(b, t, .1, T["SAMU"], "EL HIJO DEL PRESIDENTE", "¿LO CONVOCAS?", y=340)
    C.namecard(b, t, T["SAMU"] + .1, T["VIERNES"], "SAMU · EL 15", "llega tarde a cada balón", y=1150)
    C.badge(b, t, T["VIERNES"] + .1, T["FACIL"], "VIERNES", "el presidente se acerca a Toni")
    C.badge(b, t, T["FACIL"] + .1, T["APARTE"], "LO FÁCIL", "convocarlo y no tener problemas")
    C.badge(b, t, T["APARTE"] + .1, T["SI"], "PRIMERO, A SAMU", "aparte: este sábado no vas")
    C.badge(b, t, T["SI"] + .1, T["PRES"], "LO QUE TIENE QUE HACER", "presionar cada balón, como todos")
    C.badge(b, t, T["PRES"] + .1, T["MARTES"], "AL PRESIDENTE", "tu hijo, con las reglas de todos")
    C.badge(b, t, T["MARTES"] + .1, T["JUEGA"], "MARTES Y JUEVES", "Samu presiona cada balón")
    C.flash(b, t, T["JUEGA"] + .2, "¡CONVOCADO!", "se ganó el sitio", size=110)
    if T["PRUEBA"] <= t < T["PREG"]:
        C.checklist(b, t, [(T["PRUEBA"] + .3, "Dile a cada uno…"), (T["PRUEBA"] + 1.8, "qué tiene que hacer para jugar."),
                           (T["PRUEBA"] + 3.6, "También al hijo del presidente.")], title="PRUÉBALO EL SÁBADO", y=300, step=90)
    C.toptitle(b, t, T["PREG"], T["END"], "¿HARÍAS LO MISMO AUNQUE", "TE CUESTE EL PUESTO?", y=340)
    C.nextep(b, t, T["SIG"] + .1, T["END"], "EL LUNES: EL EXTREMO", y=1120)
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Harías lo mismo, aunque", "te cueste el puesto?", "Elige bando · el lunes, en Las posiciones: el extremo")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("SAMU", "VIERNES", "APARTE", "PRES", "MARTES", "PRUEBA", "SIG")], hits=[T["JUEGA"] + .2])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "349-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
