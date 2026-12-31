// Reads a recipe out of a web page or pasted text. Only the recipe is kept: title, servings, times, ingredients, steps.
// Used by the page and by api/import.js on the server. Nothing here needs a browser.
const decode = (s) => String(s ?? "").replace(/<(?:br|\/p|\/li|\/div)[^>]*>/gi, "\n").replace(/<\/?(?:b|strong|i|em|a|span|u|sup|sub)\b[^>]*>/gi, "").replace(/<[^>]+>/g, " ")
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => { try { return String.fromCodePoint(parseInt(n, x ? 16 : 10)); } catch { return " "; } })
  .replace(/&(nbsp|quot|apos|lt|gt|frac12|frac14|frac34|deg|eacute|egrave|agrave|ntilde|aacute|iacute|oacute|uacute|ccedil|rsquo|amp);/g, (_, n) => ({ nbsp: " ", quot: '"', apos: "'", lt: "<", gt: ">", frac12: "½", frac14: "¼", frac34: "¾", deg: "°", eacute: "é", egrave: "è", agrave: "à", ntilde: "ñ", aacute: "á", iacute: "í", oacute: "ó", uacute: "ú", ccedil: "ç", rsquo: "’", amp: "&" })[n])
  .replace(/[ \t\u00a0]+/g, " ");
const clean = (s) => decode(s).replace(/\s+/g, " ").trim();
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const isoMins = (t) => { const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+(?:\.\d+)?)M)?)?/.exec(t || ""); const n = m ? (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; return n ? Math.round(n) : null; };
const firstNumber = (x) => { const m = list(x).map(String).join(" ").match(/\d+/); return m && +m[0] > 0 && +m[0] <= 50 ? +m[0] : null; };
const stepsOf = (x) => list(x).flatMap((s) => typeof s === "string" ? decode(s).split(/\n+/) : s?.itemListElement ? stepsOf(s.itemListElement) : s?.text ? [s.text] : s?.name ? [s.name] : [])
  .map(clean).map((s) => s.replace(/^(?:step\s*)?\d+\s*[.):]\s*/i, "")).filter((s) => s.length > 2);
