const t = require("../_tiktok");
module.exports = async (req, res) => {
  const s = t.session(req);
  if (!s) return t.json(res, 200, { connected: false });
  const r = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,avatar_url,display_name", { headers: { Authorization: "Bearer " + s.at } });
  const d = await r.json();
  if (!d.data || !d.data.user) return t.json(res, 200, { connected: false, error: (d.error && d.error.message) || "No se pudo leer el perfil" });
  t.json(res, 200, { connected: true, scope: s.scope, user: d.data.user });
};
