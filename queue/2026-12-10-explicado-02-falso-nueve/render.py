"""Explicado por un entrenador n.º 2 · El falso 9: Messi en el Real Madrid 2-6 Barça (LaLiga, 02-05-2009, Bernabéu).
Gancho: Messi marcó dos en el 2-6 jugando de nueve sin serlo (FC Barcelona, StatsBomb/Álex Delmàs).
Una idea: el falso nueve arranca arriba y baja con los medios; los centrales se quedan sin referencia
(Messi a Varsky: «no quiero que los centrales tengan la referencia»; Xavi en BeSoccer). Si salen, Eto'o y Henry pican a su espalda;
si se quedan, recibe solo y gira. El Madrid (blanco) defiende la portería de arriba (z=105); el Barça ataca hacia arriba.
Base: queue/2026-12-06-tele-01-raphinha-presion/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RMA = (236, 236, 236); GREY = C.GREY; RED = (240, 56, 56)

# ---------------- GUION (la primera frase es el gancho: nombre + dato)
SCRIPT = [
    "Messi marcó dos en el 2-6 del Bernabéu… jugando de nueve sin serlo.",
    "Es el falso nueve: arranca arriba y baja con los medios.",
    "Los centrales se quedan sin referencia.",
    "Si salen con él, Eto'o y Henry pican a su espalda.",
    "Si se quedan, Messi recibe solo y gira.",
    "Tarea: dos centrales y un medio contra un nueve, dos extremos y un pasador.",
    "El nueve baja a la zona entre líneas a pedirla.",
    "Gol solo si la jugada pasa por él.",
    "Si un central le sigue, al extremo que pica; si no, gira.",
    "Corrijo: ¿has mirado al central antes de bajar?",
    "¿Prefieres un nueve de área o un falso nueve?",
]
KEYS = ["dos", "nueve", "baja", "referencia.", "espalda.", "solo", "gira.", "entre", "pasa", "pica;", "mirado", "falso"]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_FALSO, T_REF, T_SAL, T_QUE, T_TAREA, T_T2, T_T3, T_T4, T_T5, T_PREG) = (V.at(p) for p in (
    "Messi marcó dos en", "Es el falso nueve", "Los centrales se quedan", "Si salen con él", "Si se quedan, Messi",
    "Tarea: dos centrales contra", "El nueve baja a", "Gol solo si la", "Si un central le", "Corrijo: ¿has mirado",
    "¿Prefieres un nueve de"))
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
SUBS = [c for c in sentences() if T_FALSO - .1 <= c[0] < T_PREG - .2]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). El Madrid defiende arriba; el Barça ataca hacia arriba.
MES, ETO, HEN, CB1, CB2 = "Messi", "Eto'o", "Henry", "m_cb1", "m_cb2"
R0 = {"m_gk": (0, 101), CB1: (-7, 89), CB2: (7, 89), "m_lb": (-24, 86), "m_rb": (24, 86), "m_m1": (-8, 75),
      "m_m2": (8, 75), "m_w1": (-22, 73), "m_w2": (22, 73), "m_f1": (-5, 60), "m_f2": (5, 60)}
B0 = {MES: (0, 92), HEN: (-21, 84), ETO: (21, 84), "b_x": (-8, 67), "b_i": (8, 67), "b_p": (0, 60),
      "b_lb": (-27, 66), "b_rb": (27, 66), "b_c1": (-9, 50), "b_c2": (9, 50), "b_gk": (0, 10)}
B_D = sh(B0, **{MES: (1, 80)})                                   # baja entre líneas
R_F = sh(R0, **{CB1: (0, 82.5), "m_lb": (-23, 87)})               # un central sale con él
B_F = sh(B_D, **{ETO: (10, 97), HEN: (-17, 92)})                  # Eto'o pica a su espalda
B_G = sh(B_D, **{MES: (1, 82)})                                   # se quedan: recibe y gira
F = [
    (0.0,           R0, B0),
    (T_FALSO + .5,  R0, B0),
    (T_FALSO + 2.0, R0, B_D),
    (T_SAL + .2,    R0, B_D),
    (T_SAL + 1.4,   R_F, B_F),
    (T_QUE - .1,    R_F, B_F),
    (T_QUE + .7,    R0, B_D),
    (T_QUE + 1.8,   R0, B_G),
]
P_IN = ((0, 60), (1, 80)); P_ETO = ((1, 81.5), (10, 97))
BALL = [(0.0, "b_p"), (T_REF + .1, "b_p"), (T_REF + .8, MES), (T_SAL + 1.0, MES), (T_SAL + 1.7, ETO), (T_QUE - .1, ETO),
        (T_QUE + .5, "b_p"), (T_QUE + .9, "b_p"), (T_QUE + 1.5, MES), (T_TAREA, MES)]
COLOR = [(0.0, T_FALSO, {MES}),
         (T_FALSO, T_REF, {MES, CB1, CB2}),
         (T_REF, T_SAL, {MES, CB1, CB2}),
         (T_SAL, T_QUE, {MES, CB1, CB2, ETO, HEN}),
         (T_QUE, T_TAREA, {MES, CB1, CB2})]
NAMES = [(0.0, T_REF + 1.0, {MES}), (T_SAL + .3, T_SAL + 1.8, {ETO, HEN}), (T_QUE, T_TAREA, {MES})]

# ---------------- TAREA (medio campo de arriba: z 52.5..105): portero y dos centrales contra nueve, dos extremos y pasador.
NUE, EX1, EX2, PAS, DC1, DC2 = "Nueve", "e1", "Extremo", "Pasador", "Central", "d_c2"
DR0 = {"dgk": (0, 101), DC1: (-6, 89), DC2: (6, 89), "d_m": (-9, 70), NUE: (0, 93), EX1: (-19, 85), EX2: (19, 85), PAS: (0, 62)}
DR_B = sh(DR0, **{NUE: (0, 78)})                                  # baja a pedirla
DR_S = sh(DR_B, **{DC1: (-1, 81.5)})                              # el central le sigue
DR_P = sh(DR_S, **{EX2: (8, 97)})                                 # el extremo pica
DR_G = sh(DR_B, **{NUE: (0, 80)})                                 # nadie le sigue: gira
FD = [
    (0.0,          DR0),
    (T_T2 + .3,    DR0),
    (T_T2 + 1.6,   DR_B),
    (T_T4 + .1,    DR_B),
    (T_T4 + .7,    DR_S),
    (T_T4 + 1.5,   DR_P),
    (T_T4 + 2.8,   DR_P),
    (T_T4 + 3.2,   DR_G),
    (T_T5 - .1,    DR_G),
    (T_T5 + .5,    DR_S),
]
D_IN = ((0, 62.5), (0, 78)); D_PIC = ((0, 79.5), (8, 97))
DBALL = [(0.0, PAS), (T_T3 + .2, PAS), (T_T3 + .9, NUE), (T_T4 + 1.5, NUE), (T_T4 + 2.1, EX2), (T_T4 + 2.8, EX2),
         (T_T4 + 3.2, NUE), (T_T5 + .5, NUE)]
DA = {NUE, EX1, EX2, PAS}
DCOLOR = [(T_TAREA, T_T2, {NUE, EX1, EX2, PAS, DC1, DC2}),
          (T_T2, T_T3, {NUE, DC1, DC2}),
          (T_T3, T_T4, {NUE, PAS}),
          (T_T4, T_T5, {NUE, DC1, EX2}),
          (T_T5, 999, {NUE, DC1})]
DNAMES = [(T_T2, T_T3, {NUE}), (T_T4 + .8, T_T4 + 2.8, {EX2, DC1}), (T_T5, 999, {DC1})]
ZONE = [(-14, 74), (14, 74), (14, 83), (-14, 83)]

HOOK = dict(el=62, d=118, tx=0, tz=58, az=180, cy=800)
CLOSE = dict(el=64, d=100, tx=0, tz=80, az=180, cy=820)
REF3D = dict(el=44, d=80, tx=0, tz=80, az=172, cy=900)
WIDE = dict(el=64, d=108, tx=0, tz=80, az=180, cy=820)
DRILL = dict(el=68, d=90, tx=0, tz=80, az=180, cy=840)
CAMK = [
    (0.0,            HOOK),               # gancho: Messi de nueve
    (T_FALSO + .1,   HOOK),
    (T_FALSO + 1.3,  CLOSE),              # baja con los medios
    (T_REF - .1,     CLOSE),
    (T_REF + .9,     REF3D),              # el único momento en 3D: los centrales sin referencia
    (T_SAL - .1,     REF3D),
    (T_SAL + .9,     WIDE),               # si salen: Eto'o y Henry a la espalda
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
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(b, cam)
    match_a = 1 - ease((t - T_TAREA - .2) / .6); drill_a = ease((t - T_TAREA - .6) / .6)
    # --- PARTIDO: un dibujo cada vez
    if T_FALSO + .4 <= t < T_REF:                                       # baja con los medios
        C.arrow(b, cam, B0[MES], B_D[MES], YEL, ease((t - T_FALSO - .4) / 1.3), fade(t, T_FALSO + .4, T_REF))
    if T_REF + .2 <= t < T_SAL:                                         # sin referencia: nadie le marca
        C.gap(b, cam, 0, 82, 89, YEL, fade(t, T_REF + .2, T_SAL), None, grow=ease((t - T_REF - .2) / .8))
    if T_SAL + .4 <= t < T_QUE:                                         # Eto'o pica a la espalda
        C.passline(b, cam, *P_ETO, t, T_SAL + 1.0, .7, YEL, 1.0, 9)
    if T_QUE + .8 <= t < T_TAREA:                                       # recibe solo y gira
        C.arrow(b, cam, (1, 83), (1, 95), YEL, ease((t - T_QUE - 1.6) / .9), fade(t, T_QUE + 1.6, T_TAREA))
    # --- TAREA en el propio campo
    if drill_a > .02:
        C.drill_area(b, cam, -34, 34, 52.5, 105, drill_a, every=17.5)
    if T_T2 + .1 <= t < T_T4:                                           # la zona entre líneas
        C.zone(b, cam, ZONE, YEL, fade(t, T_T2 + .1, T_T4) * .8, fill=40)
    if T_T4 + .9 <= t < T_T5:                                           # al extremo que pica
        C.passline(b, cam, *D_PIC, t, T_T4 + 1.5, .6, YEL, 1.0, 9)
    if T_T5 + .5 <= t < END:                                            # ¿has mirado al central?
        C.tether(b, cam, pos(NUE, t), pos(DC1, t), YEL, fade(t, T_T5 + .5, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RMA, match_a, COLOR, NAMES) for n in R0] + [(n, BAR, match_a, COLOR, NAMES) for n in B0]
    if drill_a > .02: people += [(n, BAR if n in DA else RMA, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_FALSO < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == BAR, 1.0 if n in names else 0.0, below=(n in (DC1, HEN)))
    # --- etiquetas (una cada vez)
    if T_FALSO + 2.0 <= t < T_REF:
        C.tag3d(b, cam, pos(MES, t)[0] - 9, pos(MES, t)[1], "BAJA", YEL, fade(t, T_FALSO + 2.0, T_REF, .2), fg=(16, 22, 40))
    if T_REF + 1.0 <= t < T_SAL:
        C.tag3d(b, cam, *pos(MES, t), "SIN MARCA", YEL, fade(t, T_REF + 1.0, T_SAL, .2), fg=(16, 22, 40))
    if T_SAL + 1.8 <= t < T_QUE:
        C.tag3d(b, cam, *pos(ETO, t), "A LA ESPALDA", YEL, fade(t, T_SAL + 1.8, T_QUE, .2), fg=(16, 22, 40))
    if T_QUE + 1.7 <= t < T_TAREA:
        C.tag3d(b, cam, pos(MES, t)[0] - 8, pos(MES, t)[1], "GIRA", YEL, fade(t, T_QUE + 1.7, T_TAREA, .2), fg=(16, 22, 40))
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, 0, 70, "3 c 4", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if T_T3 + .9 <= t < T_T4:
        C.tag3d(b, cam, pos(NUE, t)[0] - 8, pos(NUE, t)[1], "PASA POR ÉL", YEL, fade(t, T_T3 + .9, T_T4, .2), fg=(16, 22, 40))
    if T_T4 + 3.2 <= t < T_T5:
        C.tag3d(b, cam, pos(NUE, t)[0] - 8, pos(NUE, t)[1], "SI NO, GIRA", YEL, fade(t, T_T4 + 3.2, T_T5, .2), fg=(16, 22, 40))
    if T_T5 + .8 <= t < END:
        C.tag3d(b, cam, pos(NUE, t)[0] - 8, pos(NUE, t)[1] - 2, "¿HAS MIRADO?", YEL, fade(t, T_T5 + .8, END, .2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_FALSO + .2, "Messi de nueve…", "sin ser nueve")
    if t < T_FALSO + .2:
        C.question_top(b, t, 0.0, "", "", "EXPLICADO POR UN ENTRENADOR · N.º 2", top=272)
    elif t < T_TAREA + .2:
        C.question_top(b, t, T_FALSO + .2, "El falso 9", "de Guardiola", "EXPLICADO POR UN ENTRENADOR · N.º 2", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Baja, mira y elige", top=262)
    if T_FALSO < t < T_TAREA: C.rec_tag(b, "Recreación", y=470)
    if t < END: C.caption(b, t, SUBS, size=58)
    if t >= END: C.endcard(b, t - END, "¿Nueve de área", "o falso nueve?", "Explicado n.º 2 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_SAL + 1.7, T_T4 + 2.1])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "130-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
