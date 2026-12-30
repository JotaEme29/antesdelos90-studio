"""Vídeo LARGO n.º 4 (horizontal 16:9, voz clonada) · «El 4-2-3-1 explicado por un entrenador: cada posición, cómo ataca
y cómo defiende». Seis partes: el dibujo y cada posición, ataque (salida, creación, finalización y vigilancias), transición
ataque-defensa, defensa (el 4-2-3-1 pasa a 4-4-2 / 4-4-1-1), transición defensa-ataque y ventajas y riesgos, con «qué mirar».
Sin tareas, sin «en la tele», sin nombres ni datos (como los largos n.º 1–3). Texto en texto.txt.
Pizarra: nuestro equipo en 4-2-3-1 (azul, ataca hacia z = 105) contra un rival en 4-3-3 (gris); solo en color los que nombra
la voz, una flecha cada vez. Base: queue/2026-12-26-largo-03-fases/render.py. Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 ...]"""
import sys, os, re
os.environ.setdefault("FORMATO", "16:9")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image, ImageDraw
from flat import W, H, W2, H2, SS, BG, YEL, WHT, NAVY, font, ease, back, lerp2, finish, _mark
import cine as C
assert W > H, "este vídeo es horizontal: FORMATO=16:9"
ROOT = os.path.join(HERE, "..", "..")
BLUE = (40, 90, 200); GREY = C.GREY; RED = (240, 56, 56); GREEN = (60, 190, 110)

# ---------------------------------------------------------------- GUION (texto.txt): una línea = un párrafo de voz
CAPS = ["intro", "c1", "c2", "c3", "c4", "c5", "c6", "end"]
NCH = 6
TITLES = {"c1": "EL DIBUJO Y CADA POSICIÓN", "c2": "ATAQUE", "c3": "TRANSICIÓN ATAQUE-DEFENSA", "c4": "DEFENSA",
          "c5": "TRANSICIÓN DEFENSA-ATAQUE", "c6": "VENTAJAS Y RIESGOS"}
ACT = {"INTRO": "intro", "TITULO": "who", "EST": "est", "ROL": "rol", "SAL": "sal", "CRE": "cre", "FIN": "fin", "VIG": "vig",
       "PRIN": "pri", "BLO": "blo", "DEC": "dec", "ERR": "err", "VEN": "ven", "RIE": "rie", "MIRA": "mira", "CIERRE": "end"}
LINES, ci = [], 0
for ln in open(os.path.join(HERE, "texto.txt"), encoding="utf-8"):
    if "|" not in ln or ln.startswith("#"): continue
    tag, txt = ln.split("|", 1); a = ACT[tag.strip()]
    if a == "who": ci += 1
    LINES.append(("end" if a == "end" else CAPS[ci], a, txt.strip()))
SENT = [(c, a, f) for c, a, txt in LINES for f in re.split(r"(?<=[.?!])\s+", txt)]
SCRIPT = [f for _, _, f in SENT]
V = C.voice_clock(SCRIPT)
STARTS, k = [], 0
for s_ in SCRIPT:
    STARTS.append(V.OFF + V.T[k][0]); k += len(s_.split())
BEATS = [[STARTS[i], None, c, a, f] for i, (c, a, f) in enumerate(SENT)]
for j in range(len(BEATS)): BEATS[j][1] = BEATS[j + 1][0] if j + 1 < len(BEATS) else V.OFF + V.dur + .4
CAPT = {}
for b in BEATS: CAPT.setdefault(b[2], [b[0], b[1]])[1] = b[1]
END = BEATS[-1][1]; TOTAL = END + 6.0
def shown(s): return s
# subtítulos: los sistemas se dicen en letra («cuatro dos tres uno») y se ven en cifras («4-2-3-1»)
NUMS = [(("cuatro", "dos", "tres", "uno"), "4-2-3-1"), (("cuatro", "cuatro", "uno", "uno"), "4-4-1-1"), (("cuatro", "cuatro", "dos"), "4-4-2")]
def _merge(ws):
    out, i = [], 0
    def nk(w): return w.lower().strip(".,:;?!¿¡")
    while i < len(ws):
        for pat, rep in NUMS:
            if tuple(nk(w[2]) for w in ws[i:i + len(pat)]) == pat:
                last = ws[i + len(pat) - 1]; tail = "".join(ch for ch in last[2] if ch in ".,:;?!")
                head = "¿" if ws[i][2].startswith("¿") else ""
                out.append((ws[i][0], last[1], head + rep + tail)); i += len(pat); break
        else:
            out.append(ws[i]); i += 1
    return out
