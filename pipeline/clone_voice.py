#!/usr/bin/env python3
"""Voz clonada de Miguel (Qwen3-TTS 1.7B Base, Apache 2.0; la eligió Miguel el 01-12) para los vídeos que no graba él.

  python pipeline/clone_voice.py [queue/<slug> ...]     (sin argumentos: todos los que la necesitan)

Un vídeo la necesita si meta.json tiene "voice_mode": "clone", está en "awaiting_voice", tiene voz.txt y aún no tiene voz.*.
voz.txt = el guion en PÁRRAFOS (una línea = 2–3 frases que se dicen de un tirón; números en letra).
Receta (data/voz_clonacion.md): por párrafos, referencia limpia con su texto, cada párrafo se comprueba con faster-whisper
y se repite si no casa (hasta 5 tomas, se queda la mejor), pausas entre párrafos, fundidos sin clics y una cadena de sonido (POLISH) sin atempo; referencia nueva de 10–15 s sacada de voice/ref_fuente.m4a.
Sale queue/<slug>/voz.wav; desde ahí el flujo es el mismo que con la grabación de Miguel (engine/voice.py la limpia y transcribe).
"""
import difflib, glob, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF, REF_TXT = os.path.join(ROOT, "voice", "ref_miguel.wav"), os.path.join(ROOT, "voice", "ref_miguel.txt")
REF_SRC = os.path.join(ROOT, "voice", "ref_fuente.m4a")      # grabación de Miguel más limpia y con más agudos (3-5-2, 19-11)
# Cadena de sonido (Miguel, 09-12: «la voz es mía, pero se escucha de mala calidad»): sin estirar con atempo (metía
# artefactos), graves limpios, menos «caja», presencia y aire, de-esser, compresión suave y -16 LUFS.
POLISH = ("highpass=f=75,equalizer=f=280:t=q:w=1.1:g=-2.5,equalizer=f=3200:t=q:w=1.3:g=2.5,"
          "highshelf=f=7500:g=3,deesser=i=0.35,acompressor=threshold=-21dB:ratio=2.2:attack=8:release=140:makeup=1.5,"
          "loudnorm=I=-16:TP=-1.5:LRA=9")

def build_ref(asr, max_s=15.0):
    """Referencia de 10–15 s cortada en final de frase de ref_fuente.m4a, con su texto exacto (whisper). None si falla."""
    try:
        if not os.path.isfile(REF_SRC): return None
        w = "/tmp/ref_clean.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", REF_SRC, "-ac", "1", "-ar", "24000", "-af",
                        "highpass=f=75,afftdn=nf=-30,loudnorm=I=-18:TP=-2", w], check=True)
        segs, _ = asr.transcribe(w, language="es", word_timestamps=True, beam_size=5, vad_filter=True)
        words = [x for s in segs for x in (s.words or [])]
        end, k = None, 0
        for i, x in enumerate(words):
            if x.end > max_s: break
            if x.word.strip()[-1:] in ".?!" and x.end >= 8: end, k = x.end, i + 1
        if end is None: return None
        start = max(0.0, words[0].start - .05)
        out = "/tmp/ref_miguel_v2.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-ss", f"{start:.2f}", "-to", f"{end + .15:.2f}",
                        "-af", "afade=t=in:d=0.02,areverse,afade=t=in:d=0.08,areverse", out], check=True)
        txt = "".join(x.word for x in words[:k]).strip()
        print(f"referencia nueva: {end - start:.1f} s · {txt}", flush=True)
        return out, txt
    except Exception as e:
        print("referencia nueva falló, uso la antigua:", e, flush=True); return None
norm = lambda s: re.sub(r"[^a-záéíóúñü0-9 ]", "", s.lower()).split()

