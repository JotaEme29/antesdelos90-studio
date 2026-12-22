const t = require("../_tiktok");
module.exports = (req, res) => { t.setCookie(res, "ad90_tt", "", 0); res.statusCode = 302; res.setHeader("Location", "/studio.html"); res.end(); };
