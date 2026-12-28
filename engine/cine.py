"""Estilo 'cine' (v3.16, con modo pizarra, tarea jugada sobre el propio campo, pizarra del rechace, cota entre líneas, pizarras de tarea, marca que arrastra, llegada desde atrás y modo realista): cámara 3D que se mueve entre planos, campo oscuro, jugadores en 3D con nombre,
titular que cambia en cada bloque, subtítulos que entran palabra a palabra y efectos de sonido.
Inspirado en lo que funciona en los canales grandes de táctica (planos cambiantes, historia real con nombres,
gancho provocador), no en una plantilla fija."""
import math, os, subprocess, wave, random
import numpy as np
from PIL import Image, ImageDraw
from flat import (W, H, FPS, SS, W2, H2, BG, YEL, WHT, NAVY, font, ease, back, lerp2, FOC, PL, PW, arc, _mark)

# ------------------------------------------------------------------ cámara con objetivo libre (x, z)
class Cam:
    def __init__(s, el=50, d=150, tx=0.0, tz=52.5, az=0.0, cy=900, roll=0.0):
        s.cy = cy; a, e = math.radians(az), math.radians(el)
        tgt = np.array([tx, 0.0, tz])
        s.pos = tgt + np.array([d * math.sin(a) * math.cos(e), d * math.sin(e), -d * math.cos(a) * math.cos(e)])
        f = tgt - s.pos; s.f = f / np.linalg.norm(f)
        r = np.cross([0, 1, 0], s.f); s.r = r / np.linalg.norm(r); s.u = np.cross(s.f, s.r)
    def P(s, x, z, y=0.0):
        v = np.array([x, y, z]) - s.pos; dz = max(.5, v @ s.f)
        return ((W / 2 + FOC * (v @ s.r) / dz) * SS, (s.cy - FOC * (v @ s.u) / dz) * SS, FOC / dz)

def camkeys(keys, t):
    """keys: [(t, dict(el, d, tx, tz, az, cy)), ...] interpolación suave entre planos."""
    if t <= keys[0][0]: return Cam(**keys[0][1])
    for (t0, a), (t1, b) in zip(keys, keys[1:]):
        if t0 <= t <= t1:
            e = ease((t - t0) / max(1e-6, t1 - t0)); return Cam(**{k: a[k] + (b[k] - a[k]) * e for k in a})
    return Cam(**keys[-1][1])

# ------------------------------------------------------------------ campo oscuro
LINE = (120, 132, 146, 200)
def pitch(b, cam):
    d = ImageDraw.Draw(b, "RGBA"); hx = PW / 2
    def poly(pts, fill): d.polygon([cam.P(x, z)[:2] for x, z in pts], fill=fill)
    def pl(pts, col=LINE, w=2.6): d.line([cam.P(x, z)[:2] for x, z in pts], fill=col, width=int(w * SS), joint="curve")
    poly([(-hx - 4, -4), (hx + 4, -4), (hx + 4, PL + 4), (-hx - 4, PL + 4)], (20, 25, 30, 255))
    for i in range(14):
        z0, z1 = PL * i / 14, PL * (i + 1) / 14
        poly([(-hx, z0), (hx, z0), (hx, z1), (-hx, z1)], (24, 30, 36, 255) if i % 2 else (28, 35, 42, 255))
    pl([(-hx, 0), (hx, 0), (hx, PL), (-hx, PL), (-hx, 0)]); pl([(-hx, PL / 2), (hx, PL / 2)])
    pl(arc(0, PL / 2, 9.15, 0, 360, 72))
    for zs, sg in ((0, 1), (PL, -1)):
        pl([(-20.15, zs), (-20.15, zs + sg * 16.5), (20.15, zs + sg * 16.5), (20.15, zs)])
        pl([(-9.15, zs), (-9.15, zs + sg * 5.5), (9.15, zs + sg * 5.5), (9.15, zs)])
        pl(arc(0, zs + sg * 11, 9.15, 37, 143, 24) if sg > 0 else arc(0, zs + sg * 11, 9.15, 217, 323, 24))
        # portería en 3D
        g = [cam.P(x, zs, y)[:2] for x, y in ((-3.66, 0), (-3.66, 2.44), (3.66, 2.44), (3.66, 0))]
        d.line(g, fill=(230, 236, 242, 230), width=int(3 * SS), joint="curve")

def zone(b, cam, pts, col, a=1.0, fill=55):
    if a <= .02: return
    # sobre RGBA ImageDraw sustituye el píxel (no mezcla): se pinta en una capa y se compone, si no la zona sale opaca
    layer = Image.new("RGBA", b.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer); q = [cam.P(x, z)[:2] for x, z in pts]
    d.polygon(q, fill=(*col, int(fill * a))); d.line(q + [q[0]], fill=(*col, int(220 * a)), width=int(3 * SS), joint="curve")
    b.alpha_composite(layer)

def ring(b, cam, x, z, r, col, a=1.0, w=4):
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); q = [cam.P(px, pz)[:2] for px, pz in arc(x, z, r, 0, 360, 40)]
    d.line(q, fill=(*col, int(235 * a)), width=int(w * SS), joint="curve")

def link(b, cam, p, q, col, e=1.0, a=1.0, w=4.5):
    """línea discontinua a ras de suelo (marcaje)."""
    if e <= .01 or a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); n = 14
    for i in range(n):
        if i % 2: continue
        u0, u1 = i / n * e, min(e, (i + 1) / n * e)
        d.line([cam.P(*lerp2(p, q, u0))[:2], cam.P(*lerp2(p, q, u1))[:2]], fill=(*col, int(235 * a)), width=int(w * SS))

def arrow(b, cam, p, q, col, e=1.0, a=1.0, w=6, y=0.0):
    if e <= .01 or a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); m = lerp2(p, q, e)
    pts = [cam.P(*lerp2(p, m, i / 20), y + 0)[:2] for i in range(21)]
    d.line(pts, fill=(*col, int(240 * a)), width=int(w * SS), joint="curve")
    (x1, y1), (x0, y0) = pts[-1], pts[-3]; ang = math.atan2(y1 - y0, x1 - x0); s = 20 * SS
    d.polygon([(x1, y1), (x1 - s * math.cos(ang - .5), y1 - s * math.sin(ang - .5)), (x1 - s * math.cos(ang + .5), y1 - s * math.sin(ang + .5))], fill=(*col, int(240 * a)))

# ------------------------------------------------------------------ jugadores en 3D
def player(b, cam, x, z, col, num=None, name=None, a=1.0, hi=0.0, dark=False, name_a=None, below=False):
    """Figura: sombra, cuerpo vertical, cabeza con dorsal; 'hi' (0..1) resalta con anillo; nombre encima."""
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); gx, gy, sc = cam.P(x, z)
    _, hy, _ = cam.P(x, z, 2.5); _, my, _ = cam.P(x, z, 1.2)
    r = 1.05 * sc * SS
    d.ellipse((gx - r * 1.6, gy - r * .55, gx + r * 1.6, gy + r * .55), fill=(0, 0, 0, int(120 * a)))
    if hi > .02:
        rr = r * (2.6 + .4 * math.sin(hi * 6)); d.ellipse((gx - rr, gy - rr * .42, gx + rr, gy + rr * .42), outline=(*YEL, int(230 * a * min(1, hi * 3))), width=int(4 * SS))
    bw = max(r * 1.15, 3.5 * SS)
    d.rounded_rectangle((gx - bw, min(my, gy - 1), gx + bw, gy), radius=bw * .9, fill=(*[int(c * .78) for c in col], int(255 * a)))
    hr = max(r * 1.25, 9 * SS)
    d.ellipse((gx - hr, hy - hr, gx + hr, hy + hr), fill=(*col, int(255 * a)), outline=(*NAVY, int(255 * a)), width=int(2.5 * SS))
    if num is not None:
        d.text((gx, hy + 1), str(num), font=font(hr / SS * 1.05, "Black"), fill=((*WHT, int(255 * a)) if dark else (*NAVY, int(255 * a))), anchor="mm")
    na = a if name_a is None else name_a
    if name and na > .02:
        f = font(max(22, min(34, hr / SS * 1.5)), "Bold"); ty = (gy + r * .55 + 26 * SS) if below else (hy - hr - 22 * SS)
        tw = d.textlength(name, font=f)
        d.rounded_rectangle((gx - tw / 2 - 10 * SS, ty - 19 * SS, gx + tw / 2 + 10 * SS, ty + 17 * SS), radius=10 * SS, fill=(0, 0, 0, int(170 * na)))
        d.text((gx, ty), name, font=f, fill=(*WHT, int(255 * na)), anchor="mm")

def ballp(b, cam, x, z, y=0.25):
    d = ImageDraw.Draw(b, "RGBA"); gx, gy, sc = cam.P(x, z); bx, by, _ = cam.P(x, z, y)
    r = max(.55 * sc * SS, 6 * SS)
    d.ellipse((gx - r, gy - r * .35, gx + r, gy + r * .35), fill=(0, 0, 0, 110))
    d.ellipse((bx - r, by - r, bx + r, by + r), fill=(255, 255, 255, 255), outline=(*NAVY, 255), width=int(2 * SS))

