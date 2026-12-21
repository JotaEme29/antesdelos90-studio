#!/usr/bin/env python3
"""Ejecútalo UNA vez en tu ordenador para conectar la cuenta de TikTok del canal (como get_token.py con YouTube).

  python pipeline/tiktok_token.py CLIENT_KEY CLIENT_SECRET https://<tu-web>/tiktok.html

1. Abre el enlace que imprime, entra con la cuenta de TikTok del canal y acepta.
2. TikTok te lleva a tiktok.html, que te enseña un código: cópialo y pégalo aquí.
3. Imprime el valor que hay que guardar como secreto en GitHub (TIKTOK_REFRESH_TOKEN). No lo pegues en ningún chat.
La dirección (la tercera) tiene que ser exactamente la misma que pusiste en «Redirect URI» de la app en developers.tiktok.com.
"""
import os, sys, json, secrets, urllib.parse, urllib.request
if len(sys.argv) < 4: raise SystemExit(__doc__)
ck, cs, redirect = sys.argv[1:4]
state = secrets.token_urlsafe(12)
q = {"client_key": ck, "scope": os.environ.get("TIKTOK_SCOPES", "user.info.basic,video.upload"), "response_type": "code", "redirect_uri": redirect, "state": state}
print("\n1) Abre este enlace y acepta con la cuenta de TikTok del canal:\n\n  https://www.tiktok.com/v2/auth/authorize/?" + urllib.parse.urlencode(q) + "\n")
code = input("2) Pega aquí el código que te enseña la página: ").strip()
body = urllib.parse.urlencode({"client_key": ck, "client_secret": cs, "code": urllib.parse.unquote(code),
                               "grant_type": "authorization_code", "redirect_uri": redirect}).encode()
r = json.load(urllib.request.urlopen(urllib.request.Request("https://open.tiktokapis.com/v2/oauth/token/", data=body,
                                     headers={"Content-Type": "application/x-www-form-urlencoded"})))
if "refresh_token" not in r: raise SystemExit(f"TikTok no dio el token: {r}")
print("\nGuarda estos secretos en GitHub (Settings → Secrets and variables → Actions → New repository secret):\n")
print("TIKTOK_CLIENT_KEY     =", ck)
print("TIKTOK_CLIENT_SECRET  =", cs)
print("TIKTOK_REFRESH_TOKEN  =", r["refresh_token"])
print("STATE_KEY             =", secrets.token_urlsafe(32), "  (inventado ahora: sirve para guardar cifrado el token cuando TikTok lo renueve)")
print("\nPermisos aceptados:", r.get("scope"))
