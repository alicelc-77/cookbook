// The picture a chat app shows for a shared recipe: its photo, cut to the size they ask for, with the Cook Book logo at the bottom.
const fs = require("node:fs"), path = require("node:path"), W = 1200, H = 630;
const JPEG = { read: require("../vendor/share/decoder.js"), write: require("../vendor/share/encoder.js") }, PNG = require("../vendor/share/png/png-sync.js");
let webp = null, logo = null;
async function open(b) { // { width, height, data }, four numbers a dot
  if (b[0] === 0xff && b[1] === 0xd8) return JPEG.read(b, { useTArray: true, maxResolutionInMP: 26, maxMemoryUsageInMB: 700 });
  if (b.subarray(0, 4).toString("latin1") === "\x89PNG") { if (b.readUInt32BE(16) * b.readUInt32BE(20) > 26e6) throw new Error("too big"); return PNG.read(b); }
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") {
    webp ??= import("../vendor/share/webp.mjs").then((m) => m.default({ wasmBinary: fs.readFileSync(path.join(__dirname, "../vendor/share/webp.wasm")) }));
    const x = (await webp).decode(b); if (x) return x;
  }
  throw new Error("not a picture this can open");
}
async function branded(bytes) {
  const p = await open(bytes), k = Math.min(p.width / W, p.height / H), left = (p.width - W * k) / 2, top = (p.height - H * k) / 2, out = Buffer.alloc(W * H * 4, 255), n = Math.min(4, Math.max(1, Math.round(k))), src = p.data; // every dot is the average of a few
  if (!(k > 0)) throw new Error("empty");
  const at = (v, max) => Math.min(max - 1, Math.max(0, v));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0, all = 0;
    if (k >= 1) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const o = (at(Math.floor(top + (y + (j + .5) / n) * k), p.height) * p.width + at(Math.floor(left + (x + (i + .5) / n) * k), p.width)) * 4, a = src[o + 3] / 255; r += src[o] * a + 255 * (1 - a); g += src[o + 1] * a + 255 * (1 - a); b += src[o + 2] * a + 255 * (1 - a); all++;
    } else { // a small photo is stretched smoothly
      const fx = left + (x + .5) * k - .5, fy = top + (y + .5) * k - .5, x0 = Math.floor(fx), y0 = Math.floor(fy); all = 1;
      for (const [i, j, w] of [[0, 0, (1 - fx + x0) * (1 - fy + y0)], [1, 0, (fx - x0) * (1 - fy + y0)], [0, 1, (1 - fx + x0) * (fy - y0)], [1, 1, (fx - x0) * (fy - y0)]]) { const o = (at(y0 + j, p.height) * p.width + at(x0 + i, p.width)) * 4, a = src[o + 3] / 255; r += w * (src[o] * a + 255 * (1 - a)); g += w * (src[o + 1] * a + 255 * (1 - a)); b += w * (src[o + 2] * a + 255 * (1 - a)); }
    }
    const o = (y * W + x) * 4; out[o] = r / all; out[o + 1] = g / all; out[o + 2] = b / all;
  }
  logo ??= PNG.read(fs.readFileSync(path.join(__dirname, "../vendor/share/logo.png")));
  for (let o = 0; o < out.length; o += 4) { const a = logo.data[o + 3] / 255; if (a) for (let i = 0; i < 3; i++) out[o + i] = out[o + i] * (1 - a) + logo.data[o + i] * a; }
  return Buffer.from(JPEG.write({ data: out, width: W, height: H }, 82).data);
}
// A photo from another site, or from this one. Only the public web, and not a big file.
async function fetched(link, check) {
  const signal = AbortSignal.timeout(7000);
  for (let hop = 0; hop < 4; hop++) {
    const u = check ? await check(link) : new URL(link), res = await fetch(u, { redirect: "manual", signal, headers: { accept: "image/jpeg,image/png,image/webp", "user-agent": "CookBook/1.0 (recipe preview)" } });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) { link = new URL(res.headers.get("location"), u).href; continue; }
    if (!res.ok) throw new Error(`photo ${res.status}`); const parts = []; let size = 0; for await (const c of res.body) { size += c.length; if (size > 12e6) throw new Error("too big"); parts.push(c); } return Buffer.concat(parts);
  }
  throw new Error("too many turns");
}
module.exports = { branded, fetched };
