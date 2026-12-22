// Envía un vídeo del canal a la bandeja de TikTok del usuario conectado (video.upload, modo borrador).
const t = require("../_tiktok");
module.exports = async (req, res) => {
  if (req.method !== "POST") return t.json(res, 405, { error: "Usa POST" });
  const s = t.session(req);
  if (!s) return t.json(res, 401, { error: "Conecta primero tu cuenta de TikTok." });
  let body = "";
  for await (const ch of req) body += ch;
  let name; try { name = JSON.parse(body || "{}").name; } catch { return t.json(res, 400, { error: "Petición no válida" }); }
  const v = (await t.channelVideos()).find(x => x.name === name);
  if (!v) return t.json(res, 404, { error: "Ese vídeo no está en la lista del canal." });

  const file = await fetch(v.url);
  if (!file.ok) return t.json(res, 502, { error: `No se pudo descargar el vídeo (${file.status})` });
  const buf = Buffer.from(await file.arrayBuffer()), size = buf.length;

  const init = await fetch("https://open.tiktokapis.com/v2/post/publish/inbox/video/init/", {
    method: "POST", headers: { Authorization: "Bearer " + s.at, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ source_info: { source: "FILE_UPLOAD", video_size: size, chunk_size: size, total_chunk_count: 1 } }),
  });
  const d = await init.json();
  if (!d.data || !d.data.upload_url) return t.json(res, 502, { error: "TikTok no aceptó la subida: " + ((d.error && d.error.message) || init.status) });

  const put = await fetch(d.data.upload_url, {
    method: "PUT", body: buf,
    headers: { "Content-Type": "video/mp4", "Content-Length": String(size), "Content-Range": `bytes 0-${size - 1}/${size}` },
  });
  if (!put.ok) return t.json(res, 502, { error: `Falló el envío del vídeo a TikTok (${put.status})` });
  t.json(res, 200, { ok: true, publish_id: d.data.publish_id });
};
