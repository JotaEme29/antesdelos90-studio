"""Simeone: «Tener un Lamine Yamal no va a suceder» (tras el Barça 2-1 Atlético; se defendió el sábado 5-12-2026 antes del Atleti-Betis).
Formato PIZARRA con la voz de Miguel («¿Por qué…? / ¿Qué es…?»). Una idea: si no tienes a quien gana el uno contra uno,
el uno contra uno lo fabrican dos (extremo que fija + lateral que dobla: el defensor tiene que elegir).
La pizarra es una IDEA, no una jugada real: no se nombra a ningún jugador. La tarea se juega en el propio campo (motor v3.16).
Base: ejemplos/pizarra-celta/render.py (y la de 2026-12-03-pedri-entre-dos). Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
ATM = (215, 40, 52); RIV = (60, 110, 200); GREY = C.GREY

# ---------------- GUION (la primera frase es el gancho: nombre + dato)
SCRIPT = [
    "Simeone: tener un Lamine Yamal «no va a suceder».",
    "¿Cómo se gana sin un crack?",
    "El uno contra uno lo fabrican dos.",
    "El extremo recibe abierto y fija a su defensor.",
    "Por fuera dobla su lateral.",
    "El defensor tiene que elegir.",
    "Si salta al extremo, el lateral queda libre.",
    "Si sigue al lateral, el extremo tiene campo.",
    "Tarea: pasillo de treinta por quince.",
    "Lateral con balón y extremo, contra un defensor.",
    "A los tres segundos, entra otro.",
    "Regla: el extremo no encara. Fija y elige: suelta o conduce.",
    "Punto si el centro llega al delantero.",
    "Corrijo: ¿has fijado antes de decidir?",
    "¿Prefieres un Lamine o un equipo que lo fabrique?",
]
KEYS = ["crack?", "dos.", "fija", "dobla", "elegir.", "libre.", "campo.", "encara.", "elige:", "suelta", "centro", "fijado"]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_CTX, T_FAB, T_REC, T_DOB, T_ELI, T_SAL, T_SIG, T_TAREA, T_T2, T_T3, T_T4, T_T5, T_T6, T_PREG) = (V.at(p) for p in (
    "Simeone: tener un Lamine", "¿Cómo se gana sin", "El uno contra uno lo fabrican", "El extremo recibe abierto", "Por fuera dobla",
    "El defensor tiene que elegir.", "Si salta al extremo", "Si sigue al lateral", "Tarea: pasillo de treinta", "Lateral con balón y extremo",
    "A los tres segundos", "Regla: el extremo no encara", "Punto si el centro llega", "Corrijo: ¿has fijado", "¿Prefieres un Lamine"))
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        if w[-1:] in ".?!»" or (w[-1:] == ":" and len(cur) >= 4) or i == len(V.sw) - 1:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_CTX - .1 <= c[0] < T_PREG - .2]

# ---------------- PARTIDO (x: -34..34; z: 0 → 105). El equipo de rojo ataca hacia arriba, por la banda izquierda.
EXT, LAT, DEF = "Extremo", "Lateral", "r_rb"
A0 = {"a_gk": (0, 10), "a_c1": (-9, 46), "a_c2": (9, 46), LAT: (-25, 60), "a_rb": (24, 60), "a_m1": (-7, 62),
      "a_m2": (7, 63), EXT: (-29, 74), "a_mp": (2, 78), "a_rw": (26, 80), "a_9": (-1, 90)}
R0 = {"r_gk": (0, 103), DEF: (-22, 90), "r_c1": (-8, 94), "r_c2": (8, 94), "r_lb": (22, 91), "r_m1": (-17, 80),
      "r_m2": (-5, 79), "r_m3": (6, 79), "r_m4": (18, 80), "r_f1": (-4, 67), "r_f2": (6, 67)}
def sh(d, **over):
    out = dict(d); out.update(over); return out
A_1 = sh(A0, **{EXT: (-30, 80), LAT: (-25, 66), "a_m1": (-10, 66), "a_9": (-3, 92)})     # el extremo recibe abierto
R_1 = sh(R0, **{DEF: (-25, 89), "r_m1": (-21, 79), "r_c1": (-10, 94)})                   # el bloque bascula hacia el balón
A_2 = sh(A_1, **{EXT: (-26, 84), LAT: (-32, 82)})                                        # conduce hacia el defensor; el lateral dobla
R_2 = sh(R_1, **{DEF: (-26, 89), "r_m1": (-22, 81)})                                     # el defensor, fijado
A_3 = sh(A_2, **{LAT: (-32, 96), EXT: (-26.5, 85.5)})                                        # salta al extremo: el lateral, libre
R_3 = sh(R_2, **{DEF: (-21.5, 88.5)})
A_4 = sh(A_2, **{EXT: (-18, 93), LAT: (-32, 92)})                                        # sigue al lateral: el extremo tiene campo
R_4 = sh(R_2, **{DEF: (-28.5, 90), "r_c1": (-12, 96)})
F = [
    (0.0,            A0, R0),
    (T_CTX - .2,     A0, R0),
    (T_FAB + .6,     A_1, R_1),
    (T_DOB - .2,     A_1, R_1),
    (T_DOB + 1.2,    A_2, R_2),
    (T_SAL + .1,     A_2, R_2),
    (T_SAL + 1.6,    A_3, R_3),
    (T_SIG - .1,     A_3, R_3),
    (T_SIG + .4,     A_2, R_2),      # misma situación, la otra elección
    (T_SIG + .7,     A_2, R_2),
    (T_SIG + 2.2,    A_4, R_4),
]
P_REC = ((-7, 62), (-30, 80)); P_SAL = ((-25, 86), (-32, 95))
BALL = [(0.0, "a_m1"), (T_FAB + .1, "a_m1"), (T_FAB + .7, EXT), (T_SAL + .8, EXT), (T_SAL + 1.4, P_SAL[1]),
        (T_SAL + 1.6, LAT), (T_SIG - .1, LAT), (T_SIG + .3, EXT), (T_TAREA, EXT)]
COLOR = [(0.0, T_CTX, {EXT, LAT, DEF}),
         (T_CTX, T_FAB, None),
         (T_FAB, T_DOB, {EXT, DEF, LAT, "a_m1"}),
         (T_DOB, T_TAREA, {EXT, LAT, DEF, "r_m1"})]
NAMES = [(T_FAB, T_SAL + .6, {EXT, LAT}), (T_SAL + .6, T_SIG + .4, {LAT}), (T_SIG + .4, T_SIG + 1.5, {EXT, LAT}), (T_SIG + 1.5, T_TAREA, {LAT})]

# ---------------- TAREA (pasillo de banda: 15 de ancho x 30 de largo, x -34..-19, z 75..105)
LT, EX = "Lateral ", "Extremo "          # (otro nombre interno; se pinta igual)
D1, D2, RM = "d1", "d2", "Delantero"
PX0, PX1, PZ0, PZ1 = -34, -19, 75, 105
DR0 = {LT: (-26, 77), EX: (-27, 86), D1: (-25, 95), D2: (-16.5, 88), RM: (-10, 95)}
DA = {LT, EX, RM}
DR_1 = sh(DR0, **{EX: (-29, 87)})                                                   # el extremo se abre para recibir
DR_2 = sh(DR_1, **{EX: (-26, 90), LT: (-31, 87), D1: (-25.5, 93.5), D2: (-21.5, 91)})    # fija: conduce hacia el defensor; el lateral dobla
DR_3 = sh(DR_2, **{LT: (-31.5, 96), EX: (-25.5, 91), D1: (-26.5, 92.5), D2: (-22, 94.5)})   # suelta al lateral por fuera
DR_4 = sh(DR_3, **{LT: (-30.5, 101.5), RM: (-11, 99), D2: (-26, 98), D1: (-23, 91)})                    # centro desde el fondo
FD = [
    (0.0,           DR0),
    (T_T2 + .3,     DR0),
    (T_T2 + 1.3,    DR_1),
    (T_T3 + .5,     DR_1),
    (T_T4 - .1,     sh(DR_1, **{D2: (-21, 90)})),
    (T_T4 + 1.6,    DR_2),
    (T_T4 + 2.3,    DR_2),
    (T_T5 - .1,     DR_3),
    (T_T5 + 1.3,    DR_4),
    (T_T6 - .1,     DR_4),
    (T_T6 + .4,     DR_2),         # se vuelve al momento de fijar
]
D_PASS0 = ((-26, 77), (-29, 87)); D_PASS1 = ((-26, 90), (-31.5, 96)); D_CROSS = ((-30.5, 101.5), (-11, 99))
DBALL = [(0.0, LT), (T_T3 + .3, LT), (T_T3 + .9, EX), (T_T4 + 2.2, EX), (T_T5 - .2, LT), (T_T5 + 1.4, LT),
         (T_T5 + 1.9, D_CROSS[1]), (T_T6, D_CROSS[1]), (T_T6 + .3, EX)]
DCOLOR = [(T_TAREA, T_T2, {LT, EX, D1}),
          (T_T2, T_T3, {LT, EX, D1}),
          (T_T3, T_T4, {LT, EX, D1, D2}),
          (T_T4, T_T5, {LT, EX, D1, D2}),
          (T_T5, T_T6, {LT, D2, RM}),
          (T_T6, 999, {EX, D1})]
DNAMES = [(T_T2, T_T4 + .2, {LT, EX}), (T_T4 + .2, T_T5, {LT}), (T_T5, T_T6, {LT, RM})]

FULL = dict(el=64, d=96, tx=-12, tz=78, az=0, cy=840)
FLANK = dict(el=68, d=80, tx=-20, tz=80, az=0, cy=860)
FLANK3D = dict(el=42, d=64, tx=-25, tz=88, az=-24, cy=900)
DRILL = dict(el=78, d=62, tx=-22, tz=90, az=0, cy=830)
DRILL2 = dict(el=80, d=54, tx=-24, tz=92, az=0, cy=850)
CAMK = [
    (0.0,           FULL),                 # gancho y pregunta: el equipo entero
    (T_FAB - .1,    FULL),
    (T_FAB + 1.1,   FLANK),                # la banda: extremo, lateral y defensor
    (T_SAL - .2,    FLANK),
    (T_SAL + .8,    FLANK3D),              # el único momento en 3D: el defensor elige y pierde
    (T_SIG + .3,    FLANK3D),
    (T_SIG + 1.1,   FLANK),
    (T_TAREA + .3,  FLANK),
    (T_TAREA + 1.5, DRILL),                # la tarea, en el pasillo
    (T_T4 - .2,     DRILL),
    (T_T4 + .8,     DRILL2),
    (T_T5 + .2,     DRILL2),
    (T_T5 + 1.0,    DRILL),
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    if n in DR0: return track([(f[0], f[1][n]) for f in FD], t)
    side = 1 if n in A0 else 2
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
    if T_FAB + .1 <= t < T_REC + .6:                                    # recibe abierto
        C.passline(b, cam, *P_REC, t, T_FAB + .1, .6, YEL, 1.0, .5)
    if T_REC + .6 <= t < T_DOB:                                         # fija al lateral
        C.tether(b, cam, pos(EXT, t), pos(DEF, t), YEL, fade(t, T_REC + .6, T_DOB))
    if T_DOB - .3 <= t < T_DOB + 1.1:                                   # dobla por fuera (la flecha va por delante de él)
        C.arrow(b, cam, pos(LAT, t), (-32.5, 87), YEL, ease((t - T_DOB + .3) / .5), fade(t, T_DOB - .3, T_DOB + 1.1))
    if T_SAL + .8 <= t < T_SIG - .1:                                    # salta: pase al libre
        C.passline(b, cam, *P_SAL, t, T_SAL + .8, .6, YEL, 1.0, 9)
    if T_SIG + .8 <= t < T_TAREA:                                       # sigue: el extremo, con campo
        C.arrow(b, cam, (-26, 84), (-18.5, 92.5), YEL, ease((t - T_SIG - .8) / 1.3), fade(t, T_SIG + .8, T_TAREA))
    # --- TAREA en el propio campo
    if drill_a > .02:
        C.drill_area(b, cam, PX0, PX1, PZ0, PZ1, drill_a, every=15)
        C.cone(b, cam, -16.5, 88, drill_a, .9, hi=1.0 if T_T3 <= t < T_T4 else 0.0)
    if T_T3 + .2 <= t < T_T4:                                           # el balón sale del lateral
        C.passline(b, cam, *D_PASS0, t, T_T3 + .3, .6, YEL, 1.0, 9)
    if T_T4 + .2 <= t < T_T4 + 2.2:                                     # fija
        C.tether(b, cam, pos(EX, t), pos(D1, t), YEL, fade(t, T_T4 + .2, T_T4 + 2.2))
    if T_T4 + 2.2 <= t < T_T5 + .4:                                     # y suelta
        C.passline(b, cam, *D_PASS1, t, T_T4 + 2.2, .5, YEL, 1.0, 9)
    if T_T5 + .2 <= t < T_T6:                                           # zona de centro (el fondo)
        C.zone(b, cam, [(PX0, 99), (PX1, 99), (PX1, PZ1), (PX0, PZ1)], YEL, fade(t, T_T5 + .2, T_T6), fill=60)
    if T_T5 + 1.4 <= t < T_T6:                                          # centro
        C.passline(b, cam, *D_CROSS, t, T_T5 + 1.4, .5, YEL, 1.0, 9)
    if T_T6 + .5 <= t < END:                                            # corrijo: ¿has fijado?
        C.tether(b, cam, pos(EX, t), pos(D1, t), YEL, fade(t, T_T6 + .5, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, ATM, match_a, COLOR, NAMES) for n in A0] + [(n, RIV, match_a, COLOR, NAMES) for n in R0]
    if drill_a > .02: people += [(n, ATM if n in DA else RIV, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_CTX < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n.strip() if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == ATM, 1.0 if n in names else 0.0, below=(n in (LAT, LT)))
    # --- etiquetas (una cada vez)
    if T_FAB + 1.0 <= t < T_REC:
        C.tag3d(b, cam, -31, 72, "2 contra 1", YEL, fade(t, T_FAB + .3, T_REC), fg=(16, 22, 40))
    if T_ELI <= t < T_SAL + .2:
        C.tag3d(b, cam, *pos(DEF, t), "¿A QUIÉN?", RIV, fade(t, T_ELI, T_SAL + .2, .2), h=4.0)
    if T_SAL + 1.4 <= t < T_SIG - .1:
        C.tag3d(b, cam, *pos(LAT, t), "LIBRE", YEL, fade(t, T_SAL + 1.4, T_SIG - .1, .2), fg=(16, 22, 40))
    if T_SIG + 1.6 <= t < T_TAREA:
        C.tag3d(b, cam, *pos(EXT, t), "CAMPO", YEL, fade(t, T_SIG + 1.6, T_TAREA, .2), fg=(16, 22, 40))
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, -26.5, 90, "30 x 15", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if T_T3 + .6 <= t < T_T4:
        C.tag3d(b, cam, *pos(D2, t), "A LOS 3 s", RIV, fade(t, T_T3 + .6, T_T4, .2), h=4.0)
    if T_T4 + .2 <= t < T_T4 + 2.2:
        C.tag3d(b, cam, *pos(EX, t), "NO ENCARA", YEL, fade(t, T_T4 + .2, T_T4 + 2.2, .2), fg=(16, 22, 40))
    if T_T6 + .8 <= t < END:
        C.tag3d(b, cam, *pos(EX, t), "¿FIJADO?", YEL, fade(t, T_T6 + .8, END, .2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_CTX + .2, "Sin un Lamine…", "¿cómo se gana?")
    if t < T_TAREA + .2:
        C.question_top(b, t, T_CTX + .2, "¿Se gana", "sin un crack?", "SIMEONE · UN LAMINE, «NO VA A SUCEDER»", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Fija y elige: 2 contra 1", top=262)
    if T_CTX < t < T_TAREA: C.rec_tag(b, "Idea, no jugada real", y=470)
    if t < END: C.caption(b, t, SUBS, size=58)
    if t >= END: C.endcard(b, t - END, "¿Un Lamine", "o un equipo?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_SAL + 1.4, T_T5 + 1.9])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "443-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
