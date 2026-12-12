"""Vídeo LARGO n.º 1 (horizontal 16:9, voz clonada) · «Todas las posiciones del fútbol explicadas por un entrenador».
Guía por capítulos. Miguel (09-12): «muy básico… no pongas ejercicios… debe ser: su función principal, en defensa, en ataque,
en transiciones…». De cada posición: función, defensa, ataque, al recuperar, al perder y qué le exige. Texto en texto.txt.
Pizarra: un 4-3-3 azul que ataca hacia la derecha; en cada capítulo, solo en color el jugador del que se habla.
Contenido técnico: especialista en fútbol (encargo A, 09-12). Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
os.environ.setdefault("FORMATO", "16:9")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image, ImageDraw
from flat import W, H, W2, H2, SS, BG, YEL, WHT, NAVY, font, ease, back, lerp2, finish, _mark
import cine as C
assert W > H, "este vídeo es horizontal: FORMATO=16:9"
ROOT = os.path.join(HERE, "..", "..")
BLUE = (40, 90, 200); RIV = (200, 60, 60); GREY = C.GREY; RED = (240, 56, 56)

# ---------------------------------------------------------------- GUION (texto.txt, del especialista; Miguel, 09-12: sin tareas,
# sin «en la tele»: función principal, defensa, ataque, transición defensa-ataque, transición ataque-defensa y qué le exige)
import re
CAPS = ["intro", "gk", "cb", "lb", "piv", "il", "mp", "wr", "cf", "end"]
TITLES = {"gk": "EL PORTERO", "cb": "EL CENTRAL", "lb": "EL LATERAL", "piv": "EL PIVOTE", "il": "EL INTERIOR", "mp": "EL MEDIAPUNTA",
          "wr": "EL EXTREMO", "cf": "EL DELANTERO"}
ACT = {"INTRO": "intro", "TITULO": "who", "FUNCION": "fun", "DEFENSA": "def", "ATAQUE": "att", "TRANS_DA": "tda", "TRANS_AD": "tad",
       "EXIGE": "exige", "CIERRE": "end"}
LINES = []   # (cap, act, texto de la línea = un párrafo de voz)
ci = 0
for ln in open(os.path.join(HERE, "texto.txt"), encoding="utf-8"):
    if "|" not in ln: continue
    tag, txt = ln.split("|", 1); txt = txt.strip(); a = ACT[tag.strip()]
    if a == "who": ci += 1
    cap = "end" if a == "end" else CAPS[ci]
    LINES.append((cap, a, txt))
SENT = []    # (cap, act, frase)
for cap, a, txt in LINES:
    for f in re.split(r"(?<=[.?!])\s+", txt):
        aa = a
        if cap == "end": aa = "preg" if f.endswith("?") else ("comp" if f.startswith("Si el extremo") else "end")
        if cap == "cf" and a == "fun" and f.startswith("El falso nueve"): aa = "f9"
        SENT.append((cap, aa, f))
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
def beat(t):
    for b in BEATS:
        if b[0] <= t < b[1]: return b
    return BEATS[-1]

FUN = {"gk": "EVITAR EL GOL · PRIMER ATACANTE", "cb": "DEFENDER EL CENTRO · INICIAR", "lb": "SU BANDA · AMPLITUD", "piv": "EL EQUILIBRIO",
       "il": "IDA Y VUELTA", "mp": "CREAR", "wr": "DESEQUILIBRAR", "cf": "MARCAR · FIJAR · HACER JUGAR"}
EXIGE = {"gk": ["Decisión y calma", "Reflejos", "Juego con los pies", "Leer dónde cae el balón"],
         "cb": ["Concentración", "Juego aéreo", "Velocidad hacia atrás", "Saber cuándo salir"],
         "lb": ["Repetir esfuerzos", "Uno contra uno", "Centro", "Elegir cuándo subir"],
         "piv": ["Mirar antes de recibir", "Calma", "Buen pase", "Orden táctico"],
         "il": ["Generosidad", "Resistencia", "Control orientado", "Llegada al área"],
         "mp": ["Personalidad", "Primer control", "Visión", "Defender también"],
         "wr": ["Velocidad", "Regate", "Valentía", "Saber cuándo encarar"],
         "cf": ["Definición con las dos piernas", "Juego de espaldas", "Fuerza", "Cabeza fría"]}
PHASES = [("fun", "FUNCIÓN"), ("def", "DEFENSA"), ("att", "ATAQUE"), ("tda", "AL RECUPERAR"), ("tad", "AL PERDER"), ("exige", "QUÉ EXIGE")]

# ---------------------------------------------------------------- 4-3-3 azul (ataca hacia z = 105) y rival en gris
BASE = {"gk": (0, 5), "cb": (-9, 22), "cb2": (9, 22), "lb": (-27, 28), "rb": (27, 28), "piv": (0, 38),
        "il": (-14, 49), "ir": (14, 49), "wl": (-26, 68), "wr": (26, 68), "cf": (0, 78)}
RIVB = {"r_gk": (0, 100), "r_cb1": (-8, 88), "r_cb2": (8, 88), "r_lb": (25, 84), "r_rb": (-25, 84), "r_piv": (0, 76),
        "r_m1": (-13, 68), "r_m2": (13, 68), "r_w1": (-24, 56), "r_w2": (24, 56), "r_9": (0, 52)}
WHO = {"gk": "gk", "cb": "cb", "lb": "lb", "piv": "piv", "il": "il", "mp": "ir", "wr": "wr", "cf": "cf"}
# por capítulo y fase: (inicio, fin) del protagonista [flecha], y ajustes de otros jugadores
MV = {
 "gk": {"att": ((0, 6), (0, 9), {"cb": (-17, 14), "cb2": (17, 14)}, ((0, 9), (-17, 14))), "tda": ((0, 7), (0, 8), {}, ((0, 8), (-24, 62))),
        "tad": ((0, 9), (0, 30), {}, None), "def": ((0, 5), (-2, 7), {}, None)},
 "cb": {"def": ((-9, 22), (-9, 31), {"cb2": (3, 19)}, None), "att": ((-15, 18), (-14, 34), {"cb2": (15, 18)}, None),
        "tda": ((-9, 22), (-9, 22), {}, ((-9, 22), (-14, 52))), "tad": ((-9, 42), (-9, 25), {}, None)},
 "lb": {"def": ((-27, 28), (-30, 24), {}, None), "att": ((-27, 40), (-31, 74), {"wl": (-13, 76)}, None),
        "tda": ((-27, 28), (-31, 62), {}, None), "tad": ((-31, 74), (-27, 32), {}, None)},
 "piv": {"def": ((0, 38), (-3, 33), {}, None), "att": ((0, 30), (0, 30), {"cb": (-16, 20), "cb2": (16, 20)}, ((0, 30), (27, 64))),
         "tda": ((0, 38), (0, 38), {}, ((0, 38), (24, 56))), "tad": ((0, 46), (0, 54), {}, None)},
 "il": {"def": ((-14, 49), (-11, 62), {}, None), "att": ((-14, 52), (-16, 80), {}, None), "tda": ((-14, 49), (-12, 66), {}, None),
        "tad": ((-12, 66), (-5, 44), {}, None)},
 "mp": {"def": ((0, 62), (1, 74), {}, None), "att": ((0, 62), (4, 80), {}, None), "tda": ((0, 66), (0, 66), {}, ((0, 66), (7, 92))),
        "tad": ((2, 72), (4, 78), {}, None)},
 "wr": {"def": ((26, 68), (24, 48), {}, None), "att": ((27, 70), (14, 88), {"rb": (31, 72)}, None), "tda": ((24, 56), (30, 90), {}, None),
        "tad": ((28, 86), (24, 64), {}, None)},
 "cf": {"f9": ((0, 78), (0, 61), {"il": (-10, 82), "ir": (10, 82)}, None), "def": ((0, 78), (4, 89), {}, None),
        "att": ((0, 78), (2, 95), {}, None), "tda": ((0, 72), (6, 92), {}, None), "tad": ((0, 86), (2, 91), {}, None)},
}
SHIFT = {"def": -10, "tad": 4, "att": 8, "tda": 0}   # el bloque entero: más atrás en defensa, más arriba en ataque

# Miguel (12-12): «cuando la voz vaya explicando cada fase, que se muestre justo lo que explica». Las fichas se mueven
# FRASE A FRASE: STEPS[(capítulo, fase)][k] = movimiento de la frase k de esa fase (k = 0 es el de MV).
# Cada paso: (inicio, final del protagonista, otros jugadores, pase o None[, otros en color]).
STEPS = {
 ("gk", "def"): {2: (None, (3, 13), {}, None)},                                             # en los centros, sale decidido
 ("gk", "att"): {1: (None, (0, 9), {}, ((0, 9), (0, 46)), {"piv"}),                                   # en corto con el pivote
                 2: (None, (0, 9), {}, ((0, 9), (-26, 76)), {"wl"})},                                # en largo al compañero libre
 ("cb", "def"): {1: (None, (-9, 25), {"cb2": (9, 25)}, None, {"cb2"})},                     # la pareja mueve la línea
 ("cb", "att"): {0: ((-9, 30), (-18, 20), {"cb2": (18, 20)}, None),                        # se abre para recibir
                 1: (None, (-15, 38), {}, None)},                                           # conduce para atraer
 ("cb", "tda"): {1: (None, (-9, 22), {}, ((-9, 22), (9, 22)), {"cb2"})},                             # si no, asegura el balón
 ("lb", "def"): {0: ((-27, 22), (-31, 21), {}, None),                                       # orienta al extremo hacia fuera
                 1: (None, (-18, 20), {}, None),                                            # balón en la otra banda: se cierra
                 2: (None, (-13, 11), {}, None)},                                           # vigila al que llega por su espalda
 ("lb", "att"): {0: ((-27, 40), (-31, 74), {"wl": (-13, 76)}, None, {"wl"}),               # extremo por dentro → lateral por fuera
                 1: (None, (-17, 60), {"wl": (-31, 80)}, None, {"wl"})},                   # extremo abierto → lateral por dentro
 ("lb", "tad"): {0: ((-31, 62), (-28, 70), {}, None),                                       # si está cerca, presiona
                 1: (None, (-27, 32), {"piv": (-17, 38)}, None, {"piv"})},                  # si no, vuelve y otro cubre su hueco
 ("piv", "def"): {1: (None, (-10, 27), {}, None),                                           # hacia el lado del balón
                  2: (None, (-9, 14), {"cb": (-12, 32)}, None, {"cb"})},                    # si un central sale, ocupa su sitio
 ("piv", "att"): {0: ((0, 46), (0, 30), {"cb": (-16, 20), "cb2": (16, 20)}, ((-16, 20), (0, 30)), {"cb"}),   # se ofrece delante de los centrales
                  1: (None, (0, 30), {}, ((0, 30), (26, 76)), {"wr"}),                              # cambia el juego al lado libre
                  2: (None, (0, 36), {"cb": (-12, 28), "cb2": (12, 28)}, None)},           # se queda detrás vigilando
 ("il", "def"): {0: ((-14, 39), (-12, 57), {}, None),                                       # presiona al centrocampista de su lado
                 1: (None, (-20, 40), {}, None)},                                           # cierra el pasillo
 ("il", "att"): {0: ((-14, 57), (-12, 70), {}, None),                                       # entre líneas
                 1: (None, (-19, 86), {}, None)},                                           # ataca el espacio lateral-central
 ("il", "tad"): {0: ((-12, 66), (-12, 73), {}, None),                                       # presiona enseguida
                 1: (None, (-6, 44), {}, None)},                                            # vuelve a cerrar junto al pivote
 ("mp", "def"): {0: ((0, 52), (1, 64), {}, None)},
 ("mp", "att"): {0: ((0, 66), (2, 74), {}, None),                                           # entre líneas
                 1: (None, (2, 74), {}, ((2, 74), (26, 76)), {"wr"}),                               # pase al extremo
                 2: (None, (3, 91), {"cf": (0, 70)}, None, {"cf"})},                        # el 9 baja: ataca su hueco
 ("wr", "att"): {0: ((27, 72), (14, 84), {"rb": (31, 76)}, None, {"rb"}),                  # lateral por fuera, él por dentro
                 1: (None, (7, 95), {}, None)},                                             # diagonal para disparar
 ("cf", "att"): {1: (None, (-3, 99), {}, None)},                                            # en el área, se anticipa
}
for (cap_, act_), st_ in STEPS.items():
    if 0 not in st_ and MV.get(cap_, {}).get(act_): st_[0] = MV[cap_][act_]
for cap_, d_ in MV.items():
    for act_, mv_ in d_.items(): STEPS.setdefault((cap_, act_), {0: mv_})

def target(cap, act):
    p = dict(BASE)
    if cap == "mp": p["ir"] = (0, 62); p["il"] = (-14, 46); p["piv"] = (-4, 38)
    sh = SHIFT.get(act, 0)
    if sh: p = {n: (x, max(4 if n == "gk" else 8, z + sh) if n != "gk" else z) for n, (x, z) in p.items()}
    if cap == "end" and act == "comp": p["wl"] = (-13, 74); p["lb"] = (-31, 70)
    return p
# por frase (beat): índice dentro de su fase, su paso (o None) y la posición de todos al final de esa frase
KIDX, STEP, POS = [], [], []
for i, b in enumerate(BEATS):
    k = sum(1 for x in BEATS[:i] if x[2] == b[2] and x[3] == b[3]); KIDX.append(k)
    st = STEPS.get((b[2], b[3]), {}).get(k); STEP.append(st)
    p = dict(POS[i - 1]) if k > 0 else target(b[2], b[3])
    if st:
        w_ = WHO[b[2]]; p[w_] = st[1]; p.update(st[2])
    POS.append(p)
def bidx(t):
    for i, b in enumerate(BEATS):
        if b[0] <= t < b[1]: return i
    return len(BEATS) - 1
def step_at(t):
    """último paso con movimiento de la fase actual: (índice de su frase, paso, fin del tramo)."""
    i = bidx(t); b = BEATS[i]; j = i
    while j >= 0 and BEATS[j][2] == b[2] and BEATS[j][3] == b[3] and STEP[j] is None: j -= 1
    if j < 0 or BEATS[j][2] != b[2] or BEATS[j][3] != b[3]: return None
    e = i + 1
    while e < len(BEATS) and BEATS[e][2] == b[2] and BEATS[e][3] == b[3] and STEP[e] is None: e += 1
    return j, STEP[j], BEATS[e - 1][1]
def step_start(j):
    st = STEP[j]; w_ = WHO.get(BEATS[j][2])
    if st[0] is not None and KIDX[j] == 0: return st[0]
    return POS[j - 1][w_] if j > 0 and KIDX[j] > 0 else (st[0] or st[1])
def blue_pos(n, t):
    i = bidx(t); b = BEATS[i]; p1 = POS[i][n]; who = WHO.get(b[2])
    if STEP[i] and n == who:
        return lerp2(step_start(i), p1, ease((t - b[0] - .3) / 2.2))
    p0 = POS[i - 1][n] if i > 0 else p1
    return lerp2(p0, p1, ease((t - b[0]) / 1.4))
def riv_pos(n, t):
    b = BEATS[bidx(t)]; x, z = RIVB[n]
    if b[3] in ("def",): z -= 10
    if b[3] in ("att",): z += 4
    return (x, z)

def cam_for(t):
    b = BEATS[bidx(t)]; cap, act = b[2], b[3]
    wide = dict(el=58, d=142, tx=0, tz=52.5, az=90, cy=505)
    if cap in ("intro", "end") or act in ("who", "fun", "exige"): return wide
    n = WHO[cap]; x, z = blue_pos(n, t)
    return dict(el=60, d=108, tx=x * .5, tz=min(76, max(30, z)), az=90, cy=520)
CAMK = []
for i, b in enumerate(BEATS):
    if KIDX[i] == 0 or (STEP[i] and b[2] not in ("intro", "end") and b[3] not in ("who", "fun", "exige")):
        CAMK.append((b[0], cam_for(b[0] + .01))); CAMK.append((b[0] + 1.6, cam_for(b[0] + 2.4)))
CAMK.sort(key=lambda k: k[0])

def fade(t, a, b, d=.35): return ease((t - a) / d) * (1 - ease((t - b + d) / d))

def panel(b, t, t0, t1, kicker, lines, y=150, chip=None):
    """panel a la derecha (tarea / consejo): kicker amarillo y líneas cortas."""
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); x1 = W2 - 50 * SS; w = 820 * SS; x0 = x1 - w; h = (120 + 54 * len(lines) + (60 if chip else 0)) * SS
    dx = (1 - ease((t - t0) / .35)) * 60 * SS
    d.rounded_rectangle((x0 + dx, y * SS, x1 + dx, y * SS + h), radius=26 * SS, fill=(10, 12, 16, int(225 * a)))
    d.rectangle((x0 + dx, y * SS, x0 + dx + 10 * SS, y * SS + h), fill=(*YEL, int(255 * a)))
    d.text((x0 + dx + 40 * SS, (y + 50) * SS), kicker, font=font(34, "Black"), fill=(*YEL, int(255 * a)), anchor="lm")
    for j, ln in enumerate(lines):
        d.text((x0 + dx + 40 * SS, (y + 112 + 54 * j) * SS), ln, font=font(34, "Bold"), fill=(*WHT, int(255 * a)), anchor="lm")
    if chip:
        f = font(24, "Bold"); tw = d.textlength(chip, font=f)
        yc = y + 112 + 54 * len(lines) + 10
        d.rounded_rectangle((x0 + dx + 40 * SS, (yc - 22) * SS, x0 + dx + 80 * SS + tw, (yc + 22) * SS), radius=20 * SS, fill=(*YEL, int(255 * a)))
        d.text((x0 + dx + 60 * SS + tw / 2, yc * SS), chip, font=f, fill=(*NAVY, int(255 * a)), anchor="mm")

def chip_top(b, t, t0, t1, num, title):
    """capítulo arriba a la izquierda: «3/8» + nombre de la posición."""
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(54, "Black"); fs = font(34, "Black"); x, y = 60 * SS, 60 * SS
    nt = f"{num}/8"; nw = d.textlength(nt, font=fs) + 40 * SS; tw = d.textlength(title, font=f)
    d.rounded_rectangle((x, y, x + nw, y + 84 * SS), radius=18 * SS, fill=(*YEL, int(255 * a)))
    d.text((x + nw / 2, y + 42 * SS), nt, font=fs, fill=(*NAVY, int(255 * a)), anchor="mm")
    d.rounded_rectangle((x + nw + 12 * SS, y, x + nw + 52 * SS + tw, y + 84 * SS), radius=18 * SS, fill=(10, 12, 16, int(225 * a)))
    d.text((x + nw + 32 * SS, y + 42 * SS), title, font=f, fill=(*WHT, int(255 * a)), anchor="lm")

def example_card(b, t, t0, t1, name):
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); x, y = 60 * SS, 170 * SS; f = font(64, "Black"); fs = font(30, "Bold")
    tw = d.textlength(name, font=f)
    d.rounded_rectangle((x, y, x + tw + 80 * SS, y + 150 * SS), radius=22 * SS, fill=(10, 12, 16, int(225 * a)))
    d.text((x + 40 * SS, y + 42 * SS), "EL EJEMPLO", font=fs, fill=(*YEL, int(255 * a)), anchor="lm")
    d.text((x + 40 * SS, y + 102 * SS), name, font=f, fill=(*WHT, int(255 * a)), anchor="lm")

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
        d.text((W2 / 2, 470 * SS), "¿Un gran portero", font=font(84 * k, "Black"), fill=WHT, anchor="mm")
        d.text((W2 / 2, 570 * SS), "o un gran 9?", font=font(84 * k, "Black"), fill=YEL, anchor="mm")
    k2 = back((u - .35) / .4)
    if k2 > .05:
        w, h = 640 * SS * k2, 110 * SS * k2; d.rounded_rectangle((W2 / 2 - w / 2, 730 * SS - h / 2, W2 / 2 + w / 2, 730 * SS + h / 2), radius=h / 2, fill=YEL)
        d.text((W2 / 2, 730 * SS), "@antesdelos90", font=font(54 * k2, "Black"), fill=NAVY, anchor="mm")
    d.text((W2 / 2, 860 * SS), "Todas las posiciones, fase a fase · Te leo en comentarios",
           font=font(34, "SemiBold"), fill=(200, 206, 212, int(255 * ease((u - .6) / .4))), anchor="mm")

def subs(t):
    b = beat(t); words = b[4].split()
    # frase larga → dos mitades, cada una en su tiempo
    if len(words) > 11:
        k0 = sum(len(x[4].split()) for x in BEATS[:BEATS.index(b)]); half = len(words) // 2
        cut = next((j + 1 for j in range(half - 2, min(len(words) - 2, half + 4)) if words[j][-1:] in ".,:;"), half)
        tm = V.OFF + V.T[k0 + cut][0]
        return [(b[0], tm, " ".join(words[:cut])), (tm, b[1], " ".join(words[cut:]))]
    return [(b[0], b[1], b[4])]

def phase_bar(b, t, cap, act, t0, t1):
    """las seis fases arriba a la derecha; la actual, en amarillo (el espectador sabe dónde está y cuánto falta)."""
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(26, "Black"); x = W2 - 60 * SS; y = 102 * SS
    cur = "fun" if act in ("who", "f9") else act
    for key, lab in reversed(PHASES):
        tw = d.textlength(lab, font=f); on = key == cur
        d.rounded_rectangle((x - tw - 36 * SS, y - 26 * SS, x, y + 26 * SS), radius=14 * SS,
                            fill=(*(YEL if on else (22, 26, 32)), int((255 if on else 210) * a)))
        d.text((x - tw / 2 - 18 * SS, y), lab, font=f, fill=(*(NAVY if on else (170, 178, 186)), int(255 * a)), anchor="mm")
        x -= tw + 48 * SS

VIG = None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    img = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(img, cam)
    b = beat(t); cap, act = b[2], b[3]; who = WHO.get(cap)
    first = next((x for x in BEATS if x[2] == cap and x[3] == act), b)
    last = [x for x in BEATS if x[2] == cap and x[3] == act][-1]
    ph0, ph1 = first[0], last[1]
    # ---- un dibujo cada vez: la flecha de la frase que se está diciendo (carrera del protagonista o pase)
    sa = step_at(t) if who else None
    extra = set()
    if sa:
        j, st, te = sa; tj = BEATS[j][0]; extra = set(st[4]) if len(st) > 4 else set()
        if st[3]:
            p, q = st[3]; C.passline(img, cam, p, q, t, tj + .6, .9, YEL, 1.0, 99)
        else:
            s0 = step_start(j)
            if s0 != st[1]:
                C.arrow(img, cam, s0, st[1], YEL if act != "tad" else RED, ease((t - tj - .3) / 2.0), fade(t, tj, te))
    if act == "comp":
        C.arrow(img, cam, (-27, 28), (-31, 70), YEL, ease((t - b[0] - .2) / 1.2), fade(t, b[0], b[1]))
    # ---- jugadores
    if cap in ("intro",) or (cap == "end" and act != "comp"): hl = set(BASE)
    elif cap == "end": hl = {"lb", "wl"}
    elif cap == "cf" and act == "f9": hl = {"cf", "il", "ir"}
    else: hl = {who} | extra
    people = [(n, BLUE, blue_pos(n, t)) for n in BASE] + [(n, RIV, riv_pos(n, t)) for n in RIVB]
    for n, col, (x, z) in sorted(people, key=lambda p: -cam.P(*p[2])[2]):
        on = n in hl
        C.player(img, cam, x, z, col if on else GREY, None, None, 1.0 if on else .5, 0.0, col == BLUE, 0.0)
    if who and cap not in ("intro", "end"):
        x, z = blue_pos(who, t); C.ring(img, cam, x, z, 3.0, YEL, fade(t, CAPT[cap][0], CAPT[cap][1]) * .9)
        if act == "fun": C.tag3d(img, cam, x, z + 2, FUN[cap], YEL, fade(t, ph0 + .3, ph1, .2), fg=(16, 22, 40))
        if act == "f9": C.tag3d(img, cam, x, z + 2, "FALSO 9", YEL, fade(t, ph0 + .3, ph1, .2), fg=(16, 22, 40))
    img.alpha_composite(VIG)
    # ---- rótulos
    if cap == "intro":
        big_center(img, t, CAPT["intro"][0] - .3, CAPT["intro"][1] - .2, "TODAS LAS POSICIONES", "explicadas por un entrenador")
    if cap not in ("intro", "end"):
        num = CAPS.index(cap); chip_top(img, t, CAPT[cap][0], CAPT[cap][1], num, TITLES[cap])
        if act != "who": phase_bar(img, t, cap, act, CAPT[cap][0] + .01, CAPT[cap][1])
        if act == "exige": panel(img, t, ph0, ph1, "QUÉ LE EXIGE", EXIGE[cap], y=170)
    if cap == "end" and act in ("end", "comp"):
        d = ImageDraw.Draw(img, "RGBA"); a = fade(t, CAPT["end"][0], CAPT["end"][1])
        d.text((60 * SS, 100 * SS), "LAS POSICIONES SE COMPENSAN", font=font(54, "Black"), fill=(*YEL, int(255 * a)), anchor="lm")
    if t < END: C.caption(img, t, subs(t), y=985, size=50, maxw=1640)
    if t >= END - .2: endcard(img, t - END + .2)
    return finish(img.convert("RGB"))

# Miguel (12-12): «necesita una música que acompañe mejor». El tema anterior (3:19) se acababa a mitad del vídeo (7:45):
# ahora, base continua con dos temas de Mixkit enlazados (148 → 127 → 148 → 127, fundidos de 4 s) hasta el final.
BED = ["148-mixkit.mp3", "127-mixkit.mp3"]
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
        for b in BEATS: print(f"{b[0]:7.1f} {b[2]:5} {b[3]:5} {b[4][:60]}")
        print("TOTAL", round(TOTAL, 1), "palabras", sum(len(s.split()) for s in SCRIPT))
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[CAPT[c][0] - .2 for c in CAPS[1:]], hits=[])
        music = os.environ.get("MUSIC") or music_bed(out + ".music.m4a", TOTAL + 2)
        C.encode(lambda t: scene(t), TOTAL, out, music, sfx, gain=-15 if V.wav else -10, voice=V.wav)
        os.path.exists(out + ".music.m4a") and os.remove(out + ".music.m4a")
        os.path.exists(sfx) and os.remove(sfx)
