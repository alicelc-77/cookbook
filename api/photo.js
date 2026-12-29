// GET /api/photo?url=... hands the app the photo of a recipe that lives on another site. A browser shows such a photo but won't
// let it be drawn into the picture people share. Only the app itself may ask, only for photos, and nothing is kept.
const { check, no } = require("./import.js"), MAX = 4.2e6; // Vercel sends no more than 4.5 MB
const KIND = /^image\/(?:jpeg|png|webp|gif|avif)$/;
module.exports = async (req, res) => {
  try {
    const own = req.headers["x-forwarded-host"] || req.headers.host; let from = null; try { from = new URL(req.headers.referer).host; } catch {}
    if (req.method !== "GET" || from !== own || (req.headers["sec-fetch-site"] || "same-origin") !== "same-origin") throw no(403, "refused");
    let link = new URL(req.url, "http://x").searchParams.get("url") || ""; const signal = AbortSignal.timeout(9000);
    for (let hop = 0; hop < 4; hop++) {
      const u = await check(link), got = await fetch(u, { redirect: "manual", signal, headers: { accept: "image/jpeg,image/png,image/webp,image/*;q=0.8", "user-agent": "CookBook/1.0 (recipe import)" } }).catch(() => { throw signal.aborted ? no(504, "slow") : no(502, "missing"); });
      if (got.status >= 300 && got.status < 400 && got.headers.get("location")) { link = new URL(got.headers.get("location"), u).href; continue; }
      const kind = (got.headers.get("content-type") || "").split(";")[0].trim().toLowerCase(); if (!got.ok || !KIND.test(kind)) throw no(502, "refused");
      const parts = []; let size = 0; for await (const c of got.body) { size += c.length; if (size > MAX) throw no(413, "big"); parts.push(c); }
      res.statusCode = 200; res.setHeader("content-type", kind); res.setHeader("cache-control", "private, max-age=86400"); res.setHeader("content-security-policy", "default-src 'none'"); return res.end(Buffer.concat(parts));
    }
    throw no(502, "missing");
  } catch (e) { if (e.name === "TimeoutError") e = no(504, "slow"); res.statusCode = e.status || 502; res.setHeader("content-type", "application/json"); res.setHeader("cache-control", "no-store"); res.end(JSON.stringify({ error: e.why || "refused" })); }
};
