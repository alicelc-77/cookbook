// Recipes from pictures: a page of a cook book, a package, a screenshot. The text is read on the phone or computer
// itself by Tesseract (vendor/ocr), so it needs no account and no picture leaves the device. The files, about 11 MB,
// load from this site the first time somebody picks a picture. It reads print, not handwriting.
const PHOTO_WHY = {
  none: "I can't read a recipe in this picture. Printed text works best: hold the camera straight above the page, in good light.", open: "This picture can't be opened. Try a JPEG or PNG.",
  many: "That's too many pictures at once. Pick up to 6.", off: "The text reader didn't load. Check your connection and try again.", failed: "The picture couldn't be read. Try again, or take it closer and in better light.",
};
const photoWhy = (e) => PHOTO_WHY[e?.code] || PHOTO_WHY.failed;
const OCR = "vendor/ocr/", READS = ["eng", "spa", "fra", "deu"], NUMBERED = /^\d{1,2}\s*[.):]\s+\D/;
let reader = null, onRead = () => {};
function photoReader() {
  return (reader ??= (async () => {
    const at = (f) => new URL(OCR + f, document.baseURI).href;
    if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = at("tesseract.min.js"); s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.head.append(s); });
    const work = Tesseract.createWorker(READS, 1, { workerPath: at("worker.min.js"), corePath: at("tesseract-core-simd-lstm.wasm.js"), langPath: at("").replace(/\/$/, ""), workerBlobURL: false, logger: (m) => { if (m.status === "recognizing text") onRead(m.progress); }, errorHandler() {} });
    const w = await Promise.race([work, new Promise((_, no) => setTimeout(no, 90000))]); await w.setParameters({ tessedit_pageseg_mode: "3" }); return w; // 3 finds columns by itself
  })().catch(() => { reader = null; throw { code: "off" }; }));
}
// Evens out shadows and yellow paper: every pixel is compared with the paper around it.
async function clearer(file) {
  const img = new Image(); img.src = URL.createObjectURL(file);
  try {
    await img.decode(); const long = Math.max(img.naturalWidth, img.naturalHeight), k = long > 2600 ? 2600 / long : long < 1400 ? Math.min(2, 1400 / long) : 1, w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    const make = (a, b) => { const c = document.createElement("canvas"); c.width = a; c.height = b; return c; }, c = make(w, h), x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data;
    const S = 24, gw = Math.ceil(w / S), gh = Math.ceil(h / S), paper = new Float32Array(gw * gh); // the brightest grey of each tile is its paper
    for (let i = 0, n = 0; n < w * h; n++, i += 4) { const g = p[i] = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, t = Math.floor(Math.floor(n / w) / S) * gw + Math.floor((n % w) / S); if (g > paper[t]) paper[t] = g; }
    const small = make(gw, gh), sx = small.getContext("2d"), sd = sx.createImageData(gw, gh);
    for (let y = 0; y < gh; y++) for (let q = 0; q < gw; q++) { let m = 0, n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const v = paper[(y + a) * gw + q + b]; if (y + a >= 0 && y + a < gh && q + b >= 0 && q + b < gw) { m += v; n++; } } const o = (y * gw + q) * 4; sd.data[o] = sd.data[o + 1] = sd.data[o + 2] = m / n; sd.data[o + 3] = 255; }
    sx.putImageData(sd, 0, 0); const big = make(w, h), bx = big.getContext("2d", { willReadFrequently: true }); bx.imageSmoothingQuality = "high"; bx.drawImage(small, 0, 0, w, h); const b = bx.getImageData(0, 0, w, h).data;
    for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = Math.min(255, p[i] / Math.max(40, b[i]) * 255); x.putImageData(d, 0, 0); return c;
  } catch { throw { code: "open" }; } finally { URL.revokeObjectURL(img.src); }
}
// Printed lines break where the column ends. This puts sentences and long ingredients back together.
function linesOf(blocks) {
  const out = [];
  for (const b of blocks || []) for (const par of b.paragraphs) {
    const ls = par.lines.map((l) => ({ text: l.text.replace(/\s+/g, " ").trim(), w: l.bbox.x1 - l.bbox.x0 })).filter((l) => /[\p{L}\d]/u.test(l.text)), wide = Math.max(...ls.map((l) => l.w), 1), prose = ls.reduce((n, l) => n + l.text.split(" ").length, 0) / (ls.length || 1) > 5;
    ls.forEach((l, i) => {
      const prev = ls[i - 1], alone = HEAD.ingredients.test(l.text) || HEAD.steps.test(l.text) || HEAD.end.test(l.text) || NUMBERED.test(l.text) || /^[-*•·▢☐]/.test(l.text), head = prev && (HEAD.ingredients.test(prev.text) || HEAD.steps.test(prev.text));
      const goes = prev && !alone && !head && prev.w > wide * .7 && (/^\p{Ll}/u.test(l.text) || (prose && !/[.!?:]$/.test(prev.text)));
      const open = !alone && !head && out.length && NUMBERED.test(out.at(-1)) && /^\p{Ll}/u.test(l.text) && !/[.!?:]$/.test(out.at(-1)); // a numbered step that runs into the next paragraph
      if (goes || open) { const last = out.at(-1); out[out.length - 1] = /\p{Ll}-$/u.test(last) && /^\p{Ll}/u.test(l.text) ? last.slice(0, -1) + l.text : `${last} ${l.text}`; } else out.push(l.text);
    });
  }
  return out;
}
const doubtful = (blocks) => (blocks || []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words.map((w, i) => (w.confidence < 60 && /[\p{L}\d]/u.test(w.text) ? l.words.slice(Math.max(0, i - 1), i + 2).map((x) => x.text).join(" ") : null))))).filter(Boolean);
async function readPhotos(files, signal, say = () => {}) {
  if (files.length > 6) throw { code: "many" }; const pictures = []; for (const f of files) pictures.push(await clearer(f));
  const w = await photoReader(), lines = [], unsure = []; let sure = 0;
  for (const [i, c] of pictures.entries()) {
    if (signal.aborted) return null; onRead = (k) => say((i + k) / pictures.length);
    const { data } = await w.recognize(c, { rotateAuto: true }, { blocks: true, text: false }); lines.push(...linesOf(data.blocks)); unsure.push(...doubtful(data.blocks)); sure += data.confidence / pictures.length;
  }
  if (sure < 45 || lines.join("").length < 30) throw { code: "none" };
  const text = lines.join("\n").replace(/\s+\W\s+(?=(?:prep|cook|cuisson|pr[eé]p|cocci|tiempo)[^\n]{0,24}\d)/gi, "\n"); // "Serves 4 · Prep 15 min · Cook 40 min" is three facts
  const all = recipesFromText(text), got = all[0]; if (!got || !got.ingredients.length) throw { code: "text", text: lines.join("\n") }; // readable, but the parts are for you to point out
  const words = (r) => { const kept = plain([r.title, ...r.ingredients, ...r.steps].join(" ")); return { ...r, unsure: [...new Set(unsure)].filter((x) => kept.includes(plain(x))).slice(0, 6) }; };
  return { ...words(got), ...(all.length > 1 ? { all: all.map(words) } : {}) };
}
if (typeof module !== "undefined") module.exports = { linesOf };
