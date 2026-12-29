// Where the accounts and the database live. Both values are made to be public: what someone may read or change is decided by
// the rules in supabase/schema.sql. Empty means that there are no accounts yet, and everything stays in this browser.
// resets: turn on once Supabase sends its emails from our own domain, with supabase/reset-email.html. Then "Forgot password?" shows.
const CLOUD = { url: "https://udnkzcqqslivmhmjiqzb.supabase.co", key: "sb_publishable_1RdMsSW7kAXpxnJ3TcsE_Q_WXMKykmM", resets: false };
if (typeof module !== "undefined") module.exports = CLOUD;
