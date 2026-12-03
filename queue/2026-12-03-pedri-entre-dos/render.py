"""Barça 2-1 Atlético (LaLiga, miércoles 2-12-2026, Camp Nou). Formato PIZARRA con la voz de Miguel («De la tele al campo»).
Una idea: el pase entre dos rivales se salta una línea entera, pero ese hueco hay que provocarlo (que alguien salte).
2-0 (50'): Pedri filtra entre dos defensas para Olmo, que abre a Lamine Yamal en la derecha: recorte y palo largo. La tarea se JUEGA en el propio campo (motor v3.16: drill_area, minigoal, drill_header).
Base: ejemplos/pizarra-celta/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
BAR = (40, 80, 180); ATM = (215, 40, 52); GREY = C.GREY

# ---------------- GUION (la primera frase es el gancho)
SCRIPT = [
    "¿Cómo se rompe la defensa del Atleti? Pedri lo hizo con un pase entre dos.",
    "Barça dos, Atleti uno. Minuto cincuenta.",
    "Pedri filtra entre dos defensas para Olmo.",
    "Olmo abre a Lamine: recorte y palo largo.",
    "Un pase así deja atrás a dos rivales.",
    "Ese hueco hay que provocarlo: que alguien salte.",
    "Así lo entrenamos: medio campo, cuatro contra cuatro y portero.",
    "El pivote conduce. No pasa hasta que un defensa salta a por él.",
    "Entonces, pase entre líneas al mediapunta.",
    "Corrijo: que reciba perfilado y abra al extremo.",
    "Gol tras pase entre líneas, doble. Si roban, a miniporterías.",
    "¿Tú filtras entre líneas o la juegas por fuera?",
]
KEYS = ["entre", "dos.", "palo", "largo.", "rivales.", "provocarlo:", "salte.", "salta", "perfilado", "doble.", "miniporterías."]
V = C.voice_clock(SCRIPT)
(T_HOOK, T_CTX, T_FIL, T_ABRE, T_CLAVE, T_HUECO, T_TAREA, T_T2, T_T3, T_T4, T_T5, T_ROB, T_PREG) = (V.at(p) for p in (
    "¿Cómo se rompe la defensa", "Barça dos, Atleti uno", "Pedri filtra entre dos", "Olmo abre a Lamine", "Un pase así deja atrás",
    "Ese hueco hay que", "Así lo entrenamos", "El pivote conduce.", "Entonces, pase entre líneas", "Corrijo: que reciba",
    "Gol tras pase entre", "Si roban, a miniporterías", "¿Tú filtras entre"))
T_MIN = T_CTX
END = T_PREG - .1; TOTAL = max(END + 3.4, V.dur + V.OFF + .8)

def sentences():
    from render_spec import norm
    keys = {norm(k) for k in KEYS}; out, cur = [], []
    for i, w in enumerate(V.sw):
        cur.append(i)
        if w[-1:] in ".?!" or (w[-1:] == ":" and len(cur) >= 3) or i == len(V.sw) - 1:
            txt = " ".join(("*" + V.sw[j] + "*") if norm(V.sw[j]) in keys else V.sw[j] for j in cur)
            out.append((V.OFF + V.T[cur[0]][0], txt)); cur = []
    return [(a, (out[k + 1][0] if k + 1 < len(out) else END), x) for k, (a, x) in enumerate(out)]
SUBS = [c for c in sentences() if T_CTX - .1 <= c[0] < T_PREG - .2]

# ---------------- PARTIDO (x: -34..34; z: 0 portería del Barça → 105 la del Atleti). El Barça ataca hacia arriba.
# Recreación de la idea (no de la jugada exacta). Solo se nombra a Pedri, Olmo y Lamine (nunca más de dos a la vez).
PED, OLM, LAM = "Pedri", "Olmo", "Lamine"
ATM0 = {"oblak": (0, 103), "a_rb": (-20, 91), "a_c1": (-7, 93), "a_c2": (7, 93), "grim": (20, 91),
        "a_m1": (-20, 79), "a_m2": (-6, 78), "a_m3": (7, 78), "a_m4": (21, 79), "a_f1": (-4, 67), "a_f2": (7, 66)}
BAR0 = {"b_gk": (0, 12), "b_lb": (-24, 56), "b_c1": (-8, 46), "b_c2": (8, 46), "b_rb": (24, 56),
        "b_p2": (-9, 58), PED: (3, 58), OLM: (4, 74), "b_lw": (-28, 80), "b_9": (-3, 90), LAM: (28, 82)}
def sh(d, **over):
    out = dict(d); out.update(over); return out
# 1) la pausa: Pedri conduce hacia dentro sin prisa; los dos medios de delante dan un paso hacia él
BAR_1 = sh(BAR0, **{PED: (3, 66), OLM: (3, 85)})
ATM_1 = sh(ATM0, a_m2=(-6, 75), a_m3=(9, 74), a_f2=(6, 63))
# 2) Olmo recibe entre líneas y abre a la derecha; Lamine recibe, Grimaldo va a por él
BAR_2 = sh(BAR_1, **{OLM: (4, 86), LAM: (25, 89), "b_9": (-4, 95)})
ATM_2 = sh(ATM_1, grim=(21, 92), a_c2=(9, 95), a_m3=(7, 82))
# 3) recorte hacia dentro y tiro cruzado al palo largo
BAR_3 = sh(BAR_2, **{LAM: (16, 95)})
ATM_3 = sh(ATM_2, grim=(18, 94), oblak=(-1.5, 103.5), a_c2=(11, 97))
F = [
    (0.0,            ATM0, BAR0),
    (T_CTX + .3,     ATM0, BAR0),
    (T_FIL - .1,     ATM_1, BAR_1),
    (T_ABRE,         ATM_1, BAR_1),
    (T_ABRE + 1.0,   ATM_2, BAR_2),
    (T_ABRE + 1.4,   ATM_2, BAR_2),
    (T_ABRE + 2.3,   ATM_3, BAR_3),
    (T_CLAVE,        ATM_3, BAR_3),
    (T_CLAVE + .5,   ATM_1, BAR_1),      # vuelta a la pausa
    (T_TAREA + 1.0,  ATM_1, BAR_1),
]
PASS1 = ((3, 66), (3, 85)); PASS2 = ((3.5, 86), (25, 89)); SHOT = ((16, 95), (-3, 105.4))
BALL = [(0.0, PED), (T_FIL + .3, PED), (T_FIL + .9, OLM), (T_ABRE + .3, OLM), (T_ABRE + 1.0, LAM),
        (T_ABRE + 2.3, LAM), (T_ABRE + 2.8, SHOT[1]), (T_CLAVE + .3, SHOT[1]), (T_CLAVE + .6, PED), (T_TAREA, PED)]
COLOR = [(0.0, T_CTX, {PED}),
         (T_CTX, T_ABRE, {PED, OLM, "a_m2", "a_m3"}),
         (T_ABRE, T_CLAVE, {OLM, LAM, "grim", "oblak", "a_c2"}),
         (T_CLAVE, T_TAREA, {PED, OLM, "a_m2", "a_m3"})]
NAMES = [(T_CTX, T_ABRE, {PED}), (T_FIL, T_ABRE, {PED, OLM}), (T_ABRE, T_CLAVE, {OLM, LAM}), (T_CLAVE, T_TAREA, {PED})]

# ---------------- TAREA (medio campo ofensivo: z 52.5..105; 4 atacantes contra 4 defensas y portero; miniporterías en la línea de medio campo)
PIV, MP, EXT = "Pivote", "Mediapunta", "Extremo"
DR0 = {PIV: (0, 57), MP: (-3, 79), EXT: (26, 80), "dl": (-9, 92),
       "d1": (-8, 70), "d2": (7, 70), "d3": (-4, 95), "d4": (20, 89), "dgk": (0, 103)}
DA = {PIV, MP, EXT, "dl"}
DR_1 = sh(DR0, **{PIV: (2, 64)})                                  # conduce
DR_2 = sh(DR_1, d2=(4, 66), **{MP: (-1, 80)})                     # un defensa salta; el mediapunta se perfila en el hueco
DR_3 = sh(DR_2, **{EXT: (25, 86)}, d4=(22, 88), d1=(-5, 76))      # recibe perfilado y abre
DR_4 = sh(DR_3, **{EXT: (17, 93)}, d4=(18, 92), dgk=(-1, 103.5))  # el extremo encara hacia dentro y tira
FD = [
    (0.0,           DR0),
    (T_T2 + .4,     DR0),
    (T_T2 + 1.8,    DR_1),
    (T_T2 + 2.6,    DR_1),
    (T_T2 + 3.6,    DR_2),
    (T_T4 + .9,     DR_2),
    (T_T4 + 1.9,    DR_3),
    (T_T5 - .4,     DR_3),
    (T_T5 + .5,     DR_4),
    (T_ROB - .1,    DR_4),
    (T_ROB + .2,    sh(DR_2, d1=(-6, 76))),                       # otra acción: roban y salen
    (T_ROB + 1.8,   sh(DR_2, d1=(-11, 58), d2=(2, 60))),
]
D_PASS1 = ((2, 64), (-1, 80)); D_PASS2 = ((-1, 80), (25, 86)); D_SHOT = ((17, 93), (-3, 105.4))
MG = [(-12, 52.5), (12, 52.5)]
DBALL = [(0.0, PIV), (T_T3 + .3, PIV), (T_T3 + .9, MP), (T_T4 + 1.0, MP), (T_T4 + 1.7, EXT), (T_T5 + .5, EXT),
         (T_T5 + .9, D_SHOT[1]), (T_ROB, D_SHOT[1]), (T_ROB + .05, (-6, 76)), (T_ROB + .2, "d1"), (T_ROB + 1.8, "d1"),
         (T_ROB + 2.3, (-12, 53))]
DCOLOR = [(T_TAREA, T_T2, None),
          (T_T2, T_T3, {PIV, "d1", "d2", MP}),
          (T_T3, T_T4, {PIV, MP, "d1", "d2"}),
          (T_T4, T_T5, {MP, EXT, "d4", "d1"}),
          (T_T5, T_ROB, {EXT, "d4", "dgk"}),
          (T_ROB, 999, {"d1", "d2", MP, PIV})]
DNAMES = [(T_T2, T_T3, {PIV}), (T_T3, T_T4, {PIV, MP}), (T_T4, T_T5, {MP, EXT}), (T_T5, T_ROB, {EXT})]

CAMK = [
    (0.0,            dict(el=64, d=118, tx=0, tz=72, az=0, cy=780)),    # gancho y contexto: el bloque del Atleti
    (T_MIN,          dict(el=64, d=118, tx=0, tz=72, az=0, cy=780)),
    (T_MIN + 1.2,    dict(el=68, d=86, tx=3, tz=76, az=0, cy=860)),     # la pausa y el pase entre líneas
    (T_ABRE,         dict(el=68, d=86, tx=3, tz=76, az=0, cy=860)),
    (T_ABRE + 1.2,   dict(el=46, d=72, tx=13, tz=93, az=-18, cy=880)),  # el único momento en 3D: recorte y palo largo
    (T_CLAVE,        dict(el=48, d=72, tx=12, tz=93, az=-20, cy=880)),
    (T_CLAVE + 1.0,  dict(el=68, d=86, tx=3, tz=76, az=0, cy=860)),
    (T_TAREA + .4,   dict(el=68, d=86, tx=3, tz=76, az=0, cy=860)),
    (T_TAREA + 1.6,  dict(el=72, d=128, tx=0, tz=80, az=0, cy=890)),    # la tarea: medio campo entero
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    if n in DR0: return track([(f[0], f[1][n]) for f in FD], t)
    side = 1 if n in ATM0 else 2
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
    # --- PARTIDO: una cosa dibujada cada vez
    if T_FIL + .2 <= t < T_ABRE:                                        # entre dos, a Olmo
        C.passline(b, cam, *PASS1, t, T_FIL + .3, .6, YEL, 1.0, 1.4)
    if T_ABRE + .3 <= t < T_ABRE + 2.2:                                 # abre a Lamine
        C.passline(b, cam, *PASS2, t, T_ABRE + .3, .7, YEL, 1.0, .9)
    if T_ABRE + 2.3 <= t < T_CLAVE:                                     # recorte y palo largo
        C.passline(b, cam, *SHOT, t, T_ABRE + 2.3, .5, YEL, 1.0, 9)
    if T_CLAVE + .6 <= t < T_HUECO:                                     # el pase se salta a dos
        C.passline(b, cam, *PASS1, t, T_CLAVE + .6, .6, YEL, 1.0, 9)
    if T_HUECO + .2 <= t < T_TAREA:                                     # provocarlo: los dos medios, atraídos por Pedri
        a = fade(t, T_HUECO + .2, T_TAREA)
        for n in ("a_m2", "a_m3"): C.link(b, cam, pos(n, t), pos(PED, t), (240, 56, 56), 1.0, a)
    # --- TAREA en el propio campo
    if drill_a > .02:
        C.drill_area(b, cam, -34, 34, 52.5, 105, drill_a, every=17.5)
        for x, z in MG: C.minigoal(b, cam, x, z, drill_a, 3.0, 1.3)
    if T_T2 + .4 <= t < T_T2 + 2.6:                                     # conduce
        C.arrow(b, cam, (0, 57), (2, 63.5), YEL, ease((t - T_T2 - .4) / 1.4), fade(t, T_T2 + .4, T_T2 + 2.6))
    if T_T3 + .2 <= t < T_T4:                                           # pase entre líneas
        C.passline(b, cam, *D_PASS1, t, T_T3 + .3, .6, YEL, 1.0, 9)
    if T_T4 + 1.0 <= t < T_T5:                                          # perfilado y abre
        C.passline(b, cam, *D_PASS2, t, T_T4 + 1.0, .7, YEL, 1.0, 9)
    if T_T5 + .5 <= t < T_ROB:                                          # gol: vale doble
        C.passline(b, cam, *D_SHOT, t, T_T5 + .5, .4, YEL, 1.0, 9)
    if T_ROB <= t < END:                                                # las miniporterías, en amarillo
        for x, z in MG: C.ring(b, cam, x, z, 3.0, YEL, fade(t, T_ROB, END))
    if T_ROB + .3 <= t < END:                                           # roban: a miniportería
        C.arrow(b, cam, (-6, 75), (-12, 54.5), (240, 56, 56), ease((t - T_ROB - .3) / 1.4), fade(t, T_ROB + .3, END))
    # --- jugadores
    people = []
    if match_a > .02: people += [(n, ATM, match_a, COLOR, NAMES) for n in ATM0] + [(n, BAR, match_a, COLOR, NAMES) for n in BAR0]
    if drill_a > .02: people += [(n, BAR if n in DA else ATM, drill_a, DCOLOR, DNAMES) for n in DR0]
    for n, col, ga, ctab, ntab in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t, ctab)
        names = set().union(*[s for t0, t1, s in ntab if t0 <= t < t1])
        dim = .25 if (T_CTX < t < END and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim * ga, 0.0,
                 col == ATM, 1.0 if n in names else 0.0, below=(n in (OLM, MP, PIV)))
    # --- etiquetas (una cada vez)
    if T_CLAVE + 1.2 <= t < T_HUECO:
        C.tag3d(b, cam, 2, 76, "2 RIVALES FUERA", YEL, fade(t, T_CLAVE + 1.2, T_HUECO), fg=(16, 22, 40))
    if T_T2 + 1.0 <= t < T_T2 + 2.6:
        C.tag3d(b, cam, 6, 60, "CONDUCE", YEL, fade(t, T_T2 + 1.0, T_T2 + 2.6, .2), fg=(16, 22, 40))
    if T_T2 + 2.7 <= t < T_T3 + .3:
        C.tag3d(b, cam, *pos("d2", t), "SALTA", ATM, fade(t, T_T2 + 2.7, T_T3 + .3, .2), h=4.0)
    if T_T4 + .2 <= t < T_T4 + 1.0:
        C.tag3d(b, cam, *pos(MP, t), "PERFILADO", YEL, fade(t, T_T4 + .2, T_T4 + 1.0, .2), fg=(16, 22, 40))
    if T_T5 + 1.0 <= t < T_ROB:
        C.tag3d(b, cam, -3, 103, "GOL = x2", YEL, fade(t, T_T5 + 1.0, T_ROB), fg=(16, 22, 40))
    if T_TAREA + 1.4 <= t < T_T2:
        C.tag3d(b, cam, 0, 86, "4 c 4 + PORTERO", YEL, fade(t, T_TAREA + 1.4, T_T2), fg=(16, 22, 40))
    if t < T_TAREA + .4: bx, bz = ball_on(BALL, t); C.ballp(b, cam, bx, bz)
    elif t > T_TAREA + .9: bx, bz = ball_on(DBALL, t); C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_CTX + .2, "Un pase entre dos…", "y el Atleti, roto")
    if t < T_TAREA + .2:
        C.question_top(b, t, T_CTX + .2, "¿Cómo se rompe", "una línea?", "BARÇA 2-1 ATLÉTICO · LALIGA", top=272)
    C.drill_header(b, t, T_TAREA + .2, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Provoca el salto, pasa entre líneas", top=262)
    if T_CTX < t < T_TAREA: C.rec_tag(b, y=470)
    if t < END: C.caption(b, t, SUBS)
    if t >= END: C.endcard(b, t - END, "¿Entre líneas", "o por fuera?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_ABRE + 2.8, T_T5 + .9])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "281-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
