// Real accounts and an online cook book, with Supabase's free plan. It talks to its web addresses directly, without a library.
// Who may read what is decided by supabase/schema.sql. Without an address in config.js, or in the preview on claude.ai, none of this runs, and store.js and
// welcome.js do as they did. A change is on the screen at once, waits in this browser until the server has it, and is sent
// again when the connection comes back.
const cloud = (() => {
  const on = !!(CLOUD.url && CLOUD.key) && !globalThis.window?.claude?.use, KEY = "cloud", PAGE = 200, MIN = 6e4;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const put = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), no = (code, status) => Object.assign(new Error(code), { code, status });
  // The copy for a fast start is in IndexedDB, because pictures don't fit in localStorage. Without it everything is simply read again.
  let opened; const box = () => (opened ??= new Promise((ok) => { try { const r = indexedDB.open("cookbook", 1); r.onupgradeneeded = () => r.result.createObjectStore("copies"); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } }));
  const copies = async (mode, fn) => { const db = await box(); if (!db) return null; return new Promise((ok) => { try { const r = fn(db.transaction("copies", mode).objectStore("copies")); r.onsuccess = () => ok(r.result ?? null); r.onerror = () => ok(null); } catch { ok(null); } }); };

  let pass = on ? read(KEY) : null, wait = {}, last = "", sending = null, timer, slow = 2000, pulled = 0, met = 0; // pass: { access, refresh, until, id }

  async function ask(path, { method = "POST", body, token, headers = {} } = {}) {
    const res = await fetch(CLOUD.url + path, { method, signal: AbortSignal.timeout(20000), headers: { apikey: CLOUD.key, ...(body === undefined ? {} : { "content-type": "application/json" }), ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) }).catch(() => { throw no("offline", 0); });
    const text = await res.text().catch(() => { throw no("offline", 0); }); let out = null; try { out = text ? JSON.parse(text) : null; } catch {}
    if (!res.ok) throw no(out?.error_code || out?.code || out?.error || "other", res.status); return out;
  }
  const keepPass = (x) => { pass = x && { access: x.access_token, refresh: x.refresh_token, until: Date.now() + (x.expires_in || 3600) * 1000, id: x.user?.id || pass?.id }; put(KEY, pass); };
  // A refresh token works once, so only one tab at a time may use it and the others take what it got.
  async function token(old) {
    const good = (p) => p && p.access !== old && p.until > Date.now() + MIN; if (good(pass)) return pass.access;
    const renew = async () => {
      const kept = read(KEY); if (kept) pass = kept; if (good(pass)) return pass.access; if (!pass) throw no("signin", 401);
      try { keepPass(await ask("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: pass.refresh } })); return pass.access; }
      catch (e) { if ([400, 401, 403].includes(e.status)) { keepPass(null); leave(); throw no("signin", 401); } throw e; }
    };
    return navigator.locks ? navigator.locks.request(KEY, renew) : renew();
  }
  async function mine(path, opts) {
    const t = await token(); try { return await ask(path, { ...opts, token: t }); } catch (e) { if (e.status !== 401) throw e; return ask(path, { ...opts, token: await token(t) }); }
  }
  const rpc = (name, body = {}) => mine(`/rest/v1/rpc/${name}`, { body });

  // Reads what changed since the last time, or everything. What is still waiting to be sent is newer than what comes in.
  async function pull() {
    const rows = [], me = pass?.id, since = last; pulled = Date.now();
    for (let n = 0; ; n += PAGE) {
      const some = await mine(`/rest/v1/docs?select=part,id,doc,changed_at&order=part,id&limit=${PAGE}&offset=${n}${since ? `&changed_at=gt.${encodeURIComponent(since)}` : ""}`, { method: "GET" });
      rows.push(...some); if (some.length < PAGE) break;
    }
    if (pass?.id !== me) throw no("signin", 401);
    const newest = rows.reduce((m, r) => Math.max(m, Date.parse(r.changed_at)), 0); if (newest) last = new Date(newest - 5000).toISOString(); // two devices can save at the same moment
    return rows;
  }
  const inTo = (state, rows) => { const s = { ...state }; for (const r of rows) if (Object.hasOwn(s, r.part) && !wait[`${r.part}/${r.id}`]) s[r.part] = { ...s[r.part], [r.id]: r.doc }; return s; };
  const waiting = (state) => { const s = { ...state }; for (const [k, doc] of Object.entries(wait)) { const i = k.indexOf("/"), part = k.slice(0, i); if (Object.hasOwn(s, part)) s[part] = { ...s[part], [k.slice(i + 1)]: doc }; } return s; };
  const session = (state, yes) => ({ ...state, app: { ...state.app, session: { in: yes }, ...(yes && !state.app.account ? { account: { fresh: true } } : {}) } });
  let copying; const copy1 = () => { clearTimeout(copying); const me = pass?.id; copying = setTimeout(() => { if (me && pass?.id === me && store.ready) copies("readwrite", (c) => c.put({ state: store.state, last }, me)); }, 800); };
  async function catchUp() {
    if (!pass || !store.ready) return; const before = store.state, rows = await pull(); if (!pass) return;
    const next = inTo(store.state, rows.filter((r) => JSON.stringify(store.state[r.part]?.[r.id]) !== JSON.stringify(r.doc))); if (Object.keys(before).some((p) => next[p] !== store.state[p])) { store.state = next; store.onchange(); } copy1();
  }
  // Opens the cook book of whoever is signed in. Never with half of it: a change to what isn't there yet would replace it.
  async function enter(patient) {
    wait = read(`${KEY}:${pass.id}`) || {}; last = ""; const kept = await copies("readonly", (c) => c.get(pass.id));
    if (kept?.state) { last = kept.last || ""; store.load(session(waiting({ ...emptyState(), ...kept.state }), true)); catchUp().catch(() => {}); }
    else for (let ms = 2000; ; ms = Math.min(ms * 2, 30000)) {
      try { const rows = await pull(); store.load(session(waiting(inTo(emptyState(), rows)), true)); copy1(); break; }
      catch (e) { if (!patient || e.code === "signin") throw e; cloud.late(); await nap(ms); }
    }
    flush(); friends().catch(() => {});
  }

  function save(before, after) {
    if (!pass) return; let any = false;
    for (const part of Object.keys(emptyState())) for (const id of Object.keys(after[part])) {
      if (part === "app" && id === "session" || after[part][id] === before[part][id] || JSON.stringify(after[part][id]) === JSON.stringify(before[part][id])) continue;
      wait[`${part}/${id}`] = after[part][id]; any = true;
    }
    if (any) { keepWait(); copy1(); clearTimeout(timer); timer = setTimeout(flush, 250); }
  }
  const keepWait = () => put(`${KEY}:${pass.id}`, Object.keys(wait).length ? wait : null);
  const post = (some) => mine("/rest/v1/docs?on_conflict=owner,part,id", { headers: { prefer: "resolution=merge-duplicates,return=minimal" }, body: some.map(([k, doc]) => ({ owner: pass.id, part: k.slice(0, k.indexOf("/")), id: k.slice(k.indexOf("/") + 1), doc })) });
  function flush() { return (sending ??= send().finally(() => { sending = null; })); }
  async function send() {
    clearTimeout(timer);
    while (pass && Object.keys(wait).length) {
      let size = 0; const all = Object.entries(wait), some = all.filter(([, d], i) => { size += JSON.stringify(d).length; return !i || size < 2e6; }), done = (list) => { for (const [k, d] of list) if (wait[k] === d) delete wait[k]; if (pass) keepWait(); };
      try { await post(some); done(some); slow = 2000; }
      catch (e) {
        if (!pass) return; if (e.status >= 400 && e.status < 500 && ![401, 408, 429].includes(e.status)) { // one of them can't be saved, such as a picture that is too big. The others can.
          for (const one of some) { try { if (some.length > 1) await post([one]); else throw e; done([one]); } catch (x) { if (!(x.status >= 400 && x.status < 500) || [401, 408, 429].includes(x.status)) break; done([one]); store.onerror(); } }
          continue;
        }
        timer = setTimeout(flush, slow); slow = Math.min(slow * 2, MIN); return;
      }
    }
  }

  // Everybody who joined is a friend on both sides. Someone taken off the list here is taken off the server too.
  async function friends(back) {
    met = Date.now(); const rows = await rpc("my_friends"); if (!pass) return; const at = {};
    store.change((s) => {
      for (const f of rows) {
        const known = Object.entries(s.people).find(([, p]) => p.uid === f.id) || Object.entries(s.people).find(([, p]) => !p.uid && p.mail && p.mail.toLowerCase() === f.mail), id = known ? known[0] : `p${f.id.replace(/\W/g, "").slice(0, 14)}`, p = known?.[1] || {};
        if (p.off && p.uid && !back) { rpc("drop_friend", { friend: f.id }).catch(() => {}); continue; }
        at[id] = f.id; const next = { ...p, uid: f.id, joined: true, off: false, name: String(f.name || p.name || nameFor(f.mail)).slice(0, 40), colour: p.colour || PEOPLE[Object.keys(s.people).length % PEOPLE.length] }; if (JSON.stringify(next) !== JSON.stringify(p)) s = setPerson(s, id, next);
      }
      for (const [id, p] of Object.entries(s.people)) if (p.uid && !p.off && !at[id]) s = setPerson(s, id, { off: true });
      return s;
    });
    for (const id in theirs) if (!at[id]) delete theirs[id];
    await Promise.all(Object.entries(at).map(async ([id, uid]) => { theirs[id] = cloud.recipes(await rpc("friend_recipes", { friend: uid })); })); store.onchange();
  }
  const nameFor = (mail) => (mail ? mail.split("@")[0] : "A friend");

  async function take(id) { const yes = await rpc("take_invite", { invite: id }) === true; if (yes && store.ready) await friends(true).catch(() => {}); return yes; }
  const uuid = (id) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
  function leave() { clearTimeout(timer); clearTimeout(copying); wait = {}; last = ""; for (const id in theirs) delete theirs[id]; store.load(session(emptyState(), false)); }
  async function out() {
    if (!pass) return leave(); await Promise.race([flush(), nap(4000)]); const was = pass; if (!was) return; const left = Object.keys(wait).length;
    ask("/auth/v1/logout?scope=local", { token: was.access }).catch(() => {}); if (!left) put(`${KEY}:${was.id}`, null); // what never arrived is sent the next time this person signs in here
    keepPass(null); leave(); await copies("readwrite", (c) => c.delete(was.id));
  }

  if (on) {
    const WHYS = { user_already_exists: "taken", email_exists: "taken", invalid_credentials: "login", weak_password: "weak", email_not_confirmed: "confirm", email_address_invalid: "email", validation_failed: "email", offline: "offline" };
    const why = (e) => no(e.status === 429 ? "many" : WHYS[e.code] || "other", e.status), guest = async () => { const g = account.guest; if (g) { g.took = await take(g.id).catch(() => false); account.guest = null; } };
    Object.assign(account, {
      live: true, codes: false,
      async signUp(email, password) {
        const x = await ask("/auth/v1/signup", { body: { email, password } }).catch((e) => { throw why(e); }); if (!x?.access_token) throw no("confirm");
        keepPass(x); const n = email.split(/[@+._\d-]/)[0].slice(0, 24), old = store.saved(account.id(email)); // a cook book made in this browser before there were accounts comes along
        store.load(session(emptyState(), true)); store.change((s) => { const b = old && Object.values(old.user || {}).length ? { ...s, ...old, app: { ...old.app, session: { in: true } } } : s; return setApp(setApp(setApp(b, "account", { fresh: true }), "settings", { example: false }), "profile", b.app.profile?.name || !n ? {} : { name: n[0].toUpperCase() + n.slice(1) }); });
        await Promise.race([flush(), nap(8000)]); await guest();
      },
      async logIn(email, password) {
        keepPass(await ask("/auth/v1/token?grant_type=password", { body: { email, password } }).catch((e) => { throw why(e); }));
        try { await enter(false); } catch (e) { keepPass(null); throw why(e); } await guest();
      },
      async invitation(id) { if (!uuid(id)) return null; const x = await ask("/rest/v1/rpc/see_invite", { body: { invite: id } }); return x && { ...x, face: /^[a-z]+-[a-z]+$/.test(x.face) ? x.face : "tall-purple" }; },
      async invite(email, book) {
        const res = await fetch("/api/invite", { method: "POST", signal: AbortSignal.timeout(40000), headers: { "content-type": "application/json", authorization: `Bearer ${await token()}` }, body: JSON.stringify({ email, book }) }), x = await res.json().catch(() => null);
        if (!res.ok || !x?.sent) throw no(x?.error || "busy"); return x;
      },
    });
    store.save = save;
    store.start = async () => { if (!pass) return store.load(session(emptyState(), false)); await enter(true).catch(() => { if (!store.ready) leave(); }); };
    addEventListener("online", () => { slow = 2000; flush(); });
    addEventListener("visibilitychange", () => { if (document.hidden) return void flush(); if (pass && store.ready && Date.now() - pulled > 2e4) catchUp().catch(() => {}); if (pass && store.ready && Date.now() - met > 10 * MIN) friends().catch(() => {}); });
    addEventListener("storage", (e) => { if (e.key === KEY && read(KEY)?.id !== pass?.id) location.reload(); else if (e.key === KEY) pass = read(KEY); }); // signed in or out in another tab
  }
  return { on, out, take, late() {}, recipes: () => [], drop: (uid) => rpc("drop_friend", { friend: uid }), who: () => pass?.id };
})();