# ------------------------------------------------------------------ texto
def headline(b, t, beats, top=236):
    """beats: [(t0, kicker, linea1, linea2|None)]; entra deslizando, el anterior sale."""
    cur = None
    for bt in beats:
        if t >= bt[0]: cur = bt
    if not cur: return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - cur[0]) / .35); dx = (1 - k) * 60 * SS
    x0 = 64 * SS + dx
    d.rectangle((x0, (top - 14) * SS, x0 + 8 * SS, (top + 128) * SS), fill=(*YEL, int(255 * k)))
    d.text((x0 + 26 * SS, top * SS), cur[1], font=font(28, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((x0 + 26 * SS, (top + 52) * SS), cur[2], font=font(60, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    if cur[3]: d.text((x0 + 26 * SS, (top + 112) * SS), cur[3], font=font(60, "Black"), fill=(*YEL, int(255 * k)), anchor="lm")

def subs(b, t, items, y=1420):
    """items: [(t0, t1, 'texto con *clave*')]: palabras que entran una a una con salto."""
    cur = None
    for it in items:
        if it[0] <= t < it[1]: cur = it
    if not cur: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(56, "Black"); words = cur[2].split()
    keys, on = [], False                                  # v3.5: *clave* de varias palabras y con puntuación pegada
    for w in words:
        st = on or w.startswith("*"); n = w.count("*")
        keys.append(st or n > 0); on = (on or w.startswith("*")) and not (w.rstrip(".,:;!?…").endswith("*") or (n == 1 and on and not w.startswith("*")))
        if n >= 2: on = False
    plain = [w.replace("*", "") for w in words]; sp = d.textlength(" ", font=f) * 1.4   # v3.6: más aire entre palabras
    widths = [d.textlength(w, font=f) for w in plain]
    lines, ln, lw = [], [], 0
    for i, w in enumerate(widths):
        if ln and lw + sp + w > 900 * SS: lines.append(ln); ln, lw = [], 0
        ln.append(i); lw += (sp if len(ln) > 1 else 0) + w
    lines.append(ln)
    per = min(.12, (cur[1] - cur[0]) * .4 / max(1, len(words)))
    for j, ln in enumerate(lines):
        tw = sum(widths[i] for i in ln) + sp * (len(ln) - 1); x = W2 / 2 - tw / 2; yy = (y + 72 * j) * SS
        for i in ln:
            k = back((t - cur[0] - i * per) / .22); key = keys[i]
            if k > .02:
                fk = font(56 * (.6 + .4 * min(1.2, k)), "Black")
                d.text((x + widths[i] / 2 + 3 * SS, yy + 4 * SS), plain[i], font=fk, fill=(0, 0, 0, int(190 * min(1, k))), anchor="mm")
                d.text((x + widths[i] / 2, yy), plain[i], font=fk, fill=(*(YEL if key else WHT), int(255 * min(1, k))), anchor="mm")
            x += widths[i] + sp

def bigtitle(b, t, t1, l1, l2):
    """gancho: dos líneas enormes en el centro durante el primer par de segundos."""
    if t >= t1: return
    d = ImageDraw.Draw(b, "RGBA"); k = back(t / .3) if t < .3 else 1.0; a = 1 - ease((t - t1 + .35) / .35)
    for j, (txt, col) in enumerate(((l1, WHT), (l2, YEL))):
        f = font(104 * (.85 + .15 * k), "Black"); y = (800 + 118 * j) * SS
        d.text((W2 / 2 + 5 * SS, y + 6 * SS), txt, font=f, fill=(0, 0, 0, int(200 * a)), anchor="mm")
        d.text((W2 / 2, y), txt, font=f, fill=(*col, int(255 * a)), anchor="mm")

def flash(b, t, t0, txt, sub=None, size=190):
    """golpe de texto enorme (GOL, 2 contra 1...)."""
    u = t - t0
    if u < 0 or u > 1.4: return
    d = ImageDraw.Draw(b, "RGBA"); k = max(.05, back(u / .25)); a = 1 - ease((u - 1.0) / .4)
    d.text((W2 / 2 + 6 * SS, 640 * SS + 8 * SS), txt, font=font(size * k, "Black"), fill=(0, 0, 0, int(200 * a)), anchor="mm")
    d.text((W2 / 2, 640 * SS), txt, font=font(size * k, "Black"), fill=(*YEL, int(255 * a)), anchor="mm")
    if sub: d.text((W2 / 2, 770 * SS), sub, font=font(48, "Bold"), fill=(*WHT, int(255 * a)), anchor="mm")

def vignette():
    y, x = np.mgrid[0:H2:8, 0:W2:8]; r = np.hypot((x - W2 / 2) / (W2 / 2), (y - H2 * .46) / (H2 / 2))
    a = np.clip((r - .55) * 1.4, 0, 1) * 200
    m = Image.fromarray(a.astype(np.uint8), "L").resize((W2, H2), Image.BILINEAR)
    v = Image.new("RGBA", (W2, H2), (*BG, 255)); v.putalpha(m); return v

def endcard(b, u, q1, q2, extra=None):
    d = ImageDraw.Draw(b, "RGBA"); d.rectangle((0, 0, W2, H2), fill=(*BG, int(238 * ease(u / .35))))
    m = _mark(); k0 = back((u - .05) / .4)
    if m and k0 > .05:
        w = int(260 * SS * k0); h = int(w * m.height / m.width); mm = m.resize((w, h), Image.LANCZOS)
        b.paste(mm, (int(W2 / 2 - w / 2), int(560 * SS - h / 2)), mm)
    k = back((u - .1) / .4)
    if k > .05:
        # 28-12 (Miguel: «el final sale mal el título»): cada línea se encoge hasta caber en 900 px (antes se salía de la pantalla)
        for q, yy, col in ((q1, 790, WHT), (q2, 885, YEL)):
            fs = 80
            while fs > 40 and d.textlength(q, font=font(fs, "Black")) > 900 * SS: fs -= 2
            d.text((W2 / 2, yy * SS), q, font=font(fs * k, "Black"), fill=col, anchor="mm")
    k2 = back((u - .35) / .4)
    if k2 > .05:
        w, h = 620 * SS * k2, 110 * SS * k2; d.rounded_rectangle((W2 / 2 - w / 2, 1040 * SS - h / 2, W2 / 2 + w / 2, 1040 * SS + h / 2), radius=h / 2, fill=YEL)
        d.text((W2 / 2, 1040 * SS), "@antesdelos90", font=font(54 * k2, "Black"), fill=NAVY, anchor="mm")
    if extra: d.text((W2 / 2, 1160 * SS), extra, font=font(34, "SemiBold"), fill=(200, 206, 212, int(255 * ease((u - .6) / .4))), anchor="mm")

# ------------------------------------------------------------------ sonido: whoosh e impacto sintetizados (sin licencias)
def sfx_track(path, total, whooshes=(), hits=(), sr=44100):
    n = int(total * sr); out = np.zeros(n, np.float32); rng = np.random.default_rng(7)
    for t0 in whooshes:
        L = int(.55 * sr); noise = rng.standard_normal(L).astype(np.float32)
        env = np.sin(np.linspace(0, math.pi, L)) ** 2
        # filtro paso-banda que barre (whoosh): suavizado variable
        y = np.zeros(L, np.float32); s = 0.0
        for i in range(L):
            a = .02 + .25 * (i / L); s += a * (noise[i] - s); y[i] = s
        y = y / (np.abs(y).max() + 1e-6) * env * .35
        i0 = int(t0 * sr); j = min(n, i0 + L); out[i0:j] += y[:j - i0]
    for t0 in hits:
        L = int(.6 * sr); tt = np.arange(L) / sr
        y = (np.sin(2 * math.pi * 55 * tt) * np.exp(-tt * 7) * .9 + rng.standard_normal(L) * np.exp(-tt * 30) * .25).astype(np.float32)
        i0 = int(t0 * sr); j = min(n, i0 + L); out[i0:j] += y[:j - i0]
    out = np.clip(out, -1, 1); pcm = (out * 32000).astype(np.int16)
    with wave.open(path, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())

def encode(compose, total, out, music, sfx, gain=-6, voice=None, voice_off=0.35):
    """vídeo + música (+ voz con la música agachada debajo) + efectos.
    23-12: audio en estéreo a 48 kHz. loudnorm sube la muestra a 192 kHz por dentro y salía AAC mono a 96 kHz: YouTube lo
    aceptaba, pero en el móvil y en TikTok el vídeo del capitán sonaba en silencio.
    23-12: la música se iguala a -12 LUFS antes de bajarla (cada tema de Mixkit venía a un volumen distinto; el 282, con
    pausas y más flojo, apenas se oía bajo la voz en YouTube: quedaba 21 dB por debajo). Ahora la música queda ~13 dB
    por debajo de la voz (antes 17–21) y se agacha menos cuando habla (ratio 3)."""
    n = int(round(total * FPS)); tmp = out + ".part.mp4"
    ins = ["-i", music, "-i", sfx] + (["-i", voice] if voice else [])
    if voice:
        ms = int(voice_off * 1000)
        fc = (f"[1:a]atrim=0:{total:.2f},loudnorm=I=-12:TP=-2:LRA=7,volume={gain + 4}dB,afade=t=in:d=0.2,afade=t=out:st={total - 1.5:.2f}:d=1.5[m0];"
              f"[3:a]adelay={ms}|{ms},apad,atrim=0:{total:.2f},asplit=2[v][k];[m0][k]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[m];"
              f"[2:a]volume=1dB[s];[v][m][s]amix=inputs=3:normalize=0,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5,aresample=48000[a]")
    else:
        fc = (f"[1:a]atrim=0:{total:.2f},loudnorm=I=-12:TP=-2:LRA=7,volume={gain}dB,afade=t=in:d=0.2,afade=t=out:st={total - 1.5:.2f}:d=1.5[m];"
              f"[2:a]volume=3dB[s];[m][s]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5,aresample=48000[a]")
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-framerate", str(FPS), "-i", "-",
                            *ins, "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", "-t", f"{total:.3f}", "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
    for k in range(n):
        enc.stdin.write(compose(k / FPS).tobytes())
        if k % 150 == 0: print("frame", k, "/", n, flush=True)
    enc.stdin.close()
    if enc.wait() == 0: os.replace(tmp, out); print("OK", out, round(total, 1), "s")
    else: raise SystemExit("ffmpeg falló")

def voice_clock(script):
    """Para vídeos con voz: tiempos reales de cada frase del guion (VOICE_DIR = build/<slug> tras engine/voice.py).
    Sin grabación todavía, tiempos estimados (solo para previsualizar). Devuelve un objeto con .at('frase'), .dur, .wav, .captions(keys)."""
    from render_spec import Voice
    return Voice(os.environ.get("VOICE_DIR", "/nonexistent"), script)

def sheet(scene_fn, ts, out, real=lambda t: t):
    w, h = W // 2, H // 2                                                  # 540x960 en vertical, 960x540 en 16:9
    ims = [scene_fn(t, real(t)).resize((w, h)) for t in ts]
    sh = Image.new("RGB", (w * len(ims), h)); [sh.paste(im, (w * i, 0)) for i, im in enumerate(ims)]; sh.save(out, quality=85)

# ------------------------------------------------------------------ efectos avanzados (v3.1)
from PIL import ImageFilter

def trail(b, cam, pts, col, w=7, a=1.0):
    """estela de carrera: pts = posiciones pasadas (más antigua primero)."""
    if len(pts) < 2 or a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); n = len(pts)
    for i in range(n - 1):
        k = (i + 1) / n
        d.line([cam.P(*pts[i])[:2], cam.P(*pts[i + 1])[:2]], fill=(*col, int(170 * a * k * k)), width=max(1, int(w * SS * k)))

def ball_trail(b, cam, pts, a=1.0):
    """estela luminosa del balón (pts con altura: (x, z, y))."""
    if len(pts) < 2: return
    layer = Image.new("RGBA", b.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer); n = len(pts)
    for i in range(n - 1):
        k = (i + 1) / n
        d.line([cam.P(*pts[i])[:2], cam.P(*pts[i + 1])[:2]], fill=(255, 236, 140, int(230 * a * k)), width=max(2, int(9 * SS * k)))
    glow = layer.filter(ImageFilter.GaussianBlur(10 * SS)); b.alpha_composite(glow); b.alpha_composite(layer)

def glow_ring(b, cam, x, z, r, col, a=1.0):
    """anillo con brillo bajo un jugador clave."""
    if a <= .02: return
    layer = Image.new("RGBA", b.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    q = [cam.P(px, pz)[:2] for px, pz in arc(x, z, r, 0, 360, 40)]
    d.line(q, fill=(*col, int(255 * a)), width=int(6 * SS), joint="curve")
    b.alpha_composite(layer.filter(ImageFilter.GaussianBlur(8 * SS))); b.alpha_composite(layer)

def motion_blur(img, amount):
    """desenfoque de movimiento cuando la cámara gira rápido (amount 0..1)."""
    if amount < .08: return img
    return img.filter(ImageFilter.GaussianBlur(min(10, amount * 10) * SS))

def shake(img, t, t0, dur=.45, amp=22):
    u = t - t0
    if u < 0 or u > dur: return img
    k = (1 - u / dur) ** 2; dx = int(amp * SS * k * math.sin(u * 90)); dy = int(amp * SS * k * math.cos(u * 70))
    out = Image.new("RGBA", img.size, (*BG, 255)); out.paste(img, (dx, dy)); return out

def white_flash(b, t, t0, dur=.25):
    u = t - t0
    if 0 <= u <= dur:
        # sobre RGBA, ImageDraw sustituye el píxel en vez de mezclar: se compone una capa para que sea un destello, no un fotograma blanco
        b.alpha_composite(Image.new("RGBA", b.size, (255, 255, 255, int(140 * (1 - u / dur)))))

def lower_third(b, t, t0, t1, name, role, extra=None, y=1210):
    """ficha tipo retransmisión: barra amarilla + nombre + rol."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .3) * (1 - ease((t - t1 + .3) / .3))
    if k <= .02: return
    x0 = (64 - (1 - k) * 120) * SS; fN = font(44, "Black"); fR = font(28, "SemiBold")
    w = max(d.textlength(name, font=fN), d.textlength(role, font=fR) + (d.textlength(extra, font=fR) + 30 * SS if extra else 0)) + 60 * SS
    d.rectangle((x0, (y - 52) * SS, x0 + w, (y + 50) * SS), fill=(14, 18, 22, int(235 * k)))
    d.rectangle((x0, (y - 52) * SS, x0 + 10 * SS, (y + 50) * SS), fill=(*YEL, int(255 * k)))
    d.text((x0 + 30 * SS, (y - 16) * SS), name.upper(), font=fN, fill=(*WHT, int(255 * k)), anchor="lm")
    d.text((x0 + 30 * SS, (y + 26) * SS), role, font=fR, fill=(*YEL, int(255 * k)), anchor="lm")
    if extra: d.text((x0 + 30 * SS + d.textlength(role, font=fR) + 30 * SS, (y + 26) * SS), extra, font=fR, fill=(200, 206, 212, int(255 * k)), anchor="lm")

def scoreboard(b, t, t0, t1, home, away, sh, sa, minute):
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .3) * (1 - ease((t - t1 + .3) / .3))
    f = font(34, "Black"); fm = font(28, "Bold"); y = 470 * SS; x1 = W2 - 64 * SS
    txt = f"{home}  {sh} - {sa}  {away}"; tw = d.textlength(txt, font=f)
    x0 = x1 - tw - 150 * SS
    d.rounded_rectangle((x0, y - 34 * SS, x1, y + 34 * SS), radius=12 * SS, fill=(14, 18, 22, int(235 * k)))
    d.rounded_rectangle((x1 - 110 * SS, y - 34 * SS, x1, y + 34 * SS), radius=12 * SS, fill=(*YEL, int(255 * k)))
    d.text((x0 + 22 * SS, y), txt, font=f, fill=(*WHT, int(255 * k)), anchor="lm")
    d.text((x1 - 55 * SS, y), minute, font=fm, fill=(*NAVY, int(255 * k)), anchor="mm")

def quote(b, t, t0, t1, text, who):
    """cita del entrenador a pantalla completa sobre el campo desenfocado."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3))
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(200 * k)))
    f = font(66, "Black"); words = text.split(); lines, cur = [], ""
    for w in words:
        if d.textlength(cur + " " + w, font=f) > 880 * SS and cur: lines.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    lines.append(cur); y0 = (860 - 40 * len(lines)) * SS
    d.text((W2 / 2, y0 - 100 * SS), "“", font=font(180, "Black"), fill=(*YEL, int(255 * k)), anchor="mm")
    for j, l in enumerate(lines):
        d.text((W2 / 2, y0 + j * 84 * SS), l, font=f, fill=(*WHT, int(255 * k)), anchor="mm")
    d.text((W2 / 2, y0 + len(lines) * 84 * SS + 40 * SS), who, font=font(34, "Bold"), fill=(*YEL, int(255 * k)), anchor="mm")

def table(b, t, t0, t1, rows, title):
    """mini clasificación animada: rows = [(pos, equipo, pts, destacado)]."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3))
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(210 * k)))
    d.text((W2 / 2, 600 * SS), title, font=font(40, "Bold"), fill=(*YEL, int(255 * k)), anchor="mm")
    for i, (p, team, pts, hi) in enumerate(rows):
        u = ease((t - t0 - .25 - i * .15) / .3) * k; y = (700 + i * 112) * SS; x0 = (140 + (1 - u) * 80) * SS; x1 = W2 - 140 * SS
        d.rounded_rectangle((x0, y - 44 * SS, x1, y + 44 * SS), radius=16 * SS, fill=((*YEL, int(255 * u)) if hi else (30, 36, 42, int(240 * u))))
        c = NAVY if hi else WHT
        d.text((x0 + 40 * SS, y), str(p), font=font(44, "Black"), fill=(*c, int(255 * u)), anchor="lm")
        d.text((x0 + 120 * SS, y), team, font=font(44, "Black"), fill=(*c, int(255 * u)), anchor="lm")
        d.text((x1 - 40 * SS, y), f"{pts} pts", font=font(40, "Bold"), fill=(*c, int(255 * u)), anchor="rm")

def cam_speed(keys, t, dt=1 / 30):
    """velocidad de la cámara (para el desenfoque): cambio de un punto del centro de la imagen."""
    a = camkeys(keys, t); b = camkeys(keys, max(0, t - dt))
    pa = a.P(0, 52.5); pb = b.P(0, 52.5)
    return math.hypot(pa[0] - pb[0], pa[1] - pb[1]) / SS / 40

# ------------------------------------------------------------------ efectos nuevos (v3.2, semana 16–22 nov)
def counter(b, t, t0, t1, n, label, broken_at=None, broken_txt=None, y=820):
    """contador de datos: el número sube de 0 a n; si broken_at, una raya roja lo 'rompe' y aparece broken_txt."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .3) * (1 - ease((t - t1 + .3) / .3))
    d.rectangle((0, (y - 260) * SS, W2, (y + 250) * SS), fill=(*BG, int(170 * k)))
    u = ease((t - t0 - .15) / 1.5); val = int(round(n * u))
    pop = 1.0 + .08 * math.sin(min(1, max(0, (t - t0 - 1.65) / .3)) * math.pi)
    jit = 0
    if broken_at is not None and t >= broken_at:
        e = t - broken_at; jit = int(14 * SS * max(0, 1 - e / .35) * math.sin(e * 80))
    f = font(300 * pop, "Black"); cx = W2 / 2 + jit; cy = (y - 40) * SS
    d.text((cx + 8 * SS, cy + 10 * SS), str(val), font=f, fill=(0, 0, 0, int(200 * k)), anchor="mm")
    d.text((cx, cy), str(val), font=f, fill=(*YEL, int(255 * k)), anchor="mm")
    d.text((W2 / 2, (y + 150) * SS), label, font=font(52, "Black"), fill=(*WHT, int(255 * k)), anchor="mm")
    if broken_at is not None and t >= broken_at:
        e = ease((t - broken_at) / .22); x0, y0 = W2 / 2 - 300 * SS, cy + 120 * SS; x1, y1 = W2 / 2 + 300 * SS, cy - 130 * SS
        d.line((x0, y0, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e), fill=(230, 40, 50, int(255 * k)), width=int(26 * SS))
        if broken_txt:
            kk = back((t - broken_at - .15) / .3)
            if kk > .05:
                fb = font(64 * kk, "Black"); tw = d.textlength(broken_txt, font=fb)
                d.rounded_rectangle((W2 / 2 - tw / 2 - 30 * SS, (y + 230) * SS - 50 * SS * kk, W2 / 2 + tw / 2 + 30 * SS, (y + 230) * SS + 50 * SS * kk),
                                    radius=18 * SS, fill=(230, 40, 50, int(255 * k)))
                d.text((W2 / 2, (y + 230) * SS), broken_txt, font=fb, fill=(*WHT, int(255 * k)), anchor="mm")

def pressure(b, cam, p, q, col, a=1.0, width=4.5):
    """cono de presión a ras de suelo: del que presiona (p) al que recibe (q), se estrecha hacia el objetivo."""
    if a <= .02: return
    layer = Image.new("RGBA", b.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    dx, dz = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dz) or 1; nx, nz = -dz / L, dx / L
    for i in range(6):
        u0, u1 = i / 6, (i + 1) / 6
        w0, w1 = width * (1 - u0 * .8), width * (1 - u1 * .8)
        pts = [(p[0] + dx * u0 + nx * w0, p[1] + dz * u0 + nz * w0), (p[0] + dx * u1 + nx * w1, p[1] + dz * u1 + nz * w1),
               (p[0] + dx * u1 - nx * w1, p[1] + dz * u1 - nz * w1), (p[0] + dx * u0 - nx * w0, p[1] + dz * u0 - nz * w0)]
        d.polygon([cam.P(*pt)[:2] for pt in pts], fill=(*col, int((60 + 25 * i) * a)))
    b.alpha_composite(layer.filter(ImageFilter.GaussianBlur(3 * SS)))

def versus(b, t, t0, t1, left, right, colL, colR, kicker, subL=None, subR=None, foot=None):
    """cartel de cruce: pantalla partida en diagonal con los dos equipos (colores del club, sin escudos)."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3))
    s = ease((t - t0) / .45); off = (1 - s) * 700 * SS
    yA, yB = 520 * SS, 1330 * SS
    d.polygon([(-off, yA), (W2 / 2 + 90 * SS - off, yA), (W2 / 2 - 90 * SS - off, yB), (-off, yB)], fill=(*colL, int(235 * k)))
    d.polygon([(W2 / 2 + 90 * SS + off, yA), (W2 + off, yA), (W2 + off, yB), (W2 / 2 - 90 * SS + off, yB)], fill=(*colR, int(235 * k)))
    d.text((W2 / 2, 440 * SS), kicker, font=font(40, "Bold"), fill=(*YEL, int(255 * k)), anchor="mm")
    kk = back((t - t0 - .3) / .35)
    if kk > .05:
        for txt, sub, cx, cy in ((left, subL, W2 * .27, 820 * SS), (right, subR, W2 * .70, 1030 * SS)):
            f = font(84 * kk, "Black")
            d.text((cx + 5 * SS, cy + 6 * SS), txt, font=f, fill=(0, 0, 0, int(160 * k)), anchor="mm")
            d.text((cx, cy), txt, font=f, fill=(*WHT, int(255 * k)), anchor="mm")
            if sub: d.text((cx, cy + 80 * SS), sub, font=font(34, "Bold"), fill=(*WHT, int(235 * k)), anchor="mm")
        kv = back((t - t0 - .5) / .3)
        if kv > .05:
            r = 70 * SS * kv; cx, cy = W2 / 2, 925 * SS
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(*YEL, int(255 * k))); d.text((cx, cy), "VS", font=font(58 * kv, "Black"), fill=(*NAVY, int(255 * k)), anchor="mm")
    if foot: d.text((W2 / 2, 1410 * SS), foot, font=font(40, "Bold"), fill=(*WHT, int(255 * k * ease((t - t0 - .6) / .3))), anchor="mm")

# ------------------------------------------------------------------ efectos nuevos (v3.3, semana 23–29 nov)
def statbars(b, t, t0, t1, title, nameL, nameR, colL, colR, rows, y=640):
    """duelo de datos: barras enfrentadas que crecen desde el centro con los colores de cada club.
    rows = [(etiqueta, valorL, valorR, textoL, textoR)]; la barra del que gana brilla."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3))
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(215 * k)))
    d.text((W2 / 2, y * SS), title, font=font(40, "Bold"), fill=(*YEL, int(255 * k)), anchor="mm")
    kh = back((t - t0 - .1) / .35)
    if kh > .05:
        for txt, col, cx in ((nameL, colL, W2 * .28), (nameR, colR, W2 * .72)):
            f = font(64 * kh, "Black"); tw = d.textlength(txt, font=f)
            d.rounded_rectangle((cx - tw / 2 - 26 * SS, (y + 100) * SS - 46 * SS * kh, cx + tw / 2 + 26 * SS, (y + 100) * SS + 46 * SS * kh),
                                radius=18 * SS, fill=(*col, int(245 * k)))
            lum = sum(col) / 3; d.text((cx, (y + 100) * SS), txt, font=f, fill=((*NAVY, int(255 * k)) if lum > 150 else (*WHT, int(255 * k))), anchor="mm")
    cx = W2 / 2; half = 270 * SS
    for i, (lab, vL, vR, tL, tR) in enumerate(rows):
        yy = (y + 300 + i * 250) * SS; u = ease((t - t0 - .45 - i * .55) / .9) * k
        if u <= .01: continue
        d.text((cx, yy - 70 * SS), lab, font=font(40, "Bold"), fill=(*WHT, int(235 * u)), anchor="mm")
        m = max(vL, vR) or 1
        for v, col, sg, txt in ((vL, colL, -1, tL), (vR, colR, 1, tR)):
            L = half * (v / m) * u; win = v == m and vL != vR
            x0, x1 = (cx - L, cx - 6 * SS) if sg < 0 else (cx + 6 * SS, cx + L)
            if L > 8 * SS:
                if win:
                    g = Image.new("RGBA", b.size, (0, 0, 0, 0)); ImageDraw.Draw(g).rounded_rectangle((x0, yy - 30 * SS, x1, yy + 30 * SS), radius=14 * SS, fill=(*YEL, int(170 * u)))
                    b.alpha_composite(g.filter(ImageFilter.GaussianBlur(14 * SS))); d = ImageDraw.Draw(b, "RGBA")
                d.rounded_rectangle((x0, yy - 26 * SS, x1, yy + 26 * SS), radius=12 * SS, fill=(*col, int(250 * u)))
            val = txt if u > .97 else (txt if not str(txt).isdigit() else str(int(round(v * u))))
            tx = (cx - L - 24 * SS) if sg < 0 else (cx + L + 24 * SS)
            fv = font(64, "Black"); d.text((tx, yy), str(val), font=fv, fill=(*(YEL if win else WHT), int(255 * u)), anchor=("rm" if sg < 0 else "lm"))