WORDS = _merge([(V.OFF + V.T[i][0], V.OFF + V.T[i][1], w) for i, w in enumerate(V.sw)])
KEYS = ["4-2-3-1", "4-2-3-1:", "4-4-2.", "4-4-2", "4-4-1-1,", "ataque.", "defensa.", "ataque-defensa,", "defensa-ataque,", "transición",
        "portero.", "centrales.", "laterales.", "mediocentros,", "pivote.", "pivote,", "mediapunta.", "mediapunta,", "extremos.", "centro.",
        "salida.", "creación.", "finalización.", "líneas.", "líneas,", "seis:", "seis", "compensan.", "error", "ventajas.", "riesgos.",
        "espalda", "anchura", "tres.", "inferioridad.", "prisa."]

# ---------------------------------------------------------------- nuestro 4-2-3-1 y el rival (4-3-3)
# z = profundidad (0 nuestra portería, 105 la rival); x = ancho (-34..34)
B = dict(gk=(0, 5), lb=(-26, 26), cb1=(-9, 22), cb2=(9, 22), rb=(26, 26), mc1=(-7, 40), mc2=(7, 40), lw=(-25, 62), mp=(0, 62), rw=(25, 62), st=(0, 78))
ALL = set(B) - {"gk"}
RIVB = [(0, 100), (-8, 88), (8, 88), (25, 84), (-25, 84), (0, 76), (-13, 68), (13, 68), (-24, 56), (24, 56), (0, 52)]
def high(dz=10): return {n: (x, z + dz) if n != "gk" else (x, z) for n, (x, z) in B.items()}
def shift(d, dx, keep=("gk",)): return {n: ((x + dx) if n not in keep else x, z) for n, (x, z) in d.items()}
HI = high()
D = dict(gk=(0, 8), lb=(-26, 28), cb1=(-9, 26), cb2=(9, 26), rb=(26, 28), mc1=(-8, 40), mc2=(8, 40), lw=(-24, 43), rw=(24, 43), mp=(-4, 56), st=(4, 58))   # 4-4-2 sin balón
D4411 = D | dict(mp=(0, 50), st=(0, 60))
def Z(x0, x1, z0, z1): return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
ERR, VENT, RIES, TAPA = ("ERROR TÍPICO", RED), ("VENTAJAS", GREEN), ("RIESGOS", RED), ("ASÍ SE TAPA", GREEN)
PR = {10: (-6, 30), 9: (6, 30)}                                   # sus dos de arriba presionan nuestra salida

