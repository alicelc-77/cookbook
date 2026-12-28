// Sends the invitation somebody gets by email. The database makes the invitation, with the rights of the person who is signed in,
// and counts how many they send in a day. Resend's free plan posts the email: 100 a day and 3,000 a month, from a domain of our own.
// In the settings of the Vercel project: RESEND_API_KEY, and INVITE_FROM such as "Cook Book <hello@our-domain>".
const { no, answer } = require("./_ask.js"), { letter, safeName } = require("../invitation.js"), cloud = require("../config.js");
const POST = process.env.RESEND_URL || "https://api.resend.com";

module.exports = answer(async (req, { email, book, home }) => {
  const key = process.env.RESEND_API_KEY, sender = process.env.INVITE_FROM; if (!key || !sender || !cloud.url) throw no(503, "off");
  const pass = /^Bearer [\w.-]+$/.exec(req.headers.authorization || "")?.[0]; if (!pass) throw no(401, "signin");
  if (typeof email !== "string" || email.length > 120 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(email)) throw no(400, "email");
  const res = await fetch(`${cloud.url}/rest/v1/rpc/make_invite`, { method: "POST", signal: AbortSignal.timeout(10000), headers: { apikey: cloud.key, authorization: pass, "content-type": "application/json" }, body: JSON.stringify({ to_email: email, book_id: typeof book === "string" ? book : null, as_home: home === true }) }).catch(() => { throw no(502, "busy"); });
  if (res.status === 401 || res.status === 403) throw no(401, "signin");
  const made = await res.json().catch(() => null); if (!res.ok) { if (/too many/.test(made?.message)) throw no(429, "many"); console.error("make_invite", res.status, made?.message); throw no(502, "busy"); }
  const base = `https://${req.headers["x-forwarded-host"] || req.headers.host}/`; // wherever the app lives today; answer() has checked it
  const { subject, html, text } = letter({ from: safeName(made.sender) || "A friend", book: safeName(made.book, 60), home: made.home, link: `${base}#join-${made.id}`, base });
  const sent = await fetch(`${POST}/emails`, { method: "POST", signal: AbortSignal.timeout(15000), headers: { authorization: `Bearer ${key}`, "content-type": "application/json", "idempotency-key": `invite-${made.id}` }, body: JSON.stringify({ from: sender, to: [email], subject, html, text }) }).catch(() => { throw no(502, "busy"); });
  if (!sent.ok) { console.error("Resend", sent.status, (await sent.text()).slice(0, 200)); throw no(sent.status === 429 ? 429 : 502, sent.status === 429 ? "many" : "busy"); }
  return { sent: new Date().toISOString() };
});
