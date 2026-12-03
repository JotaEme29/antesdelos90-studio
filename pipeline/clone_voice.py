#!/usr/bin/env python3
"""Voz clonada de Miguel (Qwen3-TTS 1.7B Base, Apache 2.0; la eligió Miguel el 01-12) para los vídeos que no graba él.

  python pipeline/clone_voice.py [queue/<slug> ...]     (sin argumentos: todos los que la necesitan)

Un vídeo la necesita si meta.json tiene "voice_mode": "clone", está en "awaiting_voice", tiene voz.txt y aún no tiene voz.*.
voz.txt = el guion en PÁRRAFOS (una línea = 2–3 frases que se dicen de un tirón; números en letra).
Receta (data/voz_clonacion.md): por párrafos, referencia limpia con su texto, cada párrafo se comprueba con faster-whisper
y se repite si no casa (hasta 5 tomas, se queda la mejor), pausas entre párrafos y atempo 0.93 para que respire.
Sale queue/<slug>/voz.wav; desde ahí el flujo es el mismo que con la grabación de Miguel (engine/voice.py la limpia y transcribe).
"""
import difflib, glob, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF, REF_TXT = os.path.join(ROOT, "voice", "ref_miguel.wav"), os.path.join(ROOT, "voice", "ref_miguel.txt")
norm = lambda s: re.sub(r"[^a-záéíóúñü0-9 ]", "", s.lower()).split()

def pending():
    sys.path.insert(0, os.path.join(ROOT, "engine")); from voice import find_voice
    for d in sorted(glob.glob(os.path.join(ROOT, "queue", "*"))):
        mp = os.path.join(d, "meta.json")
        if not os.path.isfile(mp): continue
        m = json.load(open(mp))
        if m.get("voice_mode") == "clone" and m.get("status") == "awaiting_voice" and os.path.isfile(os.path.join(d, "voz.txt")) and not find_voice(d):
            yield d

def synth(dirs):
    import numpy as np, soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    from faster_whisper import WhisperModel
    torch.manual_seed(7)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    ref_txt = open(REF_TXT).read().strip()
    for d in dirs:
        paras = [l.strip() for l in open(os.path.join(d, "voz.txt")) if l.strip() and not l.startswith("#")]
        out, sr, report = [], 24000, []
        for pi, p in enumerate(paras):
            best = None
            for k in range(5):
                wavs, sr = m.generate_voice_clone(text=p, language="Spanish", ref_audio=REF, ref_text=ref_txt)
                w = np.asarray(wavs[0], dtype=np.float32); nz = np.where(np.abs(w) > 0.015)[0]
                if len(nz): w = w[max(0, nz[0] - int(sr * .03)):nz[-1] + int(sr * .12)]
                sf.write("/tmp/para.wav", w, sr)
                segs, _ = asr.transcribe("/tmp/para.wav", language="es", word_timestamps=False, beam_size=5)
                heard = " ".join(s.text for s in segs)
                score = difflib.SequenceMatcher(None, norm(p), norm(heard)).ratio()
                dur = len(w) / sr; n = len(p.split())
                dur_ok = .22 * n < dur < .62 * n + 1.2                       # ni atropellado ni con silencios/balbuceos
                print(f"[{os.path.basename(d)}] párrafo {pi} toma {k}: {score:.2f} · {dur:.1f} s · {p}", flush=True)
                if best is None or (dur_ok, score) > (best[2], best[0]): best = (score, w, dur_ok, heard)
                if score >= .94 and dur_ok: break
            report.append({"p": p, "score": round(best[0], 3), "ok_dur": best[2], "oido": best[3]})
            out += [best[1], np.zeros(int(sr * (.55 if p.endswith("?") else .42)), dtype=np.float32)]
        raw = os.path.join(d, "voz_raw.wav"); sf.write(raw, np.concatenate(out), sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "atempo=0.93,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", os.path.join(d, "voz.wav")], check=True)
        os.remove(raw)
        json.dump(report, open(os.path.join(d, "voz_informe.json"), "w"), ensure_ascii=False, indent=1)
        low = [r for r in report if r["score"] < .85]
        print("OK", d, "· párrafos dudosos:", len(low))

if __name__ == "__main__":
    dirs = [os.path.abspath(x) for x in sys.argv[1:]] or list(pending())
    if not dirs: print("nada que clonar"); sys.exit(0)
    synth(dirs)
