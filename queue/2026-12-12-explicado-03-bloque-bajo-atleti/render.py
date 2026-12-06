"""Explicado por un entrenador n.º 3 · El bloque bajo: el 4-4-2 del Atleti de Simeone.
Gancho: campeón de Liga 2013-14 encajando solo 26 goles (LaLiga.com, Wikipedia).
Una idea: dos líneas de cuatro juntas y cerca del área; los de banda se meten por dentro y cierran el centro; el rival tiene que ir a la banda
(Spielverlagerung 2014; Jonathan Wilson/Bleacher Report 2014; The Analyst 2023: «4-4-2. Low block»).
El Atleti (rojo) defiende la portería de arriba (z=105); el rival (blanco) ataca hacia arriba.
Base: queue/2026-12-06-tele-01-raphinha-presion/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
ATM = (206, 32, 48); RIV = (236, 236, 236); GREY = C.GREY; RED = (240, 56, 56)

# ---------------- GUION (la primera frase es el gancho: nombre + dato)
SCRIPT = [
    "El Atleti de Simeone ganó la Liga de 2014 encajando solo veintiséis goles.",
    "Su base: un 4-4-2 en bloque bajo.",
    "Dos líneas de cuatro, muy juntas, por delante del área.",
    "Los de banda se meten por dentro y cierran el centro.",
    "Por dentro casi no entra nada: el rival tiene que ir a la banda.",
    "Tarea: ocho en dos líneas contra seis atacantes.",
    "El balón circula por fuera.",
    "Las dos líneas se mueven juntas hacia el balón.",
    "Pase entre líneas que llega o gol, punto para el ataque.",
    "Robo y contra a dos miniporterías, punto doble.",
    "Corrijo: ¿cuántos metros hay entre tus líneas?",
    "¿Defenderías así o prefieres tener el balón?",
]
KEYS = ["veintiséis", "bajo.", "juntas,", "gol,", "dentro", "centro.", "banda.", "fuera,", "juntas", "punto", "doble.", "metros", "balón?"]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_SEC, T_LIN, T_EXT, T_DEN, T_TAREA, T_T2, T_T3, T_T4, T_T5, T_T6, T_PREG) = (V.at(p) for p in (
    "El Atleti de Simeone", "Su base: un", "Dos líneas de cuatro", "Los de banda se", "Por dentro casi no",
    "Tarea: ocho en dos", "El balón circula por", "Las dos líneas se", "Pase entre líneas que",
    "Robo y contra a", "Corrijo: ¿cuántos metros", "¿Defenderías así o"))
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
SUBS = [c for c in sentences() if T_SEC - .1 <= c[0] < T_PREG - .2]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). El Atleti defiende arriba en bloque bajo.
D4 = ("a_lb", "a_c1", "a_c2", "a_rb"); M4 = ("a_lm", "a_m1", "a_m2", "a_rm"); F2 = ("a_f1", "a_f2")
def atl(zd=88, zm=78, wide=21, dx=0):
    d = {n: (x + dx, zd) for n, x in zip(D4, (-17, -6, 6, 17))}
    m = {n: (x + dx, zm) for n, x in zip(M4, (-wide, -6, 6, wide))}
    return {"a_gk": (0, 101), **d, **m, "a_f1": (-6 + dx * .5, 64), "a_f2": (6 + dx * .5, 64)}
PIV, RLB, RRB = "r_piv", "r_lb", "r_rb"
R0 = {"r_gk": (0, 8), "r_c1": (-10, 50), "r_c2": (10, 50), RLB: (-28, 64), RRB: (28, 64), PIV: (0, 60),
      "r_i1": (-11, 70), "r_i2": (11, 70), "r_w1": (-29, 82), "r_w2": (29, 82), "r_9": (0, 85)}
A0 = atl(); A_N = atl(wide=12)                           # los de banda se meten por dentro
A_S = atl(wide=12, dx=-6)                                # bascula hacia la banda del balón
R_S = sh(R0, **{RLB: (-27, 69)})
F = [
    (0.0,           R0, A0),
    (T_EXT + .3,    R0, A0),
    (T_EXT + 1.6,   R0, A_N),
    (T_DEN + 1.0,   R0, A_N),
    (T_DEN + 2.4,   R_S, A_S),
]
P_OUT = ((0, 60), (-27, 69))
BALL = [(0.0, PIV), (T_DEN + .9, PIV), (T_DEN + 1.7, RLB), (T_TAREA, RLB)]
COLOR = [(0.0, T_SEC, {*M4, *F2}),
         (T_SEC, T_LIN, {*M4, *F2}),
         (T_LIN, T_EXT, {*D4, "a_m1", "a_m2"}),
         (T_EXT, T_DEN, {*M4}),
         (T_DEN, T_TAREA, {"a_lm", "a_m1", "a_m2", PIV, RLB})]
NAMES = []

# ---------------- TAREA (medio campo de arriba: z 52.5..105): 8 en dos líneas contra 6; dos porterías pequeñas en el medio campo.
L1 = ("d1", "d2", "d3", "d4"); L2 = ("m1", "m2", "m3", "m4"); AT = ("x1", "x2", "x3", "x4", "x5", "x6")
def blk(dx=0):
    return {**{n: (x + dx, 88) for n, x in zip(L1, (-16, -6, 6, 16))}, **{n: (x + dx, 79) for n, x in zip(L2, (-14, -5, 5, 14))}}
DR0 = {"dgk": (0, 101), **blk(), "x1": (-28, 82), "x2": (28, 82), "x3": (-12, 68), "x4": (12, 68), "x5": (-6, 84), "x6": (6, 84)}
DR_L = sh(DR0, **blk(6), x4=(14, 68), x2=(28, 76))                # balón en la derecha (del ataque): bascula
DR_R = sh(DR0, **blk(-6), x3=(-14, 68), x1=(-28, 76))             # balón al otro lado: bascula
DR_X = sh(DR_R, x5=(-4, 84.5))                                     # pase entre líneas
DR_C = sh(DR_R, m2=(-5, 70), m3=(4, 64))                           # robo y contra
FD = [
    (0.0,          DR0),
    (T_T2 + .2,    DR0),
    (T_T2 + 1.4,   DR_L),
    (T_T3 + .2,    DR_L),
    (T_T3 + 1.8,   DR_R),
    (T_T4 + .2,    DR_R),
    (T_T4 + 1.0,   DR_X),
    (T_T5 + .2,    DR_X),
    (T_T5 + 1.4,   DR_C),
    (T_T6 - .1,    DR_C),
    (T_T6 + .6,    DR_R),
]
MG = ((-15, 60), (15, 60))
DBALL = [(0.0, "x3"), (T_T2 + .1, "x3"), (T_T2 + .7, "x4"), (T_T2 + 1.3, "x2"), (T_T3 + .3, "x2"), (T_T3 + .9, "x4"),
         (T_T3 + 1.5, "x3"), (T_T3 + 2.1, "x1"), (T_T4 + .1, "x1"), (T_T4 + .8, "x5"), (T_T5 + .1, "x5"), (T_T5 + .4, "m2"),
         (T_T5 + 1.0, "m2"), (T_T5 + 1.5, "m3"), (T_T5 + 2.1, MG[1]), (T_T6 + .1, MG[1]), (T_T6 + .5, "x3")]
DA = {*L1, *L2, "dgk"}
DCOLOR = [(T_TAREA, T_T2, {*L2, "x1", "x2"}),
          (T_T2, T_T3, {"x1", "x2", "x3", "x4"}),
          (T_T3, T_T4, {"m1", "m2", "d1", "d2", "x1"}),
          (T_T4, T_T5, {"m1", "m2", "x5", "x1"}),
          (T_T5, T_T6, {"m2", "m3", "x5"}),
          (T_T6, 999, {"m2", "d2", "m3", "d3"})]
DNAMES = []

HOOK = dict(el=62, d=118, tx=0, tz=50, az=180, cy=800)
BLOCK = dict(el=64, d=100, tx=0, tz=78, az=180, cy=820)
LIN3D = dict(el=42, d=84, tx=0, tz=80, az=200, cy=900)
WIDE = dict(el=64, d=108, tx=-4, tz=74, az=180, cy=820)
DRILL = dict(el=68, d=96, tx=0, tz=78, az=180, cy=840)
CAMK = [
    (0.0,            HOOK),
    (T_SEC + .1,     HOOK),
    (T_SEC + 1.2,    BLOCK),
    (T_LIN - .1,     BLOCK),
    (T_LIN + .9,     LIN3D),              # el único momento en 3D: las dos líneas juntas
    (T_EXT - .1,     LIN3D),
    (T_EXT + .9,     BLOCK),
    (T_DEN + .2,     BLOCK),
    (T_DEN + 1.2,    WIDE),               # el rival tiene que ir a la banda
    (T_TAREA + .3,   WIDE),
    (T_TAREA + 1.5,  DRILL),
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
def zmean(t, tab): return sum(pos(n, t)[1] for n in tab) / len(tab)
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(b, cam)
    match_a = 1 - ease((t - T_TAREA - .2) / .6); drill_a = ease((t - T_TAREA - .6) / .6)
    # --- PARTIDO: un dibujo cada vez
    if T_SEC + .3 <= t < T_LIN:                                         # el bloque, cerca del área
        C.zone(b, cam, [(-22, 75), (22, 75), (22, 91), (-22, 91)], YEL, fade(t, T_SEC + .3, T_LIN) * .8, fill=35)
    if T_LIN + .3 <= t < T_EXT:                                         # dos líneas juntas
        C.gap(b, cam, 19, 78, 88, YEL, fade(t, T_LIN + .3, T_EXT), "JUNTAS", grow=ease((t - T_LIN - .3) / .9))
    if T_EXT + .2 <= t < T_DEN:                                         # los de banda, por dentro
        C.arrow(b, cam, (21, 78), (13, 78), YEL, ease((t - T_EXT - .3) / 1.1), fade(t, T_EXT + .2, T_DEN))
    if T_DEN + .2 <= t < T_DEN + 1.0:                                   # por dentro, cerrado
        C.zone(b, cam, [(-8, 66), (8, 66), (8, 76), (-8, 76)], RED, fade(t, T_DEN + .2, T_DEN + 1.0, .2) * .8, fill=45)
    if T_DEN + 1.0 <= t < T_TAREA:                                      # tiene que ir a la banda
        C.passline(b, cam, *P_OUT, t, T_DEN + .9, .8, YEL, 1.0, 9)
    # --- TAREA en el propio campo
    if drill_a > .02:
        C.drill_area(b, cam, -34, 34, 52.5, 105, drill_a, every=17.5)
        for x, z in MG: C.minigoal(b, cam, x, z, drill_a)
    if T_T2 + .6 <= t < T_T3:                                           # circula por fuera
        C.passline(b, cam, (12, 68), (28, 76), t, T_T2 + .7, .6, YEL, 1.0, 9)
    if T_T3 + .3 <= t < T_T4:                                           # se mueven juntas
        C.arrow(b, cam, (5, 83.5), (-7, 83.5), YEL, ease((t - T_T3 - 1.0) / 1.0), fade(t, T_T3 + .3, T_T4))
    if T_T4 + .3 <= t < T_T5:                                           # pase entre líneas
        C.passline(b, cam, pos("x1", T_T4), (-4, 84.5), t, T_T4 + .1, .7, RED, 1.0, 9)
    if T_T5 + 1.4 <= t < T_T6:                                          # contra a la portería pequeña
        C.passline(b, cam, (4, 64), MG[1], t, T_T5 + 1.5, .6, YEL, 1.0, 9)
    if T_T6 + .4 <= t < END:                                            # ¿cuántos metros?
        C.gap(b, cam, 23, zmean(t, L2), zmean(t, L1), YEL, fade(t, T_T6 + .4, END), "¿METROS?", grow=ease((t - T_T6 - .4) / .9), label_z=zmean(t, L1) + 5)
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RIV, match_a, COLOR, NAMES) for n in R0] + [(n, ATM, match_a, COLOR, NAMES) for n in A0]
    if drill_a > .02: people += [(n, ATM if n in DA else RIV, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        dim = .25 if (T_SEC < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, None, (1.0 if on else .55) * dim * ga, 0.0, col == ATM, 0.0)
    # --- etiquetas (una cada vez)
    if T_SEC + 1.0 <= t < T_LIN:
        C.tag3d(b, cam, 0, 92, "4-4-2", YEL, fade(t, T_SEC + 1.0, T_LIN, .2), fg=(16, 22, 40))
    if T_EXT + 1.3 <= t < T_DEN:
        C.tag3d(b, cam, *pos("a_rm", t), "POR DENTRO", YEL, fade(t, T_EXT + 1.3, T_DEN, .2), fg=(16, 22, 40))
    if T_DEN + 1.7 <= t < T_TAREA:
        C.tag3d(b, cam, *pos(RLB, t), "A LA BANDA", YEL, fade(t, T_DEN + 1.7, T_TAREA, .2), fg=(16, 22, 40))
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, 0, 70, "8 c 6", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if T_T2 + 1.3 <= t < T_T3:
        C.tag3d(b, cam, 18, 74, "POR FUERA", YEL, fade(t, T_T2 + 1.3, T_T3, .2), fg=(16, 22, 40))
    if T_T4 + .9 <= t < T_T5:
        C.tag3d(b, cam, *pos("x5", t), "+1 ATAQUE", RED, fade(t, T_T4 + .9, T_T5, .2), h=4.0)
    if T_T5 + 2.1 <= t < T_T6:
        C.tag3d(b, cam, *MG[1], "x2", YEL, fade(t, T_T5 + 2.1, T_T6, .2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_SEC + .2, "26 goles…", "en toda una Liga")
    if t < T_SEC + .2:
        C.question_top(b, t, 0.0, "", "", "EXPLICADO POR UN ENTRENADOR · N.º 3", top=272)
    elif t < T_TAREA + .2:
        C.question_top(b, t, T_SEC + .2, "El 4-4-2", "del Atleti", "EXPLICADO POR UN ENTRENADOR · N.º 3", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Dos líneas, un bloque", top=262)
    if T_SEC < t < T_TAREA: C.rec_tag(b, "Recreación", y=470)
    if t < END: C.caption(b, t, SUBS, size=58)
    if t >= END: C.endcard(b, t - END, "¿Bloque bajo", "o tener el balón?", "Explicado n.º 3 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_DEN + 1.7, T_T5 + 2.1])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "132-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
