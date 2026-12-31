"""Modo táctico v1 · prueba de 15 s en 16:9 (31-12-2026, para Miguel). Capítulo de muestra del largo «El 4-2-3-1 explicado por un
entrenador»: el mediapunta entre líneas. 3D en story3d.js (césped estilizado, 11 contra 11 con makeAthlete, aro y etiqueta, zona,
flecha); aquí, los rótulos de marca: cabecera de capítulo en tres pisos, pastillas numeradas, marca y subtítulo.
Uso: python ejemplos/tactico-v1/render.py salida.mp4 [--sheet t1 t2 ...]"""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1920, 1080, 30
FD = os.path.join(ROOT, "engine", "fonts") + "/"
F = lambda s, w="Black": ImageFont.truetype(FD + f"InterDisplay-{w}.otf", s)
YEL, WHT, GRY, INK = (255, 210, 26), (246, 247, 249), (176, 184, 192), (14, 16, 18)
T = json.load(open(os.path.join(HERE, "timings.json")))["T"]; TOTAL = json.load(open(os.path.join(HERE, "timings.json")))["TOTAL"]
BUILD = os.path.join(ROOT, "build", "tactico-v1"); FR = os.path.join(BUILD, "frames3d")
STEPS = [(T["PRESS"], T["PASS"], "1", "Sus medios salen a presionar"), (T["PASS"], T["THRU"] - .3, "2", "Recibe entre líneas"), (T["THRU"] - .3, TOTAL, "3", "Se gira y filtra")]
SUBS = [(.3, 3.0, "El mediapunta vive", "entre líneas"), (3.0, 5.2, "Si sus medios salen", "a presionar a nuestro doble pivote…"),
        (5.2, 7.4, "…queda espacio", "a su espalda"), (7.4, 9.6, "Ahí recibe", "el diez"), (9.6, 11.4, "Se gira", "de cara a la portería"), (11.4, 15.5, "Y filtra", "al delantero")]
def ease(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def overlay(t):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # degradados para que el texto se lea sobre el césped
    for y in range(260): d.line([(0, y), (W, y)], fill=(5, 9, 7, int(150 * (1 - y / 260))))
    for y in range(240): d.line([(0, H - y), (W, H - y)], fill=(5, 9, 7, int(160 * (1 - y / 240))))
    a = ease((t - .2) / .5); dx = int(-40 * (1 - a)); al = int(255 * a)
    d.rectangle([90 + dx, 78, 96 + dx, 200], fill=YEL + (al,))
    d.text((118 + dx, 76), "EL 4-2-3-1  ·  CAPÍTULO 3", font=F(26, "Bold"), fill=YEL + (al,))
    d.text((116 + dx, 108), "EL MEDIAPUNTA", font=F(68), fill=WHT + (al,))
    d.text((118 + dx, 184), "el que vive entre líneas", font=F(28, "SemiBold"), fill=GRY + (al,))
    # marca
    d.text((W - 90, 80), "ANTES DE LOS 90", font=F(26, "Black"), fill=WHT + (230,), anchor="ra")
    d.text((W - 90, 112), "@antesdelos90", font=F(22, "SemiBold"), fill=YEL + (230,), anchor="ra")
    # pastilla numerada
    for t0, t1, n, txt in STEPS:
        if t0 <= t < t1:
            e = ease((t - t0) / .35); f = F(32, "Bold"); w = d.textlength(txt, font=f)
            x, y = 116, 250 + int(20 * (1 - e)); A = int(255 * e)
            d.rounded_rectangle([x, y, x + 76 + w + 34, y + 62], radius=31, fill=(14, 16, 18, int(215 * e)))
            d.ellipse([x + 8, y + 8, x + 54, y + 54], fill=YEL + (A,)); d.text((x + 31, y + 31), n, font=F(30), fill=INK + (A,), anchor="mm")
            d.text((x + 72, y + 31), txt, font=f, fill=WHT + (A,), anchor="lm")
    # subtítulo (la frase que diría la voz; la clave en amarillo)
    for t0, t1, s1, s2 in SUBS:
        if t0 <= t < t1:
            f = F(46); w1 = d.textlength(s1 + " ", font=f); w2 = d.textlength(s2, font=f); x = (W - w1 - w2) / 2; y = H - 130
            for ox, oy in [(-2, 0), (2, 0), (0, -2), (0, 2), (0, 3)]:
                d.text((x + ox, y + oy), s1 + " ", font=f, fill=(0, 0, 0, 200)); d.text((x + w1 + ox, y + oy), s2, font=f, fill=(0, 0, 0, 200))
            d.text((x, y), s1 + " ", font=f, fill=WHT); d.text((x + w1, y), s2, font=f, fill=YEL)
    return im
def scene(t, base):
    b = base.convert("RGBA"); b.alpha_composite(overlay(t)); return b.convert("RGB")
def render3d(args):
    subprocess.run(["node", os.path.join(ROOT, "engine3d", "render3d.cjs"), os.path.join(HERE, "story3d.js"), os.path.join(HERE, "timings.json"), *args,
                    "--w", str(W), "--h", str(H)], check=True, cwd=os.path.join(ROOT, "engine3d"), env={**os.environ, "MOTOR3D": "v3"})
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(BUILD, exist_ok=True)
    if "--sheet" in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index("--sheet") + 1:]]; tmp = os.path.join(BUILD, "sheet")
        render3d([tmp, "--times", ",".join(f"{x:.2f}" for x in ts)])
        ims = [scene(x, Image.open(os.path.join(tmp, f"t{x:.2f}.jpg"))).resize((960, 540)) for x in ts]
        sh = Image.new("RGB", (1920, 540 * ((len(ims) + 1) // 2))); [sh.paste(im, ((i % 2) * 960, (i // 2) * 540)) for i, im in enumerate(ims)]; sh.save(out, quality=88)
    else:
        n = int(round(TOTAL * FPS)); half = n // 2
        import concurrent.futures as cf
        with cf.ThreadPoolExecutor(2) as ex: list(ex.map(render3d, [[FR, "--range", "0", str(half)], [FR, "--range", str(half), str(n + 1)]]))
        music = os.environ.get("MUSIC", os.path.join(ROOT, "music", "mixkit", "738-mixkit.mp3"))
        enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-framerate", str(FPS), "-i", "-", "-i", music,
                                "-filter_complex", f"[1:a]atrim=0:{TOTAL},loudnorm=I=-16,afade=t=in:d=0.3,afade=t=out:st={TOTAL - 1.5}:d=1.5[a]", "-map", "0:v", "-map", "[a]",
                                "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-t", str(TOTAL), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
        for k in range(n):
            f = os.path.join(FR, f"f{k:05d}.jpg"); enc.stdin.write(scene(k / FPS, Image.open(f)).tobytes())
        enc.stdin.close(); enc.wait(); print("OK", out)
