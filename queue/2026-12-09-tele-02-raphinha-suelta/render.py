"""De la tele al campo n.º 2 · Barça 2-1 Manchester City (Champions, 08-12-2026): Haaland empata (73') y, cinco minutos después,
Raphinha gana el partido (78'). La idea del gol: la suelta y no se queda mirando; Olmo se la mete al hueco.
Pizarra = recreación de la IDEA, no de la jugada exacta (las fuentes no coinciden en la banda ni en si pasó por Adeyemi:
por eso el pase intermedio lo da un compañero en gris y sin nombre). El City (celeste) defiende la portería de arriba (z=105).
Base: queue/2026-12-06-tele-01-raphinha-presion/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RIV = (150, 200, 235); GREY = C.GREY; RED = (240, 56, 56)

# ---------------- GUION (la primera frase es el gancho: nombre + dato)
SCRIPT = [
    "¿Cómo ganó Raphinha al City cinco minutos después del empate de Haaland?",
    "La suelta y no se queda mirando.",
    "El defensor mira el balón y pierde al que la soltó.",
    "Olmo se la mete al hueco. Y dos a uno.",
    "Tarea: dos porterías, cuatro contra tres.",
    "Balón del míster: uno la suelta y arranca.",
    "El compañero, a dos toques, la pone al hueco.",
    "Si marca el que la soltó, gol doble.",
    "Si roban los tres, atacan la otra portería.",
    "Corrijo: arranca al soltarla, no al ver el pase.",
    "¿Qué vale más: el pase de Olmo o la carrera de Raphinha?",
]
KEYS = ["suelta", "mirando.", "mira", "soltó.", "hueco.", "cuatro", "tres.", "arranca", "toques,", "doble.", "otra",
        "soltarla,", "pase."]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_SUELTA, T_MIRA, T_OLMO, T_TAREA, T_T2, T_T3, T_T4, T_T5, T_T6, T_PREG) = (V.at(p) for p in (
    "¿Cómo ganó Raphinha", "La suelta y no", "El defensor mira el", "Olmo se la mete",
    "Tarea: dos porterías,", "Balón del míster:", "El compañero, a dos", "Si marca el que",
    "Si roban los tres", "Corrijo: arranca al", "¿Qué vale más"))
T_GOL = V.at("Y dos a uno.")
END = T_PREG - .1; TOTAL = max(END + 3.6, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        if w[-1:] in ".?!" or i == len(V.sw) - 1:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_SUELTA - .1 <= c[0] < T_PREG - .2]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). El Barça ataca hacia arriba.
RAP, OLM, CB = "Raphinha", "Olmo", "r_cb1"
R0 = {"r_gk": (0, 101), CB: (-6, 86), "r_cb2": (7, 86), "r_fb1": (-21, 83), "r_fb2": (21, 83), "r_m1": (-6, 74),
      "r_m2": (7, 74), "r_w1": (-19, 66), "r_w2": (19, 66), "r_10": (2, 63), "r_9": (0, 55)}
B0 = {RAP: (-13, 70), "b_l": (-3, 71), OLM: (9, 77), "b_9": (3, 84), "b_w": (19, 79), "b_m": (-2, 61),
      "b_d1": (-18, 44), "b_d2": (-6, 41), "b_d3": (6, 41), "b_d4": (18, 44), "b_gk": (0, 10)}
# la suelta (al compañero sin nombre) y arranca
B_S = sh(B0, **{RAP: (-11, 76), "b_l": (-2, 72), OLM: (8, 78)})
R_S = sh(R0, **{"r_m1": (-4, 73)})
# el balón va a Olmo: el central mira el balón; Raphinha ya está a su espalda
B_M = sh(B_S, **{RAP: (-7, 89), OLM: (7, 79), "b_9": (6, 87)})
R_M = sh(R_S, **{CB: (-2, 84.5), "r_cb2": (6, 84), "r_m2": (13, 75)})
# Olmo al hueco: Raphinha remata
B_G = sh(B_M, **{RAP: (-5, 95.5), "b_9": (7, 92)})
R_G = sh(R_M, **{CB: (1.5, 92.5), "r_gk": (-1.5, 100.5)})
F = [
    (0.0,           R0, B0),
    (T_SUELTA + .9, R0, B0),
    (T_SUELTA + 2.2, R_S, B_S),
    (T_MIRA + .2,   R_S, B_S),
    (T_MIRA + 2.2,  R_M, B_M),
    (T_OLMO + .3,   R_M, B_M),
    (T_OLMO + 1.5,  R_G, B_G),
]
P_S = ((-13, 70), (-3, 71))        # la suelta
P_L = ((-2, 72), (7, 79))          # el compañero a Olmo
P_H = ((7, 79), (-5, 95.5))        # Olmo al hueco
P_SH = ((-5, 95.5), (2.8, 104.6))  # remate cruzado
BALL = [(0.0, RAP), (T_SUELTA + .3, RAP), (T_SUELTA + .9, "b_l"), (T_MIRA + .3, "b_l"), (T_MIRA + .9, OLM),
        (T_OLMO + .35, OLM), (T_OLMO + 1.5, P_H[1]), (T_GOL - .1, P_H[1]), (T_GOL + .4, P_SH[1]), (T_TAREA, P_SH[1])]
COLOR = [(0.0, T_SUELTA, {RAP}),
         (T_SUELTA, T_MIRA, {RAP, CB, "r_fb1", OLM}),
         (T_MIRA, T_OLMO, {RAP, CB, "r_cb2", OLM}),
         (T_OLMO, T_TAREA, {RAP, OLM, CB, "r_gk"})]
NAMES = [(0.0, T_SUELTA, {RAP}), (T_SUELTA, T_MIRA, {RAP}), (T_OLMO, T_GOL, {OLM}), (T_GOL, T_TAREA, {RAP})]

# ---------------- TAREA (40 x 35 m: x -20..20, z 70..105). Dos porterías con portero; 4 contra 3; balón del entrenador.
SUE, PON, MIS = "Suelta", "Pone", "Míster"
A4 = (SUE, PON, "a3", "a4"); D3 = ("d1", "d2", "d3"); GKS = ("gk_t", "gk_b")
DR0 = {SUE: (-6, 82), PON: (8, 86), "a3": (-15, 92), "a4": (15, 93), "d1": (-4, 93), "d2": (6, 94), "d3": (1, 85),
       "gk_t": (0, 103.5), "gk_b": (0, 71.5), MIS: (-20.5, 80)}
DR_S = sh(DR0, **{SUE: (-5, 84), "d3": (3, 88)})                                       # recibe y la suelta
DR_R = sh(DR_S, **{SUE: (-5, 97), "d1": (0, 93), "d2": (5, 93.5), PON: (8, 87)})       # arranca a la espalda
DR_G = sh(DR_R, **{SUE: (-4.5, 98), "gk_t": (-1.5, 103)})                               # remata: vale doble
DR_T = sh(DR0, **{"d3": (6, 84), "d2": (8, 90), SUE: (-4, 85)})                         # roban los tres
DR_TT = sh(DR_T, **{"d3": (2, 76), "d2": (7, 81), "d1": (-5, 88), SUE: (-2, 80), PON: (6, 82)})   # y atacan abajo
FD = [
    (0.0,          DR0),
    (T_T2 + .9,    DR0),
    (T_T2 + 1.5,   DR_S),
    (T_T2 + 2.0,   DR_S),
    (T_T3 + 1.0,   DR_R),
    (T_T4 + .3,    DR_R),
    (T_T4 + 1.0,   DR_G),
    (T_T5 - .1,    DR_G),
    (T_T5 + .4,    DR0),
    (T_T5 + 1.0,   DR_T),
    (T_T5 + 2.4,   DR_TT),
    (T_T6 - .1,    DR_TT),
    (T_T6 + .4,    DR_S),
    (T_T6 + 2.0,   DR_R),
]
D_IN = ((-20.5, 80), (-5, 84)); D_S = ((-5, 84), (8, 86)); D_H = ((8, 86.5), (-5, 97)); D_SH = ((-4.5, 98), (2.5, 104.6))
D_TT = ((6, 84), (0, 71))
DBALL = [(0.0, MIS), (T_T2 + .2, MIS), (T_T2 + .9, SUE), (T_T2 + 1.5, SUE), (T_T2 + 2.0, PON), (T_T3 + .4, PON),
         (T_T3 + 1.6, D_H[1]), (T_T4 + .3, D_H[1]), (T_T4 + .8, D_SH[1]), (T_T5 - .1, D_SH[1]), (T_T5 + .3, SUE),
         (T_T5 + 1.0, "d3"), (T_T5 + 2.4, "d3"), (T_T5 + 2.9, D_TT[1]), (T_T6 - .1, D_TT[1]), (T_T6 + .2, SUE),
         (T_T6 + .4, SUE), (T_T6 + .9, PON)]
DA = set(A4) | {MIS}
DCOLOR = [(T_TAREA, T_T2, {*A4, *D3, *GKS}),
          (T_T2, T_T3, {MIS, SUE, PON, "d3"}),
          (T_T3, T_T4, {SUE, PON, "d1", "d2"}),
          (T_T4, T_T5, {SUE, "gk_t", "d1"}),
          (T_T5, T_T6, {*D3, "gk_b"}),
          (T_T6, 999, {SUE, PON, "d1"})]
DNAMES = [(T_T2 + .1, T_T3, {MIS, SUE}), (T_T3, T_T4, {PON}), (T_T6, 999, {SUE})]

HOOK = dict(el=62, d=118, tx=-2, tz=72, az=180, cy=800)
CLOSE = dict(el=64, d=100, tx=-4, tz=80, az=180, cy=820)
LOOK3D = dict(el=44, d=78, tx=-2, tz=86, az=200, cy=900)
GOAL = dict(el=62, d=100, tx=-2, tz=86, az=180, cy=820)
DRILL = dict(el=68, d=84, tx=-1, tz=88, az=180, cy=840)
CAMK = [
    (0.0,             HOOK),             # gancho
    (T_SUELTA - .2,   HOOK),
    (T_SUELTA + .6,   CLOSE),            # la suelta y arranca
    (T_MIRA + .1,     CLOSE),
    (T_MIRA + 1.0,    LOOK3D),           # el único momento en 3D: el central mira el balón
    (T_OLMO + .1,     LOOK3D),
    (T_OLMO + .9,     GOAL),             # Olmo al hueco y 2-1
    (T_TAREA + .3,    GOAL),
    (T_TAREA + 1.5,   DRILL),            # la tarea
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
    if T_SUELTA + .2 <= t < T_SUELTA + 1.6:                               # la suelta
        C.passline(b, cam, *P_S, t, T_SUELTA + .3, .6, YEL, 1.0, 9)
    if T_SUELTA + 1.6 <= t < T_MIRA + .1:                                 # y arranca
        C.arrow(b, cam, B0[RAP], B_M[RAP], YEL, ease((t - T_SUELTA - 1.6) / 1.0), fade(t, T_SUELTA + 1.6, T_MIRA + .1))
    if T_MIRA + .9 <= t < T_OLMO:                                         # el central mira el balón
        C.ring(b, cam, *pos(CB, t), 2.6, RED, fade(t, T_MIRA + .9, T_OLMO))
    if T_OLMO + .25 <= t < T_GOL:                                         # Olmo al hueco
        C.passline(b, cam, *P_H, t, T_OLMO + .35, 1.1, YEL, 1.0, 9)
    # --- TAREA
    if drill_a > .02:
        C.drill_area(b, cam, -20, 20, 70, 105, drill_a * .9, every=17.5)
        C.minigoal(b, cam, 0, 70, drill_a, w=5.0, h=2.0)
    if T_T2 + 1.4 <= t < T_T2 + 2.0:                                      # recibe, pasa…
        C.passline(b, cam, *D_S, t, T_T2 + 1.5, .5, YEL, 1.0, 9)
    if T_T2 + 2.0 <= t < T_T3 + .3:                                       # …y arranca (antes de que se la devuelvan)
        C.arrow(b, cam, DR_S[SUE], DR_R[SUE], YEL, ease((t - T_T2 - 2.0) / 1.0), fade(t, T_T2 + 2.0, T_T3 + .3))
    if T_T3 + .3 <= t < T_T4:                                             # a dos toques, al hueco
        C.passline(b, cam, *D_H, t, T_T3 + .4, 1.2, YEL, 1.0, 9)
    if T_T5 + 1.0 <= t < T_T6:                                            # roban y atacan la otra portería
        C.arrow(b, cam, DR_T["d3"], D_TT[1], RED, ease((t - T_T5 - 1.0) / 1.4), fade(t, T_T5 + 1.0, T_T6))
    if T_T6 + .35 <= t < END:                                             # corrección: arranca al soltar
        C.arrow(b, cam, DR_S[SUE], DR_R[SUE], YEL, ease((t - T_T6 - .35) / 1.4), fade(t, T_T6 + .35, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RIV, match_a, COLOR, NAMES) for n in R0] + [(n, BAR, match_a, COLOR, NAMES) for n in B0]
    if drill_a > .02: people += [(n, (WHT if n == MIS else BAR) if n in DA else RIV, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_SUELTA < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == BAR, 1.0 if n in names else 0.0, below=(n == MIS))
    # --- etiquetas (una cada vez)
    if T_SUELTA + 1.9 <= t < T_MIRA:
        C.tag3d(b, cam, pos(RAP, t)[0], pos(RAP, t)[1] + 6, "NO SE PARA", YEL, fade(t, T_SUELTA + 1.9, T_MIRA, .2), fg=(16, 22, 40))
    if T_MIRA + 1.3 <= t < T_OLMO:
        C.tag3d(b, cam, pos(CB, t)[0] + 4, pos(CB, t)[1] - 4, "MIRA EL BALÓN", RED, fade(t, T_MIRA + 1.3, T_OLMO, .2), h=4.0)
    if T_OLMO + .5 <= t < T_GOL:
        C.tag3d(b, cam, 2, 90, "AL HUECO", YEL, fade(t, T_OLMO + .5, T_GOL, .2), fg=(16, 22, 40))
    if T_GOL + .4 <= t < T_TAREA:
        C.tag3d(b, cam, 7, 101, "2-1", YEL, fade(t, T_GOL + .4, T_TAREA, .2), fg=(16, 22, 40))
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, 0, 79, "4 CONTRA 3 · 40 x 35 m", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if T_T3 + .4 <= t < T_T4:
        C.tag3d(b, cam, pos(PON, t)[0] + 7, pos(PON, t)[1] - 3, "2 TOQUES", YEL, fade(t, T_T3 + .4, T_T4, .2), fg=(16, 22, 40))
    if T_T4 + .8 <= t < T_T5:
        C.tag3d(b, cam, 2.5, 100, "GOL x2", YEL, fade(t, T_T4 + .8, T_T5, .2), fg=(16, 22, 40))
    if T_T5 + 1.0 <= t < T_T6:
        C.tag3d(b, cam, *pos("d3", t), "ROBAN", RED, fade(t, T_T5 + 1.0, T_T6, .2), h=4.0)
    if T_T6 + .5 <= t < END:
        C.tag3d(b, cam, -13, 87, "AL SOLTAR", YEL, fade(t, T_T6 + .5, END, .2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_SUELTA + .2, "Barça 2-1 City", "minuto 78")
    if t < T_SUELTA + .2:
        C.question_top(b, t, 0.0, "", "", "DE LA TELE AL CAMPO · N.º 2", top=272)
    elif t < T_TAREA + .2:
        C.question_top(b, t, T_SUELTA + .2, "La suelta y", "no se queda mirando", "DE LA TELE AL CAMPO · N.º 2", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Suelta y llega", top=262)
    if T_SUELTA < t < T_TAREA: C.rec_tag(b, "Recreación de la idea", y=470)
    if t < END: C.caption(b, t, SUBS, size=58)
    if t >= END: C.endcard(b, t - END, "¿El pase de Olmo", "o la carrera?", "De la tele al campo n.º 2 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_GOL + .4, T_T4 + .8])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "22-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
