"""¿Pueden tus jugadores ganar a 11 conos? Historia de entrenador (formato «Píldora del míster», modo realista v3.14),
con la voz de Miguel. Una idea: con conos se repite el gesto, pero no se aprende a decidir con una marca encima.
Toda la semana conos → 25-0 a once conos → siguiente partido, rival de tu nivel, 0-5 al descanso → cómo entrenarlo.
Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BLU, BLU_S = (34, 96, 206), (16, 26, 52)
RED, RED_S = (204, 40, 46), (236, 236, 236)
GKC = (240, 196, 40)

SCRIPT = [
    "¿Tus jugadores le ganan a once conos?",
    "Toda la semana, conos.",
    "Regatear conos, correr de cono a cono, pasar a la espalda del cono.",
    "Llega el sábado: once conos.",
    "Al descanso, diez a cero.",
    "Final, veinticinco a cero.",
    "Buen trabajo, míster.",
    "Siguiente partido: un rival de tu nivel.",
    "Al descanso, cero a cinco.",
    "El cono no presiona ni te corta el pase.",
    "Repiten el gesto. Con una marca encima no deciden.",
    "Así lo entrenamos: el mismo regate, contra un defensor que quiere el balón.",
    "Dos contra uno a portería: si te cierra, pasa; si no, encara.",
    "La semana que viene, ¿conos o rival?",
]
KEYS = ["conos.", "conos,", "diez", "veinticinco", "rival", "cinco.", "presiona", "deciden", "marca", "encima."]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_SEM, T_REG, T_SAB, T_D1, T_FIN, T_BUEN, T_SIG, T_D2, T_CONO, T_REP, T_TAREA, T_PREG) = (V.at(p) for p in (
    "¿Tus jugadores", "Toda la semana", "Regatear conos", "Llega el sábado", "Al descanso, diez", "Final, veinticinco",
    "Buen trabajo", "Siguiente partido", "Al descanso, cero", "El cono no", "Repiten el gesto", "Así lo entrenamos", "La semana que"))
T_PASE = V.at("pasar a la espalda")
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        if w[-1:] in ".?!" or (w[-1:] in ",:" and len(cur) >= 5) or i == len(V.sw) - 1:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_SEM - .1 <= c[0] < T_TAREA]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]

# ---------------- equipos (x: -34..34; z: 0 nuestra portería → 105 la del rival). Tu equipo (azul) ataca hacia arriba.
B_BASE = {"bgk": (0, 5), "b2": (-24, 24), "b3": (-8, 22), "b4": (8, 22), "b5": (24, 24), "b6": (-22, 40), "b7": (-7, 38),
          "b8": (7, 38), "b9": (22, 40), "b10": (-6, 50), "b11": (6, 51)}
B_ATT = {"bgk": (0, 18), "b2": (-26, 58), "b3": (-9, 46), "b4": (9, 46), "b5": (26, 58), "b6": (-24, 76), "b7": (-8, 68),
         "b8": (8, 70), "b9": (24, 78), "b10": (-5, 90), "b11": (7, 92)}
CONES = {"c1": (0, 101), "c2": (-22, 86), "c3": (-7, 87), "c4": (7, 87), "c5": (22, 86), "c6": (-22, 74), "c7": (-7, 75),
         "c8": (7, 75), "c9": (22, 74), "c10": (-6, 60), "c11": (6, 61)}
# el rival de verdad (mismas posiciones) presiona: se junta sobre el balón y sale a la contra
R_PRESS = {"c1": (0, 99), "c2": (-18, 80), "c3": (-6, 78), "c4": (6, 80), "c5": (18, 78), "c6": (-12, 70), "c7": (-3, 68),
           "c8": (4, 70), "c9": (14, 72), "c10": (-6, 72), "c11": (3, 74)}
R_COUNT = {"c1": (0, 99), "c2": (-18, 70), "c3": (-6, 66), "c4": (6, 66), "c5": (18, 70), "c6": (-14, 48), "c7": (-3, 44),
           "c8": (6, 40), "c9": (16, 46), "c10": (-6, 22), "c11": (4, 14)}
B_LOST = {k: (v[0] * .8, v[1] - 10) for k, v in B_ATT.items()}; B_LOST["bgk"] = (0, 6); B_LOST["b8"] = (5, 69)

def t_b(n, t):                     # tu equipo
    if t < T_SAB: return B_BASE[n]
    if t < T_SIG: return track([(T_SAB + .3, B_BASE[n]), (T_SAB + 3.0, B_ATT[n])], t)
    return track([(T_SIG, B_BASE[n]), (T_SIG + 1.2, B_ATT[n]), (T_SIG + 2.6, B_ATT[n]), (T_D2 + .4, B_LOST[n])], t)
def t_r(n, t):                     # conos → rival
    return track([(T_SIG + 1.2, CONES[n]), (T_SIG + 2.4, R_PRESS[n]), (T_SIG + 3.0, R_PRESS[n]), (T_D2 + .6, R_COUNT[n])], t)
GOAL_R, GOAL_B = (0, 106), (0, -1)
def match_ball(t):
    if T_SAB <= t < T_SIG:         # contra conos: pase, pase, gol… en bucle
        if t < T_SAB + 1.6: return t_b("b7", t)
        u = ((t - T_SAB - 1.6) % 2.2) / 2.2; seq = [t_b("b7", t), t_b("b6", t), t_b("b10", t), t_b("b11", t), GOAL_R]
        s = u * (len(seq) - 1); i = min(int(s), len(seq) - 2); return lerp2(seq[i], seq[i + 1], ease(s - i))
    if t >= T_SIG:                 # contra el rival: lo pierde y le hacen gol
        pts = [(T_SIG + 1.0, t_b("b7", t)), (T_SIG + 2.2, t_b("b8", t)), (T_SIG + 2.8, t_r("c7", t)), (T_SIG + 3.6, t_r("c9", t)),
               (T_SIG + 4.4, t_r("c11", t)), (T_SIG + 5.0, GOAL_B)]
        if t <= pts[0][0]: return pts[0][1]
        for (a, p), (b_, q) in zip(pts, pts[1:]):
            if a <= t < b_: return lerp2(p, q, ease((t - a) / (b_ - a)))
        return GOAL_B
    return t_b("b7", t)

# ---------------- entrenamiento: slalom de conos y pase a la espalda del último
SLALOM = [(-4, 30 + 4 * i) for i in range(6)]
def drill_pos(t):
    u = max(0.0, min(1.0, (t - T_SEM - .3) / max(.5, T_PASE - T_SEM - .6)))
    z = 26 + 26 * u; x = -4 + 3.0 * math.sin((z - 26) / 4 * math.pi)   # zigzag entre conos
    return (x, z)
RUNNER0, RUNNER1 = (8, 44), (0, 60)
def runner(t): return track([(T_PASE, RUNNER0), (T_PASE + 1.4, RUNNER1)], t)

# ---------------- primer plano: cono contra rival
CL_B1, CL_C = (-3, 40), (-3, 47)
CL_B2, CL_R0, CL_R1 = (7, 40), (13, 50), (10.5, 41.5)
def cl_r(t): return track([(T_CONO + .4, CL_R0), (T_CONO + 1.6, CL_R1)], t)
def cl_b1(t): return track([(T_CONO + .3, CL_B1), (T_CONO + 1.6, (0, 47)), (T_CONO + 2.6, (-3, 53))], t)

CAMK = [
    (0.0,          dict(el=32, d=72, tx=0, tz=66, az=0, cy=900)),      # gancho: tu equipo frente a once conos
    (T_SEM - .2,   dict(el=32, d=72, tx=0, tz=66, az=0, cy=900)),
    (T_SEM + .6,   dict(el=26, d=34, tx=-2, tz=42, az=-28, cy=900)),   # entrenamiento: slalom
    (T_SAB - .3,   dict(el=26, d=34, tx=0, tz=48, az=-22, cy=900)),
    (T_SAB + .5,   dict(el=52, d=84, tx=0, tz=74, az=0, cy=860)),      # partido contra conos: el campo entero
    (T_SIG,        dict(el=52, d=84, tx=0, tz=74, az=0, cy=860)),
    (T_SIG + .8,   dict(el=42, d=80, tx=0, tz=64, az=8, cy=860)),      # partido contra el rival
    (T_CONO - .2,  dict(el=42, d=80, tx=0, tz=56, az=8, cy=860)),
    (T_CONO + .6,  dict(el=30, d=40, tx=3, tz=47, az=0, cy=920)),      # primer plano: cono contra rival
    (T_TAREA,      dict(el=30, d=38, tx=3.5, tz=46, az=0, cy=920)),
]

def runphase(fn, t, n=None):
    p0 = fn(t - .06) if n is None else fn(n, t - .06); p1 = fn(t) if n is None else fn(n, t)
    v = math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / .06
    return min(1.0, v / 6.0)

VIG = None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch_grass(b, cam)
    items = []   # (profundidad, función de dibujo)
    def add(x, z, fn): items.append((cam.P(x, z)[2], fn))
    if t < T_SEM or T_SAB <= t < T_CONO:                               # partidos
        MS = 1.4 if t < T_SEM else 1.8
        morph = ease((t - T_SIG - .2) / 1.0) if t >= T_SIG else 0.0
        for n in B_BASE:
            x, z = t_b(n, t); rn = runphase(t_b, t, n)
            add(x, z, lambda x=x, z=z, n=n, rn=rn: C.athlete(b, cam, x, z, GKC if n == "bgk" else BLU, BLU_S, 1.0, rn, t * 13 + x, skin=sum(map(ord, n)) % 4, gk=(n == "bgk"), s=MS))
        for n in CONES:
            x, z = t_r(n, t) if t >= T_SIG else CONES[n]; rn = runphase(t_r, t, n) if t >= T_SIG + 1.2 else 0.0
            if morph < 1: add(x, z, lambda x=x, z=z: C.cone(b, cam, x, z, 1 - morph, MS))
            if morph > 0: add(x, z, lambda x=x, z=z, n=n, rn=rn: C.athlete(b, cam, x, z, (30, 30, 34) if n == "c1" else RED, RED_S, morph, rn, t * 13 + x, skin=(sum(map(ord, n)) + 1) % 4, gk=(n == "c1"), s=MS))
        bx, bz = match_ball(t); add(bx, bz - .01, lambda: C.ballp(b, cam, bx, bz))
    elif t < T_SAB:                                                    # entrenamiento
        for i, (x, z) in enumerate(SLALOM):
            add(x, z, lambda x=x, z=z: C.cone(b, cam, x, z))
        dx, dz = drill_pos(t); rn = runphase(drill_pos, t)
        add(dx, dz, lambda: C.athlete(b, cam, dx, dz, BLU, BLU_S, 1.0, max(.6, rn), t * 13, skin=1))
        rx, rz = runner(t); add(rx, rz, lambda: C.athlete(b, cam, rx, rz, BLU, BLU_S, 1.0, runphase(runner, t), t * 13 + 2, skin=0))
        if t < T_PASE: bx, bz = dx + .7, dz + .6
        else: bx, bz = lerp2((dx + .7, dz + .6), RUNNER1, ease((t - T_PASE) / 1.2))
        add(bx, bz - .01, lambda: C.ballp(b, cam, bx, bz))
    else:                                                              # primer plano: cono contra rival
        x1, z1 = cl_b1(t); add(x1, z1, lambda: C.athlete(b, cam, x1, z1, BLU, BLU_S, 1.0, runphase(cl_b1, t), t * 13, skin=2))
        add(*CL_C, lambda: C.cone(b, cam, *CL_C, 1.0, 1.0, ease((t - T_CONO - .3) / .3) * (t < T_REP)))
        add(*CL_B2, lambda: C.athlete(b, cam, *CL_B2, BLU, BLU_S, 1.0, 0.0, 0.0, skin=0, hi=ease((t - T_REP) / .3) if t >= T_REP else 0.0))
        rx, rz = cl_r(t); add(rx, rz, lambda: C.athlete(b, cam, rx, rz, RED, RED_S, 1.0, runphase(cl_r, t), t * 13 + 1, skin=3))
        bx, bz = CL_B2[0] + .6, CL_B2[1] + 1.0; add(bx, bz, lambda: C.ballp(b, cam, bx, bz))
        b1x, b1z = x1 + .6, z1 + .8; add(b1x, b1z, lambda: C.ballp(b, cam, b1x, b1z))
    for _, fn in sorted(items, key=lambda p: p[0]): fn()
    # --- un dibujo cada vez
    if T_CONO + 1.4 <= t < T_TAREA:
        C.tether(b, cam, cl_r(t), CL_B2, YEL, ease((t - T_CONO - 1.4) / .3))
    if T_CONO + .5 <= t < T_REP:
        C.tag3d(b, cam, CL_C[0], CL_C[1], "CONO", (255, 122, 26), ease((t - T_CONO - .5) / .3), h=3.4)
    if T_CONO + 1.7 <= t < T_TAREA:
        C.tag3d(b, cam, CL_R1[0], CL_R1[1], "RIVAL", (204, 40, 46), ease((t - T_CONO - 1.7) / .3), h=3.8)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_SEM + .2, "25-0…", "a once conos")
    C.question_top(b, t, T_SEM + .2, "¿Tus jugadores ganan", "a un rival de verdad?", "ANTES DE LOS 90 · FÚTBOL BASE", top=272)
    C.bigscore(b, t, T_D1 - .1, T_SIG - .1, "TU EQUIPO", "CONOS", 10, 0, "DESCANSO", BLU, (255, 122, 26), y=560, flip=(T_FIN, 25, 0, "FINAL"))
    C.bigscore(b, t, T_D2 - .1, T_CONO - .1, "TU EQUIPO", "RIVAL", 0, 5, "DESCANSO", BLU, RED, y=560)
    if t < T_TAREA: C.caption(b, t, SUBS)
    C.drillboard_2v1(b, t, T_TAREA, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Decidir con rival",
                     ["El mismo regate, *contra un defensor*", "*2 contra 1* a portería", "Si te cierra, *pasa*; si no, *encara*"], BLU, RED)
    if t >= END: C.endcard(b, t - END, "La semana que viene,", "¿conos o rival?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_SEM - .2, T_SAB - .2, T_SIG - .2, T_TAREA - .2, END - .1], hits=[T_D1, T_FIN, T_D2])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "184-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