# PLAN[(capítulo, acto)] = (base, [paso por frase]); paso = dict(p=movimientos, hl=en color, ar=flecha (de, a), zone, zc,
#   shape=rótulo blanco, pill=(texto, color), panel=(título, líneas), riv=desplazamiento del rival, rp={i: (x, z)},
#   ball=(x, z), lines=líneas del dibujo, ring=casilla). Si hay más frases que pasos, se mantiene el último.
PLAN = {
 # ------------------------------------------------ 1. el dibujo y cada posición
 ("c1", "est"): (B, [dict(hl=ALL, lines=True, shape="4-2-3-1"), dict(hl=ALL, lines=True, shape="4 · 2 · 3 · 1"),
                     dict(hl=ALL), dict(p=D, hl=ALL, riv=-14, shape="LAS IDEAS DECIDEN")]),
 ("c1", "rol"): (B, [dict(p=B, hl={"gk"}, ring="gk"), dict(hl={"gk"}, zone=Z(-30, 30, 8, 22), zc=YEL, ball=(0, 6)),
                     dict(hl={"cb1", "cb2"}, ball=None), dict(hl={"cb1", "cb2"}, zone=Z(-16, 16, 6, 32), zc=YEL),
                     dict(p=dict(cb1=(-18, 12), cb2=(18, 12)), hl={"cb1", "cb2", "mc1"}, ar=((-18, 12), (-7, 38)), ball=(-18, 12)),
                     dict(p=B, hl={"lb", "rb"}, ball=None),
                     dict(p=dict(lw=(-15, 68), lb=(-31, 54)), hl={"lb", "lw"}, ar=((-26, 28), (-31, 52))),
                     dict(p=dict(rb=(20, 22)), hl={"lb", "rb"}, ar=((26, 26), (21, 23))),
                     dict(p=B, hl={"mc1", "mc2"}, zone=Z(-13, 13, 34, 46), zc=YEL), dict(hl={"mc1", "mc2"}),
                     dict(p=dict(mc2=(7, 56)), hl={"mc1", "mc2"}, ar=((7, 41), (7, 55)), ring="mc1"),
                     dict(p=B, hl={"mp"}, ring="mp"),
                     dict(p=dict(mp=(-6, 79)), hl={"mp"}, ar=((0, 63), (-6, 78)), zone=Z(-14, 2, 74, 84), zc=YEL),
                     dict(hl={"mp", "st"}, ar=((-6, 79), (-3, 96)), ball=(-6, 79)),
                     dict(p=B, hl={"lw", "rw"}, ball=None),
                     dict(p=dict(lw=(-32, 74), rw=(15, 76)), hl={"lw", "rw"}, ar=((25, 63), (16, 75))),
                     dict(p=dict(rb=(31, 64)), hl={"rw", "rb"}, ar=((26, 27), (31, 62))),
                     dict(hl={"rw", "rb", "lw", "lb"}, shape="SE COMPENSAN"),
                     dict(p=B, hl={"st"}, ring="st"),
                     dict(hl={"st"}, ar=((0, 79), (0, 93)), rp={1: (-6, 90), 2: (6, 90)})]),
 # ------------------------------------------------ 2. ataque
 ("c2", "sal"): (B, [dict(hl={"gk", "cb1", "cb2", "mc1", "mc2"}, ball=(0, 6), rp=PR),
                     dict(p=dict(cb1=(-19, 10), cb2=(19, 10)), hl={"gk", "cb1", "cb2"}, ar=((-9, 22), (-18, 11))),
                     dict(p=dict(mc1=(-4, 27)), hl={"mc1"}, ar=((-7, 39), (-4, 28))),
                     dict(p=dict(mc1=(0, 12), lb=(-30, 46), rb=(30, 46)), hl={"mc1", "lb", "rb", "cb1", "cb2"}, ar=((-4, 26), (0, 13))),
                     dict(hl={"mc1", "cb1", "cb2"}, shape="UNO MÁS"), dict(hl={"mc1", "cb1", "cb2"}, shape="UNO MÁS"),
                     dict(hl={"gk", "st", "mp"}, ar=((0, 6), (0, 76)), ball=(0, 77), rp={10: (-16, 14), 9: (16, 14), 7: (0, 24)})]),
 ("c2", "cre"): (HI, [dict(hl={"mc1", "mc2", "mp"}, ball=(-7, 50)),
                      dict(p=dict(mp=(2, 79)), hl={"mp"}, ar=((0, 73), (2, 78)), zone=Z(-8, 12, 74, 84), zc=YEL),
                      dict(hl={"mc1", "mc2", "mp"}, rp={6: (-8, 56), 7: (8, 56)}, zone=Z(-14, 14, 62, 80), zc=YEL),
                      dict(p=dict(lw=(-16, 82), lb=(-31, 70)), hl={"lw", "lb"}, ar=((-26, 38), (-31, 68)), rp={6: (-8, 56), 7: (8, 56)}),
                      dict(hl={"lw", "lb"}, shape="¿DENTRO O FUERA?", rp={6: (-8, 56), 7: (8, 56), 4: (-22, 82)})]),
 ("c2", "fin"): (HI | dict(lb=(-31, 70)), [dict(p=dict(rw=(31, 95)), hl={"rw"}, ball=(31, 95)),
                      dict(p=dict(st=(4, 99), lw=(-7, 99), mp=(0, 93)), hl={"rw", "st", "lw", "mp"}),
                      dict(p=dict(mc2=(4, 84)), hl={"mc2"}, ar=((7, 51), (4, 83))),
                      dict(p=dict(lb=(-30, 82)), hl={"st", "mp", "lw", "rw", "lb", "mc2"}, shape="ATACA CON 6")]),
 ("c2", "vig"): (HI, [dict(p=dict(rb=(20, 34)), hl={"cb1", "cb2", "mc1", "rb"}, zone=Z(-18, 24, 26, 56), zc=YEL), dict(hl={"cb1", "cb2", "mc1", "rb"}, ring="mc1")]),
 # ------------------------------------------------ 3. transición ataque-defensa
 ("c3", "pri"): (HI, [dict(p=dict(lw=(-21, 78)), hl={"lw"}, ar=((-25, 72), (-22, 77)), ball=(-24, 82), rp={4: (-24, 82)}),
                      dict(hl={"lw"}, shape="SIN TIEMPO, SIN PASE ADELANTE"),
                      dict(p=dict(mp=(-13, 76), lb=(-28, 68)), hl={"lw", "mp", "lb"}, ar=((0, 72), (-12, 75))),
                      dict(hl={"mc1"}, zone=Z(-12, 6, 42, 58), zc=YEL, ring="mc1"),
                      dict(p=dict(rw=(12, 62)), hl={"rw"}, ar=((25, 72), (13, 63)), zone=Z(-8, 18, 54, 70), zc=YEL),
                      dict(p=dict(cb1=(-9, 24), cb2=(9, 24)), hl={"cb1", "cb2", "rb"}, ar=((-9, 32), (-9, 25)), rp={4: (-22, 60)}, ball=(-22, 60))]),
 ("c3", "err"): (HI, [dict(p=dict(mc1=(-7, 66), mc2=(7, 66)), hl={"mc1", "mc2"}, pill=ERR, ar=((-7, 51), (-7, 65)), ball=(-24, 82), rp={4: (-24, 82)}),
                      dict(hl={"cb1", "cb2"}, pill=ERR, zone=Z(-20, 20, 36, 58), zc=RED, ar=((-24, 82), (0, 46)), ball=(0, 46), rp={10: (0, 46)})]),
 # ------------------------------------------------ 4. defensa
 ("c4", "blo"): (B, [dict(hl=ALL, riv=-14, ball=(-8, 74)),
                     dict(p=D, hl={"lw", "rw", "mp", "st"}, ar=((0, 62), (-4, 56)), shape="4-4-2", lines=True),
                     dict(p=D4411, hl={"mp", "st"}, shape="4-4-1-1", lines=True)]),
 ("c4", "pri"): (D, [dict(hl={"mp", "st"}, zone=Z(-5, 5, 59, 65), zc=YEL, riv=-14, ball=(-8, 74)),
                     dict(p=dict(lw=(-24, 63)), hl={"lw"}, ar=((-24, 44), (-24, 62)), ball=(-25, 70)),
                     dict(p=shift(D, -6) | dict(lw=(-24, 63)), hl={"lb", "cb1", "cb2", "rb", "mc1", "mc2"}, lines=True),
                     dict(p=dict(rw=(10, 43)), hl={"rw"}, ar=((18, 43), (11, 43))),
                     dict(hl={"lb", "cb1", "cb2", "rb", "mc1", "mc2", "rw"}, lines=True, zone=Z(-30, 14, 30, 42), zc=YEL)]),
 ("c4", "err"): (D, [dict(p=dict(lw=(-24, 63)), hl={"lw", "lb"}, pill=ERR, riv=-14, rp={4: (-30, 46), 8: (-24, 38)}, ball=(-30, 46)),
                     dict(hl={"lb"}, pill=ERR, zone=Z(-34, -16, 20, 50), zc=RED, ar=((-30, 46), (-29, 22)), ball=(-29, 22))]),
 # ------------------------------------------------ 5. transición defensa-ataque
 ("c5", "pri"): (D, [dict(hl={"lw", "rw", "st"}, ball=(-8, 41), ring="mc1", riv=-14),
                     dict(hl={"mc1", "mp", "st"}, ar=((-8, 41), (-4, 55))),
                     dict(p=dict(lw=(-24, 72), rw=(24, 72)), hl={"lw", "rw"}, ar=((24, 44), (24, 70)), ball=(-4, 56))]),
 ("c5", "dec"): (D, [dict(hl={"mc1"}, ring="mc1", shape="SIN VENTAJA: PAUSA", riv=-14, ball=(-8, 41)),
                     dict(p=B, hl={"mc1", "mc2", "cb1", "cb2"}, ar=((-7, 40), (7, 40)), ball=(7, 40), riv=0)]),
 # ------------------------------------------------ 6. ventajas y riesgos
 ("c6", "ven"): (B, [dict(hl={"mc1", "mc2"}, pill=VENT), dict(hl={"mc1", "mc2", "cb1", "cb2"}, zone=Z(-14, 14, 32, 46), zc=YEL, pill=VENT),
                     dict(p=dict(mp=(-4, 79)), hl={"mp"}, zone=Z(-12, 4, 74, 84), zc=YEL, pill=VENT),
                     dict(p=D, hl=ALL, lines=True, riv=-14, pill=VENT)]),
 ("c6", "rie"): (HI, [dict(hl=set(), pill=RIES), dict(hl={"st"}, zone=Z(-12, 12, 86, 100), zc=RED, pill=RIES, rp={1: (-4, 90), 2: (4, 90)}),
                      dict(hl={"st", "mp"}, pill=RIES, ar=((0, 89), (0, 60)), ball=(0, 60), rp={1: (-4, 90), 2: (4, 90)}),
                      dict(hl={"mc1", "mc2"}, pill=RIES, rp={5: (0, 58), 6: (-10, 54), 7: (10, 54)}, zone=Z(-16, 16, 46, 62), zc=RED),
                      dict(p=dict(mp=(0, 60)), hl={"mp", "mc1", "mc2"}, pill=TAPA, ar=((0, 72), (0, 61)), rp={5: (0, 58), 6: (-10, 54), 7: (10, 54)})]),
 ("c6", "mira"): (B, [dict(p=B, hl=ALL, lines=True, panel=("QUÉ MIRAR", ["¿El doble pivote sube a la vez?", "¿El mediapunta, entre líneas?", "¿Los extremos vuelven?"]))]),
}
PHB = {"c1": [("est", "DIBUJO"), ("rol", "POSICIONES")], "c2": [("sal", "SALIDA"), ("cre", "CREACIÓN"), ("fin", "FINALIZACIÓN"), ("vig", "VIGILANCIAS")],
       "c3": [("pri", "PRINCIPIOS"), ("err", "ERROR TÍPICO")], "c4": [("blo", "SIN BALÓN"), ("pri", "PRINCIPIOS"), ("err", "ERROR TÍPICO")],
       "c5": [("pri", "PRINCIPIOS"), ("dec", "¿RÁPIDO O PAUSA?")], "c6": [("ven", "VENTAJAS"), ("rie", "RIESGOS"), ("mira", "QUÉ MIRAR")]}

