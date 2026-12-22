// Utilidades compartidas del login con TikTok (los archivos que empiezan por _ no son rutas en Vercel).
const crypto = require("crypto");

const CK = () => process.env.TIKTOK_CLIENT_KEY;
const CS = () => process.env.TIKTOK_CLIENT_SECRET;
const REPO = "JotaEme29/antesdelos90-studio";
const SCOPES = "user.info.basic,video.upload";

function redirectUri(req) {
  return process.env.TIKTOK_REDIRECT_URI || `https://${req.headers.host}/api/tiktok/callback`;
}

// La sesión (token de TikTok) va cifrada en una cookie; la clave sale del client secret.
function key() { return crypto.createHash("sha256").update("ad90-session:" + CS()).digest(); }
function seal(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(JSON.stringify(obj)), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64url");
}
function unseal(s) {
  try {
    const b = Buffer.from(s, "base64url"), d = crypto.createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString());
  } catch { return null; }
}

function cookies(req) {
  return Object.fromEntries((req.headers.cookie || "").split(";").map(p => p.trim().split("=")).filter(p => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));
}
function setCookie(res, name, value, maxAge) {
  const prev = res.getHeader("Set-Cookie") || [];
  res.setHeader("Set-Cookie", [].concat(prev, `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`));
}
function session(req) {
  const s = unseal(cookies(req).ad90_tt || "");
  return s && s.exp > Date.now() ? s : null;
}
function json(res, code, data) { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(data)); }
function configured(res) {
  if (CK() && CS()) return true;
  json(res, 500, { error: "Faltan TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET en las variables de entorno de Vercel." });
  return false;
}

// Vídeos del canal: los de la release «tiktok» del repositorio (públicos).
async function channelVideos() {
  const r = await fetch(`https://api.github.com/repos/${REPO}/releases/tags/tiktok`, { headers: { "User-Agent": "antesdelos90-studio", Accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const rel = await r.json();
  return (rel.assets || []).filter(a => /^[\w.-]+\.mp4$/.test(a.name) && a.size <= 60 * 1024 * 1024)
    .sort((a, b) => b.name.localeCompare(a.name))
    .map(a => ({ name: a.name, size: a.size, url: a.browser_download_url }));
}

module.exports = { CK, CS, SCOPES, redirectUri, seal, unseal, cookies, setCookie, session, json, configured, channelVideos };
