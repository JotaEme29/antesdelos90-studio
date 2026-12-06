"""De la tele al campo n.º 1 · Raphinha, 100 goles con el Barça saliendo del banquillo: el primero de la noche lo empezó una presión.
Barça 4-1 Celta (LaLiga, 05-12-2026): Raphinha entra en la segunda parte y marca el 3-0 y el 4-0 (su gol 100 con el Barça).
El 3-0: Fermín aprieta al lateral rival en su campo, el pase sale mal, Fermín asiste y marca Raphinha.
Pizarra = recreación de la idea, no de la jugada exacta. El rival (celeste) defiende la portería de arriba (z=105); el Barça presiona hacia arriba.
Base: queue/2026-12-07-explicado-01-defensa-adelantada/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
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
    "Raphinha salió del banquillo y llegó a cien goles con el Barça.",
    "Pero el primero de los dos lo empezó una presión.",
    "Fermín aprieta al lateral rival en su campo.",
    "Sin tiempo, el pase le sale mal.",
    "Error, pase de Fermín y gol de Raphinha.",
    "Tarea: medio campo, portero y cuatro salen jugando contra tres.",
    "Balón al lateral: uno salta y otro tapa el pase interior.",
    "El tercero espera cerca del área, como Raphinha.",
    "Si robáis, seis segundos para tirar.",
    "Robo y gol, tres puntos; si cruzan el medio, uno para ellos.",
    "Corrijo: ¿has saltado solo o con tu compañero?",
    "¿Tú presionas arriba o esperas en tu campo?",
]
KEYS = ["cien", "presión.", "aprieta", "mal.", "Error,", "gol", "salta", "tapa", "espera", "seis", "tres", "uno", "compañero?"]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_PERO, T_FER, T_SIN, T_ROBO, T_TAREA, T_T2, T_T3, T_T4, T_T5, T_T6, T_PREG) = (V.at(p) for p in (
    "Raphinha salió del banquillo", "Pero el primero de los", "Fermín aprieta al lateral", "Sin tiempo, el pase",
    "Error, pase de Fermín", "Tarea: medio campo, portero", "Balón al lateral: uno", "El tercero espera cerca",
    "Si robáis, seis segundos", "Robo y gol, tres", "Corrijo: ¿has saltado", "¿Tú presionas arriba"))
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
SUBS = [c for c in sentences() if T_PERO - .1 <= c[0] < T_PREG - .2]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). El rival saca desde su portería de arriba; el Barça presiona hacia arriba.
RAP, FER, LAT = "Raphinha", "Fermín", "r_lb"
R0 = {"r_gk": (0, 101), "r_cb1": (-9, 93), "r_cb2": (9, 93), LAT: (-25, 86), "r_rb": (25, 86), "r_m1": (-8, 80),
      "r_m2": (9, 80), "r_w1": (-22, 70), "r_w2": (22, 70), "r_9": (0, 64), "r_10": (-3, 72)}
B0 = {FER: (-16, 78), RAP: (2, 85), "b_9": (-2, 86), "b_w": (17, 80), "b_m1": (-6, 70), "b_m2": (8, 70),
      "b_d1": (-20, 54), "b_d2": (-7, 51), "b_d3": (7, 51), "b_d4": (20, 54), "b_gk": (0, 10)}
# Fermín salta al lateral
B_P = sh(B0, **{FER: (-22.5, 84), RAP: (0, 86), "b_9": (-6, 90)})
R_P = sh(R0, **{LAT: (-26, 87)})
# el pase sale mal y Fermín lo roba; Raphinha ya está dentro del área
B_R = sh(B_P, **{FER: (-18, 84), RAP: (-3, 93), "b_9": (6, 95)})
R_R = sh(R_P, **{"r_cb1": (-6, 95), "r_m1": (-12, 84)})
F = [
    (0.0,           R0, B0),
    (T_FER + .2,    R0, B0),
    (T_FER + 1.6,   R_P, B_P),
    (T_ROBO - .1,   R_P, B_P),
    (T_ROBO + 1.2,  R_R, B_R),
]
P_IN = ((-9, 93), (-25, 86))          # central → lateral
P_BAD = ((-26, 87), (-18.5, 83.6))    # el pase que sale mal
P_AS = ((-18, 84), (-3, 93))          # Fermín → Raphinha
P_SH = ((-3, 93), (1.5, 104.6))       # define
BALL = [(0.0, "r_cb1"), (T_PERO + .2, "r_cb1"), (T_PERO + .9, LAT), (T_SIN + .3, LAT), (T_SIN + .9, P_BAD[1]),
        (T_ROBO + .1, FER), (T_ROBO + .9, RAP), (T_ROBO + 1.7, RAP), (T_ROBO + 2.2, P_SH[1]), (T_TAREA, P_SH[1])]
COLOR = [(0.0, T_PERO, {RAP}),
         (T_PERO, T_FER, {FER, LAT, "r_cb1", RAP}),
         (T_FER, T_SIN, {FER, LAT, "r_cb1", "r_m1"}),
         (T_SIN, T_ROBO, {FER, LAT, "r_m1"}),
         (T_ROBO, T_TAREA, {FER, RAP, "r_gk", "r_cb1"})]
NAMES = [(0.0, T_PERO, {RAP}), (T_FER, T_SIN, {FER}), (T_ROBO + .6, T_TAREA, {RAP})]

# ---------------- TAREA (medio campo de arriba: z 52.5..105). Cinco (portero + cuatro) salen; tres presionan.
S5 = ("sgk", "s_c1", "s_c2", "s_l", "s_r"); SAL, TAP, ESP = "Salta", "Tapa", "Espera"; P3 = (SAL, TAP, ESP)
DR0 = {"sgk": (0, 101), "s_c1": (-9, 95), "s_c2": (9, 95), "s_l": (-20, 86), "s_r": (20, 86),
       SAL: (-12, 76), TAP: (2, 80), ESP: (6, 88)}
DR_J = sh(DR0, **{SAL: (-17.5, 84.5), TAP: (-11, 90)})                # uno salta, otro tapa el pase interior
DR_E = sh(DR_J, **{ESP: (0, 92)})                                      # el tercero, cerca del área
DR_R = sh(DR_E, **{SAL: (-14, 85), ESP: (-2, 94)})                     # robo: seis segundos
DR_O = sh(DR0, **{"s_l": (-18, 64), "s_c1": (-11, 80), SAL: (-12, 72), TAP: (-3, 78)})   # si salen jugando
FD = [
    (0.0,          DR0),
    (T_T2 + .9,    DR0),
    (T_T2 + 2.0,   DR_J),
    (T_T3 + .2,    DR_J),
    (T_T3 + 1.2,   DR_E),
    (T_T4 + .2,    DR_E),
    (T_T4 + 1.2,   DR_R),
    (T_T5 + 1.6,   DR_R),
    (T_T5 + 1.9,   DR0),
    (T_T5 + 3.0,   DR_O),
    (T_T6 - .1,    DR_O),
    (T_T6 + .6,    DR_J),
]
D_IN = ((-9, 95), (-20, 86))
D_AS = ((-14, 85), (-2, 94)); D_SH = ((-2, 94), (1.5, 104.6))
DBALL = [(0.0, "sgk"), (T_T2 - .1, "sgk"), (T_T2 + .3, "s_c1"), (T_T2 + .6, "s_c1"), (T_T2 + 1.3, "s_l"),
         (T_T4 + .1, "s_l"), (T_T4 + .5, SAL), (T_T4 + 1.4, SAL), (T_T4 + 2.0, ESP), (T_T5 + .2, ESP), (T_T5 + .7, D_SH[1]),
         (T_T5 + 1.6, D_SH[1]), (T_T5 + 1.9, "s_c1"), (T_T5 + 3.0, "s_l"), (T_T6 - .1, "s_l"), (T_T6 + .4, "sgk")]
DA = set(P3)
DCOLOR = [(T_TAREA, T_T2, {*P3, "s_l", "s_c1", "sgk"}),
          (T_T2, T_T3, {SAL, TAP, "s_l", "s_c1"}),
          (T_T3, T_T4, {ESP, SAL, TAP}),
          (T_T4, T_T5, {SAL, ESP, "s_l"}),
          (T_T5, T_T6, {ESP, "s_l", "sgk"}),
          (T_T6, 999, {SAL, TAP})]
DNAMES = [(T_T2 + .4, T_T3, {SAL, TAP}), (T_T3, T_T4, {ESP})]

MID = dict(el=66, d=92, tx=0, tz=58, az=180, cy=860)
HOOK = dict(el=62, d=118, tx=-4, tz=54, az=180, cy=800)
CLOSE = dict(el=64, d=98, tx=-10, tz=84, az=180, cy=820)
PRESS3D = dict(el=46, d=80, tx=-20, tz=84, az=196, cy=900)
GOAL = dict(el=62, d=104, tx=-4, tz=86, az=180, cy=820)
DRILL = dict(el=68, d=90, tx=-5, tz=80, az=180, cy=840)
CAMK = [
    (0.0,            HOOK),               # gancho: Raphinha, con el Barça presionando arriba
    (T_PERO + .2,    HOOK),
    (T_FER - .2,     CLOSE),              # el balón va al lateral
    (T_FER + .8,     PRESS3D),            # el único momento en 3D: Fermín aprieta
    (T_SIN + 1.0,    PRESS3D),
    (T_ROBO + .2,    GOAL),               # robo, pase y gol
    (T_TAREA + .3,   GOAL),
    (T_TAREA + 1.5,  DRILL),              # la tarea en medio campo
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
    if T_PERO + .1 <= t < T_FER:                                        # el central se la da al lateral
        C.passline(b, cam, *P_IN, t, T_PERO + .2, .7, YEL, 1.0, 9)
    if T_FER + .3 <= t < T_SIN:                                         # Fermín aprieta
        C.pressure(b, cam, pos(FER, t), pos(LAT, t), RED, fade(t, T_FER + .3, T_SIN))
    if T_SIN + .2 <= t < T_ROBO:                                        # el pase que sale mal
        C.passline(b, cam, *P_BAD, t, T_SIN + .3, .6, RED, 1.0, 9)
    if T_ROBO + .05 <= t < T_TAREA:                                     # robo → Raphinha → gol
        C.passline(b, cam, *P_AS, t, T_ROBO + .1, .8, YEL, 1.0, 9)
    # --- TAREA en el propio campo
    if drill_a > .02:
        C.drill_area(b, cam, -34, 34, 52.5, 105, drill_a, every=17.5)
    if T_T2 + 1.0 <= t < T_T3:                                          # uno salta…
        C.arrow(b, cam, DR0[SAL], DR_J[SAL], YEL, ease((t - T_T2 - 1.0) / 1.0), fade(t, T_T2 + 1.0, T_T3))
    if T_T3 + .2 <= t < T_T4:                                           # …y el tercero espera
        C.ring(b, cam, *pos(ESP, t), 2.8, YEL, fade(t, T_T3 + .2, T_T4))
    if T_T4 + 1.3 <= t < T_T5:                                          # robo: pase al que espera
        C.passline(b, cam, *D_AS, t, T_T4 + 1.4, .6, YEL, 1.0, 9)
    if T_T5 + 1.9 <= t < T_T6:                                          # si salen jugando, punto para ellos
        C.arrow(b, cam, DR0["s_l"], DR_O["s_l"], RED, ease((t - T_T5 - 1.9) / 1.1), fade(t, T_T5 + 1.9, T_T6))
    if T_T6 + .5 <= t < END:                                            # ¿solo o con tu compañero?
        C.tether(b, cam, pos(SAL, t), pos(TAP, t), YEL, fade(t, T_T6 + .5, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RIV, match_a, COLOR, NAMES) for n in R0] + [(n, BAR, match_a, COLOR, NAMES) for n in B0]
    if drill_a > .02: people += [(n, BAR if n in DA else RIV, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_PERO < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == BAR, 1.0 if n in names else 0.0, below=(n in (TAP,)))
    # --- etiquetas (una cada vez)
    if T_FER + 1.0 <= t < T_SIN:
        C.tag3d(b, cam, pos(LAT, t)[0] + 1, pos(LAT, t)[1] + 10, "SIN TIEMPO", RED, fade(t, T_FER + 1.0, T_SIN, .2), h=4.0)
    if T_SIN + .9 <= t < T_ROBO:
        C.tag3d(b, cam, *P_BAD[1], "MAL PASE", RED, fade(t, T_SIN + .9, T_ROBO, .2), h=4.0)
    if T_ROBO + 2.2 <= t < T_TAREA:
        C.tag3d(b, cam, 1.5, 100, "3-0", YEL, fade(t, T_ROBO + 2.2, T_TAREA, .2), fg=(16, 22, 40))
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, -4, 72, "5 CONTRA 3", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if T_T4 + .5 <= t < T_T4 + 2.3:
        C.tag3d(b, cam, *pos(SAL, t), "ROBO: 6 S", YEL, fade(t, T_T4 + .5, T_T4 + 2.3, .2), fg=(16, 22, 40))
    if T_T5 + .7 <= t < T_T5 + 2.0:
        C.tag3d(b, cam, 1.5, 100, "+3", YEL, fade(t, T_T5 + .7, T_T5 + 2.0, .2), fg=(16, 22, 40))
    if T_T5 + 3.0 <= t < T_T6:
        C.tag3d(b, cam, *pos("s_l", t), "+1 ELLOS", RED, fade(t, T_T5 + 3.0, T_T6, .2), h=4.0)
    if T_T6 + .8 <= t < END:
        C.tag3d(b, cam, *pos(SAL, t), "¿JUNTOS?", YEL, fade(t, T_T6 + .8, END, .2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_PERO + .2, "Gol 100…", "desde el banco")
    if t < T_PERO + .2:
        C.question_top(b, t, 0.0, "", "", "DE LA TELE AL CAMPO · N.º 1", top=272)
    elif t < T_TAREA + .2:
        C.question_top(b, t, T_PERO + .2, "El gol que", "empieza presionando", "DE LA TELE AL CAMPO · N.º 1", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Salta uno, tapa otro", top=262)
    if T_PERO < t < T_TAREA: C.rec_tag(b, "Recreación", y=470)
    if t < END: C.caption(b, t, SUBS, size=58)
    if t >= END: C.endcard(b, t - END, "¿Presionas arriba", "o esperas?", "De la tele al campo n.º 1 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_ROBO + 2.2, T_T5 + .7])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "127-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