const isRecipe = (n) => n && typeof n === "object" && list(n["@type"]).some((t) => /(^|\/)Recipe$/.test(t));
function findNode(x, deep = 0) {
  if (!x || typeof x !== "object" || deep > 8) return null;
  if (isRecipe(x)) return x;
  for (const v of Array.isArray(x) ? x : Object.values(x)) { const hit = findNode(v, deep + 1); if (hit) return hit; }
  return null;
}
function findNodes(x, deep = 0, out = []) { // every recipe on the page, for the articles that hold a few
  if (!x || typeof x !== "object" || deep > 8) return out;
  if (isRecipe(x)) out.push(x); else for (const v of Array.isArray(x) ? x : Object.values(x)) findNodes(v, deep + 1, out);
  return out;
}
const imageOf = (x) => { const i = list(x)[0], url = typeof i === "string" ? i : i?.url || i?.contentUrl; return /^https:\/\//.test(url || "") ? url : null; };

// Just the Recipe shows somebody else's page, and its link carries the address of that page. The recipe is read there.
const isReader = (link) => { try { return /^(?:www\.)?justtherecipe\.(?:com|app)$/.test(new URL(link).hostname); } catch { return false; } };
function sourceOf(link) {
  link = String(link).trim(); if (!isReader(link)) return link; const raw = /[?&]url=(.*)$/i.exec(link)?.[1]; if (!raw) return link;
  let to = /^https?:\/\//i.test(raw) ? raw : new URL(link).searchParams.get("url") || ""; if (to && !/^https?:\/\//i.test(to)) to = `https://${to}`; // some copy it as it is, some encode it
  try { return /\./.test(new URL(to).hostname) && !isReader(to) ? to : link; } catch { return link; }
}
// The player of a video link: where it is, and its shape. Null for any other link. "short" is an address that only leads to the video.
function playerOf(link) {
  let u; try { u = new URL(String(link || "").trim()); } catch { return null; } if (!/^https?:$/.test(u.protocol)) return null;
  const h = u.hostname.toLowerCase().replace(/^(?:www|m|music|mobile|web)\./, ""), p = u.pathname, q = u.searchParams; let x;
  if (/^(?:youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(h)) {
    x = h === "youtu.be" ? /^\/([\w-]{11})(?:\/|$)/.exec(p) : /^\/watch\/?$/.test(p) ? /^([\w-]{11})$/.exec(q.get("v") || "") : /^\/(?:shorts|live|embed|v)\/([\w-]{11})(?:\/|$)/.exec(p); if (!x) return null;
    const t = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(q.get("t") || q.get("start") || ""), at = t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0;
    return { on: "YouTube", shape: /^\/shorts\//.test(p) ? "tall" : "wide", src: `https://www.youtube-nocookie.com/embed/${x[1]}?playsinline=1&rel=0${at ? `&start=${at}` : ""}` };
  }
  if (h === "tiktok.com" && (x = /^\/(?:@[^/]*\/(?:video|photo)|v|player\/v1|embed(?:\/v2)?)\/(\d{8,25})/.exec(p))) return { on: "TikTok", shape: "tall", src: `https://www.tiktok.com/player/v1/${x[1]}?rel=0` };
  if (/^v[mt]\.tiktok\.com$/.test(h) && p.length > 1 || h === "tiktok.com" && /^\/t\/\w/.test(p)) return { on: "TikTok", shape: "tall", short: true };
  if (h === "instagram.com" && /^\/share\/(?:reel|p|tv)?\/?\w/.test(p)) return { on: "Instagram", shape: "post", short: true };
  if (h === "instagram.com" && (x = /^\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]{5,40})(?:\/|$)/.exec(p))) return { on: "Instagram", shape: "post", src: `https://www.instagram.com/${x[1] === "reels" ? "reel" : x[1]}/${x[2]}/embed/` };
  if (/^(?:player\.)?vimeo\.com$/.test(h) && (x = /^\/(?:video\/|channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d{5,12})(?:\/([0-9a-f]{6,16}))?(?:\/|$)/.exec(p))) { const key = x[2] || (/^[0-9a-f]{6,16}$/.exec(q.get("h") || "") || [])[0]; return { on: "Vimeo", shape: "wide", src: `https://player.vimeo.com/video/${x[1]}?dnt=1${key ? `&h=${key}` : ""}` }; }
  if (h === "facebook.com" && (/^\/(?:reel\/\d+|[^/]+\/videos\/(?:[^/]+\/)?\d+)/.test(p) || /^\/watch\/?$/.test(p) && /^\d+$/.test(q.get("v") || ""))) return { on: "Facebook", shape: /^\/reel\//.test(p) ? "tall" : "wide", src: `https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(`https://www.facebook.com${p}${q.get("v") ? `?v=${q.get("v")}` : ""}`)}` };
  if (u.protocol === "https:" && /\.(?:mp4|webm|m4v|mov)$/i.test(p)) return { on: h, shape: "wide", file: true, src: u.href };
  return null;
}
const readLd = (raw) => { try { return JSON.parse(raw.replace(/^\s*<!--|-->\s*$/g, "").replace(/[\u0000-\u001f]+/g, " ")); } catch { return null; } };
function fromNode(n) {
  const prep = isoMins(n.prepTime), cook = isoMins(n.cookTime), total = isoMins(n.totalTime);
  return { title: clean(n.name || n.headline), serves: firstNumber(n.recipeYield), prep, cook: cook ?? (total ? Math.max(total - (prep || 0), 0) || null : null), ingredients: list(n.recipeIngredient || n.ingredients).flatMap((i) => decode(typeof i === "string" ? i : i?.name).split("\n")).map(clean).filter(Boolean), steps: stepsOf(n.recipeInstructions), image: imageOf(n.image) };
}
function bodyText(html, marks) { // the words of the page, a line each. With marks, titles and pictures can be told apart from the rest
  let body = html.replace(/<!--[\s\S]*?-->|<(script|style|nav|header|footer|aside|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/[\u0001\u0002]/g, " ");
  if (marks) body = body.replace(/<h[1-6]\b[^>]*>/gi, "<br>\u0001 ").replace(/<img\b[^>]*?\ssrc=["'](https:\/\/[^\s"'<>()\\]+)["'][^>]*>/gi, "<br>\u0002 $1<br>");
  return decode(body.replace(/<\/?(h\d|tr|ul|ol|section|article|dt|dd)\b[^>]*>/gi, "<br>").replace(/[\r\n]+/g, " ").replace(/<br>\s*\u0001 (?:\s|<(?!br|\/h)[^>]*>|<br>)*/gi, "<br>\u0001 "));
}
// Some sites, ReciMe among them, describe the recipe for search engines but leave the ingredients out. Those are read from what the page shows:
// the list under the title "Ingredients", up to the next title.
function shownIngredients(html) {
  const at = /<h([1-6])\b[^>]*>(?:\s|<[^>]+>)*(?:ingredients?|ingredientes|ingr[ée]dients|zutaten|ingredienti)\s*:?\s*(?:<[^>]+>\s*)*<\/h\1>/i.exec(html); if (!at) return [];
  const rest = html.slice(at.index + at[0].length).replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, " "), end = rest.search(/<h[12]\b|<\/main>|<footer\b/i);
  return [...(end < 0 ? rest : rest.slice(0, end)).matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => clean(m[1])).filter((l) => l && l.length < 200).slice(0, 100);
}
function recipeFromPage(html) {
  for (const [, raw] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    const data = readLd(raw);
    const n = findNode(data); if (!n) continue;
    const r = fromNode(n); if (r.steps.length && !r.ingredients.length) r.ingredients = shownIngredients(html); if (r.ingredients.length || r.steps.length) return r;
  }
  const props = (name) => [...html.matchAll(new RegExp(`<(\\w+)[^>]*itemprop=["']${name}["'][^>]*>([\\s\\S]*?)</\\1>`, "gi"))].map((m) => m[2]);
  const ingredients = [...props("recipeIngredient"), ...props("ingredients")].map(clean).filter(Boolean), title = clean((/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html) || /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1]);
  if (ingredients.length) return { title, serves: firstNumber(props("recipeYield")), prep: null, cook: null, ingredients, steps: stepsOf(props("recipeInstructions")), image: null };
  const r = recipeFromText(bodyText(html));
  return r && { ...r, title: title || r.title };
}

// Pasted text: the part between the "Ingredients" heading and the end of the method. The story above it is left out.
const HEAD = {
  ingredients: /^(?:the )?(?:ingredients?|ingredientes|ingr[ée]dients|zutaten|ingredienti)\b.{0,40}$/i,
  steps: /^(?:the )?(?:method|directions?|instructions?|preparation(?! time)|steps|how to make(?: it)?|preparaci[óo]n|elaboraci[óo]n|instrucciones|pasos|pr[ée]paration|[ée]tapes|zubereitung|preparazione|procedimento)\s*:?$/i,
  end: /^(?:notes?|nutrition.*|recipe notes?|tips?|video|comments?|leave a (?:comment|reply)|reviews?|related.*|more recipes.*|you (?:may|might) also like.*|did you make this.*|rate this.*|share.*|print.*|newsletter.*|notas?|comentarios|valor nutricional|sobre la firma|archivado en|m[áa]s informaci[óo]n|commentaires|kommentare|(?:mis|tus|my) comentarios.*|si tienes dudas.*|s[íi]gue(?:nos)?\b.*|suscr[íi]be.*|inicia sesi[óo]n.*|reg[íi]strate.*|recibe (?:la|nuestra) newsletter.*|puedes seguir.*|subscribe.*|sign up.*|log in.*|follow us.*|abonnez-vous.*|inscrivez-vous.*|abonniere.*)\s*:?$/i,
};
const minutesIn = (s) => { const h = /(\d+(?:[.,]\d+)?)\s*(?:h\b|hrs?\b|hours?|horas?|heures?|stunden?)/i.exec(s), m = /(\d+)\s*(?:m\b|mins?\b|minutes?|minutos?|minuten)/i.exec(s); return h || m ? Math.round((h ? +h[1].replace(",", ".") * 60 : 0) + (m ? +m[1] : 0)) : null; };
const AMOUNT = /^(?:[-*•·▢☐]\s*)?(?:\d|[¼½¾⅓⅔⅛]|a (?:pinch|handful)|una? (?:pizca|puñado))/i;
const strip = (l) => l.replace(/^[#*\s]+|[*\s]+$/g, "");
const headsIn = (ls) => ls.flatMap((l, i) => (HEAD.ingredients.test(strip(l)) && ls.slice(i + 1, i + 8).some((x) => AMOUNT.test(x)) ? [i] : []));
const partOf = (ls, a, b) => { const mid = ls.slice(a + 1, b); return mid.some((l) => HEAD.steps.test(strip(l))) || mid.filter((l) => l.length > 60 && !AMOUNT.test(l)).length > 1; }; // true when a method stands between two lists, so they are two recipes
function recipeFromText(text) {
  const ls = String(text).split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean), bare = (l) => l.replace(/^[#*\s]+|[*\s]+$/g, "");
  let a = -1; // the last "Ingredients" heading with amounts right under it: pages repeat the word in their menus
  for (const i of headsIn(ls)) if (a < 0 || partOf(ls, a, i)) a = i; // the dough and the filling belong together
  let ingredients = [], steps = [], from = a;
  if (a >= 0) {
    let b = ls.findIndex((l, i) => i > a && HEAD.steps.test(bare(l))); const stop = (i) => { const e = ls.findIndex((l, j) => j > i && HEAD.end.test(bare(l))); return e < 0 ? ls.length : e; };
    ingredients = ls.slice(a + 1, b < 0 ? stop(a) : b).filter((l) => !HEAD.end.test(bare(l)) && !HEAD.ingredients.test(bare(l)) && !/^(?:para|pour|for|für)\s+\d+\s+\p{L}+$/iu.test(bare(l)));
    if (b >= 0) steps = ls.slice(b + 1, stop(b)); else { const last = ingredients.findLastIndex((l) => AMOUNT.test(l) && l.length < 90); steps = ingredients.slice(last + 1).filter((l) => l.length > 40); ingredients = ingredients.filter((l) => !steps.includes(l)); }
  } else { // a caption or a note with no headings
    ingredients = ls.filter((l) => AMOUNT.test(l) && !/^\d+\s*[.)]/.test(l) && l.length < 90); const last = ls.lastIndexOf(ingredients.at(-1)); from = ls.indexOf(ingredients[0]);
    if (ingredients.length < 2) return null; steps = ls.slice(last + 1);
  }
  ingredients = ingredients.map((l) => l.replace(/^[-*•·▢☐]\s*/, "")).filter((l) => l.length < (AMOUNT.test(l) ? 400 : 160) && !/:$/.test(l) && !/^(?:\d+x|us customary|metric|scale|copy)\b/i.test(l));
  steps = steps.map((l) => l.replace(/^(?:step\s*|paso\s*)?\d+\s*[.):-]\s*/i, "").trim()).filter((l) => l.length > 8 && !/^(?:step|paso|[ée]tape)\s*\d+$/i.test(l));
  const find = (re) => ls.findIndex((l) => re.test(l)), after = (i) => (i < 0 ? "" : `${ls[i]} ${minutesIn(ls[i]) == null ? ls[i + 1] || "" : ""}`);
  const y = find(/\b(?:serves|servings?|yield|raciones|comensales|para \d+ (?:personas|unidades|piezas|porciones)|personnes|portionen)\b/i), s = y < 0 ? null : firstNumber(ls[y]) ?? firstNumber(ls[y + 1]);
  const title = bare(ls.slice(0, Math.max(from, 0)).find((l) => l.length > 3 && l.length < 90 && !/[.!?]$/.test(l) && !HEAD.end.test(bare(l)) && !/skip|menu|search|subscribe|log ?in|jump to/i.test(l)) || "");
  return ingredients.length || steps.length ? { title, serves: s, prep: minutesIn(after(find(/^prep(?:aration)?(?: time)?\b|^tiempo de preparaci|^pr[eé]paration\s*:?\s*\d|^preparaci[oó]n\s*:?\s*\d/i))), cook: minutesIn(after(find(/^cook(?:ing)?(?: time)?\b|^tiempo de cocci|^cuisson\s*:?\s*\d|^cocci[oó]n\s*:?\s*\d/i))), ingredients, steps, image: null } : null;
}
// Some pages and cookbook pages hold a few recipes: each has its own ingredients and its own method.
const META = /^(?:dificultad|difficulty|difficult[ée]|tiempo|time|temps|total|para|pour|for|f[üu]r|serves|servings?|makes|yield|raciones|comensales|prep|cook|cuisson|cocci|preparaci|pr[ée]paration|zubereit|foto|photo|image|imagen|by|por|par)\b/i;
function recipesFromText(text) {
  const raw = String(text).split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l.replace(/^[\u0001\u0002]\s*/, "")), ls = raw.map((l) => l.replace(/^\u0001\s*/, "")), one = () => [recipeFromText(ls.filter((l) => l[0] !== "\u0002").join("\n"))].filter(Boolean);
  const heads = []; for (const i of headsIn(ls)) if (!heads.length || partOf(ls, heads.at(-1), i)) heads.push(i);
  if (heads.length < 2) return one();
  const name = (l) => l[0] !== "\u0002" && l.length > 3 && l.length < 90 && (!AMOUNT.test(l) || /^\d+\s*[.)]\s*\p{L}/u.test(l)) && !META.test(l) && !HEAD.steps.test(strip(l)) && !HEAD.ingredients.test(strip(l)) && !HEAD.end.test(strip(l)), at = heads.map((h, k) => {
    const from = k ? heads[k - 1] + 1 : 0; let loose = -1;
    for (let i = h - 1; i >= from; i--) { if (raw[i][0] === "\u0001" && name(ls[i])) return i; if (loose < 0 && h - i < 13 && name(ls[i]) && !/[.!?:,;]$/.test(ls[i])) loose = i; }
    return loose < 0 ? h : loose;
  });
  const out = at.map((i, k) => { const part = ls.slice(i, at[k + 1]), r = recipeFromText(part.filter((l) => l[0] !== "\u0002").join("\n")); return r && { ...r, title: i === heads[k] ? "" : strip(ls[i]).replace(/^\d+\s*[.)]\s*/, ""), image: part.slice(0, part.findIndex((l) => HEAD.steps.test(strip(l))) + 1).find((l) => l[0] === "\u0002")?.slice(1).trim() || null }; });
  const all = apart(out); return all.length > 1 ? all : one();
}
// A page can print the same recipe twice, once in the story and once on a card.
const alike = (t) => String(t || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const apart = (rs) => rs.filter((r) => r && r.ingredients.length > 1 && r.steps.length).filter((r, i, all) => !all.slice(0, i).some((o) => (alike(r.title) && alike(r.title) === alike(o.title)) || r.ingredients.filter((x) => o.ingredients.some((y) => alike(x) === alike(y))).length > r.ingredients.length * .6)).slice(0, 24);
function recipesFromPage(html) {
  const nodes = []; for (const [, raw] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { const data = readLd(raw); if (data) findNodes(data, 0, nodes); }
  let all = apart(nodes.map(fromNode)); if (all.length < 2) all = recipesFromText(bodyText(html, true));
  if (all.length < 2) return [recipeFromPage(html)].filter(Boolean);
  return all.map((r, i) => ({ ...r, title: r.title || `Recipe ${i + 1}` }));
}
if (typeof module !== "undefined") module.exports = { recipeFromPage, recipesFromPage, recipeFromText, recipesFromText, sourceOf, isReader, playerOf };
