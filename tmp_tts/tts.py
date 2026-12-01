import os, re, json, numpy as np, soundfile as sf
os.environ["COQUI_TOS_AGREED"] = "1"
from TTS.api import TTS
tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to("cpu")
refs = ["tmp_tts/ref1.wav", "tmp_tts/ref2.wav", "tmp_tts/ref3.wav"]
out = []; sr = 24000; marks = []; t = 0.0
for pi, para in enumerate(open("tmp_tts/guion.txt").read().strip().split("\n")):
    for s in re.split(r"(?<=[.?!…])\s+", para.strip()):
        if not s: continue
        nw = len(s.split()); best = None
        for k in range(6):                                   # XTTS a veces balbucea: se repite si dura de más
            w = np.array(tts.tts(text=s, speaker_wav=refs, language="es", temperature=0.55 + .05 * k, repetition_penalty=5.0, speed=0.98))
            nz = np.where(np.abs(w) > 0.02)[0]
            if len(nz): w = w[max(0, nz[0] - 600):nz[-1] + 1800]
            d = len(w) / sr; lim = 0.5 + nw * 0.42
            print(k, round(d, 2), round(lim, 2), s, flush=True)
            if best is None or d < len(best) / sr: best = w
            if d <= lim: break
        w = best
        marks.append({"p": pi, "s": s, "t0": round(t, 3), "t1": round(t + len(w) / sr, 3)}); out.append(w); t += len(w) / sr
        out.append(np.zeros(int(sr * 0.28))); t += 0.28
    out.append(np.zeros(int(sr * 0.42))); t += 0.42
os.makedirs("out", exist_ok=True); sf.write("out/voz_clonada.wav", np.concatenate(out), sr)
json.dump(marks, open("out/marks.json", "w"), ensure_ascii=False, indent=1); print("OK", round(t, 1))
