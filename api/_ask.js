// Shared by the functions that need a language model. Groq's free plan runs them: one key, GROQ_API_KEY in the settings of
// the Vercel project, and no payment card, so nothing can ever be charged. Its limits are per day and shared by everyone
// who uses the app: 100 requests for each model, and 8,000 tokens a minute.
const HOST = process.env.GROQ_URL || "https://api.groq.com/openai/v1";
const no = (status, why) => Object.assign(new Error(why), { status, why });
const BIG = 4.4e6, HOUR = 36e5, MANY = 15, seen = new Map();

async function bodyOf(req) {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const parts = []; let size = 0; for await (const c of req) { size += c.length; if (size > BIG) throw no(413, "big"); parts.push(c); }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}
// Only the app itself may ask, and nobody more than 15 times an hour (40 for pages of a notebook), so that one visitor can't use up
// the day for all. It slows misuse down, it does not stop it: that takes accounts.
function allow(req, most) {
  let from = null; try { from = new URL(req.headers.origin).host; } catch {}
  if (req.method !== "POST" || !from || from !== (req.headers["x-forwarded-host"] || req.headers.host)) throw no(403, "refused");
  const who = String(req.headers["x-real-ip"] || req.socket?.remoteAddress || "?"), now = Date.now(), mine = (seen.get(who) || []).filter((t) => now - t < HOUR);
  if (mine.length >= most) throw no(429, "many"); mine.push(now); seen.set(who, mine); if (seen.size > 5000) seen.clear();
}
// When it says to wait a few seconds that is done here. Longer than that means the minute or the day is used up.
async function groq(path, body, type, patience = 20) {
  const key = process.env.GROQ_API_KEY; if (!key) throw no(503, "off");
  const res = await fetch(HOST + path, { method: "POST", signal: AbortSignal.timeout(60000), headers: { authorization: `Bearer ${key}`, ...(type ? { "content-type": type } : {}) }, body }).catch(() => { throw no(502, "busy"); });
  if (res.ok) return res.json();
  const wait = parseFloat(res.headers.get("retry-after")) || 0, why = (await res.text()).slice(0, 300); console.error("Groq", path, res.status, why);
  if (res.status === 401 || res.status === 403) throw no(503, "off");
  if (res.status === 413) throw no(413, "long");
  if (res.status === 429) { if (wait && wait <= patience) { await new Promise((r) => setTimeout(r, wait * 1000 + 300)); return groq(path, body, type, 0); } throw no(429, wait > 120 || /per day|RPD|TPD|ASD/i.test(why) ? "today" : "minute"); }
  throw no(502, "busy");
}
async function chat(body, patience) {
  const got = (await groq("/chat/completions", JSON.stringify(body), "application/json", patience)).choices?.[0]; if (got?.finish_reason === "length") throw no(502, "long");
  try { const x = JSON.parse(got.message.content.replace(/^```(?:json)?\s*|\s*```$/g, "")); if (!x || typeof x !== "object") throw 0; return x; } catch { throw no(502, "busy"); }
}
async function hear(wav) { // what is said, without the words it makes up over music and silence
  const form = new FormData(); form.append("file", new Blob([wav], { type: "audio/wav" }), "sound.wav"); form.append("model", "whisper-large-v3"); form.append("response_format", "verbose_json"); form.append("temperature", "0");
  const got = await groq("/audio/transcriptions", form); return (got.segments || []).filter((x) => !(x.no_speech_prob > .6)).map((x) => String(x.text).trim()).join(" ").slice(0, 4000);
}
const answer = (fn, most = MANY) => async (req, res) => {
  res.setHeader("content-type", "application/json"); res.setHeader("cache-control", "no-store");
  try { allow(req, most); let body; try { body = await bodyOf(req); } catch (e) { throw e.why ? e : no(400, "bad"); } const out = await fn(req, body || {}); res.statusCode = 200; res.end(JSON.stringify(out)); }
  catch (e) { if (!e.why) console.error(e); res.statusCode = e.status || 500; res.end(JSON.stringify({ error: e.why || "busy" })); }
};
module.exports = { chat, hear, answer, no };
