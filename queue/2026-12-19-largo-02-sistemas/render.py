"""Vídeo LARGO n.º 2 (horizontal 16:9, voz clonada) · «Los sistemas de juego explicados por un entrenador»: 4-4-2, 4-3-3,
4-2-3-1 y 3-5-2. De cada uno: estructura, con balón (salida, creación, finalización), sin balón (en qué se transforma),
transiciones, ventajas, riesgos (y cómo se tapan) y qué jugadores necesita. Sin tareas, sin nombres ni datos (Miguel, 09-12,
sobre el largo n.º 1). Texto en texto.txt (contenido del especialista en fútbol, encargo A, 16-12).
Pizarra: el equipo azul ataca hacia la derecha (z = 105); en cada frase solo en color los que nombra la voz, una flecha cada vez.
Base: queue/2026-12-12-largo-01-posiciones-por-fases/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, re
os.environ.setdefault("FORMATO", "16:9")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image, ImageDraw
from flat import W, H, W2, H2, SS, BG, YEL, WHT, NAVY, font, ease, back, lerp2, finish, _mark
import cine as C
assert W > H, "este vídeo es horizontal: FORMATO=16:9"
ROOT = os.path.join(HERE, "..", "..")
BLUE = (40, 90, 200); GREY = C.GREY; RED = (240, 56, 56); GREEN = (60, 190, 110)

# ---------------------------------------------------------------- GUION (texto.txt): una línea = un párrafo de voz
CAPS = ["intro", "442", "433", "4231", "352", "end"]
TITLES = {"442": "EL 4-4-2", "433": "EL 4-3-3", "4231": "EL 4-2-3-1", "352": "EL 3-5-2"}
ACT = {"INTRO": "intro", "TITULO": "who", "ESTRUCTURA": "est", "SALIDA": "sal", "ATAQUE": "att", "DEFENSA": "def", "TRANS": "tra",
       "VENTAJAS": "ven", "RIESGOS": "rie", "PERFIL": "per", "CIERRE": "end"}
LINES, ci = [], 0
for ln in open(os.path.join(HERE, "texto.txt"), encoding="utf-8"):
    if "|" not in ln: continue
    tag, txt = ln.split("|", 1); a = ACT[tag.strip()]
    if a == "who": ci += 1
    LINES.append(("end" if a == "end" else CAPS[ci], a, txt.strip()))
SENT = [(c, a, f) for c, a, txt in LINES for f in re.split(r"(?<=[.?!])\s+", txt)]
SCRIPT = [f for _, _, f in SENT]
V = C.voice_clock(SCRIPT)
STARTS, k = [], 0
for s_ in SCRIPT:
    STARTS.append(V.OFF + V.T[k][0]); k += len(s_.split())
BEATS = [[STARTS[i], None, c, a, f] for i, (c, a, f) in enumerate(SENT)]
for j in range(len(BEATS)): BEATS[j][1] = BEATS[j + 1][0] if j + 1 < len(BEATS) else V.OFF + V.dur + .4
CAPT = {}
for b in BEATS: CAPT.setdefault(b[2], [b[0], b[1]])[1] = b[1]
END = BEATS[-1][1]; TOTAL = END + 6.0
SHOWN = [("cuatro cuatro uno uno", "4-4-1-1"), ("cuatro uno cuatro uno", "4-1-4-1"), ("cuatro dos tres uno", "4-2-3-1"),
         ("cuatro cuatro dos", "4-4-2"), ("cuatro tres tres", "4-3-3"), ("tres cinco dos", "3-5-2"), ("cinco tres dos", "5-3-2")]
def shown(s):
    for a, b in SHOWN: s = s.replace(a, b)
    return s

# ---------------------------------------------------------------- los cuatro sistemas: 11 puestos (por orden de casilla)
# z = profundidad (0 nuestra portería, 105 la rival); x = ancho (-34..34)
SYS = {
 "442": dict(gk=(0, 5), lb=(-26, 26), cb1=(-9, 22), cb2=(9, 22), rb=(26, 26), lm=(-25, 48), mc1=(-7, 44), mc2=(7, 44), rm=(25, 48), st1=(-6, 70), st2=(6, 72)),
 "433": dict(gk=(0, 5), lb=(-27, 28), cb1=(-9, 22), cb2=(9, 22), rb=(27, 28), piv=(0, 38), i1=(-14, 50), i2=(14, 50), lw=(-26, 70), rw=(26, 70), st=(0, 78)),
 "4231": dict(gk=(0, 5), lb=(-26, 26), cb1=(-9, 22), cb2=(9, 22), rb=(26, 26), mc1=(-7, 40), mc2=(7, 40), lw=(-25, 62), mp=(0, 62), rw=(25, 62), st=(0, 78)),
 "352": dict(gk=(0, 5), cb1=(-17, 22), cb2=(0, 20), cb3=(17, 22), lwb=(-28, 46), rwb=(28, 46), piv=(0, 38), i1=(-13, 50), i2=(13, 50), st1=(-6, 72), st2=(6, 74)),
}
for s in SYS.values(): assert len(s) == 11
ALL = lambda c: set(SYS[c]) - {"gk"}
RIVB = [(0, 100), (-8, 88), (8, 88), (25, 84), (-25, 84), (0, 76), (-13, 68), (13, 68), (-24, 56), (24, 56), (0, 52)]
SHAPE = {"442": "4-4-2", "433": "4-3-3", "4231": "4-2-3-1", "352": "3-5-2"}
# defensa en bloque (sin balón): el equipo entero más atrás
def block(c, dz=-12):
    return {n: (x, max(5, z + dz) if n != "gk" else z) for n, (x, z) in SYS[c].items()}
# ataque: el equipo entero más arriba
def high(c, dz=10):
    return {n: (x, z + dz) if n != "gk" else (x, z) for n, (x, z) in SYS[c].items()}

# PLAN[(sistema, fase)] = (base de la fase, [paso por frase]); paso = dict(p=movimientos, hl=en color, ar=flecha (de, a),
#   zone=zona (polígono), zc=color, shape=dibujo que se forma, pill=(texto, color), riv=desplazamiento del rival)
def Z(x0, x1, z0, z1): return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
PLAN = {
 # ------------------------------------------------ 4-4-2
 ("442", "est"): (SYS["442"], [dict(hl=ALL("442")), dict(hl=ALL("442"), lines=True), dict(hl={"st1", "st2", "mc1", "mc2", "lm", "rm"})]),
 ("442", "sal"): (SYS["442"], [dict(p=dict(cb1=(-18, 14), cb2=(18, 14), mc1=(-4, 30)), hl={"cb1", "cb2", "mc1"}, ar=((-7, 44), (-4, 31))),
                              dict(p=dict(mc1=(0, 17), lb=(-29, 44), rb=(29, 44)), hl={"cb1", "cb2", "mc1", "lb", "rb"}, ar=((-4, 30), (0, 18)), shape="SALIDA DE TRES")]),
 ("442", "att"): (high("442"), [dict(p=dict(lm=(-14, 62), lb=(-30, 66)), hl={"lb", "lm"}, ar=((-26, 36), (-30, 64))),
                               dict(p=dict(st1=(-4, 88), st2=(6, 70)), hl={"st1", "st2"}, ar=((6, 82), (6, 72))),
                               dict(p=dict(st1=(-3, 95), st2=(5, 93), rm=(16, 90)), hl={"st1", "st2", "rm"}, ar=((25, 58), (17, 88)))]),
 ("442", "def"): (block("442"), [dict(hl={"lb", "cb1", "cb2", "rb", "lm", "mc1", "mc2", "rm"}, lines=True, riv=-14),
                                dict(p=dict(st1=(-7, 71), st2=(1, 59)), hl={"st1", "st2"}, ar=((-6, 58), (-7, 70)), shape="4-4-1-1", riv=-14),
                                dict(p={n: (x - 6, z) for n, (x, z) in block("442").items() if n not in ("gk",)} | dict(st1=(-13, 71), st2=(-6, 59)),
                                     hl={"lb", "cb1", "cb2", "rb", "lm", "mc1", "mc2", "rm"}, ar=((4, 34), (-4, 34)), ball=(-25, 70), riv=-14)]),
 ("442", "tra"): (high("442"), [dict(p=dict(lm=(-20, 70), mc1=(-4, 48), mc2=(6, 48)), hl={"lm", "mc1", "mc2"}, ar=((-25, 58), (-20, 68)), ball=(-19, 72), zc=RED),
                               dict(p=dict(st1=(0, 66), st2=(10, 92)), hl={"st1", "st2"}, ar=((6, 82), (10, 92)))]),
 ("442", "ven"): (block("442", -6), [dict(hl={"lb", "lm", "rb", "rm"}, pill=("VENTAJA", GREEN)),
                                    dict(p=dict(st1=(-7, 70), st2=(7, 70)), hl={"st1", "st2"}, pill=("VENTAJA", GREEN), ar=((6, 62), (7, 69)))]),
 ("442", "rie"): (SYS["442"], [dict(hl={"mc1", "mc2"}, zone=Z(-14, 14, 38, 54), zc=RED, pill=("RIESGO", RED), riv3=True),
                              dict(p=dict(st2=(4, 54)), hl={"mc1", "mc2", "st2"}, ar=((6, 70), (4, 55)), pill=("CÓMO SE TAPA", GREEN), riv3=True),
                              dict(p=dict(st2=(6, 72)), hl={"mc1", "mc2", "cb1", "cb2"}, zone=Z(-12, 12, 26, 40), zc=RED, pill=("RIESGO", RED)),
                              dict(p=dict(cb1=(-6, 33), cb2=(3, 23)), hl={"cb1", "cb2", "mc1", "mc2"}, ar=((-9, 22), (-6, 32)), pill=("CÓMO SE TAPA", GREEN))]),
 ("442", "per"): (SYS["442"], [dict(hl={"mc1", "mc2", "lm", "rm", "st1", "st2"}, panel=("QUÉ JUGADORES NECESITA", ["Mediocentros con recorrido", "Medios de banda que van y vuelven", "Dos delanteros que se entiendan"]))]),
 # ------------------------------------------------ 4-3-3
 ("433", "est"): (SYS["433"], [dict(hl=ALL("433")), dict(hl={"piv", "i1", "i2"}), dict(hl={"lw", "rw", "st"}), dict(hl={"piv", "i1", "i2", "lw", "rw", "lb", "rb"})]),
 ("433", "sal"): (SYS["433"], [dict(hl={"piv", "cb1", "cb2"}, ring="piv"),
                              dict(p=dict(piv=(0, 16), cb1=(-17, 18), cb2=(17, 18), lb=(-29, 44), rb=(29, 44)), hl={"piv", "cb1", "cb2", "lb", "rb"}, ar=((0, 36), (0, 17)), shape="SALIDA DE TRES", riv2=True)]),
 ("433", "att"): (high("433"), [dict(p=dict(i1=(-12, 81), i2=(12, 81)), hl={"i1", "i2"}, ar=((-14, 60), (-12, 80)), zone=Z(-20, 20, 78, 86), zc=YEL),
                               dict(p=dict(lw=(-14, 82), lb=(-30, 76)), hl={"lw", "lb"}, ar=((-27, 38), (-30, 74))),
                               dict(p=dict(lw=(-14, 82), lb=(-30, 76), st=(0, 95), rw=(12, 93), i1=(-8, 90)), hl={"st", "rw", "i1"}, ar=((-12, 72), (-8, 89)))]),
 ("433", "def"): (block("433"), [dict(p=dict(lw=(-25, 40), rw=(25, 40)), hl={"lw", "rw", "i1", "i2", "piv"}, ar=((-26, 58), (-25, 41)), shape="4-1-4-1", riv=-14),
                                dict(p=dict(lw=(-16, 82), rw=(16, 82), st=(0, 80), i1=(-10, 64), i2=(10, 64)), hl={"lw", "rw", "st", "i1", "i2"},
                                     ar=((-12, 52), (-10, 63)), riv=0)]),
 ("433", "tra"): (high("433"), [dict(p=dict(i1=(-16, 72), lw=(-22, 78)), hl={"i1", "lw", "st", "piv"}, ball=(-19, 76), zone=Z(-26, -10, 68, 84), zc=RED),
                               dict(hl={"piv", "cb1", "cb2"}, riv9=True),
                               dict(p=dict(lw=(-22, 92), rw=(22, 92)), hl={"lw", "rw"}, ar=((26, 80), (22, 91)))]),
 ("433", "ven"): (SYS["433"], [dict(hl={"lb", "i1", "lw", "piv"}, tri=["lb", "i1", "lw"], pill=("VENTAJA", GREEN)),
                              dict(p=dict(lw=(-18, 84), st=(0, 86), rw=(18, 84)), hl={"lw", "st", "rw"}, pill=("VENTAJA", GREEN), ar=((0, 78), (0, 85)))]),
 ("433", "rie"): (high("433"), [dict(p=dict(i1=(-12, 74), i2=(12, 74)), hl={"piv", "i1", "i2"}, zone=Z(-18, 18, 40, 56), zc=RED, pill=("RIESGO", RED)),
                               dict(p=dict(i1=(-12, 56)), hl={"piv", "i1"}, ar=((-12, 72), (-12, 57)), pill=("CÓMO SE TAPA", GREEN)),
                               dict(p=dict(lb=(-29, 72), rb=(29, 72), i1=(-12, 74)), hl={"lb", "rb"}, zone=Z(-34, -20, 30, 52), zc=RED, pill=("RIESGO", RED)),
                               dict(p=dict(lb=(-29, 72), rb=(29, 72), i1=(-12, 74), cb1=(-14, 34), piv=(-6, 42)), hl={"cb1", "piv"}, riv9=True, pill=("CÓMO SE TAPA", GREEN))]),
 ("433", "per"): (SYS["433"], [dict(hl={"piv", "i1", "i2", "lw", "rw"}, panel=("QUÉ JUGADORES NECESITA", ["Un pivote que entienda el juego", "Interiores con recorrido y llegada", "Bandas que ganen el uno contra uno"]))]),
 # ------------------------------------------------ 4-2-3-1
 ("4231", "est"): (SYS["4231"], [dict(hl=ALL("4231")), dict(hl={"mp", "st", "mc1", "mc2"}, zone=Z(-12, 12, 54, 68), zc=YEL), dict(hl={"mc1", "mc2", "mp", "st"})]),
 ("4231", "sal"): (SYS["4231"], [dict(p=dict(mc1=(-6, 30), mc2=(6, 44)), hl={"mc1", "mc2"}, ar=((-7, 40), (-6, 31))),
                                dict(p=dict(mc1=(-18, 16), cb1=(-6, 16), cb2=(14, 18), lb=(-29, 42), mc2=(4, 38)), hl={"mc1", "cb1", "cb2", "lb"}, ar=((-6, 30), (-17, 17)), shape="SALIDA DE TRES")]),
 ("4231", "att"): (high("4231"), [dict(p=dict(mp=(2, 78)), hl={"mp"}, ar=((0, 72), (2, 77)), zone=Z(-10, 12, 72, 84), zc=YEL),
                                 dict(p=dict(lb=(-30, 74), rb=(30, 74), lw=(-15, 80), rw=(15, 80)), hl={"lb", "rb", "lw", "rw"}, ar=((-25, 72), (-15, 79))),
                                 dict(p=dict(lb=(-30, 74), rb=(30, 74), lw=(-15, 80), st=(-2, 96), rw=(10, 93), mp=(3, 88)), hl={"st", "rw", "mp"}, ar=((15, 80), (10, 92)), ball=(-30, 76))]),
 ("4231", "def"): (block("4231"), [dict(p=dict(mp=(-6, 60), st=(6, 62)), hl={"mp", "st"}, ar=((0, 50), (-6, 59)), riv=-14),
                                  dict(p=dict(mp=(-1, 56), st=(-8, 70)), hl={"mp", "st"}, riv=-14, ar=((6, 62), (-8, 69))),
                                  dict(p=dict(mp=(-1, 56), st=(-8, 70), lw=(-24, 30), rw=(24, 30)), hl={"lw", "rw", "mc1", "mc2"}, ar=((-25, 50), (-24, 31)), shape="4-4-2", riv=-14)]),
 ("4231", "tra"): (high("4231"), [dict(p=dict(mc1=(-8, 58), mc2=(4, 44)), hl={"mc1", "mc2"}, ar=((-7, 50), (-8, 57)), ball=(-9, 62)),
                                 dict(hl={"mp", "lw", "rw"}, ring="mp"),
                                 dict(p=dict(st=(4, 96)), hl={"st"}, ar=((0, 88), (4, 95)))]),
 ("4231", "ven"): (SYS["4231"], [dict(hl={"mc1", "mc2"}, pill=("VENTAJA", GREEN)),
                                dict(hl={"mc1", "mc2", "lw", "mp", "rw", "st"}, pill=("VENTAJA", GREEN)),
                                dict(p=dict(mp=(0, 80)), hl={"mp"}, zone=Z(-10, 10, 77, 84), zc=YEL, pill=("VENTAJA", GREEN))]),
 ("4231", "rie"): (high("4231"), [dict(hl={"st"}, zone=Z(-12, 12, 88, 100), zc=RED, pill=("RIESGO", RED)),
                                 dict(p=dict(mp=(-2, 82), rw=(12, 86)), hl={"st", "mp", "rw"}, ar=((25, 72), (12, 85)), pill=("CÓMO SE TAPA", GREEN)),
                                 dict(p=dict(mc1=(-7, 38), mc2=(7, 38)), hl={"mc1", "mc2"}, zone=Z(-20, 20, 48, 66), zc=RED, pill=("RIESGO", RED)),
                                 dict(p=dict(mc2=(6, 62)), hl={"mc1", "mc2"}, ar=((7, 40), (6, 61)), pill=("CÓMO SE TAPA", GREEN))]),
 ("4231", "per"): (SYS["4231"], [dict(hl={"mp", "st", "mc1", "mc2"}, panel=("QUÉ JUGADORES NECESITA", ["Un 10 que piense rápido bajo presión", "Un 9 de espaldas o al espacio", "Dos mediocentros que se complementen"]))]),
 # ------------------------------------------------ 3-5-2
 ("352", "est"): (SYS["352"], [dict(hl=ALL("352")), dict(hl={"cb1", "cb3", "lwb", "rwb", "st1", "st2"})]),
 ("352", "sal"): (SYS["352"], [dict(hl={"cb1", "cb2", "cb3"}, riv2=True),
                              dict(p=dict(cb1=(-18, 34)), hl={"cb1", "cb2", "cb3"}, ar=((-17, 22), (-18, 33))),
                              dict(p=dict(cb1=(-18, 34), lwb=(-31, 62), rwb=(31, 62)), hl={"lwb", "rwb"}, ar=((-28, 46), (-31, 61)))]),
 ("352", "att"): (high("352"), [dict(hl={"piv", "i1", "i2"}),
                               dict(p=dict(st1=(-4, 90), st2=(8, 74)), hl={"st1", "st2"}, ar=((6, 84), (8, 75))),
                               dict(p=dict(st1=(-4, 95), st2=(4, 93), i1=(-10, 88), rwb=(18, 90), lwb=(-31, 76)), hl={"st1", "st2", "i1", "rwb"}, ar=((28, 60), (18, 89)))]),
 ("352", "def"): (block("352", -8), [dict(p=dict(lwb=(-27, 14), rwb=(27, 14)), hl={"lwb", "cb1", "cb2", "cb3", "rwb"}, ar=((-28, 32), (-27, 15)), shape="5-3-2", riv=-14),
                                     dict(p=dict(lwb=(-25, 80), rwb=(25, 80), st1=(-7, 84), st2=(7, 84)), hl={"lwb", "rwb"}, ar=((-27, 30), (-25, 79)), riv=0),
                                     dict(p=dict(lwb=(-25, 80), rwb=(25, 80), st1=(-7, 84), st2=(7, 84), cb1=(-21, 52)), hl={"cb1", "cb2", "cb3"}, ar=((-17, 16), (-21, 51)), riv=0)]),
 ("352", "tra"): (high("352"), [dict(hl={"cb1", "cb2", "cb3", "piv"}),
                               dict(hl={"lwb"}, zone=Z(-34, -22, 26, 50), zc=RED),
                               dict(p=dict(st1=(-6, 94), st2=(8, 92), lwb=(-30, 80), rwb=(30, 80)), hl={"st1", "st2", "lwb", "rwb"}, ar=((6, 82), (8, 91)))]),
 ("352", "ven"): (SYS["352"], [dict(hl={"cb1", "cb2", "cb3"}, riv2=True, pill=("VENTAJA", GREEN)),
                              dict(hl={"cb1", "cb2", "cb3"}, zone=Z(-20, 20, 8, 28), zc=GREEN, pill=("VENTAJA", GREEN))]),
 ("352", "rie"): (SYS["352"], [dict(hl={"lwb"}, rivw=True, zone=Z(-34, -20, 34, 52), zc=RED, pill=("RIESGO", RED)),
                              dict(p=dict(i1=(-22, 44)), hl={"lwb", "i1"}, rivw=True, ar=((-13, 50), (-21, 45)), pill=("CÓMO SE TAPA", GREEN)),
                              dict(p=dict(lwb=(-27, 20), rwb=(27, 20)), hl={"lwb", "rwb", "st1", "st2"}, zone=Z(-34, 34, 60, 84), zc=RED, pill=("RIESGO", RED)),
                              dict(p=dict(lwb=(-31, 66), rwb=(31, 66)), hl={"lwb", "rwb"}, ar=((-27, 20), (-31, 65)), pill=("CÓMO SE TAPA", GREEN))]),
 ("352", "per"): (SYS["352"], [dict(hl={"lwb", "rwb", "cb1", "cb3", "st1", "st2"}, panel=("QUÉ JUGADORES NECESITA", ["Carrileros incansables y con buen centro", "Centrales que salgan con balón", "Dos delanteros que se complementen"]))]),
}
PHASES = [("est", "DIBUJO"), ("sal", "CON BALÓN"), ("def", "SIN BALÓN"), ("tra", "TRANSICIONES"), ("ven", "VENTAJAS"), ("rie", "RIESGOS"), ("per", "JUGADORES")]
PH_OF = {"est": "est", "sal": "sal", "att": "sal", "def": "def", "tra": "tra", "ven": "ven", "rie": "rie", "per": "per"}

# intro y cierre: el mismo 4-4-2 que espera atrás o presiona arriba; el 4-3-3 que cambia de dibujo según la fase
INTRO_STEPS = [dict(sys="442", base=SYS["442"], hl=ALL("442")), dict(sys="442", base=block("442", -16), hl=ALL("442"), shape="ESPERA ATRÁS", riv=-16),
               dict(sys="442", base=high("442", 18), hl=ALL("442"), shape="PRESIONA ARRIBA", riv=0), dict(sys="442", base=SYS["442"], hl=ALL("442")),
               dict(sys="442", base=SYS["442"], hl=ALL("442")), dict(sys="442", base=SYS["442"], hl=ALL("442")), dict(sys="442", base=SYS["442"], hl=set())]
END_STEPS = [dict(sys="433", base=SYS["433"], hl=ALL("433")), dict(sys="433", base=SYS["433"], hl=ALL("433")),
             dict(sys="433", base=dict(SYS["433"], piv=(0, 16), cb1=(-17, 18), cb2=(17, 18), lb=(-30, 80), rb=(30, 80), lw=(-14, 84), rw=(14, 84), st=(0, 90), i1=(-12, 66), i2=(12, 66)),
                  hl=ALL("433"), shape="SALE CON 3 · ATACA CON 5"),
             dict(sys="433", base=dict(block("433"), lw=(-25, 40), rw=(25, 40)), hl=ALL("433"), shape="DEFIENDE CON 4", riv=-14),
             dict(sys="433", base=SYS["433"], hl=set()), dict(sys="433", base=SYS["433"], hl=set()), dict(sys="433", base=SYS["433"], hl=set())]

# ---------------------------------------------------------------- estado por frase: posiciones (por casilla), color, flecha…
KIDX = []
for i, b in enumerate(BEATS):
    KIDX.append(sum(1 for x in BEATS[:i] if x[2] == b[2] and x[3] == b[3]))
ST = []    # por frase: dict(sys, pos{nombre: (x,z)}, hl, ar, zone, zc, shape, pill, panel, riv, lines, ball, ...)
for i, b in enumerate(BEATS):
    cap, act, k = b[2], b[3], KIDX[i]
    if cap == "intro": s = dict(INTRO_STEPS[min(k, len(INTRO_STEPS) - 1)]); s["pos"] = dict(s.pop("base"))
    elif cap == "end": s = dict(END_STEPS[min(k, len(END_STEPS) - 1)]); s["pos"] = dict(s.pop("base"))
    elif act == "who": s = dict(sys=cap, pos=dict(SYS[cap]), hl=ALL(cap))
    else:
        base, steps = PLAN[(cap, act)]
        st = steps[min(k, len(steps) - 1)] if k < len(steps) else {}
        prev = ST[i - 1]["pos"] if k > 0 else dict(base)
        s = dict(st); s["sys"] = cap; s["pos"] = dict(prev); s["pos"].update(st.get("p", {}))
        if k >= len(steps): s["hl"] = ST[i - 1]["hl"]; s["pill"] = ST[i - 1].get("pill")
        s.setdefault("hl", set())
    s.setdefault("riv", 0); ST.append(s)
def slots(s): return list(SYS[s["sys"]].keys())
def bidx(t):
    for i, b in enumerate(BEATS):
        if b[0] <= t < b[1]: return i
    return len(BEATS) - 1
def beat(t): return BEATS[bidx(t)]
def blue_xy(i, t):
    """las 11 casillas: de la posición de la frase anterior a la de esta (1,6 s, suave)."""
    s = ST[i]; names = slots(s); p1 = [s["pos"][n] for n in names]
    if i == 0: return names, p1
    sp = ST[i - 1]; p0 = [sp["pos"][n] for n in slots(sp)]
    u = ease((t - BEATS[i][0] - .1) / 1.6)
    return names, [lerp2(a, c, u) for a, c in zip(p0, p1)]
def riv_xy(i, t):
    def at(j):
        s = ST[j]; dz = s.get("riv", 0)
        out = [(x, z + dz) for x, z in RIVB]
        if s.get("riv3"): out[5], out[6], out[7] = (0, 54), (-13, 50), (13, 50)        # tres mediocampistas contra dos
        if s.get("riv9"): out[10] = (-4, 40); out[8] = (-22, 50)                       # delanteros rivales que esperan la contra
        if s.get("riv2"): out[9] = (-6, 30); out[10] = (6, 30)                         # dos delanteros presionan la salida
        if s.get("rivw"): out[8] = (-26, 42); out[4] = (-30, 54)                       # extremo y lateral rivales contra el carrilero
        return out
    p1 = at(i); p0 = at(i - 1) if i else p1; u = ease((t - BEATS[i][0] - .1) / 1.6)
    return [lerp2(a, c, u) for a, c in zip(p0, p1)]

def fade(t, a, b, d=.35): return ease((t - a) / d) * (1 - ease((t - b + d) / d))
def cam_for(i):
    s = ST[i]; b = BEATS[i]; wide = dict(el=58, d=128, tx=0, tz=52.5, az=90, cy=505)
    if b[2] in ("intro", "end") or b[3] in ("who", "est", "per") or s.get("lines") or s.get("panel"): return wide
    pts = [s["pos"][n] for n in s["hl"] if n in s["pos"]] or list(s["pos"].values())
    if s.get("zone"): pts = pts + s["zone"]
    zs = [z for _, z in pts]; xs = [x for x, _ in pts]
    spread = max(max(zs) - min(zs), (max(xs) - min(xs)) * 1.3)
    if spread > 50: return wide
    d = 114 if spread > 34 else 98
    return dict(el=60, d=d, tx=sum(xs) / len(xs) * .35, tz=min(70, max(35, (max(zs) + min(zs)) / 2)), az=90, cy=515)
CAMK = []
for i, b in enumerate(BEATS):
    c = cam_for(i)
    if not CAMK or c != CAMK[-1][1]: CAMK.append((b[0], CAMK[-1][1] if CAMK else c)); CAMK.append((b[0] + 1.6, c))

# ---------------------------------------------------------------- rótulos
def chip_top(b, t, t0, t1, num, title):
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(54, "Black"); fs = font(34, "Black"); x, y = 60 * SS, 60 * SS
    nt = f"{num}/4"; nw = d.textlength(nt, font=fs) + 40 * SS; tw = d.textlength(title, font=f)
    d.rounded_rectangle((x, y, x + nw, y + 84 * SS), radius=18 * SS, fill=(*YEL, int(255 * a)))
    d.text((x + nw / 2, y + 42 * SS), nt, font=fs, fill=(*NAVY, int(255 * a)), anchor="mm")
    d.rounded_rectangle((x + nw + 12 * SS, y, x + nw + 52 * SS + tw, y + 84 * SS), radius=18 * SS, fill=(10, 12, 16, int(225 * a)))
    d.text((x + nw + 32 * SS, y + 42 * SS), title, font=f, fill=(*WHT, int(255 * a)), anchor="lm")
def pill(b, t, t0, t1, txt, col, y=180):
    a = fade(t, t0, t1, .25)
    if a <= .02 or not txt: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(40, "Black"); tw = d.textlength(txt, font=f); x = 60 * SS
    d.rounded_rectangle((x, y * SS, x + tw + 60 * SS, (y + 70) * SS), radius=16 * SS, fill=(*col, int(240 * a)))
    d.text((x + 30 * SS, (y + 35) * SS), txt, font=f, fill=(*WHT, int(255 * a)), anchor="lm")
def shape_tag(b, t, t0, t1, txt, y=180):
    a = fade(t, t0 + .6, t1, .3)
    if a <= .02 or not txt: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(56, "Black"); tw = d.textlength(txt, font=f); x = 60 * SS
    d.rounded_rectangle((x, y * SS, x + tw + 60 * SS, (y + 84) * SS), radius=18 * SS, fill=(*WHT, int(240 * a)))
    d.text((x + 30 * SS, (y + 42) * SS), txt, font=f, fill=(*NAVY, int(255 * a)), anchor="lm")
def panel(b, t, t0, t1, kicker, lines, y=170):
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); x1 = W2 - 50 * SS; w = 860 * SS; x0 = x1 - w; h = (120 + 58 * len(lines)) * SS
    dx = (1 - ease((t - t0) / .35)) * 60 * SS
    d.rounded_rectangle((x0 + dx, y * SS, x1 + dx, y * SS + h), radius=26 * SS, fill=(10, 12, 16, int(225 * a)))
    d.rectangle((x0 + dx, y * SS, x0 + dx + 10 * SS, y * SS + h), fill=(*YEL, int(255 * a)))
    d.text((x0 + dx + 40 * SS, (y + 50) * SS), kicker, font=font(34, "Black"), fill=(*YEL, int(255 * a)), anchor="lm")
    for j, ln in enumerate(lines):
        d.text((x0 + dx + 40 * SS, (y + 114 + 58 * j) * SS), ln, font=font(36, "Bold"), fill=(*WHT, int(255 * a)), anchor="lm")
def phase_bar(b, t, act, t0, t1):
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(24, "Black"); x = W2 - 60 * SS; y = 102 * SS; cur = PH_OF.get(act, "est")
    for key, lab in reversed(PHASES):
        tw = d.textlength(lab, font=f); on = key == cur
        d.rounded_rectangle((x - tw - 32 * SS, y - 24 * SS, x, y + 24 * SS), radius=12 * SS, fill=(*(YEL if on else (22, 26, 32)), int((255 if on else 210) * a)))
        d.text((x - tw / 2 - 16 * SS, y), lab, font=f, fill=(*(NAVY if on else (170, 178, 186)), int(255 * a)), anchor="mm")
        x -= tw + 42 * SS
def big_center(b, t, t0, t1, l1, l2, y=470):
    a = fade(t, t0, t1, .4)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA")
    for j, (txt, col, sz) in enumerate(((l1, WHT, 118), (l2, YEL, 64))):
        f = font(sz, "Black"); yy = (y + (0 if j == 0 else 110)) * SS
        d.text((W2 / 2 + 5 * SS, yy + 6 * SS), txt, font=f, fill=(0, 0, 0, int(200 * a)), anchor="mm")
        d.text((W2 / 2, yy), txt, font=f, fill=(*col, int(255 * a)), anchor="mm")
def endcard(b, u):
    d = ImageDraw.Draw(b, "RGBA"); d.rectangle((0, 0, W2, H2), fill=(*BG, int(240 * ease(u / .35))))
    m = _mark(); k0 = back((u - .05) / .4)
    if m and k0 > .05:
        w = int(220 * SS * k0); h = int(w * m.height / m.width); mm = m.resize((w, h), Image.LANCZOS)
        b.paste(mm, (int(W2 / 2 - w / 2), int(250 * SS - h / 2)), mm)
    k = back((u - .1) / .4)
    if k > .05:
        d.text((W2 / 2, 470 * SS), "¿El sistema por tus jugadores", font=font(76 * k, "Black"), fill=WHT, anchor="mm")
        d.text((W2 / 2, 570 * SS), "o jugadores para tu sistema?", font=font(76 * k, "Black"), fill=YEL, anchor="mm")
    k2 = back((u - .35) / .4)
    if k2 > .05:
        w, h = 640 * SS * k2, 110 * SS * k2; d.rounded_rectangle((W2 / 2 - w / 2, 730 * SS - h / 2, W2 / 2 + w / 2, 730 * SS + h / 2), radius=h / 2, fill=YEL)
        d.text((W2 / 2, 730 * SS), "@antesdelos90", font=font(54 * k2, "Black"), fill=NAVY, anchor="mm")
    d.text((W2 / 2, 860 * SS), "Los sistemas de juego, fase a fase · Te leo en comentarios",
           font=font(34, "SemiBold"), fill=(200, 206, 212, int(255 * ease((u - .6) / .4))), anchor="mm")
def subs(t):
    i = bidx(t); b = BEATS[i]; words = b[4].split()
    if len(words) > 11:
        k0 = sum(len(x[4].split()) for x in BEATS[:i]); half = len(words) // 2
        cut = next((j + 1 for j in range(half - 2, min(len(words) - 2, half + 4)) if words[j][-1:] in ".,:;"), half)
        tm = V.OFF + V.T[k0 + cut][0]
        return [(b[0], tm, shown(" ".join(words[:cut]))), (tm, b[1], shown(" ".join(words[cut:])))]
    return [(b[0], b[1], shown(b[4]))]

VIG = None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    img = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(img, cam)
    i = bidx(t); b = BEATS[i]; s = ST[i]; cap, act = b[2], b[3]; t0, t1 = b[0], b[1]
    names, bxy = blue_xy(i, t); P = dict(zip(names, bxy))
    if s.get("zone"): C.zone(img, cam, s["zone"], s.get("zc", YEL), fade(t, t0 + .2, t1, .3), fill=50)
    if s.get("lines"):                                                       # las líneas del dibujo
        a = fade(t, t0 + .3, t1, .3)
        for grp in (("lb", "cb1", "cb2", "rb"), ("lm", "mc1", "mc2", "rm"), ("lw", "mc1", "mc2", "rw"), ("lw", "i1", "piv", "i2", "rw")):
            if all(n in P for n in grp):
                pts = sorted((P[n] for n in grp), key=lambda p: p[0])
                for p, q in zip(pts, pts[1:]): C.link(img, cam, p, q, YEL, 1.0, a * .8)
    if s.get("tri"):
        a = fade(t, t0 + .5, t1, .3); tri = [P[n] for n in s["tri"]]
        for p, q in zip(tri, tri[1:] + tri[:1]): C.link(img, cam, p, q, YEL, 1.0, a)
    if s.get("ar"):
        p, q = s["ar"]; C.arrow(img, cam, p, q, YEL, ease((t - t0 - .3) / 1.6), fade(t, t0, t1))
    if s.get("ball"): C.ballp(img, cam, *s["ball"])
    hl = s["hl"]; rxy = riv_xy(i, t)
    people = [(n, BLUE, P[n]) for n in names] + [(f"r{j}", (200, 60, 60), p) for j, p in enumerate(rxy)]
    for n, col, (x, z) in sorted(people, key=lambda p: -cam.P(*p[2])[2]):
        on = n in hl
        # los nuestros que no cuentan, en azul apagado (se distingue el equipo); el rival, en gris
        C.player(img, cam, x, z, col if on else ((64, 92, 175) if col == BLUE else GREY), None, None, 1.0 if on else (.62 if col == BLUE else .5), 0.0, col == BLUE, 0.0)
    if s.get("ring") and s["ring"] in P:
        x, z = P[s["ring"]]; C.ring(img, cam, x, z, 3.0, YEL, fade(t, t0, t1) * .9)
    img.alpha_composite(VIG)
    if cap == "intro" and b is BEATS[[j for j, x in enumerate(BEATS) if x[2] == "intro"][-1]]:
        big_center(img, t, t0 - .1, t1 - .1, "LOS SISTEMAS DE JUEGO", "explicados por un entrenador")
    if cap in SHAPE:
        chip_top(img, t, CAPT[cap][0], CAPT[cap][1], CAPS.index(cap), TITLES[cap])
        if act != "who": phase_bar(img, t, act, CAPT[cap][0] + .01, CAPT[cap][1])
    if s.get("shape"): shape_tag(img, t, t0, t1, s["shape"], y=180 if cap in SHAPE else 60)
    if s.get("pill"): pill(img, t, t0, t1, s["pill"][0], s["pill"][1])
    if s.get("panel"): panel(img, t, t0, t1, *s["panel"])
    if t < END: C.caption(img, t, subs(t), y=985, size=50, maxw=1640)
    if t >= END - .2: endcard(img, t - END + .2)
    return finish(img.convert("RGB"))

# música: base continua con dos temas de Mixkit enlazados (130 → 132 → …, fundidos de 4 s) hasta el final
BED = ["130-mixkit.mp3", "132-mixkit.mp3"]
def music_bed(path, total):
    import subprocess
    files, dur = [], 0.0
    while dur < total + 10:
        f = os.path.join(ROOT, "music", "mixkit", BED[len(files) % len(BED)]); files.append(f)
        dur += float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f])) - 4
    ins = sum((["-i", f] for f in files), []); fc, last = "", "[0:a]"
    for k in range(1, len(files)):
        fc += f"{last}[{k}:a]acrossfade=d=4:c1=tri:c2=tri[x{k}];"; last = f"[x{k}]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc.rstrip(";"), "-map", last, "-c:a", "aac", "-b:a", "192k", path], check=True)
    return path

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    elif "--times" in sys.argv:
        for b in BEATS: print(f"{b[0]:7.1f} {b[2]:5} {b[3]:5} {b[4][:70]}")
        print("TOTAL", round(TOTAL, 1), "palabras", sum(len(s.split()) for s in SCRIPT))
    else:
        tmax = float(os.environ.get("HASTA", "0")) or TOTAL                 # HASTA=90: muestra de los primeros 90 s
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, tmax, whooshes=[CAPT[c][0] - .2 for c in CAPS[1:] if CAPT[c][0] < tmax], hits=[])
        music = os.environ.get("MUSIC") or music_bed(out + ".music.m4a", tmax + 2)
        C.encode(lambda t: scene(t), tmax, out, music, sfx, gain=-15 if V.wav else -10, voice=V.wav)
        os.path.exists(out + ".music.m4a") and os.remove(out + ".music.m4a")
        os.path.exists(sfx) and os.remove(sfx)