# intro y cierre
ATT6 = HI | dict(st=(2, 96), mp=(0, 86), lw=(-10, 94), rw=(30, 90), lb=(-30, 80), mc2=(5, 80))
INTRO_STEPS = [dict(base=ATT6, hl={"st", "mp", "lw", "rw", "lb", "mc2"}, ball=(30, 90), big=True),
               dict(base=D, hl=ALL, riv=-14, lines=True, ball=(-8, 74), big=True),
               dict(base=B, hl={"gk", "cb1", "cb2", "lb", "rb", "mc1", "mc2", "lw", "mp", "rw", "st"}, lines=True),
               dict(base=HI, hl={"mp", "st", "lw", "rw"}, ball=(0, 72)), dict(base=B, hl={"mc1", "mc2", "mp"}), dict(base=B, hl=set())]
END_STEPS = [dict(base=B, hl=ALL, lines=True), dict(base=HI, hl={"mp", "mc1", "mc2"}, ball=(0, 72)), dict(base=B, hl={"mc1", "mc2"}, ring="mc1"),
             dict(base=B, hl=set()), dict(base=B, hl=set())]

# ---------------------------------------------------------------- estado por frase: posiciones (por casilla), color, flecha…
KIDX = []
for i, b in enumerate(BEATS):
    KIDX.append(sum(1 for x in BEATS[:i] if x[2] == b[2] and x[3] == b[3]))
