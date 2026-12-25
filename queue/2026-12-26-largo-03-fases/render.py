"""Vídeo LARGO n.º 3 (horizontal 16:9, voz clonada) · «Las fases del juego: los cinco momentos del partido explicados por un
entrenador». Con balón (salida, creación, finalización y vigilancias), al perder el balón, en defensa (altura del bloque y
principios), al recuperar y el balón parado. De cada uno: qué es, objetivo, cómo se hace, dos errores típicos y qué mirar
(padre o jugador). Sin tareas, sin nombres ni datos (Miguel, 09-12). Texto en texto.txt (especialista en fútbol, encargo A, 23-12).
Pizarra: un solo equipo en 4-3-3 (azul, ataca hacia z = 105) contra el rival (rojo); solo en color los que nombra la voz, una
flecha cada vez. Base: queue/2026-12-19-largo-02-sistemas/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 ...]"""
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
CAPS = ["intro", "m1", "m2", "m3", "m4", "m5", "end"]
TITLES = {"m1": "ATAQUE", "m2": "TRANSICIÓN ATAQUE-DEFENSA", "m3": "DEFENSA", "m4": "TRANSICIÓN DEFENSA-ATAQUE", "m5": "ABP · BALÓN PARADO"}
ACT = {"INTRO": "intro", "TITULO": "who", "QUE": "que", "OBJ": "obj", "SAL": "sal", "CRE": "cre", "FIN": "fin", "VIG": "vig",
       "PRIN": "pri", "BLOQUE": "blo", "DECIDE": "dec", "ATA": "ata", "DEF": "def", "ERR": "err", "MIRA": "mira", "CIERRE": "end"}
LINES, ci = [], 0
for ln in open(os.path.join(HERE, "texto.txt"), encoding="utf-8"):
    if "|" not in ln or ln.startswith("#"): continue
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
def shown(s): return s
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
KEYS = ["ataque", "ataque.", "defensa", "defensa.", "ataque-defensa", "ataque-defensa.", "defensa-ataque", "defensa-ataque.", "transición",
        "parado", "parado.", "fase", "fases", "objetivo:", "salida.", "creación.", "finalización.", "errores", "bloque", "alto:", "medio:",
        "bajo:", "principios.", "contraataque", "pausa.", "córner,", "rebote.", "vigilando.", "ventaja", "espalda", "centro,", "portería",
        "presionado,", "recuperar", "perder", "pérdida,", "rival", "solo.", "cambio."]

# ---------------------------------------------------------------- el equipo (4-3-3) y el rival
# z = profundidad (0 nuestra portería, 105 la rival); x = ancho (-34..34)
B = dict(gk=(0, 5), lb=(-27, 28), cb1=(-9, 22), cb2=(9, 22), rb=(27, 28), piv=(0, 38), i1=(-14, 50), i2=(14, 50), lw=(-26, 70), rw=(26, 70), st=(0, 78))
SYS = {"433": B}
ALL = set(B) - {"gk"}
RIVB = [(0, 100), (-8, 88), (8, 88), (25, 84), (-25, 84), (0, 76), (-13, 68), (13, 68), (-24, 56), (24, 56), (0, 52)]
def high(dz=10): return {n: (x, z + dz) if n != "gk" else (x, z) for n, (x, z) in B.items()}
def block(dz=-12, wide=True):
    d = {n: (x, max(5, z + dz) if n != "gk" else z) for n, (x, z) in B.items()}
    if wide: d["lw"], d["rw"] = (-25, 40 + dz + 12), (25, 40 + dz + 12)
    return d
