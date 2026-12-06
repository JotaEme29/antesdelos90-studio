"""Las posiciones, explicadas · N.º 1: el pivote (guía para entrenadores, jugadores y padres; voz clonada).
Gancho: Busquets, más de 700 partidos con el Barça (FC Barcelona 12-01-2023; El Tiempo).
Una idea: qué hace el pivote (delante de los centrales; con balón ofrece pase y mira antes; sin balón tapa el centro),
qué debe mirar un padre y cómo se entrena (rondo 4 c 2 con pivote dentro). El Barça (azul) sale desde la portería de arriba (z=105).
Base: queue/2026-12-06-tele-01-raphinha-presion/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RIV = (236, 236, 236); GREY = C.GREY; RED = (240, 56, 56)

# ---------------- GUION (idéntico, palabra a palabra, a voz.txt; números en letra)
SCRIPT = [
    "Más de setecientos partidos con el Barça y casi nunca en el resumen: Busquets, el pivote.",
    "Juega delante de los centrales, en el centro.",
    "Con balón, siempre ofrece un pase y mira antes de recibir.",
    "Sin balón, tapa el centro para que el rival no entre.",
    "Padre: no cuentes sus goles, cuenta cuántas veces la pide.",
    "Tarea: rondo de cuatro contra dos, con un pivote dentro.",
    "El balón no cambia de lado sin pasar por él.",
    "Si recibe de espaldas, sin ver el otro lado, no vale.",
    "Corrijo: ¿has mirado antes de que llegue el balón?",
    "¿Tu equipo tiene un cinco o lo tienes que inventar?",
]
KEYS = ["setecientos", "pivote.", "delante", "pase", "mira", "tapa", "pide.", "dentro.", "pasar", "espaldas,", "mirado", "cinco"]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_DEL, T_CON, T_SIN, T_PAD, T_TAREA, T_T2, T_T3, T_T4, T_PREG) = (V.at(p) for p in (
    "Más de setecientos partidos", "Juega delante de los", "Con balón, siempre ofrece", "Sin balón, tapa el",
    "Padre: no cuentes", "Tarea: rondo de cuatro", "El balón no cambia", "Si recibe de espaldas,",
    "Corrijo: ¿has mirado antes", "¿Tu equipo tiene un"))
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        if w[-1:] in ".?!" or i == len(V.sw) - 1:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_DEL - .1 <= c[0] < T_PREG - .2]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). El Barça sale desde la portería de arriba.
BUS, CB1, CB2 = "Busquets", "b_cb1", "b_cb2"
B0 = {"b_gk": (0, 101), CB1: (-10, 93), CB2: (10, 93), "b_lb": (-26, 84), "b_rb": (26, 84), BUS: (0, 83),
      "b_i1": (-12, 71), "b_i2": (12, 71), "b_w1": (-23, 60), "b_9": (0, 56), "b_w2": (23, 60)}
R0 = {"r_9": (-6, 88), "r_10": (6, 80), "r_m1": (-13, 75), "r_m2": (13, 75), "r_w1": (-22, 84), "r_w2": (22, 84),
      "r_p": (0, 68), "r_c1": (-8, 58), "r_c2": (8, 58), "r_l": (-24, 62), "r_r": (24, 62)}
B_P = sh(B0, **{BUS: (-3, 84)})                                  # se ofrece entre los dos que presionan
# sin balón: el rival tiene la pelota y Busquets cierra el centro
R_S = sh(R0, **{"r_m1": (-15, 78), "r_10": (3, 82)})
B_S = sh(B0, **{BUS: (-4, 80), "b_i1": (-14, 74), CB1: (-9, 91)})
F = [
    (0.0,           R0, B0),
    (T_CON + .2,    R0, B0),
    (T_CON + 1.2,   R0, B_P),
    (T_SIN + .2,    R0, B_P),
    (T_SIN + 1.4,   R_S, B_S),
    (T_PAD + .2,    R_S, B_S),
    (T_PAD + 1.2,   R0, B_P),
]
P_IN = ((10, 93), (-3, 84))
BALL = [(0.0, CB2), (T_CON + .9, CB2), (T_CON + 1.7, BUS), (T_SIN, BUS), (T_SIN + .5, "r_m1"), (T_PAD + .3, "r_m1"),
        (T_PAD + .8, CB1), (T_PAD + 1.6, BUS), (T_TAREA, BUS)]
COLOR = [(0.0, T_DEL, {BUS}),
         (T_DEL, T_CON, {BUS, CB1, CB2}),
         (T_CON, T_SIN, {BUS, CB2, "r_9", "r_10"}),
         (T_SIN, T_PAD, {BUS, "r_m1", "r_10", "b_i1"}),
         (T_PAD, T_TAREA, {BUS, CB1})]
NAMES = [(0.0, T_CON, {BUS}), (T_PAD, T_PAD + 1.0, {BUS})]

# ---------------- TAREA: rondo 4 c 2 con un pivote dentro (cuadrado de 16 x 16 centrado en z=80)
Q4 = ("q1", "q2", "q3", "q4"); PIV, D1, D2 = "Pivote", "d1", "d2"
DR0 = {"q1": (-8, 72), "q2": (8, 72), "q3": (-8, 88), "q4": (8, 88), PIV: (0, 80), D1: (-3, 76), D2: (3, 84)}
DR_A = sh(DR0, **{PIV: (-1.5, 79), D1: (-5, 75.5), D2: (5, 84)})      # se ofrece
DR_B = sh(DR0, **{PIV: (1, 81), D1: (2, 76), D2: (6, 85.5)})          # cambia de lado
DR_W = sh(DR0, **{PIV: (-2, 82), D1: (-4, 85), D2: (1, 86)})          # recibe de espaldas: no vale
FD = [
    (0.0,          DR0),
    (T_T2 + .1,    DR0),
    (T_T2 + .8,    DR_A),
    (T_T2 + 2.2,   DR_B),
    (T_T3 + .2,    DR_B),
    (T_T3 + 1.2,   DR_W),
    (T_T4 + .1,    DR_W),
    (T_T4 + .8,    DR_A),
]
DBALL = [(0.0, "q1"), (T_T2 + .6, "q1"), (T_T2 + 1.2, PIV), (T_T2 + 1.7, PIV), (T_T2 + 2.3, "q4"),
         (T_T3 + .2, "q4"), (T_T3 + .9, PIV), (T_T4 + .2, PIV), (T_T4 + .6, "q1")]
DA = {*Q4, PIV}
DCOLOR = [(T_TAREA, T_T2, {"q1", "q4", PIV, D1, D2}),
          (T_T2, T_T3, {"q1", "q4", PIV, D1, D2}),
          (T_T3, T_T4, {"q4", PIV, D1, D2}),
          (T_T4, 999, {PIV, "q1"})]
DNAMES = [(T_TAREA + .8, T_T3, {PIV})]

HOOK = dict(el=62, d=118, tx=0, tz=56, az=180, cy=800)
CLOSE = dict(el=64, d=96, tx=0, tz=80, az=180, cy=820)
SIN3D = dict(el=46, d=80, tx=-4, tz=80, az=168, cy=900)
DRILL = dict(el=70, d=70, tx=0, tz=80, az=180, cy=840)
CAMK = [
    (0.0,            HOOK),
    (T_DEL - .1,     HOOK),
    (T_DEL + 1.0,    CLOSE),              # delante de los centrales
    (T_SIN - .1,     CLOSE),
    (T_SIN + .9,     SIN3D),              # el único momento en 3D: tapa el centro
    (T_PAD - .1,     SIN3D),
    (T_PAD + .9,     CLOSE),
    (T_TAREA + .3,   CLOSE),
    (T_TAREA + 1.5,  DRILL),              # el rondo, de cerca
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    if n in DR0: return track([(f[0], f[1][n]) for f in FD], t)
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
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(b, cam)
    match_a = 1 - ease((t - T_TAREA - .2) / .6); drill_a = ease((t - T_TAREA - .6) / .6)
    # --- PARTIDO: un dibujo cada vez
    if T_DEL + .3 <= t < T_CON:                                         # delante de los centrales
        C.gap(b, cam, 14, 83, 93, YEL, fade(t, T_DEL + .3, T_CON), None, grow=ease((t - T_DEL - .3) / .8))
    if T_CON + .8 <= t < T_SIN:                                         # se la dan
        C.passline(b, cam, *P_IN, t, T_CON + .9, .8, YEL, 1.0, 9)
    if T_SIN + .3 <= t < T_PAD:                                         # el centro, cerrado
        C.zone(b, cam, [(-7, 76), (6, 76), (6, 86), (-7, 86)], RED, fade(t, T_SIN + .3, T_PAD) * .8, fill=40)
    if T_PAD + .4 <= t < T_TAREA:                                       # la pide
        C.ring(b, cam, *pos(BUS, t), 2.8, YEL, fade(t, T_PAD + .4, T_TAREA))
    # --- TAREA
    if drill_a > .02:
        C.drill_area(b, cam, -10, 10, 70, 90, drill_a)
    if T_T2 + 2.2 <= t < T_T3:                                          # cambia de lado por él
        C.passline(b, cam, DR_B[PIV], DR0["q4"], t, T_T2 + 1.7, .6, YEL, 1.0, 9)
    if T_T4 + .2 <= t < END:                                            # ¿has mirado?
        C.ring(b, cam, *pos(PIV, t), 2.4, YEL, fade(t, T_T4 + .2, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RIV, match_a, COLOR, NAMES) for n in R0] + [(n, BAR, match_a, COLOR, NAMES) for n in B0]
    if drill_a > .02: people += [(n, BAR if n in DA else RIV, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_DEL < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == BAR, 1.0 if n in names else 0.0)
    # --- etiquetas (una cada vez)
    if T_CON + .2 <= t < T_CON + 1.6:
        C.tag3d(b, cam, *pos(BUS, t), "MIRA", YEL, fade(t, T_CON + .2, T_CON + 1.6, .2), fg=(16, 22, 40))
    if T_SIN + 1.4 <= t < T_PAD:
        C.tag3d(b, cam, *pos(BUS, t), "TAPA", YEL, fade(t, T_SIN + 1.4, T_PAD, .2), fg=(16, 22, 40))
    if T_PAD + 1.0 <= t < T_TAREA:
        C.tag3d(b, cam, pos(BUS, t)[0] + 8, pos(BUS, t)[1], "¿CUÁNTAS VECES LA PIDE?", YEL, fade(t, T_PAD + 1.0, T_TAREA, .2), fg=(16, 22, 40))
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, 0, 71, "4 + PIVOTE c 2", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if T_T3 + 1.2 <= t < T_T4:
        C.tag3d(b, cam, *pos(PIV, t), "DE ESPALDAS: NO VALE", RED, fade(t, T_T3 + 1.2, T_T4, .2), h=4.0)
    if T_T4 + .6 <= t < END:
        C.tag3d(b, cam, *pos(PIV, t), "¿HAS MIRADO?", YEL, fade(t, T_T4 + .6, END, .2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_DEL + .2, "+700 partidos…", "y casi invisible")
    if t < T_DEL + .2:
        C.question_top(b, t, 0.0, "", "", "LAS POSICIONES, EXPLICADAS · N.º 1", top=272)
    elif t < T_TAREA + .2:
        C.question_top(b, t, T_DEL + .2, "El pivote", "o el 5", "LAS POSICIONES, EXPLICADAS · N.º 1", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Rondo con pivote", top=262)
    if T_DEL < t < T_TAREA: C.rec_tag(b, "Recreación", y=470)
    if t < END: C.caption(b, t, SUBS, size=58)
    if t >= END: C.endcard(b, t - END, "¿Tienes un 5", "o lo inventas?", "Las posiciones n.º 1 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_CON + 1.7, T_T3 + 1.2])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "135-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
