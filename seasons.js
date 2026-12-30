// Seasons without any HTML: finding the place someone typed, and what grows there in a given month.
// Everything happens in the page. The city is never sent anywhere and the device's location is never read.
const SEASON_COUNTRIES = { // every country the calendar covers, with the climate used where a crop has no data for it
  AT: "c", BE: "a", BG: "c", HR: "c", CY: "m", CZ: "c", DK: "c", EE: "b", FI: "b", FR: "a", DE: "c", GR: "m", HU: "p", IE: "a", IT: "m", LV: "b", LT: "b", LU: "c", MT: "m", NL: "a",
  PL: "c", PT: "m", RO: "c", SK: "p", ES: "m", SE: "b", CH: "h", TR: "m", GB: "a", NO: "b", IS: "b", SI: "c", RS: "c", BA: "c", ME: "m", MK: "c", AL: "m", XK: "c", UA: "c", MD: "c", BY: "c",
  AD: "h", MC: "m", SM: "m", VA: "m", LI: "h", GI: "m", JE: "a", GG: "a", IM: "a", FO: "b",
};
const countryName = (code, lang = "en") => { try { return new Intl.DisplayNames([lang], { type: "region" }).of(code); } catch { return code; } };
const flat = (s) => plain(s).replace(/ß/g, "ss").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

let towns = null;
function readTowns(text) { // "ES:Madrid=3255;Barcelona=1621;..." one country per line, thousands of people
  return text.split("\n").flatMap((line) => {
    let size = 0; const country = line.slice(0, 2);
    return line.slice(3).split(";").map((x) => { const [city, n] = x.split("="); if (n) size = +n; return { city, country, size, key: flat(city) }; });
  });
}
// Up to five places for what was typed: whole names first, then places in Europe, then the biggest.
function findPlaces(text, source) {
  const [name, where = ""] = text.split(",").map((x) => flat(x).replace(/^(vitoria gasteiz|gasteiz vitoria)$/, "vitoria")); if (name.length < 2) return [];
  towns ??= readTowns(source);
  const called = (code) => ["en", "es", "fr", "de", "it", "pt"].map((l) => flat(countryName(code, l)));
  const lands = Object.keys(SEASON_COUNTRIES).filter((c) => called(c).some((n) => n === name || (name.length > 3 && n.startsWith(name)))).map((country) => ({ city: "", country, size: 1e6, key: name }));
  const hits = [...lands, ...towns.filter((t) => t.key.startsWith(name))].filter((t) => !where || called(t.country).some((n) => n.startsWith(where)));
  const rank = (t) => (t.key === name ? 2 : 0) + (SEASON_COUNTRIES[t.country] ? 1 : 0), seen = new Set();
  return hits.sort((a, b) => rank(b) - rank(a) || b.size - a.size).filter((t) => { const k = flat(placeName(t)); return !seen.has(k) && seen.add(k); }).slice(0, 5).map((t) => ({ city: t.city, country: t.country, exact: t.key === name, covered: !!SEASON_COUNTRIES[t.country] }));
}
const placeName = (p) => [p.city, countryName(p.country)].filter(Boolean).join(", ");

const YEAR = 0xfff, has = (mask, month) => !!(mask >> ((month + 12) % 12) & 1);
const entry = (text, code) => { const x = text.split(" ").find((e) => e.startsWith(code)); return x ? parseInt(x.slice(code.length), 16) : null; };
// The months of one crop in one country, from its own data or else from its climate. Null when nothing is known.
function monthsOf(p, country) {
  const own = entry(p.by, country), mask = own ?? entry(p.zone, SEASON_COUNTRIES[country] || "-");
  if (own == null && mask === YEAR && p.kind === "f") return null; // fresh fruit all year in a climate only means greenhouses
  return mask ? { mask, own: own != null, year: mask === YEAR, glass: !!p.glass && country === "ES" } : null;
}
// Everything around in a month. Crops with the shortest season come first, as those are the ones not to miss.
function inSeason(produce, country, month) {
  const count = (m) => m.toString(2).replace(/0/g, "").length;
  return produce.map((p) => ({ p, m: monthsOf(p, country) })).filter((x) => x.m && has(x.m.mask, month))
    .map((x) => ({ ...x, first: !has(x.m.mask, month - 1), last: !has(x.m.mask, month + 1), n: count(x.m.mask) })).sort((a, b) => a.n - b.n || a.p.name.localeCompare(b.p.name));
}
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function monthRange(mask, short) { // "November to March", going round the end of the year
  if (mask === YEAR) return "all year";
  const name = (i) => (short ? MONTHS[i % 12].slice(0, 3) : MONTHS[i % 12]), out = [];
  for (let i = 0; i < 12; i++) if (has(mask, i) && !has(mask, i - 1)) { let e = i; while (has(mask, e + 1)) e++; out.push(e === i ? name(i) : `${name(i)} to ${name(e)}`); }
  return out.join(" and ");
}

// The crops in a recipe. What is in the title or is the main ingredient counts most.
const found = new Map(), wordsOf = new Map();
// Only what is bought fresh: tomato paste, garlic powder and dried mushrooms have no season.
function cropText(s) {
  const foods = foodsIn(s), fresh = foods.filter((f) => f.aisle === "Fruit and vegetables").map((f) => f.en); return foods.length > fresh.length ? fresh.join(", ") : plain(s);
}
function cropsIn(r, produce) {
  const parts = [`${r.title}, ${r.main || ""}`, ...r.ingredients.map((i) => i.name)].map(cropText), key = `${r.id}|${parts.join("|")}`;
  if (!found.has(key)) {
    const test = (p, s) => { if (!wordsOf.has(p)) wordsOf.set(p, new RegExp(p.words)); return wordsOf.get(p).test(s); };
    const main = produce.filter((p) => test(p, parts[0]));
    found.set(key, { main, lines: parts.slice(1).map((s) => produce.filter((p) => !main.includes(p) && test(p, s))).filter((l) => l.length) });
  }
  return found.get(key);
}
// How well a recipe fits a month: above 0 is in season, below 0 is out of season, 0 is any time.
function seasonOf(r, produce, country, month) {
  const { main, lines } = cropsIn(r, produce), good = [], bad = [];
  const judge = (p) => { const m = p.basic ? null : monthsOf(p, country); if (!m || m.year) return 0; const now = has(m.mask, month); (now ? good : bad).push({ p, m }); return now ? 1 : -1; };
  let score = main.reduce((n, p) => n + judge(p) * 3, 0); const wrong = bad.length > 0;
  for (const l of lines) score += Math.max(-1, Math.min(1, l.reduce((n, p) => n + judge(p), 0)));
  if (!good.length && !bad.length) { // no crop to go by, so the season tags decide
    const tags = tagsOf(r, "season"), now = ["Winter", "Spring", "Summer", "Autumn"][Math.floor(((month + 1) % 12) / 3)];
    score = tags.includes(now) ? 1 : !tags.length || tags.includes("All year") ? 0 : -1;
  }
  return { score, good, bad, fits: score > 0 && !wrong };
}
if (typeof module !== "undefined") { Object.assign(globalThis, { plain: require("./logic.js").plain }); module.exports = { findPlaces, placeName, monthsOf, inSeason, monthRange, cropsIn, seasonOf, SEASON_COUNTRIES }; }
