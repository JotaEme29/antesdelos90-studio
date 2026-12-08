#!/usr/bin/env python3
"""Comprueba specs y metadatos antes de publicar. Sale con error si algo no cumple."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import items, parse, now, ROOT
STATES = {"draft", "awaiting_voice", "approved", "scheduled", "published", "failed"}
def check(slug, d, m):
    e = []
    if m.get("status") not in STATES: e.append(f"status inválido: {m.get('status')}")
    t = m.get("title", "")
    if not t or len(t) > 100: e.append("título vacío o de más de 100 caracteres")
    if "<" in t or ">" in t: e.append("el título no puede llevar < ni >")
    if len(m.get("description", "")) > 5000: e.append("descripción de más de 5000 caracteres")
    if sum(len(x) + 1 for x in m.get("tags", [])) > 480: e.append("etiquetas: más de 480 caracteres en total")
    if m.get("status") == "approved" and not m.get("voice"):
        try:
            if parse(m["publish_at"]) <= now(): e.append("publish_at ya ha pasado")
        except Exception: e.append("publish_at falta o no es una fecha ISO (2026-11-15T13:30:00+01:00)")
    sp = os.path.join(d, "spec.json")
    if m.get("format", "short") == "short":
        if not os.path.isfile(sp): e.append("falta spec.json")
        else:
            s = json.load(open(sp))
            if len(s["team"]["base"]) != 11 or len(s["team"]["nums"]) != 11: e.append("team.base y team.nums deben tener 11 jugadores")
            if m.get("status") in ("approved", "awaiting_voice") and not (s.get("hook") or {}).get("text"):
                e.append("falta 'hook' (gancho del primer segundo): {\"text\": \"¿Pregunta corta|segunda línea?\", \"t1\": 2.0}")
            if not os.path.isfile(os.path.join(ROOT, s["music"])): e.append(f"no existe la música {s['music']}")
            if s.get("voice"):
                if not s.get("script"): e.append("vídeo con voz sin 'script'")
                if not m.get("voice"): e.append("spec con voz: pon \"voice\": true también en meta.json")
                if len(" ".join(s.get("script", [])).split()) > 230: e.append("guion de más de ~230 palabras: pasaría de 3 min (límite de Shorts)")
            elif s["end"] + s.get("endcard", {}).get("dur", 3) > 60: e.append("un Short sin voz debe durar menos de 60 s")
    elif m.get("format") == "cine":
        if not os.path.isfile(os.path.join(d, "render.py")): e.append("formato cine: falta render.py en la carpeta")
        if not m.get("sources") and not m.get("sources_none"):
            e.append("formato cine: faltan 'sources' (URLs que respaldan cada dato) o 'sources_none' (por qué no lleva datos)")
    elif not os.path.isfile(os.path.join(d, "video.mp4")): e.append("formato long/file: falta video.mp4 en la carpeta")
    return e
bad = 0
for slug, d, m in items():
    errs = check(slug, d, m)
    print(("OK   " if not errs else "FALLO"), slug, "·", m.get("status"), *(["\n      - " + x for x in errs]))
    bad += bool(errs)
sys.exit(1 if bad else 0)
