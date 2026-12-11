"""Las posiciones, explicadas · N.º 4: el interior (el «ocho»), fase a fase (≈ 1:50, vertical; voz clonada).
Formato de la serie (Miguel, 08-12): la primera frase es la posición y la pregunta, sin nombres de futbolistas; sencillo y por fases
(con balón, en ataque, al perder, en defensa, al recuperar) y lo que necesita (mentalidad, físico, técnica, táctica). Sin tarea.
Nuestro equipo (azul, 4-3-3) defiende la portería de z=105 (abajo en pantalla) y ataca hacia z=0; el rival, en blanco. Cámara en espejo:
nuestra banda izquierda sale a la izquierda de la pantalla. El protagonista es el interior izquierdo (lejos de la columna derecha).
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RIV = (236, 236, 236); GREY = C.GREY; RED = (240, 56, 56)
KICK = "LAS POSICIONES, EXPLICADAS · N.º 4"

# ---------------- GUION (idéntico, palabra a palabra, a voz.txt; números en letra)
SCRIPT = [
    "El interior, ¿qué hace?",
    "Fase a fase.",
    "Juega en el centro del campo, a un lado del pivote.",
    "Muchos lo llaman el ocho.",
    "Une la salida con el ataque: ayuda a sacar el balón, llega al área y defiende.",
    "Con balón, se ofrece para ayudar a salir.",
    "Si el rival tapa al pivote, baja a su lado para recibir.",
    "Busca un hueco libre entre rivales y recibe perfilado, viendo el campo.",
    "Si puede girarse, se gira y juega hacia delante.",
    "Si no, la juega de primera al compañero que tiene de cara.",
    "En ataque, se mueve entre líneas, entre los centrocampistas y los defensas rivales.",
    "Se combina con el lateral y el extremo de su lado.",
    "Si el extremo se abre, ataca el hueco entre el lateral y el central rival.",
    "Y llega desde atrás al área, cuando los defensas ya miran a los delanteros.",
    "Si el otro interior ya llega, él se queda para equilibrar.",
    "Al perder el balón, si está cerca, presiona enseguida al que lo recupera.",
    "Si no llega, vuelve corriendo a cerrar el centro junto al pivote.",
    "En defensa, sale a presionar al centrocampista rival de su lado.",
    "Cierra el pasillo entre su lateral y el pivote.",
    "Y si atacan por su banda, ayuda al lateral para que no quede solo.",
    "Al recuperar, acompaña la jugada.",
    "Se ofrece cerca o corre hacia delante, para dar más opciones al que lleva el balón.",
    "¿Qué necesita?",
    "Mentalidad: generosidad para correr en las dos direcciones y personalidad para pedir el balón entre rivales.",
    "Físico: resistencia para ir y volver todo el partido, y cambio de ritmo para llegar al área.",
    "Técnica: control orientado, pase corto rápido, conducción y disparo desde fuera del área.",
    "Táctica: mirar antes de recibir, saber cuándo llegar y cuándo quedarse, y cuándo salir a presionar y cuándo cerrar.",
    "¿Qué pesa más en un interior: llegar al área o volver a defender?",
]
KEYS = ["interior,", "Fase", "pivote.", "ocho.", "Une", "baja", "perfilado,", "gira", "primera", "líneas,", "combina", "hueco",
        "atrás", "equilibrar.", "enseguida", "cerrar", "presionar", "pasillo", "ayuda", "acompaña", "opciones", "llegar", "defender?"]
V = C.voice_clock(SCRIPT)
T = [V.at(" ".join(s.split()[:8])) for s in SCRIPT]
(T_HOOK, T_FASE, T_QUE, T_QUE2, T_QUE3, T_SAL, T_S1, T_S2, T_S3, T_S4, T_ATA, T_A1, T_A2, T_A3, T_A4, T_PER, T_P1, T_DEF, T_D1, T_D2,
 T_REC, T_REC2, T_NEC, T_MEN, T_FIS, T_TEC, T_TAC, T_PREG) = T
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

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). INT = nuestro interior izquierdo
INT, PIV, CB1, CB2, GK, LB, RB, I2, W1, W2_, N9 = "Interior", "b_piv", "b_cb1", "b_cb2", "b_gk", "b_lb", "b_rb", "b_i2", "b_w1", "b_w2", "b_9"
B0 = {GK: (0, 101), CB1: (-10, 93), CB2: (10, 93), LB: (-26, 84), RB: (26, 84), PIV: (0, 82),
      INT: (-12, 71), I2: (12, 71), W1: (-23, 60), N9: (0, 56), W2_: (23, 60)}
F9, M10, RM = "r_9", "r_10", "r_m1"                                    # RM: el centrocampista rival de su lado
R0 = {F9: (-6, 76), M10: (6, 74), RM: (-13, 66), "r_m2": (13, 66), "r_w1": (-23, 72), "r_w2": (23, 72),
      "r_p": (0, 60), "r_c1": (-8, 46), "r_c2": (8, 46), "r_l": (-24, 50), "r_r": (24, 50)}
# con balón: salida
B_SAL = sh(B0, **{CB1: (-14, 96), CB2: (14, 96), LB: (-29, 86), RB: (29, 86), PIV: (0, 84), INT: (-13, 70), I2: (13, 68)})
R_SAL = sh(R0, **{F9: (-4, 90), M10: (3, 80), RM: (-15, 66), "r_m2": (13, 70)})
R_S1 = sh(R_SAL, **{M10: (1, 87)})                                     # el rival tapa al pivote
B_S1 = sh(B_SAL, **{INT: (-7, 82)})                                    # baja a su lado
B_S3 = sh(B_S1, **{W1: (-24, 64)})
R_S4 = sh(R_S1, **{RM: (-8, 76)})                                      # lo presionan por detrás
# en ataque
B_ATA = {GK: (0, 100), CB1: (-9, 62), CB2: (9, 62), LB: (-28, 40), RB: (26, 44), PIV: (0, 48), INT: (-13, 22), I2: (12, 30),
         W1: (-25, 18), N9: (0, 12), W2_: (24, 18)}
R_ATA = {F9: (-4, 58), M10: (8, 42), RM: (-10, 30), "r_m2": (10, 30), "r_w1": (-24, 32), "r_w2": (24, 32),
         "r_p": (0, 24), "r_c1": (-7, 9), "r_c2": (7, 9), "r_l": (-21, 11), "r_r": (21, 11)}
B_A2 = sh(B_ATA, **{W1: (-31, 16), INT: (-14, 5), LB: (-26, 30)})       # el extremo se abre; ataca el hueco lateral-central
R_A2 = sh(R_ATA, **{"r_l": (-26, 11)})
B_A3a = sh(B_ATA, **{INT: (-11, 30), W1: (-30, 6), N9: (-2, 8), W2_: (10, 9), LB: (-26, 30)})
R_A3 = sh(R_ATA, **{"r_l": (-28, 9), "r_c1": (-4, 5), "r_c2": (8, 6), RM: (-12, 24)})
B_A3 = sh(B_A3a, **{INT: (-6, 12)})                                    # llega desde atrás
B_A4a = sh(B_ATA, **{INT: (-11, 26), I2: (12, 30)})
B_A4 = sh(B_A4a, **{I2: (6, 12), INT: (-8, 34)})                       # el otro llega; él se queda
# al perder el balón
B_PE0 = sh(B_ATA, **{INT: (-11, 21)})
R_PE0 = sh(R_ATA, **{RM: (-12, 27)})
B_PE = sh(B_PE0, **{INT: (-12, 25)})
B_P1a = sh(B_ATA, **{INT: (-6, 8), I2: (10, 32)})                      # lejos (había llegado al área)
R_P1a = sh(R_ATA, **{"r_m2": (12, 34)})
B_P1 = sh(B_P1a, **{INT: (-7, 46), PIV: (2, 50)})                      # vuelve a cerrar el centro junto al pivote
R_P1 = sh(R_P1a, **{"r_m2": (8, 40)})
# en defensa (el rival ataca hacia arriba)
R_D = {F9: (-2, 88), M10: (4, 78), RM: (-11, 62), "r_m2": (12, 64), "r_w1": (-24, 70), "r_w2": (24, 70),
       "r_p": (0, 54), "r_c1": (-8, 44), "r_c2": (8, 44), "r_l": (-27, 54), "r_r": (27, 54)}
B_D = {GK: (0, 101), CB1: (-8, 92), CB2: (8, 92), LB: (-23, 88), RB: (22, 88), PIV: (0, 80), INT: (-12, 74), I2: (12, 72),
       W1: (-22, 62), N9: (0, 56), W2_: (22, 62)}
B_D0 = sh(B_D, **{INT: (-11, 66)})                                     # salta al centrocampista de su lado
R_D1 = sh(R_D, **{RM: (-12, 60), "r_l": (-28, 58), "r_w1": (-22, 76)})
B_D1 = sh(B_D, **{INT: (-16, 74)})                                     # cierra el pasillo lateral-pivote
R_D2 = sh(R_D1, **{"r_w1": (-26, 78), "r_l": (-30, 70)})
B_D2 = sh(B_D, **{INT: (-21, 80), LB: (-26, 86), PIV: (-4, 82), CB1: (-12, 92)})   # ayuda al lateral
# al recuperar
B_R1 = sh(B_D2, **{INT: (-17, 74)})
B_R2 = sh(B_D2, **{INT: (-13, 64), W1: (-27, 58)})
F = [
    (0.0,            R0, B0),
    (T_SAL - .1,     R0, B0),
    (T_SAL + 1.4,    R_SAL, B_SAL),
    (T_S1 + .1,      R_SAL, B_SAL),
    (T_S1 + 1.0,     R_S1, B_SAL),
    (T_S1 + 2.4,     R_S1, B_S1),
    (T_S3 + .1,      R_S1, B_S1),
    (T_S3 + 1.0,     R_S1, B_S3),
    (T_S4 + .04,     R_S1, B_S3),
    (T_S4 + .05,     R_S1, B_S1),                                      # corte: otra vez el balón en el central
    (T_S4 + 1.0,     R_S4, B_S1),
    (T_ATA - .1,     R_S4, B_S1),
    (T_ATA + 1.6,    R_ATA, B_ATA),
    (T_A2 + .1,      R_ATA, B_ATA),
    (T_A2 + 2.2,     R_A2, B_A2),
    (T_A3 - .1,      R_A2, B_A2),
    (T_A3 + .05,     R_A3, B_A3a),                                     # corte: otra jugada, centro desde la banda
    (T_A3 + .6,      R_A3, B_A3a),
    (T_A3 + 2.4,     R_A3, B_A3),
    (T_A4 - .1,      R_A3, B_A3),
    (T_A4 + .05,     R_ATA, B_A4a),                                    # corte
    (T_A4 + .5,      R_ATA, B_A4a),
    (T_A4 + 2.2,     R_ATA, B_A4),
    (T_PER - .1,     R_ATA, B_A4),
    (T_PER + .05,    R_PE0, B_PE0),                                    # corte: pierde el balón cerca
    (T_PER + 1.2,    R_PE0, B_PE0),
    (T_PER + 2.2,    R_PE0, B_PE),
    (T_P1 - .1,      R_PE0, B_PE),
    (T_P1 + .05,     R_P1a, B_P1a),                                    # corte: está lejos
    (T_P1 + .6,      R_P1a, B_P1a),
    (T_P1 + 3.0,     R_P1, B_P1),
    (T_DEF - .1,     R_P1, B_P1),
    (T_DEF + 1.4,    R_D, B_D),
    (T_DEF + 2.2,    R_D, B_D),
    (T_DEF + 3.2,    R_D, B_D0),
    (T_D1 - .1,      R_D, B_D0),
    (T_D1 + 1.4,     R_D1, B_D1),
    (T_D2 + .1,      R_D1, B_D1),
    (T_D2 + 1.8,     R_D2, B_D2),
    (T_REC + .1,     R_D2, B_D2),
    (T_REC + 1.2,    R_D2, B_R1),
    (T_REC2 + 1.6,   R_D2, B_R1),
    (T_REC2 + 3.4,   R_D2, B_R2),
]
BALL = [(0.0, GK), (T_SAL + .3, GK), (T_SAL + 1.0, CB1), (T_S2 + .2, CB1), (T_S2 + .9, INT), (T_S3 + .9, INT), (T_S3 + 1.6, W1),
        (T_S4 - .1, W1), (T_S4 + .05, CB1), (T_S4 + .4, CB1), (T_S4 + .9, INT), (T_S4 + 1.4, INT), (T_S4 + 2.0, CB1), (T_ATA, CB1), (T_ATA + 1.5, LB), (T_A1 + .4, LB),
        (T_A1 + 1.0, INT), (T_A1 + 1.6, INT), (T_A1 + 2.2, W1), (T_A2 + 1.2, W1), (T_A2 + 2.2, INT), (T_A3 - .1, INT),
        (T_A3 + .05, W1), (T_A3 + 2.2, W1), (T_A3 + 2.8, INT), (T_A4 - .1, INT), (T_A4 + .05, W2_), (T_A4 + 1.4, W2_), (T_A4 + 2.0, I2),
        (T_PER - .1, W2_), (T_PER + .05, INT), (T_PER + .5, INT), (T_PER + 1.0, RM), (T_P1 - .1, RM), (T_P1 + .05, "r_m2"),
        (T_DEF - .1, "r_m2"), (T_DEF + .05, "r_c1"), (T_DEF + 1.6, "r_c1"), (T_DEF + 2.3, RM), (T_D1 - .1, RM), (T_D1 + .6, "r_l"),
        (T_D2 + .1, "r_l"), (T_D2 + .9, "r_w1"), (T_REC - .1, "r_w1"), (T_REC + .2, LB), (T_REC + 1.0, LB), (T_REC + 1.6, INT),
        (T_REC2, INT), (T_REC2 + .4, LB), (T_REC2 + 3.4, LB), (T_REC2 + 4.1, INT)]
COLOR = [(0.0, T_QUE, {INT}),
         (T_QUE, T_SAL, {INT, PIV, I2}),
         (T_SAL, T_S4, {INT, PIV, CB1, M10}),
         (T_S4, T_ATA, {INT, CB1, RM}),
         (T_ATA, T_A3, {INT, LB, W1, "r_l", "r_c1"}),
         (T_A3, T_A4, {INT, W1, N9, "r_c1", "r_c2"}),
         (T_A4, T_PER, {INT, I2, PIV}),
         (T_PER, T_P1, {INT, RM}),
         (T_P1, T_DEF, {INT, PIV, "r_m2"}),
         (T_DEF, T_D1, {INT, RM}),
         (T_D1, T_D2, {INT, LB, PIV}),
         (T_D2, T_REC, {INT, LB, "r_w1", "r_l"}),
         (T_REC, T_NEC, {INT, LB, W1})]
NAMES = []

HOOK = dict(el=62, d=112, tx=4, tz=70, az=180, cy=800)
CLOSE = dict(el=64, d=96, tx=4, tz=78, az=180, cy=820)
SALC = dict(el=64, d=96, tx=4, tz=80, az=180, cy=820)
ATAC = dict(el=62, d=108, tx=8, tz=9, az=180, cy=820)
LOW3D = dict(el=44, d=84, tx=10, tz=2, az=174, cy=900)
ATAC4 = dict(el=62, d=108, tx=6, tz=18, az=180, cy=820)
PERC1 = dict(el=62, d=108, tx=6, tz=11, az=180, cy=820)
PERC = dict(el=62, d=112, tx=4, tz=46, az=180, cy=820)
DEFC = dict(el=64, d=98, tx=8, tz=78, az=180, cy=820)
RECC = dict(el=64, d=104, tx=8, tz=72, az=180, cy=820)
CAMK = [
    (0.0,           HOOK), (T_QUE - .1, HOOK), (T_QUE + 1.0, CLOSE),
    (T_SAL - .1,    CLOSE), (T_SAL + 1.0, SALC), (T_ATA - .1, SALC), (T_ATA + 1.6, ATAC),
    (T_A3 - .1,     ATAC), (T_A3 + 1.2, LOW3D), (T_A4 - .1, LOW3D), (T_A4 + .9, ATAC4),                # el único momento en 3D: llega desde atrás
    (T_PER - .1,    ATAC4), (T_PER + .6, PERC1), (T_P1 + .6, PERC1), (T_P1 + 2.6, PERC),
    (T_DEF - .1,    PERC), (T_DEF + 1.4, DEFC), (T_REC2 - .1, DEFC), (T_REC2 + 1.2, RECC),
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
    for t0, t1, l1, l2 in ((T_FASE + .2, T_SAL, "Qué es", "el interior"), (T_SAL, T_ATA, "Con balón", "ayuda a salir"),
                           (T_ATA, T_PER, "En ataque", "entre líneas y llega"), (T_PER, T_DEF, "Al perder el balón", "presiona o vuelve"),
                           (T_DEF, T_REC, "En defensa", "salta, cierra y ayuda"), (T_REC, T_NEC, "Al recuperar", "acompaña la jugada")):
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
    if T_QUE + .3 <= t < T_QUE2:
        C.tether(b, cam, pos(INT, t), pos(PIV, t), YEL, fade(t, T_QUE + .3, T_QUE2))
    if T_QUE3 + .3 <= t < T_SAL:
        C.arrow(b, cam, (-12, 76), (-12, 50), YEL, ease((t - T_QUE3 - .3) / 1.6), fade(t, T_QUE3 + .3, T_SAL))
    if T_S1 + 1.0 <= t < T_S2:
        C.arrow(b, cam, B_SAL[INT], B_S1[INT], YEL, ease((t - T_S1 - 1.0) / 1.4), fade(t, T_S1 + 1.0, T_S2))
    if T_S2 + .1 <= t < T_S3:
        C.passline(b, cam, B_S1[CB1], B_S1[INT], t, T_S2 + .2, .7, YEL, 1.0, 9)
    if T_S3 + .8 <= t < T_S4:
        C.passline(b, cam, B_S1[INT], B_S3[W1], t, T_S3 + .9, .7, YEL, 1.0, 9)
    if T_S4 + 1.0 <= t < T_S4 + 2.0:
        C.pressure(b, cam, pos(RM, t), pos(INT, t), RED, fade(t, T_S4 + 1.0, T_S4 + 2.0))
    if T_S4 + 1.4 <= t < T_ATA:
        C.passline(b, cam, B_S1[INT], B_S1[CB1], t, T_S4 + 1.4, .6, YEL, 1.0, 9)
    if T_ATA + 1.6 <= t < T_A1:
        C.ring(b, cam, *pos(INT, t), 3.2, YEL, fade(t, T_ATA + 1.6, T_A1))
    if T_A1 + .3 <= t < T_A1 + 1.6:
        C.passline(b, cam, B_ATA[LB], B_ATA[INT], t, T_A1 + .4, .6, YEL, 1.0, 9)
    if T_A1 + 1.6 <= t < T_A2:
        C.passline(b, cam, B_ATA[INT], B_ATA[W1], t, T_A1 + 1.6, .6, YEL, 1.0, 9)
    if T_A2 + .2 <= t < T_A3:
        C.arrow(b, cam, B_ATA[INT], B_A2[INT], YEL, ease((t - T_A2 - .2) / 1.8), fade(t, T_A2 + .2, T_A3))
    if T_A3 + .6 <= t < T_A4:
        C.arrow(b, cam, B_A3a[INT], B_A3[INT], YEL, ease((t - T_A3 - .6) / 1.6), fade(t, T_A3 + .6, T_A4))
    if T_A4 + .5 <= t < T_PER:
        C.arrow(b, cam, B_A4a[I2], B_A4[I2], YEL, ease((t - T_A4 - .5) / 1.6), fade(t, T_A4 + .5, T_PER))
    if T_PER + 1.2 <= t < T_P1:
        C.pressure(b, cam, pos(INT, t), pos(RM, t), RED, fade(t, T_PER + 1.2, T_P1))
    if T_P1 + .6 <= t < T_DEF:
        C.arrow(b, cam, B_P1a[INT], B_P1[INT], YEL, ease((t - T_P1 - .6) / 2.4), fade(t, T_P1 + .6, T_DEF))
    if T_DEF + 2.2 <= t < T_D1:
        C.pressure(b, cam, pos(INT, t), pos(RM, t), RED, fade(t, T_DEF + 2.2, T_D1))
    if T_D1 + 1.2 <= t < T_D2:
        C.tether(b, cam, pos(LB, t), pos(PIV, t), YEL, fade(t, T_D1 + 1.2, T_D2))
    if T_D2 + .2 <= t < T_REC:
        C.arrow(b, cam, B_D1[INT], B_D2[INT], YEL, ease((t - T_D2 - .2) / 1.6), fade(t, T_D2 + .2, T_REC))
    if T_REC + .9 <= t < T_REC2:
        C.passline(b, cam, B_D2[LB], B_R1[INT], t, T_REC + 1.0, .6, YEL, 1.0, 9)
    if T_REC2 + 1.6 <= t < T_NEC:
        C.arrow(b, cam, B_R1[INT], B_R2[INT], YEL, ease((t - T_REC2 - 1.6) / 1.8), fade(t, T_REC2 + 1.6, T_NEC))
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
    ix, iz = pos(INT, t)
    tg(T_QUE + .4, T_QUE2, ix, iz, "A UN LADO DEL PIVOTE", h=6.0)
    tg(T_QUE2 + .2, T_QUE3, ix, iz, "EL OCHO", h=6.0)
    tg(T_QUE3 + 1.6, T_SAL, ix, iz, "UNE SALIDA Y ATAQUE", h=6.0)
    tg(T_S1 + 2.2, T_S2, ix, iz, "BAJA A SU LADO", h=6.0)
    tg(T_S2 + .9, T_S3, ix, iz, "PERFILADO", h=6.0)
    tg(T_S3 + .2, T_S4 - .1, ix, iz, "SE GIRA", h=6.0)
    tg(T_S4 + 1.2, T_ATA, ix, iz, "DE PRIMERA", h=6.0)
    tg(T_ATA + 1.8, T_A1, ix, iz, "ENTRE LÍNEAS", h=6.0)
    tg(T_A1 + 2.2, T_A2, ix, iz, "COMBINA EN SU BANDA", h=6.0)
    tg(T_A2 + 2.0, T_A3, ix + 4, iz, "AL HUECO", h=6.0)
    tg(T_A3 + 2.4, T_A4, ix + 4, iz, "LLEGA DESDE ATRÁS", h=6.0)
    tg(T_A4 + 2.0, T_PER, ix, iz, "SE QUEDA", h=6.0)
    tg(T_PER + 2.0, T_P1, ix, iz, "PRESIONA ENSEGUIDA", h=6.0)
    tg(T_P1 + 2.8, T_DEF, ix, iz, "JUNTO AL PIVOTE", h=6.0)
    tg(T_DEF + 3.0, T_D1, ix, iz, "SALTA", h=6.0)
    tg(T_D1 + 1.4, T_D2, ix, iz, "CIERRA EL PASILLO", h=6.0)
    tg(T_D2 + 1.8, T_REC, ix + 4, iz, "AYUDA AL LATERAL", h=6.0)
    tg(T_REC2 + .1, T_REC2 + 1.6, ix, iz, "CERCA", h=6.0)
    tg(T_REC2 + 3.2, T_NEC, ix, iz, "HACIA DELANTE", h=6.0)
    if t < T_NEC + .2: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_FASE + .2, "El interior,", "¿qué hace?")
    if t < T_FASE + .2:
        C.question_top(b, t, 0.0, "", "", KICK, top=272)
    else:
        q = chap_q(t)
        if q: C.question_top(b, t, q[0], q[1], q[2], KICK, top=272)
    if T_FASE < t < T_NEC: C.rec_tag(b, "Recreación", y=470)
    C.factlist(b, t, T_MEN - .2, T_FIS, "MENTALIDAD", [("1", "Generosidad: correr en las dos direcciones"),
                                                       ("2", "Personalidad para pedir el balón entre rivales")], y=560)
    C.factlist(b, t, T_FIS, T_TEC, "FÍSICO", [("1", "Resistencia para ir y volver"), ("2", "Cambio de ritmo para llegar al área")], y=560)
    C.factlist(b, t, T_TEC, T_TAC, "TÉCNICA", [("1", "Control orientado"), ("2", "Pase corto rápido"), ("3", "Conducción"),
                                               ("4", "Disparo desde fuera del área")], y=560)
    C.factlist(b, t, T_TAC, END, "TÁCTICA", [("1", "Mirar antes de recibir"), ("2", "Cuándo llegar y cuándo quedarse"),
                                              ("3", "Cuándo salir a presionar y cuándo cerrar")], y=560)
    if T_NEC <= t < END: C.question_top(b, t, T_NEC, "Qué necesita", "un interior", KICK, top=272)
    if t < END: C.caption(b, t, SUBS, size=52)
    if t >= END: C.endcard(b, t - END, "¿Llegar al área", "o volver a defender?", "Las posiciones n.º 4 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_SAL - .2, T_ATA - .2, T_PER - .2, T_DEF - .2, T_REC - .2, T_NEC - .2, END - .1], hits=[T_S4 + .7])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "400-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