ST = []
INH = ("ball", "riv", "rp")
for i, b in enumerate(BEATS):
    cap, act, k = b[2], b[3], KIDX[i]
    if cap == "intro": s = dict(INTRO_STEPS[min(k, len(INTRO_STEPS) - 1)]); s["pos"] = dict(s.pop("base"))
    elif cap == "end": s = dict(END_STEPS[min(k, len(END_STEPS) - 1)]); s["pos"] = dict(s.pop("base"))
    elif act == "who": s = dict(pos=dict(B), hl=ALL)
    else:
        base, steps = PLAN[(cap, act)]
        st = steps[k] if k < len(steps) else {}
        prev = ST[i - 1]["pos"] if k > 0 else dict(base)
        s = dict(st); s["pos"] = dict(prev); s["pos"].update(st.get("p", {}))
        if k > 0:
            for key in INH:
                if key not in st and key in ST[i - 1]: s[key] = ST[i - 1][key]
        if k >= len(steps):
            for key in ("hl", "pill", "panel", "zone", "zc", "shape", "lines", "ring"):
                if key in ST[i - 1]: s[key] = ST[i - 1][key]
        s.setdefault("hl", set())
    if s.get("ball", 0) is None: s.pop("ball")
    s.setdefault("riv", 0); ST.append(s)
def slots(s): return list(B.keys())
def bidx(t):
    for i, b in enumerate(BEATS):
        if b[0] <= t < b[1]: return i
    return len(BEATS) - 1
def beat(t): return BEATS[bidx(t)]
def blue_xy(i, t):
    s = ST[i]; names = slots(s); p1 = [s["pos"][n] for n in names]
    if i == 0: return names, p1
    sp = ST[i - 1]; p0 = [sp["pos"][n] for n in names]
    u = ease((t - BEATS[i][0] - .1) / 1.6)
    return names, [lerp2(a, c, u) for a, c in zip(p0, p1)]
def riv_xy(i, t):
    def at(j):
        s = ST[j]; dz = s.get("riv", 0); out = [(x, z + dz) for x, z in RIVB]
        for kk, v in (s.get("rp") or {}).items(): out[kk] = v
        return out
    p1 = at(i); p0 = at(i - 1) if i else p1; u = ease((t - BEATS[i][0] - .1) / 1.6)
    return [lerp2(a, c, u) for a, c in zip(p0, p1)]

