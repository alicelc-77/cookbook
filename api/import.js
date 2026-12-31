// GET /api/import?url=... opens a recipe page and answers with the recipe alone. Runs as a Vercel function.
const dns = require("node:dns").promises, net = require("node:net");
const { recipesFromPage, recipeFromText, sourceOf, isReader, playerOf } = require("../importer.js");
const MAX = 4e6, no = (status, why) => Object.assign(new Error(why), { status, why });

const inside = (ip) => net.isIPv4(ip) ? /^(?:0|10|127)\.|^169\.254\.|^192\.168\.|^172\.(?:1[6-9]|2\d|3[01])\.|^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^(?:22[4-9]|2[3-5]\d)\./.test(ip) : !/^[23]/.test(ip);
async function check(link) { // only the public web, so that a link can never reach into the server's own network
  let u; try { u = new URL(link); } catch { throw no(400, "link"); }
  if (!/^https?:$/.test(u.protocol) || u.port || u.username || net.isIP(u.hostname.replace(/[[\]]/g, ""))) throw no(400, "link");
  const ips = await dns.lookup(u.hostname, { all: true }).catch(() => { throw no(404, "missing"); });
  if (ips.some((x) => inside(x.address))) throw no(400, "link");
  return u;
}
async function open(link, went) {
  const signal = AbortSignal.timeout(24000); let again = true;
  for (let hop = 0; hop < 5; hop++) {
    const u = await check(link), res = await fetch(u, { redirect: "manual", signal, headers: { accept: "text/html", "user-agent": "CookBook/1.0 (recipe import)" } }).catch(() => { throw signal.aborted ? no(504, "slow") : no(502, "missing"); });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) { link = new URL(res.headers.get("location"), u).href; if (went && playerOf(link)?.src) went.to = link; continue; }
    if (res.status === 404 || res.status === 410) throw no(404, "missing");
    if (!res.ok) { // busy sites turn one visit away and answer the next, so it asks once more
      console.error("import", u.hostname, res.status); await res.body?.cancel().catch(() => {}); if (!again) throw no(502, res.status >= 500 ? "down" : "refused"); again = false; await new Promise((r) => setTimeout(r, 900)); continue;
    }
    if (!/html/.test(res.headers.get("content-type") || "")) throw no(502, "refused");
    const parts = []; let size = 0;
    for await (const c of res.body) { size += c.length; if (size > MAX) break; parts.push(c); }
    return { html: Buffer.concat(parts).toString("utf8"), url: u.href };
  }
  throw no(502, "missing");
}
// A video page says little by itself, but some cooks write the whole recipe under the video.
const VIDEO = /(^|\.)(youtube\.com|youtu\.be|tiktok\.com|instagram\.com|vimeo\.com|facebook\.com|fb\.watch)$/;
function underVideo(html) {
  const at = /"shortDescription":("(?:[^"\\]|\\.)*")/.exec(html); if (!at) return null; let text; try { text = JSON.parse(at[1]); } catch { return null; }
  const r = recipeFromText(text), t = /<meta (?:name|property)="(?:og:)?title" content="([^"]*)"/.exec(html); return r && r.ingredients.length ? { ...r, title: t ? t[1].replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"') : r.title } : null;
}
// The picture a page shows when its link is shared. It stands in when the recipe names none.
function cover(html) {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (!/(?:property|name)\s*=\s*["']?(?:og:image(?::secure_url|:url)?|twitter:image(?::src)?)["'\s/>]/i.test(tag)) continue;
    const at = /content\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag), url = (at?.[1] ?? at?.[2] ?? "").replace(/&amp;|&#0?38;/g, "&").trim().replace(/^\/\//, "https://");
    if (/^https:\/\/[^\s"'<>()\\]+$/.test(url)) return url;
  }
  return null;
}
module.exports = async (req, res) => {
  let image = null; const went = {}; // went.to: the video that a short link leads to
  try {
    const { html, url } = await open(sourceOf(new URL(req.url, "http://x").searchParams.get("url") || ""), went), film = VIDEO.test(new URL(url).hostname), all = film ? [underVideo(html)] : recipesFromPage(html), recipe = all[0];
    image = recipe?.image || (isReader(url) ? null : cover(html)); if (!recipe) throw no(422, isReader(url) ? "reader" : film ? "video" : /(^|\.)recime\.app$/.test(new URL(url).hostname) ? "recime" : "none");
    res.setHeader("cache-control", "private, max-age=3600");
    res.statusCode = 200; res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ ...recipe, image, link: url, ...(all.length > 1 ? { all } : {}) }));
  } catch (e) { if (e.name === "TimeoutError") e = no(504, "slow"); res.statusCode = e.status || 502; res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ error: e.why || "refused", ...(image ? { image } : {}), ...(went.to ? { link: went.to } : {}) })); }
};
Object.assign(module.exports, { inside, check, no, underVideo, cover });
