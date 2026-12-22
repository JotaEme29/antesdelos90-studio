const t = require("../_tiktok");
module.exports = async (req, res) => {
  if (!t.configured(res)) return;
  const u = new URL(req.url, "https://x"), code = u.searchParams.get("code"), state = u.searchParams.get("state");
  const back = (msg) => { res.statusCode = 302; res.setHeader("Location", "/studio.html" + (msg ? "?error=" + encodeURIComponent(msg) : "")); res.end(); };
  if (!code) return back(u.searchParams.get("error_description") || u.searchParams.get("error") || "TikTok no devolvió el código");
  if (!state || state !== t.cookies(req).ad90_state) return back("La sesión de conexión caducó. Vuelve a pulsar «Conectar con TikTok».");
  const r = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_key: t.CK(), client_secret: t.CS(), code, grant_type: "authorization_code", redirect_uri: t.redirectUri(req) }),
  });
  const d = await r.json();
  if (!d.access_token) return back(d.error_description || d.error || "TikTok no dio el token");
  const ttl = Math.min((d.expires_in || 3600) * 1000, 12 * 3600 * 1000);
  t.setCookie(res, "ad90_state", "", 0);
  t.setCookie(res, "ad90_tt", t.seal({ at: d.access_token, open_id: d.open_id, scope: d.scope, exp: Date.now() + ttl }), Math.floor(ttl / 1000));
  back();
};
