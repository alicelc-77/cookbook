// Tells the app whether the language model has a key. Without one, video and translation stay out of sight.
module.exports = (req, res) => {
  res.setHeader("content-type", "application/json"); res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify({ ready: !!process.env.GROQ_API_KEY }));
};