def factlist(b, t, t0, t1, title, items, y=600):
    """lista de consecuencias: tarjetas que caen una a una con un número grande a la izquierda.
    items = [(numero_o_texto_corto, texto)]"""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3))
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(205 * k)))
    d.text((W2 / 2, y * SS), title, font=font(44, "Black"), fill=(*YEL, int(255 * k)), anchor="mm")
    for i, (big, txt) in enumerate(items):
        u = back((t - t0 - .3 - i * .6) / .4); a = min(1, max(0, u)) * k
        if a <= .02: continue
        yy = (y + 150 + i * 190) * SS - (1 - min(1, u)) * 60 * SS; x0, x1 = 90 * SS, W2 - 150 * SS
        d.rounded_rectangle((x0, yy - 70 * SS, x1, yy + 70 * SS), radius=22 * SS, fill=(26, 31, 37, int(245 * a)))
        d.rounded_rectangle((x0, yy - 70 * SS, x0 + 210 * SS, yy + 70 * SS), radius=22 * SS, fill=(*YEL, int(255 * a)))
        d.text((x0 + 105 * SS, yy), big, font=font(70 if len(big) <= 3 else 52, "Black"), fill=(*NAVY, int(255 * a)), anchor="mm")
        f = font(40, "Bold"); words = txt.split(); lines, cur = [], ""
        for w in words:
            if d.textlength((cur + " " + w).strip(), font=f) > (x1 - x0 - 270 * SS) and cur: lines.append(cur); cur = w
            else: cur = (cur + " " + w).strip()
        lines.append(cur)
        for j, l in enumerate(lines):
            d.text((x0 + 240 * SS, yy + (j - (len(lines) - 1) / 2) * 50 * SS), l, font=f, fill=(*WHT, int(255 * a)), anchor="lm")

def tag3d(b, cam, x, z, txt, col=(230, 40, 50), a=1.0, fg=WHT, h=4.2):
    """etiqueta flotando sobre un jugador en el mundo 3D (LESIÓN, VAR, MANO...), con palito hasta la cabeza."""
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); hx, hy, _ = cam.P(x, z, 2.9); tx, ty, _ = cam.P(x, z, h)
    ty = min(ty, hy - 70 * SS)
    f = font(34, "Black"); tw = d.textlength(txt, font=f)
    d.line((hx, hy, tx, ty + 24 * SS), fill=(*col, int(230 * a)), width=int(3 * SS))
    d.rounded_rectangle((tx - tw / 2 - 18 * SS, ty - 26 * SS, tx + tw / 2 + 18 * SS, ty + 26 * SS), radius=12 * SS, fill=(*col, int(245 * a)))
    d.text((tx, ty), txt, font=f, fill=(*fg, int(255 * a)), anchor="mm")