def shift(d, dx, keep=("gk",)): return {n: ((x + dx) if n not in keep else x, z) for n, (x, z) in d.items()}
H = high()
D = dict(gk=(0, 8), lb=(-26, 29), cb1=(-9, 28), cb2=(9, 28), rb=(26, 29), piv=(0, 39), i1=(-13, 47), i2=(13, 47), lw=(-24, 50), rw=(24, 50), st=(0, 60))   # bloque medio, ~32 m
LOW = {n: (x, z - 13 if n != "gk" else 4) for n, (x, z) in D.items()}                                                           # bloque bajo: defensa en el borde del área
ALTO = dict(gk=(0, 18), lb=(-24, 56), cb1=(-9, 54), cb2=(9, 54), rb=(24, 56), piv=(0, 66), i1=(-13, 76), i2=(13, 76), lw=(-20, 88), rw=(20, 88), st=(0, 93))
def Z(x0, x1, z0, z1): return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
ERR1, ERR2, TAPA = ("ERROR 1", RED), ("ERROR 2", RED), ("ASÍ SÍ", GREEN)
# rival: posiciones completas para el balón parado (córner a favor / córner en contra)
R_CORNER_A = [(0, 103), (-4, 100), (4, 100), (-2, 97), (3, 95), (-6, 96), (7, 97), (0, 92), (-10, 88), (10, 88), (0, 70)]
R_CORNER_D = [(0, 100), (-8, 62), (8, 62), (-20, 52), (20, 52), (-2, 6), (4, 5), (0, 12), (-5, 15), (6, 13), (33, 1)]
CORNER = dict(gk=(0, 5), lb=(-20, 60), cb1=(-2, 90), cb2=(4, 91), rb=(18, 62), piv=(0, 58), i1=(0, 85), i2=(2, 93), lw=(-12, 92), rw=(33, 104), st=(-4, 98))
DCORNER = dict(gk=(0, 2), lb=(-6, 9), cb1=(-3, 6), cb2=(3, 6), rb=(6, 9), piv=(0, 10), i1=(-4, 14), i2=(4, 14), lw=(0, 19), rw=(-6, 34), st=(4, 40))

