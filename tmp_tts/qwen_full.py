# Voz clonada de Miguel con Qwen3-TTS 1.7B Base (elegida por Miguel el 01-12), por párrafos.
# Cada párrafo se comprueba con faster-whisper: si no casa con el texto, se repite (hasta 4 tomas, se queda la mejor).
import os, re, json, difflib, numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
paras = [l.strip() for l in open("tmp_tts/guion.txt") if l.strip()]
ref, ref_txt = "tmp_tts/ref_clean.wav", open("tmp_tts/ref_clean.txt").read().strip()
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
asr = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^a-záéíóúñü0-9 ]", "", s.lower()).split()
out, words, t, sr = [], [], 0.0, 24000
for pi, p in enumerate(paras):
    best = None
    for k in range(4):
        wavs, sr = m.generate_voice_clone(text=p, language="Spanish", ref_audio=ref, ref_text=ref_txt)
        w = np.asarray(wavs[0], dtype=np.float32); nz = np.where(np.abs(w) > 0.015)[0]
        if len(nz): w = w[max(0, nz[0] - int(sr * .03)):nz[-1] + int(sr * .12)]
        sf.write("tmp.wav", w, sr)
        segs, _ = asr.transcribe("tmp.wav", language="es", word_timestamps=True, beam_size=5)
        ws = [x for s in segs for x in (s.words or [])]
        score = difflib.SequenceMatcher(None, norm(p), norm(" ".join(x.word for x in ws))).ratio()
        dur_ok = len(w) / sr < 0.75 * len(p.split()) + 1.5
        print(pi, k, round(score, 2), round(len(w) / sr, 2), p, flush=True)
        if best is None or (score, dur_ok) > (best[0], best[3]): best = (score, w, ws, dur_ok)
        if score >= .92 and dur_ok: break
    _, w, ws, _ = best
    words += [{"w": x.word.strip(), "s": round(t + x.start, 3), "e": round(t + x.end, 3)} for x in ws if x.word.strip()]
    out += [w]; t += len(w) / sr
    gap = .55 if p.endswith("?") or pi in (0, 2, 10, 12, 15) else .4
    out.append(np.zeros(int(sr * gap))); t += gap
os.makedirs("out", exist_ok=True); sf.write("out/voz_qwen.wav", np.concatenate(out), sr)
json.dump(words, open("out/words_qwen.json", "w"), ensure_ascii=False, indent=1); print("OK", round(t, 1))
