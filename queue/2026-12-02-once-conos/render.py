"""¿Tus jugadores le ganan a once conos? Historia de entrenador con ironía (idea de Miguel), modo realista v3.14,
con la voz de Miguel. Una idea: con conos se repite el gesto, pero no se aprende a decidir con alguien encima.
Montaje por capítulos (cortes secos, cámara quieta en cada uno, una acción por frase):
GANCHO 25-0 → LUNES/MARTES/MIÉRCOLES con conos → JORNADA 1 vs CONOS C.F. (el portero ni se tira) → rueda de prensa →
JORNADA 2 vs un rival de tu nivel (mismo plano: ahora aprietan) 0-5 → por qué (el defensor vuelve a ser cono) → tarea.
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
ORA = (255, 122, 26); GKC = (240, 196, 40)

SCRIPT = [
    "Veinticinco a cero contra once conos.",
    "Es el partido que ganan cada semana muchísimos equipos de base.",
    "Porque hoy todavía se entrena así.",
    "Lunes, regate al cono.",
    "Martes, de cono a cono.",
    "Miércoles, pase a la espalda del cono.",
    "El cono no presiona, no protesta.",
    "Y de portero, ni se tira.",
    "Veinticinco a cero. Gran semana de trabajo.",
    "Pero el sábado el rival no es un cono.",
    "Son once chavales de tu nivel.",
    "Aprietan, te tapan el pase.",
    "Descanso: cero a cinco.",
    "Tus jugadores saben el gesto.",
    "Pero nunca decidieron con alguien encima.",
    "El cono nunca les hizo pensar.",
    "Así lo entrenamos: dos contra uno a portería.",
    "Si el defensor te cierra, pasa. Si no, encara.",
    "¿Tu equipo entrena para ganar a los conos, o al rival del sábado?",
]
V = C.voice_clock(SCRIPT)
A_ = lambda p: V.at(p)
(T_HOOK, T_Y, T_ASI, T_LUN, T_MAR, T_MIE, T_NOP, T_GK, T_25, T_GRAN, T_SIG, T_SON, T_APR, T_D2, T_SAB2, T_PERO, T_PEN,
 T_TAREA, T_PREG) = map(A_, (
    "Veinticinco a cero contra", "Es el partido", "Porque hoy todavía", "Lunes, regate", "Martes, de cono", "Miércoles, pase",
    "El cono no presiona", "Y de portero", "Veinticinco a cero. Gran", "Gran semana", "Pero el sábado", "Son once chavales",
    "Aprietan", "Descanso: cero a cinco", "Tus jugadores saben", "Pero nunca decidieron", "El cono nunca", "Así lo entrenamos",
    "¿Tu equipo entrena"))
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)
CUTS = [T_Y, T_LUN, T_MAR, T_MIE, T_NOP, T_GK, T_25, T_SIG, T_SAB2, T_TAREA]

# subtítulos: frases cortas agrupadas a mano (una por acción en pantalla, nunca dos golpes de 1 palabra seguidos)
CAPS = [("Veinticinco a cero contra", "*25-0* contra once *conos.*"),
        ("Es el partido", "El partido que ganan *cada semana*"), ("ganan cada semana", None), ("muchísimos equipos", "muchísimos *equipos de base.*"),
        ("Porque hoy todavía", "Porque hoy *todavía se entrena así.*"),
        ("Lunes, regate", "Lunes, *regate* al cono."), ("Martes, de cono", "Martes, *de cono a cono.*"),
        ("Miércoles, pase", "Miércoles, *pase* a la espalda del cono."), ("El cono no presiona", "El cono *no presiona*, no protesta."),
        ("Y de portero", "Y de portero, *ni se tira.*"), ("Veinticinco a cero. Gran", None),
        ("Pero el sábado", "Pero el sábado el rival *no es un cono.*"), ("Son once chavales", "Son once chavales *de tu nivel.*"),
        ("Aprietan", "*Aprietan*, te tapan el *pase.*"), ("Descanso: cero a cinco", "Descanso: cero a *cinco.*"),
        ("Tus jugadores saben", "Tus jugadores saben el *gesto.*"), ("Pero nunca decidieron", "Pero nunca *decidieron* con alguien encima."),
        ("El cono nunca", "El cono nunca les hizo *pensar.*"), ("Así lo entrenamos", None)]
WORDS = [(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)]
KEYS2 = ["25", "veinticinco", "conos.", "conos,", "semana", "todavía", "así.", "regate", "cono.", "pase", "presiona,", "tira.", "nivel.", "Aprietan,",
         "cinco.", "gesto.", "decidieron", "encima.", "pensar."]
CAPS = [c for i, c in enumerate(CAPS) if not (c[1] is None and c[0] == "ganan cada semana")]
SUBS = [(V.at(p0), V.at(CAPS[i + 1][0]) - .05, txt) for i, (p0, txt) in enumerate(CAPS[:-1]) if txt]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def spd(fn, t):
    p0, p1 = fn(t - .06), fn(t); return min(1.0, math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / .06 / 5.0)

# ---------------- formaciones (x: -34..34; z: 0 nuestra portería → 105 la del rival). Tu equipo ataca hacia arriba.
CONES = {"c1": (0, 101), "c2": (-22, 86), "c3": (-7, 87), "c4": (7, 87), "c5": (22, 86), "c6": (-22, 74), "c7": (-8, 75),
         "c8": (8, 75), "c9": (22, 74), "c10": (-6, 62), "c11": (7, 63)}
BLUES = {"b6": (-20, 58), "b7": (-2, 52), "b8": (12, 54), "b9": (24, 62), "b11": (10, 70)}
# capítulo JORNADA 1: el 10 regatea conos como en el entrenamiento hasta la portería
def b10_j1(t): return track([(T_NOP + .2, (-1, 56)), (T_NOP + 1.0, (-1, 62)), (T_NOP + 1.7, (-3, 70)), (T_NOP + 2.4, (1, 80)), (T_GK - .1, (2, 90))], t)
# capítulo JORNADA 2: mismo plano, los conos son chavales que aprietan
R_PRESS = {"c1": (0, 100), "c2": (-18, 82), "c3": (-6, 80), "c4": (6, 82), "c5": (18, 80), "c6": (-12, 70), "c7": (-5, 70),
           "c8": (6, 68), "c9": (16, 72), "c10": (-4, 67), "c11": (0.5, 66.5)}
def r_j2(n, t): return track([(T_SIG + .2, CONES[n]), (T_APR, CONES[n]), (T_APR + 1.4, R_PRESS[n])], t)
def b10_j2(t): return track([(T_SIG + .2, (-1, 58)), (T_APR, (-1, 64)), (T_APR + 1.2, (-2, 65))], t)

# capítulo SEMANA
SLALOM = [(0, 44 + 4 * i) for i in range(5)]
def lun_p(t):
    u = max(0.0, min(1.0, (t - T_LUN - .1) / max(.5, T_MAR - T_LUN - .3))); z = 40 + 24 * u
    return (3.0 * math.sin((z - 42) / 4 * math.pi), z)
SQUARE = [(-6, 46), (6, 46), (6, 56), (-6, 56)]
def mar_p(t):
    u = max(0.0, (t - T_MAR - .1) / max(.5, T_MIE - T_MAR - .2)) * 3.0; i = min(int(u), 2); f = u - i
    return lerp2(SQUARE[i], SQUARE[i + 1], ease(min(1, f))) if u < 3 else SQUARE[3]
MIE_C, MIE_P, MIE_R0, MIE_R1 = (0, 52), (-4, 44), (6, 46), (2, 58)
def mie_r(t): return track([(T_MIE + .6, MIE_R0), (T_MIE + 2.0, MIE_R1)], t)

# capítulo POR QUÉ (primer plano)
PQ_B, PQ_R0, PQ_R1 = (0, 46), (7, 55), (1.8, 48.5)
def pq_r(t): return track([(T_PERO + .2, PQ_R0), (T_PERO + 1.2, PQ_R1)], t)
def pq_b(t):
    if t < T_PERO: return (math.sin((t - T_SAB2) * 5) * 1.2, 46)       # el gesto: amaga a un lado y a otro
    return PQ_B

# capítulo CADA SEMANA: una sesión entera de estaciones con conos
ST_SLA = [(-18, 22 + 4 * i) for i in range(5)]; ST_SQ = [(10, 24), (20, 24), (20, 34), (10, 34)]
ST_LAD = [(-20 + 3 * i, 62) for i in range(6)]; ST_PC = (14, 66)
def st_a(t): z = 20 + (t * 5 % 20); return (-18 + 2.6 * math.sin((z - 22) / 4 * math.pi), z)
def st_b(t): u = (t * .6) % 4; i = int(u); return lerp2(ST_SQ[i], ST_SQ[(i + 1) % 4], ease(u - i))
def st_c(t): u = (t * .45) % 1; return (-21 + 17 * u, 62 + .8 * math.sin(u * 18))

CAM = dict(
    hook=dict(el=30, d=66, tx=0, tz=70, az=0, cy=900),
    stations=dict(el=52, d=74, tx=0, tz=48, az=0, cy=900),
    week=dict(el=34, d=34, tx=0, tz=50, az=-18, cy=900),
    j=dict(el=44, d=66, tx=0, tz=74, az=0, cy=900),
    gk=dict(el=16, d=20, tx=1, tz=99, az=-8, cy=920),
    close=dict(el=28, d=30, tx=1.5, tz=49, az=0, cy=920),
)
def cam_for(t):
    if t < T_Y:    return C.Cam(**CAM["hook"])
    if t < T_LUN:  return C.Cam(**CAM["stations"])
    if t < T_NOP:  return C.Cam(**CAM["week"])
    if t < T_GK:   return C.Cam(**CAM["j"])
    if t < T_SIG:  return C.Cam(**CAM["gk"])
    if t < T_SAB2: return C.Cam(**CAM["j"])
    return C.Cam(**CAM["close"])

VIG = None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    b = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = cam_for(min(t, T_TAREA - .01)); C.pitch_grass(b, cam)
    items = []
    def add(x, z, fn): items.append((cam.P(x, z)[2], fn))
    def man(x, z, col, sh, run=0.0, ph=0.0, skin=0, hi=0.0, s=1.0, a=1.0, gk=False):
        add(x, z, lambda: C.athlete(b, cam, x, z, col, sh, a, run, ph, skin=skin, hi=hi, s=s, gk=gk))
    def cone(x, z, a=1.0, s=1.0, hi=0.0): add(x, z, lambda: C.cone(b, cam, x, z, a, s, hi))
    def ball(x, z): add(x, z - .01, lambda: C.ballp(b, cam, x, z))
    if t < T_Y:                                                          # GANCHO: tu equipo frente a once conos
        for n, (x, z) in CONES.items(): cone(x, z, 1.0, 1.4)
        for n, (x, z) in BLUES.items(): man(x, z, BLU, BLU_S, s=1.4, skin=sum(map(ord, n)) % 4)
        man(-1, 50, BLU, BLU_S, s=1.4, skin=1); ball(-.3, 51)
    elif t < T_LUN:                                                      # CADA SEMANA: así se entrena todavía
        for x, z in ST_SLA + ST_SQ + ST_LAD: cone(x, z, 1.0, 1.5)
        cone(*ST_PC, 1.0, 1.5)
        x, z = st_a(t); man(x, z, BLU, BLU_S, .9, t * 13, skin=1, s=1.5); ball(x + .6, z + .8)
        x, z = st_b(t); man(x, z, BLU, BLU_S, .9, t * 13 + 1, skin=0, s=1.5)
        x, z = st_c(t); man(x, z, BLU, BLU_S, .9, t * 15 + 2, skin=2, s=1.5)
        man(8, 60, BLU, BLU_S, 0.0, 0.0, skin=3, s=1.5); ball(8.6, 60.8)
        man(20, 74, BLU, BLU_S, .4, t * 10, skin=1, s=1.5)
    elif t < T_NOP:                                                      # LUNES, MARTES, MIÉRCOLES
        if t < T_MAR:
            for x, z in SLALOM: cone(x, z)
            x, z = lun_p(t); man(x, z, BLU, BLU_S, .9, t * 13, skin=1); ball(x + .5, z + .7)
        elif t < T_MIE:
            for x, z in SQUARE: cone(x, z)
            x, z = mar_p(t); man(x, z, BLU, BLU_S, spd(mar_p, t), t * 14, skin=0)
        else:
            cone(*MIE_C, 1.0, 1.2)
            man(*MIE_P, BLU, BLU_S, 0.0, 0.0, skin=2)
            rx, rz = mie_r(t); man(rx, rz, BLU, BLU_S, spd(mie_r, t), t * 13, skin=3)
            u = ease((t - T_MIE - .9) / 1.0); bx, bz = lerp2((MIE_P[0] + .6, MIE_P[1] + .8), MIE_R1, u) if t > T_MIE + .9 else (MIE_P[0] + .6, MIE_P[1] + .8)
            ball(bx, bz)
    elif t < T_GK:                                                       # JUEVES: partidillo contra conos
        for n, (x, z) in CONES.items():
            hi = ease((t - T_NOP - .4) / .3) * (n in ("c10", "c7", "c3")) if t >= T_NOP + .4 else 0.0
            cone(x, z, 1.0, 1.3, hi)
        for n, (x, z) in BLUES.items(): man(x, z, BLU, BLU_S, s=1.3, skin=sum(map(ord, n)) % 4)
        x, z = b10_j1(t); man(x, z, BLU, BLU_S, spd(b10_j1, t), t * 13, skin=1, s=1.3); ball(x + .6, z + .9)
    elif t < T_SIG:                                                      # el portero ni se tira (y la semana: 25-0)
        cone(0, 101, 1.0, 1.2)
        u = ease((t - T_GK - .3) / 1.4); bx, bz = lerp2((2.5, 92), (2.8, 105.6), u)
        man(1.5, 91, BLU, BLU_S, 0.0, 0.0, skin=1); ball(bx, bz)
    elif t < T_SAB2:                                                     # SÁBADO: los conos son chavales de tu nivel
        morph = ease((t - T_SIG - 1.0) / 1.3)
        for n in CONES:
            x, z = r_j2(n, t)
            if morph < 1: cone(*CONES[n], 1 - morph, 1.3)
            if morph > 0: man(x, z, (30, 30, 34) if n == "c1" else RED, RED_S, spd(lambda tt: r_j2(n, tt), t), t * 13 + x, skin=(sum(map(ord, n)) + 1) % 4, s=1.3, a=morph, gk=(n == "c1"))
        for n, (x, z) in BLUES.items(): man(x, z, BLU, BLU_S, s=1.3, skin=sum(map(ord, n)) % 4)
        x, z = b10_j2(t); man(x, z, BLU, BLU_S, spd(b10_j2, t), t * 13, skin=1, s=1.3, hi=ease((t - T_APR) / .3) if t >= T_APR else 0.0)
        if t < T_APR + 1.3: ball(x + .6, z + .9)
        else:
            u = ease((t - T_APR - 1.3) / .8); ball(*lerp2((-2.5, 66.5), (14, 72), u))
    else:                                                                # ¿QUÉ HA PASADO?: primer plano
        x, z = pq_b(t); man(x, z, BLU, BLU_S, .5 if t < T_PERO else 0.0, t * 9, skin=1, hi=ease((t - T_PERO - 1.0) / .3) if T_PERO + 1.0 <= t < T_PEN else 0.0)
        ball(x + .6, z + .9)
        if t >= T_PERO:
            rx, rz = pq_r(t); fade = ease((t - T_PEN - .2) / .5) if t >= T_PEN else 0.0
            if fade < 1: man(rx, rz, RED, RED_S, spd(pq_r, t), t * 13, skin=3, a=1 - fade)
            if fade > 0: cone(rx, rz, fade, 1.1)
    for _, fn in sorted(items, key=lambda p: p[0]): fn()
    # --- un dibujo cada vez
    if T_APR + .6 <= t < T_D2:
        C.tether(b, cam, r_j2("c10", t), b10_j2(t), YEL, ease((t - T_APR - .6) / .3))
    if T_PERO + 1.0 <= t < T_PEN:
        C.tag3d(b, cam, PQ_B[0], PQ_B[1], "¿Y AHORA?", YEL, ease((t - T_PERO - 1.0) / .3), fg=(16, 22, 40), h=4.4)
    if T_PEN + .6 <= t < T_TAREA:
        C.tag3d(b, cam, PQ_R1[0], PQ_R1[1], "CONO", ORA, ease((t - T_PEN - .6) / .3), h=3.2)
    if T_SON <= t < T_APR:
        C.tag3d(b, cam, -1, 70, "DE TU NIVEL", RED, ease((t - T_SON) / .3), h=4.0)
    b.alpha_composite(VIG)
    for c in CUTS:
        if c - .02 <= t < c + .2: C.white_flash(b, t, c, .2)
    # --- arriba, solo dónde estamos
    C.chapter(b, t, T_Y, T_LUN, "CADA SEMANA", "así se entrena todavía", col=ORA)
    C.chapter(b, t, T_LUN, T_MAR, "LUNES"); C.chapter(b, t, T_MAR, T_MIE, "MARTES"); C.chapter(b, t, T_MIE, T_NOP, "MIÉRCOLES")
    C.chapter(b, t, T_NOP, T_25, "JUEVES", "partidillo vs CONOS C.F.", col=ORA)
    C.chapter(b, t, T_SIG, T_SAB2, "SÁBADO", "el partido de verdad", col=RED)
    C.chapter(b, t, T_SAB2, T_TAREA, "¿QUÉ HA PASADO?")
    C.bigscore(b, t, 0.0, T_Y, "TU EQUIPO", "CONOS C.F.", 25, 0, "CADA SEMANA", BLU, ORA, y=470)
    for t0, t1, n in ((T_LUN, T_MAR, 8), (T_MAR, T_MIE, 15), (T_MIE, T_NOP, 21), (T_NOP, T_GK, 24)):
        C.bigscore(b, t, t0, t1, "TU EQUIPO", "CONOS C.F.", n, 0, "ENTRENAMIENTO", BLU, ORA, y=470)
    C.bigscore(b, t, T_GK, T_25, "TU EQUIPO", "CONOS C.F.", 24, 0, "ENTRENAMIENTO", BLU, ORA, y=470, flip=(T_GK + 1.5, 25, 0, "ENTRENAMIENTO"))
    C.quote(b, t, T_25, T_SIG, "Gran semana de trabajo.", "EL MÍSTER, EL VIERNES")
    C.bigscore(b, t, T_25, T_SIG, "TU EQUIPO", "CONOS C.F.", 25, 0, "FINAL DE SEMANA", BLU, ORA, y=470)
    C.bigscore(b, t, T_D2 - .05, T_SAB2, "TU EQUIPO", "RIVAL", 0, 5, "DESCANSO", BLU, RED, y=470)
    if t < T_TAREA and not (T_25 <= t < T_SIG): C.caption_chunks(b, t, WORDS, KEYS2, y=1310)
    C.drillboard_2v1(b, t, T_TAREA, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Decidir con rival",
                     ["*2 contra 1* a portería", "El defensor *quiere el balón*", "Si te cierra, *pasa*; si no, *encara*"], BLU, RED)
    if t >= END: C.endcard(b, t - END, "¿Entrenas para ganar", "a conos o al rival?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[c - .15 for c in CUTS] + [END - .1], hits=[0.05, T_GK + 1.5, T_D2])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "184-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