# PLAN[(capítulo, acto)] = (base, [paso por frase]); paso = dict(p=movimientos, hl=en color, ar=flecha (de, a), zone, zc,
#   shape=rótulo blanco, pill=(texto, color), panel=(título, líneas), riv=desplazamiento del rival, rall=rival completo, rp={i: (x, z)},
#   ball=(x, z), lines=líneas del dibujo, ring=casilla). Si hay más frases que pasos, se mantiene el último.
PLAN = {
 # ------------------------------------------------ 1. con balón
 ("m1", "que"): (B, [dict(hl=ALL, ball=(0, 6)), dict(hl={"gk", "cb1", "cb2", "piv"}, ball=(0, 6)), dict(hl=ALL)]),
 ("m1", "obj"): (B, [dict(hl={"piv", "i1", "st"}, ar=((0, 40), (0, 92)), ball=(0, 39)), dict(hl={"cb1", "cb2", "piv"}, zone=Z(-16, 16, 18, 42), zc=YEL)]),
 ("m1", "sal"): (B, [dict(hl={"gk", "cb1", "cb2", "piv"}, ball=(0, 6), rp={9: (-6, 30), 10: (6, 30)}),
                     dict(p=dict(cb1=(-19, 10), cb2=(19, 10)), hl={"gk", "cb1", "cb2"}, ar=((-9, 22), (-18, 11)), rp={9: (-6, 30), 10: (6, 30)}),
                     dict(p=dict(piv=(0, 18)), hl={"piv", "cb1", "cb2", "gk"}, ar=((0, 37), (0, 19)), rp={9: (-6, 30), 10: (6, 30)}),
                     dict(hl={"gk", "cb1", "cb2", "piv"}, shape="4 CONTRA 2", rp={9: (-6, 30), 10: (6, 30)}),
                     dict(hl={"gk", "st"}, ar=((0, 6), (0, 76)), rp={9: (-16, 14), 10: (16, 14), 6: (0, 24), 7: (-6, 10)})]),
 ("m1", "cre"): (H, [dict(hl={"piv", "i1", "i2"}, ball=(0, 48)),
                     dict(p=dict(lw=(-31, 76), rw=(31, 76)), hl={"lw", "rw"}, ar=((-26, 72), (-31, 76))),
                     dict(p=dict(lb=(-31, 66), lw=(-17, 80)), hl={"lb", "lw"}, ar=((-27, 40), (-31, 64))),
                     dict(p=dict(st=(0, 90)), hl={"st"}, ar=((0, 86), (0, 91)), rp={1: (-8, 93), 2: (8, 93)}),
                     dict(p=dict(i1=(-9, 79)), hl={"i1"}, ar=((-14, 62), (-9, 78)), zone=Z(-17, -1, 76, 82), zc=YEL)]),
 ("m1", "fin"): (H, [dict(hl={"lw"}, p=dict(lw=(-28, 94)), ball=(-28, 94)),
                     dict(p=dict(lw=(-28, 94), st=(-4, 92), rw=(6, 92), i2=(0, 94), i1=(0, 86)), hl={"lw", "st", "rw", "i2", "i1"}, ball=(-28, 94)),
                     dict(p=dict(st=(-4, 99), rw=(6, 100)), hl={"st", "rw"}, ar=((-4, 92), (-4, 99)), ball=(-28, 94))]),
 ("m1", "vig"): (H, [dict(hl={"cb1", "cb2", "piv"}, zone=Z(-18, 18, 30, 56), zc=YEL), dict(hl={"cb1", "cb2", "piv"}, ring="piv")]),
 ("m1", "err"): (H, [dict(hl=set(), pill=ERR1),
                     dict(p=dict(lw=(-28, 82), lb=(-30, 72), i1=(-22, 78), st=(-18, 88), piv=(-18, 64), i2=(-12, 70), rw=(-6, 86)), hl={"lw", "lb", "i1", "st", "piv", "i2"},
                          zone=Z(-34, -8, 60, 92), zc=RED, pill=ERR1, ball=(-26, 80)),
                     dict(hl={"lw", "lb", "i1", "st", "piv", "i2"}, zone=Z(6, 34, 50, 95), zc=RED, pill=ERR1),
                     dict(p=H | dict(lb=(-30, 84), rb=(30, 84), piv=(0, 92), cb1=(-9, 62), cb2=(9, 62)), hl={"lb", "rb", "piv"}, pill=ERR2, zone=Z(-34, 34, 10, 50), zc=RED),
                     dict(hl={"cb1", "cb2"}, ar=((0, 52), (0, 20)), ball=(0, 20), rp={10: (0, 20)}, pill=ERR2)]),
 ("m1", "mira"): (B, [dict(hl=ALL, panel=("QUÉ MIRAR", ["¿Dos o tres opciones de pase?", "¿Alguien abierto en cada banda?", "¿Alguien atrás vigilando?"]))]),
 # ------------------------------------------------ 2. al perder el balón
 ("m2", "que"): (H, [dict(hl={"lw"}, ball=(-24, 80), rp={4: (-24, 81)}, zone=Z(-32, -16, 74, 88), zc=RED), dict(hl={"lw"}, ring="lw"), dict(p=D, hl=ALL, riv=-6)]),
 ("m2", "obj"): (H, [dict(hl={"lw", "i1", "st"}, ball=(-24, 80), rp={4: (-24, 81)}), dict(p=dict(lw=(-23, 82), i1=(-18, 76)), hl={"lw", "i1"}, ar=((-14, 62), (-18, 75)), rp={4: (-24, 81)}),
                     dict(p=dict(cb1=(-9, 24), cb2=(9, 24)), hl={"cb1", "cb2", "piv"}, ar=((-9, 32), (-9, 25)), rp={4: (-24, 81)})]),
 ("m2", "pri"): (H, [dict(p=dict(lw=(-21, 78)), hl={"lw"}, ar=((-26, 80), (-22, 79)), ball=(-24, 82), rp={4: (-24, 82)}),
                     dict(p=dict(lw=(-21, 78)), hl={"lw"}, shape="SIN TIEMPO, SIN PASE ADELANTE", rp={4: (-24, 82)}),
                     dict(p=dict(lw=(-21, 78), i1=(-16, 76), st=(-12, 90)), hl={"lw", "i1", "st"}, ar=((-14, 62), (-16, 75)), rp={4: (-24, 82)}),
                     dict(p=dict(lw=(-21, 78), i1=(-16, 76), st=(-12, 90), rw=(12, 64), i2=(2, 62)), hl={"rw", "i2"}, ar=((26, 72), (13, 65)), zone=Z(-8, 8, 50, 70), zc=YEL, rp={4: (-24, 82)}),
                     dict(hl={"cb1", "cb2", "lb", "rb"}, rp={4: (-24, 82)}), dict(hl={"cb1", "cb2", "lb", "rb"}, lines=True, rp={4: (-24, 82)}),
                     dict(p=dict(cb1=(-9, 24), cb2=(9, 24), lb=(-22, 30)), hl={"cb1", "cb2", "lb"}, ar=((-9, 32), (-9, 25)), rp={4: (-24, 82)})]),
 ("m2", "err"): (H, [dict(hl=set(), pill=ERR1, ball=(-24, 80), rp={4: (-24, 81)}),
                     dict(hl={"lw"}, pill=ERR1, shape="SE PARA A PROTESTAR", rp={4: (-24, 81)}),
                     dict(hl={"lw"}, pill=ERR1, rp={4: (-20, 66)}, ball=(-20, 64), ar=((-24, 80), (-20, 66))),
                     dict(p=dict(lw=(-23, 82), i1=(-21, 80)), hl={"lw", "i1"}, pill=ERR2, rp={4: (-24, 81)}, ball=(-24, 80)),
                     dict(p=dict(lw=(-23, 82), i1=(-21, 80)), hl={"lw", "i1"}, pill=ERR2, zone=Z(-14, 4, 56, 74), zc=RED, rp={4: (-24, 81)}),
                     dict(hl={"lw", "i1", "st"}, pill=ERR2, ar=((-24, 80), (-6, 62)), ball=(-6, 62), rp={4: (-24, 81), 7: (-6, 62)})]),
 ("m2", "mira"): (H, [dict(hl={"lw", "i1", "rw", "i2"}, panel=("QUÉ MIRAR", ["El que lo pierde, ¿qué hace?", "¿El rival pasa adelante cómodo?", "¿Los de lejos vuelven al centro?"]))]),
 # ------------------------------------------------ 3. en defensa
 ("m3", "que"): (D, [dict(hl=ALL, riv=-14, ball=(0, 62)), dict(hl=ALL, riv=-14)]),
 ("m3", "obj"): (D, [dict(hl={"piv", "cb1", "cb2"}, zone=Z(-14, 14, 14, 40), zc=YEL, riv=-14)]),
 ("m3", "blo"): (D, [dict(hl=ALL, riv=-14),
                     dict(p=ALTO, hl={"st", "lw", "rw", "i1", "i2"}, shape="BLOQUE ALTO", riv=0, ball=(0, 98)),
                     dict(hl={"cb1", "cb2", "lb", "rb"}, zone=Z(-34, 34, 6, 46), zc=RED, shape="BLOQUE ALTO", riv=0),
                     dict(p=D, hl=ALL, shape="BLOQUE MEDIO", riv=-6, lines=True, ball=(0, 70)),
                     dict(p=LOW, hl=ALL, shape="BLOQUE BAJO", riv=-24),
                     dict(hl={"st"}, shape="BLOQUE BAJO", zone=Z(-34, 34, 64, 105), zc=RED, riv=-24),
                     dict(hl=ALL, riv=-14, p=D)]),
 ("m3", "pri"): (D, [dict(hl=ALL, riv=-14, ball=(0, 62)), dict(hl=ALL, lines=True, riv=-14),
                     dict(p=shift(D, -6), hl=ALL, ar=((4, 34), (-4, 34)), ball=(-29, 38), riv=-14, rp={8: (-29, 38)}),
                     dict(p=shift(D, -6) | dict(lb=(-28, 35), cb1=(-18, 27)), hl={"lb", "cb1"}, ar=((-31, 29), (-28, 34)), ball=(-29, 38), riv=-14, rp={8: (-29, 38)}),
                     dict(p=shift(D, -6), hl={"lb", "cb1", "cb2", "rb"}, lines=True, riv=-14, ball=(-29, 38), rp={8: (-29, 38)}),
                     dict(p=shift(D, -6) | dict(st=(-12, 56)), hl={"st", "lw"}, ar=((-6, 60), (-11, 57)), riv=-14, ball=(-29, 38), rp={8: (-29, 38)})]),
 ("m3", "err"): (D, [dict(hl=set(), pill=ERR1, riv=-14),
                     dict(p=D | dict(st=(0, 74), lw=(-22, 66), rw=(22, 66), i1=(-12, 64), i2=(12, 64)), hl={"st", "lw", "rw", "i1", "i2"}, pill=ERR1, riv=-14),
                     dict(hl={"cb1", "cb2", "lb", "rb"}, zone=Z(-30, 30, 32, 58), zc=RED, pill=ERR1, riv=-14, rp={10: (0, 46)}, ball=(0, 46)),
                     dict(p=D, hl={"lb", "cb1", "cb2", "rb"}, pill=ERR2, lines=True, riv=-14),
                     dict(p=D | dict(cb2=(9, 20)), hl={"cb2"}, pill=ERR2, ar=((9, 27), (9, 21)), riv=-14, rp={9: (14, 24)})]),
 ("m3", "mira"): (D, [dict(hl=ALL, lines=True, riv=-14, panel=("QUÉ MIRAR", ["¿Las líneas se mueven juntas?", "¿Uno presiona y otro cubre?", "¿Lo obligamos a ir por fuera?"]))]),
 # ------------------------------------------------ 4. al recuperar
 ("m4", "que"): (D, [dict(hl={"i1"}, ball=(-13, 47), ring="i1", riv=-14), dict(hl={"i1", "st", "lw", "rw"}, riv=-14)]),
 ("m4", "obj"): (D, [dict(hl={"i1"}, zone=Z(-34, 34, 52, 84), zc=YEL, riv=-14, ball=(-13, 47), rp={5: (-20, 58), 6: (-4, 40), 7: (16, 50)}), dict(p=dict(st=(4, 74), lw=(-28, 62), rw=(28, 62)), hl={"st", "lw", "rw"}, ar=((0, 64), (4, 73)), riv=-14),
                     dict(p=dict(piv=(-6, 42)), hl={"i1", "piv"}, ar=((0, 39), (-6, 41)), riv=-14)]),
 ("m4", "pri"): (D, [dict(hl={"i1"}, zone=Z(-23, -3, 39, 55), zc=RED, ball=(-13, 47), riv=-14, rp={6: (-17, 51), 5: (-9, 53)}),
                     dict(p=dict(st=(4, 72)), hl={"i1", "st"}, ar=((-13, 47), (4, 70)), riv=-14, rp={6: (-17, 51), 5: (-9, 53)}),
                     dict(p=dict(st=(4, 76), lw=(-29, 64), rw=(29, 64)), hl={"st", "lw", "rw"}, ar=((26, 52), (29, 63)), riv=-14),
                     dict(p=dict(st=(4, 76), lw=(-29, 64), rw=(29, 64), piv=(-6, 42)), hl={"i1", "piv"}, ar=((0, 39), (-6, 41)), riv=-14)]),
 ("m4", "dec"): (D, [dict(hl={"i1"}, ring="i1", shape="¿CONTRAATAQUE O PAUSA?", riv=-14, ball=(-13, 47)), dict(hl={"i1"}, ring="i1", shape="SIN VENTAJA: PAUSA", riv=-14)]),
 ("m4", "err"): (D, [dict(hl=set(), pill=ERR1, riv=-14, ball=(-13, 47)),
                     dict(hl={"i1"}, pill=ERR1, ar=((-13, 47), (-26, 70)), ball=(-26, 70), riv=-14, rp={4: (-26, 70)}),
                     dict(hl={"i1"}, pill=ERR2, ball=(-13, 47), riv=-14), dict(hl={"i1", "st", "lw", "rw"}, pill=ERR2, ring="i1", riv=-14)]),
 ("m4", "mira"): (D, [dict(hl={"i1", "st", "lw", "rw"}, riv=-14, panel=("QUÉ MIRAR", ["¿El primer pase llega?", "¿Alguien sale al espacio?", "¿Saben cuándo correr y cuándo no?"]))]),
 # ------------------------------------------------ 5. balón parado
 ("m5", "que"): (CORNER, [dict(hl={"rw"}, ball=(33, 104), rall=R_CORNER_A), dict(hl={"rw", "cb1", "cb2", "st", "i2", "lw"}, rall=R_CORNER_A, ball=(33, 104)),
                          dict(hl=ALL, rall=R_CORNER_A, ball=(33, 104))]),
 ("m5", "ata"): (CORNER, [dict(hl={"rw", "cb1", "cb2", "st", "i1"}, rall=R_CORNER_A, ball=(33, 104)),
                          dict(p=dict(cb1=(-5, 99), cb2=(4, 101)), hl={"cb1", "cb2", "st"}, ar=((4, 91), (4, 100)), rall=R_CORNER_A, ball=(33, 104)),
                          dict(hl={"lb", "piv", "rb"}, zone=Z(-24, 22, 52, 68), zc=YEL, rall=R_CORNER_A, ball=(33, 104))]),
 ("m5", "def"): (DCORNER, [dict(hl={"cb1", "cb2", "lb", "rb", "piv", "i1", "i2"}, rall=R_CORNER_D, ball=(33, 1)), dict(hl=ALL, rall=R_CORNER_D, ball=(33, 1)),
                           dict(hl={"lw"}, ring="lw", zone=Z(-10, 10, 15, 24), zc=YEL, rall=R_CORNER_D, ball=(33, 1)),
                           dict(hl={"st", "rw"}, ar=((4, 30), (4, 39)), rall=R_CORNER_D, ball=(33, 1))]),
 ("m5", "err"): (DCORNER, [dict(hl=set(), pill=ERR1, rall=R_CORNER_D, ball=(33, 1)),
                           dict(p=dict(cb1=(0, 8), cb2=(2, 8)), hl={"cb1", "cb2"}, pill=ERR1, rall=R_CORNER_D, ball=(33, 1)),
                           dict(hl={"cb1", "cb2"}, pill=ERR1, zone=Z(1, 9, 2, 8), zc=RED, rall=R_CORNER_D, ball=(33, 1)),
                           dict(p=CORNER | dict(lb=(-8, 92), piv=(0, 88), rb=(8, 94)), hl={"lb", "piv", "rb"}, pill=ERR2, rall=R_CORNER_A, ball=(33, 104), zone=Z(-34, 34, 40, 70), zc=RED),
                           dict(hl={"lb", "piv", "rb"}, pill=ERR2, rall=R_CORNER_A, rp={10: (0, 40)}, ball=(0, 40), ar=((0, 70), (0, 40)))]),
 ("m5", "mira"): (CORNER, [dict(hl=ALL, rall=R_CORNER_A, ball=(33, 104), panel=("QUÉ MIRAR", ["¿Cada uno sabe dónde ir?", "Córner a favor: ¿quién se queda atrás?"]))]),
}
PHASES = [("que", "QUÉ ES"), ("obj", "OBJETIVO"), ("pri", "CÓMO"), ("err", "ERRORES"), ("mira", "QUÉ MIRAR")]
PH_OF = {"que": "que", "obj": "obj", "sal": "pri", "cre": "pri", "fin": "pri", "vig": "pri", "pri": "pri", "blo": "pri", "dec": "pri",
         "ata": "pri", "def": "pri", "err": "err", "mira": "mira"}

