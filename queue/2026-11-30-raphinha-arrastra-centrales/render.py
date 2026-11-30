"""Deportivo 1-5 Barcelona (LaLiga, jornada 14, domingo 29-11-2026, Riazor). Formato PIZARRA con la voz de Miguel.
Una idea: el nueve que se desmarca arrastra a su central y abre el hueco para el que llega (Raphinha: «los centrales me
siguen a mí y eso provoca que haya muchos espacios para nuestros centrocampistas»).
Base: ejemplos/pizarra-celta/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
FCB = (172, 24, 72); DEP = (40, 110, 210); GREY = C.GREY

# ---------------- GUION (la primera frase es el gancho). 105 palabras.
SCRIPT = [
    "¿Cómo marca tanto Raphinha, si era extremo?",
    "Dieciocho goles en Liga. Ayer, tres en Riazor.",
    "Ahora juega de nueve.",
    "La clave la contó él.",
    "Se desmarca y muchas veces los centrales le siguen.",
    "Y eso abre espacio en el medio.",
    "Si el central sale con él, el hueco es para el que llega.",
    "Si no sale, el balón es para Raphinha.",
    "Un nueve no solo remata: arrastra.",
    "Así lo entrenamos: cuatro contra tres más portero, frente al área.",
    "El nueve se desmarca antes del pase.",
    "Gol del que llega de segunda línea: vale doble.",
    "¿Tu nueve espera el balón o arrastra al central?",
]
KEYS = ["nueve.", "desmarca", "siguen.", "espacio", "hueco", "llega.", "Raphinha.", "arrastra."]
V = C.voice_clock(SCRIPT)
T_HOOK, T_CTX, T_NUEVE, T_CLAVE, T_ESP, T_SALE, T_NOSALE, T_ARR, T_TAREA, T_PREG = (V.at(p) for p in (
    "¿Cómo marca tanto Raphinha", "Dieciocho goles en Liga", "Ahora juega de nueve", "La clave la contó", "Y eso abre espacio",
    "Si el central sale", "Si no sale", "Un nueve no solo", "Así lo entrenamos", "¿Tu nueve espera"))
T_GOL = V.at("el hueco es para")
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

# ---------------- posiciones (x: -34..34; z: 0 portería del Barça → 105 la del Depor). El Barça ataca hacia arriba.
# Recreación de la idea (no de una jugada concreta). Solo se nombra a Raphinha.
R9 = "Raphinha"
DEP0 = {"dgk": (0, 103), "dlb": (22, 90), "dc1": (7, 91), "dc2": (-7, 91), "drb": (-22, 90),
        "dm1": (24, 79), "dm2": (8, 80), "dm3": (-8, 80), "dm4": (-24, 79), "df1": (4, 64), "df2": (-7, 66)}
FCB0 = {"fgk": (0, 12), "frb": (25, 56), "fc1": (8, 45), "fc2": (-8, 45), "flb": (-25, 56),
        "fpv": (0, 62), "fpe": (-10, 70), "fol": (7, 70), "frw": (27, 85), R9: (1, 92), "flw": (-27, 85)}
def sh(d, dx=0, dz=0, only=None, **over):
    out = {k: ((v[0] + dx, v[1] + dz) if (only is None or k in only) else v) for k, v in d.items()}; out.update(over); return out
# Raphinha se desmarca hacia fuera y hacia atrás; su central (dc1) le sigue; se abre el hueco; llega el de segunda línea (fol)
FCB_D = sh(FCB0, **{R9: (15, 80)}); DEP_D = sh(DEP0, dc1=(10, 86), dm2=(4, 78))
FCB_L = sh(FCB_D, fol=(5, 92)); DEP_L = DEP_D
# si el central no sale: Raphinha recibe entre líneas
DEP_N = sh(DEP0, dm2=(4, 78))
HOLE = [(-1, 86), (12, 86), (12, 97), (-1, 97)]
F = [
    (0.0,            DEP0, FCB0),
    (T_CLAVE + .6,   DEP0, FCB0),
    (T_CLAVE + 2.4,  DEP_D, FCB_D),
    (T_SALE + .2,    DEP_D, FCB_D),
    (T_SALE + 2.2,   DEP_L, FCB_L),
    (T_NOSALE,       DEP_L, FCB_L),
    (T_NOSALE + 1.0, DEP_N, FCB_D),
    (T_ARR,          DEP_N, FCB_D),
    (T_ARR + .8,     DEP_D, FCB_D),
    (T_TAREA,        DEP_D, FCB_D),
]
BALL = [(0.0, "fpv"), (T_CTX, "fpv"), (T_CTX + .8, "fpe"), (T_SALE + 1.5, "fpe"), (T_SALE + 2.2, "fol"), (T_NOSALE, "fol"),
        (T_NOSALE + .4, "fpe"), (T_NOSALE + 1.2, "fpe"), (T_NOSALE + 1.9, R9), (T_ARR, R9), (T_ARR + .6, "fpe"), (T_TAREA, "fpe")]
KEY5 = {R9, "dc1", "dc2", "fpe", "fol"}
COLOR = [(0.0, T_CLAVE, {R9, "dc1", "dc2"}),                    # gancho y contexto: el nueve entre los dos centrales               # el nueve, entre los dos centrales
         (T_CLAVE, T_TAREA, KEY5)]                              # el nueve, su central, el otro central, el pasador y el que llega
NAMES = [(T_NUEVE - .2, T_TAREA, {R9})]
CAMK = [
    (0.0,            dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),    # gancho: los 22
    (T_NUEVE - .3,   dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),
    (T_NUEVE + .9,   dict(el=66, d=100, tx=2, tz=84, az=0, cy=860)),    # el último tercio
    (T_SALE - .2,    dict(el=66, d=100, tx=2, tz=84, az=0, cy=860)),
    (T_SALE + 1.0,   dict(el=50, d=104, tx=4, tz=80, az=-10, cy=840)),  # el único momento en 3D: llega el de segunda línea
    (T_NOSALE,       dict(el=52, d=104, tx=4, tz=80, az=-12, cy=840)),
    (T_NOSALE + 1.0, dict(el=66, d=100, tx=2, tz=84, az=0, cy=860)),
    (T_TAREA,        dict(el=66, d=100, tx=2, tz=84, az=0, cy=860)),
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    side = 1 if n in DEP0 else 2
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
    if T_NUEVE + .3 <= t < T_CLAVE:                                     # el nueve, entre los dos centrales
        a = ease((t - T_NUEVE - .3) / .3) * (1 - ease((t - T_CLAVE + .3) / .3))
        C.ring(b, cam, *pos(R9, t), 3.2, YEL, a)
    if T_CLAVE + .6 <= t < T_ESP:                                       # se desmarca y su central le sigue
        a = ease((t - T_CLAVE - .6) / .3) * (1 - ease((t - T_ESP + .2) / .2))
        C.tether(b, cam, pos("dc1", t), pos(R9, t), YEL, a)
    if T_ESP + .2 <= t < T_SALE + .4:                                   # el hueco que deja
        a = ease((t - T_ESP - .2) / .4) * (1 - ease((t - T_SALE - .1) / .3))
        C.zone(b, cam, HOLE, YEL, a, fill=50)
    if T_SALE + .2 <= t < T_SALE + 1.6:                                 # llega el de segunda línea
        C.arrow(b, cam, FCB_D["fol"], FCB_L["fol"], YEL, ease((t - T_SALE - .2) / 1.0), 1 - ease((t - T_SALE - 1.3) / .3))
    if T_SALE + 1.5 <= t < T_NOSALE:                                    # y le llega el pase, justo donde llega
        C.passline(b, cam, FCB_D["fpe"], FCB_L["fol"], t, T_SALE + 1.5, .7, YEL, 1.0, 1.2)
    if T_NOSALE + 1.2 <= t < T_ARR:                                     # si no sale, para Raphinha
        C.passline(b, cam, FCB_D["fpe"], FCB_D[R9], t, T_NOSALE + 1.2, .7, YEL, 1.0, 1.6)
    if T_ARR + .5 <= t < T_TAREA:                                       # arrastra
        C.tether(b, cam, pos("dc1", t), pos(R9, t), YEL, ease((t - T_ARR - .5) / .3))
    people = [(n, DEP) for n in DEP0] + [(n, FCB) for n in FCB0]
    names = set().union(*[s for t0, t1, s in NAMES if t0 <= t < t1])
    for n, col in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t)
        dim = .25 if (T_CTX < t < T_TAREA and cam.P(x, z)[1] < 420 * C.SS) else 1.0   # bajo la pregunta fija, casi apagados
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim, 0.0, col == DEP, 1.0 if n in names else 0.0, below=(n == R9 and t > T_CLAVE))
    if T_ESP + .5 <= t < T_SALE + .4:
        C.tag3d(b, cam, 5, 92, "HUECO", YEL, ease((t - T_ESP - .5) / .3) * (1 - ease((t - T_SALE - .1) / .3)), fg=(16, 22, 40))
    if T_ARR + .8 <= t < T_TAREA:
        C.tag3d(b, cam, 13, 90, "ARRASTRA", YEL, ease((t - T_ARR - .8) / .3), fg=(16, 22, 40))
    bx, bz = ball(t)
    if t < T_TAREA: C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_CTX + .2, "18 goles en Liga…", "y era extremo")
    C.question_top(b, t, T_CTX + .2, "¿Por qué marca tanto", "Raphinha de nueve?", "DEPORTIVO 1-5 BARCELONA · LALIGA")
    if T_CTX + .2 < t < T_TAREA: C.rec_tag(b, y=470)
    if t < T_TAREA: C.caption(b, t, SUBS)
    C.drillboard_drag(b, t, T_TAREA, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Arrastrar al central",
                      ["*4 contra 3* + portero, *frente al área*", "El 9 se desmarca *antes del pase*", "Gol del que *llega*: vale *doble*"], FCB, DEP)
    if t >= END: C.endcard(b, t - END, "¿Tu nueve espera el balón", "o arrastra al central?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_GOL + 1.0])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "682-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