def fade(t, a, b, d=.35): return ease((t - a) / d) * (1 - ease((t - b + d) / d))
def cam_for(i):
    s = ST[i]; b = BEATS[i]; wide = dict(el=58, d=128, tx=0, tz=52.5, az=90, cy=505)
    if b[2] in ("intro", "end") or b[3] in ("who", "est", "mira", "blo") or s.get("lines") or s.get("panel"): return wide
    pts = [s["pos"][n] for n in s["hl"] if n in s["pos"]] or list(s["pos"].values())
    if s.get("zone"): pts = pts + s["zone"]
    zs = [z for _, z in pts]; xs = [x for x, _ in pts]
    spread = max(max(zs) - min(zs), (max(xs) - min(xs)) * 1.3)
    if spread > 50: return wide
    d = 114 if spread > 34 else 98
    return dict(el=60, d=d, tx=sum(xs) / len(xs) * .35, tz=min(70, max(35, (max(zs) + min(zs)) / 2)), az=90, cy=515)
CAMK = []
for i, b in enumerate(BEATS):
    c = cam_for(i)
    if not CAMK or c != CAMK[-1][1]: CAMK.append((b[0], CAMK[-1][1] if CAMK else c)); CAMK.append((b[0] + 1.6, c))

# ---------------------------------------------------------------- rótulos
def chip_top(b, t, t0, t1, num, title):
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(54, "Black"); fs = font(34, "Black"); x, y = 60 * SS, 60 * SS
    nt = f"{num}/{NCH}"; nw = d.textlength(nt, font=fs) + 40 * SS; tw = d.textlength(title, font=f)
    d.rounded_rectangle((x, y, x + nw, y + 84 * SS), radius=18 * SS, fill=(*YEL, int(255 * a)))
    d.text((x + nw / 2, y + 42 * SS), nt, font=fs, fill=(*NAVY, int(255 * a)), anchor="mm")
    d.rounded_rectangle((x + nw + 12 * SS, y, x + nw + 52 * SS + tw, y + 84 * SS), radius=18 * SS, fill=(10, 12, 16, int(225 * a)))
    d.text((x + nw + 32 * SS, y + 42 * SS), title, font=f, fill=(*WHT, int(255 * a)), anchor="lm")
def pill(b, t, t0, t1, txt, col, y=180):
    a = fade(t, t0, t1, .25)
    if a <= .02 or not txt: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(40, "Black"); tw = d.textlength(txt, font=f); x = 60 * SS
    d.rounded_rectangle((x, y * SS, x + tw + 60 * SS, (y + 70) * SS), radius=16 * SS, fill=(*col, int(240 * a)))
    d.text((x + 30 * SS, (y + 35) * SS), txt, font=f, fill=(*WHT, int(255 * a)), anchor="lm")
def shape_tag(b, t, t0, t1, txt, y=180):
    a = fade(t, t0 + .6, t1, .3)
    if a <= .02 or not txt: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(56, "Black"); tw = d.textlength(txt, font=f); x = 60 * SS
    d.rounded_rectangle((x, y * SS, x + tw + 60 * SS, (y + 84) * SS), radius=18 * SS, fill=(*WHT, int(240 * a)))
    d.text((x + 30 * SS, (y + 42) * SS), txt, font=f, fill=(*NAVY, int(255 * a)), anchor="lm")
def panel(b, t, t0, t1, kicker, lines, starts, y=170):
    """«QUÉ MIRAR» (Miguel, 25-12): compacto, pegado arriba a la derecha, y las preguntas van entrando una a una
    (starts = cuándo entra cada una), sin volver a pintarse todas en cada frase."""
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); fk, fl = font(28, "Black"), font(30, "Bold")
    w = max([d.textlength(kicker, font=fk)] + [d.textlength(ln, font=fl) for ln in lines]) + 70 * SS
    n = sum(1 for s0 in starts if t >= s0); x1 = W2 - 50 * SS; x0 = x1 - w; h = (70 + 48 * n) * SS
    dx = (1 - ease((t - t0) / .35)) * 60 * SS
    d.rounded_rectangle((x0 + dx, y * SS, x1 + dx, y * SS + h), radius=20 * SS, fill=(10, 12, 16, int(200 * a)))
    d.rectangle((x0 + dx, y * SS, x0 + dx + 8 * SS, y * SS + h), fill=(*YEL, int(255 * a)))
    d.text((x0 + dx + 32 * SS, (y + 36) * SS), kicker, font=fk, fill=(*YEL, int(255 * a)), anchor="lm")
    for j, (ln, s0) in enumerate(zip(lines, starts)):
        if t < s0: break
        k = ease((t - s0) / .3)
        d.text((x0 + dx + 32 * SS + (1 - k) * 30 * SS, (y + 84 + 48 * j) * SS), ln, font=fl, fill=(*WHT, int(255 * a * k)), anchor="lm")
