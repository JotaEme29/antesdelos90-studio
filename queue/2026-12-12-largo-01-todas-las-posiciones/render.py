"""Vídeo LARGO n.º 1 (horizontal 16:9, voz clonada) · «Todas las posiciones del fútbol explicadas por un entrenador».
Guía por capítulos (Miguel, 06-12; referencias: Historia Explicada y Pedro el Ingeniero): de cada posición, qué es, cómo se
reconoce en la tele, qué hace con balón y sin balón, un ejemplo famoso, cómo se entrena y qué debe saber un padre o un jugador.
Pizarra: un 4-3-3 azul que ataca hacia la derecha; en cada capítulo, solo en color el jugador del que se habla.
Los ejemplos de jugadores son solo nombres (no se dibujan jugadas reales: línea editorial del 09-12).
Contenido técnico: especialista en fútbol (encargo A, 09-12). Uso: python queue/<slug>/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os
os.environ.setdefault("FORMATO", "16:9")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "engine"))
from PIL import Image, ImageDraw
from flat import W, H, W2, H2, SS, BG, YEL, WHT, NAVY, font, ease, back, lerp2, finish, _mark
import cine as C
assert W > H, "este vídeo es horizontal: FORMATO=16:9"
ROOT = os.path.join(HERE, "..", "..")
BLUE = (40, 90, 200); RIV = (200, 60, 60); GREY = C.GREY; RED = (240, 56, 56)

# ---------------------------------------------------------------- GUION por capítulos: (frase, acción)
# acciones: intro · who (se presenta) · tv (cómo se reconoce) · att (con balón) · def (sin balón) · ej (ejemplo) · task · tip · end
CH = [
 ("intro", "", None, [
  ("¿Qué hace cada jugador en un campo de fútbol?", "intro"),
  ("Soy entrenador y te lo explico posición por posición.", "intro"),
  ("Qué hace con balón, qué hace sin él, un ejemplo famoso, cómo se entrena y qué debe saber un padre o un jugador.", "intro")]),
 ("gk", "EL PORTERO", "Manuel Neuer", [
  ("Uno. El portero.", "who"),
  ("Juega en su área y es el único que puede usar las manos, solo dentro de ella.", "who"),
  ("En la tele lo reconoces enseguida: otro color de camiseta y guantes.", "tv"),
  ("Con balón, se ofrece detrás de los centrales para dar un apoyo más.", "att"),
  ("Si nadie lo presiona, pase corto al compañero libre. Si lo presionan arriba y no hay pase seguro, juega largo.", "att2"),
  ("Sin balón, con su equipo arriba, se adelanta para cortar el balón a la espalda de la defensa.", "def"),
  ("En defensa, se coloca entre el balón y el centro de la portería, y ordena a su defensa.", "def2"),
  ("El ejemplo: Manuel Neuer, el portero que juega lejos de su área.", "ej"),
  ("Se entrena con portero y tres defensas contra dos delanteros: si salen jugando y cruzan la línea, punto.", "task"),
  ("Para el padre: un error del portero se ve más que el de cualquier otro. Juzga su colocación, no solo los goles.", "tip")]),
 ("cb", "EL CENTRAL", "Carles Puyol", [
  ("Dos. El central.", "who"),
  ("Juega en el centro de la defensa, delante del portero.", "who"),
  ("En la tele suele ser de los más altos y sube a rematar en los córners.", "tv"),
  ("Con balón, se abre y recibe perfilado. Si tiene espacio, conduce para atraer a un rival y da el pase al compañero libre.", "att"),
  ("Al perder, si el rival con balón está presionado, sale a anticipar. Si está libre, retrocede perfilado.", "def"),
  ("En defensa, si su compañero sale, él cubre el hueco.", "def2"),
  ("El ejemplo: Carles Puyol, el capitán del Barça.", "ej"),
  ("Se entrena con dos centrales y portero contra dos delanteros y un tercero que llega: si uno sale, el otro cubre.", "task"),
  ("Para el padre: un central se mide por los ataques que no llegan a la portería, no por sus despejes.", "tip")]),
 ("lb", "EL LATERAL", "Roberto Carlos", [
  ("Tres. El lateral, y su primo, el carrilero.", "who"),
  ("El lateral juega en la banda de una defensa de cuatro. El carrilero ocupa toda la banda cuando hay tres centrales.", "who"),
  ("En la tele lo ves salir desde atrás y aparecer arriba, al lado del extremo.", "tv"),
  ("Con balón, si el extremo va por dentro, el lateral da amplitud. Si el extremo está abierto, el lateral puede ir por dentro.", "att"),
  ("Al perder, vuelve a cerrar su banda. En defensa, sale al extremo y lo lleva hacia fuera.", "def"),
  ("El ejemplo: Roberto Carlos, en el Real Madrid.", "ej"),
  ("Se entrena en la banda, lateral y extremo contra lateral y extremo, terminando en centro al área.", "task"),
  ("Para el jugador: cada subida obliga a volver. Elige bien cuándo subir.", "tip")]),
 ("piv", "EL PIVOTE", "Sergio Busquets", [
  ("Cuatro. El pivote.", "who"),
  ("Es el mediocentro más retrasado, delante de los centrales.", "who"),
  ("En la tele muchos balones pasan por él.", "tv"),
  ("Con balón, se ofrece cerca de los centrales y mira antes de recibir, para jugar a un toque o girarse.", "att"),
  ("Cuando su equipo ataca, se queda detrás del balón para equilibrar.", "att2"),
  ("Al perder, cierra el pase por el centro. En defensa, protege el espacio delante de los centrales.", "def"),
  ("El ejemplo: Sergio Busquets, en el Barça de Guardiola.", "ej"),
  ("Se entrena en un rondo de cuatro más el pivote contra tres: punto si recibe, se gira y cambia de lado.", "task"),
  ("Para el padre: su trabajo casi no se ve en el marcador. Mira los pases que hacen avanzar al equipo.", "tip")]),
 ("il", "EL INTERIOR", "Xavi Hernández", [
  ("Cinco. El interior.", "who"),
  ("Juega a un lado del pivote, en un medio campo de tres.", "who"),
  ("En la tele aparece entre las líneas rivales y llega al área desde atrás.", "tv"),
  ("Con balón, recibe entre líneas para girarse y ataca el espacio entre el lateral y el central rivales.", "att"),
  ("Al perder cerca del balón, presiona al instante. En defensa, sale al mediocentro rival y vuelve a cerrar por dentro.", "def"),
  ("El ejemplo: Xavi Hernández, en el Barça.", "ej"),
  ("Se entrena con seis contra seis y dos comodines: punto si el interior recibe entre líneas y avanza.", "task"),
  ("Para el jugador: es un puesto de ida y vuelta. Vale tanto lo que llega arriba como lo que vuelve.", "tip")]),
 ("mp", "EL MEDIAPUNTA", "Juan Román Riquelme", [
  ("Seis. El mediapunta, el enganche.", "who"),
  ("Juega detrás del delantero, entre el medio campo y la defensa del rival.", "who"),
  ("En la tele recibe cerca del área, rodeado de rivales, y da el último pase.", "tv"),
  ("Con balón, busca el hueco entre líneas, recibe perfilado y da el último pase o dispara.", "att"),
  ("Al perder, presiona y tapa el pase atrás del rival. En defensa, vigila al pivote rival.", "def"),
  ("El ejemplo: Juan Román Riquelme, en Boca.", "ej"),
  ("Se entrena con cuatro contra cuatro y una zona central donde solo entra él: el gol vale doble si el pase sale de sus pies.", "task"),
  ("Para el padre: no se le mide solo por sus goles, sino por las veces que deja solo a un compañero.", "tip")]),
 ("wr", "EL EXTREMO", "Arjen Robben", [
  ("Siete. El extremo.", "who"),
  ("Juega en la línea de ataque, pegado a la banda o por dentro.", "who"),
  ("En la tele es el que encara uno contra uno.", "tv"),
  ("Con balón, desborda y centra, o se va hacia dentro y dispara. Abierto o por dentro, según lo que haga su lateral.", "att"),
  ("Al perder, presiona tapando el pase hacia dentro. En defensa, ayuda a su lateral.", "def"),
  ("El ejemplo: Arjen Robben, zurdo en la banda derecha del Bayern.", "ej"),
  ("Se entrena con uno contra uno en un pasillo de banda que termina en remate.", "task"),
  ("Para el padre: encarando va a perder muchos balones. Es parte del puesto. Lo importante es que lo vuelva a intentar.", "tip")]),
 ("cf", "EL DELANTERO CENTRO", "Hugo Sánchez", [
  ("Ocho. El delantero centro.", "who"),
  ("Es el más adelantado, en el centro del ataque.", "who"),
  ("En la tele pelea con los centrales y está en el área cuando llega el centro.", "tv"),
  ("En ataque, fija a los centrales y ataca su espalda. De espaldas, descarga para un compañero.", "att"),
  ("Sin balón, es el primero en defender: presiona al central y lo lleva hacia una banda.", "def"),
  ("El ejemplo: Hugo Sánchez, en el Real Madrid.", "ej"),
  ("Y una variante: el falso nueve, que baja al medio campo y deja un hueco para los que llegan. Messi con Guardiola.", "f9"),
  ("Se entrena con centros, dos delanteros contra dos centrales: uno ataca el primer palo y el otro el segundo.", "task"),
  ("Para el jugador: un nueve también se mide por su presión.", "tip")]),
 ("end", "DE POSICIONES A FUNCIONES", None, [
  ("El sistema es solo el dibujo de salida.", "end"),
  ("Lo que decide el partido es lo que hace cada uno en cada fase.", "end"),
  ("Las posiciones se compensan: si el extremo va por dentro, el lateral da amplitud; si el nueve baja, alguien ataca su hueco.", "comp"),
  ("Si empezaras un equipo desde cero, ¿a quién eliges primero: un gran portero o un gran nueve?", "preg"),
  ("Te leo en comentarios.", "preg")]),
]
TASKS = {  # texto del panel «Así se entrena» (propuesta de entrenador)
 "gk": ["Portero + 3 defensas contra 2 delanteros", "30 x 40 m", "Salen jugando y cruzan la línea: punto", "Si roban, rematan a portería"],
 "cb": ["2 centrales + portero contra 2 delanteros", "y un tercero que llega desde el medio", "Si uno sale, el otro cubre", "Se corrige el perfil y la distancia"],
 "lb": ["En la banda: lateral y extremo", "contra lateral y extremo", "Termina en centro al área", "Si el extremo va dentro, el lateral da amplitud"],
 "piv": ["Rondo de 4 + pivote contra 3", "20 x 20 m, el pivote juega dentro", "Punto si recibe, se gira", "y cambia el balón de lado"],
 "il": ["6 contra 6 + 2 comodines", "40 x 30 m", "Punto si el interior recibe", "entre líneas y avanza"],
 "mp": ["4 contra 4 en 35 x 30 m", "Zona central: solo entra el mediapunta", "Gol doble si el último pase", "sale de sus pies"],
 "wr": ["1 contra 1 en un pasillo de banda", "15 m de ancho, termina en remate", "Si le cierran fuera, va por dentro", "y al revés"],
 "cf": ["Centros: 2 delanteros", "contra 2 centrales y portero", "Uno ataca el primer palo", "y el otro el segundo"],
}
TIPS = {"gk": ("PARA EL PADRE", "Juzga su colocación, no solo los goles"), "cb": ("PARA EL PADRE", "Cuenta los ataques que no llegan"),
        "lb": ("PARA EL JUGADOR", "Cada subida obliga a volver: elige cuándo"), "piv": ("PARA EL PADRE", "Mira los pases que hacen avanzar"),
        "il": ("PARA EL JUGADOR", "Vale lo que llega y lo que vuelve"), "mp": ("PARA EL PADRE", "Cuenta cuántas veces deja solo a otro"),
        "wr": ("PARA EL PADRE", "Perder balones encarando es parte del puesto"), "cf": ("PARA EL JUGADOR", "Un 9 también se mide por su presión")}
TV = {"gk": "OTRO COLOR Y GUANTES", "cb": "ALTO · REMATA CÓRNERS", "lb": "SALE DESDE ATRÁS", "piv": "EL BALÓN PASA POR ÉL", "il": "ENTRE LÍNEAS",
      "mp": "ÚLTIMO PASE", "wr": "UNO CONTRA UNO", "cf": "EN EL ÁREA"}

SCRIPT = [s for _, _, _, beats in CH for s, _ in beats]
V = C.voice_clock(SCRIPT)
# inicio de cada frase por su índice de palabra (no depende de prefijos repetidos)
STARTS, k = [], 0
for s in SCRIPT:
    STARTS.append(V.OFF + V.T[k][0]); k += len(s.split())
BEATS = []   # (t0, t1, cap, act, texto)
i = 0
for cap, title, ej, beats in CH:
    for s, act in beats:
        BEATS.append([STARTS[i], None, cap, act, s]); i += 1
for j in range(len(BEATS)): BEATS[j][1] = BEATS[j + 1][0] if j + 1 < len(BEATS) else V.OFF + V.dur + .4
CAPT = {}   # capítulo → (t0, t1)
for b in BEATS: CAPT.setdefault(b[2], [b[0], b[1]])[1] = b[1]
END = BEATS[-1][1]; TOTAL = END + 6.0
def beat(t):
    for b in BEATS:
        if b[0] <= t < b[1]: return b
    return BEATS[-1]
def act_t(cap, act):
    for b in BEATS:
        if b[2] == cap and b[3] == act: return b[0], b[1]
    return None

# ---------------------------------------------------------------- 4-3-3 azul (ataca hacia z = 105) y rival en gris
BASE = {"gk": (0, 5), "cb": (-9, 22), "cb2": (9, 22), "lb": (-27, 28), "rb": (27, 28), "piv": (0, 38),
        "il": (-14, 49), "ir": (14, 49), "wl": (-26, 68), "wr": (26, 68), "cf": (0, 78)}
RIVB = {"r_gk": (0, 100), "r_cb1": (-8, 88), "r_cb2": (8, 88), "r_lb": (25, 84), "r_rb": (-25, 84), "r_piv": (0, 76),
        "r_m1": (-13, 68), "r_m2": (13, 68), "r_w1": (-24, 56), "r_w2": (24, 56), "r_9": (0, 52)}
WHO = {"gk": "gk", "cb": "cb", "lb": "lb", "piv": "piv", "il": "il", "mp": "ir", "wr": "wr", "cf": "cf"}
# (posición con balón, segunda acción con balón, sin balón, segunda sin balón) del protagonista; más ajustes del resto
MOVE = {
 "gk": dict(att={"gk": (0, 12), "cb": (-17, 15), "cb2": (17, 15)}, att2={"gk": (0, 12), "cb": (-17, 15), "cb2": (17, 15)},
            def_={"gk": (0, 24)}, def2={"gk": (-1.5, 4)}),
 "cb": dict(att={"cb": (-12, 34)}, def_={"cb": (-9, 18)}, def2={"cb": (-4, 19), "cb2": (6, 30)}),
 "lb": dict(att={"lb": (-31, 72), "wl": (-14, 74)}, def_={"lb": (-27, 26), "wl": (-26, 60)}),
 "piv": dict(att={"piv": (0, 26), "cb": (-16, 20), "cb2": (16, 20)}, att2={"piv": (0, 52)}, def_={"piv": (0, 33)}),
 "il": dict(att={"il": (-15, 76)}, def_={"il": (-6, 66)}),
 "mp": dict(att={"ir": (3, 80), "il": (-14, 54)}, def_={"ir": (0, 70)}),
 "wr": dict(att={"wr": (31, 94)}, att2={"wr": (14, 90)}, def_={"wr": (18, 60)}),
 "cf": dict(att={"cf": (0, 92)}, def_={"cf": (6, 92)}, f9={"cf": (0, 62), "il": (-10, 84), "ir": (10, 84)}),
}
ARROW_ATT = {"gk": ("gk", (0, 12), (-17, 15)), "cb": ("cb", (-9, 22), (-12, 34)), "lb": ("lb", (-27, 28), (-31, 72)),
             "piv": ("piv", (0, 38), (0, 26)), "il": ("il", (-14, 49), (-15, 76)), "mp": ("ir", (0, 62), (3, 80)),
             "wr": ("wr", (26, 68), (31, 94)), "cf": ("cf", (0, 78), (0, 92))}
TASK_AREA = {"gk": (-20, 20, 0, 40), "cb": (-20, 20, 0, 40), "lb": (-34, -12, 20, 90), "piv": (-10, 10, 28, 48), "il": (-20, 20, 40, 80),
             "mp": (-17, 17, 55, 90), "wr": (19, 34, 55, 105), "cf": (-20, 20, 70, 105)}

def target(cap, act):
    """posiciones del equipo azul en este momento (BASE + ajustes del capítulo)."""
    p = dict(BASE)
    if cap == "mp": p["ir"] = (0, 62); p["il"] = (-14, 46); p["piv"] = (-4, 38)
    m = MOVE.get(cap, {})
    chain = {"att": ["att"], "att2": ["att", "att2"], "def": ["def_"], "def2": ["def_", "def2"], "f9": ["f9"]}.get(act, [])
    for k in chain: p.update(m.get(k, {}))
    return p
def blue_pos(n, t):
    b = beat(t); p1 = target(b[2], b[3])[n]
    prev = [x for x in BEATS if x[1] <= b[0] + 1e-6]
    p0 = target(prev[-1][2], prev[-1][3])[n] if prev else p1
    return lerp2(p0, p1, ease((t - b[0]) / 1.2))
def riv_pos(n, t):
    b = beat(t); x, z = RIVB[n]
    if b[3] in ("def", "def2"): z -= 10           # sin balón: el rival tiene la pelota y avanza
    return (x, z)

def cam_for(t):
    b = beat(t); cap, act = b[2], b[3]
    wide = dict(el=58, d=128, tx=0, tz=52.5, az=90, cy=560)
    if cap in ("intro", "end") or act in ("who",): return wide
    n = WHO[cap]; x, z = blue_pos(n, t)
    return dict(el=60, d=96, tx=x * .5, tz=min(80, max(25, z)), az=90, cy=560)
CAMK = []
for b in BEATS:
    CAMK.append((b[0], cam_for(b[0] + .01))); CAMK.append((min(b[1], b[0] + 1.4), cam_for(b[0] + 1.3)))
CAMK.sort(key=lambda k: k[0])

def fade(t, a, b, d=.35): return ease((t - a) / d) * (1 - ease((t - b + d) / d))

def panel(b, t, t0, t1, kicker, lines, y=150, chip=None):
    """panel a la derecha (tarea / consejo): kicker amarillo y líneas cortas."""
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); x1 = W2 - 50 * SS; w = 820 * SS; x0 = x1 - w; h = (120 + 54 * len(lines) + (60 if chip else 0)) * SS
    dx = (1 - ease((t - t0) / .35)) * 60 * SS
    d.rounded_rectangle((x0 + dx, y * SS, x1 + dx, y * SS + h), radius=26 * SS, fill=(10, 12, 16, int(225 * a)))
    d.rectangle((x0 + dx, y * SS, x0 + dx + 10 * SS, y * SS + h), fill=(*YEL, int(255 * a)))
    d.text((x0 + dx + 40 * SS, (y + 50) * SS), kicker, font=font(34, "Black"), fill=(*YEL, int(255 * a)), anchor="lm")
    for j, ln in enumerate(lines):
        d.text((x0 + dx + 40 * SS, (y + 112 + 54 * j) * SS), ln, font=font(34, "Bold"), fill=(*WHT, int(255 * a)), anchor="lm")
    if chip:
        f = font(24, "Bold"); tw = d.textlength(chip, font=f)
        yc = y + 112 + 54 * len(lines) + 10
        d.rounded_rectangle((x0 + dx + 40 * SS, (yc - 22) * SS, x0 + dx + 80 * SS + tw, (yc + 22) * SS), radius=20 * SS, fill=(*YEL, int(255 * a)))
        d.text((x0 + dx + 60 * SS + tw / 2, yc * SS), chip, font=f, fill=(*NAVY, int(255 * a)), anchor="mm")

def chip_top(b, t, t0, t1, num, title):
    """capítulo arriba a la izquierda: «3/8» + nombre de la posición."""
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(54, "Black"); fs = font(34, "Black"); x, y = 60 * SS, 60 * SS
    nt = f"{num}/8"; nw = d.textlength(nt, font=fs) + 40 * SS; tw = d.textlength(title, font=f)
    d.rounded_rectangle((x, y, x + nw, y + 84 * SS), radius=18 * SS, fill=(*YEL, int(255 * a)))
    d.text((x + nw / 2, y + 42 * SS), nt, font=fs, fill=(*NAVY, int(255 * a)), anchor="mm")
    d.rounded_rectangle((x + nw + 12 * SS, y, x + nw + 52 * SS + tw, y + 84 * SS), radius=18 * SS, fill=(10, 12, 16, int(225 * a)))
    d.text((x + nw + 32 * SS, y + 42 * SS), title, font=f, fill=(*WHT, int(255 * a)), anchor="lm")

def example_card(b, t, t0, t1, name):
    a = fade(t, t0, t1, .3)
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); x, y = 60 * SS, 170 * SS; f = font(64, "Black"); fs = font(30, "Bold")
    tw = d.textlength(name, font=f)
    d.rounded_rectangle((x, y, x + tw + 80 * SS, y + 150 * SS), radius=22 * SS, fill=(10, 12, 16, int(225 * a)))
    d.text((x + 40 * SS, y + 42 * SS), "EL EJEMPLO", font=fs, fill=(*YEL, int(255 * a)), anchor="lm")
    d.text((x + 40 * SS, y + 102 * SS), name, font=f, fill=(*WHT, int(255 * a)), anchor="lm")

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
        d.text((W2 / 2, 470 * SS), "¿Un gran portero", font=font(84 * k, "Black"), fill=WHT, anchor="mm")
        d.text((W2 / 2, 570 * SS), "o un gran 9?", font=font(84 * k, "Black"), fill=YEL, anchor="mm")
    k2 = back((u - .35) / .4)
    if k2 > .05:
        w, h = 640 * SS * k2, 110 * SS * k2; d.rounded_rectangle((W2 / 2 - w / 2, 730 * SS - h / 2, W2 / 2 + w / 2, 730 * SS + h / 2), radius=h / 2, fill=YEL)
        d.text((W2 / 2, 730 * SS), "@antesdelos90", font=font(54 * k2, "Black"), fill=NAVY, anchor="mm")
    d.text((W2 / 2, 860 * SS), "Cada posición, explicada entera, en la serie «Las posiciones» · Te leo en comentarios",
           font=font(34, "SemiBold"), fill=(200, 206, 212, int(255 * ease((u - .6) / .4))), anchor="mm")

def subs(t):
    b = beat(t); words = b[4].split()
    # frase larga → dos mitades, cada una en su tiempo
    if len(words) > 11:
        k0 = sum(len(x[4].split()) for x in BEATS[:BEATS.index(b)]); half = len(words) // 2
        cut = next((j + 1 for j in range(half - 2, min(len(words) - 2, half + 4)) if words[j][-1:] in ".,:;"), half)
        tm = V.OFF + V.T[k0 + cut][0]
        return [(b[0], tm, " ".join(words[:cut])), (tm, b[1], " ".join(words[cut:]))]
    return [(b[0], b[1], b[4])]

VIG = None
def scene(t, r=None):
    global VIG
    if VIG is None: VIG = C.vignette()
    img = Image.new("RGBA", (W2, H2), (*BG, 255)); cam = C.camkeys(CAMK, min(t, END)); C.pitch(img, cam)
    b = beat(t); cap, act = b[2], b[3]; who = WHO.get(cap)
    # ---- dibujos (uno cada vez)
    if act == "task" and cap in TASK_AREA:
        x0, x1, z0, z1 = TASK_AREA[cap]; C.drill_area(img, cam, x0, x1, z0, z1, fade(t, b[0], b[1]), every=None)
    if act == "att" and cap in ARROW_ATT:
        n, p, q = ARROW_ATT[cap]; C.arrow(img, cam, p, q, YEL, ease((t - b[0] - .2) / 1.2), fade(t, b[0], b[1]))
    if act == "comp":
        C.arrow(img, cam, BASE["wl"], (-12, 72), YEL, ease((t - b[0] - .2) / 1.2), fade(t, b[0], b[1]))
    if act == "f9":
        C.arrow(img, cam, BASE["cf"], (0, 62), YEL, ease((t - b[0] - .2) / 1.2), fade(t, b[0], b[1]))
    # ---- jugadores
    hl = set()
    if cap in ("intro", "end"): hl = set(BASE) if act in ("intro", "end") else ({"lb", "wl"} if act == "comp" else set(BASE))
    elif who: hl = {who}
    if cap == "end" and act == "comp": hl = {"lb", "wl", "cf"}
    people = [(n, BLUE, blue_pos(n, t)) for n in BASE] + [(n, RIV, riv_pos(n, t)) for n in RIVB]
    for n, col, (x, z) in sorted(people, key=lambda p: -cam.P(*p[2])[2]):
        on = n in hl
        C.player(img, cam, x, z, col if on else GREY, None, None, 1.0 if on else .5, 0.0, col == BLUE, 0.0)
    if who and act in ("who", "tv", "att", "att2", "def", "def2", "ej", "tip", "f9"):
        x, z = blue_pos(who, t); C.ring(img, cam, x, z, 3.0, YEL, fade(t, CAPT[cap][0], CAPT[cap][1]) * .9)
    if act == "tv" and who:
        x, z = blue_pos(who, t); C.tag3d(img, cam, x, z + 2, TV[cap], YEL, fade(t, b[0] + .3, b[1], .2), fg=(16, 22, 40))
    if act in ("att", "att2") and who:
        x, z = blue_pos(who, t); C.tag3d(img, cam, x, z + 2, "CON BALÓN", YEL, fade(t, b[0] + .3, b[1], .2), fg=(16, 22, 40))
    if act in ("def", "def2") and who:
        x, z = blue_pos(who, t); C.tag3d(img, cam, x, z + 2, "SIN BALÓN", RED, fade(t, b[0] + .3, b[1], .2), h=4.0)
    if act == "f9":
        C.tag3d(img, cam, 0, 64, "FALSO 9", YEL, fade(t, b[0] + .3, b[1], .2), fg=(16, 22, 40))
    img.alpha_composite(VIG)
    # ---- rótulos
    if cap == "intro":
        big_center(img, t, b[0] if b is BEATS[0] else CAPT["intro"][0], CAPT["intro"][1] - .3, "TODAS LAS POSICIONES", "explicadas por un entrenador")
    num = [c[0] for c in CH].index(cap)
    if cap not in ("intro", "end"):
        title = CH[num][1]; chip_top(img, t, CAPT[cap][0], CAPT[cap][1], num, title)
        if act == "ej": example_card(img, t, b[0], b[1], CH[num][2])
        if act == "task": panel(img, t, b[0], b[1], "ASÍ SE ENTRENA", TASKS[cap], y=130, chip="Propuesta de entrenador")
        if act == "tip": panel(img, t, b[0], b[1], TIPS[cap][0], [TIPS[cap][1]], y=130)
    if cap == "end" and act in ("end", "comp"):
        d = ImageDraw.Draw(img, "RGBA"); a = fade(t, CAPT["end"][0], CAPT["end"][1])
        d.text((60 * SS, 100 * SS), "DE POSICIONES A FUNCIONES", font=font(54, "Black"), fill=(*YEL, int(255 * a)), anchor="lm")
    if t < END: C.caption(img, t, subs(t), y=985, size=50, maxw=1640)
    if t >= END - .2: endcard(img, t - END + .2)
    return finish(img.convert("RGB"))

if __name__ == "__main__":
    out = sys.argv[1]
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]
        C.sheet(scene, ts, out)
    elif "--times" in sys.argv:
        for b in BEATS: print(f"{b[0]:7.1f} {b[2]:5} {b[3]:5} {b[4][:60]}")
        print("TOTAL", round(TOTAL, 1), "palabras", sum(len(s.split()) for s in SCRIPT))
    else:
        sfx = out + ".sfx.wav"
        C.sfx_track(sfx, TOTAL, whooshes=[CAPT[c[0]][0] - .2 for c in CH[1:]], hits=[])
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "22-mixkit.mp3"))
        C.encode(lambda t: scene(t), TOTAL, out, music, sfx, gain=-18 if V.wav else -10, voice=V.wav)
        os.path.exists(sfx) and os.remove(sfx)
