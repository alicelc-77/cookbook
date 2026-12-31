// Settings, "Import recipes": brings the recipes over from ReciMe. ReciMe has no connection for other apps, so they come as the
// files it gives (a PDF for each recipe, or the copy its support sends) or as links. Files are read on the device itself.
// What was found goes to the window that lists several recipes (severalDialog in app.js), so nothing is added unseen.
const LOTS = 6e7, key1 = (k) => String(k).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const NAMES = {
  title: ["title", "name", "recipename", "recipetitle"], ingredients: ["ingredients", "recipeingredient", "recipeingredients", "ingredientlist", "ingredientsections", "ingredientgroups"],
  steps: ["instructions", "recipeinstructions", "directions", "steps", "method", "instructionsections", "preparation"], serves: ["servings", "serves", "recipeyield", "yield", "portions", "numberofservings"],
  prep: ["preptime", "preptimeminutes", "preptimemins", "preparationtime", "prep"], cook: ["cooktime", "cooktimeminutes", "cooktimemins", "cookingtime", "cook"], total: ["totaltime", "totaltimeminutes", "totaltimemins"],
  image: ["imageurl", "image", "photourl", "photo", "picture", "coverimage", "thumbnailurl", "thumbnail", "images"], link: ["sourceurl", "originalurl", "recipeurl", "source", "website", "link", "url"], notes: ["notes", "note", "recipenotes"],
};
const has1 = (x) => (Array.isArray(x) ? x.length > 0 : x != null && x !== "");
const pick1 = (o, what) => { const at = Object.fromEntries(Object.entries(o).map(([k, v]) => [key1(k), v])); return NAMES[what].map((n) => at[n]).find(has1); };
const httpsIn = (x) => { for (const v of [x].flat(3)) { const u = typeof v === "string" ? v : v?.url || v?.contentUrl || v?.uri; const hit = /https?:\/\/[^\s"'<>()\\]+/.exec(typeof u === "string" ? u : ""); if (hit) return hit[0]; } return ""; };
const timeOf = (x) => { if (typeof x === "number") return x > 0 && x < 6000 ? Math.round(x) : null; const s = String(x ?? "").trim(); return /^\d+$/.test(s) ? timeOf(+s) : /^P/.test(s) ? isoMins(s) : minutesIn(s); };
// One cell of a table can hold a whole list: a line each, a list in brackets, or parts between bars.
function linesIn(x, numbered) {
  if (Array.isArray(x)) return x.flatMap((v) => linesIn(v, numbered));
  if (x && typeof x === "object") {
    const at = Object.fromEntries(Object.entries(x).map(([k, v]) => [key1(k), v])), inner = ["items", "ingredients", "steps", "instructions", "itemlistelement"].map((k) => at[k]).find(Array.isArray); if (inner) return linesIn(inner, numbered);
    const whole = ["text", "original", "originaltext", "raw", "rawtext", "display", "displaytext", "description", "instruction"].map((k) => at[k]).find((v) => typeof v === "string" && v.trim()); if (whole) return linesIn(whole, numbered);
    const part = (...ks) => { const v = ks.map((k) => at[k]).find(has1); return v && typeof v === "object" ? v.name || v.abbreviation || "" : v ?? ""; };
    const line = [part("quantity", "amount", "qty"), part("unit", "unitname"), part("name", "ingredient", "food", "title")].join(" ").replace(/\s+/g, " ").trim(), more = part("note", "comment", "preparation"); return line ? [more ? `${line}, ${more}` : line] : [];
  }
  const s = String(x ?? "").trim(); if (/^\[[\s\S]*\]$/.test(s)) try { return linesIn(JSON.parse(s), numbered); } catch {}
  let ls = decode(s).split(/\r?\n/); if (ls.length === 1) ls = /\s*\|\s*/.test(s) ? s.split(/\s*\|\s*/) : numbered ? s.split(/\s+(?=\d{1,2}[.)]\s+\p{Lu})/u) : ls;
  return ls.map((l) => clean(l).replace(/^[-*•·▢☐]\s*/, "")).map((l) => (numbered ? l.replace(/^(?:step\s*)?\d{1,2}\s*[.):]\s+/i, "") : l)).filter((l) => /[\p{L}\d]/u.test(l));
}
function recipeOf(o) { // null when it isn't a recipe
  const title = pick1(o, "title"); if (typeof title !== "string" || !title.trim()) return null;
  const ingredients = linesIn(pick1(o, "ingredients")).filter((l) => !/:$/.test(l)), steps = linesIn(pick1(o, "steps"), true); if (!ingredients.length && !steps.length) return null;
  const prep = timeOf(pick1(o, "prep")), total = timeOf(pick1(o, "total")), image = httpsIn(pick1(o, "image")).replace(/^http:/, "https:"), link = httpsIn(Object.entries(o).filter(([k]) => NAMES.link.includes(key1(k))).sort(([a], [b]) => NAMES.link.indexOf(key1(a)) - NAMES.link.indexOf(key1(b))).map(([, v]) => v));
  return { title: clean(title).slice(0, 160), serves: firstNumber(pick1(o, "serves")), prep, cook: timeOf(pick1(o, "cook")) ?? (total ? Math.max(total - (prep || 0), 0) || null : null), ingredients, steps, image: image || null, link, notes: linesIn(pick1(o, "notes")).join("\n").slice(0, 5000) };
}
function recipesInData(x, deep = 0, out = []) {
  if (!x || typeof x !== "object" || deep > 8) return out;
  if (!Array.isArray(x)) { const r = recipeOf(x); if (r) { out.push(r); return out; } }
  for (const v of Object.values(x)) recipesInData(v, deep + 1, out); return out;
}
function rowsOf(text) { // a table with commas, semicolons or tabs. What stands in quotes can hold all of them, and new lines
  text = text.replace(/^\uFEFF/, ""); const top = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, ""), by = [",", ";", "\t"].sort((a, b) => top.split(b).length - top.split(a).length)[0], rows = [[]]; let cell = "", open = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (open) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += c; i++; } else open = false; } else if (c === '"' && !cell) open = true;
    else if (c === by) { rows.at(-1).push(cell); cell = ""; } else if (c === "\n") { rows.at(-1).push(cell.replace(/\r$/, "")); cell = ""; rows.push([]); } else cell += c;
  }
  rows.at(-1).push(cell); return rows.filter((r) => r.some((x) => x.trim()));
}
function recipesInTable(text) { const [head, ...rows] = rowsOf(text); return head ? rows.map((r) => recipeOf(Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])))).filter(Boolean) : []; }
// A ZIP says at its end what is in it. Browsers can unpack each part by themselves.
const unpack = async (bytes, how) => { const parts = []; let size = 0; for (const r = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(how)).getReader(); ;) { const { done, value } = await r.read(); if (done) break; if ((size += value.length) > LOTS) throw { code: "big" }; parts.push(value); } return new Uint8Array(await new Blob(parts).arrayBuffer()); };
async function filesInZip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.length), out = []; let e = bytes.length - 22, all = 0; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw { code: "open" };
  for (let n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); n--;) {
    if (v.getUint32(p, true) !== 0x02014b50) throw { code: "open" }; const how = v.getUint16(p + 10, true), packed = v.getUint32(p + 20, true), len = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + len));
    p += 46 + len + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); if (/\/$|(?:^|\/)(?:__MACOSX|\.)/.test(name)) continue;
    const from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = bytes.subarray(from, from + packed), got = how === 8 ? await unpack(raw, "deflate-raw") : raw; if ((all += got.length) > LOTS) throw { code: "big" }; out.push(new File([got], name.split("/").pop()));
  }
  return out;
}
// The text of a PDF comes as loose pieces with a place on the page. They are put back into lines and, when the ingredients stand beside
// the method, into two columns. A PDF that is only a picture is read like a photo.
let pdfs = null;
const pdfReader = () => (pdfs ??= (async () => { const at = (f) => new URL(`vendor/pdf/${f}`, document.baseURI).href, lib = await import(at("pdf.min.js")); lib.GlobalWorkerOptions.workerSrc = at("pdf.worker.min.js"); return lib; })().catch(() => { pdfs = null; throw { code: "off" }; }));
const OWN1 = /^(?:recime\b.{0,40}|.{0,30}\brecime\.app\S*|(?:page\s*)?\d+\s*(?:of|\/)\s*\d+)$/i;
function linesOnPage(items) {
  const ls = []; for (const i of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) { const l = ls.at(-1); if (l && Math.abs(l.y - i.y) < Math.max(l.h, i.h) * .5) { l.items.push(i); l.h = Math.max(l.h, i.h); } else ls.push({ y: i.y, h: i.h, items: [i] }); }
  return ls.map((l) => { l.items.sort((a, b) => a.x - b.x); let text = "", end = null; for (const i of l.items) { text += `${end != null && i.x - end > i.h * .15 ? " " : ""}${i.text}`; end = i.x + i.w; } return { text: text.replace(/\s+/g, " ").trim(), y: l.y, h: l.h, bbox: { x0: l.items[0].x, x1: end } }; }).filter((l) => l.text && !OWN1.test(l.text));
}
const sentences = (ls) => { const pars = []; ls.forEach((l, i) => { const up = ls[i - 1]; if (up && up.y - l.y < Math.max(up.h, l.h) * 1.75 && Math.abs(up.h - l.h) < 1.5) pars.at(-1).lines.push(l); else pars.push({ lines: [l] }); }); return linesOf([{ paragraphs: pars }]); };
function textOfPages(pages) {
  let split = null, left = [], right = []; const top = [], out = [], put = () => { out.push(...sentences(left), ...sentences(right)); left = []; right = []; };
  for (const items of pages) {
    const heads = items.filter((i) => HEAD.steps.test(i.text.trim()) || HEAD.ingredients.test(i.text.trim())), a = heads.find((i) => HEAD.ingredients.test(i.text.trim())), b = a && heads.find((i) => HEAD.steps.test(i.text.trim()) && Math.abs(i.y - a.y) < 30 && i.x - a.x > 60);
    if (b) { put(); split = b.x - 6; const over = Math.max(a.y, b.y) + 4; out.push(...sentences(linesOnPage(items.filter((i) => i.y > over)))); const under = items.filter((i) => i.y <= over); left.push(...linesOnPage(under.filter((i) => i.x < split))); right.push(...linesOnPage(under.filter((i) => i.x >= split))); }
    else if (split != null && !a) { left.push(...linesOnPage(items.filter((i) => i.x < split))); right.push(...linesOnPage(items.filter((i) => i.x >= split))); }
    else { put(); split = null; out.push(...sentences(linesOnPage(items))); }
  }
  put(); const first = linesOnPage(pages[0] || []), stop = first.findIndex((l) => HEAD.ingredients.test(l.text)), big = (stop < 0 ? first : first.slice(0, stop)).filter((l) => /\p{L}{2}/u.test(l.text)), tall = Math.max(0, ...big.map((l) => l.h));
  for (const l of big) if (l.h > tall - .5 && (!top.length || top.length < 3)) top.push(l.text); return { text: out.join("\n"), title: top.join(" ").slice(0, 160) };
}
async function recipesInPdf(file, signal) {
  const lib = await pdfReader(), task = lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }); let doc; try { doc = await task.promise; } catch (e) { throw { code: e?.name === "PasswordException" ? "locked" : "open" }; }
  try {
    const pages = [], links = []; for (let n = 1; n <= Math.min(doc.numPages, 400); n++) {
      if (signal.aborted) return []; const p = await doc.getPage(n); pages.push((await p.getTextContent()).items.filter((i) => i.str?.trim()).map((i) => ({ text: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || i.height || 10 })));
      if (n < 3) links.push(...(await p.getAnnotations().catch(() => [])).map((x) => x.url).filter((u) => /^https?:/.test(u || "") && !/(?:^|\.)recime\.app$|(?:^|\.)(?:apple|google)\.com$/.test(new URL(u).hostname))); p.cleanup();
    }
    if (pages.flat().length < 5) { // no words in it, so it is a picture
      const shots = []; for (let n = 1; n <= Math.min(doc.numPages, 6); n++) { const p = await doc.getPage(n), v = p.getViewport({ scale: 2 }), c = document.createElement("canvas"); c.width = v.width; c.height = v.height; await p.render({ canvasContext: c.getContext("2d"), viewport: v }).promise; shots.push(new File([await new Promise((ok) => c.toBlob(ok, "image/png"))], `${n}.png`)); }
      const got = await readPhotos(shots, signal); return got ? got.all || [got] : [];
    }
    const { text, title } = textOfPages(pages), all = recipesFromText(text), time = (w) => { const m = new RegExp(`\\b${w}(?:aration|ing)?(?:\\s+time)?\\s*:?\\s*((?:\\d+\\s*(?:h|m)\\w*\\s*)+)`, "i").exec(text); return m ? minutesIn(m[1]) : null; };
    return all.length === 1 ? [{ ...all[0], title: title || all[0].title, prep: all[0].prep ?? time("prep"), cook: all[0].cook ?? time("cook"), link: links[0] || "" }] : all;
  } finally { task.destroy(); }
}
async function recipesInFile(f, signal, deep = 0) {
  if (f.size > LOTS) throw { code: "big" }; const b = new Uint8Array(await f.arrayBuffer()), is = (...x) => x.every((c, i) => b[i] === c);
  if (is(0x25, 0x50, 0x44, 0x46)) return recipesInPdf(f, signal);
  if (is(0x50, 0x4b, 3, 4)) { if (deep > 1) return []; const all = []; for (const x of await filesInZip(b)) { if (signal.aborted) return []; try { all.push(...await recipesInFile(x, signal, deep + 1)); } catch (e) { if (e?.code === "big" || e?.code === "off") throw e; } } return all; }
  if (is(0x1f, 0x8b)) return recipesInFile(new File([await unpack(b, "gzip")], f.name.replace(/\.gz$/i, "")), signal, deep + 1);
  if (/^(?:image|video|audio)\//.test(f.type) || b.subarray(0, 2000).includes(0)) throw { code: "kind" };
  const t = new TextDecoder().decode(b).replace(/^\uFEFF/, "").trim();
  if (/^[[{]/.test(t)) try { return recipesInData(JSON.parse(t)); } catch {}
  if (/^\s*</.test(t) && /<\/?(?:html|body|div|h1)\b/i.test(t)) return recipesFromPage(t);
  if (/\.(?:csv|tsv)$/i.test(f.name) || /^text\/csv/.test(f.type)) return recipesInTable(t);
  const rows = recipesInTable(t); return rows.length ? rows : recipesFromText(t);
}

// The tab itself. app.js hands over what it needs from there.
function bringFrom({ $, esc, icon, dialog, severalDialog, askPage, page, bare, WHY, fetching }) {
  const BRING_WHY = { kind: "This kind of file can't be read here", open: "This file can't be opened", locked: "This PDF has a password", big: "This file is too big", off: "The PDF reader didn't load. Check your connection", none: "No recipe was found in it" };
  const MAIL = `mailto:support@recime.app?subject=${encodeURIComponent("A copy of my recipes")}&body=${encodeURIComponent("Hello,\n\nCould you please send me a copy of all the recipes saved in my ReciMe account? A JSON or CSV file would be ideal.\n\nThank you!")}`;
  const linksForm = `<form class="bringf" novalidate><textarea aria-label="Links to recipes, one on each line" rows="5" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://"></textarea><p class="oops" role="alert"></p><button class="btn">${icon("plus")}Import recipes</button></form>`;
  const filesBox = (what) => `<label class="shoot"><input type="file" class="bringfiles" multiple accept=".pdf,.csv,.tsv,.json,.zip,.txt,.md,.html,.paprikarecipes,application/pdf,text/csv,application/json,application/zip,text/plain,text/html"><span class="takes" aria-hidden="true">${icon("upload")}</span><b><span class="fine">Upload ${what}</span><span class="thumb">Upload ${what}</span></b></label>`;
  const bringPage = () => `<div class="bring"><h2>From ReciMe</h2><div class="ways2">
    <section><h3>All your recipes</h3><ol class="how2"><li><span>Ask ReciMe for a copy, from the email address of your account.</span></li><li><span>Add the file here when it arrives.</span></li></ol>
      <a class="btn light" href="${MAIL}">${icon("edit")}Write the email</a>
      ${filesBox("your ReciMe files")}</section>
    <section><h3>A few recipes</h3><ol class="how2"><li><span>In ReciMe, open a recipe and tap <b>Share</b>.</span></li><li><span>Copy the link, or save the PDF and add it as a file.</span></li></ol>
      ${linksForm}</section></div></div>`;
  // The same two ways without the steps, from the button in the window that adds a recipe.
  const bringMany = () => { dialog("Add multiple recipes", `<div class="bring">${linksForm}<div class="tiles">${filesBox("files").replace('class="shoot"', 'class="shoot tile wide"').replace(/(<span class="takes".*?<\/span>)(<b>.*<\/b>)/, '$2$1<span class="peek" aria-hidden="true"><img src="assets/me-round-purple.svg" alt=""></span>')}</div></div>`); if (matchMedia("(hover:hover)").matches) $("#dlg .bringf textarea").focus(); };
  let bringing = null;
  document.addEventListener("close", (e) => { if (e.target.id === "dlg" && !e.target.open) { bringing?.abort(); bringing = null; } }, true);
  function bringDialog(title, n) {
    const stop = (bringing = new AbortController()); dialog(title, `<div class="reading"><div class="shots film" data-n="1"><span>${icon("book")}</span><i></i></div><p role="status"></p><div class="how"><b></b></div><button class="btn light" data-act="close">Cancel</button></div>`);
    return { stop, say: (i, what) => { if (stop.signal.aborted) return; $(".reading [role=status]").textContent = n > 1 ? `${Math.min(i + 1, n)} of ${n}: ${what}` : what; $(".how b").style.transform = `scaleX(${i / n})`; } };
  }
  // What was found, and in the same window what was not.
  function bringDone(found, lost, what) {
    bringing = null; const seen = new Set(), all = found.filter((r) => { const k = `${bare(r.title)}|${r.ingredients.map(bare).join("|")}`; return !seen.has(k) && seen.add(k); }), say = `<ul>${lost.map(([name, why]) => `<li><b>${esc(name)}</b><span>${esc(why)}</span></li>`).join("")}</ul>`;
    if (!all.length) return dialog("Couldn't import recipes", `<div class="lost2">${say}</div><div class="again2"><button class="btn" data-act="close">OK</button></div>`);
    severalDialog(all, null, ""); if (lost.length) $("#dlg .many").insertAdjacentHTML("beforebegin", `<details class="lost2"><summary>${lost.length} ${what}${lost.length === 1 ? "" : "s"} couldn't be imported</summary>${say}</details>`);
  }
  async function bringFiles(files) {
    files = [...files]; if (!files.length || bringing) return; const { stop, say } = bringDialog("Importing recipes", files.length), found = [], lost = [];
    for (const [i, f] of files.entries()) {
      say(i, f.name); try { const got = await recipesInFile(f, stop.signal); if (got.length) found.push(...got); else lost.push([f.name, BRING_WHY.none]); } catch (e) { if (!stop.signal.aborted && !e?.code) console.error("import", e); lost.push([f.name, BRING_WHY[e?.code] || BRING_WHY.none]); }
      if (stop.signal.aborted) return;
    }
    bringDone(found, lost, "file");
  }
  async function bringLinks(text) {
    const seen = new Set(), links = (text.match(/https?:\/\/[^\s"'<>]+/g) || []).map((l) => l.replace(/[),.;\]]+$/, "")).filter((l) => goodLink(l) && !seen.has(page(l)) && seen.add(page(l)));
    const { stop, say } = bringDialog("Importing recipes", links.length), found = [], lost = [], name = (l) => l.replace(/^https?:\/\/(?:www\.)?/, "").slice(0, 60);
    for (const [i, link] of links.entries()) {
      say(i, name(link)); let got = null, why = "offline"; try { ({ got, why } = await askPage(link, stop.signal)); } catch {} if (stop.signal.aborted) return;
      if (!why && (got?.ingredients?.length || got?.steps?.length)) found.push(...(got.all || [got]).map((r) => ({ ...r, image: r.image || (got.all ? null : got.image), link }))); else lost.push([name(link), WHY[why === "video" ? "silent" : why] || WHY.refused]);
    }
    bringDone(found, lost, "link");
  }
  document.addEventListener("change", (e) => { if (!e.target.matches?.(".bringfiles")) return; const files = [...e.target.files]; e.target.value = ""; void bringFiles(files); });
  document.addEventListener("submit", (e) => {
    if (!e.target.matches(".bringf")) return; e.preventDefault(); const box = $("textarea", e.target), oops = $(".oops", e.target); oops.textContent = "";
    if (!/https?:\/\/\S+\.\S/.test(box.value)) { oops.textContent = "Paste at least one link that starts with https://"; return box.focus(); }
    if (fetching.off) { oops.textContent = WHY.preview; return; } void bringLinks(box.value);
  });
  const overBring = (e) => e.dataTransfer?.types.includes("Files") && $($("#dlg").open ? "#dlg .bringfiles" : "#main .bringfiles")?.closest(".shoot");
  document.addEventListener("dragover", (e) => { const box = overBring(e); if (box) { e.preventDefault(); box.classList.add("over"); } });
  document.addEventListener("drop", (e) => { const box = overBring(e); if (!box) return; e.preventDefault(); box.classList.remove("over"); void bringFiles(e.dataTransfer.files); });
  return { bringPage, bringMany };
}
