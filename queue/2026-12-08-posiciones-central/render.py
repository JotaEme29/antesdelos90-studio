"""Las posiciones, explicadas · N.º 1 (la serie empieza de nuevo el 08-12): el central, fase a fase (≈ 1:30, vertical; voz clonada).
Formato nuevo (Miguel, 08-12): la primera frase es la posición y la pregunta, sin nombres de futbolistas; sencillo y por fases
(con balón, en ataque, al perder, en defensa, al recuperar) y lo que necesita (mentalidad, físico, técnica, táctica). Sin tarea.
Nuestro equipo (azul) defiende la portería de arriba (z=105) y ataca hacia abajo; el rival, en blanco. La cámara va en espejo
para que nuestra banda izquierda salga a la izquierda de la pantalla. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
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
    "El central, ¿qué hace?",
    "Fase a fase.",
    "Juega en el centro de la defensa, delante del portero.",
    "Si él falla, solo queda el portero.",
    "Con balón, empieza la jugada.",
    "Se abre, recibe perfilado y mira hacia delante.",
    "Si tiene espacio, conduce para atraer a un rival.",
    "Si hay un compañero libre, se la da.",
    "Si no, la mueve al otro central o al lateral.",
    "Y si lo presionan, juega sencillo: nada de regates cerca de su área.",
    "Cuando el balón ya está en campo rival, se queda atrás con el otro central.",
    "Vigila al delantero rival y sube la línea con sus compañeros.",
    "Y en los córners sube a rematar.",
    "Al perder el balón, mira al que lleva la pelota.",
    "Si está presionado, sale a anticipar al delantero.",
    "Si nadie lo presiona, retrocede perfilado, viendo el balón y al delantero.",
    "En defensa, protege el área.",
    "Marca al delantero y gana los balones por arriba.",
    "Si un compañero sale a presionar, él cubre su hueco.",
    "Y habla todo el tiempo: desde atrás ve el campo entero.",
    "Al recuperar, primer pase seguro y rápido a un compañero libre.",
    "Si no hay nadie, despeja lejos de su área.",
    "¿Qué necesita?",
    "Mentalidad: calma, valentía para pedir el balón y carácter para mandar.",
    "Físico: fuerza en el choque, velocidad en los primeros metros y buen salto.",
    "Técnica: pase corto y largo, control orientado, juego de cabeza y entrada limpia.",
    "Táctica: leer el pase antes de que salga, colocarse entre el delantero y la portería y saber cuándo salir y cuándo retroceder.",
    "¿Qué pesa más en un central: leer el juego o el físico?",
]
KEYS = ["central,", "Fase", "portero.", "empieza", "perfilado", "conduce", "libre,", "sencillo:", "atrás", "Vigila", "línea",
        "córners", "rematar.", "pelota.", "presionado,", "anticipar", "retrocede", "perfilado,", "arriba.", "cubre", "habla", "seguro",
        "despeja", "juego", "físico?"]
V = C.voice_clock(SCRIPT)
T = [V.at(" ".join(s.split()[:8])) for s in SCRIPT]
(T_HOOK, T_FASE, T_QUE, T_ULT, T_SAL, T_S1, T_S1B, T_S2, T_S3, T_S4, T_ATA, T_A1, T_A2, T_PER, T_P1, T_P2, T_DEF, T_D1, T_D2, T_D3, T_REC,
 T_REC2, T_NEC, T_MEN, T_FIS, T_TEC, T_TAC, T_PREG) = T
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
        rest = 0                                                       # palabras que quedan hasta el final de la frase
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
CEN, CB2, GK, LB, RB, PIV, I1, I2, W1, W2_, N9 = "Central", "b_cb2", "b_gk", "b_lb", "b_rb", "b_piv", "b_i1", "b_i2", "b_w1", "b_w2", "b_9"
B0 = {GK: (0, 101), CEN: (-10, 93), CB2: (10, 93), LB: (-26, 84), RB: (26, 84), PIV: (0, 82),
      I1: (-12, 71), I2: (12, 71), W1: (-23, 60), N9: (0, 56), W2_: (23, 60)}
F9 = "r_9"
R0 = {F9: (-6, 76), "r_10": (6, 74), "r_m1": (-13, 66), "r_m2": (13, 66), "r_w1": (-23, 72), "r_w2": (23, 72),
      "r_p": (0, 60), "r_c1": (-8, 46), "r_c2": (8, 46), "r_l": (-24, 50), "r_r": (24, 50)}
# con balón: salida
B_SAL = sh(B0, **{CEN: (-16, 95), CB2: (16, 95), LB: (-29, 90), RB: (29, 90), I1: (-12, 74)})
B_SALc = sh(B_SAL, **{CEN: (-15, 86)})                                  # conduce para atraer
R_S1B = sh(R0, **{F9: (-12, 80)})
R_S4 = sh(R0, **{F9: (-14, 82)})
# en ataque
B_ATA = {GK: (0, 100), CEN: (-9, 66), CB2: (9, 66), LB: (-28, 46), RB: (28, 46), PIV: (0, 54), I1: (-12, 38), I2: (12, 38),
         W1: (-24, 22), N9: (0, 16), W2_: (24, 22)}
R_ATA = {F9: (-5, 56), "r_10": (7, 44), "r_m1": (-12, 32), "r_m2": (12, 32), "r_w1": (-24, 34), "r_w2": (24, 34),
         "r_p": (0, 26), "r_c1": (-7, 10), "r_c2": (7, 10), "r_l": (-22, 13), "r_r": (22, 13)}
B_A1 = sh(B_ATA, **{CEN: (-9, 60), CB2: (9, 60)})
B_A2 = sh(B_A1, **{CEN: (-4, 9), N9: (3, 7), I2: (8, 14)})                  # córner: sube a rematar
R_A2 = sh(R_ATA, **{"r_c1": (-5, 6), "r_c2": (5, 5), "r_p": (0, 12)})
# al perder el balón
R_PER = sh(R_ATA, **{F9: (-6, 53), "r_m1": (-10, 40)})
B_P1 = sh(B_A1, **{I1: (-11, 43), CEN: (-7, 56)})                     # presionado: un compañero aprieta y el central anticipa
B_P2 = sh(B_A1, **{I1: (-15, 34), CEN: (-7, 74), CB2: (6, 72), PIV: (-2, 58)})   # sin presión: retrocede perfilado
R_P2 = sh(R_PER, **{F9: (-7, 64)})
# en defensa (el rival ataca hacia arriba)
R_D = {F9: (-5, 90), "r_10": (12, 79), "r_m1": (-12, 66), "r_m2": (12, 64), "r_w1": (-24, 72), "r_w2": (26, 84),
       "r_p": (0, 56), "r_c1": (-8, 42), "r_c2": (8, 42), "r_l": (-28, 54), "r_r": (26, 52)}
B_D = {GK: (0, 101), CEN: (-4, 92), CB2: (9, 91), LB: (-22, 88), RB: (24, 88), PIV: (2, 80), I1: (-12, 74), I2: (12, 72),
       W1: (-22, 64), N9: (0, 58), W2_: (22, 66)}
B_D2 = sh(B_D, **{CB2: (11, 83), CEN: (4, 91)})
F = [
    (0.0,            R0, B0),
    (T_SAL + .2,     R0, B0),
    (T_SAL + 1.4,    R0, B_SAL),
    (T_S1B + .2,     R0, B_SAL),
    (T_S1B + 1.6,    R_S1B, B_SALc),
    (T_S4 + .1,      R_S1B, B_SALc),
    (T_S4 + 1.0,     R_S4, B_SALc),
    (T_ATA - .1,     R_S4, B_SALc),
    (T_ATA + 1.6,    R_ATA, B_ATA),
    (T_A1 + 1.4,     R_ATA, B_ATA),
    (T_A1 + 2.6,     R_ATA, B_A1),
    (T_A2 + .1,      R_ATA, B_A1),
    (T_A2 + 1.4,     R_A2, B_A2),
    (T_PER - .1,     R_A2, B_A2),
    (T_PER + .05,    R_ATA, B_A1),                                     # corte: el central ya está atrás
    (T_PER + .6,     R_ATA, B_A1),
    (T_PER + 1.8,    R_PER, B_A1),
    (T_P1 + .1,      R_PER, B_A1),
    (T_P1 + 1.4,     R_PER, B_P1),
    (T_P2 - .1,      R_PER, B_P1),
    (T_P2 + 2.0,     R_P2, B_P2),
    (T_DEF - .1,     R_P2, B_P2),
    (T_DEF + 1.4,    R_D, B_D),
    (T_D2 + .2,      R_D, B_D),
    (T_D2 + 1.4,     R_D, B_D2),
    (T_D3 + .2,      R_D, B_D2),
    (T_D3 + 1.2,     R_D, B_D),
]
BALL = [(0.0, GK), (T_S1 + .5, GK), (T_S1 + 1.2, CEN), (T_S2 + .6, CEN), (T_S2 + 1.3, I1), (T_S2 + 2.0, I1),
        (T_S2 + 2.6, CEN), (T_S3 + .6, CEN), (T_S3 + 1.3, LB), (T_S3 + 2.0, LB), (T_S3 + 2.5, CEN), (T_S4 + 1.2, CEN),
        (T_S4 + 1.8, GK), (T_ATA, GK), (T_ATA + 1.4, I1), (T_A2, I1), (T_A2 + .4, W1), (T_A2 + 1.4, W1), (T_A2 + 2.0, CEN), (T_PER - .1, CEN),
        (T_PER + .05, I1), (T_PER + .6, I1), (T_PER + 1.2, "r_m1"), (T_DEF, "r_m1"), (T_DEF + .7, "r_w2"), (T_D1 + .3, "r_w2"), (T_D1 + 1.3, (-4, 91)), (T_D1 + 1.6, CEN),
        (T_D1 + 2.4, (-2, 80)), (T_D2, "r_10"), (T_REC, "r_10"), (T_REC + .5, CEN), (T_REC + .9, CEN), (T_REC + 1.6, PIV),
        (T_REC2, PIV), (T_REC2 + .4, CEN), (T_REC2 + .8, CEN), (T_REC2 + 2.0, (-30, 74))]
COLOR = [(0.0, T_QUE, {CEN}),
         (T_QUE, T_SAL, {CEN, CB2, GK}),
         (T_SAL, T_S2, {CEN, GK}),
         (T_S2, T_S3, {CEN, I1}),
         (T_S3, T_S4, {CEN, LB, CB2}),
         (T_S4, T_ATA, {CEN, F9, GK}),
         (T_ATA, T_A2, {CEN, CB2, F9}),
         (T_A2, T_PER, {CEN}),
         (T_PER, T_P1, {CEN, F9, "r_m1"}),
         (T_P1, T_P2, {CEN, F9, "r_m1", I1}),
         (T_P2, T_DEF, {CEN, F9, "r_m1"}),
         (T_DEF, T_D2, {CEN, F9, "r_w2"}),
         (T_D2, T_REC, {CEN, CB2, "r_10"}),
         (T_REC, T_NEC, {CEN, PIV})]
NAMES = []

HOOK = dict(el=62, d=112, tx=10, tz=70, az=180, cy=800)
CLOSE = dict(el=64, d=92, tx=10, tz=80, az=180, cy=820)
SALC = dict(el=64, d=96, tx=8, tz=82, az=180, cy=820)
LOW3D = dict(el=44, d=84, tx=6, tz=78, az=170, cy=900)
ATAC = dict(el=62, d=112, tx=4, tz=50, az=180, cy=820)
CORN = dict(el=62, d=100, tx=4, tz=12, az=180, cy=820)
PERC = dict(el=62, d=104, tx=6, tz=50, az=180, cy=820)
DEFC = dict(el=64, d=96, tx=2, tz=80, az=180, cy=820)
CAMK = [
    (0.0,           HOOK), (T_QUE - .1, HOOK), (T_QUE + 1.0, CLOSE),
    (T_SAL - .1,    CLOSE), (T_SAL + 1.0, SALC), (T_ATA - .1, SALC), (T_ATA + 1.6, ATAC),
    (T_A2 - .1,     ATAC), (T_A2 + 1.2, CORN), (T_PER - .1, CORN), (T_PER + 1.2, PERC), (T_P2 + .1, PERC), (T_P2 + 1.4, LOW3D),   # el único momento en 3D: retrocede perfilado
    (T_DEF - .1,    LOW3D), (T_DEF + 1.2, DEFC),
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
    for t0, t1, l1, l2 in ((T_FASE + .2, T_SAL, "Qué es", "el central"), (T_SAL, T_ATA, "Con balón", "empieza la jugada"),
                           (T_ATA, T_PER, "En ataque", "se queda atrás"), (T_PER, T_DEF, "Al perder el balón", "sale o retrocede"),
                           (T_DEF, T_REC, "En defensa", "protege el área"), (T_REC, T_NEC, "Al recuperar", "primer pase seguro")):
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
    if T_ULT + .3 <= t < T_SAL:
        C.ring(b, cam, *pos(GK, t), 2.8, YEL, fade(t, T_ULT + .3, T_SAL))
    if T_S1 + .1 <= t < T_S1B:
        C.arrow(b, cam, B0[CEN], B_SAL[CEN], YEL, ease((t - T_S1 - .1) / .8), fade(t, T_S1 + .1, T_S1B))
    if T_S1B + .2 <= t < T_S2:
        C.arrow(b, cam, B_SAL[CEN], B_SALc[CEN], YEL, ease((t - T_S1B - .2) / 1.3), fade(t, T_S1B + .2, T_S2))
    if T_S2 + .5 <= t < T_S3:
        C.passline(b, cam, B_SALc[CEN], B_SAL[I1], t, T_S2 + .6, .7, YEL, 1.0, 9)
    if T_S3 + .5 <= t < T_S4:
        C.passline(b, cam, B_SALc[CEN], B_SAL[LB], t, T_S3 + .6, .7, YEL, 1.0, 9)
    if T_S4 + .8 <= t < T_S4 + 2.0:
        C.pressure(b, cam, pos(F9, t), pos(CEN, t), RED, fade(t, T_S4 + .8, T_S4 + 2.0))
    if T_S4 + 1.1 <= t < T_ATA:
        C.passline(b, cam, B_SALc[CEN], B_SAL[GK], t, T_S4 + 1.2, .6, YEL, 1.0, 9)
    if T_A1 + .1 <= t < T_A1 + 1.4:
        C.tether(b, cam, pos(CEN, t), pos(F9, t), YEL, fade(t, T_A1 + .1, T_A1 + 1.4))
    if T_A1 + 1.4 <= t < T_A2:
        C.arrow(b, cam, B_ATA[CEN], B_A1[CEN], YEL, ease((t - T_A1 - 1.4) / 1.0), fade(t, T_A1 + 1.4, T_A2))
    if T_PER + 1.4 <= t < T_P1:
        C.ring(b, cam, *pos("r_m1", t), 2.8, YEL, fade(t, T_PER + 1.4, T_P1))
    if T_P1 + .2 <= t < T_P1 + 1.4:
        C.pressure(b, cam, pos(I1, t), pos("r_m1", t), RED, fade(t, T_P1 + .2, T_P1 + 1.4))
    if T_P1 + 1.3 <= t < T_P2:
        C.arrow(b, cam, B_A1[CEN], B_P1[CEN], YEL, ease((t - T_P1 - 1.3) / .8), fade(t, T_P1 + 1.3, T_P2))
    if T_P2 + .3 <= t < T_DEF:
        C.arrow(b, cam, B_P1[CEN], B_P2[CEN], YEL, ease((t - T_P2 - .3) / 1.6), fade(t, T_P2 + .3, T_DEF))
    if T_D1 + .2 <= t < T_D2:
        C.tether(b, cam, pos(CEN, t), pos(F9, t), YEL, fade(t, T_D1 + .2, T_D2))
    if T_D2 + .4 <= t < T_D3:
        C.arrow(b, cam, B_D[CEN], B_D2[CEN], YEL, ease((t - T_D2 - .4) / 1.0), fade(t, T_D2 + .4, T_D3))
    if T_D3 + .2 <= t < T_REC:
        C.ring(b, cam, *pos(CEN, t), 3.2, YEL, fade(t, T_D3 + .2, T_REC))
    if T_REC + .8 <= t < T_REC2:
        C.passline(b, cam, B_D[CEN], B_D[PIV], t, T_REC + .9, .7, YEL, 1.0, 9)
    if T_REC2 + .7 <= t < T_NEC:
        C.arrow(b, cam, B_D[CEN], (-30, 74), YEL, ease((t - T_REC2 - .7) / 1.2), fade(t, T_REC2 + .7, T_NEC))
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
    cx, cz = pos(CEN, t)
    tg(T_ULT + .4, T_SAL, *pos(GK, t), "SOLO QUEDA EL PORTERO", h=6.0)
    tg(T_S1 + .9, T_S1B, cx, cz, "SE ABRE")
    tg(T_S1B + 1.4, T_S2, cx, cz, "CONDUCE Y ATRAE")
    tg(T_S2 + 1.3, T_S3, *pos(I1, t), "LIBRE: SE LA DA")
    tg(T_S3 + 1.3, T_S4, pos(LB, t)[0] + 5, pos(LB, t)[1], "SI NO, AL LATERAL", h=6.0)
    tg(T_S4 + 1.2, T_ATA, cx, cz, "SENCILLO", h=6.0)
    tg(T_A1 + .2, T_A1 + 1.4, cx, cz, "VIGILA")
    tg(T_A1 + 2.4, T_A2, *pos(CB2, t), "SUBE LA LÍNEA")
    tg(T_A2 + 1.4, T_PER, cx + 9, cz + 2, "CÓRNER: A REMATAR", h=3.5)
    tg(T_PER + 1.6, T_P1, *pos("r_m1", t), "¿LO PRESIONAN?")
    tg(T_P1 + 1.6, T_P2, cx, cz, "PRESIONADO: SALE", h=6.0)
    tg(T_P2 + 2.0, T_DEF, cx, cz, "SIN PRESIÓN: RETROCEDE", h=13.0)
    tg(T_D1 + 1.4, T_D2, cx, cz, "POR ARRIBA", h=9.0)
    tg(T_D2 + 1.4, T_D3, cx, cz, "CUBRE")
    tg(T_D3 + .4, T_REC, cx, cz, "HABLA", h=6.0)
    tg(T_REC + 1.6, T_REC2, *pos(PIV, t), "PRIMER PASE SEGURO")
    tg(T_REC2 + 1.0, T_NEC, cx, cz, "SI NO, DESPEJA", h=6.0)
    if t < T_NEC + .2: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_FASE + .2, "El central,", "¿qué hace?")
    if t < T_FASE + .2:
        C.question_top(b, t, 0.0, "", "", KICK, top=272)
    else:
        q = chap_q(t)
        if q: C.question_top(b, t, q[0], q[1], q[2], KICK, top=272)
    if T_FASE < t < T_NEC: C.rec_tag(b, "Recreación", y=470)
    C.factlist(b, t, T_MEN - .2, T_FIS, "MENTALIDAD", [("1", "Calma"), ("2", "Valentía para pedir el balón"), ("3", "Carácter para mandar")], y=560)
    C.factlist(b, t, T_FIS, T_TEC, "FÍSICO", [("1", "Fuerza en el choque"), ("2", "Velocidad en los primeros metros"), ("3", "Buen salto")], y=560)
    C.factlist(b, t, T_TEC, T_TAC, "TÉCNICA", [("1", "Pase corto y largo"), ("2", "Control orientado"), ("3", "Juego de cabeza"),
                                               ("4", "Entrada limpia")], y=560)
    C.factlist(b, t, T_TAC, END, "TÁCTICA", [("1", "Leer el pase antes de que salga"), ("2", "Colocarse entre delantero y portería"),
                                              ("3", "Saber cuándo salir y cuándo retroceder")], y=560)
    if T_NEC <= t < END: C.question_top(b, t, T_NEC, "Qué necesita", "un central", KICK, top=272)
    if t < END: C.caption(b, t, SUBS, size=52)
    if t >= END: C.endcard(b, t - END, "¿Qué pesa más:", "leer el juego o el físico?", "Las posiciones n.º 1 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_SAL - .2, T_ATA - .2, T_PER - .2, T_DEF - .2, T_REC - .2, T_NEC - .2, END - .1], hits=[T_P1 + 1.6])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "140-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
