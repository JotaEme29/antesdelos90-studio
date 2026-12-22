const crypto = require("crypto");
const t = require("../_tiktok");
module.exports = (req, res) => {
  if (!t.configured(res)) return;
  const state = crypto.randomBytes(16).toString("hex");
  t.setCookie(res, "ad90_state", state, 600);
  const q = new URLSearchParams({ client_key: t.CK(), scope: t.SCOPES, response_type: "code", redirect_uri: t.redirectUri(req), state });
  res.statusCode = 302;
  res.setHeader("Location", "https://www.tiktok.com/v2/auth/authorize/?" + q);
  res.end();
};
