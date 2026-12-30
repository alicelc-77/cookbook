// Getting ready to read a recipe out of a video, on the phone or computer itself: small pictures taken along the way and
// the sound, light enough to send. The video never leaves the device.
const FILM = { seconds: 185, bytes: 4e8 };
async function watchFilm(file, signal, say) {
  if (file.size > FILM.bytes) throw { code: "longfilm" };
  const url = URL.createObjectURL(file), v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto";
  const once = (name, ms = 15000) => new Promise((ok, bad) => {
    const end = (fn) => (e) => { clearTimeout(t); v.removeEventListener(name, yes); v.removeEventListener("error", err); signal.removeEventListener("abort", err); fn(e); }, yes = end(ok), err = end(() => bad({ code: "film" })), t = setTimeout(err, ms);
    v.addEventListener(name, yes); v.addEventListener("error", err); signal.addEventListener("abort", err);
  });
  try {
    const ready = once("loadeddata", 30000); v.src = url; v.load(); await ready; const long = v.duration;
    if (!(long > 0) || !v.videoWidth) throw { code: "film" }; if (!Number.isFinite(long) || long > FILM.seconds) throw { code: "longfilm" };
    // Two sheets, like contact prints: the service takes few pictures at once, whatever their size.
    const tall = v.videoHeight > v.videoWidth, cols = tall ? 4 : 3, rows = tall ? 2 : 4, k = 1536 / cols / v.videoWidth, w = Math.round(v.videoWidth * k), h = Math.min(Math.round(v.videoHeight * k), tall ? 700 : 400), each = cols * rows, sheets = [], still = document.createElement("canvas"); still.width = w; still.height = h;
    for (let n = 0; n < 2; n++) {
      const c = document.createElement("canvas"), pen = c.getContext("2d"), at = []; c.width = w * cols; c.height = h * rows;
      for (let i = 0; i < each; i++) {
        const t = (n * each + i + .5) * long / (each * 2), there = once("seeked"); v.currentTime = t; await there; at.push(t);
        pen.drawImage(v, (i % cols) * w, Math.floor(i / cols) * h, w, h); still.getContext("2d").drawImage(v, 0, 0, w, h); say((n * each + i + 1) / each / 2, still.toDataURL("image/jpeg", .6));
      }
      sheets.push({ at, src: c.toDataURL("image/jpeg", long > 125 ? .55 : .7) });
    }
    return { seconds: long, sheets, sound: await soundOf(file, long).catch(() => null) }; // a video can be silent
  } finally { URL.revokeObjectURL(url); v.removeAttribute("src"); v.load(); }
}
async function soundOf(file, long) { // speech on one channel. A longer video gets a lower rate, so that it stays under what can be sent
  const rate = long > 62 ? 8000 : 16000, sent = long > 125 ? 7000 : rate, all = await new OfflineAudioContext(1, 1, rate).decodeAudioData(await file.arrayBuffer());
  const out = new OfflineAudioContext(1, Math.ceil(all.duration * rate), rate), src = out.createBufferSource(); src.buffer = all; src.connect(out.destination); src.start();
  let x = (await out.startRendering()).getChannelData(0); if (!x.some((s) => Math.abs(s) > .004)) return null;
  if (sent < rate) { const y = new Float32Array(Math.floor(x.length * sent / rate)); for (let i = 0; i < y.length; i++) { const p = i * rate / sent, j = Math.floor(p); y[i] = x[j] + ((x[j + 1] ?? x[j]) - x[j]) * (p - j); } x = y; } // no browser has to offer less than 8000
  const buf = new ArrayBuffer(44 + x.length * 2), d = new DataView(buf), text = (at, s) => [...s].forEach((ch, i) => d.setUint8(at + i, ch.charCodeAt(0)));
  text(0, "RIFF"); d.setUint32(4, 36 + x.length * 2, true); text(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, sent, true); d.setUint32(28, sent * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); text(36, "data"); d.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(new Blob([buf], { type: "audio/wav" })); });
}
// The functions on the server. The preview has none.
async function askServer(what, body, signal) {
  if (window.claude?.use) throw { code: "preview" };
  let res; try { res = await fetch(`/api/${what}`, { method: "POST", signal, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); } catch { throw { code: "busy" }; }
  const got = await res.json().catch(() => null); if (!res.ok || !got) throw { code: got?.error || (res.status === 413 ? "longfilm" : res.status === 404 ? "off" : "busy") }; return got;
}
const serverWhy = (e) => ({
  preview: "This only works on the online app, not in the preview.", off: "This isn't switched on yet.", many: "That was a lot in a short time. Try again in an hour.",
  today: "Today's free limit is used up. It works again tomorrow.", minute: "Many people are using this right now. Try again in a minute.",
  film: "This video can't be opened here. Try an MP4 or MOV file.", longfilm: "This video is too long. Choose one of up to 3 minutes.", norecipe: "No recipe found in this video.", long: "This recipe is too long to do for free.",
}[e?.code] || "That didn't work. Try again in a moment.");