# ------------------------------------------------------------------ efectos nuevos (v3.4, semana 23–29 nov)
def heatmap(b, cam, blobs, col=(255, 96, 56), a=1.0):
    """mapa de calor a ras de suelo: blobs = [(x, z, radio, peso 0..1)]. Varias capas difuminadas se suman."""
    if a <= .02: return
    layer = Image.new("RGBA", b.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    for x, z, r, w in blobs:
        for k, al in ((1.0, 34), (.62, 46), (.3, 58)):
            d.polygon([cam.P(px, pz)[:2] for px, pz in arc(x, z, max(.4, r * k), 0, 360, 26)], fill=(*col, int(al * w * a)))
    b.alpha_composite(layer.filter(ImageFilter.GaussianBlur(16 * SS)))

def redcard(b, t, t0, dur=1.7, txt="ROJA", sub=None, y=640):
    """tarjeta roja que gira hasta ponerse de frente, con el motivo debajo."""
    u = t - t0
    if u < 0 or u > dur: return
    d = ImageDraw.Draw(b, "RGBA"); out = 1 - ease((u - (dur - .4)) / .4)
    sx = abs(math.cos(min(1.0, u / .5) * 3 * math.pi / 2)) if u < .5 else 1.0
    w, h = 150 * SS * max(.05, sx), 215 * SS; cx, cy = W2 / 2, y * SS
    d.rounded_rectangle((cx - w, cy - h, cx + w, cy + h), radius=16 * SS, fill=(222, 32, 40, int(250 * out)))
    if sx > .55:
        k = min(1.0, (u - .35) / .3)
        if k > .05:
            d.text((cx, cy + h + 92 * SS), txt, font=font(104 * (.7 + .3 * k), "Black"), fill=(*WHT, int(255 * out * k)), anchor="mm")
            if sub: d.text((cx, cy + h + 182 * SS), sub, font=font(44, "Bold"), fill=(*YEL, int(255 * out * k)), anchor="mm")

# ------------------------------------------------------------------ vídeo real / IA dentro del cine (v3.4, serie "la vida del entrenador")
VID_EXT = (".mp4", ".mov", ".m4v", ".webm")
IMG_EXT = (".jpg", ".jpeg", ".png", ".webp")

class Clip:
    """Clip de vídeo (grabado por Miguel o generado con IA) como fondo a pantalla completa.
    Se lee en orden con ffmpeg (barato en el render secuencial); recorta a 9:16, hace un zoom lento
    y lo etalona al look del canal (más oscuro, algo desaturado). Si el archivo aún no existe,
    pinta un marcador con la descripción del plano para poder previsualizar el montaje."""
    def __init__(s, path, label="", zoom=(1.0, 1.08), grade=.82, sat=.85, start=0.0):
        if path and not os.path.isfile(path):                # vale cualquier formato con el mismo nombre: vídeo o foto
            import glob
            alt = sorted(glob.glob(os.path.splitext(path)[0] + ".*")); alt = [a for a in alt if a.lower().endswith(VID_EXT + IMG_EXT)]
            if alt: path = alt[0]
        s.path, s.label, s.zoom, s.grade, s.sat, s.start = path, label, zoom, grade, sat, start
        s.ok = bool(path) and os.path.isfile(path); s.p = None; s.pos = -1; s.last = None; s.img = None
        if s.ok and path.lower().endswith(IMG_EXT):          # foto: se anima con zoom lento (efecto Ken Burns)
            from PIL import ImageOps
            im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
            s.img = ImageOps.fit(im, (W, H), Image.LANCZOS); s.dur = 99.0; s.zoom = (zoom[0], max(zoom[1], 1.12))
        elif s.ok:
            r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True)
            s.dur = float(r.stdout.strip() or 5)
    def _open(s, t):
        if s.p: s.p.kill()
        s.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{s.start + t:.3f}", "-i", s.path, "-an",
                                "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS}",
                                "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        s.pos = int(round(t * FPS)) - 1
    def raw(s, t):
        t = t % max(.5, s.dur - s.start - .05)              # si el plano dura más que el clip, vuelve a empezar
        k = int(round(t * FPS))
        if s.p is None or k <= s.pos - 1 or k > s.pos + 45: s._open(t)
        while s.pos < k:
            buf = s.p.stdout.read(W * H * 3)
            if len(buf) < W * H * 3: s._open(0); buf = s.p.stdout.read(W * H * 3)
            s.last = buf; s.pos += 1
        return Image.frombytes("RGB", (W, H), s.last)
    def frame(s, t, u):
        """t: segundos dentro del plano; u: 0..1 avance del plano (para el zoom)."""
        if not s.ok:
            im = Image.new("RGBA", (W2, H2), (24, 30, 36, 255)); d = ImageDraw.Draw(im)
            for i in range(0, W2 + H2, 120 * SS): d.line((i, 0, i - H2, H2), fill=(30, 37, 44, 255), width=int(40 * SS))
            d.text((W2 / 2, 1060 * SS), "PLANO PENDIENTE", font=font(40, "Bold"), fill=(*YEL, 255), anchor="mm")
            y = 1130 * SS
            for ln in _wrap(d, s.label, font(36, "SemiBold"), 860 * SS):
                d.text((W2 / 2, y), ln, font=font(36, "SemiBold"), fill=(*WHT, 230), anchor="mm"); y += 50 * SS
            return im
        im = s.img.copy() if s.img is not None else s.raw(t); z = s.zoom[0] + (s.zoom[1] - s.zoom[0]) * ease(u)
        if abs(z - 1) > .002:
            cw, ch = W / z, H / z; im = im.crop(((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2))
        im = im.resize((W2, H2), Image.BILINEAR)
        a = np.asarray(im).astype(np.float32); g = a.mean(axis=2, keepdims=True)
        a = (g + (a - g) * s.sat) * s.grade; a[..., 2] *= 1.04
        return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB").convert("RGBA")

def _wrap(d, txt, f, maxw):
    out, cur = [], ""
    for w in txt.split():
        if cur and d.textlength(cur + " " + w, font=f) > maxw: out.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    return out + ([cur] if cur else [])

def rec_tag(b, txt="Recreación", y=412, a=1.0):
    """chip pequeño arriba a la izquierda: avisa de que el plano es recreación (IA) y no imagen real."""
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(26, "Bold"); tw = d.textlength(txt, font=f); x0 = 64 * SS
    d.rounded_rectangle((x0, (y - 22) * SS, x0 + tw + 56 * SS, (y + 22) * SS), radius=22 * SS, fill=(14, 18, 22, int(200 * a)))
    d.ellipse((x0 + 16 * SS, (y - 6) * SS, x0 + 28 * SS, (y + 6) * SS), fill=(230, 40, 50, int(255 * a)))
    d.text((x0 + 40 * SS, y * SS), txt, font=f, fill=(*WHT, int(235 * a)), anchor="lm")

def roster(b, t, t0, t1, n=18, out=(), cross_at=None, title="CONVOCATORIA", y=560):
    """lista de dorsales (sin nombres: son menores); los de 'out' se tachan en rojo a partir de cross_at, uno tras otro."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3))
    cols = 3; rows = math.ceil(n / cols); cw, rh = 280, 104; x0 = W2 / 2 - cols * cw * SS / 2
    d.rounded_rectangle((x0 - 30 * SS, (y - 80) * SS, W2 - x0 + 30 * SS, (y + rows * rh + 20) * SS), radius=28 * SS, fill=(246, 244, 238, int(242 * k)))
    d.text((W2 / 2, (y - 30) * SS), title, font=font(40, "Black"), fill=(*NAVY, int(255 * k)), anchor="mm")
    for i in range(n):
        u = ease((t - t0 - .15 - i * .04) / .25) * k
        cx = x0 + (i % cols + .5) * cw * SS; cy = (y + 40 + (i // cols) * rh) * SS
        dead = cross_at is not None and (i + 1) in out
        e = ease((t - cross_at - list(out).index(i + 1) * .28) / .25) if dead else 0.0
        col = tuple(int(NAVY[j] + (150 - NAVY[j]) * e) for j in range(3))
        d.text((cx, cy), f"Nº {i + 1}", font=font(46, "Black"), fill=(*col, int(255 * u)), anchor="mm")
        if dead:
            if e > .01: d.line((cx - 95 * SS, cy + 4 * SS, cx - 95 * SS + 190 * SS * e, cy - 4 * SS), fill=(222, 32, 40, int(255 * k)), width=int(9 * SS))

def chat(b, t, t0, t1, msgs, y=600):
    """burbujas de mensaje genéricas (sin app ni nombres reales) que entran una a una: msgs = [(texto, quien)]."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = 1 - ease((t - t1 + .3) / .3); f = font(40, "SemiBold"); fw = font(26, "Bold"); yy = y * SS
    for i, (txt, who) in enumerate(msgs):
        u = back((t - t0 - i * .9) / .35); a = min(1, max(0, u)) * k
        if a <= .02: continue
        lines = _wrap(d, txt, f, 720 * SS); h = (len(lines) * 52 + 70) * SS; x0 = 90 * SS
        w = max(d.textlength(l, font=f) for l in lines) + 70 * SS
        d.rounded_rectangle((x0, yy, x0 + w, yy + h), radius=30 * SS, fill=(250, 250, 250, int(245 * a)))
        d.text((x0 + 36 * SS, yy + 30 * SS), who, font=fw, fill=(120, 126, 132, int(255 * a)), anchor="lm")
        for j, l in enumerate(lines): d.text((x0 + 36 * SS, yy + (78 + j * 52) * SS), l, font=f, fill=(*NAVY, int(255 * a)), anchor="lm")
        yy += h + 30 * SS

# ------------------------------------------------------------------ efectos nuevos (v3.5, semana 23–29 nov)
def stopwatch(b, t, t0, t1, m0, m1, label, sub=None, y=760):
    """cronómetro de partido: esfera de 90' con la aguja que corre de m0 a m1; el tramo recorrido se pinta
    en amarillo y el minuto grande va contando. Para 'dos goles en dos minutos' y similares."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .3) * (1 - ease((t - t1 + .3) / .3))
    d.rectangle((0, (y - 330) * SS, W2, (y + 330) * SS), fill=(*BG, int(175 * k)))
    cx, cy, R = W2 / 2, (y - 40) * SS, 230 * SS
    u = ease((t - t0 - .35) / 1.2); m = m0 + (m1 - m0) * u
    d.ellipse((cx - R, cy - R, cx + R, cy + R), outline=(60, 68, 78, int(255 * k)), width=int(26 * SS))
    for i in range(0, 91, 5):                                         # marcas cada 5 minutos
        a = math.radians(-90 + 360 * i / 90); r0 = R - (40 if i % 15 == 0 else 26) * SS
        d.line((cx + r0 * math.cos(a), cy + r0 * math.sin(a), cx + (R - 14 * SS) * math.cos(a), cy + (R - 14 * SS) * math.sin(a)),
               fill=(*WHT, int(150 * k)), width=int((5 if i % 15 == 0 else 3) * SS))
    a0, a1 = -90 + 360 * m0 / 90, -90 + 360 * m / 90
    if a1 - a0 < 4: a1 = a0 + 4                                       # que el tramo se vea aunque sean 2 minutos
    d.arc((cx - R, cy - R, cx + R, cy + R), a0, a1, fill=(*YEL, int(255 * k)), width=int(30 * SS))
    a = math.radians(a1)
    d.line((cx, cy, cx + (R - 50 * SS) * math.cos(a), cy + (R - 50 * SS) * math.sin(a)), fill=(*YEL, int(255 * k)), width=int(9 * SS))
    d.ellipse((cx - 14 * SS, cy - 14 * SS, cx + 14 * SS, cy + 14 * SS), fill=(*YEL, int(255 * k)))
    f = font(120, "Black"); txt = f"{int(round(m))}'"
    d.text((cx + 6 * SS, cy + 6 * SS), txt, font=f, fill=(0, 0, 0, int(190 * k)), anchor="mm")
    d.text((cx, cy), txt, font=f, fill=(*WHT, int(255 * k)), anchor="mm")
    kk = back((t - t0 - 1.1) / .35)
    if kk > .05:
        fb = font(64 * min(1.0, kk), "Black"); tw = d.textlength(label, font=fb); ly = (y + 250) * SS
        d.rounded_rectangle((W2 / 2 - tw / 2 - 30 * SS, ly - 48 * SS, W2 / 2 + tw / 2 + 30 * SS, ly + 48 * SS), radius=18 * SS, fill=(*YEL, int(255 * k)))
        d.text((W2 / 2, ly), label, font=fb, fill=(*NAVY, int(255 * k)), anchor="mm")
        if sub: d.text((W2 / 2, ly + 92 * SS), sub, font=font(40, "Bold"), fill=(*WHT, int(235 * k)), anchor="mm")

def spark(b, cam, x, z, t, t0, col=(255, 204, 0), dur=.7, y=.6):
    """chispazo donde el balón toca a un defensor y cambia de dirección (desvío): rayos que salen y se apagan."""
    u = (t - t0) / dur
    if not (0 <= u < 1): return
    d = ImageDraw.Draw(b, "RGBA"); px, py, sc = cam.P(x, z, y); a = 1 - ease(u)
    r0, r1 = (6 + 30 * u) * sc * SS * .12 + 10 * SS, (14 + 70 * ease(u)) * sc * SS * .12 + 30 * SS
    for i in range(10):
        ang = math.radians(i * 36 + 12)
        d.line((px + r0 * math.cos(ang), py + r0 * math.sin(ang), px + r1 * math.cos(ang), py + r1 * math.sin(ang)),
               fill=(*col, int(255 * a)), width=int(5 * SS))
    rr = r1 * .55; d.ellipse((px - rr, py - rr, px + rr, py + rr), outline=(*WHT, int(200 * a)), width=int(3 * SS))

# ------------------------------------------------------------------ efectos nuevos (v3.6, semana 23–29 nov)
def subboard(b, t, t0, t1, outs, ins, title="DESCANSO", y=860):
    """cartel del cuarto árbitro: tablero LED que gira hasta ponerse de frente; cada fila (SALE en rojo / ENTRA en
    verde) se enciende por turnos con un barrido. outs/ins = listas de nombres del mismo tamaño."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .3) * (1 - ease((t - t1 + .3) / .3))
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(150 * k)))
    u = t - t0; sx = min(1.0, max(.04, abs(math.sin(min(1.0, u / .45) * math.pi / 2))))
    n = len(outs); rh = 118; hh = (130 + n * rh * 2 + 40) / 2
    cx, cy = W2 / 2, y * SS; w = 430 * SS * sx; h = hh * SS
    d.rounded_rectangle((cx - w - 14 * SS, cy - h - 14 * SS, cx + w + 14 * SS, cy + h + 14 * SS), radius=26 * SS, fill=(40, 46, 54, int(255 * k)))
    d.rounded_rectangle((cx - w, cy - h, cx + w, cy + h), radius=18 * SS, fill=(6, 8, 10, int(255 * k)))
    if sx < .9: return
    for yy in range(int(cy - h), int(cy + h), int(9 * SS)):           # rejilla LED
        d.line((cx - w, yy, cx + w, yy), fill=(255, 255, 255, int(10 * k)), width=1)
    d.text((cx, cy - h + 66 * SS), title, font=font(44, "Black"), fill=(*YEL, int(255 * k)), anchor="mm")
    RED_, GRN_ = (240, 60, 60), (60, 220, 120)
    for i in range(n):
        for j, (nm, col, tag) in enumerate(((outs[i], RED_, "SALE"), (ins[i], GRN_, "ENTRA"))):
            st = t0 + .5 + i * .45 + j * .18; e = ease((t - st) / .25)
            if e <= .02: continue
            ry = cy - h + (150 + (2 * i + j) * rh) * SS
            glow = 1 + .5 * max(0, 1 - (t - st) / .4)
            d.polygon([(cx - w + 50 * SS, ry + (-18 if j else 18) * SS), (cx - w + 86 * SS, ry + (-18 if j else 18) * SS),
                       (cx - w + 68 * SS, ry + (18 if j else -18) * SS)], fill=(*col, int(255 * k * e)))
            d.text((cx - w + 110 * SS, ry), tag, font=font(30, "Bold"), fill=(*col, int(255 * k * e)), anchor="lm")
            f = font(62, "Black"); x0 = cx - w + 230 * SS; full = d.textlength(nm, font=f)
            # barrido: el nombre se enciende de izquierda a derecha
            lay = Image.new("RGBA", b.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
            ld.text((x0, ry), nm, font=f, fill=(*[min(255, int(c * glow)) for c in col], 255), anchor="lm")
            m = Image.new("L", b.size, 0); ImageDraw.Draw(m).rectangle((x0 - 4, ry - 60 * SS, x0 + full * e + 4, ry + 60 * SS), fill=int(255 * k))
            b.paste(lay, (0, 0), Image.composite(lay.getchannel("A"), Image.new("L", b.size, 0), m))
            d = ImageDraw.Draw(b, "RGBA")

def lineband(b, cam, z, col=(255, 204, 0), a=1.0, label=None, x0=-34, x1=34, zfrom=None):
    """línea defensiva luminosa de banda a banda en la altura z; si zfrom, deja la huella de dónde estaba
    y una flecha de lo que ha subido. La etiqueta va a la izquierda (fuera de la columna de iconos)."""
    if a <= .02: return
    layer = Image.new("RGBA", b.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    if zfrom is not None:
        d.line([cam.P(x, zfrom)[:2] for x in (x0, x1)], fill=(255, 255, 255, int(110 * a)), width=int(4 * SS))
        d.polygon([cam.P(x, zz)[:2] for x, zz in ((x0, zfrom), (x1, zfrom), (x1, z), (x0, z))], fill=(*col, int(34 * a)))
    d.polygon([cam.P(x, zz)[:2] for x, zz in ((x0, z - .9), (x1, z - .9), (x1, z + .9), (x0, z + .9))], fill=(*col, int(150 * a)))
    b.alpha_composite(layer.filter(ImageFilter.GaussianBlur(5 * SS)))
    d = ImageDraw.Draw(b, "RGBA"); d.line([cam.P(x, z)[:2] for x in (x0, x1)], fill=(*col, int(255 * a)), width=int(5 * SS))
    if zfrom is not None and abs(z - zfrom) > 2:
        for xa in (-14, 14):
            p, q = cam.P(xa, zfrom)[:2], cam.P(xa, z - 1.2)[:2]
            d.line((p, q), fill=(*col, int(230 * a)), width=int(6 * SS))
            ang = math.atan2(q[1] - p[1], q[0] - p[0]); s = 22 * SS
            d.polygon([q, (q[0] - s * math.cos(ang - .5), q[1] - s * math.sin(ang - .5)), (q[0] - s * math.cos(ang + .5), q[1] - s * math.sin(ang + .5))], fill=(*col, int(230 * a)))
    if label:
        px, py, _ = cam.P(x0 + 6, z); px = max(px, 70 * SS); f = font(34, "Black"); tw = d.textlength(label, font=f)
        py -= 46 * SS
        d.rounded_rectangle((px, py - 26 * SS, px + tw + 36 * SS, py + 26 * SS), radius=12 * SS, fill=(*col, int(245 * a)))
        d.text((px + 18 * SS, py), label, font=f, fill=(*NAVY, int(255 * a)), anchor="lm")

# ------------------------------------------------------------------ efectos nuevos (v3.7, semana 23–29 nov)
def ghost(b, cam, x, z, col, name, a=1.0, t=0.0, tag="BAJA"):
    """jugador ausente (lesionado/baja): silueta hueca y translúcida con contorno discontinuo que respira,
    una cruz roja sobre la cabeza y su nombre con la etiqueta BAJA. Para enseñar el hueco que deja en el once."""
    if a <= .02: return
    layer = Image.new("RGBA", b.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    gx, gy, sc = cam.P(x, z); _, hy, _ = cam.P(x, z, 2.5); _, my, _ = cam.P(x, z, 1.2)
    r = 1.05 * sc * SS; bw = max(r * 1.15, 3.5 * SS); hr = max(r * 1.25, 9 * SS)
    pulse = .75 + .25 * math.sin(t * 5 + x)
    d.ellipse((gx - r * 1.6, gy - r * .55, gx + r * 1.6, gy + r * .55), outline=(*col, int(150 * a)), width=int(2 * SS))
    d.rounded_rectangle((gx - bw, min(my, gy - 1), gx + bw, gy), radius=bw * .9, fill=(*col, int(55 * a * pulse)))
    n = 18                                                              # cabeza: contorno discontinuo
    for i in range(0, n, 2):
        a0, a1 = 360 * i / n + t * 40, 360 * (i + 1) / n + t * 40
        d.arc((gx - hr, hy - hr, gx + hr, hy + hr), a0, a1, fill=(*col, int(235 * a)), width=int(4 * SS))
    d.ellipse((gx - hr * .8, hy - hr * .8, gx + hr * .8, hy + hr * .8), fill=(*col, int(45 * a * pulse)))
    s = hr * .55; R_ = (240, 50, 56, int(255 * a))
    d.line((gx - s, hy - s, gx + s, hy + s), fill=R_, width=int(5 * SS)); d.line((gx - s, hy + s, gx + s, hy - s), fill=R_, width=int(5 * SS))
    b.alpha_composite(layer)
    d = ImageDraw.Draw(b, "RGBA"); f = font(max(22, min(32, hr / SS * 1.4)), "Bold"); ft = font(22, "Black")
    ty = hy - hr - 24 * SS; tw = d.textlength(name, font=f); gw = d.textlength(tag, font=ft) + 20 * SS
    x0 = gx - (tw + gw + 34 * SS) / 2
    d.rounded_rectangle((x0, ty - 20 * SS, x0 + tw + gw + 34 * SS, ty + 18 * SS), radius=10 * SS, fill=(0, 0, 0, int(175 * a)))
    d.text((x0 + 12 * SS, ty), name, font=f, fill=(*WHT, int(200 * a)), anchor="lm")
    bx = x0 + tw + 22 * SS
    d.rounded_rectangle((bx, ty - 14 * SS, bx + gw, ty + 13 * SS), radius=7 * SS, fill=(240, 50, 56, int(240 * a)))
    d.text((bx + gw / 2, ty), tag, font=ft, fill=(*WHT, int(255 * a)), anchor="mm")

def passline(b, cam, p, q, t, t0, dur=.6, col=(255, 204, 0), a=1.0, hold=1.2, w=5):
    """pase que se dibuja: trazo discontinuo que avanza de p a q mientras viaja el balón, con un aro que se
    abre en el punto de llegada y se queda marcado 'hold' segundos antes de apagarse."""
    if t < t0: return
    u = min(1.0, (t - t0) / dur); fade = a * (1 - ease((t - t0 - dur - hold) / .35))
    if fade <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); n = 26
    for i in range(0, n, 2):
        u0, u1 = i / n, (i + 1) / n
        if u0 > u: break
        d.line([cam.P(*lerp2(p, q, u0))[:2], cam.P(*lerp2(p, q, min(u, u1)))[:2]], fill=(*col, int(245 * fade)), width=int(w * SS))
    hx, hy, _ = cam.P(*lerp2(p, q, u)); d.ellipse((hx - 7 * SS, hy - 7 * SS, hx + 7 * SS, hy + 7 * SS), fill=(*col, int(255 * fade)))
    if u >= 1:
        k = ease((t - t0 - dur) / .35); rr = 1.2 + 2.2 * k
        q2 = [cam.P(px, pz)[:2] for px, pz in arc(q[0], q[1], rr, 0, 360, 36)]
        d.line(q2, fill=(*col, int(235 * fade * (1 - .4 * k))), width=int(4 * SS), joint="curve")

# ------------------------------------------------------------------ efectos nuevos (v3.8, semana 23–29 nov)
def outnumber(b, t, t0, t1, nL, nR, colL, colR, labL, labR, out_at=None, y=600):
    """contador de superioridad: dos filas de muñecos con los colores de cada club; en la fila del que se queda
    con uno menos, un muñeco se apaga con una cruz roja (en out_at) y el marcador grande pasa a 'nL v nR'."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .3) * (1 - ease((t - t1 + .3) / .3))
    if k <= .02: return
    out_at = t0 + .6 if out_at is None else out_at; gone = ease((t - out_at) / .35)
    x0, x1 = 90 * SS, W2 - 160 * SS; h = 250
    d.rounded_rectangle((x0, (y - 40) * SS, x1, (y + h) * SS), radius=26 * SS, fill=(14, 18, 22, int(225 * k)))
    nr_show = nR if gone < .5 else nR
    big = f"{nL} v {nR if gone >= .5 else nR + 1}"
    d.text((x0 + 40 * SS, (y + 4) * SS), "SUPERIORIDAD", font=font(28, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    kb = back((t - out_at) / .35) if gone > 0 else 1.0
    d.text((x1 - 40 * SS, (y + 4) * SS), big, font=font(56 * (.8 + .2 * min(1.2, kb)), "Black"), fill=(*WHT, int(255 * k)), anchor="rm")
    for row, (n, col, lab, drop) in enumerate(((nL, colL, labL, False), (nR + 1, colR, labR, True))):
        yy = (y + 90 + row * 92) * SS
        d.text((x0 + 40 * SS, yy), lab, font=font(34, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
        sx = x0 + 250 * SS; step = (x1 - 40 * SS - sx) / 11
        for i in range(n):
            u = ease((t - t0 - .05 * i) / .25) * k; cx = sx + step * (i + .5)
            dead = drop and i == n - 1
            a = u * (1 - .78 * gone) if dead else u
            r = 17 * SS
            d.rounded_rectangle((cx - r * .8, yy - r * .1, cx + r * .8, yy + r * 1.5), radius=r * .7, fill=(*[int(c * .78) for c in col], int(255 * a)))
            d.ellipse((cx - r * .75, yy - r * 1.6, cx + r * .75, yy - r * .1), fill=(*col, int(255 * a)))
            if dead and gone > .02:
                s_ = r * 1.3 * gone; RC = (240, 50, 56, int(255 * k))
                d.line((cx - s_, yy - s_ * .5, cx + s_, yy + s_ * 1.1), fill=RC, width=int(6 * SS))
                d.line((cx - s_, yy + s_ * 1.1, cx + s_, yy - s_ * .5), fill=RC, width=int(6 * SS))

def drillboard(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90': pizarra de la tarea de entrenamiento vista desde arriba. Mini campo con tres pasillos,
    ataque (colA) contra defensa (colD) y porteros; el balón viaja de pasillo en pasillo con el pase dibujándose,
    la defensa bascula y al final hay remate. Debajo, las reglas (rows, con *clave* en amarillo) caen una a una."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    # mini campo: 40x30 (largo en horizontal), de x=110 a x=910, y de y-90 a y+410
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(26, 40, 34, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    for j in (1, 2):                                                  # pasillos (discontinuo, horizontales)
        yy = Y0 + (Y1 - Y0) * j / 3
        for xx in range(int(X0), int(X1), int(36 * SS)):
            d.line((xx, yy, min(X1, xx + 18 * SS), yy), fill=(*YEL, int(150 * kp)), width=int(3 * SS))
    gh = (Y1 - Y0) * .26
    for gx in (X0, X1):
        d.rectangle((gx - 10 * SS, (Y0 + Y1) / 2 - gh / 2, gx + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    ph = min(1.0, max(0.0, (u - .5) / 2.6))                           # 0..1: el balón cambia de pasillo y remata
    A = [(.30, .16), (.52, .14), (.28, .50), (.55, .52), (.32, .84), (.74, .82)]
    D = [(.66, .28), (.66, .56), (.80, .40), (.56, .34), (.58, .70)]
    sw = ease(min(1, ph * 1.4))                                       # la defensa bascula hacia abajo
    D = [(x, y_ + .14 * sw) for x, y_ in D]; A[5] = (.74 + .08 * ease(max(0, ph - .55) / .45), .82)
    seq = [A[1], A[3], A[2], A[4], A[5]]; nseg = len(seq) - 1
    s_ = min(nseg - 1e-6, ph * nseg); i = int(s_); fr = s_ - i
    for (x, y_), col in (((.04, .5), colA), ((.96, .5), colD)):     # porteros: cada uno en su portería
        cx, cy = P(x, y_); d.ellipse((cx - 16 * SS, cy - 16 * SS, cx + 16 * SS, cy + 16 * SS), fill=(*col, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    for a_, b_ in zip(seq[:i + 1], seq[1:i + 2]):                     # pases ya dados
        e = 1.0 if (a_, b_) != (seq[i], seq[i + 1]) else fr
        pa, pb = P(*a_), P(*b_); pm = (pa[0] + (pb[0] - pa[0]) * e, pa[1] + (pb[1] - pa[1]) * e)
        d.line((pa, pm), fill=(*YEL, int(230 * kp)), width=int(5 * SS))
    for x, y_ in D:
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colD, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    for x, y_ in A:
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colA, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    if ph < 1:
        pa, pb = P(*seq[i]), P(*seq[i + 1]); bx, by = pa[0] + (pb[0] - pa[0]) * fr, pa[1] + (pb[1] - pa[1]) * fr
    else:
        sh = ease(min(1, (u - 3.1) / .35)); pa, pb = P(*seq[-1]), P(.995, .5); bx, by = pa[0] + (pb[0] - pa[0]) * sh, pa[1] + (pb[1] - pa[1]) * sh
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False

# ------------------------------------------------------------------ modo PIZARRA (v3.9, 27-11-2026: "más lento, más limpio, se tiene que leer")
GREY = (96, 104, 114)
def caption(b, t, caps, y=1360, hold=1.6, size=62, maxw=900):
    """subtítulo tranquilo: la frase entera a la vez (no palabra a palabra), una sola línea sobre una píldora oscura,
    *clave* en amarillo. caps = [(t0, t1, 'texto con *clave*')]. Si t1 es None, se queda 'hold' s."""
    cur = None
    for c in caps:
        t1 = c[1] if c[1] is not None else c[0] + hold
        if c[0] <= t < t1: cur = (c[0], t1, c[2])
    if not cur: return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - cur[0]) / .18) * (1 - ease((t - cur[1] + .15) / .15))
    if k <= .02: return
    f = font(size, "Black"); words = cur[2].split(); on = False; parts = []
    for w in words:
        st = w.startswith("*"); on = on or st; en = w.rstrip(".,:;!?¿¡…").endswith("*") or (st and w.count("*") == 2)
        parts.append((w.replace("*", ""), on)); on = on and not en
    sp = d.textlength(" ", font=f); tw = sum(d.textlength(p, font=f) for p, _ in parts) + sp * (len(parts) - 1)
    scale = min(1.0, maxw * SS / max(1, tw)); f = font(size * scale, "Black")
    tw = sum(d.textlength(p, font=f) for p, _ in parts) + d.textlength(" ", font=f) * (len(parts) - 1); sp = d.textlength(" ", font=f)
    yy = y * SS - (1 - k) * 14 * SS; padx, h = 34 * SS, 58 * SS * scale + 22 * SS
    d.rounded_rectangle((W2 / 2 - tw / 2 - padx, yy - h, W2 / 2 + tw / 2 + padx, yy + h), radius=h, fill=(8, 10, 12, int(205 * k)))
    x = W2 / 2 - tw / 2
    for p, key in parts:
        d.text((x, yy), p, font=f, fill=(*(YEL if key else WHT), int(255 * k)), anchor="lm"); x += d.textlength(p, font=f) + sp

def question_top(b, t, t0, l1, l2, kicker=None, top=250):
    """la pregunta del vídeo, fija arriba todo el rato (lo que en el feed decide si te quedas)."""
    if t < t0: return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .4)
    if kicker: d.text((W2 / 2, (top - 10) * SS), kicker, font=font(28, "Bold"), fill=(*YEL, int(230 * k)), anchor="mm")
    for j, (txt, col) in enumerate(((l1, WHT), (l2, YEL))):
        f = font(58, "Black"); yy = (top + 50 + 66 * j) * SS
        d.text((W2 / 2 + 3 * SS, yy + 4 * SS), txt, font=f, fill=(0, 0, 0, int(170 * k)), anchor="mm")
        d.text((W2 / 2, yy), txt, font=f, fill=(*col, int(255 * k)), anchor="mm")

# ------------------------------------------------------------------ mejora visual (v3.10, semana 23–29 nov)
def gap(b, cam, x, z0, z1, col=(255, 204, 0), a=1.0, label=None, grow=1.0, label_z=None):
    """distancia entre líneas: una cota vertical (línea con topes en z0 y z1) a la altura x, que se estira con 'grow'
    (0..1) y una etiqueta corta al lado (HUECO, JUNTOS); con label_z, la etiqueta va a esa altura, pegada a la cota
    (para no taparse con jugadores). Para que se vea de un vistazo si un bloque está largo o corto,
    sin flechas ni zonas extra encima de los jugadores."""
    if a <= .02: return
    zz = z0 + (z1 - z0) * max(0.0, min(1.0, grow))
    d = ImageDraw.Draw(b, "RGBA"); p, q = cam.P(x, z0)[:2], cam.P(x, zz)[:2]
    d.line((p, q), fill=(0, 0, 0, int(120 * a)), width=int(11 * SS))
    d.line((p, q), fill=(*col, int(250 * a)), width=int(6 * SS))
    for (px, py), ok in ((p, True), (q, grow >= .98)):
        if ok: d.line((px - 22 * SS, py, px + 22 * SS, py), fill=(*col, int(250 * a)), width=int(6 * SS))
    if label and grow >= .6:
        k = a * ease((grow - .6) / .4); mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
        f = font(36, "Black"); tw = d.textlength(label, font=f); x0 = mx + 26 * SS
        if label_z is not None: mx, my = cam.P(x, label_z)[:2]; x0 = max(40 * SS, mx - 18 * SS)
        if x0 + tw + 40 * SS > W2 - 150 * SS: x0 = mx - 26 * SS - tw - 36 * SS      # nunca en la columna de iconos
        d.rounded_rectangle((x0, my - 28 * SS, x0 + tw + 36 * SS, my + 28 * SS), radius=12 * SS, fill=(*col, int(245 * k)))
        d.text((x0 + 18 * SS, my), label, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")

def drillboard_press(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90' para tareas de PRESIÓN: mini campo en tres FRANJAS (a lo largo). El equipo que presiona (colA)
    empieza estirado por las tres franjas, se junta en las dos de arriba (se ilumina la zona válida), roba y remata.
    Debajo, las reglas caen una a una (como drillboard)."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(26, 40, 34, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    ph = min(1.0, max(0.0, (u - .6) / 2.4))                            # 0..1: se junta, roba y remata
    jn = ease(min(1, ph / .45))                                       # se junta
    if jn > .05:                                                      # zona válida: las dos franjas de arriba
        lay = Image.new("RGBA", b.size, (0, 0, 0, 0))
        ImageDraw.Draw(lay).rectangle((P(1 / 3, 0)[0], Y0 + 3 * SS, X1 - 3 * SS, Y1 - 3 * SS), fill=(*YEL, int(46 * kp * jn)))
        ImageDraw.Draw(lay).rectangle((P(2 / 3, 0)[0], Y0 + 3 * SS, X1 - 3 * SS, Y1 - 3 * SS), fill=(*YEL, int(40 * kp * jn)))
        b.alpha_composite(lay); d = ImageDraw.Draw(b, "RGBA")
        d.text((P(5 / 6, 0)[0], Y0 + 34 * SS), "ROBO = x2", font=font(30, "Black"), fill=(*YEL, int(255 * kp * jn)), anchor="mm")
    for j in (1, 2):                                                  # franjas (discontinuo, verticales)
        xx = X0 + (X1 - X0) * j / 3
        for yy in range(int(Y0), int(Y1), int(36 * SS)):
            d.line((xx, yy, xx, min(Y1, yy + 18 * SS)), fill=(*YEL, int(150 * kp)), width=int(3 * SS))
    gh = (Y1 - Y0) * .26
    for gx in (X0, X1):
        d.rectangle((gx - 10 * SS, (Y0 + Y1) / 2 - gh / 2, gx + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    A0 = [(.16, .30), (.16, .70), (.42, .22), (.42, .78), (.62, .40), (.66, .62)]      # estirado
    A1 = [(.44, .30), (.44, .70), (.60, .22), (.62, .76), (.80, .42), (.82, .60)]      # junto, arriba
    A = [lerp2(p, q, jn) for p, q in zip(A0, A1)]
    D = [(.90, .34), (.90, .66), (.76, .18), (.74, .82), (.66, .50), (.56, .30)]
    rob = ease(min(1, max(0, ph - .45) / .2)); shot = ease(min(1, max(0, ph - .7) / .3))
    bx, by = P(*lerp2((.90, .66), (.82, .60), rob)); 
    if shot > 0: bx, by = P(*lerp2((.82, .60), (.995, .5), shot))
    for (x, y_), col in (((.04, .5), colA), ((.96, .5), colD)):
        cx, cy = P(x, y_); d.ellipse((cx - 16 * SS, cy - 16 * SS, cx + 16 * SS, cy + 16 * SS), fill=(*col, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    for x, y_ in D:
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colD, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    for x, y_ in A:
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colA, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    if .45 < ph < .75:
        cx, cy = P(.84, .62); r = (16 + 40 * (ph - .45) / .3) * SS
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(*YEL, int(230 * kp * (1 - (ph - .45) / .3))), width=int(4 * SS))
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False

# ------------------------------------------------------------------ mejora visual (v3.11, 29-11-2026: "ocupar el área")
def drillboard_area(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90' para tareas de OCUPAR EL ÁREA: mini campo con el área de la portería rival marcada. El que
    ataca (colA) mueve el balón por fuera; dos atacantes pisan el área (el área se ilumina y aparece '2 DENTRO'),
    pase final a uno de ellos y remate. Debajo, las reglas caen una a una (como drillboard)."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(26, 40, 34, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    ph = min(1.0, max(0.0, (u - .6) / 2.8))                            # 0..1: circula, pisan el área, pase final, remate
    inn = ease(min(1, max(0, ph - .32) / .3))                         # los dos entran al área
    AX0, AY0, AY1 = .80, .22, .78                                     # área (en fracciones del mini campo)
    if inn > .05:
        lay = Image.new("RGBA", b.size, (0, 0, 0, 0))
        ImageDraw.Draw(lay).rectangle((P(AX0, AY0)[0], P(AX0, AY0)[1], X1 - 3 * SS, P(AX0, AY1)[1]), fill=(*YEL, int(56 * kp * inn)))
        b.alpha_composite(lay); d = ImageDraw.Draw(b, "RGBA")
    ac = (*YEL, int((150 + 100 * inn) * kp))
    d.rectangle((P(AX0, AY0), P(1, AY1)), outline=ac, width=int(4 * SS))
    if inn > .05:
        d.text((P(.90, 0)[0], Y0 + 34 * SS), "2 DENTRO", font=font(30, "Black"), fill=(*YEL, int(255 * kp * inn)), anchor="mm")
    gh = (Y1 - Y0) * .26
    for gx in (X0, X1):
        d.rectangle((gx - 10 * SS, (Y0 + Y1) / 2 - gh / 2, gx + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    A = [(.30, .22), (.48, .12), (.30, .78), (.56, .88), (.62, .50), (.66, .30)]
    IN = {4: (.88, .58), 5: (.87, .38)}
    A = [lerp2(p, IN[i], inn) if i in IN else p for i, p in enumerate(A)]
    D = [(.88, .40), (.88, .62), (.74, .50), (.70, .24), (.72, .78), (.60, .44)]
    seq = [A[1], A[0], A[2], A[3]]; nseg = len(seq) - 1                # circula por fuera
    cph = min(1.0, ph / .55); s_ = min(nseg - 1e-6, cph * nseg); i = int(s_); fr = s_ - i
    fin = ease(min(1, max(0, ph - .62) / .16)); shot = ease(min(1, max(0, ph - .82) / .18))
    for (x, y_), col in (((.04, .5), colA), ((.96, .5), colD)):
        cx, cy = P(x, y_); d.ellipse((cx - 16 * SS, cy - 16 * SS, cx + 16 * SS, cy + 16 * SS), fill=(*col, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    for a_, b_ in zip(seq[:i + 1], seq[1:i + 2]):
        e = 1.0 if (a_, b_) != (seq[i], seq[i + 1]) else fr
        pa, pb = P(*a_), P(*b_); pm = (pa[0] + (pb[0] - pa[0]) * e, pa[1] + (pb[1] - pa[1]) * e)
        d.line((pa, pm), fill=(*YEL, int(150 * kp)), width=int(4 * SS))
    if fin > 0:                                                       # pase final, al que está dentro
        pa, pb = P(*A[3]), P(*A[4]); pm = (pa[0] + (pb[0] - pa[0]) * fin, pa[1] + (pb[1] - pa[1]) * fin)
        d.line((pa, pm), fill=(*YEL, int(240 * kp)), width=int(6 * SS))
    for x, y_ in D:
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colD, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    for j, (x, y_) in enumerate(A):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colA, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
        if j in IN and inn > .5:
            r = 30 * SS; d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(*YEL, int(230 * kp * inn)), width=int(4 * SS))
    if fin <= 0:
        pa, pb = P(*seq[i]), P(*seq[i + 1]); bx, by = pa[0] + (pb[0] - pa[0]) * fr, pa[1] + (pb[1] - pa[1]) * fr
        if cph >= 1: bx, by = P(*A[3])
    elif shot <= 0:
        pa, pb = P(*A[3]), P(*A[4]); bx, by = pa[0] + (pb[0] - pa[0]) * fin, pa[1] + (pb[1] - pa[1]) * fin
    else:
        pa, pb = P(*A[4]), P(.995, .52); bx, by = pa[0] + (pb[0] - pa[0]) * shot, pa[1] + (pb[1] - pa[1]) * shot
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False

# ------------------------------------------------------------------ mejora visual (v3.12, semana 30 nov–6 dic: "el nueve que arrastra")
def tether(b, cam, p, q, col=(255, 204, 0), a=1.0, w=5):
    """marca: línea discontinua fina entre un defensor (p) y el atacante que lo arrastra (q), con un punto en cada
    extremo. Se ve de un vistazo quién sigue a quién sin poner flechas encima de los jugadores."""
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); P0, Q0 = cam.P(*p)[:2], cam.P(*q)[:2]
    L = max(1.0, math.hypot(Q0[0] - P0[0], Q0[1] - P0[1])); n = max(2, int(L / (26 * SS)))
    for i in range(0, n, 2):
        u0, u1 = i / n, min(1.0, (i + 1) / n)
        d.line(((P0[0] + (Q0[0] - P0[0]) * u0, P0[1] + (Q0[1] - P0[1]) * u0), (P0[0] + (Q0[0] - P0[0]) * u1, P0[1] + (Q0[1] - P0[1]) * u1)),
               fill=(*col, int(235 * a)), width=int(w * SS))
    for x, y in (P0, Q0):
        d.ellipse((x - 7 * SS, y - 7 * SS, x + 7 * SS, y + 7 * SS), fill=(*col, int(255 * a)))

def drillboard_drag(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90' para tareas de ARRASTRAR AL CENTRAL: mini campo (último tercio, ataque hacia la derecha) 4 contra 3
    + portero. El nueve se desmarca antes del pase y su central le sigue (marca discontinua); se abre el hueco
    (se ilumina) y el de segunda línea llega, recibe y remata ('x2'). Debajo, las reglas caen una a una."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(26, 40, 34, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    d.rectangle((P(.80, .22), P(1, .78)), outline=(*WHT, int(140 * kp)), width=int(3 * SS))
    gh = (Y1 - Y0) * .26
    d.rectangle((X1 - 10 * SS, (Y0 + Y1) / 2 - gh / 2, X1 + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    ph = min(1.0, max(0.0, (u - .6) / 2.8))                           # 0..1: arrastra, hueco, llega, pase, remate
    dr = ease(min(1, ph / .35)); gap_ = ease(min(1, max(0, ph - .3) / .2))
    ar = ease(min(1, max(0, ph - .45) / .25)); ps = ease(min(1, max(0, ph - .65) / .15)); sh_ = ease(min(1, max(0, ph - .82) / .18))
    N9 = lerp2((.74, .50), (.62, .22), dr); C1 = lerp2((.84, .50), (.70, .24), dr)       # el nueve sale, su central le sigue
    HOLE = (.78, .52)
    MID = lerp2((.40, .55), HOLE, ar); PAS = (.46, .30); WG = (.62, .86)
    C2, C3 = (.84, .72), (.70, .62)
    if gap_ > .05:
        lay = Image.new("RGBA", b.size, (0, 0, 0, 0)); cx, cy = P(*HOLE); r = 70 * SS
        ImageDraw.Draw(lay).ellipse((cx - r, cy - r, cx + r, cy + r), fill=(*YEL, int(60 * kp * gap_)))
        b.alpha_composite(lay); d = ImageDraw.Draw(b, "RGBA")
        hx, hy = P(.90, .34); d.text((hx, hy), "HUECO", font=font(30, "Black"), fill=(*YEL, int(255 * kp * gap_)), anchor="mm")
    if dr > .05:                                                       # marca: el central sigue al nueve
        pa, pb = P(*C1), P(*N9); L = math.hypot(pb[0] - pa[0], pb[1] - pa[1]); n = max(2, int(L / (22 * SS)))
        for i in range(0, n, 2):
            u0, u1 = i / n, (i + 1) / n
            d.line(((pa[0] + (pb[0] - pa[0]) * u0, pa[1] + (pb[1] - pa[1]) * u0), (pa[0] + (pb[0] - pa[0]) * u1, pa[1] + (pb[1] - pa[1]) * u1)),
                   fill=(*YEL, int(230 * kp * dr)), width=int(4 * SS))
    if ps > 0:                                                         # pase al que llega
        pa, pb = P(*PAS), P(*HOLE); pm = (pa[0] + (pb[0] - pa[0]) * ps, pa[1] + (pb[1] - pa[1]) * ps)
        d.line((pa, pm), fill=(*YEL, int(240 * kp)), width=int(6 * SS))
    cx, cy = P(.96, .5); d.ellipse((cx - 16 * SS, cy - 16 * SS, cx + 16 * SS, cy + 16 * SS), fill=(*colD, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    for x, y_ in (C1, C2, C3):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colD, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    for j, (x, y_) in enumerate((N9, MID, PAS, WG)):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colA, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
        if j == 0: d.text((cx, cy), "9", font=font(24, "Black"), fill=(*WHT, int(255 * kp)), anchor="mm")
        if j == 1 and ar > .5:
            r = 30 * SS; d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(*YEL, int(230 * kp * ar)), width=int(4 * SS))
    if ps <= 0: bx, by = P(*PAS)
    elif sh_ <= 0: pa, pb = P(*PAS), P(*HOLE); bx, by = pa[0] + (pb[0] - pa[0]) * ps, pa[1] + (pb[1] - pa[1]) * ps
    else: pa, pb = P(*HOLE), P(.995, .48); bx, by = pa[0] + (pb[0] - pa[0]) * sh_, pa[1] + (pb[1] - pa[1]) * sh_
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    if sh_ > .3:
        d.text((P(.90, 1)[0], Y1 - 34 * SS), "GOL x2", font=font(30, "Black"), fill=(*YEL, int(255 * kp * sh_)), anchor="mm")
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False

# ------------------------------------------------------------------ mejora visual (v3.13, semana 30 nov–6 dic)
def drillboard_arrive(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90' para tareas de LLEGAR DESDE ATRÁS: mini campo (último tercio, ataque hacia la derecha) 3 contra 2
    + portero. El medio espera FUERA del área (borde marcado en discontinuo, 'ESPERA'); el nueve fija a su central
    (marca discontinua); el extremo conduce y, solo cuando sale el pase, el medio arranca (estela), llega sin marca y
    remata de primeras ('LLEGA'). Debajo, las reglas caen una a una (como drillboard)."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(26, 40, 34, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    d.rectangle((P(.78, .18), P(1, .82)), outline=(*WHT, int(140 * kp)), width=int(3 * SS))
    gh = (Y1 - Y0) * .26
    d.rectangle((X1 - 10 * SS, (Y0 + Y1) / 2 - gh / 2, X1 + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    ph = min(1.0, max(0.0, (u - .6) / 2.8))                           # 0..1: conduce, pase, llega, remate
    cv = ease(min(1, ph / .35)); go = ease(min(1, max(0, ph - .38) / .32)); ps = ease(min(1, max(0, ph - .45) / .25))
    sh_ = ease(min(1, max(0, ph - .78) / .2))
    wait = 1 - ease(min(1, max(0, ph - .35) / .1))
    xa = P(.78, 0)[0]                                                  # borde del área: el medio espera fuera
    for yy in range(int(P(0, .18)[1]), int(P(0, .82)[1]), int(30 * SS)):
        d.line((xa, yy, xa, min(P(0, .82)[1], yy + 15 * SS)), fill=(*YEL, int(200 * kp)), width=int(4 * SS))
    d.text((P(.66, .10)), "ESPERA FUERA", font=font(34, "Black"), fill=(*YEL, int(255 * kp * wait)), anchor="mm")
    WG = lerp2((.56, .86), (.74, .88), cv); N9 = (.88, .32); C1 = (.92, .36); C2 = lerp2((.86, .72), (.84, .80), cv)
    ARR = (.83, .58); MID = lerp2((.58, .46), ARR, go)
    pa, pb = P(*C1), P(*N9)                                           # el nueve fija a su central
    d.line((pa, pb), fill=(*YEL, int(200 * kp)), width=int(4 * SS))
    if go > .02:                                                      # estela del que llega
        a0 = P(.58, .46); a1 = P(*MID)
        for i in range(0, 12, 2):
            u0, u1 = i / 12, (i + 1) / 12
            d.line(((a0[0] + (a1[0] - a0[0]) * u0, a0[1] + (a1[1] - a0[1]) * u0), (a0[0] + (a1[0] - a0[0]) * u1, a0[1] + (a1[1] - a0[1]) * u1)),
                   fill=(*WHT, int(160 * kp)), width=int(4 * SS))
    if ps > 0:                                                         # pase atrás al punto de llegada
        a0, a1 = P(*WG), P(*ARR); pm = (a0[0] + (a1[0] - a0[0]) * ps, a0[1] + (a1[1] - a0[1]) * ps)
        d.line((a0, pm), fill=(*YEL, int(240 * kp)), width=int(6 * SS))
    cx, cy = P(.97, .5); d.ellipse((cx - 16 * SS, cy - 16 * SS, cx + 16 * SS, cy + 16 * SS), fill=(*colD, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    for x, y_ in (C1, C2):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colD, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    for j, (x, y_) in enumerate((N9, WG, MID)):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*colA, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
        if j == 0: d.text((cx, cy), "9", font=font(24, "Black"), fill=(*WHT, int(255 * kp)), anchor="mm")
        if j == 2 and go > .5:
            r = 30 * SS; d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(*YEL, int(230 * kp * go)), width=int(4 * SS))
    if ps <= 0: bx, by = P(WG[0] + .02, WG[1] - .02)
    elif sh_ <= 0: a0, a1 = P(*WG), P(*ARR); bx, by = a0[0] + (a1[0] - a0[0]) * ps, a0[1] + (a1[1] - a0[1]) * ps
    else: a0, a1 = P(*ARR), P(.995, .56); bx, by = a0[0] + (a1[0] - a0[0]) * sh_, a0[1] + (a1[1] - a0[1]) * sh_
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    if go > .6:
        d.text((P(.64, .70)), "LLEGA", font=font(38, "Black"), fill=(*YEL, int(255 * kp * min(1, (go - .6) / .3))), anchor="mm")
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False

# ------------------------------------------------------------------ modo realista (v3.14, semana 30 nov–6 dic)
# Césped de verdad, conos naranjas en 3D, jugadores con cuerpo (piernas que corren, pantalón, camiseta, cabeza),
# marcador de estadio. Para historias de entrenamiento/partido donde el realismo cuenta más que la pizarra.
GRASS_A, GRASS_B, GRASS_OUT = (46, 112, 58), (52, 124, 64), (34, 86, 46)
def pitch_grass(b, cam):
    d = ImageDraw.Draw(b, "RGBA"); hx = PW / 2; L = (238, 242, 238, 235)
    def poly(pts, fill): d.polygon([cam.P(x, z)[:2] for x, z in pts], fill=fill)
    def pl(pts, w=3.0): d.line([cam.P(x, z)[:2] for x, z in pts], fill=L, width=int(w * SS), joint="curve")
    poly([(-hx - 8, -8), (hx + 8, -8), (hx + 8, PL + 8), (-hx - 8, PL + 8)], (*GRASS_OUT, 255))
    for i in range(16):
        z0, z1 = PL * i / 16, PL * (i + 1) / 16
        poly([(-hx, z0), (hx, z0), (hx, z1), (-hx, z1)], (*(GRASS_A if i % 2 else GRASS_B), 255))
    pl([(-hx, 0), (hx, 0), (hx, PL), (-hx, PL), (-hx, 0)]); pl([(-hx, PL / 2), (hx, PL / 2)])
    pl(arc(0, PL / 2, 9.15, 0, 360, 72))
    for zs, sg in ((0, 1), (PL, -1)):
        pl([(-20.15, zs), (-20.15, zs + sg * 16.5), (20.15, zs + sg * 16.5), (20.15, zs)])
        pl([(-9.15, zs), (-9.15, zs + sg * 5.5), (9.15, zs + sg * 5.5), (9.15, zs)])
        pl(arc(0, zs + sg * 11, 9.15, 37, 143, 24) if sg > 0 else arc(0, zs + sg * 11, 9.15, 217, 323, 24))
        dz = -sg * 2.0                                                   # red: fondo y laterales
        for x in [i * .9 - 3.66 for i in range(9)]:
            d.line([cam.P(x, zs, 2.44)[:2], cam.P(x, zs + dz, 1.6)[:2], cam.P(x, zs + dz, 0)[:2]], fill=(230, 236, 240, 90), width=int(1.4 * SS))
        for y in (.6, 1.2, 1.8):
            d.line([cam.P(-3.66, zs + dz, y * .66)[:2], cam.P(3.66, zs + dz, y * .66)[:2]], fill=(230, 236, 240, 80), width=int(1.4 * SS))
        g = [cam.P(x, zs, y)[:2] for x, y in ((-3.66, 0), (-3.66, 2.44), (3.66, 2.44), (3.66, 0))]
        d.line(g, fill=(250, 252, 255, 255), width=int(4.5 * SS), joint="curve")

ORANGE = (255, 122, 26)
def cone(b, cam, x, z, a=1.0, s=1.0, hi=0.0):
    """cono de entrenamiento en 3D: sombra, cuerpo naranja con lado en sombra, franja blanca y base cuadrada."""
    if a <= .02 or s <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); gx, gy, sc = cam.P(x, z); _, ty, _ = cam.P(x, z, 1.5 * s)
    r = max(.62 * s * sc * SS, 5 * SS); h = max(gy - ty, 12 * SS * s)
    d.ellipse((gx - r * 1.9, gy - r * .5, gx + r * 1.9, gy + r * .5), fill=(0, 0, 0, int(110 * a)))
    d.polygon([(gx - r * 1.35, gy), (gx + r * 1.35, gy), (gx + r * 1.15, gy - r * .42), (gx - r * 1.15, gy - r * .42)], fill=(214, 92, 12, int(255 * a)))
    top = (gx, gy - h)
    d.polygon([(gx - r, gy - r * .3), top, (gx + r, gy - r * .3)], fill=(*ORANGE, int(255 * a)))
    d.polygon([(gx + r * .15, gy - r * .3), top, (gx + r, gy - r * .3)], fill=(222, 96, 14, int(255 * a)))
    f0, f1 = .42, .58                                                    # franja blanca
    def side(f, sgn): return (gx + sgn * r * (1 - f), gy - r * .3 - (h - r * .3) * f)
    d.polygon([side(f0, -1), side(f1, -1), side(f1, 1), side(f0, 1)], fill=(245, 245, 240, int(240 * a)))
    if hi > .02:
        rr = r * 3.2; d.ellipse((gx - rr, gy - rr * .42, gx + rr, gy + rr * .42), outline=(*YEL, int(230 * a * hi)), width=int(4 * SS))

SKIN = [(236, 196, 160), (198, 146, 104), (150, 100, 66), (224, 178, 138)]
def athlete(b, cam, x, z, shirt, shorts=(20, 24, 32), a=1.0, run=0.0, phase=0.0, skin=0, hi=0.0, name=None, gk=False, face=0.0, s=1.0):
    """jugador con cuerpo: sombra, piernas (zancada según 'run' 0..1 y 'phase'), medias, pantalón, camiseta con
    brazos, cuello y cabeza con pelo. Exagerado ~1,4 para que se lea en el móvil. 'face' (-1..1) inclina la zancada."""
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA"); gx, gy, sc = cam.P(x, z)
    K = 1.45 * s; Y = lambda y: cam.P(x, z, y * K)[1]
    if not (Y(1.78) < Y(1.55) < Y(1.02) < Y(.78) < gy): return       # detrás o pegado a la cámara
    u = max(sc * SS * s, 2.2 * SS); A = int(255 * a)
    d.ellipse((gx - u * 1.5, gy - u * .45, gx + u * 1.5, gy + u * .45), fill=(0, 0, 0, int(120 * a)))
    if hi > .02:
        rr = u * 3.0; d.ellipse((gx - rr, gy - rr * .42, gx + rr, gy + rr * .42), outline=(*YEL, int(235 * a * min(1, hi * 3))), width=int(4 * SS))
    hip = Y(.92); st = math.sin(phase) * run
    sk = SKIN[skin % len(SKIN)]
    for sgn in (-1, 1):                                                  # piernas
        fx = gx + (sgn * .22 + st * sgn * .55 + face * .2) * u * 1.0; fy = gy - abs(st) * u * .25 * (sgn > 0)
        kx = (gx + sgn * .2 * u + fx) / 2 + st * sgn * .25 * u; ky = (hip + fy) / 2
        d.line([(gx + sgn * .28 * u, hip), (kx, ky)], fill=(*sk, A), width=int(max(2.2 * SS, u * .42)))
        d.line([(kx, ky), (fx, fy - u * .1)], fill=(*shirt, A) if gk else (238, 238, 238, A), width=int(max(2.4 * SS, u * .46)))
        d.ellipse((fx - u * .32, fy - u * .22, fx + u * .38, fy + u * .08), fill=(18, 18, 20, A))
    sy0, sy1 = Y(1.02), Y(.78)                                           # pantalón
    d.rounded_rectangle((gx - u * .62, sy0, gx + u * .62, sy1), radius=u * .2, fill=(*shorts, A))
    ty0 = Y(1.55)                                                        # camiseta
    d.rounded_rectangle((gx - u * .72, ty0, gx + u * .72, sy0 + u * .15), radius=u * .3, fill=(*shirt, A))
    d.rounded_rectangle((gx + u * .1, ty0, gx + u * .72, sy0 + u * .15), radius=u * .3, fill=(*[int(c * .82) for c in shirt], A))
    for sgn in (-1, 1):                                                  # brazos
        ax = gx + sgn * u * .78; ex = ax + sgn * u * .25 - st * sgn * u * .35
        d.line([(ax, ty0 + u * .2), (ex, Y(1.12))], fill=(*sk, A), width=int(max(2 * SS, u * .34)))
        d.line([(ax, ty0 + u * .15), (ax + sgn * u * .1, ty0 + u * .55)], fill=(*shirt, A), width=int(max(2.4 * SS, u * .44)))
    hy = Y(1.78); hr = max(u * .5, 4.5 * SS)                             # cabeza y pelo
    d.ellipse((gx - hr * .45, hy, gx + hr * .45, ty0 + u * .1), fill=(*sk, A))
    d.ellipse((gx - hr, hy - hr, gx + hr, hy + hr), fill=(*sk, A))
    d.chord((gx - hr, hy - hr * 1.05, gx + hr, hy + hr * .6), 180, 360, fill=(36, 26, 20, A))
    if name:
        f = font(30, "Bold"); ty = hy - hr - 26 * SS; tw = d.textlength(name, font=f)
        d.rounded_rectangle((gx - tw / 2 - 10 * SS, ty - 19 * SS, gx + tw / 2 + 10 * SS, ty + 17 * SS), radius=10 * SS, fill=(0, 0, 0, int(170 * a)))
        d.text((gx, ty), name, font=f, fill=(*WHT, A), anchor="mm")

def bigscore(b, t, t0, t1, home, away, sh, sa, label, colH, colA, y=480, flip=None):
    """marcador de estadio centrado: dos bloques con el color de cada equipo, el resultado grande y la etiqueta
    (DESCANSO / FINAL) debajo. 'flip' = (t, sh2, sa2, label2): a esa hora el número rueda al nuevo resultado."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .3) * (1 - ease((t - t1 + .3) / .3)); A = int(255 * k)
    if flip and t >= flip[0]:
        u = ease((t - flip[0]) / .35); sh, sa, label = flip[1], flip[2], flip[3]
    else: u = 1.0
    cx, yy = W2 / 2, y * SS; w, h = 400 * SS, 86 * SS
    d.rounded_rectangle((cx - w, yy - h / 2, cx + w, yy + h / 2), radius=16 * SS, fill=(10, 12, 16, int(240 * k)))
    d.rounded_rectangle((cx - w, yy - h / 2, cx - w + 22 * SS, yy + h / 2), radius=8 * SS, fill=(*colH, A))
    d.rounded_rectangle((cx + w - 22 * SS, yy - h / 2, cx + w, yy + h / 2), radius=8 * SS, fill=(*colA, A))
    f = font(36, "Black"); fs = font(64, "Black")
    d.text((cx - w + 46 * SS, yy), home, font=f, fill=(*WHT, A), anchor="lm")
    d.text((cx + w - 46 * SS, yy), away, font=f, fill=(*WHT, A), anchor="rm")
    d.rounded_rectangle((cx - 110 * SS, yy - h / 2 + 8 * SS, cx + 110 * SS, yy + h / 2 - 8 * SS), radius=10 * SS, fill=(*YEL, A))
    d.text((cx, yy + (1 - u) * 20 * SS), f"{sh} - {sa}", font=fs, fill=(*NAVY, int(A * u)), anchor="mm")
    fl = font(28, "Black"); lw = d.textlength(label, font=fl)
    d.rounded_rectangle((cx - lw / 2 - 18 * SS, yy + h / 2 + 8 * SS, cx + lw / 2 + 18 * SS, yy + h / 2 + 50 * SS), radius=10 * SS, fill=(240, 50, 56, A) if "FINAL" not in label else (*WHT, A))
    d.text((cx, yy + h / 2 + 29 * SS), label, font=fl, fill=(*WHT, A) if "FINAL" not in label else (*NAVY, A), anchor="mm")

def drillboard_2v1(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90' para tareas de DECIDIR CON OPOSICIÓN: arriba, una fila de conos tachada ('SIN CONOS');
    en el mini campo, 2 contra 1 hacia portería: el que conduce encara, el defensor le cierra ('TE CIERRA') y él
    decide: pase al compañero y remate ('DECIDE'). Debajo, las reglas caen una a una (como drillboard)."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(*GRASS_B, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    d.rectangle((P(.80, .22), P(1, .78)), outline=(*WHT, int(150 * kp)), width=int(3 * SS))
    gh = (Y1 - Y0) * .26
    d.rectangle((X1 - 10 * SS, (Y0 + Y1) / 2 - gh / 2, X1 + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    for j in range(4):                                                    # conos tachados (arriba a la izquierda)
        cx, cy = P(.08 + j * .07, .12); s = 16 * SS
        d.polygon([(cx - s * .7, cy + s * .6), (cx, cy - s), (cx + s * .7, cy + s * .6)], fill=(*ORANGE, int(170 * kp)))
    xa = ease((u - .5) / .3) * kp
    if xa > .02:
        d.line((P(.04, .03), P(.32, .21)), fill=(240, 50, 56, int(255 * xa)), width=int(6 * SS))
        d.text((P(.18, .29)), "SIN CONOS", font=font(30, "Black"), fill=(*WHT, int(255 * xa)), anchor="mm")
    ph = min(1.0, max(0.0, (u - .8) / 2.6))
    cv = ease(min(1, ph / .4)); cl = ease(min(1, max(0, ph - .25) / .25)); ps = ease(min(1, max(0, ph - .55) / .15)); sh_ = ease(min(1, max(0, ph - .78) / .2))
    A1 = lerp2((.30, .55), (.60, .55), cv); A2 = lerp2((.32, .82), (.68, .80), cv); D1 = lerp2((.80, .50), (.66, .54), cl)
    cx, cy = P(.97, .5); d.ellipse((cx - 16 * SS, cy - 16 * SS, cx + 16 * SS, cy + 16 * SS), fill=(*colD, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    if cl > .3:
        d.line((P(*D1), P(*A1)), fill=(*YEL, int(230 * kp * cl)), width=int(4 * SS))
        d.text((P(.66, .36)), "TE CIERRA", font=font(32, "Black"), fill=(*YEL, int(255 * kp * cl)), anchor="mm")
    if ps > 0:
        pa, pb = P(*A1), P(*A2); d.line((pa, (pa[0] + (pb[0] - pa[0]) * ps, pa[1] + (pb[1] - pa[1]) * ps)), fill=(*YEL, int(240 * kp)), width=int(6 * SS))
    for (x, y_), col in ((D1, colD), (A1, colA), (A2, colA)):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*col, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    if ps <= 0: bx, by = P(A1[0] + .03, A1[1])
    elif sh_ <= 0: pa, pb = P(*A1), P(*A2); bx, by = pa[0] + (pb[0] - pa[0]) * ps, pa[1] + (pb[1] - pa[1]) * ps
    else: pa, pb = P(*A2), P(.995, .58); bx, by = pa[0] + (pb[0] - pa[0]) * sh_, pa[1] + (pb[1] - pa[1]) * sh_
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    if ps > .5:
        d.text((P(.50, .90)), "DECIDE", font=font(34, "Black"), fill=(*YEL, int(255 * kp * min(1, (ps - .5) * 2))), anchor="mm")
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False

def chapter(b, t, t0, t1, big, small=None, y=300, col=(255, 204, 0)):
    """capítulo de la historia (LUNES / JORNADA 1 · vs CONOS C.F.): una sola etiqueta grande arriba, en el centro,
    que entra con un golpe y se queda mientras dura el capítulo. Es lo único fijo arriba: dice dónde estamos."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = back(min(1, (t - t0) / .28)) if t - t0 < .28 else 1.0
    a = 1 - ease((t - t1 + .2) / .2); A = int(255 * a)
    f = font(60 * (.9 + .1 * k), "Black"); tw = d.textlength(big, font=f); h = 92 * SS
    d.rounded_rectangle((W2 / 2 - tw / 2 - 34 * SS, y * SS - h / 2, W2 / 2 + tw / 2 + 34 * SS, y * SS + h / 2), radius=18 * SS, fill=(10, 12, 16, int(225 * a)))
    d.rectangle((W2 / 2 - tw / 2 - 34 * SS, y * SS + h / 2 - 8 * SS, W2 / 2 + tw / 2 + 34 * SS, y * SS + h / 2), fill=(*col, A))
    d.text((W2 / 2, y * SS), big, font=f, fill=(*WHT, A), anchor="mm")
    if small:
        fs = font(38, "Black"); d.text((W2 / 2 + 3 * SS, y * SS + h / 2 + 44 * SS), small, font=fs, fill=(0, 0, 0, int(180 * a)), anchor="mm")
        d.text((W2 / 2, y * SS + h / 2 + 40 * SS), small, font=fs, fill=(*col, A), anchor="mm")

def caption_chunks(b, t, words, keys=(), y=1300, size=78, maxw=3):
    """subtítulo estilo relato (como los vídeos de historias que funcionan en TikTok): 2–3 palabras cada vez, en
    MAYÚSCULAS, gruesas, con contorno; la palabra clave en amarillo. words = [(t0, t1, palabra)] (tiempos de la voz).
    Corta en la puntuación para que cada trozo tenga sentido."""
    if not words: return
    from render_spec import norm as _n
    WEAK = {"el", "la", "los", "las", "al", "del", "de", "a", "en", "y", "o", "un", "una", "su", "sus", "que", "se", "lo", "con", "por", "para", "entre", "mira"}
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        weak = _n(w[2]) in WEAK and len(cur) < maxw + 2                 # no cortar detrás de un artículo o preposición
        if (len(cur) >= maxw and not weak) or w[2][-1:] in ".,:;?!":
            chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    cc = None
    for i, c in enumerate(chunks):
        t0 = c[0][0]; t1 = chunks[i + 1][0][0] if i + 1 < len(chunks) else c[-1][1] + .4
        if c[-1][2][-1:] in ".?!": t1 = min(t1, c[-1][1] + .6)
        if t0 <= t < t1: cc = (t0, c)
    if not cc: return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - cc[0]) / .08); pop = 1.0 + .06 * (1 - ease((t - cc[0]) / .15))
    f = font(size * pop, "Black"); sp = d.textlength(" ", font=f)
    from render_spec import norm
    ks = {norm(x) for x in keys}
    parts = [(w[2].upper().strip(".,:;!¡"), norm(w[2]) in ks) for w in cc[1]]
    tw = sum(d.textlength(p, font=f) for p, _ in parts) + sp * (len(parts) - 1)
    if tw > 940 * SS: f = font(size * pop * 940 * SS / tw, "Black"); sp = d.textlength(" ", font=f); tw = 940 * SS
    x = W2 / 2 - tw / 2; yy = y * SS
    for p, key in parts:
        d.text((x, yy), p, font=f, fill=(*(YEL if key else WHT), int(255 * k)), anchor="lm", stroke_width=int(7 * SS), stroke_fill=(0, 0, 0, int(255 * k)))
        x += d.textlength(p, font=f) + sp

# ------------------------------------------------------------------ rótulos de relato (v3.15, vídeos de historia en 3D)
def badge(b, t, t0, t1, big, small=None, x=70, y=300):
    """rótulo de dato arriba a la izquierda (como «30 M · bajo el mar»): número/palabra grande en amarillo con caja
    oscura y una línea pequeña debajo. Entra con un golpe."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = back(min(1, (t - t0) / .25)) if t - t0 < .25 else 1.0; a = 1 - ease((t - t1 + .2) / .2); A = int(255 * a)
    X, Y = x * SS, y * SS; fz = 76                                         # v3.40: el rótulo se encoge si se sale de la zona segura
    while fz > 46 and X + d.textlength(big, font=font(fz, "Black")) + 44 * SS > SAFE_R * SS: fz -= 2
    f = font(fz * (.85 + .15 * k), "Black"); tw = d.textlength(big, font=f); h = 104 * SS
    d.rounded_rectangle((X, Y - h / 2, X + tw + 44 * SS, Y + h / 2), radius=16 * SS, fill=(14, 16, 20, int(225 * a)), outline=(*YEL, A), width=int(4 * SS))
    d.text((X + 22 * SS, Y), big, font=f, fill=(*YEL, A), anchor="lm")
    if small:
        fs = font(30, "Black"); d.text((X + 6 * SS, Y + h / 2 + 30 * SS), small.upper(), font=fs, fill=(*WHT, A), anchor="lm", stroke_width=int(4 * SS), stroke_fill=(0, 0, 0, A))

def toptitle(b, t, t0, t1, white, red=None, x=70, y=300):
    """título de suspense arriba a la izquierda, en dos tonos («EL AIRE SE / ACABA»): blanco y la clave en rojo."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); a = ease((t - t0) / .2) * (1 - ease((t - t1 + .2) / .2)); A = int(255 * a)
    f = font(64, "Black"); X, Y = x * SS, y * SS
    d.text((X, Y), white, font=f, fill=(*WHT, A), anchor="lm", stroke_width=int(6 * SS), stroke_fill=(0, 0, 0, A))
    if red: d.text((X, Y + 74 * SS), red, font=f, fill=(240, 56, 56, A), anchor="lm", stroke_width=int(6 * SS), stroke_fill=(0, 0, 0, A))

def namecard(b, t, t0, t1, name, sub, x=70, y=1080):
    """tarjeta de personaje (NOMBRE · edad, oficio), caja oscura con filo amarillo."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); u = ease((t - t0) / .3); a = u * (1 - ease((t - t1 + .25) / .25)); A = int(255 * a)
    fn, fs = font(54, "Black"), font(30, "Bold"); w = max(d.textlength(name, font=fn), d.textlength(sub, font=fs)) + 60 * SS
    X, Y = x * SS - (1 - u) * 40 * SS, y * SS
    d.rounded_rectangle((X, Y - 62 * SS, X + w, Y + 62 * SS), radius=14 * SS, fill=(14, 16, 20, int(225 * a)))
    d.rectangle((X, Y - 62 * SS, X + 10 * SS, Y + 62 * SS), fill=(*YEL, A))
    d.text((X + 34 * SS, Y - 18 * SS), name, font=fn, fill=(*WHT, A), anchor="lm")
    d.text((X + 34 * SS, Y + 34 * SS), sub, font=fs, fill=(*YEL, A), anchor="lm")

def blackcard(b, t, t0, t1, txt):
    """fundido a negro con un texto centrado («CINCO DÍAS ANTES»), para los saltos en el tiempo."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); a = ease((t - t0) / .25) * (1 - ease((t - t1 + .35) / .35))
    d.rectangle((0, 0, W2, H2), fill=(0, 0, 0, int(255 * a)))
    d.text((W2 / 2, H2 / 2), txt, font=font(78, "Black"), fill=(*WHT, int(255 * a)), anchor="mm")


# ------------------------------------------------------------------ mejora visual (v3.15, semana 30 nov–6 dic)
def drillboard_rebound(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90' para tareas de SEGUIR LA JUGADA (atacar el rechace): mini campo (ataque hacia la derecha)
    2 contra 1 + portero. El que conduce tira ('TIRA'), el portero rechaza y el balón queda suelto ('RECHACE', círculo);
    el compañero, que no se ha parado, llega al área pequeña (estela, 'SIGUE') y la empuja, mientras el defensa
    persigue desde atrás y llega tarde. Debajo, las reglas caen una a una (como drillboard). Una acción cada vez."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    def L(p, q, e): return (p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e)
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(26, 40, 34, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    d.rectangle((P(.78, .18), P(1, .82)), outline=(*WHT, int(140 * kp)), width=int(3 * SS))
    d.rectangle((P(.92, .34), P(1, .66)), fill=(*YEL, int(40 * kp)), outline=(*YEL, int(200 * kp)), width=int(3 * SS))   # área pequeña
    gh = (Y1 - Y0) * .26
    d.rectangle((X1 - 10 * SS, (Y0 + Y1) / 2 - gh / 2, X1 + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    ph = min(1.0, max(0.0, (u - .6) / 3.0))                            # 0..1: conduce, tira, rechace, llega y empuja
    cv = ease(min(1, ph / .30)); sh_ = ease(min(1, max(0, ph - .30) / .12)); rb = ease(min(1, max(0, ph - .42) / .14))
    go = ease(min(1, max(0, ph - .25) / .50)); pu = ease(min(1, max(0, ph - .80) / .15))
    GK = (.965, .5); A1 = lerp2((.30, .42), (.70, .40), cv); RB = (.90, .66)
    A2 = lerp2((.30, .78), RB, go); D1 = lerp2((.12, .62), (.76, .70), go * .92)
    if go > .02:                                                       # estela del que sigue la jugada
        a0, a1 = P(.30, .78), P(*A2)
        for i in range(0, 12, 2):
            d.line((L(a0, a1, i / 12), L(a0, a1, (i + 1) / 12)), fill=(*WHT, int(160 * kp)), width=int(4 * SS))
    if rb > .2:                                                        # dónde cae el rechace
        cx, cy = P(*RB); r = 34 * SS
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(*YEL, int(230 * kp * rb)), width=int(4 * SS))
        d.text((cx - 70 * SS, cy + 70 * SS), "RECHACE", font=font(32, "Black"), fill=(*YEL, int(255 * kp * rb * (1 - pu))), anchor="mm")
    cx, cy = P(*GK); d.ellipse((cx - 18 * SS, cy - 18 * SS, cx + 18 * SS, cy + 18 * SS), fill=(*colD, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    for (x, y_), col in ((D1, colD), (A1, colA), (A2, colA)):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*col, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    if sh_ <= 0: bx, by = P(A1[0] + .03, A1[1])
    elif rb <= 0: bx, by = L(P(.73, .40), P(.95, .50), sh_)
    elif pu <= 0: bx, by = L(P(.95, .50), P(*RB), rb)
    else: bx, by = L(P(*RB), P(.995, .56), pu)
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    if .02 < cv and rb < .5:
        d.text((P(.62, .22)), "TIRA", font=font(36, "Black"), fill=(*WHT, int(255 * kp * cv * (1 - rb * 2))), anchor="mm")
    if go > .5:
        d.text((P(.62, .90)), "SIGUE", font=font(38, "Black"), fill=(*YEL, int(255 * kp * min(1, (go - .5) / .3))), anchor="mm")
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False

def drillboard_clear(b, t, t0, t1, kicker, title, rows, colA, colD, chip="Propuesta de entrenador", y=520):
    """'Antes de los 90' para tareas de DESPEJAR BIEN (y castigar el mal despeje): mini área, ataque hacia la derecha.
    Franja central marcada en rojo («CENTRO = punto ataque») y las dos bandas en amarillo («BANDA = punto defensa»).
    Tiro → el portero rechaza → el defensa llega y despeja a banda. Debajo, las reglas caen una a una."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3)); u = t - t0
    d.rectangle((0, 0, W2, H2), fill=(*BG, int(232 * k)))
    d.text((90 * SS, (y - 260) * SS), kicker, font=font(30, "Bold"), fill=(*YEL, int(255 * k)), anchor="lm")
    d.text((90 * SS, (y - 205) * SS), title, font=font(58, "Black"), fill=(*WHT, int(255 * k)), anchor="lm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f)
    d.rounded_rectangle((90 * SS, (y - 160) * SS, 90 * SS + cw + 40 * SS, (y - 122) * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((110 * SS, (y - 141) * SS), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="lm")
    X0, X1, Y0, Y1 = 110 * SS, 910 * SS, (y - 90) * SS, (y + 410) * SS
    def P(px, py): return X0 + (X1 - X0) * px, Y0 + (Y1 - Y0) * py
    kp = ease((u - .1) / .4) * k
    d.rounded_rectangle((X0, Y0, X1, Y1), radius=14 * SS, fill=(26, 40, 34, int(250 * kp)), outline=(*WHT, int(200 * kp)), width=int(3 * SS))
    lay = Image.new("RGBA", b.size, (0, 0, 0, 0)); g = ImageDraw.Draw(lay)
    g.rectangle((P(.55, .33), P(.99, .67)), fill=(240, 56, 56, int(70 * kp)))                     # centro: punto ataque
    g.rectangle((P(.55, .01), P(.99, .2)), fill=(*YEL, int(55 * kp))); g.rectangle((P(.55, .8), P(.99, .99)), fill=(*YEL, int(55 * kp)))
    b.alpha_composite(lay); d = ImageDraw.Draw(b, "RGBA")
    d.text(P(.66, .44), "CENTRO", font=font(26, "Black"), fill=(255, 120, 120, int(255 * kp)), anchor="mm")
    d.text(P(.66, .56), "punto ataque", font=font(22, "Black"), fill=(255, 120, 120, int(255 * kp)), anchor="mm")
    d.text(P(.77, .1), "BANDA = PUNTO DEFENSA", font=font(24, "Black"), fill=(*YEL, int(255 * kp)), anchor="mm")
    d.rectangle((P(.80, .25), P(1, .75)), outline=(*WHT, int(150 * kp)), width=int(3 * SS))
    gh = (Y1 - Y0) * .26
    d.rectangle((X1 - 10 * SS, (Y0 + Y1) / 2 - gh / 2, X1 + 10 * SS, (Y0 + Y1) / 2 + gh / 2), fill=(*WHT, int(230 * kp)))
    ph = min(1.0, max(0.0, (u - .6) / 2.8))
    sh_ = ease(min(1, ph / .25)); pr = ease(min(1, max(0, ph - .25) / .2)); ar = ease(min(1, max(0, ph - .4) / .25)); cl = ease(min(1, max(0, ph - .68) / .3))
    A1, A2 = (.42, .45), lerp2((.55, .72), (.82, .62), ar); GK = (.96, .5); D1 = lerp2((.86, .30), (.86, .5), ar); D2 = (.80, .70)
    SAVE, LOOSE, OUT = (.94, .5), (.86, .52), (.75, .03)
    if sh_ <= 0: bx, by = P(A1[0] + .03, A1[1])
    elif pr <= 0: pa, pb = P(A1[0] + .03, A1[1]), P(*SAVE); bx, by = pa[0] + (pb[0] - pa[0]) * sh_, pa[1] + (pb[1] - pa[1]) * sh_
    elif cl <= 0: pa, pb = P(*SAVE), P(*LOOSE); bx, by = pa[0] + (pb[0] - pa[0]) * pr, pa[1] + (pb[1] - pa[1]) * pr
    else: pa, pb = P(*LOOSE), P(*OUT); bx, by = pa[0] + (pb[0] - pa[0]) * cl, pa[1] + (pb[1] - pa[1]) * cl
    if cl > 0:
        pa = P(*LOOSE); d.line((pa, (bx, by)), fill=(*YEL, int(240 * kp)), width=int(6 * SS))
    cx, cy = P(*GK); d.ellipse((cx - 16 * SS, cy - 16 * SS, cx + 16 * SS, cy + 16 * SS), fill=(*colD, int(255 * kp)), outline=(*WHT, int(255 * kp)), width=int(3 * SS))
    for (x, y_), col in ((D1, colD), (D2, colD), (A1, colA), (A2, colA)):
        cx, cy = P(x, y_); d.ellipse((cx - 20 * SS, cy - 20 * SS, cx + 20 * SS, cy + 20 * SS), fill=(*col, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(3 * SS))
    d.ellipse((bx - 11 * SS, by - 11 * SS, bx + 11 * SS, by + 11 * SS), fill=(*WHT, int(255 * kp)), outline=(*NAVY, int(255 * kp)), width=int(2 * SS))
    if cl > .6: d.text(P(.60, .92), "FUERA Y A BANDA", font=font(32, "Black"), fill=(*YEL, int(255 * kp * min(1, (cl - .6) * 3))), anchor="mm")
    fr_ = font(40, "Black")
    for j, txt in enumerate(rows):
        a = ease((u - .6 - j * .55) / .35) * k
        if a <= .02: continue
        yy = (y + 480 + j * 66) * SS; x = 110 * SS
        d.ellipse((x, yy - 9 * SS, x + 18 * SS, yy + 9 * SS), fill=(*YEL, int(255 * a)))
        x += 40 * SS; on = False
        for w in txt.split():
            st = w.startswith("*"); en = w.rstrip(".,:;").endswith("*"); on = on or st
            pw = w.replace("*", "") + " "
            d.text((x, yy), pw, font=fr_, fill=(*(YEL if on else WHT), int(255 * a)), anchor="lm"); x += d.textlength(pw, font=fr_)
            if en: on = False


# ------------------------------------------------------------------ mejora visual (v3.16, semana 30 nov–6 dic): la TAREA SE JUEGA EN EL CAMPO
# Miguel (02-12): «las explicaciones de cómo se entrena tienen que estar mejor desarrolladas, en lo visual mientras se explica».
# En vez de una pizarra fija con reglas, la cámara se queda en el mismo campo, se marca el espacio con conos y los jugadores
# de la tarea se mueven paso a paso, sincronizados con cada frase (V.at). Arriba, una cabecera fina «Antes de los 90».
def minigoal(b, cam, x, z, a=1.0, w=2.0, h=1.0):
    """miniportería en 3D (2 x 1 m) de cara al campo, centrada en (x, z)."""
    if a <= .02: return
    d = ImageDraw.Draw(b, "RGBA")
    g = [cam.P(px, z, py)[:2] for px, py in ((x - w / 2, 0), (x - w / 2, h), (x + w / 2, h), (x + w / 2, 0))]
    d.line(g, fill=(230, 236, 242, int(235 * a)), width=int(3 * SS), joint="curve")

def drill_area(b, cam, x0, x1, z0, z1, a=1.0, every=None):
    """espacio de la tarea: fondo algo más claro y conos en las esquinas (y cada 'every' metros por los lados)."""
    if a <= .02: return
    zone(b, cam, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], (255, 255, 255), a * .55, fill=18)
    pts = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
    if every:
        n = max(1, int(round((z1 - z0) / every)))
        pts += [(x, z0 + (z1 - z0) * i / n) for x in (x0, x1) for i in range(1, n)]
    for x, z in sorted(pts, key=lambda p: -cam.P(*p)[2]): cone(b, cam, x, z, a, .9)

def drill_header(b, t, t0, t1, kicker, title, chip="Propuesta de entrenador", top=250):
    """cabecera de la tarea (sustituye a la pregunta fija mientras se ve la tarea): kicker, título y chip amarillo."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); k = ease((t - t0) / .35) * (1 - ease((t - t1 + .3) / .3))
    if k <= .02: return
    d.text((W2 / 2, (top - 10) * SS), kicker, font=font(28, "Bold"), fill=(*YEL, int(230 * k)), anchor="mm")
    f = font(58, "Black"); yy = (top + 50) * SS
    d.text((W2 / 2 + 3 * SS, yy + 4 * SS), title, font=f, fill=(0, 0, 0, int(170 * k)), anchor="mm")
    d.text((W2 / 2, yy), title, font=f, fill=(*WHT, int(255 * k)), anchor="mm")
    f = font(24, "Bold"); cw = d.textlength(chip, font=f); cy = (top + 118) * SS
    d.rounded_rectangle((W2 / 2 - cw / 2 - 20 * SS, cy - 19 * SS, W2 / 2 + cw / 2 + 20 * SS, cy + 19 * SS), radius=19 * SS, fill=(*YEL, int(235 * k)))
    d.text((W2 / 2, cy), chip, font=f, fill=(*NAVY, int(255 * k)), anchor="mm")


# ------------------------------------------------------------------ mejora visual (semana 14–20 dic): relato de la semana
SAFE_R = 930                                                              # borde derecho útil (la columna de botones de Shorts/TikTok)

def checklist(b, t, items, title=None, x=70, y=330, step=96):
    """lista que se va llenando (lo que «no se ve»): items = [(t_entra, texto)], cada uno con su casilla marcada.
    Una línea por cosa, se acumulan; la última que entra, en amarillo. Sirve para resumir una historia de varios días."""
    vis = [(t0, s) for t0, s in items if t >= t0]
    if not vis and not title: return
    d = ImageDraw.Draw(b, "RGBA"); f = font(50, "Black"); X = x * SS
    if title:
        d.text((X, y * SS), title, font=font(64, "Black"), fill=(240, 56, 56, 255), anchor="lm", stroke_width=int(6 * SS), stroke_fill=(0, 0, 0, 255))
    for i, (t0, s) in enumerate(vis):
        u = ease((t - t0) / .25); Y = (y + (i + (1.15 if title else 0)) * step) * SS; xo = (1 - u) * -40 * SS
        last = i == len(vis) - 1; col = YEL if last else WHT; A = int(255 * u)
        bx = X + xo; d.rounded_rectangle((bx, Y - 30 * SS, bx + 60 * SS, Y + 30 * SS), radius=10 * SS, fill=(14, 16, 20, int(225 * u)), outline=(*YEL, A), width=int(4 * SS))
        d.line([(bx + 14 * SS, Y), (bx + 26 * SS, Y + 13 * SS), (bx + 47 * SS, Y - 14 * SS)], fill=(*YEL, A), width=int(7 * SS))
        fi, sz = f, 50                                                     # v3.40: si no cabe antes de la columna de botones, letra más pequeña
        while sz > 32 and X + 84 * SS + d.textlength(s.upper(), font=fi) > SAFE_R * SS: sz -= 2; fi = font(sz, "Black")
        d.text((bx + 84 * SS, Y), s.upper(), font=fi, fill=(*col, A), anchor="lm", stroke_width=int(6 * SS), stroke_fill=(0, 0, 0, A))

def phonemsg(b, t, t0, t1, who, txt, y=620):
    """burbuja de mensaje de móvil (quién lo manda arriba, el texto en la burbuja), centrada; entra deslizando."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); u = back(min(1, (t - t0) / .35)); a = 1 - ease((t - t1 + .25) / .25); A = int(255 * a)
    f, fw = font(52, "Bold"), font(32, "Black"); lines, cur = [], ""
    for w in txt.replace("\n", " \n ").split(" "):                     # "\n" fuerza el salto de línea (v3.18)
        if not w: continue
        if w == "\n": lines.append(cur); cur = ""; continue
        if d.textlength((cur + " " + w).strip(), font=f) > 760 * SS: lines.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    lines.append(cur); lh = 66 * SS; bw = max(d.textlength(l, font=f) for l in lines) + 70 * SS; bh = lh * len(lines) + 50 * SS
    X = 110 * SS; Y = y * SS + (1 - u) * 60 * SS
    d.text((X + 10 * SS, Y - 34 * SS), who.upper(), font=fw, fill=(*YEL, A), anchor="lm", stroke_width=int(4 * SS), stroke_fill=(0, 0, 0, A))
    d.rounded_rectangle((X, Y, X + bw, Y + bh), radius=34 * SS, fill=(250, 250, 250, int(240 * a)))
    d.polygon([(X + 8 * SS, Y + bh - 30 * SS), (X - 22 * SS, Y + bh + 8 * SS), (X + 44 * SS, Y + bh - 6 * SS)], fill=(250, 250, 250, int(240 * a)))
    for i, l in enumerate(lines): d.text((X + 35 * SS, Y + 25 * SS + lh * (i + .5)), l, font=f, fill=(20, 22, 26, A), anchor="lm")


# ------------------------------------------------------------------ serie «Las posiciones» en 3D (v3.17, 14-12-2026)
# Mejora visual de la semana: rótulos de serie episódica (como los «explained in 60 seconds» que funcionan en inglés):
# marca del episodio, barra de 5 momentos que se va completando, giro «crees que / en realidad», tarjetas de tipos
# con un jugador y la carta del puesto (estilo carta de videojuego, sin números inventados).
def epbadge(b, t, t0, t1, series, ep, x=70, y=250):
    """marca fija de la serie arriba a la izquierda: «LAS POSICIONES» + chip «EP. 1»."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); a = ease((t - t0) / .3) * (1 - ease((t - t1 + .2) / .2)); A = int(255 * a)
    f, fe = font(34, "Black"), font(34, "Black"); X, Y = x * SS, y * SS
    tw = d.textlength(series, font=f)
    d.text((X, Y), series, font=f, fill=(*WHT, A), anchor="lm", stroke_width=int(5 * SS), stroke_fill=(0, 0, 0, A))
    ew = d.textlength(ep, font=fe) + 30 * SS; ex = X + tw + 18 * SS
    d.rounded_rectangle((ex, Y - 26 * SS, ex + ew, Y + 26 * SS), radius=12 * SS, fill=(*YEL, A))
    d.text((ex + ew / 2, Y), ep, font=fe, fill=(*NAVY, A), anchor="mm")

def phasebar(b, t, steps, t_end, y=345, x0=90, x1=900):
    """los 5 momentos del partido: círculos numerados unidos por una línea; el actual, grande y amarillo, con su
    nombre debajo; los ya vistos, con un tic. steps = [(t_entra, 'CON BALÓN'), ...]; desaparece en t_end."""
    if t < steps[0][0] or t >= t_end: return
    d = ImageDraw.Draw(b, "RGBA"); a = ease((t - steps[0][0]) / .3) * (1 - ease((t - t_end + .25) / .25)); A = int(255 * a)
    n = len(steps); cur = max(i for i, (s, _) in enumerate(steps) if t >= s)
    xs = [(x0 + (x1 - x0) * i / (n - 1)) * SS for i in range(n)]; Y = y * SS
    d.line([(xs[0], Y), (xs[-1], Y)], fill=(255, 255, 255, int(110 * a)), width=int(6 * SS))
    d.line([(xs[0], Y), (xs[cur], Y)], fill=(*YEL, A), width=int(8 * SS))
    for i, X in enumerate(xs):
        if i == cur:
            k = back(min(1, (t - steps[i][0]) / .3)); r = (34 + 8 * k) * SS
            d.ellipse((X - r, Y - r, X + r, Y + r), fill=(*YEL, A), outline=(0, 0, 0, A), width=int(4 * SS))
            d.text((X, Y), str(i + 1), font=font(44, "Black"), fill=(*NAVY, A), anchor="mm")
        else:
            r = 24 * SS; done = i < cur
            d.ellipse((X - r, Y - r, X + r, Y + r), fill=((*YEL, int(200 * a)) if done else (14, 16, 20, int(220 * a))), outline=(*WHT, int(180 * a)), width=int(3 * SS))
            if done: d.line([(X - 11 * SS, Y), (X - 3 * SS, Y + 9 * SS), (X + 12 * SS, Y - 9 * SS)], fill=(*NAVY, A), width=int(6 * SS))
            else: d.text((X, Y), str(i + 1), font=font(30, "Black"), fill=(*WHT, A), anchor="mm")
    lab = steps[cur][1]; k = ease((t - steps[cur][0]) / .25)
    f = font(66, "Black"); tw = d.textlength(lab, font=f)
    cx = min(max(xs[cur], 70 * SS + tw / 2), 930 * SS - tw / 2)
    d.text((cx, Y + 86 * SS - (1 - k) * 20 * SS), lab, font=f, fill=(*WHT, int(255 * a * k)), anchor="mm", stroke_width=int(7 * SS), stroke_fill=(0, 0, 0, int(255 * a * k)))

def twist(b, t, t0, t_real, t1, wrong, right, y=640):
    """giro: «CREES QUE…» (tachado en rojo) y luego «EN REALIDAD…» en verde. wrong/right = (línea1, línea2)."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); a = 1 - ease((t - t1 + .25) / .25)
    def block(yy, kick, lines, col, u, strike=0.0):
        A = int(255 * a * u); fk, f = font(36, "Black"), font(58, "Black")
        w = max(d.textlength(l, font=f) for l in lines) + 70 * SS; h = (64 * len(lines) + 80) * SS; X = W2 / 2 - w / 2; Y = yy * SS
        d.rounded_rectangle((X, Y, X + w, Y + h), radius=22 * SS, fill=(14, 16, 20, int(232 * a * u)), outline=(*col, A), width=int(5 * SS))
        d.text((X + 35 * SS, Y + 38 * SS), kick, font=fk, fill=(*col, A), anchor="lm")
        for i, l in enumerate(lines):
            ly = Y + (96 + 64 * i) * SS; d.text((X + 35 * SS, ly), l, font=f, fill=(*WHT, A), anchor="lm")
            if strike > 0: lw = d.textlength(l, font=f) * strike; d.line([(X + 30 * SS, ly), (X + 40 * SS + lw, ly)], fill=(240, 56, 56, A), width=int(8 * SS))
        return h / SS
    u0 = back(min(1, (t - t0) / .3)); dim = .55 if t >= t_real else 1.0
    h = block(y, "CREES QUE…", wrong, (240, 56, 56), u0 * dim + (1 - dim) * .0, strike=ease((t - t_real) / .35))
    if t >= t_real: block(y + h + 30, "EN REALIDAD…", right, (60, 210, 110), back(min(1, (t - t_real) / .3)))

def typecards(b, t, cards, t1, y=560, h=230):
    """tipos de un puesto, uno debajo de otro: cards = [(t_entra, 'TIPO', 'Nombre Jugador', 'selección/club', col1, col2)].
    Franja con los colores del equipo (sin escudos) a la izquierda; el último que entra, resaltado."""
    vis = [c for c in cards if t >= c[0]]
    if not vis or t >= t1: return
    d = ImageDraw.Draw(b, "RGBA"); a = 1 - ease((t - t1 + .25) / .25)
    for i, (t0, kind, name, team, c1, c2) in enumerate(vis):
        u = back(min(1, (t - t0) / .35)); last = i == len(vis) - 1; A = int(255 * a * min(1, u))
        X = 70 * SS + (1 - u) * -120 * SS; Y = (y + i * (h + 26)) * SS; w = 860 * SS; hh = h * SS
        d.rounded_rectangle((X, Y, X + w, Y + hh), radius=22 * SS, fill=(14, 16, 20, int(235 * a)), outline=((*YEL, A) if last else (255, 255, 255, int(90 * a))), width=int(5 * SS))
        d.rectangle((X + 24 * SS, Y + 26 * SS, X + 54 * SS, Y + hh - 26 * SS), fill=(*c1, A)); d.rectangle((X + 54 * SS, Y + 26 * SS, X + 84 * SS, Y + hh - 26 * SS), fill=(*c2, A))
        d.text((X + 114 * SS, Y + 56 * SS), kind, font=font(40, "Black"), fill=(*YEL, A), anchor="lm")
        d.text((X + 114 * SS, Y + 124 * SS), name, font=font(62, "Black"), fill=(*WHT, A), anchor="lm")
        d.text((X + 114 * SS, Y + 184 * SS), team, font=font(40, "Bold"), fill=(200, 206, 212, A), anchor="lm")

def poscard(b, t, t0, t1, pos, num, rows, y=520):
    """carta del puesto (como las de los videojuegos, sin puntuaciones): nombre del puesto, dorsal típico y cuatro
    barras que se llenan con lo que exige. rows = [(t_entra, 'MENTALIDAD', 'calma con balón…'), ...]."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); u = back(min(1, (t - t0) / .4)); a = 1 - ease((t - t1 + .25) / .25); A = int(255 * a)
    w, h = 830 * SS, (190 + 170 * len(rows)) * SS; X = 70 * SS; Y = y * SS + (1 - u) * 160 * SS   # deja libre la columna de iconos de la derecha Y = y * SS + (1 - u) * 160 * SS
    d.rounded_rectangle((X, Y, X + w, Y + h), radius=36 * SS, fill=(22, 26, 34, int(240 * a)), outline=(*YEL, A), width=int(7 * SS))
    d.rounded_rectangle((X + 18 * SS, Y + 18 * SS, X + w - 18 * SS, Y + 150 * SS), radius=24 * SS, fill=(*YEL, int(235 * a)))
    d.text((X + 54 * SS, Y + 84 * SS), num, font=font(96, "Black"), fill=(*NAVY, A), anchor="lm")
    d.text((X + w - 54 * SS, Y + 84 * SS), pos, font=font(84, "Black"), fill=(*NAVY, A), anchor="rm")
    for i, (tr, lab, txt) in enumerate(rows):
        k = ease((t - tr) / .5); RY = Y + (200 + 170 * i) * SS; on = t >= tr
        d.text((X + 54 * SS, RY + 22 * SS), lab, font=font(40, "Black"), fill=((*YEL, A) if on else (120, 126, 134, A)), anchor="lm")
        bx0, bx1 = X + 54 * SS, X + w - 54 * SS
        d.rounded_rectangle((bx0, RY + 52 * SS, bx1, RY + 70 * SS), radius=9 * SS, fill=(255, 255, 255, int(40 * a)))
        if on:
            d.rounded_rectangle((bx0, RY + 52 * SS, bx0 + (bx1 - bx0) * k, RY + 70 * SS), radius=9 * SS, fill=(*YEL, A))
            f = font(38, "Bold"); line = txt
            while d.textlength(line, font=f) > bx1 - bx0 and len(line) > 4: line = line[:-2]
            d.text((bx0, RY + 112 * SS), line, font=f, fill=(*WHT, int(255 * a * k)), anchor="lm")

def nextep(b, t, t0, t1, txt, y=1180):
    """«PRÓXIMO EPISODIO: EL LATERAL» — banda que entra desde la izquierda."""
    if not (t0 <= t < t1): return
    d = ImageDraw.Draw(b, "RGBA"); u = ease((t - t0) / .35); a = u * (1 - ease((t - t1 + .2) / .2)); A = int(255 * a)
    f, fk = font(60, "Black"), font(32, "Black"); tw = d.textlength(txt, font=f) + 80 * SS; X = -tw + (70 * SS + tw) * u; Y = y * SS
    d.rounded_rectangle((X, Y - 60 * SS, X + tw, Y + 60 * SS), radius=18 * SS, fill=(*YEL, A))
    d.text((X + 40 * SS, Y - 28 * SS), "PRÓXIMO EPISODIO", font=fk, fill=(*NAVY, A), anchor="lm")
    d.text((X + 40 * SS, Y + 18 * SS), txt, font=f, fill=(*NAVY, A), anchor="lm")
