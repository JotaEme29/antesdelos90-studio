"""Míster Toni n.º 12 · «El chico que se lesiona y deja de venir» (3D, voz clonada de Miguel).
Enseñanza para entrenadores y padres: un lesionado no deja de ser del equipo. Toni se equivoca primero (un «mejórate, ya volverás»
y se olvida); lo corrige: llama a la familia («¿cómo estás?», no «¿cuándo vuelves?»), lo invita si el médico y la familia lo ven bien
y le da una tarea (mirar la banda izquierda). Personajes inventados: Nico (extremo izquierdo, el nuevo, del n.º 9), Hugo (el 3),
Álex (el 6), Leo (el 4). Anuncia el n.º 13 (el árbitro de dieciséis años, sáb 26-12). Contenido del especialista (encargo A, 23-12).
Base: queue/2026-12-23-mister-toni-capitan/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))

# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "Nico se lesiona y deja de venir.",
    "¿Es cosa suya o de su entrenador?",
    "Es jueves.",
    "Nico se tuerce el tobillo en un rondo.",
    "Un esguince: varias semanas sin jugar.",
    "Toni le manda un mensaje: mejórate, ya volverás.",
    "Y se olvida.",
    "La primera semana, todos preguntan por él.",
    "Luego otro juega en su banda.",
    "Y ya nadie pregunta.",
    "Tres semanas después, en la charla antes del partido, Toni cuenta cuántos son.",
    "Falta uno.",
    "Nadie lo había notado.",
    "Ni Toni.",
    "Ese es su error: para él, el equipo eran los que juegan.",
    "Esa tarde llama a casa y habla con Nico.",
    "No le pregunta cuándo vuelve.",
    "Le pregunta: ¿cómo estás?",
    "Nico le dice: pensé que si no podía jugar, no tenía que venir.",
    "Toni responde: puedes venir cuando quieras, si el médico y tu familia lo ven bien.",
    "El jueves, Nico se sienta junto a Toni.",
    "Toni le da una tarea: mira la banda izquierda y luego me cuentas.",
    "El sábado, Nico está con el equipo, con su ropa del club.",
    "En el descanso, Toni le pregunta: ¿qué ves?",
    "Nico dice: Hugo sube y nadie le cubre la espalda.",
    "Toni se lo dice a Álex.",
    "Y Álex se queda a cubrirla.",
    "Un lesionado no deja de ser del equipo.",
    "Mañana, en Míster Toni: el árbitro de dieciséis años.",
    "Un chico lesionado, sin jugar: ¿al campo o a casa?",
]
KEYS = ["Nico", "lesiona", "venir.", "suya", "entrenador?", "jueves.", "tobillo", "esguince:", "semanas", "mensaje:", "olvida.",
        "primera", "preguntan", "banda.", "nadie", "Tres", "charla", "Falta", "notado.", "Toni.", "error:", "juegan.", "llama", "Nico.",
        "cuándo", "¿cómo", "estás?", "pensé", "jugar,", "venir.", "quieras,", "médico", "tarea:", "izquierda", "cuentas.", "club.",
        "descanso,", "ves?", "Hugo", "espalda.", "Álex.", "cubrirla.", "lesionado", "equipo.", "árbitro", "dieciséis", "campo", "casa?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Es cosa suya", JUE="Es jueves.", TUERCE="Nico se tuerce", ESG="Un esguince", MSG="Toni le manda", OLVIDA="Y se olvida",
           PRIM="La primera semana", OTRO="Luego otro juega", NADIE="Y ya nadie", TRES="Tres semanas", FALTA="Falta uno", NOTADO="Nadie lo había",
           NIEL="Ni Toni", ERROR="Ese es su error", TARDE="Esa tarde llama", NOPREG="No le pregunta", COMO="Le pregunta: ¿cómo",
           PENSE="Nico le dice", RESP="Toni responde", JUE2="El jueves, Nico", TAREA="Toni le da una tarea", SAB="El sábado, Nico está",
           DESC="En el descanso", VE="Nico dice: Hugo", ALEX="Toni se lo dice", CUBRE="Y Álex se queda", LECCION="Un lesionado no",
           SIG="Mañana, en Míster Toni", PREG="Un chico lesionado")
T = {k: V.at(p) for k, p in LAB.items()}
T["END"] = V.OFF + V.T[-1][1] + .6
TOTAL = T["END"] + 3.6
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
BUILD = os.path.join(ROOT, "build", SLUG); FR = os.path.join(BUILD, "frames3d")

def render3d(args):
    os.makedirs(BUILD, exist_ok=True); tj = os.path.join(BUILD, "timings.json")
    json.dump({"T": T, "TOTAL": TOTAL}, open(tj, "w"))
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), tj, *args], check=True, cwd=os.path.join(ROOT, "engine3d"))

def overlay(b, t):
    C.toptitle(b, t, .15, T["JUE"], "SE LESIONA", "Y DEJA DE VENIR")
    C.namecard(b, t, .3, T["PREGH"], "NICO · EXTREMO IZQUIERDO", "el nuevo")
    C.badge(b, t, T["ESG"] + .1, T["MSG"], "ESGUINCE DE TOBILLO", "varias semanas sin jugar")
    C.badge(b, t, T["MSG"] + .2, T["PRIM"], "«MEJÓRATE, YA VOLVERÁS»", "y Toni se olvida")
    if T["PRIM"] <= t < T["TRES"]:
        C.checklist(b, t, [(T["PRIM"] + .1, "Semana 1: preguntan por él"), (T["OTRO"], "Otro juega en su banda"),
                           (T["NADIE"], "Ya nadie pregunta")], title="SIN NICO", y=300, step=90)
    C.badge(b, t, T["TRES"] + .2, T["FALTA"], "TRES SEMANAS DESPUÉS", "la charla antes del partido")
    C.flash(b, t, T["FALTA"] + .2, "FALTA UNO", "y nadie lo había notado", size=110)
    C.flash(b, t, T["ERROR"] + .5, "SU ERROR", "el equipo eran los que juegan", size=100)
    if T["TARDE"] <= t < T["JUE2"]:
        C.checklist(b, t, [(T["NOPREG"], "NO: ¿Cuándo vuelves?"), (T["COMO"], "SÍ: ¿Cómo estás?"),
                           (T["PENSE"], "NICO: Pensé que no tenía que venir."), (T["RESP"], "TONI: Ven, si el médico lo ve bien.")],
                    title="LA LLAMADA", y=300, step=90)
    C.badge(b, t, T["RESP"] + 1.6, T["JUE2"], "SI EL MÉDICO Y SU FAMILIA", "lo ven bien")
    C.badge(b, t, T["JUE2"] + .1, T["TAREA"], "JUEVES", "Nico, junto a Toni")
    C.badge(b, t, T["TAREA"] + .2, T["SAB"], "SU TAREA", "«mira la banda izquierda»")
    C.badge(b, t, T["SAB"] + .1, T["DESC"], "SÁBADO", "Nico, con el equipo")
    C.badge(b, t, T["DESC"] + .2, T["VE"], "EL DESCANSO", "«¿Qué ves?»")
    C.badge(b, t, T["VE"] + .2, T["LECCION"], "NICO", "«a Hugo nadie le cubre la espalda»")
    if T["LECCION"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["LECCION"] + .1, "Un lesionado no deja"), (T["LECCION"] + 1.2, "de ser del equipo.")],
                    title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "EL ÁRBITRO DE 16 AÑOS", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "LESIONADO, SIN JUGAR:", "¿AL CAMPO O A CASA?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Al campo o a casa?", "Mañana: el árbitro de 16 años", "Míster Toni · Lo que pasa antes de los 90")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("JUE", "MSG", "TRES", "TARDE", "JUE2", "DESC", "SIG")], hits=[T["FALTA"], T["ERROR"]])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "184-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
