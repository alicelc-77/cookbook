// The picture people send when they share a recipe: the recipe as the app shows it on a phone, drawn on a canvas so that
// it comes out the same in every browser. "card" holds what to draw; nothing here reads or changes what is saved.
// A chat app shrinks one tall picture until nobody can read it, so a long recipe becomes several pages and all of them go in one PDF.
const PICTURE = { width: 540, margin: 30, scale: 3, tallest: 1160 };
async function recipePages(card) {
  const { width: W, margin: M, scale, tallest } = PICTURE, inner = W - 2 * M, css = getComputedStyle(document.documentElement);
  const colour = (c) => { const v = /var\((--[\w-]+)\)/.exec(c); return v ? css.getPropertyValue(v[1]).trim() : c; };
  const font = (size, weight = 400) => `${weight} ${size}px "Baloo Bhaijaan 2", system-ui, sans-serif`;
  await Promise.all([400, 500, 700, 800].map((w) => document.fonts.load(font(20, w), "Aé½").catch(() => {})));
  const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); if (/^https?:/.test(src)) i.crossOrigin = "anonymous"; i.src = src; });
  // A photo from another site spoils the canvas unless that site allows it. If it does not, our own server fetches it.
  const far = async (src) => { const i = await load(src); if (i) return i; const res = await fetch(`/api/photo?url=${encodeURIComponent(src)}`, { signal: AbortSignal.timeout(12000) }).catch(() => null); if (!res?.ok) return null; const url = URL.createObjectURL(await res.blob()), got = await load(url); URL.revokeObjectURL(url); return got; };
  let [photo, face, logo] = await Promise.all([card.photo, card.face, "assets/logo-black.svg"].map((s) => (s ? /^https?:/.test(s) ? far(s) : load(s) : null)));
  if (card.photo && !photo && card.spare) { photo = await load(card.spare[0]); card = { ...card, ground: card.spare[1] }; card.lost?.(); }
  const ink = "#000", soft = colour("var(--soft)"), line = colour("var(--line)"), orange = colour("var(--orange-500)"), purple = colour("var(--neon-purple-600)"), lime = colour("var(--neon-green-500)");
  const pen = document.createElement("canvas").getContext("2d"), todo = [], said = [], cuts = [], draw = (fn) => todo.push(fn); let y = 0;
  const cut = (gap = 0) => { cuts.push({ to: y, n: todo.length, from: y + gap }); y += gap; }; // a page may end here, and the next one starts after the gap
  const box = (c, x, top, w, h, r, fill, stroke, dash) => { c.beginPath(); c.roundRect(x, top, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); } };
  const contain = (c, img, x, top, w, h) => { const k = Math.min(w / img.width, h / img.height); c.drawImage(img, x + (w - img.width * k) / 2, top + (h - img.height * k) / 2, img.width * k, img.height * k); };
  // Writes pieces of text one after another and breaks the lines between words. Gives the lines back as [x, y, width].
  const write = (runs, x, max, size, high) => {
    const lines = [[]]; let at = 0;
    for (const run of runs) {
      pen.font = font(size, run.weight);
      for (const part of run.text.match(/\s+|\S+/g) || []) {
        let w = pen.measureText(part).width; if (at + w > max && part.trim() && at) { lines.push([]); at = 0; } if (!at && !part.trim()) continue;
        let rest = part; while (w > max && rest.length > 1) { let k = rest.length; while (k > 1 && pen.measureText(rest.slice(0, k)).width > max) k--; lines.at(-1).push({ ...run, text: rest.slice(0, k), at: 0, w: max }); lines.push([]); rest = rest.slice(k); w = pen.measureText(rest).width; at = 0; }
        lines.at(-1).push({ ...run, text: rest, at, w }); at += w;
      }
    }
    const spots = [];
    for (const l of lines) {
      const base = y + high * 0.72, last = l.filter((p) => p.text.trim()).at(-1);
      draw((c) => {
        const marked = l.filter((p) => p.mark && p.text.trim()); if (marked.length) { const a = marked[0], b = marked.at(-1); box(c, x + a.at - 5, base - size * 0.98, b.at + b.w - a.at + 10, size * 1.35, 6, lime); }
        for (const p of l) { if (p.text.trim()) said.push({ text: p.text.trim(), x: x + p.at, y: base, size }); c.font = font(size, p.weight); c.fillStyle = p.colour || ink; c.fillText(p.text, x + p.at, base); if (p.strike) { c.fillRect(x + p.at, base - size * 0.3, p.w, 1); } }
      });
      if (last) spots.push([x, base, last.at + last.w]); y += high;
    }
    return spots;
  };
  const wave = (spots) => draw((c) => { c.strokeStyle = colour("var(--purple)"); c.lineWidth = 1.6; for (const [x, base, w] of spots) { c.beginPath(); for (let i = 0; i <= w; i++) c[i ? "lineTo" : "moveTo"](x + i, base + 5.5 + Math.sin(i / 1.7) * 1.3); c.stroke(); } });
  const note = (text, x, max) => { const top = y; if (face) draw((c) => contain(c, face, x, top + 1, 24, 24)); wave(write([{ text, weight: 700, colour: purple }], x + 33, max - 33, 17, 28)); };
  const pills = (list, size, pad, high) => { let x = M; pen.font = font(size, 800); for (const [text, back, fore] of list) { const w = Math.min(inner, pen.measureText(text).width + 2 * pad); if (x > M && x + w > W - M) { x = M; y += high + 7; } const at = x, top = y; draw((c) => { box(c, at + 0.75, top + 0.75, w - 1.5, high - 1.5, high / 2, back ? colour(back) : null, back ? null : ink, [6.5, 4.6]); c.font = font(size, 800); c.fillStyle = back ? colour(fore) : ink; c.fillText(text, at + pad, top + high / 2 + size * 0.36, w - 2 * pad); }); x += w + 7; } y += high; };

  // Photo or character, edge to edge
  const tall = 380; if (photo) { if (card.ground) draw((c) => { c.fillStyle = colour(card.ground); c.fillRect(0, 0, W, tall); contain(c, photo, W * 0.25, tall * 0.17, W * 0.5, tall * 0.66); }); else draw((c) => { const k = Math.max(W / photo.width, tall / photo.height), w = W / k, h = tall / k; c.drawImage(photo, (photo.width - w) / 2, (photo.height - h) / 2, w, h, 0, 0, W, tall); }); y = tall; }
  y += 26; if (card.main.length) { pills(card.main, 16, 14, 32); y += 12; }
  write([{ text: card.title, weight: 800 }], M, inner, 40, 44); y += 8;
  const by = y; if (face) draw((c) => contain(c, face, M, by, 34, 34)); y += 4; write([{ text: card.name, weight: 700 }, { text: `  from ${card.from}`, colour: soft }], M + (face ? 44 : 0), inner - 44, 18, 28); y += 16;
  if (card.facts.length) { let x = M; const top = y; card.facts.forEach(([b, l], k) => { pen.font = font(20, 800); const a = pen.measureText(b).width; pen.font = font(16); const w = Math.max(a, pen.measureText(l).width), at = x; draw((c) => { if (k) { c.fillStyle = colour("var(--line2)"); c.fillRect(at - 18, top, 1, 42); } c.fillStyle = ink; c.font = font(20, 800); c.fillText(b, at, top + 17); c.fillStyle = soft; c.font = font(16); c.fillText(l, at, top + 38); }); x += w + 36; }); y += 58; }
  if (card.rating) { const top = y; draw((c) => { for (let k = 0; k < 5; k++) { c.save(); c.translate(M + k * 29, top); const p = new Path2D("m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"); c.lineJoin = "round"; c.lineWidth = 2; c.strokeStyle = c.fillStyle = orange; if (k < card.rating) c.fill(p); c.stroke(p); c.restore(); } }); y += 38; }
  if (card.others.length) { pills(card.others, 15, 14, 34); y += 6; }
  if (card.notes.length) { y += 14; for (const text of card.notes) { cut(); note(text, M, inner); y += 6; } }
  const rule = () => { const top = y; draw((c) => { c.fillStyle = line; c.fillRect(M, top, inner, 1); }); y += 1; };
  if (card.ingredients.length) { cut(22); rule(); y += 24; write([{ text: "Ingredients", weight: 800 }], M, inner, 30, 40); y += 4; write([{ text: card.serves, colour: soft }], M, inner, 17, 26); y += 4; for (const [k, runs] of card.ingredients.entries()) { if (k) cut(); y += 9; write(runs.map((x) => (x.soft ? { ...x, colour: soft } : x)), M + (runs[0].mark ? 5 : 0), inner - 5, 18, 25); y += 8; rule(); } }
  if (card.steps.length) {
    cut(36); write([{ text: "Directions", weight: 800 }], M, inner, 30, 40); y += 8;
    for (const [k, [head, how]] of card.tips.entries()) { if (k) cut(); const top = y, first = todo.length; y += 12; write([{ text: `${head}. `, weight: 700 }, { text: how }], M + 18, inner - 36, 17, 25); y += 10; const h = y - top; todo.splice(first, 0, (c) => box(c, M, top, inner, h, 16, colour("var(--neon-purple-50)"), colour("var(--neon-purple-100)"))); y += 12; }
    card.steps.forEach((s, k) => { if (k || card.tips.length) cut(); const top = y; draw((c) => { c.font = font(28, 800); c.fillStyle = orange; c.fillText(String(k + 1), M, top + 22); }); write([{ text: s.text }], M + 42, inner - 42, 19, 27); for (const text of s.notes) { y += 4; note(text, M + 42, inner - 42); } y += 16; });
  }
  cuts.push({ to: y, n: todo.length });

  // Every page is as tall as the others, and only as tall as it takes to need no more pages than that.
  const HEAD = 78, FOOT = 112, split = (high) => {
    const pages = []; let from = 0, n = 0, k = 0;
    while (k < cuts.length) { const room = high - FOOT - (pages.length ? HEAD : 0); let at = k; while (at + 1 < cuts.length && cuts[at + 1].to - from <= room) at++; pages.push({ from, to: cuts[at].to, n, end: cuts[at].n }); from = cuts[at].from; n = cuts[at].n; k = at + 1; }
    return pages;
  };
  const tall1 = (p, k) => p.to - p.from + FOOT + (k ? HEAD : 0), few = split(tallest).length; let high = tallest;
  if (few > 1) while (high > 700 && split(high - 20).length === few) high -= 20;
  const pages = split(high); high = few > 1 ? Math.max(high, ...pages.map(tall1)) : tall1(pages[0], 0); // a step that is taller than a page makes them all taller
  const name = () => { pen.font = font(18, 800); let t = card.title; if (pen.measureText(t).width <= inner) return t; while (t && pen.measureText(`${t}…`).width > inner) t = t.slice(0, -1); return `${t.trim()}…`; };
  const out = [];
  for (const [k, p] of pages.entries()) {
    const canvas = document.createElement("canvas"); canvas.width = W * scale; canvas.height = Math.round(high * scale);
    const c = canvas.getContext("2d"); c.scale(scale, scale); c.fillStyle = "#fff"; c.fillRect(0, 0, W, high); said.length = 0; const down = (k ? HEAD : 0) - p.from;
    c.save(); c.translate(0, down); for (const fn of todo.slice(p.n, p.end)) fn(c); c.restore(); const text = said.map((x) => ({ ...x, y: x.y + down }));
    if (k) { c.font = font(18, 800); c.fillStyle = ink; c.fillText(name(), M, 44); c.fillStyle = line; c.fillRect(M, 60, inner, 1); }
    if (logo) contain(c, logo, W / 2 - 50, high - 84, 100, 64);
    if (pages.length > 1) { const t = `${k + 1}/${pages.length}`; c.font = font(17, 700); c.fillStyle = soft; c.fillText(t, W - M - c.measureText(t).width, high - 42); }
    const blob = (type) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), type, 0.93));
    out.push({ width: canvas.width, height: canvas.height, wide: W, high, text, jpeg: await blob("image/jpeg"), png: pages.length > 1 ? null : await blob("image/png") }); canvas.width = canvas.height = 0; // phones don't have the memory to keep them
  }
  return out;
}
// The pages as one PDF. The words lie on top of each picture without being seen, so that they can be selected and found.
async function recipePdf(pages, title) {
  const bytes = new TextEncoder(), parts = [], at = []; let size = 0;
  const put = (x) => { const b = typeof x === "string" ? bytes.encode(x) : x; parts.push(b); size += b.length; }, object = (n, ...xs) => { at[n] = size; put(`${n} 0 obj\n`); xs.forEach(put); put("\nendobj\n"); };
  const HIGH = { "€": 128, "…": 133, "Œ": 140, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "œ": 156 }, hex = (t) => [...t.normalize("NFC")].map((c) => { const n = HIGH[c] || c.codePointAt(0); return (n > 255 ? 63 : n).toString(16).padStart(2, "0"); }).join("");
  const k = 0.75, two = (n) => Math.round(n * 100) / 100, first = (n) => 5 + n * 3, wide16 = [...title].map((c) => [...Array(c.length).keys()].map((n) => c.charCodeAt(n).toString(16).padStart(4, "0")).join("")).join("");
  put("%PDF-1.4\n%"); put(new Uint8Array([226, 227, 207, 211, 10]));
  object(1, "<< /Type /Catalog /Pages 2 0 R >>"); object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, n) => `${first(n)} 0 R`).join(" ")}] >>`);
  object(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"); object(4, `<< /Title <feff${wide16}> /Creator (Cook Book) >>`);
  for (const [n, p] of pages.entries()) {
    const w = two(p.wide * k), h = two(p.high * k), jpeg = new Uint8Array(await p.jpeg.arrayBuffer()), words = `q ${w} 0 0 ${h} 0 0 cm /P Do Q BT 3 Tr ${p.text.map((t) => `/F ${two(t.size * k)} Tf 1 0 0 1 ${two(t.x * k)} ${two((p.high - t.y) * k)} Tm <${hex(`${t.text} `)}> Tj`).join("\n")} ET`;
    object(first(n), `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Contents ${first(n) + 1} 0 R /Resources << /Font << /F 3 0 R >> /XObject << /P ${first(n) + 2} 0 R >> >> >>`);
    object(first(n) + 1, `<< /Length ${words.length} >>\nstream\n${words}\nendstream`);
    object(first(n) + 2, `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, "\nendstream");
  }
  const start = size, all = at.length; put(`xref\n0 ${all}\n0000000000 65535 f \n${at.slice(1).map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${all} /Root 1 0 R /Info 4 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
