// The page behind a link to one recipe. A chat app reads the title and photo from it for the preview, and a person goes straight on to
// the app. With "photo" it answers with the photo of the recipe, with the logo on it. Nothing here can be found by a search engine.
const { safeName } = require("../invitation.js"), cloud = require("../config.js"), { RECIPES } = require("../data.js"), { check } = require("./import.js"), { branded, fetched } = require("./_photo.js");
const e = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

module.exports = async (req, res) => {
  const id = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.exec(`${req.url} ${req.query?.id || ""}`)?.[0] || ""; let x = null;
  if (id && cloud.url) try {
    const r = await fetch(`${cloud.url}/rest/v1/rpc/see_recipe`, { method: "POST", signal: AbortSignal.timeout(5000), headers: { apikey: cloud.key, "content-type": "application/json" }, body: JSON.stringify({ link: id }) }); if (r.ok) x = await r.json();
  } catch {} // the app says what is wrong, if anything is
  const own = x && RECIPES.find((r) => r.id === x.item), image = String(x?.doc?.image || own?.image || ""), mine = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);
  res.setHeader("cache-control", "private, no-store"); res.setHeader("x-robots-tag", "noindex");
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || ""), base = /^[a-z0-9.-]+(:\d+)?$/i.test(host) ? `${/^localhost/.test(host) ? "http" : "https"}://${host}/` : "/";
  const web = /^https:\/\/[^\s"'<>()\\]+$/.test(image), ours = /^assets\/[\w-]+\.(?:jpg|png|webp)$/.test(image), plain = `${base}assets/share.png?v=2`;
  if (/[?&]photo=1/.test(req.url)) {
    const send = (type, bytes) => { res.statusCode = 200; res.setHeader("content-type", type); res.setHeader("content-security-policy", "default-src 'none'"); res.end(bytes); }, turn = (to) => { res.statusCode = 302; res.setHeader("location", to); res.end(); };
    if (!mine && !web && !ours) return turn(plain); let bytes = null; try { bytes = mine ? Buffer.from(mine[2], "base64") : web ? await fetched(image, check) : await fetched(base + image); } catch (err) { console.error("share photo", err.message); return turn(plain); }
    try { return send("image/jpeg", await branded(bytes)); } catch (err) { console.error("share photo", err.message); return mine ? send(mine[1], bytes) : turn(web ? image : base + image); } // without the logo rather than without a photo
  }
  const name = x && String(x.doc?.edit?.title || own?.title || "").replace(/\s+/g, " ").trim().slice(0, 120), title = name || "Cook Book", text = name ? `${safeName(x.from) || "A friend"} wants to share this recipe from c00kb00k with you.` : "Keep your recipes, plan the week and write the shopping list.";
  const photo = mine || web || ours ? `${base}api/recipe?id=${id}&photo=1&v=2` : plain, to = id ? `/#see-${id}` : "/";
  res.statusCode = 200; res.setHeader("content-type", "text/html; charset=utf-8");
  res.end(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${e(title)}</title><meta name="description" content="${e(text)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Cook Book"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(text)}">
<meta property="og:image" content="${e(photo)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff">
<script>location.replace("${to}")</script><noscript><meta http-equiv="refresh" content="0;url=${to}"></noscript></head><body><noscript><a href="${to}">Open the recipe</a></noscript></body></html>`);
};