def pending():
    sys.path.insert(0, os.path.join(ROOT, "engine")); from voice import find_voice
    for d in sorted(glob.glob(os.path.join(ROOT, "queue", "*"))):
        mp = os.path.join(d, "meta.json")
        if not os.path.isfile(mp): continue
        m = json.load(open(mp))
        # "voice_preview": true → piloto en draft: se genera la voz para que Miguel lo vea, pero Publicar no lo toca (draft)
        if m.get("voice_mode") == "clone" and (m.get("status") == "awaiting_voice" or (m.get("status") == "draft" and m.get("voice_preview"))) and os.path.isfile(os.path.join(d, "voz.txt")) and not find_voice(d):
            yield d

def synth(dirs):
    import numpy as np, soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    from faster_whisper import WhisperModel
    torch.manual_seed(7)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    ref, ref_txt = REF, open(REF_TXT).read().strip()
    nr = build_ref(asr)
    if nr: ref, ref_txt = nr
    for d in dirs:
        paras = [l.strip() for l in open(os.path.join(d, "voz.txt")) if l.strip() and not l.startswith("#")]
        out, sr, report = [], 24000, []
        import time; t_start = time.time()
        long_ = sum(len(p.split()) for p in paras) > 600          # vídeo largo: menos tomas para no pasar del tiempo del workflow
        for pi, p in enumerate(paras):
            best = None
            tries = 5 if not long_ else (3 if time.time() - t_start < 85 * 60 else 1)
            for k in range(tries):
                wavs, sr = m.generate_voice_clone(text=p, language="Spanish", ref_audio=ref, ref_text=ref_txt)
                w = np.asarray(wavs[0], dtype=np.float32); nz = np.where(np.abs(w) > 0.015)[0]
                if len(nz): w = w[max(0, nz[0] - int(sr * .03)):nz[-1] + int(sr * .18)]
                fi, fo = int(sr * .01), int(sr * .06)                      # sin clics en los cortes
                if len(w) > fi + fo: w[:fi] *= np.linspace(0, 1, fi); w[-fo:] *= np.linspace(1, 0, fo)
                sf.write("/tmp/para.wav", w, sr)
                segs, _ = asr.transcribe("/tmp/para.wav", language="es", word_timestamps=False, beam_size=5)
                heard = " ".join(s.text for s in segs)
                score = difflib.SequenceMatcher(None, norm(p), norm(heard)).ratio()
                dur = len(w) / sr; n = len(p.split())
                dur_ok = .22 * n < dur < .62 * n + 1.2                       # ni atropellado ni con silencios/balbuceos
                print(f"[{os.path.basename(d)}] párrafo {pi} toma {k}: {score:.2f} · {dur:.1f} s · {p}", flush=True)
                if best is None or (dur_ok, score) > (best[2], best[0]): best = (score, w, dur_ok, heard)
                if score >= (.94 if not long_ else .9) and dur_ok: break
            report.append({"p": p, "score": round(best[0], 3), "ok_dur": best[2], "oido": best[3]})
            out += [best[1], np.zeros(int(sr * (.6 if p.endswith("?") else .48)), dtype=np.float32)]
        raw = os.path.join(d, "voz_raw.wav"); sf.write(raw, np.concatenate(out), sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", POLISH, "-ar", "48000", os.path.join(d, "voz.wav")], check=True)
        os.remove(raw)
        json.dump(report, open(os.path.join(d, "voz_informe.json"), "w"), ensure_ascii=False, indent=1)
        try:                                                       # marcas por palabra de la voz final: así se puede montar fuera del workflow (words.json manual de engine/voice.py)
            segs, _ = asr.transcribe(os.path.join(d, "voz.wav"), language="es", word_timestamps=True, vad_filter=True, beam_size=5)
            ws = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for sg in segs for w in (sg.words or []) if w.word.strip()]
            json.dump(ws, open(os.path.join(d, "words.json"), "w"), ensure_ascii=False, indent=1)
        except Exception as e: print("words.json no disponible:", e)
        low = [r for r in report if r["score"] < .85]
        print("OK", d, "· párrafos dudosos:", len(low))

if __name__ == "__main__":
    dirs = [os.path.abspath(x) for x in sys.argv[1:]] or list(pending())
    if not dirs: print("nada que clonar"); sys.exit(0)
    synth(dirs)
