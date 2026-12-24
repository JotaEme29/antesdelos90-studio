"""Míster Toni n.º 13 · «El árbitro de dieciséis años y la grada» (3D, voz clonada de Miguel).
Enseñanza para entrenadores y padres: la grada copia al entrenador. Toni se equivoca primero (protesta un gol anulado y la grada
lo copia); lo corrige: «perdona, me pasé» al árbitro, aplaude a los suyos («decide él»), no contesta al padre que sigue gritando y
en el descanso pone la norma del equipo (con el árbitro habla Leo, sin protestar). Personajes inventados: el árbitro (16 años),
Bruno (el 10), Leo (el 4, capitán). Anuncia el n.º 14 (el que llega siempre tarde). Contenido del especialista (encargo A, 24-12).
Base: queue/2026-12-25-mister-toni-lesionado/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W, H, W2, H2, FPS
import cine as C
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))


# el mismo texto que voz.txt (allí, en párrafos), frase a frase
SCRIPT = [
    "El árbitro tiene dieciséis años.",
    "¿Quién lo defiende de la grada?",
    "Sábado, minuto cinco.",
    "El árbitro anula un gol de Bruno.",
    "Toni levanta los brazos y protesta.",
    "Detrás de él, la grada entera grita.",
    "Minuto veinte.",
    "Cada vez que pita, gritos.",
    "El árbitro ya no mira el balón: antes de pitar, mira a la grada.",
    "Toni se fija en él: es un chico, aprendiendo, como los suyos.",
    "Y se da cuenta de su error: la grada lo está copiando a él.",
    "Se acerca a la línea y le dice al árbitro: perdona, me pasé.",
    "Luego se gira y aplaude a sus jugadores: ¡vamos, chicos! Decide el árbitro.",
    "Muchos padres se ponen a aplaudir.",
    "Uno sigue gritando.",
    "Toni no le contesta.",
    "En el descanso, Toni le dice al equipo: la norma también es para mí. Con el árbitro habla Leo.",
    "Y sin protestar.",
    "Segunda parte: otra jugada dudosa.",
    "Leo se acerca tranquilo y le pregunta: ¿qué viste?",
    "El árbitro se lo explica.",
    "Y el partido sigue.",
    "Al final, Toni y Leo le dan la mano: gracias por arbitrar.",
    "La grada copia al entrenador.",
    "Mañana, en Míster Toni: el que llega siempre tarde.",
    "Un árbitro de dieciséis años se equivoca: ¿protestas o aplaudes?",
]
KEYS = ["árbitro", "dieciséis", "defiende", "grada?", "minuto", "anula", "gol", "Bruno.", "brazos", "protesta.", "grada", "grita.",
        "veinte.", "pita,", "gritos.", "balón:", "mira", "chico,", "aprendiendo,", "error:", "copiando", "línea", "perdona,", "pasé.",
        "aplaude", "Decide", "árbitro.", "aplaudir.", "gritando.", "contesta.", "descanso,", "mí.", "Leo.", "protestar.", "dudosa.", "tranquilo",
        "viste?", "explica.", "sigue.", "mano:", "gracias", "arbitrar.", "copia", "entrenador.", "tarde.", "¿protestas", "aplaudes?"]
V = C.voice_clock(SCRIPT)
LAB = dict(PREGH="¿Quién lo defiende", MIN5="Sábado, minuto cinco", ANULA="El árbitro anula", TONI="Toni levanta", GRADA="Detrás de él",
           MIN20="Minuto veinte", PITA="Cada vez que pita", NOMIRA="El árbitro ya no", MIRA="Toni se fija en él", ERROR="Y se da cuenta",
           LINEA="Se acerca a la línea", APLAUDE="Luego se gira", PADRES="Muchos padres", UNO="Uno sigue", NOCONT="Toni no le contesta",
           DESC="En el descanso", HABLA="con el árbitro habla", SINPROT="Y sin protestar", SEG="Segunda parte", LEO="Leo se acerca", EXPLICA="El árbitro se lo explica",
           SIGUE="Y el partido sigue", FINAL="Al final, Toni", LECCION="La grada copia", SIG="Mañana, en Míster Toni", PREG="Un árbitro de dieciséis")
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
    C.toptitle(b, t, .15, T["MIN5"], "EL ÁRBITRO", "TIENE 16 AÑOS")
    C.namecard(b, t, .3, T["PREGH"] + .3, "EL ÁRBITRO · 16 AÑOS", "arbitra él solo, sin asistentes")
    C.badge(b, t, T["MIN5"] + .1, T["TONI"], "MINUTO 5", "anula un gol de Bruno")
    C.badge(b, t, T["TONI"] + .1, T["GRADA"], "TONI PROTESTA", "levanta los brazos")
    C.badge(b, t, T["GRADA"] + .1, T["MIN20"], "Y LA GRADA, DETRÁS", "grita con él")
    C.badge(b, t, T["MIN20"] + .1, T["NOMIRA"], "MINUTO 20", "cada vez que pita, gritos")
    C.badge(b, t, T["NOMIRA"] + .2, T["MIRA"], "ANTES DE PITAR", "mira a la grada")
    C.badge(b, t, T["MIRA"] + .2, T["ERROR"], "16 AÑOS", "un chico, aprendiendo")
    C.flash(b, t, T["ERROR"] + .9, "EL ERROR DE TONI", "la grada lo copia a él", size=100)
    if T["LINEA"] <= t < T["DESC"]:
        C.checklist(b, t, [(T["LINEA"] + .1, "Al árbitro: «Perdona, me pasé»."), (T["APLAUDE"] + .1, "A los suyos: aplausos."),
                           (T["UNO"] + .1, "Al que grita: nada.")], title="LO QUE HACE TONI", y=300, step=90)
    C.badge(b, t, T["DESC"] + .1, T["SEG"], "DESCANSO · LA NORMA, TAMBIÉN PARA TONI", "con el árbitro habla Leo, sin protestar")
    C.badge(b, t, T["SEG"] + .1, T["EXPLICA"], "SEGUNDA PARTE", "Leo: «¿Qué viste?»")
    C.badge(b, t, T["EXPLICA"] + .1, T["FINAL"], "EL ÁRBITRO LO EXPLICA", "y el partido sigue")
    C.badge(b, t, T["FINAL"] + .1, T["LECCION"], "AL FINAL", "«Gracias por arbitrar»")
    if T["LECCION"] <= t < T["SIG"]:
        C.checklist(b, t, [(T["LECCION"] + .1, "La grada copia"), (T["LECCION"] + .8, "al entrenador.")],
                    title="LA LECCIÓN", y=300, step=90)
    C.nextep(b, t, T["SIG"] + .2, T["PREG"], "EL QUE LLEGA SIEMPRE TARDE", y=1120)
    C.toptitle(b, t, T["PREG"], T["END"], "EL ÁRBITRO DE 16 FALLA:", "¿PROTESTAS O APLAUDES?")
    if t < T["END"]: C.caption_chunks(b, t, WORDS, KEYS, y=1300)
    if t >= T["END"]: C.endcard(b, t - T["END"], "¿Protestas o aplaudes?", "Una palabra.", "Mañana, en Míster Toni: el que llega siempre tarde")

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
        C.sfx_track(sfx, TOTAL, whooshes=[T[k] - .1 for k in ("MIN5", "MIN20", "LINEA", "DESC", "SEG", "FINAL", "SIG")], hits=[T["ANULA"] + .4, T["ERROR"] + .9])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "623-mixkit.mp3"))
        C.encode(lambda t: scene(min(t, TOTAL - 1 / FPS)), TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