def phase_bar(b, t, cap, act, t0, t1):
    a = fade(t, t0, t1, .3)
    if a <= .02 or cap not in PHB: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(24, "Black"); x = W2 - 60 * SS; y = 102 * SS
    for key, lab in reversed(PHB[cap]):
        tw = d.textlength(lab, font=f); on = key == act
        d.rounded_rectangle((x - tw - 32 * SS, y - 24 * SS, x, y + 24 * SS), radius=12 * SS, fill=(*(YEL if on else (22, 26, 32)), int((255 if on else 210) * a)))
        d.text((x - tw / 2 - 16 * SS, y), lab, font=f, fill=(*(NAVY if on else (170, 178, 186)), int(255 * a)), anchor="mm")
        x -= tw + 42 * SS
def big_center(b, t, t0, t1, l1, l2, y=470):
    a = fade(t, t0, t1, .4)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA")
    for j, (txt, col, sz) in enumerate(((l1, WHT, 118), (l2, YEL, 64))):
        f = font(sz, "Black"); yy = (y + (0 if j == 0 else 110)) * SS
        d.text((W2 / 2 + 5 * SS, yy + 6 * SS), txt, font=f, fill=(0, 0, 0, int(200 * a)), anchor="mm")
        d.text((W2 / 2, yy), txt, font=f, fill=(*col, int(255 * a)), anchor="mm")
def endcard(b, u):
    d = ImageDraw.Draw(b, "RGBA"); d.rectangle((0, 0, W2, H2), fill=(*BG, int(240 * ease(u / .35))))
    m = _mark(); k0 = back((u - .05) / .4)
    if m and k0 > .05:
        w = int(220 * SS * k0); h = int(w * m.height / m.width); mm = m.resize((w, h), Image.LANCZOS)
        b.paste(mm, (int(W2 / 2 - w / 2), int(250 * SS - h / 2)), mm)
    k = back((u - .1) / .4)
    if k > .05:
        d.text((W2 / 2, 470 * SS), "¿Doble pivote o un solo mediocentro?", font=font(76 * k, "Black"), fill=WHT, anchor="mm")
        d.text((W2 / 2, 570 * SS), "Te leo en comentarios", font=font(66 * k, "Black"), fill=YEL, anchor="mm")
    k2 = back((u - .35) / .4)
    if k2 > .05:
        w, h = 640 * SS * k2, 110 * SS * k2; d.rounded_rectangle((W2 / 2 - w / 2, 730 * SS - h / 2, W2 / 2 + w / 2, 730 * SS + h / 2), radius=h / 2, fill=YEL)
        d.text((W2 / 2, 730 * SS), "@antesdelos90", font=font(54 * k2, "Black"), fill=NAVY, anchor="mm")
    d.text((W2 / 2, 860 * SS), "El 4-2-3-1: dibujo · ataque · transiciones · defensa · ventajas y riesgos",
           font=font(34, "SemiBold"), fill=(200, 206, 212, int(255 * ease((u - .6) / .4))), anchor="mm")
def subs(t):
    i = bidx(t); b = BEATS[i]; words = b[4].split()
    if len(words) > 11:
        k0 = sum(len(x[4].split()) for x in BEATS[:i]); half = len(words) // 2
        cut = next((j + 1 for j in range(half - 2, min(len(words) - 2, half + 4)) if words[j][-1:] in ".,:;"), half)
        tm = V.OFF + V.T[k0 + cut][0]
        return [(b[0], tm, shown(" ".join(words[:cut]))), (tm, b[1], shown(" ".join(words[cut:])))]
    return [(b[0], b[1], shown(b[4]))]

