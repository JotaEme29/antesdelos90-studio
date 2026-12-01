"""Barcelona-Atlético (LaLiga, jornada 23 adelantada, miércoles 2-12-2026, 21:30, Spotify Camp Nou). Formato PIZARRA con la voz
de Miguel («De la tele al campo», previa). Una idea: el que está, está marcado; el que llega desde atrás, no. En el
Atlético 1-2 Barcelona del 8-11 los dos goles del Barça fueron de Fermín, llegando desde atrás; el miércoles está sancionado.
Base: ejemplos/pizarra-celta/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
FCB = (36, 84, 190); ATM = (214, 40, 48); GREY = C.GREY

# ---------------- GUION (la primera frase es el gancho)
SCRIPT = [
    "¿Quién llega por Fermín contra el Atleti?",
    "En el Metropolitano marcó los dos del Barça.",
    "Y el miércoles está sancionado.",
    "Los dos, apareciendo desde segunda línea.",
    "Uno, en la frontal, con el balón suelto.",
    "El otro, al hueco, con pase de Lamine.",
    "La clave: el que espera está marcado.",
    "El central vigila al nueve.",
    "Al que llega desde atrás lo ve tarde.",
    "Así lo entrenamos: tres contra dos, más portero, en treinta por veinte.",
    "El medio sale desde fuera del área.",
    "Si entra antes del pase, la jugada no vale.",
    "Llegar, no estar.",
    "¿A quién pones tú en el sitio de Fermín?",
]
KEYS = ["dos", "sancionado.", "segunda", "línea.", "atrás", "frontal,", "hueco,", "marcado.", "nueve.", "tarde."]
V = C.voice_clock(SCRIPT)
T_HOOK, T_CTX, T_SANC, T_FIJ, T_UNO, T_OTRO, T_CLAVE, T_CENT, T_TAREA, T_PREG = (V.at(p) for p in (
    "¿Quién llega por Fermín", "En el Metropolitano", "Y el miércoles", "Los dos, apareciendo", "Uno, en la frontal",
    "El otro, al hueco", "La clave", "Al que llega desde", "Así lo entrenamos", "¿A quién pones"))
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
SUBS = [c for c in sentences() if T_CTX - .1 <= c[0] < T_TAREA]

# ---------------- posiciones (x: -34..34; z: 0 portería del Barça → 105 la del Atlético). El Barça ataca hacia arriba.
# Recreación de la idea (no de las jugadas exactas). Solo se nombra a Fermín y a Lamine.
FER, LAM = "Fermín", "Lamine"
ATM0 = {"agk": (0, 103), "arb": (-21, 88), "ac1": (-7, 90), "ac2": (7, 90), "alb": (21, 88),
        "am1": (-22, 78), "am2": (-7, 79), "am3": (7, 79), "am4": (22, 78), "af1": (-4, 64), "af2": (6, 63)}
FCB0 = {"fgk": (0, 14), "frb": (-25, 58), "fc1": (-8, 47), "fc2": (8, 47), "flb": (25, 58),
        "fpv": (0, 62), FER: (-6, 70), "fol": (10, 72), LAM: (27, 84), "f9": (1, 91), "flw": (-27, 84)}
def sh(d, **over):
    out = dict(d); out.update(over); return out
# 1) balón suelto en la frontal: despeje del central, Fermín llega desde atrás y remata
FCB_1 = sh(FCB0, **{FER: (-2, 82)}); ATM_1 = sh(ATM0, am2=(-9, 82), am3=(5, 82))
# 2) desmarque al hueco: Lamine filtra y Fermín ataca el espacio entre central y lateral
FCB_2 = sh(FCB0, **{LAM: (26, 86), FER: (14, 95)}); ATM_2 = sh(ATM0, am3=(8, 81))
# 3) la clave: el central con el nueve; el que llega, libre
FCB_3 = sh(FCB0, **{FER: (-3, 86)}); ATM_3 = ATM0
F = [
    (0.0,            ATM0, FCB0),
    (T_UNO + .3,     ATM0, FCB0),
    (T_UNO + 1.8,    ATM_1, FCB_1),
    (T_OTRO - .1,    ATM_1, FCB_1),
    (T_OTRO + .3,    ATM0, FCB0),
    (T_OTRO + .9,    ATM0, FCB0),
    (T_OTRO + 2.4,   ATM_2, FCB_2),
    (T_CLAVE - .1,   ATM_2, FCB_2),
    (T_CLAVE + .5,   ATM0, FCB0),
    (T_CLAVE + 1.6,  ATM0, FCB0),
    (T_CLAVE + 3.2,  ATM_3, FCB_3),
    (T_TAREA,        ATM_3, FCB_3),
]
LOOSE = (-1, 83)          # donde cae el balón suelto
GOAL = (-5, 105)
BALL = [(0.0, "fpv"), (T_UNO, "fpv"), (T_UNO + .4, "f9"), (T_UNO + 1.0, "ac2"), (T_UNO + 1.5, LOOSE), (T_UNO + 1.9, LOOSE),
        (T_UNO + 2.4, GOAL), (T_OTRO + .2, GOAL), (T_OTRO + .3, LAM), (T_OTRO + 1.2, LAM), (T_OTRO + 2.4, FER),
        (T_OTRO + 2.9, (3, 105)), (T_CLAVE + .4, (3, 105)), (T_CLAVE + .5, "fpv"), (T_TAREA, "fpv")]
COLOR = [(0.0, T_FIJ, {FER}),                                    # gancho y contexto: Fermín
         (T_FIJ, T_OTRO, {FER, "ac1", "ac2", "am2", "f9"}),       # 1: el que llega, los centrales, el medio que no le sigue
         (T_OTRO, T_CLAVE, {FER, LAM, "ac2", "alb", "am3"}),      # 2: Lamine filtra, Fermín al hueco
         (T_CLAVE, T_TAREA, {FER, "f9", "ac1", "ac2", "am2"})]    # la clave: el nueve marcado, el que llega libre
NAMES = [(T_CTX, T_SANC, {FER}), (T_FIJ, T_TAREA, {FER}), (T_OTRO, T_CLAVE, {LAM})]
CAMK = [
    (0.0,            dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),    # gancho y contexto: los 22
    (T_FIJ - .3,     dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),
    (T_FIJ + .9,     dict(el=66, d=100, tx=-4, tz=82, az=0, cy=860)),   # el último tercio
    (T_OTRO - .2,    dict(el=66, d=100, tx=-4, tz=82, az=0, cy=860)),
    (T_OTRO + 1.0,   dict(el=50, d=104, tx=8, tz=82, az=-10, cy=840)),  # el único momento en 3D: Fermín ataca el hueco
    (T_CLAVE,        dict(el=52, d=104, tx=8, tz=82, az=-12, cy=840)),
    (T_CLAVE + 1.0,  dict(el=66, d=100, tx=-2, tz=84, az=0, cy=860)),
    (T_TAREA,        dict(el=66, d=100, tx=-2, tz=84, az=0, cy=860)),
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    side = 1 if n in ATM0 else 2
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
    sanc = T_SANC + .3 <= t < T_FIJ                                    # Fermín, sancionado: silueta hueca
    # --- dibujo táctico: una cosa cada vez
    if T_HOOK + .3 <= t < T_SANC:                                       # Fermín
        a = ease((t - T_HOOK - .3) / .3) * (1 - ease((t - T_SANC + .3) / .3))
        C.ring(b, cam, *pos(FER, t), 3.2, YEL, a)
    if T_FIJ + .8 <= t < T_UNO + 1.6:                                   # llega desde atrás a la frontal
        a = ease((t - T_FIJ - .8) / .3) * (1 - ease((t - T_UNO - 1.3) / .3))
        C.arrow(b, cam, FCB0[FER], FCB_1[FER], YEL, ease((t - T_FIJ - .8) / 1.0), a)
    if T_UNO + 1.9 <= t < T_OTRO:                                       # remate desde la frontal
        C.passline(b, cam, LOOSE, GOAL, t, T_UNO + 1.9, .5, YEL, 1.0, 1.0)
    if T_OTRO + 1.0 <= t < T_CLAVE:                                     # pase al hueco de Lamine
        C.passline(b, cam, FCB_2[LAM], FCB_2[FER], t, T_OTRO + 1.2, 1.1, YEL, 1.0, 1.0)
    if T_CLAVE + .6 <= t < T_CENT:                                      # el que está, está marcado
        C.tether(b, cam, pos("ac2", t), pos("f9", t), YEL, ease((t - T_CLAVE - .6) / .3))
    if T_CENT <= t < T_TAREA:                                           # el que llega, libre
        C.ring(b, cam, *pos(FER, t), 3.2, YEL, ease((t - T_CENT) / .3))
    people = [(n, ATM) for n in ATM0] + [(n, FCB) for n in FCB0]
    names = set().union(*[s for t0, t1, s in NAMES if t0 <= t < t1])
    for n, col in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t)
        if n == FER and sanc:
            C.ghost(b, cam, x, z, FCB, FER, ease((t - T_SANC - .3) / .3) * (1 - ease((t - T_FIJ + .3) / .3)), t, tag="SANCIONADO")
            continue
        dim = .25 if (T_CTX < t < T_TAREA and cam.P(x, z)[1] < 420 * C.SS) else 1.0
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim, 0.0, col == ATM, 1.0 if n in names else 0.0, below=(n == FER))
    if T_CLAVE + .9 <= t < T_CENT:
        C.tag3d(b, cam, 3, 95, "MARCADO", YEL, ease((t - T_CLAVE - .9) / .3), fg=(16, 22, 40))
    if T_CENT + .3 <= t < T_TAREA:
        C.tag3d(b, cam, -14, 83, "LIBRE", YEL, ease((t - T_CENT - .3) / .3), fg=(16, 22, 40))
    bx, bz = ball(t)
    if t < T_TAREA: C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_CTX + .2, "2 goles al Atleti…", "y no estará")
    C.question_top(b, t, T_CTX + .2, "¿Quién llega", "por Fermín?", "BARÇA-ATLETI · MIÉRCOLES 21:30", top=272)
    if T_FIJ < t < T_TAREA: C.rec_tag(b, y=470)
    if t < T_TAREA: C.caption(b, t, SUBS)
    C.drillboard_arrive(b, t, T_TAREA, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Llegar, no estar",
                        ["*3 contra 2* + portero en *30x20*", "El medio sale *desde fuera del área*", "Si entra *antes del pase*, no vale"], FCB, ATM)
    if t >= END: C.endcard(b, t - END, "¿A quién pones tú", "en el sitio de Fermín?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_UNO + 2.3, T_OTRO + 2.8])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "400-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
