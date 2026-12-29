// The page behind an invitation link. A chat app reads who invites from it for the preview, and a person goes straight on to the app.
// It looks the invitation up without taking it, and shows nothing but the name of whoever sent it and of the cook book.
const { safeName } = require("../invitation.js"), cloud = require("../config.js");
const e = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

module.exports = async (req, res) => {
  const id = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.exec(`${req.url} ${req.query?.id || ""}`)?.[0] || "", good = !!id; let x = null;
  if (good && cloud.url) try {
    const r = await fetch(`${cloud.url}/rest/v1/rpc/see_invite`, { method: "POST", signal: AbortSignal.timeout(4000), headers: { apikey: cloud.key, "content-type": "application/json" }, body: JSON.stringify({ invite: id }) }); if (r.ok) x = await r.json();
  } catch {} // the app says what is wrong, if anything is
  const who = x && (safeName(x.from) || "a friend"), book = x && safeName(x.book, 60), host = String(req.headers["x-forwarded-host"] || req.headers.host || ""), base = /^[a-z0-9.-]+(:\d+)?$/i.test(host) ? `${/^localhost/.test(host) ? "http" : "https"}://${host}/` : "/";
  const title = !x ? "Cook Book" : x.home ? `Cook together with ${who} in Cook Book` : `Join ${who} in Cook Book`;
  const text = !x ? "Keep your recipes, plan the week and write the shopping list." : x.home ? "Share your recipes, your week and one shopping list at home." : book ? `Fill the cook book “${book}” together and swap your favourite recipes.` : "Swap recipes, see what your friends are cooking and fill cook books together.";
  const to = good ? `/#join-${id}` : "/";
  res.statusCode = 200; res.setHeader("content-type", "text/html; charset=utf-8"); res.setHeader("cache-control", "private, no-store"); res.setHeader("x-robots-tag", "noindex");
  res.end(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${e(title)}</title><meta name="description" content="${e(text)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Cook Book"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(text)}">
<meta property="og:image" content="${e(base)}assets/share.png?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="The Cook Book characters">
<meta name="twitter:card" content="summary_large_image"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#bbff00">
<script>location.replace("${to}")</script><noscript><meta http-equiv="refresh" content="0;url=${to}"></noscript><style>body{margin:0;background:#bbff00}a{color:#171717}</style></head><body><noscript><a href="${to}">Open Cook Book</a></noscript></body></html>`);
};
