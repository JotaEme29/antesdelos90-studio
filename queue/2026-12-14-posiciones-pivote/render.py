"""Las posiciones, explicadas · N.º 3: el pivote, fase a fase (≈ 1:45, vertical; voz clonada).
Formato de la serie (Miguel, 08-12): la primera frase es la posición y la pregunta, sin nombres de futbolistas; sencillo y por fases
(con balón, en ataque, al perder, en defensa, al recuperar) y lo que necesita (mentalidad, físico, técnica, táctica). Sin tarea.
Nuestro equipo (azul) defiende la portería de z=105 (abajo en pantalla) y ataca hacia z=0; el rival, en blanco. Cámara en espejo:
nuestra banda izquierda sale a la izquierda de la pantalla. Los cambios de juego van a la izquierda (lejos de la columna derecha).
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RIV = (236, 236, 236); GREY = C.GREY; RED = (240, 56, 56)
KICK = "LAS POSICIONES, EXPLICADAS · N.º 3"

# ---------------- GUION (idéntico, palabra a palabra, a voz.txt; números en letra)
SCRIPT = [
    "El pivote, ¿qué hace?",
    "Fase a fase.",
    "Juega delante de los centrales, en el centro del campo.",
    "Es el equilibrio del equipo: une la defensa con el ataque.",
    "Con balón, se ofrece para recibir de los centrales.",
    "Se coloca en el hueco entre los rivales que presionan, donde no le puedan tapar el pase.",
    "Antes de recibir, mira a los dos lados.",
    "Recibe perfilado para jugar hacia delante.",
    "Si el rival cierra un lado, cambia el juego al otro.",
    "Si lo presionan, juega a un toque con el compañero más cercano y se vuelve a ofrecer.",
    "Cuando el balón está en campo rival, se queda por detrás de la jugada.",
    "Es el apoyo para empezar otra vez si el ataque se atasca.",
    "Y vigila al rival que se queda arriba esperando el contragolpe.",
    "Al perder el balón, es el primero en frenar.",
    "Se pone entre el balón y su portería y tapa el pase vertical del rival.",
    "Si no puede robar, no entra: frena al rival y da tiempo a que su equipo vuelva.",
    "En defensa, protege la zona delante de los centrales.",
    "Tapa el pase al mediapunta o al delantero rival.",
    "Se mueve con el equipo hacia el lado del balón.",
    "Si un central sale de su sitio, puede ocupar su hueco.",
    "No se va lejos a presionar: dejaría libre el centro.",
    "Al recuperar, da el primer pase hacia el lado libre para salir de la presión.",
    "¿Qué necesita?",
    "Mentalidad: calma bajo presión, valentía para pedir el balón aunque lo marquen y disciplina para no perder su sitio.",
    "Físico: resistencia para moverse todo el partido, agilidad para girar en poco espacio y fuerza en el choque.",
    "Técnica: control orientado, pase corto y largo con las dos piernas y entrada limpia.",
    "Táctica: mirar antes de recibir, dar siempre una línea de pase y leer el pase rival antes de que salga.",
    "¿Qué vale más en un pivote: robar o dar el pase?",
]
KEYS = ["pivote,", "Fase", "centrales,", "equilibrio", "ofrece", "hueco", "mira", "perfilado", "cambia", "toque", "detrás",
        "apoyo", "vigila", "frenar.", "vertical", "frena", "protege", "Tapa", "balón.", "ocupa", "centro.", "libre", "robar", "pase?"]
V = C.voice_clock(SCRIPT)
T = [V.at(" ".join(s.split()[:8])) for s in SCRIPT]
(T_HOOK, T_FASE, T_QUE, T_QUE2, T_SAL, T_S1, T_S2, T_S3, T_S4, T_S5, T_ATA, T_A1, T_A2, T_PER, T_P1, T_P2, T_DEF, T_D1, T_D2, T_D3,
 T_D4, T_REC, T_NEC, T_MEN, T_FIS, T_TEC, T_TAC, T_PREG) = T
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

SHORTW = {"del", "con", "por", "el", "la", "los", "las", "a", "al", "de", "y", "o", "en", "su", "sus", "un", "una", "que", "se", "lo"}
def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        clen = len(" ".join(V.sw[j] for j in cur))
        nxt = norm(V.sw[i + 1]) if i + 1 < len(V.sw) else ""
        weak = norm(w) in SHORTW
        rest = 0
        for j in range(i + 1, len(V.sw)):
            rest += 1
            if V.sw[j][-1:] in ".?!:;": break
        weak = weak or rest <= 2
        if w[-1:] in ".?!:;" and len(cur) >= 4 or i == len(V.sw) - 1 or (w[-1:] in ".?!" and cur) or (w[-1:] == "," and clen > 20) or (clen > 34 and not weak and len(nxt) > 0):
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_FASE - .1 <= c[0] < T_MEN - .2]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105)
PIV, CB1, CB2, GK, LB, RB, I1, I2, W1, W2_, N9 = "Pivote", "b_cb1", "b_cb2", "b_gk", "b_lb", "b_rb", "b_i1", "b_i2", "b_w1", "b_w2", "b_9"
B0 = {GK: (0, 101), CB1: (-10, 93), CB2: (10, 93), LB: (-26, 84), RB: (26, 84), PIV: (0, 82),
      I1: (-12, 71), I2: (12, 71), W1: (-23, 60), N9: (0, 56), W2_: (23, 60)}
F9, M10 = "r_9", "r_10"
R0 = {F9: (-6, 76), M10: (6, 74), "r_m1": (-13, 66), "r_m2": (13, 66), "r_w1": (-23, 72), "r_w2": (23, 72),
      "r_p": (0, 60), "r_c1": (-8, 46), "r_c2": (8, 46), "r_l": (-24, 50), "r_r": (24, 50)}
# con balón: salida (los dos de arriba del rival presionan a los centrales)
B_SAL0 = sh(B0, **{CB1: (-14, 96), CB2: (14, 96), LB: (-29, 86), RB: (29, 86), PIV: (-11, 77), I1: (-14, 68), I2: (13, 68)})
R_SAL = sh(R0, **{F9: (-9, 86), M10: (8, 86), "r_m1": (-14, 72), "r_m2": (13, 72)})
B_SAL = sh(B_SAL0, **{PIV: (0, 83)})                                    # al hueco entre los dos
R_S4 = sh(R_SAL, **{"r_m2": (18, 78), "r_w2": (26, 82), M10: (7, 82)})  # el rival cierra la derecha
B_S4 = sh(B_SAL, **{LB: (-28, 76)})                                   # el lateral, más arriba, en el lado libre
B_S5 = sh(B_SAL, **{PIV: (-2, 82)})
R_S5 = sh(R_SAL, **{M10: (3, 80), "r_m1": (-16, 74)})
B_S5b = sh(B_SAL, **{PIV: (8, 84)})                                    # se vuelve a ofrecer
# en ataque
B_ATA = {GK: (0, 100), CB1: (-9, 64), CB2: (9, 64), LB: (-28, 40), RB: (28, 40), PIV: (0, 52), I1: (-12, 34), I2: (12, 30),
         W1: (-24, 20), N9: (0, 14), W2_: (24, 20)}
R_ATA = {F9: (-4, 60), M10: (5, 50), "r_m1": (-12, 30), "r_m2": (12, 28), "r_w1": (-24, 32), "r_w2": (24, 32),
         "r_p": (0, 24), "r_c1": (-7, 9), "r_c2": (7, 9), "r_l": (-22, 12), "r_r": (22, 12)}
B_A1 = sh(B_ATA, **{PIV: (2, 46), I2: (12, 33)})
# al perder el balón
R_PER = sh(R_ATA, **{"r_m1": (-11, 36), F9: (-5, 58)})
B_PER = sh(B_ATA, **{I1: (-14, 30)})
B_P1 = sh(B_PER, **{PIV: (-5, 44)})                                     # delante del balón: cierra el pase al 9
R_P2 = sh(R_PER, **{"r_m1": (-17, 40)})
B_P2 = sh(B_P1, **{PIV: (-12, 47), I1: (-16, 38), I2: (8, 40), LB: (-27, 48), RB: (26, 50), W1: (-22, 32)})
# en defensa (el rival ataca hacia arriba)
R_D = {F9: (-2, 90), M10: (4, 79), "r_m1": (-11, 64), "r_m2": (12, 64), "r_w1": (-24, 70), "r_w2": (24, 72),
       "r_p": (0, 54), "r_c1": (-8, 40), "r_c2": (8, 40), "r_l": (-26, 52), "r_r": (26, 52)}
B_D = {GK: (0, 101), CB1: (-8, 92), CB2: (8, 92), LB: (-22, 89), RB: (22, 89), PIV: (2, 82), I1: (-12, 72), I2: (12, 72),
       W1: (-22, 62), N9: (0, 56), W2_: (22, 62)}
B_D1 = sh(B_D, **{PIV: (0, 75)})                                       # entre el balón y el mediapunta
R_D2 = sh(R_D, **{"r_m1": (-22, 70), "r_w1": (-27, 80), M10: (-6, 79), F9: (-8, 90)})
B_D2 = {GK: (-2, 101), CB1: (-13, 92), CB2: (2, 92), LB: (-26, 88), RB: (14, 90), PIV: (-9, 81), I1: (-18, 72), I2: (2, 74),
        W1: (-26, 64), N9: (-6, 58), W2_: (12, 64)}
B_D3 = sh(B_D2, **{CB1: (-20, 84), PIV: (-12, 91)})                     # el central sale; el pivote ocupa su hueco
# al recuperar
B_R = sh(B_D3, **{I2: (12, 72)})
R_R = sh(R_D2, **{M10: (-8, 86)})
F = [
    (0.0,            R0, B0),
    (T_SAL - .1,     R0, B0),
    (T_SAL + 1.4,    R_SAL, B_SAL0),
    (T_S1 + .2,      R_SAL, B_SAL0),
    (T_S1 + 1.8,     R_SAL, B_SAL),
    (T_S4 + .1,      R_SAL, B_SAL),
    (T_S4 + 1.4,     R_S4, B_S4),
    (T_S5 - .1,      R_S4, B_S4),
    (T_S5 + 1.0,     R_S5, B_S5),
    (T_S5 + 2.2,     R_S5, B_S5),
    (T_S5 + 3.4,     R_S5, B_S5b),
    (T_ATA - .1,     R_S5, B_S5b),
    (T_ATA + 1.6,    R_ATA, B_ATA),
    (T_A1 + .2,      R_ATA, B_ATA),
    (T_A1 + 1.2,     R_ATA, B_A1),
    (T_PER - .1,     R_ATA, B_A1),
    (T_PER + 1.0,    R_PER, B_PER),
    (T_P1 + .1,      R_PER, B_PER),
    (T_P1 + 1.4,     R_PER, B_P1),
    (T_P2 + .2,      R_PER, B_P1),
    (T_P2 + 2.4,     R_P2, B_P2),
    (T_DEF - .1,     R_P2, B_P2),
    (T_DEF + 1.4,    R_D, B_D),
    (T_D1 + .1,      R_D, B_D),
    (T_D1 + 1.2,     R_D, B_D1),
    (T_D2 + .1,      R_D, B_D1),
    (T_D2 + 2.0,     R_D2, B_D2),
    (T_D3 + .1,      R_D2, B_D2),
    (T_D3 + 1.4,     R_D2, B_D3),
    (T_REC - .1,     R_D2, B_D3),
    (T_REC + 1.0,    R_R, B_R),
]
BALL = [(0.0, GK), (T_SAL + .3, GK), (T_SAL + 1.0, CB1), (T_S3 - .1, CB1), (T_S3 + .6, PIV), (T_S4 + 1.3, PIV), (T_S4 + 2.2, LB),
        (T_S5 - .1, LB), (T_S5 + .6, PIV), (T_S5 + 1.4, PIV), (T_S5 + 2.0, CB1), (T_S5 + 3.0, CB1), (T_S5 + 3.6, PIV),
        (T_ATA - .1, PIV), (T_ATA + 1.4, I2), (T_A1 + .3, I2), (T_A1 + 1.1, PIV), (T_A2 - .1, PIV), (T_A2 + .6, I1),
        (T_PER, I1), (T_PER + .6, "r_m1"), (T_DEF - .1, "r_m1"), (T_DEF + .05, "r_m1"), (T_D2 + .2, "r_m1"), (T_D3 + 1.8, "r_m1"),
        (T_D4 + .2, "r_m1"), (T_D4 + 1.0, (-14, 86)), (T_REC - .1, (-14, 86)), (T_REC + .2, PIV), (T_REC + 1.2, PIV), (T_REC + 2.0, I2)]
COLOR = [(0.0, T_QUE2, {PIV}),
         (T_QUE2, T_SAL, {PIV, CB1, CB2, N9}),
         (T_SAL, T_S4, {PIV, CB1, CB2, F9, M10}),
         (T_S4, T_S5, {PIV, LB, "r_m2", "r_w2"}),
         (T_S5, T_ATA, {PIV, CB1, M10}),
         (T_ATA, T_A2, {PIV, I2, F9}),
         (T_A2, T_PER, {PIV, M10}),
         (T_PER, T_DEF, {PIV, "r_m1", F9}),
         (T_DEF, T_D2, {PIV, CB1, CB2, M10, "r_m1"}),
         (T_D2, T_D3, {PIV, CB1, M10, "r_m1"}),
         (T_D3, T_D4, {PIV, CB1, "r_w1", "r_m1"}),
         (T_D4, T_REC, {PIV, CB1, M10, "r_m1"}),
         (T_REC, T_NEC, {PIV, I2})]
NAMES = []

HOOK = dict(el=62, d=112, tx=0, tz=70, az=180, cy=800)
CLOSE = dict(el=64, d=96, tx=0, tz=80, az=180, cy=820)
SALC = dict(el=64, d=96, tx=2, tz=82, az=180, cy=820)
LOW3D = dict(el=44, d=84, tx=0, tz=74, az=186, cy=900)
ATAC = dict(el=62, d=108, tx=0, tz=38, az=180, cy=820)
DEFC = dict(el=64, d=96, tx=-2, tz=80, az=180, cy=820)
CAMK = [
    (0.0,           HOOK), (T_QUE - .1, HOOK), (T_QUE + 1.0, CLOSE),
    (T_SAL - .1,    CLOSE), (T_SAL + 1.0, SALC), (T_S2 - .1, SALC), (T_S2 + 1.0, LOW3D),      # el único momento en 3D: mira a los dos lados
    (T_S3 + .4,     LOW3D), (T_S3 + 1.4, SALC), (T_ATA - .1, SALC), (T_ATA + 1.6, ATAC),
    (T_DEF - .1,    ATAC), (T_DEF + 1.4, DEFC),
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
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
    """la cabecera fija de cada fase (una sola arriba)"""
    for t0, t1, l1, l2 in ((T_FASE + .2, T_SAL, "Qué es", "el pivote"), (T_SAL, T_ATA, "Con balón", "se ofrece y mira"),
                           (T_ATA, T_PER, "En ataque", "se queda por detrás"), (T_PER, T_DEF, "Al perder el balón", "el primero en frenar"),
                           (T_DEF, T_REC, "En defensa", "protege el centro"), (T_REC, T_NEC, "Al recuperar", "al lado libre")):
        if t0 <= t < t1: return t0, l1, l2
    return None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END))
    _P = cam.P; cam.P = lambda x, z, y=0.0: _P(-x, z, y)           # espejo: nuestra banda izquierda, a la izquierda de la pantalla
    C.pitch(b, cam)
    match_a = 1.0 if t < T_NEC - .2 else .3
    # --- un dibujo cada vez
    if T_QUE2 + .2 <= t < T_SAL:
        C.tether(b, cam, pos(CB1, t), pos(PIV, t), YEL, fade(t, T_QUE2 + .2, T_SAL))
    if T_S1 + .2 <= t < T_S2:
        C.arrow(b, cam, B_SAL0[PIV], B_SAL[PIV], YEL, ease((t - T_S1 - .2) / 1.5), fade(t, T_S1 + .2, T_S2))
    if T_S2 + .3 <= t < T_S3:
        C.ring(b, cam, *pos(PIV, t), 3.2, YEL, fade(t, T_S2 + .3, T_S3))
    if T_S3 - .1 <= t < T_S4:
        C.passline(b, cam, B_SAL[CB1], B_SAL[PIV], t, T_S3, .6, YEL, 1.0, 9)
    if T_S4 + 1.2 <= t < T_S5:
        C.passline(b, cam, B_SAL[PIV], B_S4[LB], t, T_S4 + 1.3, .9, YEL, 1.0, 9)
    if T_S5 + .7 <= t < T_S5 + 1.8:
        C.pressure(b, cam, pos(M10, t), pos(PIV, t), RED, fade(t, T_S5 + .7, T_S5 + 1.8))
    if T_S5 + 1.4 <= t < T_S5 + 2.6:
        C.passline(b, cam, B_S5[PIV], B_SAL[CB1], t, T_S5 + 1.4, .6, YEL, 1.0, 9)
    if T_S5 + 2.4 <= t < T_ATA:
        C.arrow(b, cam, B_S5[PIV], B_S5b[PIV], YEL, ease((t - T_S5 - 2.4) / 1.0), fade(t, T_S5 + 2.4, T_ATA))
    if T_ATA + 1.6 <= t < T_A1:
        C.ring(b, cam, *pos(PIV, t), 3.2, YEL, fade(t, T_ATA + 1.6, T_A1))
    if T_A1 + .2 <= t < T_A2:
        C.passline(b, cam, B_A1[I2], B_A1[PIV], t, T_A1 + .3, .8, YEL, 1.0, 9)
    if T_A2 + .2 <= t < T_PER:
        C.tether(b, cam, pos(PIV, t), pos(M10, t), YEL, fade(t, T_A2 + .2, T_PER))
    if T_PER + .9 <= t < T_P1:
        C.ring(b, cam, *pos("r_m1", t), 2.8, YEL, fade(t, T_PER + .9, T_P1))
    if T_P1 + .1 <= t < T_P2:
        C.arrow(b, cam, B_PER[PIV], B_P1[PIV], YEL, ease((t - T_P1 - .1) / 1.2), fade(t, T_P1 + .1, T_P2))
    if T_P2 + .3 <= t < T_DEF:
        C.pressure(b, cam, pos(PIV, t), pos("r_m1", t), RED, fade(t, T_P2 + .3, T_DEF))
    if T_D1 + .3 <= t < T_D2:
        C.tether(b, cam, pos(PIV, t), pos(M10, t), YEL, fade(t, T_D1 + .3, T_D2))
    if T_D2 + .2 <= t < T_D3:
        C.arrow(b, cam, B_D1[PIV], B_D2[PIV], YEL, ease((t - T_D2 - .2) / 1.6), fade(t, T_D2 + .2, T_D3))
    if T_D3 + .2 <= t < T_D4:
        C.arrow(b, cam, B_D2[PIV], B_D3[PIV], YEL, ease((t - T_D3 - .2) / 1.2), fade(t, T_D3 + .2, T_D4))
    if T_D4 + .2 <= t < T_REC:
        C.ring(b, cam, *pos(PIV, t), 3.2, YEL, fade(t, T_D4 + .2, T_REC))
    if T_REC + 1.1 <= t < T_NEC:
        C.passline(b, cam, B_R[PIV], B_R[I2], t, T_REC + 1.2, .8, YEL, 1.0, 9)
    # --- jugadores
    people = [(n, RIV) for n in R0] + [(n, BAR) for n in B0]
    for n, col in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, COLOR)
        names = set().union(*[s for t0, t1, s in NAMES if t0 <= t < t1])
        dim = .25 if (T_FASE < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim * match_a, 0.0,
                 col == BAR, 1.0 if n in names else 0.0)
    # --- etiquetas (una cada vez)
    def tg(t0, t1, x, z, txt, col=YEL, h=None):
        if t0 <= t < t1:
            kw = {"fg": (16, 22, 40)} if col == YEL else {"h": 4.0}
            if h: kw["h"] = h
            C.tag3d(b, cam, x, z, txt, col, fade(t, t0, t1, .2), **kw)
    px, pz = pos(PIV, t)
    tg(T_QUE + .2, T_QUE2, px, pz, "DELANTE DE LOS CENTRALES", h=6.0)
    tg(T_S1 + 1.6, T_S2, px, pz, "EN EL HUECO", h=6.0)
    tg(T_S2 + .4, T_S3, px, pz, "MIRA A LOS DOS LADOS", h=6.0)
    tg(T_S3 + .6, T_S4, px, pz, "PERFILADO", h=6.0)
    tg(T_S4 + 2.2, T_S5, *pos(LB, t), "AL LADO LIBRE", h=6.0)
    tg(T_S5 + 1.4, T_S5 + 2.4, px, pz, "A UN TOQUE", h=6.0)
    tg(T_S5 + 3.0, T_ATA, px, pz, "SE VUELVE A OFRECER", h=6.0)
    tg(T_ATA + 1.8, T_A1, px, pz, "POR DETRÁS DEL BALÓN", h=6.0)
    tg(T_A1 + 1.2, T_A2, px, pz, "EMPIEZA OTRA VEZ", h=6.0)
    tg(T_A2 + .5, T_PER, *pos(M10, t), "VIGILA", h=6.0)
    tg(T_P1 + 1.3, T_P2, px, pz, "TAPA EL PASE VERTICAL", h=6.0)
    tg(T_P2 + 1.0, T_DEF, px, pz, "FRENA SIN ENTRAR", h=6.0)
    tg(T_D1 + 1.2, T_D2, px, pz, "TAPA EL PASE", h=6.0)
    tg(T_D2 + 2.0, T_D3, px, pz, "CON EL EQUIPO", h=6.0)
    tg(T_D3 + 1.4, T_D4, px, pz, "PUEDE OCUPAR SU HUECO", h=6.0)
    tg(T_D4 + .4, T_REC, px, pz, "NO SE VA LEJOS", h=6.0)
    tg(T_REC + 2.0, T_NEC, *pos(I2, t), "LADO LIBRE", h=6.0)
    if t < T_NEC + .2: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_FASE + .2, "El pivote,", "¿qué hace?")
    if t < T_FASE + .2:
        C.question_top(b, t, 0.0, "", "", KICK, top=272)
    else:
        q = chap_q(t)
        if q: C.question_top(b, t, q[0], q[1], q[2], KICK, top=272)
    if T_FASE < t < T_NEC: C.rec_tag(b, "Recreación", y=470)
    C.factlist(b, t, T_MEN - .2, T_FIS, "MENTALIDAD", [("1", "Calma bajo presión"), ("2", "Valentía para pedir el balón"),
                                                       ("3", "Disciplina para no perder su sitio")], y=560)
    C.factlist(b, t, T_FIS, T_TEC, "FÍSICO", [("1", "Resistencia todo el partido"), ("2", "Agilidad para girar en poco espacio"),
                                              ("3", "Fuerza en el choque")], y=560)
    C.factlist(b, t, T_TEC, T_TAC, "TÉCNICA", [("1", "Control orientado"), ("2", "Pase corto y largo, con las dos piernas"),
                                               ("3", "Entrada limpia")], y=560)
    C.factlist(b, t, T_TAC, END, "TÁCTICA", [("1", "Mirar antes de recibir"), ("2", "Dar siempre una línea de pase"),
                                              ("3", "Leer el pase rival antes de que salga")], y=560)
    if T_NEC <= t < END: C.question_top(b, t, T_NEC, "Qué necesita", "un pivote", KICK, top=272)
    if t < END: C.caption(b, t, SUBS, size=52)
    if t >= END: C.endcard(b, t - END, "¿Qué vale más en un pivote?", "¿Robar o dar el pase?", "Las posiciones n.º 3 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_SAL - .2, T_ATA - .2, T_PER - .2, T_DEF - .2, T_REC - .2, T_NEC - .2, END - .1], hits=[T_S5 + .8])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "738-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
