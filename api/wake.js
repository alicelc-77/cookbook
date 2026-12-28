// A free Supabase project goes to sleep after a week without visitors. Vercel calls this once a day (see vercel.json) so that it doesn't.
const cloud = require("../config.js");
module.exports = async (req, res) => {
  let awake = false;
  if (cloud.url) awake = await fetch(`${cloud.url}/rest/v1/rpc/awake`, { method: "POST", signal: AbortSignal.timeout(20000), headers: { apikey: cloud.key, "content-type": "application/json" }, body: "{}" }).then((r) => r.ok, () => false);
  res.setHeader("content-type", "application/json"); res.setHeader("cache-control", "no-store"); res.statusCode = cloud.url && !awake ? 502 : 200; res.end(JSON.stringify({ awake }));
};
