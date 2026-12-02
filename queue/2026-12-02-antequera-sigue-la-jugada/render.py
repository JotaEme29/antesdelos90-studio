"""Antequera 2-0 Levante (Copa del Rey, segunda ronda, martes 1-12-2026, El Maulí). Formato PIZARRA con la voz de Miguel
(«De la tele al campo»). Una idea: el que tira no acaba la jugada; la acaba el que la sigue. 1-0 (49'): Luismi se planta
ante el portero y tira, un defensa la saca mal bajo palos y Adrià Gené la empuja.
Base: ejemplos/pizarra-celta/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
ANT = (30, 150, 80); LEV = (40, 70, 170); GREY = C.GREY

# ---------------- GUION (la primera frase es el gancho)
SCRIPT = [
    "¿Cómo gana uno de Primera Federación a uno de Primera? Con los errores del grande.",
    "Antequera dos, Levante cero, en la Copa.",
    "Luismi tira y el Levante despeja mal bajo palos.",
    "Y Adrià Gené, que seguía la jugada, empuja el balón suelto.",
    "El fallo es pequeño: un despeje que se queda dentro.",
    "Bajo palos, la regla es fuera y a banda. Nunca al centro.",
    "Y el pequeño gana así: sigue cada jugada hasta el final.",
    "Así lo entrenamos: tiro, despeje y rechace.",
    "Dos defensas contra dos atacantes, más portero.",
    "Despeje al centro: punto para el ataque. A banda: punto para la defensa.",
    "¿Tu equipo despeja fuera o regala el rechace?",
]
KEYS = ["errores", "grande.", "cero,", "mal", "Gené,", "suelto.", "pequeño:", "dentro.", "fuera", "banda.", "centro.", "sigue", "final."]
V = C.voice_clock(SCRIPT)
T_HOOK, T_CTX, T_LUIS, T_DESP, T_GENE, T_CLAVE, T_REGLA, T_NUNCA, T_PEQ, T_TAREA, T_PREG = (V.at(p) for p in (
    "¿Cómo gana uno", "Antequera dos, Levante", "Luismi tira", "y el Levante despeja", "Y Adrià Gené", "El fallo es pequeño",
    "Bajo palos, la regla", "Nunca al centro", "Y el pequeño gana", "Así lo entrenamos", "¿Tu equipo despeja"))
T_PRIM = T_CTX; T_MIRAN = T_REGLA; T_SIGUE = T_PEQ
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        if w[-1:] in ".?!" or (w[-1:] in ":" and len(cur) >= 4) or (w[-1:] == "," and len(cur) >= 5) or i == len(V.sw) - 1:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_CTX - .1 <= c[0] < T_TAREA]

# ---------------- posiciones (x: -34..34; z: 0 portería del Antequera → 105 la del Levante). El Antequera ataca hacia arriba.
# Recreación de la idea (no de la jugada exacta). Solo se nombra a Luismi y a Gené. Levante 4-4-2, Antequera 4-3-3 (alineaciones de EFE).
LUI, GEN = "Luismi", "Gené"
LEV0 = {"lgk": (0, 103), "lrb": (-22, 78), "lc1": (-8, 76), "lc2": (8, 76), "llb": (22, 78),
        "lm1": (-24, 62), "usedo": (-7, 60), "lm3": (7, 60), "lm4": (24, 62), "lf1": (-5, 46), "lf2": (8, 44)}
ANT0 = {"agk": (0, 10), "arb": (-24, 36), "ac1": (-8, 32), "ac2": (8, 32), "alb": (24, 36),
        "am1": (-12, 48), LUI: (-2, 58), GEN: (10, 56), "aw1": (-26, 66), "a9": (4, 70), "aw2": (26, 66)}
def sh(d, **over):
    out = dict(d); out.update(over); return out
# 1) contra: Luismi se planta ante el portero; Gené no se para y sigue la jugada; los defensas corren hacia su portería
ANT_1 = sh(ANT0, **{LUI: (-4, 94), GEN: (6, 86), "aw1": (-20, 84), "a9": (2, 80), "aw2": (22, 82), "am1": (-8, 62)})
LEV_1 = sh(LEV0, lgk=(-1, 101), lc1=(-14, 90), lc2=(7, 90), lrb=(-22, 86), llb=(20, 84), usedo=(-1, 100), lm3=(12, 78))
# 2) remate, despeje bajo palos y Gené la empuja
ANT_2 = sh(ANT_1, **{LUI: (-5, 97), GEN: (6, 98.5)})
LEV_2 = sh(LEV_1, lgk=(-3, 102), usedo=(1, 103), lc1=(-10, 96), lc2=(8, 95))
F = [
    (0.0,            LEV0, ANT0),
    (T_LUIS + .2,    LEV0, ANT0),
    (T_LUIS + 1.4,   LEV_1, ANT_1),
    (T_DESP + .1,    LEV_1, ANT_1),
    (T_DESP + 1.2,   LEV_2, sh(ANT_2, **{GEN: (5, 94)})),
    (T_GENE + .7,    LEV_2, ANT_2),
    (T_CLAVE - .1,   LEV_2, ANT_2),
    (T_PEQ,          LEV_2, ANT_2),
    (T_PEQ + .4,     LEV_1, ANT_1),          # el pequeño sigue la jugada desde atrás
    (T_TAREA,        LEV_1, ANT_1),
]
SHOT_FROM = (-4, 94); SAVE = (0.5, 103.5); LOOSE = (6, 99); GOAL = (2, 105.5)
BALL = [(0.0, LUI), (T_DESP + .1, LUI), (T_DESP + .6, SAVE), (T_DESP + 1.2, LOOSE), (T_GENE + .7, LOOSE),
        (T_GENE + 1.1, GOAL), (T_CLAVE + .2, GOAL), (T_CLAVE + .3, SAVE), (T_CLAVE + .8, LOOSE), (T_TAREA, LOOSE)]
FOCUS = {LUI, GEN, "lgk", "usedo", "lc1", "lc2"}
COLOR = [(0.0, T_LUIS, {LUI, GEN}),
         (T_LUIS, T_TAREA, FOCUS)]
NAMES = [(T_LUIS, T_TAREA, {LUI, GEN})]
CAMK = [
    (0.0,            dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),    # gancho y contexto: los 22
    (T_LUIS,         dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),
    (T_LUIS + 1.2,   dict(el=66, d=74, tx=0, tz=91, az=0, cy=900)),     # el área
    (T_GENE - .3,    dict(el=66, d=74, tx=0, tz=91, az=0, cy=900)),
    (T_GENE + .7,    dict(el=46, d=66, tx=1, tz=94, az=-14, cy=880)),   # el único momento en 3D: Gené la empuja
    (T_CLAVE,        dict(el=48, d=66, tx=1, tz=94, az=-16, cy=880)),
    (T_CLAVE + 1.0,  dict(el=66, d=74, tx=0, tz=91, az=0, cy=900)),
    (T_TAREA,        dict(el=66, d=74, tx=0, tz=91, az=0, cy=900)),
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    side = 1 if n in LEV0 else 2
    return track([(f[0], f[side][n]) for f in F], t)
def ball(t):
    def at(h, tt): return pos(h, tt) if isinstance(h, str) else h
    if t <= BALL[0][0]: return at(BALL[0][1], t)
    for (t0, a), (t1, h) in zip(BALL, BALL[1:]):
        if t0 <= t < t1:
            if a == h: return at(a, t)
            return lerp2(at(a, t0), at(h, t1), ease((t - t0) / max(1e-6, t1 - t0)))
    return at(BALL[-1][1], t)
def colored(n, t):
    for t0, t1, s in COLOR:
        if t0 <= t < t1: return s is None or n in s
    return True

VIG = None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(b, cam)
    # --- dibujo táctico: una cosa cada vez
    if T_PRIM + .3 <= t < T_LUIS + .3:                                  # el que tiró
        a = ease((t - T_PRIM - .3) / .3) * (1 - ease((t - T_LUIS) / .3))
        C.ring(b, cam, *pos(LUI, t), 3.2, YEL, a)
    if T_LUIS + .2 <= t < T_DESP:                                       # Gené no se para: sigue la jugada
        a = ease((t - T_LUIS - .2) / .3) * (1 - ease((t - T_DESP + .3) / .3))
        C.arrow(b, cam, (9, 72), ANT_1[GEN], YEL, ease((t - T_LUIS - .2) / 2.0), a)
    if T_DESP + .2 <= t < T_GENE:                                       # remate y despeje bajo palos
        C.passline(b, cam, SHOT_FROM, SAVE, t, T_DESP + .2, .5, YEL, 1.0, 1.4)
    if T_GENE + .3 <= t < T_CLAVE:                                      # la empuja
        C.ring(b, cam, *pos(GEN, t), 3.2, YEL, ease((t - T_GENE - .3) / .3))
    if T_CLAVE + .3 <= t < T_REGLA:                                     # el despeje que se queda dentro
        C.passline(b, cam, SAVE, LOOSE, t, T_CLAVE + .3, .5, (240, 56, 56), 1.0, 9)
    if T_REGLA + .2 <= t < T_NUNCA:                                     # fuera y a banda
        C.arrow(b, cam, SAVE, (-16, 101), YEL, ease((t - T_REGLA - .2) / .8), 1.0)
    if T_NUNCA <= t < T_PEQ:                                            # nunca al centro
        C.zone(b, cam, [(-5, 92), (7, 92), (7, 100), (-5, 100)], (240, 56, 56), ease((t - T_NUNCA) / .3), fill=60)
    if T_PEQ + .2 <= t < T_TAREA:                                       # el pequeño sigue cada jugada
        a = ease((t - T_PEQ - .2) / .3)
        C.arrow(b, cam, (9, 80), LOOSE, YEL, ease((t - T_PEQ - .2) / 1.0), a)
        if t >= T_PEQ + 1.2: C.ring(b, cam, *LOOSE, 2.6, YEL, ease((t - T_PEQ - 1.2) / .3))
    people = [(n, LEV) for n in LEV0] + [(n, ANT) for n in ANT0]
    names = set().union(*[s for t0, t1, s in NAMES if t0 <= t < t1])
    for n, col in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t)
        dim = .25 if (T_CTX < t < T_TAREA and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim, 0.0, col == LEV, 1.0 if n in names else 0.0, below=(n == GEN))
    if T_CLAVE + .8 <= t < T_REGLA:
        C.tag3d(b, cam, LOOSE[0], LOOSE[1], "SE QUEDA DENTRO", (240, 56, 56), ease((t - T_CLAVE - .8) / .3), h=4.0)
    if T_REGLA + 1.0 <= t < T_NUNCA:
        C.tag3d(b, cam, -16, 101, "A BANDA", YEL, ease((t - T_REGLA - 1.0) / .3), fg=(16, 22, 40))
    if T_NUNCA + .3 <= t < T_PEQ:
        C.tag3d(b, cam, 1, 96, "NUNCA AL CENTRO", (240, 56, 56), ease((t - T_NUNCA - .3) / .3), h=4.0)
    bx, bz = ball(t)
    if t < T_TAREA: C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_CTX + .2, "1.ª Federación 2…", "Primera 0")
    C.question_top(b, t, T_CTX + .2, "¿Cómo gana", "el pequeño?", "ANTEQUERA 2-0 LEVANTE · COPA DEL REY", top=272)
    if T_LUIS < t < T_TAREA: C.rec_tag(b, y=470)
    if t < T_TAREA: C.caption(b, t, SUBS)
    C.drillboard_clear(b, t, T_TAREA, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Tiro, despeje y rechace",
                       ["*2 contra 2* + portero, en el área", "Despeje *a banda*: punto defensa", "Rechace *al centro*: punto ataque"], ANT, LEV)
    if t >= END: C.endcard(b, t - END, "¿Despejas fuera", "o regalas el rechace?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_DESP + .6, T_GENE + 1.1])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "738-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
