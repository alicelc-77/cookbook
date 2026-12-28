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
const imageOf = (x) => { const i = list(x)[0], url = typeof i === "string" ? i : i?.url || i?.contentUrl; return /^https:\/\//.test(url || "") ? url : null; };

function recipeFromPage(html) {
  for (const [, raw] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data; try { data = JSON.parse(raw.replace(/^\s*<!--|-->\s*$/g, "").replace(/[\u0000-\u001f]+/g, " ")); } catch { continue; }
    const n = findNode(data); if (!n) continue;
    const prep = isoMins(n.prepTime), cook = isoMins(n.cookTime), total = isoMins(n.totalTime);
    const r = { title: clean(n.name || n.headline), serves: firstNumber(n.recipeYield), prep, cook: cook ?? (total ? Math.max(total - (prep || 0), 0) || null : null), ingredients: list(n.recipeIngredient || n.ingredients).flatMap((i) => decode(typeof i === "string" ? i : i?.name).split("\n")).map(clean).filter(Boolean), steps: stepsOf(n.recipeInstructions), image: imageOf(n.image) };
    if (r.ingredients.length || r.steps.length) return r;
  }
  const props = (name) => [...html.matchAll(new RegExp(`<(\\w+)[^>]*itemprop=["']${name}["'][^>]*>([\\s\\S]*?)</\\1>`, "gi"))].map((m) => m[2]);
  const ingredients = [...props("recipeIngredient"), ...props("ingredients")].map(clean).filter(Boolean), title = clean((/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html) || /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1]);
  if (ingredients.length) return { title, serves: firstNumber(props("recipeYield")), prep: null, cook: null, ingredients, steps: stepsOf(props("recipeInstructions")), image: null };
  const body = html.replace(/<(script|style|nav|header|footer|aside|noscript|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<\/?(h\d|tr|ul|ol|section|article|dt|dd)\b[^>]*>/gi, "<br>");
  const r = recipeFromText(decode(body.replace(/[\r\n]+/g, " ")));
  return r && { ...r, title: title || r.title };
}

// Pasted text: the part between the "Ingredients" heading and the end of the method. The story above it is left out.
const HEAD = {
  ingredients: /^(?:the )?(?:ingredients?|ingredientes|ingr[ée]dients|zutaten|ingredienti)\b.{0,40}$/i,
  steps: /^(?:the )?(?:method|directions?|instructions?|preparation(?! time)|steps|how to make(?: it)?|preparaci[óo]n|elaboraci[óo]n|instrucciones|pasos|pr[ée]paration|[ée]tapes|zubereitung|preparazione|procedimento)\s*:?$/i,
  end: /^(?:notes?|nutrition.*|recipe notes?|tips?|video|comments?|leave a (?:comment|reply)|reviews?|related.*|more recipes.*|you (?:may|might) also like.*|did you make this.*|rate this.*|share.*|print.*|newsletter.*|notas?|comentarios|valor nutricional|sobre la firma|archivado en|m[áa]s informaci[óo]n|commentaires|kommentare)\s*:?$/i,
};
const minutesIn = (s) => { const h = /(\d+(?:[.,]\d+)?)\s*(?:h\b|hrs?\b|hours?|horas?|heures?|stunden?)/i.exec(s), m = /(\d+)\s*(?:m\b|mins?\b|minutes?|minutos?|minuten)/i.exec(s); return h || m ? Math.round((h ? +h[1].replace(",", ".") * 60 : 0) + (m ? +m[1] : 0)) : null; };
const AMOUNT = /^(?:[-*•·▢☐]\s*)?(?:\d|[¼½¾⅓⅔⅛]|a (?:pinch|handful)|una? (?:pizca|puñado))/i;
function recipeFromText(text) {
  const ls = String(text).split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean), bare = (l) => l.replace(/^[#*\s]+|[*\s]+$/g, "");
  let a = -1; // the last "Ingredients" heading with amounts right under it: pages repeat the word in their menus
  ls.forEach((l, i) => { if (HEAD.ingredients.test(bare(l)) && ls.slice(i + 1, i + 8).some((x) => AMOUNT.test(x))) a = i; });
  let ingredients = [], steps = [], from = a;
  if (a >= 0) {
    let b = ls.findIndex((l, i) => i > a && HEAD.steps.test(bare(l))); const stop = (i) => { const e = ls.findIndex((l, j) => j > i && HEAD.end.test(bare(l))); return e < 0 ? ls.length : e; };
    ingredients = ls.slice(a + 1, b < 0 ? stop(a) : b).filter((l) => !HEAD.end.test(bare(l)));
    if (b >= 0) steps = ls.slice(b + 1, stop(b)); else { const last = ingredients.findLastIndex((l) => AMOUNT.test(l) && l.length < 90); steps = ingredients.slice(last + 1).filter((l) => l.length > 40); ingredients = ingredients.filter((l) => !steps.includes(l)); }
  } else { // a caption or a note with no headings
    ingredients = ls.filter((l) => AMOUNT.test(l) && !/^\d+\s*[.)]/.test(l) && l.length < 90); const last = ls.lastIndexOf(ingredients.at(-1)); from = ls.indexOf(ingredients[0]);
    if (ingredients.length < 2) return null; steps = ls.slice(last + 1);
  }
  ingredients = ingredients.map((l) => l.replace(/^[-*•·▢☐]\s*/, "")).filter((l) => l.length < 160 && !/:$/.test(l) && !/^(?:\d+x|us customary|metric|scale|copy)\b/i.test(l));
  steps = steps.map((l) => l.replace(/^(?:step\s*|paso\s*)?\d+\s*[.):-]\s*/i, "").trim()).filter((l) => l.length > 8 && !/^(?:step|paso|[ée]tape)\s*\d+$/i.test(l));
  const find = (re) => ls.findIndex((l) => re.test(l)), after = (i) => (i < 0 ? "" : `${ls[i]} ${minutesIn(ls[i]) == null ? ls[i + 1] || "" : ""}`);
  const y = find(/\b(?:serves|servings?|yield|raciones|comensales|para \d+ personas|personnes|portionen)\b/i), s = y < 0 ? null : firstNumber(ls[y]) ?? firstNumber(ls[y + 1]);
  const title = bare(ls.slice(0, Math.max(from, 0)).find((l) => l.length > 3 && l.length < 90 && !/[.!?]$/.test(l) && !HEAD.end.test(bare(l)) && !/skip|menu|search|subscribe|log ?in|jump to/i.test(l)) || "");
  return ingredients.length || steps.length ? { title, serves: s, prep: minutesIn(after(find(/^prep(?:aration)?(?: time)?\b|^tiempo de preparaci|^pr[eé]paration\s*:?\s*\d|^preparaci[oó]n\s*:?\s*\d/i))), cook: minutesIn(after(find(/^cook(?:ing)?(?: time)?\b|^tiempo de cocci|^cuisson\s*:?\s*\d|^cocci[oó]n\s*:?\s*\d/i))), ingredients, steps, image: null } : null;
}
if (typeof module !== "undefined") module.exports = { recipeFromPage, recipeFromText };
