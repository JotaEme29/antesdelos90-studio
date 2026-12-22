const t = require("../_tiktok");
module.exports = async (req, res) => {
  if (!t.session(req)) return t.json(res, 401, { error: "Conecta primero tu cuenta de TikTok." });
  try { t.json(res, 200, { videos: (await t.channelVideos()).slice(0, 12).map(({ name, size }) => ({ name, size })) }); }
  catch (e) { t.json(res, 502, { error: "No se pudo leer la lista de vídeos: " + e.message }); }
};
