// Tells the app what the server can do. ready: the language model has a key; without one, video and translation stay out of sight.
// mail: invitations can go out by email.
const cloud = require("../config.js");
module.exports = (req, res) => {
  const { GROQ_API_KEY, RESEND_API_KEY, INVITE_FROM } = process.env;
  res.setHeader("content-type", "application/json"); res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify({ ready: !!GROQ_API_KEY, mail: !!(RESEND_API_KEY && INVITE_FROM && cloud.url) }));
};
