"""Las posiciones, explicadas · N.º 2: guía completa del lateral (≈ 2:15, vertical; voz clonada).
Qué es · tres tipos (ofensivo: Marcelo; por dentro: Cancelo con Guardiola; carrilero: Hakimi en el Inter de Conte) y la regla
de equilibrio · en ataque, tres referencias (su extremo, el extremo rival, el área) · en defensa (cerrar su banda, bascular,
segundo palo) · capacidades · cómo se entrena (pasillo de banda; uno contra uno) · qué mirar como padre.
Modelo: queue/2026-12-07-guia-pivote. Fuentes en meta.json. Nuestro equipo (azul) defiende la portería de arriba (z=105)
y ataca hacia abajo; el rival, en blanco. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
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
    "Marcelo ganó veinticinco títulos con el Madrid jugando de lateral.",
    "Y no solo defendía: te lo explico entero.",
    "El lateral es el defensa que juega por la banda, al lado de los centrales.",
    "Defiende su banda y, con balón, ayuda a dar anchura al equipo.",
    "Hay tres tipos.",
    "El ofensivo, como Marcelo: sube por fuera y llega hasta el área rival.",
    "El que juega por dentro, como Cancelo con Guardiola: con balón, se mete al lado del pivote.",
    "Y el carrilero, como Hakimi en el Inter de Conte: con tres centrales detrás, la banda entera es suya.",
    "Y una regla: si un lateral sube, casi siempre el otro se queda con los centrales.",
    "En ataque tiene tres referencias.",
    "Uno: su extremo.",
    "Si el extremo se abre, el lateral va por dentro; si el extremo entra, el lateral da la anchura.",
    "Dos: el extremo rival; si el lateral sube y nadie lo vigila, la contra llega por su espalda.",
    "Tres: el área; llega para dar el último pase, mejor atrás que un centro al aire.",
    "En defensa tiene tres tareas.",
    "Cerrar su banda: de perfil, para llevar al extremo hacia fuera.",
    "Bascular: si el balón está en la otra banda, se cierra con los centrales.",
    "Y el segundo palo: en los centros del otro lado, vigila al que entra por detrás.",
    "¿Qué necesita?",
    "Velocidad y resistencia para subir y volver, defender uno contra uno, buen centro, perfilarse bien y saber cuándo subir.",
    "Cómo se entrena: pasillo de banda, lateral y extremo contra un defensor, con un delantero nuestro en el área.",
    "Si el extremo se abre, el lateral entra por dentro; si el extremo entra, el lateral dobla por fuera.",
    "Punto si el pase llega al delantero.",
    "Si los dos acaban por el mismo carril, el punto no vale.",
    "Después, uno contra uno en la banda: el extremo rival sale con balón y el lateral lo lleva hacia fuera.",
    "Si le gana por dentro, punto doble para el atacante; si el lateral roba o lo saca por la banda, punto para él.",
    "Corrijo: ¿de perfil y hacia fuera?",
    "Padre: no mires solo si sube; mira si vuelve a tiempo y cuántas veces le ganan por dentro.",
    "¿Tu lateral sube o se queda?",
]
KEYS = ["veinticinco", "lateral.", "banda,", "anchura", "ofensivo,", "dentro,", "carrilero,", "regla:", "extremo.", "abre,",
        "anchura.", "rival;", "espalda.", "área;", "atrás", "Cerrar", "perfil,", "fuera.", "Bascular:", "palo:", "pasillo",
        "dobla", "Punto", "carril,", "uno", "doble", "perfil", "vuelve", "dentro."]
V = C.voice_clock(SCRIPT)
T = [V.at(" ".join(s.split()[:8])) for s in SCRIPT]
(T_HOOK, T_DOS, T_QUE, T_ANC, T_TIP, T_OFE, T_DEN, T_CAR, T_REG, T_ATA, T_A1, T_A1B, T_A2, T_A3, T_DEF, T_D1, T_D2, T_D3,
 T_NEC, T_CAP, T_R1, T_R2, T_R3, T_R4, T_S1, T_S2, T_COR, T_PAD, T_PREG) = T
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        clen = len(" ".join(V.sw[j] for j in cur))
        if w[-1:] in ".?!:;" and len(cur) >= 4 or i == len(V.sw) - 1 or (w[-1:] in ".?!" and cur) or (w[-1:] == "," and clen > 26) or clen > 38:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_DOS - .1 <= c[0] < T_PREG - .2 and not (T_CAP - .1 <= c[0] < T_R1 - .1) and not (T_PAD - .1 <= c[0])]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105)
LAT, PIV, CB1, CB2, RB, I1, I2, W1, W2_, N9 = "Lateral", "b_piv", "b_cb1", "b_cb2", "b_rb", "b_i1", "b_i2", "Extremo", "b_w2", "b_9"
B0 = {"b_gk": (0, 101), CB1: (-10, 93), CB2: (10, 93), LAT: (-26, 84), RB: (26, 84), PIV: (0, 82),
      I1: (-12, 71), I2: (12, 71), W1: (-23, 60), N9: (0, 56), W2_: (23, 60)}
RW = "r_w1"                                                               # el extremo rival de nuestra banda
R0 = {"r_9": (-6, 88), "r_10": (6, 88), "r_m1": (-13, 77), "r_m2": (13, 77), RW: (-23, 82), "r_w2": (23, 82),
      "r_p": (0, 68), "r_c1": (-8, 56), "r_c2": (8, 56), "r_l": (-24, 60), "r_r": (24, 60)}
# qué es
B_ANC = sh(B0, **{LAT: (-31, 72), W1: (-18, 58)})
# tipos
B_OFE = sh(B0, **{LAT: (-30, 46), W1: (-16, 50), I1: (-12, 64)})
B_DEN = sh(B0, **{LAT: (-8, 81), PIV: (2, 82), W1: (-30, 58), CB1: (-13, 93)})
B_CAR = sh(B0, **{CB1: (-14, 93), CB2: (14, 93), PIV: (0, 94), I1: (-7, 78), I2: (7, 78), LAT: (-31, 66), RB: (31, 64),
                  W1: (-16, 56), W2_: (16, 56)})
B_REG = sh(B0, **{LAT: (-29, 58), W1: (-17, 52), RB: (21, 91), CB1: (-7, 92), CB2: (8, 93)})
# ataque
B_A1a = sh(B0, **{W1: (-31, 58), LAT: (-17, 68)})                       # el extremo se abre: el lateral por dentro
B_A1b = sh(B0, **{W1: (-17, 56), LAT: (-31, 64)})                       # el extremo entra: el lateral da la anchura
B_A2 = sh(B0, **{LAT: (-30, 54), W1: (-18, 50), I1: (-12, 62)})
B_A3 = {"b_gk": (0, 100), CB1: (-10, 60), CB2: (10, 60), RB: (22, 46), PIV: (0, 44), LAT: (-26, 19), I1: (-6, 21),
        I2: (10, 26), W1: (-13, 9), N9: (2, 8), W2_: (19, 12)}
R_A3 = sh(R0, **{"r_c1": (-5, 7), "r_c2": (6, 7), "r_l": (-19, 12), "r_r": (16, 10), "r_p": (0, 17), "r_m1": (-11, 27),
                 "r_m2": (10, 29), "r_9": (-4, 42), "r_10": (6, 44), RW: (-24, 36), "r_w2": (22, 38)})
# defensa: el rival ataca hacia nuestra portería (arriba)
R_D1 = {"r_9": (-6, 82), "r_10": (6, 80), "r_m1": (-12, 64), "r_m2": (12, 62), RW: (-26, 70), "r_w2": (24, 68),
        "r_p": (0, 56), "r_c1": (-8, 40), "r_c2": (8, 40), "r_l": (-28, 52), "r_r": (26, 50)}
B_D1 = {"b_gk": (0, 101), CB1: (-9, 88), CB2: (9, 88), LAT: (-23, 77), RB: (24, 84), PIV: (0, 78),
        I1: (-12, 72), I2: (10, 70), W1: (-22, 62), N9: (0, 56), W2_: (22, 62)}
R_D1b = sh(R_D1, **{RW: (-31, 80)})
R_D2 = sh(R_D1, **{RW: (-24, 74), "r_w2": (26, 72)})
B_D2 = sh(B_D1, **{CB1: (-3, 88), CB2: (10, 88), RB: (23, 80), LAT: (-15, 88), PIV: (6, 78), I1: (-4, 72), I2: (14, 70),
                   W1: (-14, 64), W2_: (22, 66)})
R_D3a = sh(R_D2, **{"r_w2": (28, 95), RW: (-20, 86), "r_9": (-2, 92), "r_10": (7, 91), "r_m1": (-10, 80), "r_m2": (12, 80)})
R_D3 = sh(R_D3a, **{RW: (-12, 97)})
B_D3 = sh(B_D2, **{LAT: (-14, 96), CB1: (-3, 96), CB2: (7, 95), RB: (25, 92), PIV: (4, 84), "b_gk": (0, 103)})
F = [
    (0.0,            R0, B0),
    (T_ANC + .3,     R0, B0),
    (T_ANC + 1.5,    R0, B_ANC),
    (T_OFE + .2,     R0, B_ANC),
    (T_OFE + 2.4,    R0, B_OFE),
    (T_DEN - .1,     R0, B_OFE),
    (T_DEN + 1.4,    R0, B0),
    (T_DEN + 2.6,    R0, B_DEN),
    (T_CAR - .1,     R0, B_DEN),
    (T_CAR + 1.5,    R0, B_CAR),
    (T_REG - .1,     R0, B_CAR),
    (T_REG + 1.6,    R0, B_REG),
    (T_ATA - .1,     R0, B_REG),
    (T_ATA + .9,     R0, B0),
    (T_A1B + .1,     R0, B0),
    (T_A1B + 1.3,    R0, B_A1a),
    (T_A1B + 2.8,    R0, B_A1a),
    (T_A1B + 4.0,    R0, B_A1b),
    (T_A2 + .1,      R0, B_A1b),
    (T_A2 + 1.4,     R0, B_A2),
    (T_A3 - .1,      R0, B_A2),
    (T_A3 + 1.6,     R_A3, B_A3),
    (T_DEF - .1,     R_A3, B_A3),
    (T_DEF + 1.2,    R_D1, B_D1),
    (T_D1 + .6,      R_D1, B_D1),
    (T_D1 + 2.2,     R_D1b, B_D1),
    (T_D2 - .1,      R_D1b, B_D1),
    (T_D2 + 1.6,     R_D2, B_D2),
    (T_D3 - .1,      R_D2, B_D2),
    (T_D3 + 1.0,     R_D3a, B_D3),
    (T_D3 + 2.6,     R_D3, B_D3),
]
BALL = [(0.0, CB1), (T_ANC + .4, CB1), (T_ANC + 1.4, LAT), (T_OFE + .2, LAT), (T_DEN - .1, LAT), (T_DEN + .5, CB1),
        (T_DEN + 2.4, CB1), (T_DEN + 3.0, LAT), (T_CAR + .6, LAT), (T_REG + 2.0, LAT), (T_ATA + .2, LAT), (T_ATA + .8, CB1),
        (T_A1B + 1.3, CB1), (T_A1B + 1.9, LAT), (T_A1B + 2.6, LAT), (T_A1B + 3.4, CB1), (T_A1B + 4.0, CB1), (T_A1B + 4.6, LAT),
        (T_A3 - .1, LAT), (T_A3 + 1.8, LAT), (T_A3 + 2.4, I1), (T_DEF - .1, I1), (T_DEF + .5, RW), (T_D2 + .2, RW),
        (T_D2 + 1.0, "r_w2"), (T_D3 + 1.6, "r_w2"), (T_D3 + 2.4, (-11, 97))]
COLOR = [(0.0, T_QUE, {LAT}),
         (T_QUE, T_TIP, {LAT, CB1, CB2, W1}),
         (T_TIP, T_CAR, {LAT, W1}),
         (T_CAR, T_REG, {LAT, RB, CB1, CB2, PIV}),
         (T_REG, T_ATA, {LAT, RB, CB1, CB2}),
         (T_ATA, T_A2, {LAT, W1}),
         (T_A2, T_A3, {LAT, W1, RW}),
         (T_A3, T_DEF, {LAT, I1, N9, W1}),
         (T_DEF, T_D2, {LAT, RW, CB1}),
         (T_D2, T_D3, {LAT, CB1, CB2, "r_w2"}),
         (T_D3, T_NEC, {LAT, CB1, RW, "r_w2"})]
NAMES = [(T_DOS + .2, T_ANC + 1.2, {LAT}), (T_A1, T_A2, {W1})]

# ---------------- TAREAS
# 1) pasillo de banda junto a la portería de abajo: lateral y extremo contra un defensor, delantero en el área
DL, DE, DD, D9 = "Lateral ", "Extremo ", "d_def", "d_9"
P0 = {DL: (-24, 37), DE: (-28, 28), DD: (-22, 21), D9: (-6, 8)}
P_A = sh(P0, **{DE: (-32, 27)})                                    # el extremo se abre
P_B = sh(P_A, **{DL: (-17, 27), DD: (-19, 22)})                    # el lateral entra por dentro
P_C1 = sh(P_B, **{DE: (-19, 21), DL: (-31, 25), DD: (-21, 18)})       # el lateral sale por fuera...
P_C = sh(P_B, **{DE: (-19, 17), DL: (-32, 14), DD: (-25, 12)})       # ...y dobla pegado a la línea     # el extremo entra, el lateral dobla por fuera
# 2) uno contra uno en la banda, cerca de nuestra portería
UL, UE = "Lateral  ", "u_ext"
U0 = {UL: (-24, 86), UE: (-24, 63)}
U_A = sh(U0, **{UL: (-21, 76), UE: (-25, 68)})                     # se acerca de perfil, por dentro
U_B = sh(U_A, **{UL: (-27, 83), UE: (-31, 81)})                    # le lleva hacia fuera
FD = [
    (0.0,          {**P0, **U0}),
    (T_R2 + .2,    {**P0, **U0}),
    (T_R2 + 1.0,   {**P_A, **U0}),
    (T_R2 + 2.4,   {**P_B, **U0}),
    (T_R2 + 3.2,   {**P_B, **U0}),
    (T_R2 + 3.9,   {**P_C1, **U0}),
    (T_R2 + 4.8,   {**P_C, **U0}),
    (T_S1 + 1.6,   {**P_C, **U0}),
    (T_S1 + 3.0,   {**P_C, **U_A}),
    (T_S1 + 4.6,   {**P_C, **U_B}),
]
DBALL = [(0.0, DL), (T_R2 + 2.6, DL), (T_R2 + 3.2, DE), (T_R2 + 4.4, DE), (T_R3 - .1, DL), (T_R3 + .5, DL), (T_R3 + 1.1, D9)]
UBALL = [(0.0, UE)]
DA = {DL, DE, D9, UL}
PAS_ON = (T_R1, T_S1 - .1)
DCOLOR = [(T_R1, T_S1, {DL, DE, DD, D9}),
          (T_S1, 9e9, {UL, UE})]
DNAMES = [(T_R1 + .5, T_R2 + 1.0, {DL, DE}), (T_R2 + 1.0, T_R3, {DE}), (T_S1 + .5, T_S2, {UL})]

HOOK = dict(el=62, d=112, tx=24, tz=66, az=180, cy=800)
CLOSE = dict(el=64, d=92, tx=22, tz=76, az=180, cy=820)
WIDE = dict(el=62, d=112, tx=20, tz=70, az=180, cy=820)
LOW3D = dict(el=44, d=80, tx=18, tz=84, az=170, cy=900)
ATT = dict(el=62, d=100, tx=16, tz=16, az=180, cy=820)
DEFC = dict(el=64, d=96, tx=18, tz=80, az=180, cy=820)
BOX = dict(el=64, d=92, tx=8, tz=88, az=180, cy=820)
PAS = dict(el=68, d=80, tx=24, tz=22, az=180, cy=840)
UNO = dict(el=68, d=70, tx=24, tz=76, az=180, cy=840)
OFEC = dict(el=62, d=112, tx=20, tz=48, az=180, cy=820)
REGC = dict(el=62, d=122, tx=2, tz=74, az=180, cy=820)
CAMK = [
    (0.0,           HOOK), (T_QUE - .1, HOOK), (T_QUE + 1.0, CLOSE),
    (T_OFE - .1,    CLOSE), (T_OFE + 1.4, OFEC), (T_DEN - .1, OFEC), (T_DEN + 1.2, LOW3D),   # el único momento en 3D: el lateral por dentro
    (T_CAR - .1,    LOW3D), (T_CAR + 1.0, WIDE), (T_REG + .2, WIDE), (T_REG + 1.4, REGC), (T_ATA - .1, REGC), (T_ATA + .9, WIDE),
    (T_A3 + .2,     WIDE), (T_A3 + 1.6, ATT), (T_DEF - .1, ATT), (T_DEF + 1.2, DEFC),
    (T_D3 - .1,     DEFC), (T_D3 + 1.0, BOX), (T_NEC - .1, BOX), (T_NEC + .8, WIDE),
    (T_R1 + .2,     WIDE), (T_R1 + 1.4, PAS), (T_S1 - .1, PAS), (T_S1 + 1.0, UNO),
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
    for t0, t1, l1, l2 in ((T_DOS + .2, T_TIP, "Qué es", "el lateral"), (T_TIP, T_ATA, "Tres tipos", "y una regla"),
                           (T_ATA, T_DEF, "En ataque", "tres referencias"), (T_DEF, T_NEC, "En defensa", "tres tareas")):
        if t0 <= t < t1: return t0, l1, l2
    return None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END))
    _P = cam.P; cam.P = lambda x, z, y=0.0: _P(-x, z, y)           # espejo: nuestra banda izquierda sale a la izquierda de la pantalla
    C.pitch(b, cam)
    match_a = 1 - ease((t - T_R1 - .2) / .6)
    if T_NEC - .2 < t < T_R1: match_a *= .35
    pas_a = ease((t - T_R1 - .6) / .6) * (1 - ease((t - T_S1 + .1) / .4))
    uno_a = ease((t - T_S1 + .1) / .6)
    # --- PARTIDO: un dibujo cada vez
    if T_QUE + .5 <= t < T_ANC:
        C.ring(b, cam, *pos(LAT, t), 3.0, YEL, fade(t, T_QUE + .5, T_ANC))
    if T_ANC + .3 <= t < T_TIP:
        C.arrow(b, cam, B0[LAT], B_ANC[LAT], YEL, ease((t - T_ANC - .3) / 1.1), fade(t, T_ANC + .3, T_TIP))
    if T_OFE + .3 <= t < T_DEN:
        C.arrow(b, cam, B_ANC[LAT], B_OFE[LAT], YEL, ease((t - T_OFE - .3) / 2.0), fade(t, T_OFE + .3, T_DEN))
    if T_DEN + 1.4 <= t < T_CAR:
        C.arrow(b, cam, B0[LAT], B_DEN[LAT], YEL, ease((t - T_DEN - 1.4) / 1.2), fade(t, T_DEN + 1.4, T_CAR))
    if T_CAR + 1.5 <= t < T_REG:
        C.zone(b, cam, [(-27, 98), (-34, 98), (-34, 30), (-27, 30)], YEL, fade(t, T_CAR + 1.5, T_REG) * .8, fill=40)
    if T_REG + 1.6 <= t < T_ATA:
        C.tether(b, cam, pos(RB, t), pos(CB2, t), YEL, fade(t, T_REG + 1.6, T_ATA))
    if T_A1B + 1.3 <= t < T_A1B + 2.8:
        C.arrow(b, cam, B0[LAT], B_A1a[LAT], YEL, ease((t - T_A1B - 1.3) / .8), fade(t, T_A1B + 1.3, T_A1B + 2.8))
    if T_A1B + 3.0 <= t < T_A2:
        C.arrow(b, cam, B_A1a[LAT], B_A1b[LAT], YEL, ease((t - T_A1B - 3.0) / 1.0), fade(t, T_A1B + 3.0, T_A2))
    if T_A2 + 1.4 <= t < T_A3:
        C.zone(b, cam, [(-34, 70), (-18, 70), (-18, 92), (-34, 92)], RED, fade(t, T_A2 + 1.4, T_A3) * .8, fill=40)
    if T_A3 + 1.8 <= t < T_DEF:
        C.passline(b, cam, B_A3[LAT], B_A3[I1], t, T_A3 + 1.8, .7, YEL, 1.0, 9)
    if T_D1 + .5 <= t < T_D2:
        C.arrow(b, cam, R_D1[RW], R_D1b[RW], YEL, ease((t - T_D1 - .5) / 1.4), fade(t, T_D1 + .5, T_D2))
    if T_D2 + 1.0 <= t < T_D3:
        C.arrow(b, cam, B_D1[LAT], B_D2[LAT], YEL, ease((t - T_D2 - 1.0) / 1.0), fade(t, T_D2 + 1.0, T_D3))
    if T_D3 + 2.6 <= t < T_NEC:
        C.tether(b, cam, pos(LAT, t), pos(RW, t), YEL, fade(t, T_D3 + 2.6, T_NEC))
    # --- TAREAS
    if pas_a > .02: C.drill_area(b, cam, -34, -10, 0, 42, pas_a)
    if uno_a > .02: C.drill_area(b, cam, -34, -12, 58, 94, uno_a)
    if T_R2 + .9 <= t < T_R2 + 2.6:
        C.arrow(b, cam, P0[DL], P_B[DL], YEL, ease((t - T_R2 - .9) / 1.2), fade(t, T_R2 + .9, T_R2 + 2.6))
    if T_R2 + 3.3 <= t < T_R3:
        C.arrow(b, cam, P_C1[DL], P_C[DL], YEL, ease((t - T_R2 - 3.3) / 1.2), fade(t, T_R2 + 3.3, T_R3))
    if T_S1 + 3.0 <= t < T_S2:
        C.arrow(b, cam, U_A[UE], U_B[UE], YEL, ease((t - T_S1 - 3.0) / 1.4), fade(t, T_S1 + 3.0, T_S2))
    if T_S2 + .2 <= t < T_COR:
        C.arrow(b, cam, U_B[UE], (-16, 90), RED, ease((t - T_S2 - .2) / 1.0), fade(t, T_S2 + .2, T_COR))
    if T_COR + .2 <= t < END:
        C.ring(b, cam, *pos(UL, t), 2.6, YEL, fade(t, T_COR + .2, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RIV, match_a, COLOR, NAMES) for n in R0] + [(n, BAR, match_a, COLOR, NAMES) for n in B0]
    if pas_a > .02: people += [(n, BAR if n in DA else RIV, pas_a, DCOLOR, DNAMES) for n in P0]
    if uno_a > .02: people += [(n, BAR if n in DA else RIV, uno_a, DCOLOR, DNAMES) for n in U0]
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
    lx, lz = pos(LAT, t)
    tg(T_ANC + 1.4, T_TIP, lx, lz, "ANCHURA")
    tg(T_OFE + 1.0, T_DEN, lx, lz, "1 · OFENSIVO · MARCELO")
    tg(T_DEN + 2.6, T_CAR, lx, lz, "2 · POR DENTRO · CANCELO")
    tg(T_CAR + 1.6, T_REG, lx, lz, "3 · CARRILERO · HAKIMI")
    tg(T_REG + 1.8, T_ATA, pos(CB2, t)[0] - 2, pos(RB, t)[1] - 4, "EL OTRO SE QUEDA")
    tg(T_A1B + 1.4, T_A1B + 2.8, lx, lz, "1 · POR DENTRO")
    tg(T_A1B + 4.0, T_A2, lx, lz, "1 · ANCHURA")
    tg(T_A2 + 1.6, T_A3, *pos(RW, t), "2 · SU ESPALDA", RED)
    if T_A3 + 2.4 <= t < T_DEF: C.tag3d(b, cam, *pos(I1, t), "3 · ATRÁS", YEL, fade(t, T_A3 + 2.4, T_DEF, .2), fg=(16, 22, 40), h=7.0)
    tg(T_D1 + .3, T_D1 + 1.8, lx, lz, "DE PERFIL")
    tg(T_D1 + 1.9, T_D2, *pos(RW, t), "HACIA FUERA")
    tg(T_D2 + 1.6, T_D3, lx, lz, "SE CIERRA")
    if T_D3 + 2.6 <= t < T_NEC: C.tag3d(b, cam, lx, lz, "SEGUNDO PALO", YEL, fade(t, T_D3 + 2.6, T_NEC, .2), fg=(16, 22, 40), h=7.0)
    if pas_a > .5:
        tg(T_R2 + 1.2, T_R2 + 2.6, *pos(DL, t), "POR DENTRO")
        tg(T_R2 + 4.4, T_R3, *pos(DL, t), "DOBLA POR FUERA")
        tg(T_R3 + 1.1, T_R4, *pos(D9, t), "PUNTO")
        tg(T_R4 + .2, T_S1, -21, 24, "MISMO CARRIL = NO VALE", RED)
    if uno_a > .5:
        tg(T_S1 + 1.2, T_S1 + 3.0, -23, 92, "1 CONTRA 1")
        tg(T_S1 + 4.6, T_S2, *pos(UE, t), "HACIA FUERA")
        tg(T_S2 + 1.0, T_S2 + 3.2, -16, 90, "POR DENTRO = DOBLE", RED)
        tg(T_S2 + 3.3, T_COR, *pos(UL, t), "ROBA O FUERA = PUNTO")
        tg(T_COR + .5, END, *pos(UL, t), "¿DE PERFIL?")
    if t < T_R1 + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif T_R1 + .9 < t < T_S1 - .1: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    elif t >= T_S1 + .3: bx, bz = ball_on(UBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_DOS + .2, "Marcelo: 25 títulos…", "y era lateral")
    if t < T_DOS + .2:
        C.question_top(b, t, 0.0, "", "", KICK, top=272)
    else:
        q = chap_q(t)
        if q: C.question_top(b, t, q[0], q[1], q[2], KICK, top=272)
    if T_DOS < t < T_NEC: C.rec_tag(b, "Recreación", y=470)
    C.factlist(b, t, T_NEC, T_R1, "LO QUE NECESITA UN LATERAL",
               [("1", "Velocidad para subir"), ("2", "Resistencia para volver"), ("3", "Defender uno contra uno"),
                ("4", "Buen centro"), ("5", "Perfilarse bien"), ("6", "Saber cuándo subir")], y=290)
    C.drill_header(b, t, T_R1 + .2, T_PAD, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Pasillo de banda" if t < T_S1 else "Uno contra uno en banda", top=262)
    C.factlist(b, t, T_PAD, END, "PADRE: NO MIRES SOLO SI SUBE",
               [("1", "Si vuelve a tiempo"), ("2", "Cuántas veces le ganan por dentro")], y=520)
    if t < END: C.caption(b, t, SUBS, size=54)
    if t >= END: C.endcard(b, t - END, "¿Tu lateral", "sube o se queda?", "Las posiciones n.º 2 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TIP - .2, T_ATA - .2, T_DEF - .2, T_NEC - .2, T_R1 - .2, END - .1], hits=[T_DEN + 2.6])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "282-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
