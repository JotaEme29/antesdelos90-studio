"""Explicado por un entrenador n.º 1 · La defensa adelantada (trampa del fuera de juego) del Barça de Flick.
Gancho: Mbappé cayó 8 veces en fuera de juego en el Real Madrid 0-4 Barça (LaLiga, 26-10-2024) (CBS Sports, Yahoo/StatMuse).
Una idea: la línea no sube por correr, sube cuando el balón está tapado (el pasador presionado) y corre atrás cuando está descubierto.
El Barça (azulgrana) defiende la portería de arriba (z=105); el Madrid (blanco) ataca hacia arriba. La tarea se juega en el propio campo (motor v3.16).
Base: queue/2026-12-05-simeone-sin-crack/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); RMA = (236, 236, 236); GREY = C.GREY

# ---------------- GUION (la primera frase es el gancho: nombre + dato)
SCRIPT = [
    "Mbappé cayó ocho veces en fuera de juego en el Clásico del 0-4 de 2024.",
    "No es mala suerte: así defiende el Barça de Flick.",
    "Defiende lejos de su portería, a veces en medio campo.",
    "Pasador presionado, balón tapado: la línea sube.",
    "Pasador con tiempo, balón descubierto: la línea corre atrás.",
    "Tarea: cuatro defensas y un mediocampista.",
    "Enfrente, tres atacantes y el pasador en el centro.",
    "El mediocampista sale a presionarle.",
    "Si llega, «arriba»: suben los cuatro a la vez.",
    "Si no llega, corren atrás de perfil.",
    "Punto por cada fuera de juego; gol encajado, doble.",
    "Corrijo: ¿quién ha dado la orden?",
    "¿Tú defenderías tan arriba o esperarías atrás?",
]
KEYS = ["ocho", "Flick.", "lejos", "tapado:", "sube.", "descubierto:", "atrás.", "presionarle.", "«arriba»:", "vez.", "perfil.", "Punto", "doble.", "orden?"]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_NO, T_LEJ, T_TAP, T_DES, T_TAREA, T_T2, T_T3, T_T4, T_T5, T_T6, T_PREG) = (V.at(p) for p in (
    "Mbappé cayó ocho veces", "No es mala suerte", "Defiende lejos de su", "Pasador presionado, balón tapado", "Pasador con tiempo",
    "Tarea: cuatro defensas", "El mediocampista sale a", "Si llega, «arriba»", "Si no llega, corren", "Punto por cada fuera",
    "Corrijo: ¿quién ha dado", "¿Tú defenderías tan arriba"))
T_CTX = T_NO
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
SUBS = [c for c in sentences() if T_NO - .1 <= c[0] < T_PREG - .2]

def sh(d, **over):
    out = dict(d); out.update(over); return out

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). El Madrid ataca hacia arriba; el Barça defiende la portería de arriba.
MBA, PAS = "Mbappé", "m_pas"
LINE = ("b_lb", "b_c1", "b_c2", "b_rb")
def line_at(z, spread=(-22, -7, 7, 22)): return {n: (x, z) for n, x in zip(LINE, spread)}
M0 = {"m_gk": (0, 6), "m_cb1": (-9, 27), "m_cb2": (9, 27), "m_lb": (-25, 34), "m_rb": (25, 34), "m_m1": (-11, 46),
      PAS: (1, 43), "m_m2": (13, 47), "m_w1": (-21, 57), MBA: (0.5, 58), "m_w2": (20, 57)}
B0 = {"b_gk": (0, 86), **line_at(61), "b_m1": (-9, 51), "b_m2": (9, 51), "b_pr": (3, 49), "b_f1": (-14, 38), "b_f2": (14, 38), "b_9": (0, 33)}
# gancho: Mbappé arranca a la espalda, el pase sale tarde: fuera de juego
M_H = sh(M0, **{MBA: (3, 68)})
# balón tapado: el medio aprieta al pasador y la línea sube
B_T = sh(B0, **line_at(55), b_pr=(1.5, 45.5), b_m1=(-8, 48), b_m2=(8, 48))
M_T = sh(M0, **{MBA: (5, 53), "m_w1": (-21, 52), "m_w2": (20, 52)})
# balón descubierto: el medio no llega, el pasador levanta la cabeza; la línea corre atrás
B_D = sh(B0, **line_at(70), b_pr=(7, 52), b_m1=(-8, 56), b_m2=(10, 56))
M_D = sh(M0, **{PAS: (1, 47), MBA: (5, 66), "m_w1": (-21, 64), "m_w2": (20, 64)})
F = [
    (0.0,           M0, B0),
    (.4,            M0, B0),
    (1.6,           M_H, B0),
    (T_NO - .2,     M_H, B0),
    (T_NO + .6,     M0, B0),
    (T_TAP + .3,    M0, B0),
    (T_TAP + 1.9,   M_T, B_T),
    (T_DES + .1,    M_T, B_T),
    (T_DES + .5,    M0, B0),
    (T_DES + 2.2,   M_D, B_D),
]
P_HOOK = ((1, 43), (3, 68))
BALL = [(0.0, PAS), (.85, PAS), (1.55, P_HOOK[1]), (T_NO - .2, P_HOOK[1]), (T_NO + .2, PAS), (T_TAREA, PAS)]
COLOR = [(0.0, T_NO, {MBA, PAS, *LINE}),
         (T_NO, T_LEJ, {*LINE, MBA}),
         (T_LEJ, T_TAP, {*LINE, "b_gk"}),
         (T_TAP, T_DES, {PAS, "b_pr", *LINE}),
         (T_DES, T_TAREA, {PAS, "b_pr", *LINE})]
NAMES = [(0.0, 1.7, {MBA})]

# ---------------- TAREA (medio campo de arriba: z 52.5..105, portería y portero del Barça; el pasador en la línea de medio campo)
D4 = ("d1", "d2", "d3", "d4"); DM, DP, A3 = "Mediocampista", "Pasador", ("a1", "a2", "a3")
def dline(z): return {n: (x, z) for n, x in zip(D4, (-21, -7, 7, 21))}
DR0 = {**dline(76), "dgk": (0, 102), DM: (0, 63), DP: (0, 54), "a1": (-15, 74), "a2": (1, 75), "a3": (15, 74)}
DA = {*D4, DM, "dgk"}
DR_P = sh(DR0, **{DM: (0.8, 57.5)})                                       # el medio llega al pasador
DR_U = sh(DR_P, **dline(70), a1=(-15, 70.5), a2=(1, 71), a3=(15, 70.5))   # ¡arriba!: los cuatro a la vez
DR_N = sh(DR0, **{DM: (5, 66)})                                           # no llega
DR_B = sh(DR_N, **dline(84), a1=(-15, 82), a2=(1, 83), a3=(15, 82))       # corren atrás de perfil
DR_O = sh(DR_U, a2=(3, 79))                                               # el delantero se va pronto: fuera de juego
FD = [
    (0.0,          DR0),
    (T_T2 + .3,    DR0),
    (T_T2 + 1.5,   DR_P),
    (T_T3 + .4,    DR_P),
    (T_T3 + 1.6,   DR_U),
    (T_T4 - .1,    DR_U),
    (T_T4 + .3,    DR0),
    (T_T4 + .6,    DR_N),
    (T_T4 + 2.0,   DR_B),
    (T_T5 - .1,    DR_B),
    (T_T5 + .5,    DR_U),
    (T_T5 + 1.5,   DR_O),
    (T_T6,         DR_O),
    (T_T6 + .5,    DR_U),
]
D_PASS = ((0, 54.5), (3, 79))
DBALL = [(0.0, DP), (T_T5 + 1.2, DP), (T_T5 + 1.8, D_PASS[1]), (T_T6 + .3, D_PASS[1]), (T_T6 + .6, DP)]
DCOLOR = [(T_TAREA, T_T2, {*D4, DM, DP, *A3}),
          (T_T2, T_T3, {DM, DP, "d2", "d3"}),
          (T_T3, T_T4, {*D4, DM}),
          (T_T4, T_T5, {*D4, DP}),
          (T_T5, T_T6, {*D4, "a2"}),
          (T_T6, 999, {"d2", "d3", "d1", "d4"})]
DNAMES = [(T_T2, T_T3, {DM}), (T_T4, T_T5, {DP})]

FULL = dict(el=64, d=104, tx=0, tz=62, az=180, cy=860)
MID = dict(el=66, d=92, tx=0, tz=58, az=180, cy=860)
HOOK = dict(el=62, d=122, tx=0, tz=77, az=180, cy=800)
LEJ = dict(el=62, d=116, tx=0, tz=74, az=180, cy=820)
TAP3D = dict(el=48, d=84, tx=0, tz=53, az=168, cy=900)
DRILL = dict(el=68, d=96, tx=0, tz=74, az=180, cy=840)
CAMK = [
    (0.0,           HOOK),                # gancho: Mbappé arranca a la espalda (la línea, por encima del título)
    (T_NO - .1,     HOOK),
    (T_NO + .9,     MID),
    (T_LEJ - .1,    MID),
    (T_LEJ + 1.0,   LEJ),                 # lejos de su portería
    (T_TAP - .1,    LEJ),
    (T_TAP + 1.0,   TAP3D),               # el único momento en 3D: balón tapado, la línea sube
    (T_DES + .2,    TAP3D),
    (T_DES + 1.2,   MID),                 # balón descubierto: atrás
    (T_TAREA + .3,  MID),
    (T_TAREA + 1.5, DRILL),               # la tarea en medio campo
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    if n in DR0: return track([(f[0], f[1][n]) for f in FD], t)
    side = 1 if n in M0 else 2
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
def line_z(t, tab):
    return sum(pos(n, t)[1] for n in tab) / len(tab)
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(b, cam)
    match_a = 1 - ease((t - T_TAREA - .2) / .6); drill_a = ease((t - T_TAREA - .6) / .6)
    # --- PARTIDO: un dibujo cada vez
    if .75 <= t < T_NO - .2:                                            # el pase tarde
        C.passline(b, cam, *P_HOOK, t, .85, .7, YEL, 1.0, 9)
    if T_NO + .5 <= t < T_LEJ:                                          # la línea, en el medio campo
        C.lineband(b, cam, line_z(t, LINE), YEL, fade(t, T_NO + .5, T_LEJ), None)
    if T_LEJ + 1.0 <= t < T_TAP:                                        # lejos de su portería
        C.gap(b, cam, 21, 61, 104, YEL, fade(t, T_LEJ + 1.0, T_TAP), "LEJOS", grow=ease((t - T_LEJ - 1.0) / .9), label_z=84)
    if T_TAP + .2 <= t < T_DES:                                         # presión al pasador
        C.pressure(b, cam, pos("b_pr", t), pos(PAS, t), (240, 56, 56), fade(t, T_TAP + .2, T_DES))
    if T_TAP + 1.9 <= t < T_DES:                                        # la línea sube
        C.lineband(b, cam, line_z(t, LINE), YEL, fade(t, T_TAP + 1.9, T_DES), None, zfrom=61)
    if T_DES + 2.2 <= t < T_TAREA:                                      # la línea corre atrás
        C.lineband(b, cam, line_z(t, LINE), YEL, fade(t, T_DES + 2.2, T_TAREA), None, zfrom=61)
    # --- TAREA en el propio campo
    if drill_a > .02:
        C.drill_area(b, cam, -34, 34, 52.5, 105, drill_a, every=17.5)
    if T_T2 + .2 <= t < T_T3:                                           # el medio sale a presionar
        C.arrow(b, cam, (0, 63), (0.8, 58.5), YEL, ease((t - T_T2 - .2) / 1.2), fade(t, T_T2 + .2, T_T3))
    if T_T3 + 1.5 <= t < T_T4:                                          # suben los cuatro a la vez
        C.lineband(b, cam, line_z(t, D4), YEL, fade(t, T_T3 + 1.5, T_T4), None, zfrom=76)
    if T_T4 + 2.0 <= t < T_T5:                                          # corren atrás
        C.lineband(b, cam, line_z(t, D4), YEL, fade(t, T_T4 + 2.0, T_T5), None, zfrom=76)
    if T_T5 + 1.1 <= t < T_T6:                                          # pase al que se fue pronto
        C.passline(b, cam, *D_PASS, t, T_T5 + 1.2, .6, YEL, 1.0, 9)
    if T_T6 + .5 <= t < END:                                            # ¿quién ha dado la orden?
        for n in ("d2", "d3"): C.ring(b, cam, *pos(n, t), 2.6, YEL, fade(t, T_T6 + .5, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, RMA, match_a, COLOR, NAMES) for n in M0] + [(n, BAR, match_a, COLOR, NAMES) for n in B0]
    if drill_a > .02: people += [(n, BAR if n in DA else RMA, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_NO < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == BAR, 1.0 if n in names else 0.0, below=(n in (DP,)))
    # --- etiquetas (una cada vez)
    if 1.7 <= t < T_NO:
        C.tag3d(b, cam, *pos(MBA, t), "FUERA DE JUEGO", (240, 56, 56), fade(t, 1.7, T_NO, .2), h=4.0)
    if T_TAP + .9 <= t < T_DES:
        C.tag3d(b, cam, pos(PAS, t)[0] + 7, pos(PAS, t)[1], "TAPADO", YEL, fade(t, T_TAP + .9, T_DES, .2), fg=(16, 22, 40))
    if T_DES + 1.0 <= t < T_TAREA:
        C.tag3d(b, cam, pos(PAS, t)[0] - 9, pos(PAS, t)[1], "DESCUBIERTO", (240, 56, 56), fade(t, T_DES + 1.0, T_TAREA, .2), h=4.0)
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, 0, 90, "4+1 c 3+PASADOR", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if T_T3 + .4 <= t < T_T3 + 2.2:
        C.tag3d(b, cam, *pos("d2", t), "¡ARRIBA!", YEL, fade(t, T_T3 + .4, T_T3 + 2.2, .2), fg=(16, 22, 40))
    if T_T4 + 1.0 <= t < T_T5:
        C.tag3d(b, cam, *pos("d3", t), "DE PERFIL", YEL, fade(t, T_T4 + 1.0, T_T5, .2), fg=(16, 22, 40))
    if T_T5 + 1.9 <= t < T_T6:
        C.tag3d(b, cam, *pos("a2", t), "+1 PUNTO", YEL, fade(t, T_T5 + 1.9, T_T6, .2), fg=(16, 22, 40))
    if T_T6 + .8 <= t < END:
        C.tag3d(b, cam, *pos("d2", t), "¿LA ORDEN?", YEL, fade(t, T_T6 + .8, END, .2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_NO + .2, "8 fueras de juego…", "en un Clásico")
    if t < T_NO + .2:
        C.question_top(b, t, 0.0, "", "", "EXPLICADO POR UN ENTRENADOR · N.º 1", top=272)
    elif t < T_TAREA + .2:
        C.question_top(b, t, T_NO + .2, "La defensa", "adelantada", "EXPLICADO POR UN ENTRENADOR · N.º 1", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Balón tapado: ¡arriba!", top=262)
    if T_NO < t < T_TAREA: C.rec_tag(b, "Recreación", y=470)
    if t < END: C.caption(b, t, SUBS, size=58)
    if t >= END: C.endcard(b, t - END, "¿Tan arriba", "o atrás?", "Explicado n.º 1 · Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[1.6, T_T5 + 1.8])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "682-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