# intro y cierre: el balón que cambia de dueño
INTRO_STEPS = [dict(base=H, hl=ALL, ball=(-14, 60)), dict(base=H, hl=set(), ball=(-20, 64), rp={6: (-18, 64)}, ar=((-14, 60), (-19, 64))),
               dict(base=D, hl=ALL, riv=-14, ball=(0, 62)), dict(base=D, hl=ALL, riv=-14),
               dict(base=CORNER, hl=ALL, rall=R_CORNER_A, ball=(33, 104)), dict(base=B, hl=ALL), dict(base=B, hl=set())]
END_STEPS = [dict(base=H, hl=ALL, ball=(-14, 62)), dict(base=H, hl={"i1"}, ball=(-18, 66), rp={6: (-18, 66)}, ring="i1"),
             dict(base=H | dict(i1=(-17, 67), lw=(-22, 72), st=(-10, 82)), hl={"i1", "lw", "st"}, ball=(-18, 66), rp={6: (-18, 66)}),
             dict(base=B, hl=set()), dict(base=B, hl=set())]

# ---------------------------------------------------------------- estado por frase: posiciones (por casilla), color, flecha…
KIDX = []
for i, b in enumerate(BEATS):
    KIDX.append(sum(1 for x in BEATS[:i] if x[2] == b[2] and x[3] == b[3]))
