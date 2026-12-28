// Where the accounts and the database live. Both values are made to be public: what someone may read or change is decided by
// the rules in supabase/schema.sql. Empty means that there are no accounts yet, and everything stays in this browser.
const CLOUD = { url: "", key: "" };
if (typeof module !== "undefined") module.exports = CLOUD;