VIG = None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    img = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(img, cam)
    i = bidx(t); b = BEATS[i]; s = ST[i]; cap, act = b[2], b[3]; t0, t1 = b[0], b[1]
    names, bxy = blue_xy(i, t); P = dict(zip(names, bxy))
    if s.get("zone"): C.zone(img, cam, s["zone"], s.get("zc", YEL), fade(t, t0 + .2, t1, .3), fill=50)
    if s.get("lines"):                                                       # las líneas del dibujo
        a = fade(t, t0 + .3, t1, .3)
        mid4 = abs(P["lw"][1] - P["mc1"][1]) < 9
        groups = (("lb", "cb1", "cb2", "rb"), ("lw", "mc1", "mc2", "rw"), ("mp", "st")) if mid4 else (("lb", "cb1", "cb2", "rb"), ("mc1", "mc2"), ("lw", "mp", "rw"))
        for grp in groups:
            if all(n in P for n in grp):
                pts = sorted((P[n] for n in grp), key=lambda p: p[0])
                for p, q in zip(pts, pts[1:]): C.link(img, cam, p, q, YEL, 1.0, a * .8)
    if s.get("tri"):
        a = fade(t, t0 + .5, t1, .3); tri = [P[n] for n in s["tri"]]
        for p, q in zip(tri, tri[1:] + tri[:1]): C.link(img, cam, p, q, YEL, 1.0, a)
    if s.get("ar"):
        p, q = s["ar"]; C.arrow(img, cam, p, q, YEL, ease((t - t0 - .3) / 1.6), fade(t, t0, t1))
    if s.get("ball"): C.ballp(img, cam, *s["ball"])
    hl = s["hl"]; rxy = riv_xy(i, t)
    people = [(n, BLUE, P[n]) for n in names] + [(f"r{j}", (200, 60, 60), p) for j, p in enumerate(rxy)]
    for n, col, (x, z) in sorted(people, key=lambda p: -cam.P(*p[2])[2]):
        on = n in hl
        # los nuestros que no cuentan, en azul apagado (se distingue el equipo); el rival, en gris
        C.player(img, cam, x, z, col if on else ((64, 92, 175) if col == BLUE else GREY), None, None, 1.0 if on else (.62 if col == BLUE else .5), 0.0, col == BLUE, 0.0)
    if s.get("ring") and s["ring"] in P:
        x, z = P[s["ring"]]; C.ring(img, cam, x, z, 3.0, YEL, fade(t, t0, t1) * .9)
    img.alpha_composite(VIG)
    if cap == "intro" and s.get("big"):                                     # gancho en grande desde el primer fotograma
        ib = [x for x in BEATS if x[2] == "intro"]
        big_center(img, t, -1, ib[1][1] - .1, "EL 4-2-3-1", "ataca con 6 · defiende en 4-4-2", y=150)
    if cap in TITLES:
        chip_top(img, t, CAPT[cap][0], CAPT[cap][1], CAPS.index(cap), TITLES[cap])
        if act != "who": phase_bar(img, t, cap, act, CAPT[cap][0] + .01, CAPT[cap][1])
    if s.get("shape"): shape_tag(img, t, t0, t1, s["shape"], y=(270 if s.get("pill") else 180) if cap in TITLES else 60)
    if s.get("pill"): pill(img, t, t0, t1, s["pill"][0], s["pill"][1])
    if s.get("panel") and act == "mira":                                      # todo el bloque «mira esto» con un solo panel
        blk = [x for x in BEATS if x[2] == cap and x[3] == "mira"]
        qs = [x[0] + .1 for x in blk if "?" in x[4]]
        panel(img, t, blk[0][0], blk[-1][1], s["panel"][0], s["panel"][1], qs)
    if t < END: C.caption_chunks(img, t, WORDS, KEYS, y=975, size=66, maxw=4)       # Miguel, 25-12: subtítulos como los de los Shorts
    if t >= END - .2: endcard(img, t - END + .2)
    return finish(img.convert("RGB"))

# música: base continua con dos temas de Mixkit enlazados (281 → 318 → …, fundidos de 4 s) hasta el final
BED = ["281-mixkit.mp3", "318-mixkit.mp3"]
def music_bed(path, total):
    import subprocess
    files, dur = [], 0.0
    while dur < total + 10:
        f = os.path.join(ROOT, "music", "mixkit", BED[len(files) % len(BED)]); files.append(f)
        dur += float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f])) - 4
    if len(files) == 1:                                                   # muestra corta: basta el primer tema
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", files[0], "-c:a", "aac", "-b:a", "192k", path], check=True)
        return path
    ins = sum((["-i", f] for f in files), []); fc, last = "", "[0:a]"
    for k in range(1, len(files)):
        fc += f"{last}[{k}:a]acrossfade=d=4:c1=tri:c2=tri[x{k}];"; last = f"[x{k}]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc.rstrip(";"), "-map", last, "-c:a", "aac", "-b:a", "192k", path], check=True)
    return path

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    elif "--times" in sys.argv:
        for b in BEATS: print(f"{b[0]:7.1f} {b[2]:5} {b[3]:5} {b[4][:70]}")
        print("TOTAL", round(TOTAL, 1), "palabras", sum(len(s.split()) for s in SCRIPT))
    else:
        tmax = float(os.environ.get("HASTA", "0")) or TOTAL                 # HASTA=90: muestra de los primeros 90 s
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, tmax, whooshes=[CAPT[c][0] - .2 for c in CAPS[1:] if CAPT[c][0] < tmax], hits=[])
        music = os.environ.get("MUSIC") or music_bed(out + ".music.m4a", tmax + 2)
        C.encode(lambda t: scene(t), tmax, out, music, sfx, gain=-15 if V.wav else -10, voice=V.wav)
        os.path.exists(out + ".music.m4a") and os.remove(out + ".music.m4a")
        os.path.exists(sfx) and os.remove(sfx)
