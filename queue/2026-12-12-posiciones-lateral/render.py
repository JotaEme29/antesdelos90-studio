"""Las posiciones, explicadas · N.º 2: el lateral, fase a fase (≈ 1:40, vertical; voz clonada).
Formato de la serie (Miguel, 08-12): la primera frase es la posición y la pregunta, sin nombres de futbolistas; sencillo y por fases
(con balón, en ataque, al perder, en defensa, al recuperar) y lo que necesita (mentalidad, físico, técnica, táctica). Sin tarea.
Nuestro equipo (azul) defiende la portería de z=105 (abajo en pantalla) y ataca hacia z=0; el rival, en blanco. Cámara en espejo: nuestra banda
izquierda sale a la izquierda de la pantalla (el protagonista es el lateral izquierdo, lejos de la columna derecha, que no es zona segura).
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RIV = (236, 236, 236); GREY = C.GREY; RED = (240, 56, 56)
KICK = "LAS POSICIONES, EXPLICADAS · N.º 2"

# ---------------- GUION (idéntico, palabra a palabra, a voz.txt; números en letra)
SCRIPT = [
    "El lateral, ¿qué hace?",
    "Fase a fase.",
    "Juega en la banda, en la línea de defensa.",
    "Defiende su lado y también ataca por él.",
    "Con balón, se abre hacia la banda para que el central tenga un pase.",
    "Recibe perfilado, mirando hacia delante y hacia dentro.",
    "Si el extremo está libre, se la da.",
    "Si lo presionan contra la banda, juega sencillo: de vuelta al central o por dentro al pivote.",
    "En ataque, se compensa con su extremo.",
    "Si el extremo va por dentro, el lateral sube por fuera y da amplitud.",
    "Si el extremo se queda abierto, el lateral apoya por detrás o por dentro.",
    "Cuando llega arriba, levanta la cabeza antes de centrar.",
    "Y si su equipo ataca por la otra banda, suele quedarse más atrás para dar equilibrio.",
    "Al perder el balón, si está cerca, presiona al que recibe.",
    "Si no, vuelve corriendo en diagonal hacia su portería, mientras un compañero cubre su hueco.",
    "En defensa, frena al extremo rival.",
    "Normalmente, se perfila para llevarlo hacia fuera, lejos de la portería.",
    "En el uno contra uno no se lanza: espera y entra cuando el balón se separa del pie.",
    "Con el balón en la otra banda, se cierra hacia dentro, cerca del central.",
    "Y en los centros vigila al que llega por su espalda.",
    "Al recuperar, si su extremo va por dentro, sube por fuera para estirar al rival.",
    "Si no, da un apoyo seguro al que recupera.",
    "¿Qué necesita?",
    "Mentalidad: concentración aunque el balón esté lejos, generosidad para correr y carácter para no venirse abajo si lo regatean.",
    "Físico: repetir esfuerzos de área a área, velocidad y cambios de dirección.",
    "Técnica: centro, pase al pie, control orientado hacia delante y defensa del uno contra uno.",
    "Táctica: saber cuándo subir y cuándo quedarse, compensarse con el extremo y mantener la línea con los centrales.",
    "¿Un lateral es un defensa que ataca o un atacante que defiende?",
]
KEYS = ["lateral,", "Fase", "banda,", "ataca", "abre", "perfilado,", "libre,", "sencillo:", "compensa", "fuera", "amplitud.",
        "detrás", "cabeza", "equilibrio.", "presiona", "diagonal", "cubre", "frena", "fuera,", "espera", "cierra", "espalda.",
        "estirar", "apoyo", "defensa", "atacante"]
V = C.voice_clock(SCRIPT)
T = [V.at(" ".join(s.split()[:8])) for s in SCRIPT]
(T_HOOK, T_FASE, T_QUE, T_QUE2, T_SAL, T_S1, T_S2, T_S3, T_ATA, T_A1, T_A2, T_A3, T_A4, T_PER, T_P1, T_DEF, T_D1, T_D2, T_D3, T_D4,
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

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). LAT = nuestro lateral izquierdo (x negativa = izquierda de la pantalla)
LAT, CB1, CB2, GK, RB, PIV, I1, I2, W1, W2_, N9 = "Lateral", "b_cb1", "b_cb2", "b_gk", "b_rb", "b_piv", "b_i1", "b_i2", "b_w1", "b_w2", "b_9"
B0 = {GK: (0, 101), CB1: (-10, 93), CB2: (10, 93), LAT: (-26, 84), RB: (26, 84), PIV: (0, 82),
      I1: (-12, 71), I2: (12, 71), W1: (-23, 60), N9: (0, 56), W2_: (23, 60)}
RW = "r_w1"                                                          # el extremo rival de su banda
R0 = {"r_9": (-6, 76), "r_10": (6, 74), "r_m1": (-13, 66), "r_m2": (13, 66), RW: (-21, 70), "r_w2": (23, 72),
      "r_p": (0, 60), "r_c1": (-8, 46), "r_c2": (8, 46), "r_l": (-24, 50), "r_r": (24, 50)}
# con balón: salida
B_SAL = sh(B0, **{CB1: (-14, 95), CB2: (14, 95), LAT: (-30, 86), W1: (-27, 64), PIV: (-3, 84), I1: (-13, 72)})
R_S3 = sh(R0, **{RW: (-27, 80), "r_9": (-9, 84)})                      # el extremo rival lo encierra contra la banda
# en ataque
B_ATA = {GK: (0, 100), CB1: (-9, 66), CB2: (9, 66), LAT: (-28, 46), RB: (26, 52), PIV: (0, 54), I1: (-12, 38), I2: (12, 38),
         W1: (-26, 24), N9: (0, 16), W2_: (24, 22)}
R_ATA = {"r_9": (-5, 56), "r_10": (7, 44), "r_m1": (-12, 32), "r_m2": (12, 32), RW: (-22, 36), "r_w2": (24, 34),
         "r_p": (0, 26), "r_c1": (-7, 10), "r_c2": (7, 10), "r_l": (-20, 14), "r_r": (22, 13)}
B_A1 = sh(B_ATA, **{W1: (-13, 22), LAT: (-31, 22), I1: (-10, 34)})          # extremo por dentro → lateral por fuera
R_A1 = sh(R_ATA, **{"r_l": (-18, 14)})
B_A2 = sh(B_ATA, **{W1: (-30, 20), LAT: (-20, 33), I1: (-9, 32)})           # extremo abierto → apoya por detrás / por dentro
R_A2 = sh(R_ATA, **{"r_l": (-26, 15)})
B_A3 = sh(B_A1, **{LAT: (-30, 9), N9: (2, 7), I2: (9, 12), W1: (-9, 12)})   # llega arriba: levanta la cabeza y centra
R_A3 = sh(R_A1, **{"r_l": (-25, 9), "r_c1": (-5, 6), "r_c2": (5, 5)})
B_A4 = sh(B_ATA, **{LAT: (-24, 54), RB: (30, 22), W2_: (18, 16), I2: (14, 30)})   # ataca la otra banda: se queda
R_A4 = sh(R_ATA, **{"r_r": (26, 18), "r_w2": (27, 30)})
# al perder el balón
B_P0 = sh(B_ATA, **{LAT: (-27, 32), W1: (-24, 18)})
R_P0 = sh(R_ATA, **{RW: (-21, 30)})
B_PE = sh(B_P0, **{LAT: (-24, 29)})                                    # cerca: presiona al que recibe
B_P1a = sh(B_ATA, **{LAT: (-31, 14), W1: (-14, 16)})                   # arriba y lejos
R_P1a = sh(R_ATA, **{RW: (-24, 40)})
B_P1 = sh(B_P1a, **{LAT: (-13, 70), CB1: (-23, 61), CB2: (-2, 66), PIV: (-6, 52)})   # vuelve en diagonal; el central cubre
R_P1 = sh(R_P1a, **{RW: (-26, 56)})
# en defensa (el rival ataca hacia arriba)
B_D = {GK: (0, 101), CB1: (-8, 91), CB2: (8, 91), LAT: (-20, 86), RB: (22, 88), PIV: (-2, 80), I1: (-12, 74), I2: (10, 74),
       W1: (-22, 66), N9: (0, 60), W2_: (20, 66)}
R_D = {"r_9": (-3, 88), "r_10": (6, 78), "r_m1": (-10, 68), "r_m2": (10, 66), RW: (-19, 76), "r_w2": (26, 72),
       "r_p": (0, 58), "r_c1": (-8, 44), "r_c2": (8, 44), "r_l": (-26, 60), "r_r": (26, 56)}
B_D1 = sh(B_D, **{LAT: (-24, 85)})
R_D1 = sh(R_D, **{RW: (-28, 80)})                                      # lo lleva hacia fuera
B_D3 = sh(B_D, **{LAT: (-14, 90), CB1: (-5, 92), CB2: (9, 92), RB: (24, 88), W1: (-18, 70), I1: (-6, 76), PIV: (6, 80), I2: (14, 76)})
R_D3 = sh(R_D, **{RW: (-25, 80), "r_w2": (28, 86), "r_m2": (16, 72)})
R_D4 = sh(R_D3, **{RW: (-13, 99)})                                     # entra por su espalda
B_D4 = sh(B_D3, **{LAT: (-12, 96)})
# al recuperar
B_R0 = sh(B_D4, **{CB1: (-6, 94)})
B_R1 = sh(B_R0, **{W1: (-12, 64), LAT: (-31, 60)})                      # extremo por dentro → sube por fuera
B_R2 = sh(B_R0, **{LAT: (-22, 88), W1: (-29, 70)})                     # si no, apoyo seguro
F = [
    (0.0,            R0, B0),
    (T_SAL + .2,     R0, B0),
    (T_SAL + 1.4,    R0, B_SAL),
    (T_S3 + .1,      R0, B_SAL),
    (T_S3 + 1.2,     R_S3, B_SAL),
    (T_ATA - .1,     R_S3, B_SAL),
    (T_ATA + 1.6,    R_ATA, B_ATA),
    (T_A1 + .2,      R_ATA, B_ATA),
    (T_A1 + 2.2,     R_A1, B_A1),
    (T_A2 + .1,      R_A1, B_A1),
    (T_A2 + 1.8,     R_A2, B_A2),
    (T_A3 - .1,      R_A2, B_A2),
    (T_A3 + 1.4,     R_A3, B_A3),
    (T_A4 - .1,      R_A3, B_A3),
    (T_A4 + 1.8,     R_A4, B_A4),
    (T_PER - .1,     R_A4, B_A4),
    (T_PER + 1.2,    R_P0, B_P0),
    (T_PER + 1.6,    R_P0, B_P0),
    (T_PER + 2.6,    R_P0, B_PE),
    (T_P1 - .1,      R_P0, B_PE),
    (T_P1 + .05,     R_P1a, B_P1a),                                    # corte: otro caso, el lateral está arriba y lejos
    (T_P1 + .7,      R_P1a, B_P1a),
    (T_P1 + 3.2,     R_P1, B_P1),
    (T_DEF - .1,     R_P1, B_P1),
    (T_DEF + 1.4,    R_D, B_D),
    (T_D1 + .2,      R_D, B_D),
    (T_D1 + 2.0,     R_D1, B_D1),
    (T_D3 - .1,      R_D1, B_D1),
    (T_D3 + 1.8,     R_D3, B_D3),
    (T_D4 + .2,      R_D3, B_D3),
    (T_D4 + 1.8,     R_D4, B_D4),
    (T_REC + .2,     R_D4, B_R0),
    (T_REC + 2.4,    R_D4, B_R1),
    (T_REC2 - .1,    R_D4, B_R1),
    (T_REC2 + 1.4,   R_D4, B_R2),
]
BALL = [(0.0, GK), (T_SAL + .4, GK), (T_SAL + 1.0, CB1), (T_S1 - .1, CB1), (T_S1 + .6, LAT), (T_S2 + .4, LAT), (T_S2 + 1.1, W1),
        (T_S2 + 1.9, W1), (T_S2 + 2.5, LAT), (T_S3 + 1.6, LAT), (T_S3 + 2.3, CB1), (T_S3 + 3.0, CB1), (T_ATA, CB1), (T_ATA + 1.5, I1),
        (T_A1 + 1.0, I1), (T_A1 + 2.2, LAT), (T_A2 + .2, LAT), (T_A2 + .8, I1), (T_A2 + 1.6, W1), (T_A3 - .1, W1), (T_A3 + 1.2, LAT),
        (T_A3 + 2.2, LAT), (T_A3 + 2.9, N9), (T_A4 - .1, N9), (T_A4 + 1.6, RB), (T_PER - .1, RB),
        (T_PER + .6, "r_m1"), (T_PER + 1.3, RW), (T_P1 - .1, RW), (T_P1 + .05, "r_m1"), (T_P1 + .8, "r_m1"), (T_P1 + 1.5, RW),
        (T_DEF - .1, RW), (T_DEF + .05, RW), (T_D3 + .2, RW), (T_D3 + 1.4, "r_w2"), (T_D4 + .4, "r_w2"), (T_D4 + 1.4, (-8, 95)),
        (T_D4 + 1.8, CB1), (T_REC + 2.0, CB1), (T_REC + 2.8, LAT), (T_REC2 - .1, LAT), (T_REC2 + .05, CB1), (T_REC2 + 1.5, CB1),
        (T_REC2 + 2.1, LAT)]
COLOR = [(0.0, T_QUE2, {LAT}),
         (T_QUE2, T_SAL, {LAT, W1}),
         (T_SAL, T_S2, {LAT, CB1, GK}),
         (T_S2, T_S3, {LAT, W1}),
         (T_S3, T_ATA, {LAT, RW, CB1, PIV}),
         (T_ATA, T_A3, {LAT, W1, "r_l"}),
         (T_A3, T_A4, {LAT, W1, N9}),
         (T_A4, T_PER, {LAT, RB, RW}),
         (T_PER, T_P1, {LAT, RW, "r_m1"}),
         (T_P1, T_DEF, {LAT, RW, CB1}),
         (T_DEF, T_D3, {LAT, RW}),
         (T_D3, T_D4, {LAT, CB1, "r_w2"}),
         (T_D4, T_REC, {LAT, RW, "r_w2"}),
         (T_REC, T_NEC, {LAT, W1, CB1})]
NAMES = []

HOOK = dict(el=62, d=112, tx=12, tz=72, az=180, cy=800)
CLOSE = dict(el=64, d=94, tx=14, tz=80, az=180, cy=820)
ATAC = dict(el=62, d=108, tx=10, tz=22, az=180, cy=820)
SALC = dict(el=64, d=96, tx=14, tz=72, az=180, cy=820)
PERC1 = dict(el=62, d=108, tx=10, tz=24, az=180, cy=820)
LOW3D = dict(el=44, d=84, tx=14, tz=4, az=172, cy=900)
WIDE = dict(el=62, d=118, tx=4, tz=38, az=180, cy=820)
PERC = dict(el=62, d=112, tx=10, tz=52, az=180, cy=820)
DEFC = dict(el=64, d=98, tx=10, tz=82, az=180, cy=820)
RECC = dict(el=62, d=110, tx=12, tz=76, az=180, cy=820)
CAMK = [
    (0.0,           HOOK), (T_QUE - .1, HOOK), (T_QUE + 1.0, CLOSE),
    (T_SAL - .1,    CLOSE), (T_SAL + 1.0, SALC), (T_ATA - .1, SALC), (T_ATA + 1.6, ATAC), (T_A3 - .1, ATAC), (T_A3 + 1.2, LOW3D),     # el único momento en 3D: levanta la cabeza
    (T_A4 - .1,     LOW3D), (T_A4 + 1.2, WIDE), (T_PER - .1, WIDE), (T_PER + 1.0, PERC1), (T_P1 + .6, PERC1), (T_P1 + 2.6, PERC),
    (T_DEF - .1,    PERC), (T_DEF + 1.2, DEFC), (T_REC - .1, DEFC), (T_REC + 1.2, RECC),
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
    for t0, t1, l1, l2 in ((T_FASE + .2, T_SAL, "Qué es", "el lateral"), (T_SAL, T_ATA, "Con balón", "se abre y recibe"),
                           (T_ATA, T_PER, "En ataque", "se compensa con el extremo"), (T_PER, T_DEF, "Al perder el balón", "presiona o vuelve"),
                           (T_DEF, T_REC, "En defensa", "frena al extremo rival"), (T_REC, T_NEC, "Al recuperar", "estira o da apoyo")):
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
        C.tether(b, cam, pos(LAT, t), pos(W1, t), YEL, fade(t, T_QUE2 + .2, T_SAL))
    if T_SAL + .1 <= t < T_S1:
        C.arrow(b, cam, B0[LAT], B_SAL[LAT], YEL, ease((t - T_SAL - .1) / 1.2), fade(t, T_SAL + .1, T_S1))
    if T_S2 + .3 <= t < T_S3:
        C.passline(b, cam, B_SAL[LAT], B_SAL[W1], t, T_S2 + .4, .7, YEL, 1.0, 9)
    if T_S3 + .9 <= t < T_S3 + 2.0:
        C.pressure(b, cam, pos(RW, t), pos(LAT, t), RED, fade(t, T_S3 + .9, T_S3 + 2.0))
    if T_S3 + 1.5 <= t < T_ATA:
        C.passline(b, cam, B_SAL[LAT], B_SAL[CB1], t, T_S3 + 1.6, .7, YEL, 1.0, 9)
    if T_A1 + .2 <= t < T_A2:
        C.arrow(b, cam, B_ATA[LAT], B_A1[LAT], YEL, ease((t - T_A1 - .3) / 1.8), fade(t, T_A1 + .2, T_A2))
    if T_A2 + .1 <= t < T_A3:
        C.arrow(b, cam, B_A1[LAT], B_A2[LAT], YEL, ease((t - T_A2 - .2) / 1.5), fade(t, T_A2 + .1, T_A3))
    if T_A3 + 2.1 <= t < T_A4:
        C.passline(b, cam, B_A3[LAT], B_A3[N9], t, T_A3 + 2.2, .7, YEL, 1.0, 9)
    if T_A4 + .3 <= t < T_PER:
        C.tether(b, cam, pos(LAT, t), pos(RW, t), YEL, fade(t, T_A4 + .3, T_PER))
    if T_PER + 1.6 <= t < T_P1:
        C.pressure(b, cam, pos(LAT, t), pos(RW, t), RED, fade(t, T_PER + 1.6, T_P1))
    if T_P1 + .7 <= t < T_DEF:
        C.arrow(b, cam, B_P1a[LAT], B_P1[LAT], YEL, ease((t - T_P1 - .7) / 2.4), fade(t, T_P1 + .7, T_DEF))
    if T_D1 + .2 <= t < T_D2:
        C.arrow(b, cam, R_D[RW], R_D1[RW], YEL, ease((t - T_D1 - .2) / 1.6), fade(t, T_D1 + .2, T_D2))
    if T_D2 + .2 <= t < T_D3:
        C.ring(b, cam, *pos(LAT, t), 3.2, YEL, fade(t, T_D2 + .2, T_D3))
    if T_D3 + .2 <= t < T_D4:
        C.arrow(b, cam, B_D1[LAT], B_D3[LAT], YEL, ease((t - T_D3 - .2) / 1.6), fade(t, T_D3 + .2, T_D4))
    if T_D4 + .4 <= t < T_REC:
        C.tether(b, cam, pos(LAT, t), pos(RW, t), YEL, fade(t, T_D4 + .4, T_REC))
    if T_REC + .3 <= t < T_REC2:
        C.arrow(b, cam, B_R0[LAT], B_R1[LAT], YEL, ease((t - T_REC - .3) / 2.0), fade(t, T_REC + .3, T_REC2))
    if T_REC2 + 1.4 <= t < T_NEC:
        C.passline(b, cam, B_R2[CB1], B_R2[LAT], t, T_REC2 + 1.5, .6, YEL, 1.0, 9)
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
    lx, lz = pos(LAT, t)
    tg(T_QUE + .2, T_QUE2, lx, lz, "LA BANDA ES SUYA", h=6.0)
    tg(T_SAL + 1.2, T_S1, lx, lz, "SE ABRE")
    tg(T_S1 + .6, T_S2, lx, lz, "PERFILADO", h=6.0)
    tg(T_S2 + 1.1, T_S3, *pos(W1, t), "LIBRE: SE LA DA")
    tg(T_S3 + 2.2, T_ATA, lx, lz, "SENCILLO", h=6.0)
    tg(T_A1 + 2.2, T_A2, lx + 7, lz, "AMPLITUD", h=6.0)
    tg(T_A2 + 1.6, T_A3, lx + 7, lz, "APOYO POR DENTRO", h=6.0)
    tg(T_A3 + 1.2, T_A3 + 2.2, lx + 7, lz, "CABEZA ARRIBA", h=6.0)
    tg(T_A4 + 1.6, T_PER, lx + 7, lz, "EQUILIBRIO", h=6.0)
    tg(T_PER + 2.4, T_P1, lx, lz, "CERCA: PRESIONA", h=6.0)
    tg(T_P1 + 2.8, T_DEF, *pos(CB1, t), "EL CENTRAL CUBRE", h=6.0)
    tg(T_D1 + 1.8, T_D2, lx + 9, lz + 5, "HACIA FUERA", h=2.0)
    tg(T_D2 + .4, T_D3, lx + 8, lz + 5, "ESPERA", h=2.0)
    tg(T_D3 + 1.8, T_D4, lx, lz, "SE CIERRA", h=6.0)
    tg(T_D4 + 1.6, T_REC, *pos(RW, t), "SU ESPALDA", h=6.0)
    tg(T_REC + 2.2, T_REC2, lx + 7, lz, "ESTIRA AL RIVAL", h=6.0)
    tg(T_REC2 + 1.8, T_NEC, lx, lz, "APOYO SEGURO", h=6.0)
    if t < T_NEC + .2: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_FASE + .2, "El lateral,", "¿qué hace?")
    if t < T_FASE + .2:
        C.question_top(b, t, 0.0, "", "", KICK, top=272)
    else:
        q = chap_q(t)
        if q: C.question_top(b, t, q[0], q[1], q[2], KICK, top=272)
    if T_FASE < t < T_NEC: C.rec_tag(b, "Recreación", y=470)
    C.factlist(b, t, T_MEN - .2, T_FIS, "MENTALIDAD", [("1", "Concentración con el balón lejos"), ("2", "Generosidad para correr"),
                                                       ("3", "Carácter si lo regatean")], y=560)
    C.factlist(b, t, T_FIS, T_TEC, "FÍSICO", [("1", "Repetir esfuerzos de área a área"), ("2", "Velocidad"), ("3", "Cambios de dirección")], y=560)
    C.factlist(b, t, T_TEC, T_TAC, "TÉCNICA", [("1", "Centro"), ("2", "Pase al pie"), ("3", "Control orientado hacia delante"),
                                               ("4", "Defensa del uno contra uno")], y=560)
    C.factlist(b, t, T_TAC, END, "TÁCTICA", [("1", "Cuándo subir y cuándo quedarse"), ("2", "Compensarse con el extremo"),
                                              ("3", "Mantener la línea con los centrales")], y=560)
    if T_NEC <= t < END: C.question_top(b, t, T_NEC, "Qué necesita", "un lateral", KICK, top=272)
    if t < END: C.caption(b, t, SUBS, size=52)
    if t >= END: C.endcard(b, t - END, "¿Defensa que ataca", "o atacante que defiende?", "Las posiciones n.º 2 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_SAL - .2, T_ATA - .2, T_PER - .2, T_DEF - .2, T_REC - .2, T_NEC - .2, END - .1], hits=[T_S3 + 1.0])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "443-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
