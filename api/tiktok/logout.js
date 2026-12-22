// Desconectar: revoca el acceso en TikTok (la próxima vez vuelve a pedir permisos) y borra la sesión.
const t = require("../_tiktok");
module.exports = async (req, res) => {
  const s = t.session(req);
  if (s && t.CK() && t.CS()) {
    try {
      await fetch("https://open.tiktokapis.com/v2/oauth/revoke/", {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ client_key: t.CK(), client_secret: t.CS(), token: s.at }),
      });
    } catch {}
  }
  t.setCookie(res, "ad90_tt", "", 0);
  res.statusCode = 302; res.setHeader("Location", "/studio.html"); res.end();
};
