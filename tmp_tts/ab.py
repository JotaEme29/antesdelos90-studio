# Prueba A/B de clonación: mismo texto (por párrafos, no frase a frase), misma referencia de Miguel.
import sys, os, numpy as np, soundfile as sf
eng = sys.argv[1]; os.makedirs("out", exist_ok=True)
paras = [l.strip() for l in open("tmp_tts/prueba.txt") if l.strip()]
ref, ref_txt = "tmp_tts/ref_clean.wav", open("tmp_tts/ref_clean.txt").read().strip()
out, sr = [], 24000
if eng == "xtts":
    os.environ["COQUI_TOS_AGREED"] = "1"
    from TTS.api import TTS
    m = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to("cpu")
    for p in paras:
        w = np.array(m.tts(text=p, speaker_wav=[ref, "tmp_tts/ref1.wav", "tmp_tts/ref3.wav"], language="es", temperature=0.65, repetition_penalty=5.0, speed=1.0, enable_text_splitting=False))
        out += [w, np.zeros(int(sr * .45))]
elif eng == "chatterbox":
    import torch
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    m = ChatterboxMultilingualTTS.from_pretrained(device="cpu"); sr = m.sr
    for p in paras:
        w = m.generate(p, language_id="es", audio_prompt_path=ref, exaggeration=0.55, cfg_weight=0.4)
        out += [w.squeeze().cpu().numpy(), np.zeros(int(sr * .45))]
elif eng == "qwen":
    import torch
    from qwen_tts import Qwen3TTSModel
    m = Qwen3TTSModel.from_pretrained(os.environ.get("QWEN", "Qwen/Qwen3-TTS-12Hz-1.7B-Base"), device_map="cpu", dtype=torch.float32)
    for p in paras:
        wavs, sr = m.generate_voice_clone(text=p, language="Spanish", ref_audio=ref, ref_text=ref_txt)
        out += [np.asarray(wavs[0]), np.zeros(int(sr * .45))]
sf.write(f"out/ab_{eng}.wav", np.concatenate(out), sr); print("OK", eng)
