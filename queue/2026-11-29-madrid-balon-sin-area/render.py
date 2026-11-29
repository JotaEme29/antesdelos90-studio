"""Real Madrid 1-2 Alavés (LaLiga, jornada 14, sábado 28-11-2026, Bernabéu). Formato PIZARRA con la voz de Miguel.
Una idea: tener el balón no es atacar; atacar es ocupar el área. El Alavés tapó espacios y fue directo.
Base: ejemplos/pizarra-celta/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image
from flat import W2, H2, BG, YEL, WHT, ease, lerp2, finish
import cine as C

ROOT = os.path.join(HERE, "..", "..")
RMA = (236, 236, 240); ALA = (28, 92, 196); GREY = C.GREY; RED = (230, 60, 60)

# ---------------- GUION (la primera frase es el gancho). 110 palabras.
SCRIPT = [
    "¿Cómo pierde el Madrid en el Bernabéu teniendo el balón?",
    "Ayer, uno a dos contra el Alavés.",
    "Quique lo tenía claro: tapar espacios y no abrirse.",
    "El Madrid tocaba y giraba, sin ocupar el área.",
    "Mourinho: fácil tener balón, difícil llegar al área.",
    "El Alavés, en cambio, al espacio: Mariano filtra y Ángel Pérez marca el segundo.",
    "Tener el balón no es atacar. Atacar es pisar el área.",
    "Así lo entrenamos: siete contra siete en medio campo.",
    "Solo vale gol si en el pase final hay dos dentro del área.",
    "Si roba la defensa, como mucho tres pases y a portería.",
    "¿Tu equipo tiene el balón o pisa el área?",
]
KEYS = ["espacios", "abrirse.", "giraba,", "ocupar", "fácil", "difícil", "espacio:", "atacar.", "pisar"]
V = C.voice_clock(SCRIPT)
T_HOOK, T_CTX, T_TAPA, T_GIRA, T_MOU, T_DIR, T_CLAVE, T_TAREA, T_PREG = (V.at(p) for p in (
    "¿Cómo pierde el Madrid", "Ayer, uno a dos", "Quique lo tenía", "El Madrid tocaba", "Mourinho: fácil", "El Alavés, en cambio",
    "Tener el balón no", "Así lo entrenamos", "¿Tu equipo tiene"))
T_GOL = V.at("Ángel Pérez marca")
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

# ---------------- posiciones (x: -34..34; z: 0 portería del Madrid → 105 la del Alavés). El Madrid ataca hacia arriba.
ALA0 = {"agk": (0, 103), "ad1": (-20, 93), "ad2": (-7, 94), "ad3": (7, 94), "ad4": (20, 93),
        "am1": (-21, 81), "am2": (-7, 82), "am3": (7, 82), "am4": (21, 81), "Mariano": (-5, 68), "ast": (6, 66)}
RMA0 = {"Courtois": (0, 14), "rcb1": (-10, 47), "rcb2": (10, 47), "rlb": (-27, 64), "rrb": (27, 64), "rpv": (0, 58),
        "rm1": (-13, 72), "rm2": (13, 72), "rlw": (-29, 84), "rrw": (29, 84), "r9": (3, 78)}
def sh(d, dx=0, dz=0, only=None, **over):
    out = {k: ((v[0] + dx, v[1] + dz) if (only is None or k in only) else v) for k, v in d.items()}; out.update(over); return out
# el bloque bascula con el balón (sin abrirse por dentro)
ALA_R = sh(ALA0, 4, 0, None, Mariano=(-2, 68), ast=(9, 66))
ALA_L = sh(ALA0, -4, 0, None, Mariano=(-8, 68), ast=(3, 66))
RMA_R = sh(RMA0, rrw=(30, 86), rm2=(16, 74))
# la contra del 0-2 (recreación): el Madrid arriba, Mariano filtra entre centrales y Ángel Pérez se va solo
APZ = "Ángel Pérez"
ALA_C = sh(ALA0, Mariano=(-4, 60), am4=(18, 70))
ALA0[APZ] = ALA0.pop("am4"); ALA_R[APZ] = ALA_R.pop("am4"); ALA_L[APZ] = ALA_L.pop("am4"); ALA_C[APZ] = ALA_C.pop("am4")
ALA_C2 = sh(ALA_C, **{APZ: (5, 30)}, Mariano=(-4, 58))
RMA_C = sh(RMA0, rcb1=(-9, 50), rcb2=(9, 50))
RMA_C2 = sh(RMA_C, rcb1=(-6, 40), rcb2=(9, 38), Courtois=(1, 16))
# la clave: dos pisan el área
RMA_IN = sh(RMA0, r9=(0, 98), rrw=(13, 98), rm2=(14, 80))
F = [
    (0.0,            ALA0, RMA0),
    (T_GIRA,         ALA0, RMA0),
    (T_GIRA + 1.4,   ALA_R, RMA_R),
    (T_GIRA + 2.8,   ALA_L, RMA0),
    (T_MOU,          ALA_L, RMA0),
    (T_DIR,          ALA_C, RMA_C),
    (T_DIR + 1.4,    ALA_C, RMA_C),
    (T_DIR + 3.0,    ALA_C2, RMA_C2),
    (T_CLAVE,        ALA_C2, RMA_C2),
    (T_CLAVE + .9,   ALA0, RMA0),
    (T_CLAVE + 1.5,  ALA0, RMA0),
    (T_CLAVE + 3.0,  ALA0, RMA_IN),
    (T_TAREA,        ALA0, RMA_IN),
]
BALL = [(0.0, "rcb2"), (T_GIRA, "rcb2"), (T_GIRA + .6, "rrb"), (T_GIRA + 1.4, "rrw"), (T_GIRA + 2.1, "rpv"), (T_GIRA + 2.9, "rlb"),
        (T_MOU, "rlb"), (T_MOU + .9, "rlw"), (T_DIR, "rlw"), (T_DIR + .5, "Mariano"), (T_DIR + 1.4, "Mariano"), (T_DIR + 2.4, APZ),
        (T_CLAVE, APZ), (T_CLAVE + .9, "rm1"), (T_CLAVE + 3.0, "rm1"), (T_CLAVE + 3.6, "r9"), (T_TAREA, "r9")]
BLOCK = {"am1", "am2", "am3", APZ, "ad2", "ad3"}
CIRC = {"rcb2", "rrb", "rrw", "rpv", "rlb", "rlw"}
COLOR = [(0.0, T_TAPA, None),                                           # gancho y contexto: los 22
         (T_TAPA, T_GIRA, BLOCK),                                       # el bloque del Alavés, junto
         (T_GIRA, T_DIR, CIRC),                                         # el Madrid la mueve por fuera
         (T_DIR, T_CLAVE, {"Mariano", APZ, "rcb1", "rcb2", "Courtois"}),  # la contra del segundo
         (T_CLAVE, T_TAREA, {"r9", "rrw", "rm1", "ad2", "ad3"})]          # dos pisan el área
NAMES = [(T_DIR + .3, T_CLAVE, {"Mariano", APZ})]
AREA = [(-20.16, 88.5), (20.16, 88.5), (20.16, 105), (-20.16, 105)]
CAMK = [
    (0.0,            dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),    # gancho: los 22, el Madrid encima
    (T_TAPA - .2,    dict(el=64, d=120, tx=0, tz=66, az=0, cy=760)),
    (T_TAPA + 1.0,   dict(el=66, d=104, tx=0, tz=84, az=0, cy=860)),    # el bloque y el área
    (T_DIR - .2,     dict(el=66, d=104, tx=0, tz=84, az=0, cy=860)),
    (T_DIR + 1.2,    dict(el=50, d=112, tx=0, tz=42, az=10, cy=840)),  # el único momento en 3D: la contra
    (T_CLAVE,        dict(el=52, d=112, tx=0, tz=40, az=12, cy=840)),
    (T_CLAVE + 1.2,  dict(el=66, d=104, tx=0, tz=84, az=0, cy=860)),
    (T_TAREA,        dict(el=66, d=104, tx=0, tz=84, az=0, cy=860)),
]

def track(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1: return lerp2(a, b, ease((t - t0) / max(1e-6, t1 - t0)))
    return keys[-1][1]
def pos(n, t):
    side = 1 if n in ALA0 else 2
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
    if T_TAPA + .8 <= t < T_GIRA:                                       # el bloque, junto y cerrado por dentro
        a = ease((t - T_TAPA - .8) / .4) * (1 - ease((t - T_GIRA + .3) / .3))
        C.zone(b, cam, [(-25, 77), (25, 77), (25, 97), (-25, 97)], YEL, a, fill=40)
    if T_GIRA <= t < T_GIRA + 3.6:                                      # circula por fuera: un pase cada vez
        for (t0, h0), (t1, h1) in zip(BALL[1:6], BALL[2:7]):
            if t0 <= t < t1 + .4: C.passline(b, cam, pos(h0, t0), pos(h1, t1), t, t0, t1 - t0, YEL, 1.0, .2)
    if T_GIRA + 3.6 <= t < T_DIR:                                       # el área, vacía
        a = ease((t - T_GIRA - 3.6) / .4) * (1 - ease((t - T_DIR + .3) / .3))
        C.zone(b, cam, AREA, RED, a, fill=45)
    if T_DIR + 1.4 <= t < T_CLAVE:                                      # el pase entre centrales
        C.passline(b, cam, ALA_C["Mariano"], ALA_C2[APZ], t, T_DIR + 1.4, 1.0, YEL, 1.0, 1.6)
    if T_CLAVE + 2.6 <= t < T_TAREA:                                    # ahora sí: dos dentro
        a = ease((t - T_CLAVE - 2.6) / .4)
        C.zone(b, cam, AREA, YEL, a, fill=50)
    people = [(n, ALA) for n in ALA0] + [(n, RMA) for n in RMA0]
    names = set().union(*[s for t0, t1, s in NAMES if t0 <= t < t1])
    for n, col in sorted(people, key=lambda p: -cam.P(*pos(p[0], t))[2]):
        x, z = pos(n, t); on = colored(n, t)
        dim = .25 if (T_CTX < t < T_TAREA and cam.P(x, z)[1] < 420 * C.SS) else 1.0   # bajo la pregunta fija, casi apagados
        C.player(b, cam, x, z, col if on else GREY, None, n if n in names else None, (1.0 if on else .55) * dim, 0.0, col == ALA, 1.0 if n in names else 0.0)
    if T_TAPA + 1.2 <= t < T_GIRA:
        C.tag3d(b, cam, 0, 99, "SIN ESPACIOS", YEL, ease((t - T_TAPA - 1.2) / .3) * (1 - ease((t - T_GIRA + .3) / .3)), fg=(16, 22, 40))
    if T_GIRA + 3.9 <= t < T_DIR:
        C.tag3d(b, cam, 0, 99, "ÁREA SIN OCUPAR", RED, ease((t - T_GIRA - 3.9) / .3) * (1 - ease((t - T_DIR + .3) / .3)))
    if T_CLAVE + 3.0 <= t < T_TAREA:
        C.tag3d(b, cam, 0, 101, "2 DENTRO", YEL, ease((t - T_CLAVE - 3.0) / .3), fg=(16, 22, 40))
    bx, bz = ball(t)
    if t < T_TAREA: C.ballp(b, cam, bx, bz)
    b.alpha_composite(VIG)
    C.bigtitle(b, t, T_CTX + .2, "Más balón…", "y perdió el Madrid")
    C.question_top(b, t, T_CTX + .2, "¿Cómo pierde el Madrid", "teniendo el balón?", "REAL MADRID 1-2 ALAVÉS · LALIGA")
    if T_CTX + .2 < t < T_TAREA: C.rec_tag(b, y=470)
    if t < T_TAREA: C.caption(b, t, SUBS)
    C.drillboard_area(b, t, T_TAREA, END, "ANTES DE LOS 90 · ASÍ SE ENTRENA", "Ocupar el área",
                      ["*7 contra 7* + porteros, *medio campo*", "Gol solo con *2 dentro* en el pase final", "Roba la defensa: *máx. 3 pases* y tiro"], RMA, ALA)
    if t >= END: C.endcard(b, t - END, "¿Tu equipo tiene el balón", "o pisa el área?", "Te leo en comentarios")
    return finish(b.convert("RGB"))

def compose(t): return scene(t)

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[T_TAREA - .2, END - .1], hits=[T_GOL + .4])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "443-mixkit.mp3"))
        C.encode(compose, TOTAL, out, music, sfx, gain=-14 if V.wav else -8, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
