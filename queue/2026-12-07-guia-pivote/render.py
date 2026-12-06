"""Las posiciones, explicadas · N.º 1: guía completa del pivote (≈ 2:15, vertical; voz clonada).
Qué es · tipos (posicional, organizador o regista, defensivo; doble pivote) · en ataque, cuatro referencias (balón, delanteros
rivales, centrales y salida lavolpiana, lado contrario) · en defensa (proteger el centro, vigilar, cubrir) · capacidades ·
cómo se entrena (rondo con pivote; salida 3 c 2) · qué mirar como padre. Miguel, 06-12: «nos hemos vuelto demasiado simplistas».
Fuentes en meta.json. El Barça (azul) sale desde la portería de arriba (z=105) y ataca hacia abajo; el rival, en blanco.
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RIV = (236, 236, 236); GREY = C.GREY; RED = (240, 56, 56)
KICK = "LAS POSICIONES, EXPLICADAS · N.º 1"

# ---------------- GUION (idéntico, palabra a palabra, a voz.txt; números en letra)
SCRIPT = [
    "Busquets jugó setecientos partidos con el Barça y Rodri ganó el Balón de Oro de dos mil veinticuatro.",
    "Los dos son pivotes: te lo explico entero.",
    "El pivote es el mediocentro que juega delante de los centrales, por el centro.",
    "Es el eje del equipo: por él pasa el balón de un lado al otro.",
    "Hay tres tipos.",
    "El posicional, como Busquets: ordena desde su sitio y casi nunca lo abandona.",
    "El organizador, o regista, como Pirlo: no está para quitar, está para dirigir con el pase.",
    "Y el defensivo, como Casemiro: se centra en defender y da equilibrio al equipo.",
    "Si el equipo juega con dos, es un doble pivote.",
    "En ataque tiene cuatro referencias.",
    "Uno: el balón, siempre en línea de pase con el compañero que lo tiene.",
    "Dos: los delanteros rivales; se coloca a su espalda, fuera de su sombra.",
    "Tres: sus centrales; si les aprietan, baja a su altura y ellos se abren: la salida lavolpiana.",
    "Cuatro: el lado contrario; mira antes de recibir para girar y cambiar el juego.",
    "En defensa tiene tres tareas.",
    "Proteger el centro: tapa el pase por dentro, a la espalda de sus medios.",
    "Vigilar: cuando su equipo ataca, se queda detrás del balón para frenar la contra.",
    "Y cubrir: si sale un central o sube un lateral, ocupa su hueco.",
    "¿Qué necesita?",
    "Mirar mucho, buen pase corto y largo, control orientado, leer el juego antes que nadie, hablar y calma cuando le presionan.",
    "Cómo se entrena: rondo de cuatro contra dos con el pivote dentro; el balón no cambia de lado sin pasar por él.",
    "Después, salida desde el portero: dos centrales y el pivote contra dos delanteros; punto si llegan al medio campo con el balón.",
    "Si aprietan a los centrales, el pivote baja entre ellos y salen tres contra dos en la primera línea.",
    "Corrijo: ¿has mirado antes de recibir?",
    "Padre: no cuentes sus goles; cuenta cuántas veces se ofrece, cuántos balones pierde y cuántos recupera.",
    "¿Qué tipo de pivote tiene tu equipo?",
]
KEYS = ["setecientos", "Oro", "pivotes:", "delante", "eje", "posicional,", "organizador,", "regista,", "defensivo,", "doble",
        "balón,", "espalda,", "sombra.", "lavolpiana.", "contrario;", "Proteger", "Vigilar:", "cubrir:", "Mirar", "pase",
        "rondo", "salida", "mirado", "ofrece,", "pierde", "recupera.", "tipo"]
V = C.voice_clock(SCRIPT)
T = [V.at(" ".join(s.split()[:4])) for s in SCRIPT]
(T_HOOK, T_DOS, T_QUE, T_EJE, T_TIP, T_POS, T_ORG, T_DEF, T_DOB, T_ATA, T_A1, T_A2, T_A3, T_A4, T_DEN, T_D1, T_D2, T_D3,
 T_NEC, T_CAP, T_R1, T_S1, T_S2, T_COR, T_PAD, T_PREG) = T
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        clen = len(" ".join(V.sw[j] for j in cur))
        if w[-1:] in ".?!:;" and len(cur) >= 4 or i == len(V.sw) - 1 or (w[-1:] in ".?!" and cur) or (w[-1:] == "," and clen > 30) or clen > 46:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_DOS - .1 <= c[0] < T_PREG - .2 and not (T_CAP - .1 <= c[0] < T_R1 - .1) and not (T_PAD - .1 <= c[0])]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105)
PIV, CB1, CB2, LB, RB, I1, I2, W1, W2_, N9 = "Pivote", "b_cb1", "b_cb2", "b_lb", "b_rb", "b_i1", "b_i2", "b_w1", "b_w2", "b_9"
B0 = {"b_gk": (0, 101), CB1: (-10, 93), CB2: (10, 93), LB: (-26, 84), RB: (26, 84), PIV: (0, 82),
      I1: (-12, 71), I2: (12, 71), W1: (-23, 60), N9: (0, 56), W2_: (23, 60)}
F1, F2 = "r_9", "r_10"
R0 = {F1: (-6, 88), F2: (6, 88), "r_m1": (-13, 77), "r_m2": (13, 77), "r_w1": (-23, 82), "r_w2": (23, 82),
      "r_p": (0, 68), "r_c1": (-8, 56), "r_c2": (8, 56), "r_l": (-24, 60), "r_r": (24, 60)}
# tipos
B_DEF = sh(B0, **{PIV: (2, 79)}); R_DEF = sh(R0, **{F2: (4, 79.5), "r_m2": (10, 76)})
B_DOB = sh(B0, **{PIV: (6, 82), I1: (-6, 82)})
# ataque
B_A1 = sh(B0, **{PIV: (4, 83)})                                       # en línea con el central que la tiene
B_A2s = sh(B0, **{PIV: (-3, 83)})                                     # tapado por la sombra del delantero
B_A2 = sh(B0, **{PIV: (4, 82)})                                       # fuera de la sombra
B_A3 = sh(B0, **{PIV: (0, 93.5), CB1: (-16, 92), CB2: (16, 92), LB: (-27, 72), RB: (27, 72)})   # salida lavolpiana
R_A3 = sh(R0, **{F1: (-7, 89), F2: (7, 89)})
B_A4 = sh(B0, **{PIV: (-2, 83), RB: (27, 76)})
# defensa: el rival tiene el balón
R_D1 = sh(R0, **{"r_m1": (-12, 74), "r_p": (-4, 70), F2: (3, 87)})
B_D1 = sh(B0, **{PIV: (-2, 84), I1: (-12, 75), I2: (8, 74)})
B_D2 = {"b_gk": (0, 101), CB1: (-9, 82), CB2: (9, 82), LB: (-27, 62), RB: (26, 66), PIV: (-2, 72),
        I1: (-12, 60), I2: (10, 58), W1: (-24, 48), N9: (0, 44), W2_: (22, 46)}
R_D2 = sh(R0, **{F1: (-5, 74), F2: (7, 79), "r_m1": (-12, 64), "r_m2": (10, 66), "r_w1": (-26, 58), "r_l": (-24, 50),
                 "r_p": (0, 58), "r_c1": (-8, 46), "r_c2": (8, 46), "r_r": (24, 52), "r_w2": (24, 70)})
B_D3a = sh(B0, **{LB: (-27, 66)}); B_D3 = sh(B_D3a, **{PIV: (-18, 84)})
F = [
    (0.0,            R0, B0),
    (T_DEF + .3,     R0, B0),
    (T_DEF + 1.4,    R_DEF, B_DEF),
    (T_DOB - .1,     R_DEF, B_DEF),
    (T_DOB + .9,     R0, B_DOB),
    (T_ATA - .1,     R0, B_DOB),
    (T_ATA + .8,     R0, B0),
    (T_A1 + .2,      R0, B0),
    (T_A1 + 1.2,     R0, B_A1),
    (T_A2 + .1,      R0, B_A2s),
    (T_A2 + 1.4,     R0, B_A2s),
    (T_A2 + 2.4,     R0, B_A2),
    (T_A3 + .9,      R0, B_A2),
    (T_A3 + 2.6,     R_A3, B_A3),
    (T_A4 - .1,      R_A3, B_A3),
    (T_A4 + 1.0,     R0, B_A4),
    (T_DEN + .2,     R0, B_A4),
    (T_DEN + 1.2,    R_D1, B_D1),
    (T_D2 - .1,      R_D1, B_D1),
    (T_D2 + 1.4,     R_D2, B_D2),
    (T_D3 - .1,      R_D2, B_D2),
    (T_D3 + .8,      R0, B0),
    (T_D3 + 1.6,     R0, B_D3a),
    (T_D3 + 2.4,     R0, B_D3),
]
BALL = [(0.0, CB1), (T_EJE + .2, CB1), (T_EJE + .9, PIV), (T_EJE + 1.4, PIV), (T_EJE + 2.1, CB2),
        (T_ORG + .8, CB2), (T_ORG + 1.2, PIV), (T_ORG + 1.6, PIV), (T_ORG + 2.5, W2_), (T_DEF, W2_), (T_DEF + .3, "r_m2"),
        (T_DEF + 1.0, F2), (T_DEF + 1.8, PIV), (T_ATA + .4, PIV), (T_ATA + .9, CB2), (T_A3 + 2.4, CB2),
        (T_A3 + 2.9, PIV), (T_A3 + 3.6, CB1), (T_A4 + .3, CB1), (T_A4 + .9, PIV), (T_A4 + 2.0, PIV), (T_A4 + 2.9, RB),
        (T_DEN + .3, RB), (T_DEN + .8, "r_m1"), (T_D2 - .1, "r_m1"), (T_D2 + .3, W1), (T_D3 + .3, W1), (T_D3 + .8, CB1)]
COLOR = [(0.0, T_DOS, {PIV}),
         (T_DOS, T_QUE, {PIV}),
         (T_QUE, T_EJE, {PIV, CB1, CB2}),
         (T_EJE, T_TIP, {PIV, CB1, CB2}),
         (T_TIP, T_ORG, {PIV}),
         (T_ORG, T_DEF, {PIV, W2_}),
         (T_DEF, T_DOB, {PIV, F2}),
         (T_DOB, T_ATA, {PIV, I1}),
         (T_ATA, T_A2, {PIV, CB2}),
         (T_A2, T_A3, {PIV, CB2, F1, F2}),
         (T_A3, T_A4, {PIV, CB1, CB2, F1, F2}),
         (T_A4, T_DEN, {PIV, CB1, RB}),
         (T_DEN, T_D2, {PIV, "r_m1", "r_p", F2}),
         (T_D2, T_D3, {PIV, F1, W1}),
         (T_D3, T_NEC, {PIV, LB, CB1})]
NAMES = [(0.0, T_EJE + 1.0, {PIV}), (T_A3 + 2.6, T_A4, set())]

# ---------------- TAREAS (medio campo de arriba)
Q4 = ("q1", "q2", "q3", "q4"); P, D1, D2 = "Pivote ", "d1", "d2"
DR0 = {"q1": (-8, 72), "q2": (8, 72), "q3": (-8, 88), "q4": (8, 88), P: (0, 80), D1: (-3, 76), D2: (3, 84)}
DR_A = sh(DR0, **{P: (-1.5, 79), D1: (-5, 75.5), D2: (5, 84)})
DR_B = sh(DR0, **{P: (1, 81), D1: (2, 76), D2: (6, 85.5)})
SG, SC1, SC2, SP, SF1, SF2 = "sgk", "s_c1", "s_c2", "Pivote  ", "s_f1", "s_f2"
SL0 = {SG: (0, 101), SC1: (-9, 93), SC2: (9, 93), SP: (0, 82), SF1: (-5, 88), SF2: (5, 88)}
SL_P = sh(SL0, **{SF1: (-8, 91.5), SF2: (8, 91.5)})                         # aprietan a los centrales
SL_3 = sh(SL_P, **{SP: (0, 94), SC1: (-17, 91), SC2: (17, 91)})            # el pivote baja: tres contra dos
FD = [
    (0.0,          {**DR0, **SL0}),
    (T_R1 + 1.5,   {**DR0, **SL0}),
    (T_R1 + 2.3,   {**DR_A, **SL0}),
    (T_R1 + 3.8,   {**DR_B, **SL0}),
    (T_S2 - .1,    {**DR_B, **SL0}),
    (T_S2 + .9,    {**DR_B, **SL_P}),
    (T_S2 + 2.3,   {**DR_B, **SL_3}),
]
DBALL = [(0.0, "q1"), (T_R1 + 2.0, "q1"), (T_R1 + 2.5, P), (T_R1 + 3.2, P), (T_R1 + 3.9, "q4"), (T_S1 - .2, "q4")]
SBALL = [(0.0, SG), (T_S1 + 1.0, SG), (T_S1 + 1.6, SC1), (T_S2 + 2.2, SC1), (T_S2 + 2.8, SP), (T_COR + .2, SP), (T_COR + .9, SC2)]
DA = {*Q4, P, SG, SC1, SC2, SP}
R_ON = (T_R1, T_S1 - .1); S_ON = (T_S1, 9e9)
DCOLOR = [(T_R1, T_S1, {"q1", "q4", P, D1, D2}),
          (T_S1, T_S2, {SG, SC1, SC2, SP, SF1, SF2}),
          (T_S2, T_COR, {SC1, SC2, SP, SF1, SF2}),
          (T_COR, 9e9, {SP})]
DNAMES = [(T_R1 + .5, T_S1 - .2, {P}), (T_S1 + .5, T_S2 + 2.3, {SP})]

HOOK = dict(el=62, d=118, tx=0, tz=58, az=180, cy=800)
CLOSE = dict(el=64, d=96, tx=0, tz=80, az=180, cy=820)
WIDE = dict(el=62, d=112, tx=0, tz=72, az=180, cy=820)
LOW3D = dict(el=44, d=82, tx=0, tz=84, az=170, cy=900)
DEEP = dict(el=62, d=112, tx=0, tz=66, az=180, cy=820)
RONDO = dict(el=70, d=70, tx=0, tz=80, az=180, cy=840)
SAL = dict(el=68, d=74, tx=0, tz=88, az=180, cy=840)
CAMK = [
    (0.0,           HOOK), (T_QUE - .1, HOOK), (T_QUE + 1.0, CLOSE),
    (T_ORG - .1,    CLOSE), (T_ORG + .9, WIDE), (T_DEF - .1, WIDE), (T_DEF + .9, CLOSE),
    (T_A3 + .3,     CLOSE), (T_A3 + 1.4, LOW3D), (T_A4 - .1, LOW3D), (T_A4 + 1.0, WIDE),   # el único momento en 3D: la salida lavolpiana
    (T_DEN + .2,    WIDE), (T_DEN + 1.2, CLOSE), (T_D2 - .1, CLOSE), (T_D2 + 1.2, DEEP), (T_D3 - .1, DEEP), (T_D3 + 1.0, CLOSE),
    (T_R1 + .2,     CLOSE), (T_R1 + 1.4, RONDO), (T_S1 - .1, RONDO), (T_S1 + .9, SAL),
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    if n in FD[0][1]: return track([(f[0], f[1][n]) for f in FD], t)
    side = 1 if n in R0 else 2
    return track([(f[0], f[side][n]) for f in F], t)
def ball_on(keys, t):
    def at(h, tt): return pos(h, tt) if isinstance(h, str) else h
    if t <= keys[0][0]: return at(keys[0][1], t)
    for (t0, a), (t1, h) in zip(keys, keys[1:]):
        if t0 <= t < t1:
            if a == h: return at(a, t)
            return lerp2(at(a, t0), at(h, t1), ease((t - t0) / max(1e-6, t1 - t0)))
    return at(keys[-1][1], t)
def colored(n, t, table):
    for t0, t1, s in table:
        if t0 <= t < t1: return s is None or n in s
    return True
def fade(t, a, b, d=.35): return ease((t - a) / d) * (1 - ease((t - b + d) / d))

VIG = None
def chap_q(t):
    """la cabecera fija de cada capítulo (una sola arriba)"""
    for t0, t1, l1, l2 in ((T_DOS + .2, T_TIP, "Qué es", "el pivote"), (T_TIP, T_ATA, "Tres tipos", "y el doble pivote"),
                           (T_ATA, T_DEN, "En ataque", "cuatro referencias"), (T_DEN, T_NEC, "En defensa", "tres tareas")):
        if t0 <= t < t1: return t0, l1, l2
    return None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(b, cam)
    match_a = 1 - ease((t - T_R1 - .2) / .6)
    if T_NEC - .2 < t < T_R1: match_a *= .35
    rondo_a = ease((t - T_R1 - .6) / .6) * (1 - ease((t - T_S1 + .1) / .4))
    sal_a = ease((t - T_S1 + .1) / .6)
    # --- PARTIDO: un dibujo cada vez
    if T_QUE + .5 <= t < T_EJE:
        C.gap(b, cam, 14, 82, 93, YEL, fade(t, T_QUE + .5, T_EJE), None, grow=ease((t - T_QUE - .5) / .8))
    if T_EJE + .2 <= t < T_TIP:
        C.passline(b, cam, B0[CB1], B0[PIV], t, T_EJE + .2, .7, YEL, 1.0, 9)
    if T_POS + .3 <= t < T_ORG:
        C.ring(b, cam, *pos(PIV, t), 3.0, YEL, fade(t, T_POS + .3, T_ORG))
    if T_ORG + 1.4 <= t < T_DEF:
        C.passline(b, cam, B0[PIV], B0[W2_], t, T_ORG + 1.6, .9, YEL, 1.0, 9)
    if T_DEF + .6 <= t < T_DOB:
        C.pressure(b, cam, pos(PIV, t), pos(F2, t), RED, fade(t, T_DEF + .6, T_DOB))
    if T_DOB + .9 <= t < T_ATA:
        C.tether(b, cam, pos(PIV, t), pos(I1, t), YEL, fade(t, T_DOB + .9, T_ATA))
    if T_A1 + .2 <= t < T_A2:
        C.tether(b, cam, pos(CB2, t), pos(PIV, t), YEL, fade(t, T_A1 + .2, T_A2))
    if T_A2 + .3 <= t < T_A2 + 2.2:
        C.pressure(b, cam, pos(F2, t), pos(PIV, t), RED, fade(t, T_A2 + .3, T_A2 + 2.2))
    if T_A2 + 2.4 <= t < T_A3:
        C.tether(b, cam, pos(CB2, t), pos(PIV, t), YEL, fade(t, T_A2 + 2.4, T_A3))
    if T_A3 + .9 <= t < T_A4:
        C.arrow(b, cam, B_A2[PIV], B_A3[PIV], YEL, ease((t - T_A3 - .9) / 1.3), fade(t, T_A3 + .9, T_A4))
    if T_A4 + 2.0 <= t < T_DEN:
        C.passline(b, cam, B_A4[PIV], B_A4[RB], t, T_A4 + 2.0, .9, YEL, 1.0, 9)
    if T_D1 + .2 <= t < T_D2:
        C.zone(b, cam, [(-8, 78), (6, 78), (6, 88), (-8, 88)], RED, fade(t, T_D1 + .2, T_D2) * .8, fill=40)
    if T_D2 + 1.5 <= t < T_D3:
        C.tether(b, cam, pos(PIV, t), pos(F1, t), YEL, fade(t, T_D2 + 1.5, T_D3))
    if T_D3 + 1.6 <= t < T_NEC:
        C.arrow(b, cam, B0[PIV], B_D3[PIV], YEL, ease((t - T_D3 - 1.6) / .9), fade(t, T_D3 + 1.6, T_NEC))
    # --- TAREAS
    if rondo_a > .02: C.drill_area(b, cam, -10, 10, 70, 90, rondo_a)
    if sal_a > .02: C.drill_area(b, cam, -22, 22, 74, 105, sal_a)
    if T_R1 + 3.8 <= t < T_S1:
        C.passline(b, cam, DR_B[P], DR0["q4"], t, T_R1 + 3.3, .6, YEL, 1.0, 9)
    if T_S2 + .9 <= t < T_COR:
        C.arrow(b, cam, SL0[SP], SL_3[SP], YEL, ease((t - T_S2 - .9) / 1.2), fade(t, T_S2 + .9, T_COR))
    if T_COR + .2 <= t < END:
        C.ring(b, cam, *pos(SP, t), 2.6, YEL, fade(t, T_COR + .2, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RIV, match_a, COLOR, NAMES) for n in R0] + [(n, BAR, match_a, COLOR, NAMES) for n in B0]
    if rondo_a > .02: people += [(n, BAR if n in DA else RIV, rondo_a, DCOLOR, DNAMES) for n in DR0]
    if sal_a > .02: people += [(n, BAR if n in DA else RIV, sal_a, DCOLOR, DNAMES) for n in SL0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_DOS < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n.strip() if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == BAR, 1.0 if n in names else 0.0)
    # --- etiquetas (una cada vez)
    def tg(t0, t1, x, z, txt, col=YEL):
        if t0 <= t < t1:
            C.tag3d(b, cam, x, z, txt, col, fade(t, t0, t1, .2), **({"fg": (16, 22, 40)} if col == YEL else {"h": 4.0}))
    px, pz = pos(PIV, t)
    tg(T_EJE + 1.0, T_TIP, px, pz, "EL EJE")
    tg(T_POS + .5, T_ORG, px, pz, "POSICIONAL · BUSQUETS")
    tg(T_ORG + .5, T_DEF, px, pz, "ORGANIZADOR · PIRLO")
    tg(T_DEF + .5, T_DOB, px, pz, "DEFENSIVO · CASEMIRO")
    tg(T_DOB + 1.0, T_ATA, (px + pos(I1, t)[0]) / 2, pz, "DOBLE PIVOTE")
    tg(T_A1 + .9, T_A2, px, pz, "1 · EL BALÓN")
    tg(T_A2 + .6, T_A2 + 2.2, px, pz, "TAPADO", RED)
    tg(T_A2 + 2.5, T_A3, px, pz, "2 · FUERA DE SU SOMBRA")
    if T_A3 + 2.6 <= t < T_A4: C.tag3d(b, cam, px, pz, "3 · SALIDA LAVOLPIANA", YEL, fade(t, T_A3 + 2.6, T_A4, .2), fg=(16, 22, 40), h=7.0)
    tg(T_A4 + 1.0, T_A4 + 2.6, px, pz, "4 · MIRA")
    tg(T_D1 + .8, T_D2, px, pz, "PROTEGE EL CENTRO")
    tg(T_D2 + 1.6, T_D3, px, pz, "VIGILA")
    tg(T_D3 + 2.4, T_NEC, px, pz, "CUBRE")
    if rondo_a > .5: tg(T_R1 + 1.4, T_R1 + 3.2, 0, 92, "4 + PIVOTE CONTRA 2")
    if sal_a > .5:
        tg(T_S1 + 1.0, T_S2, 0, 78, "2 + PIVOTE CONTRA 2")
        tg(T_S2 + 2.3, T_COR, *pos(SP, t), "3 CONTRA 2")
        tg(T_COR + .5, END, *pos(SP, t), "¿HAS MIRADO?")
    if t < T_R1 + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif T_R1 + .9 < t < T_S1 - .1: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    elif t >= T_S1 + .3: bx, bz = ball_on(SBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_DOS + .2, "Busquets y Rodri…", "el mismo puesto")
    if t < T_DOS + .2:
        C.question_top(b, t, 0.0, "", "", KICK, top=272)
    else:
        q = chap_q(t)
        if q: C.question_top(b, t, q[0], q[1], q[2], KICK, top=272)
    if T_DOS < t < T_NEC: C.rec_tag(b, "Recreación", y=470)
    C.factlist(b, t, T_NEC, T_R1, "LO QUE NECESITA UN PIVOTE",
               [("1", "Mirar mucho, antes de recibir"), ("2", "Pase corto y largo"), ("3", "Control orientado"),
                ("4", "Leer el juego antes que nadie"), ("5", "Hablar y ordenar"), ("6", "Calma cuando le presionan")], y=290)
    C.drill_header(b, t, T_R1 + .2, T_PAD, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Rondo con pivote" if t < T_S1 else "Salida de tres", top=262)
    C.factlist(b, t, T_PAD, END, "SI ERES PADRE, NO CUENTES GOLES",
               [("1", "Cuántas veces se ofrece"), ("2", "Cuántos balones pierde"), ("3", "Cuántos recupera")], y=520)
    if t < END: C.caption(b, t, SUBS, size=54)
    if t >= END: C.endcard(b, t - END, "¿Qué pivote", "tiene tu equipo?", "Las posiciones n.º 1 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TIP - .2, T_ATA - .2, T_DEN - .2, T_NEC - .2, T_R1 - .2, END - .1], hits=[T_A3 + 2.6])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "135-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
