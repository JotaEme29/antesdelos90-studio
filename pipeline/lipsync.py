"""Boca que habla sincronizada con la voz (26-12-2026; Miguel: «intenta darle un buen acabado a ojos, nariz y boca y que se muevan
de forma natural»).

Saca, a 30 fotogramas por segundo, tres valores para la boca del personaje 3D (engine3d/players.js → animateFace, q.lips):
  abrir (0..1), ancho (0..1, vocales e/i) y redondo (0..1, vocales o/u).
Cómo: la energía de la voz (RMS de voz.wav) decide cuánto se abre; las palabras con sus tiempos (words.json) deciden la forma:
cada palabra se reparte en sílabas aproximadas y cada vocal da su forma; m/b/p cierran los labios un instante. Luego se suaviza
hacia delante y hacia atrás (sin tirones, sin adelantarse a la voz).

Uso:  python pipeline/lipsync.py voz.wav words.json salida.json [--desde S --hasta S] [--fps 30]
Salida: {"fps": 30, "t0": desde, "lips": [[abrir, ancho, redondo], ...]}
"""
import json
import subprocess
import sys

import numpy as np

VOC = {'a': (1.0, .45, 0), 'á': (1.0, .45, 0), 'e': (.62, .85, 0), 'é': (.62, .85, 0), 'i': (.38, 1.0, 0), 'í': (.38, 1.0, 0),
       'o': (.72, .1, 1.0), 'ó': (.72, .1, 1.0), 'u': (.42, 0, 1.0), 'ú': (.42, 0, 1.0), 'ü': (.42, 0, 1.0), 'y': (.38, .9, 0)}
CLOSE = set('mbpv')          # labios juntos


def energia(wav, fps):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
    hop = 16000 // fps
    n = len(x) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    ref = np.percentile(rms, 95) + 1e-6
    db = 20 * np.log10(rms / ref)
    return np.clip((db + 30) / 26, 0, 1)                             # de -30 dB (silencio) a -4 dB (fuerte)


def formas(words, n, fps):
    """forma objetivo por fotograma: (abrir, ancho, redondo); 0 entre palabras"""
    out = np.zeros((n, 3))
    for w in words:
        txt = ''.join(ch for ch in w['w'].lower() if ch.isalpha())
        if not txt:
            continue
        s, e = w['s'], max(w['e'], w['s'] + .06)
        # unidades: cada vocal pesa 2, cada consonante 1
        units = [(ch, 2 if ch in VOC else 1) for ch in txt]
        tot = sum(u[1] for u in units)
        t = s
        for ch, wgt in units:
            d = (e - s) * wgt / tot
            i0, i1 = int(t * fps), max(int(t * fps) + 1, int((t + d) * fps))
            if ch in VOC:
                out[i0:min(i1, n)] = VOC[ch]
            elif ch in CLOSE:
                out[i0:min(i1, n)] = (0, .2, 0)
            else:
                out[i0:min(i1, n), 0] = .25
                out[i0:min(i1, n), 1] = .4
            t += d
    return out


# visemas de la cara Rocketbox (orden de engine3d/humans.js: sil, PP, FF, TH, DD, kk, CH, SS, nn, RR, aa, E, I, O, U)
LETRA_VIS = {'a': 10, 'á': 10, 'e': 11, 'é': 11, 'i': 12, 'í': 12, 'y': 12, 'o': 13, 'ó': 13, 'u': 14, 'ú': 14, 'ü': 14,
             'p': 1, 'b': 1, 'm': 1, 'v': 1, 'f': 2, 'z': 3, 'c': 3, 't': 4, 'd': 4, 'k': 5, 'g': 5, 'j': 5, 'q': 5,
             'h': 0, 's': 7, 'x': 7, 'n': 8, 'ñ': 8, 'l': 8, 'r': 9}


def visemas(words, n, fps):
    out = np.zeros((n, 15)); out[:, 0] = 1
    for w in words:
        txt = ''.join(ch for ch in w['w'].lower() if ch.isalpha())
        if not txt:
            continue
        txt = txt.replace('ch', '§').replace('ll', '¶')
        s, e = w['s'], max(w['e'], w['s'] + .06)
        units = [(ch, 2 if ch in VOC else 1) for ch in txt]
        tot = sum(u[1] for u in units)
        t = s
        for ch, wgt in units:
            d = (e - s) * wgt / tot
            i0, i1 = int(t * fps), max(int(t * fps) + 1, int((t + d) * fps))
            v = 6 if ch in '§¶' else LETRA_VIS.get(ch, 8)
            out[i0:min(i1, n)] = 0
            out[i0:min(i1, n), v] = 1
            t += d
    return out


def suavizar(a, k=.45):
    """filtro exponencial hacia delante y hacia atrás (fase cero)"""
    b = a.copy()
    for i in range(1, len(b)):
        b[i] = b[i - 1] + k * (b[i] - b[i - 1])
    for i in range(len(b) - 2, -1, -1):
        b[i] = b[i + 1] + k * (b[i] - b[i + 1])
    return b


def lipsync(wav, words, fps=30, desde=0.0, hasta=None):
    en = energia(wav, fps)
    n = len(en)
    f = formas(words, n, fps)
    abrir = f[:, 0] * (.35 + .75 * en)                               # la energía sube o baja la apertura de cada vocal
    abrir = np.where(en < .08, 0, abrir)                              # silencio: boca cerrada
    lips = np.stack([suavizar(np.clip(abrir, 0, 1)), suavizar(f[:, 1], .35), suavizar(f[:, 2], .35)], 1)
    i0 = int(desde * fps)
    i1 = n if hasta is None else min(n, int(hasta * fps))
    vis = visemas(words, n, fps)
    act = np.clip(.35 + .8 * en, 0, 1)                                 # la energía escala lo que se mueve la boca
    vis[:, 1:] *= act[:, None]
    vis[:, 0] = np.where(en < .08, 1, vis[:, 0])
    vis[en < .08, 1:] = 0
    vis = np.stack([suavizar(vis[:, j], .5) for j in range(15)], 1)
    return {'fps': fps, 't0': desde, 'lips': [[round(float(v), 3) for v in row] for row in lips[i0:i1]],
            'vis': [[round(float(v), 3) for v in row] for row in vis[i0:i1]]}


if __name__ == '__main__':
    a = sys.argv[1:]
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    res = lipsync(a[0], json.load(open(a[1])), int(opt('--fps', 30)), float(opt('--desde', 0)), float(opt('--hasta')) if opt('--hasta') else None)
    json.dump(res, open(a[2], 'w'))
    print(len(res['lips']), 'fotogramas')