ST = []
INH = ("ball", "riv", "rall", "rp")
for i, b in enumerate(BEATS):
    cap, act, k = b[2], b[3], KIDX[i]
    if cap == "intro": s = dict(INTRO_STEPS[min(k, len(INTRO_STEPS) - 1)]); s["pos"] = dict(s.pop("base"))
    elif cap == "end": s = dict(END_STEPS[min(k, len(END_STEPS) - 1)]); s["pos"] = dict(s.pop("base"))
    elif act == "who": s = dict(pos=dict(B), hl=ALL)
    else:
        base, steps = PLAN[(cap, act)]
        st = steps[k] if k < len(steps) else {}
        prev = ST[i - 1]["pos"] if k > 0 else dict(base)
        s = dict(st); s["pos"] = dict(prev); s["pos"].update(st.get("p", {}))
        if k > 0:
            for key in INH:
                if key not in st and key in ST[i - 1]: s[key] = ST[i - 1][key]
        if k >= len(steps):
            for key in ("hl", "pill", "panel", "zone", "zc", "shape", "lines", "ring"):
                if key in ST[i - 1]: s[key] = ST[i - 1][key]
        s.setdefault("hl", set())
    s["sys"] = "433"; s.setdefault("riv", 0); ST.append(s)
def slots(s): return list(B.keys())
def bidx(t):
    for i, b in enumerate(BEATS):
        if b[0] <= t < b[1]: return i
    return len(BEATS) - 1
