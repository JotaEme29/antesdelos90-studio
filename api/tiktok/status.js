const t = require("../_tiktok");
module.exports = async (req, res) => {
  const s = t.session(req);
  if (!s) return t.json(res, 401, { error: "Conecta primero tu cuenta de TikTok." });
  const id = new URL(req.url, "https://x").searchParams.get("id");
  if (!id) return t.json(res, 400, { error: "Falta el id" });
  const r = await fetch("https://open.tiktokapis.com/v2/post/publish/status/fetch/", {
    method: "POST", headers: { Authorization: "Bearer " + s.at, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ publish_id: id }),
  });
  const d = await r.json();
  t.json(res, 200, { status: d.data && d.data.status, fail_reason: d.data && d.data.fail_reason, error: d.error && d.error.code !== "ok" ? d.error.message : null });
};
