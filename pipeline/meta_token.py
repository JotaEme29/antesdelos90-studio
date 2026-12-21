#!/usr/bin/env python3
"""Ejecútalo UNA vez en tu ordenador para conectar la página de Facebook y la cuenta de Instagram del canal.

  python pipeline/meta_token.py APP_ID APP_SECRET TOKEN_CORTO

TOKEN_CORTO: en developers.facebook.com → Herramientas → Explorador de la API Graph, eliges tu app, «Obtener token de
acceso de usuario» con estos permisos: pages_show_list, pages_read_engagement, pages_manage_posts, instagram_basic,
instagram_content_publish, business_management. Lo copias y lo pegas como tercer argumento.
El script lo cambia por un token de larga duración y saca el de la página, que no caduca. Imprime los secretos para GitHub.
No los pegues en ningún chat.
"""
import sys, json, urllib.parse, urllib.request
if len(sys.argv) < 4: raise SystemExit(__doc__)
app, sec, short = sys.argv[1:4]; G = "https://graph.facebook.com/v21.0"
get = lambda path, **q: json.load(urllib.request.urlopen(f"{G}/{path}?" + urllib.parse.urlencode(q)))
long_user = get("oauth/access_token", grant_type="fb_exchange_token", client_id=app, client_secret=sec, fb_exchange_token=short)["access_token"]
pages = get("me/accounts", fields="id,name,access_token,instagram_business_account{id,username}", access_token=long_user).get("data", [])
if not pages: raise SystemExit("No veo ninguna página de Facebook con esta cuenta. Crea una (o dale acceso a la app) y repite.")
for p in pages:
    ig = p.get("instagram_business_account") or {}
    print(f"\nPágina: {p['name']}" + (f" · Instagram: @{ig.get('username')}" if ig else " · sin Instagram profesional vinculado"))
    print("  META_PAGE_ID     =", p["id"])
    print("  META_PAGE_TOKEN  =", p["access_token"])
    if ig: print("  META_IG_USER_ID  =", ig["id"])
print("\nGuarda los de la página del canal como secretos en GitHub (Settings → Secrets and variables → Actions).")