def beat(t): return BEATS[bidx(t)]
def blue_xy(i, t):
    s = ST[i]; names = slots(s); p1 = [s["pos"][n] for n in names]
    if i == 0: return names, p1
    sp = ST[i - 1]; p0 = [sp["pos"][n] for n in names]
    u = ease((t - BEATS[i][0] - .1) / 1.6)
    return names, [lerp2(a, c, u) for a, c in zip(p0, p1)]
def riv_xy(i, t):
    def at(j):
        s = ST[j]
        if s.get("rall"): out = list(s["rall"])
        else: dz = s.get("riv", 0); out = [(x, z + dz) for x, z in RIVB]
        for kk, v in (s.get("rp") or {}).items(): out[kk] = v
        return out
    p1 = at(i); p0 = at(i - 1) if i else p1; u = ease((t - BEATS[i][0] - .1) / 1.6)
    return [lerp2(a, c, u) for a, c in zip(p0, p1)]

def fade(t, a, b, d=.35): return ease((t - a) / d) * (1 - ease((t - b + d) / d))
def cam_for(i):
    s = ST[i]; b = BEATS[i]; wide = dict(el=58, d=128, tx=0, tz=52.5, az=90, cy=505)
    if b[2] in ("intro", "end") or b[3] in ("who", "que", "mira", "blo") or s.get("lines") or s.get("panel"): return wide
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
    nt = f"{num}/5"; nw = d.textlength(nt, font=fs) + 40 * SS; tw = d.textlength(title, font=f)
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
def panel(b, t, t0, t1, kicker, lines, starts, y=170):
    """«QUÉ MIRAR» (Miguel, 25-12): compacto, pegado arriba a la derecha, y las preguntas van entrando una a una
    (starts = cuándo entra cada una), sin volver a pintarse todas en cada frase."""
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); fk, fl = font(28, "Black"), font(30, "Bold")
    w = max([d.textlength(kicker, font=fk)] + [d.textlength(ln, font=fl) for ln in lines]) + 70 * SS
    n = sum(1 for s0 in starts if t >= s0); x1 = W2 - 50 * SS; x0 = x1 - w; h = (70 + 48 * n) * SS
    dx = (1 - ease((t - t0) / .35)) * 60 * SS
    d.rounded_rectangle((x0 + dx, y * SS, x1 + dx, y * SS + h), radius=20 * SS, fill=(10, 12, 16, int(200 * a)))
    d.rectangle((x0 + dx, y * SS, x0 + dx + 8 * SS, y * SS + h), fill=(*YEL, int(255 * a)))
    d.text((x0 + dx + 32 * SS, (y + 36) * SS), kicker, font=fk, fill=(*YEL, int(255 * a)), anchor="lm")
    for j, (ln, s0) in enumerate(zip(lines, starts)):
        if t < s0: break
        k = ease((t - s0) / .3)
        d.text((x0 + dx + 32 * SS + (1 - k) * 30 * SS, (y + 84 + 48 * j) * SS), ln, font=fl, fill=(*WHT, int(255 * a * k)), anchor="lm")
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
        d.text((W2 / 2, 470 * SS), "¿En qué fase falla más tu equipo?", font=font(76 * k, "Black"), fill=WHT, anchor="mm")
        d.text((W2 / 2, 570 * SS), "Te leo en comentarios", font=font(66 * k, "Black"), fill=YEL, anchor="mm")
    k2 = back((u - .35) / .4)
    if k2 > .05:
        w, h = 640 * SS * k2, 110 * SS * k2; d.rounded_rectangle((W2 / 2 - w / 2, 730 * SS - h / 2, W2 / 2 + w / 2, 730 * SS + h / 2), radius=h / 2, fill=YEL)
        d.text((W2 / 2, 730 * SS), "@antesdelos90", font=font(54 * k2, "Black"), fill=NAVY, anchor="mm")
    d.text((W2 / 2, 860 * SS), "Ataque · Transición ataque-defensa · Defensa · Transición defensa-ataque · ABP",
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
        for grp in (("lb", "cb1", "cb2", "rb"), ("lw", "i1", "piv", "i2", "rw")):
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
        big_center(img, t, t0 - .1, t1 - .1, "LAS FASES DEL JUEGO", "ataque · transiciones · defensa · ABP")
    if cap in TITLES:
        chip_top(img, t, CAPT[cap][0], CAPT[cap][1], CAPS.index(cap), TITLES[cap])
        if act != "who": phase_bar(img, t, act, CAPT[cap][0] + .01, CAPT[cap][1])
    if s.get("shape"): shape_tag(img, t, t0, t1, s["shape"], y=(270 if s.get("pill") else 180) if cap in TITLES else 60)
    if s.get("pill"): pill(img, t, t0, t1, s["pill"][0], s["pill"][1])
    if s.get("panel") and act == "mira":                                      # todo el bloque «mira esto» con un solo panel
        blk = [x for x in BEATS if x[2] == cap and x[3] == "mira"]
        qs = [x[0] + .1 for x in blk if "?" in x[4]]
        panel(img, t, blk[0][0], blk[-1][1], s["panel"][0], s["panel"][1], qs)
    if t < END: C.caption_chunks(img, t, WORDS, KEYS, y=975, size=66, maxw=4)       # Miguel, 25-12: subtítulos como los de los Shorts
    if t >= END - .2: endcard(img, t - END + .2)
    return finish(img.convert("RGB"))

# música: base continua con dos temas de Mixkit enlazados (400 → 443 → …, fundidos de 4 s) hasta el final
BED = ["400-mixkit.mp3", "443-mixkit.mp3"]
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
