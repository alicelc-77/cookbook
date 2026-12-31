// Real accounts and an online cookbook, with Supabase's free plan. It talks to its web addresses directly, without a library.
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

  let pass = on ? read(KEY) : null, wait = {}, last = "", sending = null, timer, slow = 2000, pulled = 0, met = 0, own = emptyState(), near = {}, guests = {}, nearLast = "", catching = null, tried = {}; // own: my part of the server, near and guests: what I may see of others, by their id; pass: { access, refresh, until, id }

  async function ask(path, { method = "POST", body, token, headers = {} } = {}) {
    const res = await fetch(CLOUD.url + path, { method, signal: AbortSignal.timeout(20000), headers: { apikey: CLOUD.key, ...(body === undefined ? {} : { "content-type": "application/json" }), ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) }).catch(() => { throw no("offline", 0); });
    const text = await res.text().catch(() => { throw no("offline", 0); }); let out = null; try { out = text ? JSON.parse(text) : null; } catch {}
    if (!res.ok) throw Object.assign(no(out?.error_code || out?.code || out?.error || "other", res.status), { said: String(out?.message || "") }); return out;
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
  const later = (key, doc) => (wait[key] ? bookWith(doc, wait[key]) : doc); // with what still has to be added to a cookbook
  const inTo = (state, rows) => { const s = { ...state }; for (const r of rows) if (Object.hasOwn(s, r.part) && !wait[`${r.part}/${r.id}`]) s[r.part] = { ...s[r.part], [r.id]: r.part === "books" ? later(`+${pass?.id}/${r.id}`, r.doc) : r.doc }; return s; };
  const waiting = (state) => { const s = { ...state }; for (const [k, doc] of Object.entries(wait)) if (!/^[~+]/.test(k)) { const i = k.indexOf("/"), part = k.slice(0, i); if (Object.hasOwn(s, part)) s[part] = { ...s[part], [k.slice(i + 1)]: doc }; } return s; };
  const session = (state, yes) => ({ ...state, app: { ...state.app, session: { in: yes }, ...(yes && !state.app.account ? { account: { fresh: true } } : {}) } });
  let copying; const copy1 = () => { clearTimeout(copying); const me = pass?.id; copying = setTimeout(() => { if (me && pass?.id === me && store.ready) copies("readwrite", (c) => c.put({ state: own, last, near, guests, nearLast, v: 3, home: { ...atHome } }, me)); }, 800); };
  const lay = () => weave(own, { me: pass?.id, home: atHome, near }), open = (state) => { own = state; store.load(lay()); };
  const shape = (h) => JSON.stringify([h.host, h.mates.map((m) => m.id), h.books.map((b) => [b.owner, b.id, b.people.map((p) => p.id)])]);
  const list = (x) => (Array.isArray(x) ? x : []), human = (m) => ({ id: String(m.id), name: String(m.name || "A friend").slice(0, 40), face: goodFace(m.face) });
  const setHome = (h) => Object.assign(atHome, { host: h?.host || null, mates: list(h?.mates).map(human), books: list(h?.books).map((b) => ({ ...human(b), owner: b.owner, id: b.id, people: list(b.people).map(human) })) });
  // The home I live in and what I may read of others. All of it again when somebody came or went. True when something is new.
  async function around() {
    const me = pass?.id, h = await rpc("my_home"); if (!h || pass?.id !== me) return false;
    const was = JSON.stringify(atHome), before = shape(atHome), next = {}; Object.assign(next, { host: h.host, mates: list(h.mates), books: list(h.books) });
    const moved = shape(next) !== before, since = moved ? null : nearLast || null, rows = [];
    if (next.mates.length || next.books.length) for (let n = 0; ; n += PAGE) { const some = await rpc(`near_docs?order=owner,part,id&limit=${PAGE}&offset=${n}`, { since }); rows.push(...some); if (some.length < PAGE) break; }
    if (pass?.id !== me) return false; setHome(next); if (moved) { near = {}; guests = {}; nearLast = ""; }
    const newest = rows.reduce((m, r) => Math.max(m, Date.parse(r.changed_at)), 0); if (newest) nearLast = new Date(newest - 5000).toISOString();
    let any = was !== JSON.stringify(atHome);
    for (const r of rows) {
      if (!["user", "books", "plan", "list", "guest"].includes(r.part) || !["plan", "list"].includes(r.part) && !goodId(r.id)) continue;
      if (r.part === "guest") { const kept = wait[`~${r.owner}/user/${r.id}`]; if (kept) r.doc = { ...r.doc, ...kept }; if (!sameDoc(guests[r.owner]?.[r.id], r.doc)) { guests[r.owner] = { ...guests[r.owner], [r.id]: r.doc }; any = true; } continue; }
      let doc = cleanDoc(r.part, r.doc); const kept = wait[`~${r.owner}/${r.part}/${r.id}`]; if (!doc) continue;
      if (kept) doc = r.part === "user" ? { ...doc, ...kept } : kept; if (r.part === "books") doc = later(`+${r.owner}/${r.id}`, doc);
      const at = (near[r.owner] ??= nearOne()); if (!sameDoc(at[r.part][r.id], doc)) { at[r.part] = { ...at[r.part], [r.id]: doc }; any = true; }
    }
    if (any) seat(); return any;
  }
  // Who else is in the cookbooks I can see, with their recipes. Someone I don't know goes under the name of whose cookbook it is.
  function seat() {
    for (const k in visitors) delete visitors[k]; for (const k in ratedBy) delete ratedBy[k]; for (const m of atHome.mates) for (const [id, d] of Object.entries(near[m.id]?.user || {})) if (d.rating) (ratedBy[id] ??= []).push({ uid: m.id, rating: d.rating }); const me = pass?.id, known = new Map(atHome.books.flatMap((b) => [[b.owner, b], ...b.people.map((p) => [p.id, p])])); known.delete(me);
    const sit = (uid) => { const id = pidOf(own, uid), p = known.get(uid); return (visitors[id] ??= { ...own.people[id], id, uid, name: own.people[id]?.name || p.name, face: p.face, colour: own.people[id]?.colour || PEOPLE[[...uid].reduce((n, c) => n + c.charCodeAt(0), 0) % PEOPLE.length], recipes: [] }); };
    for (const uid of known.keys()) if (!mateIn(uid)) sit(uid);
    for (const [uid, docs] of Object.entries(guests)) for (const r of cloud.recipes(Object.entries(docs).map(([id, doc]) => ({ id, doc })))) {
      const b = known.has(uid) ? null : atHome.books.find((x) => x.owner !== me && near[x.owner]?.books[x.id]?.recipes.includes(r.id)); if (known.has(uid) || b) sit(known.has(uid) ? uid : b.owner).recipes.push(r);
    }
  }
  const catchUp = () => (catching ??= look().finally(() => { catching = null; }));
  async function look() {
    if (!pass || !store.ready) return; const me = pass.id, news = await around(), rows = await pull(); if (pass?.id !== me) return;
    const next = inTo(own, rows.filter((r) => JSON.stringify(own[r.part]?.[r.id]) !== JSON.stringify(r.doc))), mine = Object.keys(next).some((p) => next[p] !== own[p]);
    if (news || mine) { own = next; store.state = lay(); store.onchange(true); } copy1(); if (atHome.mates.some((m) => !Object.values(own.people).some((p) => p.uid === m.id && !p.off)) && Date.now() - met > 3000) await friends(true); else await settle();
  }
  // The people in my cookbooks. I change them in "with", and the others in a shared cookbook change them on the server. "let" is who was in it
  // the last time both agreed, so it tells who was added or taken out on which side. Someone I invited is let in as soon as they have joined.
  async function settle(sure) {
    if (!pass || Object.keys(wait).length) return; let any = false; const uidOf = (p) => { const x = own.people[p] || visitors[p]; return x && !x.off ? x.uid : null; }, asked = [];
    for (const [id, b] of Object.entries(own.books)) {
      const have = (atHome.books.find((x) => x.owner === pass.id && x.id === id)?.people || []).map((p) => p.id).sort(); let people = b.deleted ? [] : b.with || [];
      const mineNow = () => [...new Set(people.map(uidOf).filter(Boolean))].sort(), base = b.let || mineNow().filter((x) => have.includes(x));
      if (!b.deleted) {
        const came = have.filter((x) => !base.includes(x) && !mineNow().includes(x)), left = base.filter((x) => !have.includes(x) && mineNow().includes(x));
        if (left.length && !sure) { if (await around()) { store.state = lay(); store.onchange(true); } return settle(true); } // only with fresh news is somebody taken off
        if (came.length || left.length) people = [...people.filter((p) => !left.includes(uidOf(p))), ...came.map((x) => pidOf(own, x))];
      }
      const want = mineNow(), key = `${want} ${have}`;
      if (String(want) !== String(have) && tried[id] !== key) { tried[id] = key; await rpc("share_book", { book_id: id, friends_in: want }); any = true; asked.push(id); }
      else if (String(want) === String(have)) { delete tried[id]; note1(id, people, have); }
    }
    if (any) { await around(); for (const id of asked) if (own.books[id]) note1(id, own.books[id].with || [], (atHome.books.find((x) => x.owner === pass?.id && x.id === id)?.people || []).map((p) => p.id).sort()); store.state = lay(); store.onchange(true); copy1(); }
    if (Object.keys(wait).length) { store.state = lay(); store.onchange(true); keepWait(); copy1(); clearTimeout(timer); timer = setTimeout(flush, 250); }
  }
  function note1(id, people, have) {
    const b = own.books[id], patch = {}; if (b.deleted) return; if (!sameDoc(b.with || [], people)) patch.with = people; if (!sameDoc(b.let || [], have)) patch.let = have; if (!Object.keys(patch).length) return;
    const op = { patch, add: [], cut: [] }; own = { ...own, books: { ...own.books, [id]: bookWith(b, op) } }; const k = `+${pass.id}/${id}`; wait[k] = opsTogether(wait[k], op);
  }
  // Puts what still has to be sent over the copy of an earlier visit.
  function replay() {
    for (const [k, x] of Object.entries(wait)) if (/^[~+]/.test(k)) {
      const [who, a, ...rest] = k.slice(1).split("/"), id = rest.join("/"); if (k[0] === "+" && who === pass.id) { if (own.books[a]) own.books = { ...own.books, [a]: bookWith(own.books[a], x) }; continue; }
      const at = near[who]; if (!at) continue; if (k[0] === "+") { if (at.books[a]) at.books = { ...at.books, [a]: bookWith(at.books[a], x) }; } else if (at[a]) at[a] = { ...at[a], [id]: a === "user" ? { ...at.user[id], ...x } : x };
    }
  }
  // Opens the cookbook of whoever is signed in. Never with half of it: a change to what isn't there yet would replace it.
  async function enter(patient) {
    wait = read(`${KEY}:${pass.id}`) || {}; last = ""; const kept = await copies("readonly", (c) => c.get(pass.id));
    if (kept?.state) { last = kept.last || ""; near = kept.near || {}; guests = kept.guests || {}; nearLast = (kept.v === 3 && kept.nearLast) || ""; setHome(kept.home); own = session(waiting({ ...emptyState(), ...kept.state }), true); replay(); seat(); open(own); catchUp().catch(() => {}); }
    else for (let ms = 2000; ; ms = Math.min(ms * 2, 30000)) {
      try { setHome(null); near = {}; guests = {}; nearLast = ""; const rows = await pull(); own = session(waiting(inTo(emptyState(), rows)), true); await around(); open(own); copy1(); break; }
      catch (e) { if (!patient || e.code === "signin") throw e; cloud.late(); await nap(ms); }
    }
    flush(); friends().catch(() => {});
  }

  function save(before, after) {
    if (!pass) return; const me = pass.id, todo = unweave(before, after, own, { me, home: atHome }), now = { ...own, app: after.app, people: after.people };
    for (const [part, id, doc] of todo.own) { now[part] = { ...now[part], [id]: doc }; wait[`${part}/${id}`] = doc; }
    for (const [uid, part, id, doc] of todo.far) { const at = (near[uid] ??= nearOne()); at[part] = { ...at[part], [id]: part === "user" ? { ...at.user[id], ...doc } : doc }; wait[`~${uid}/${part}/${id}`] = doc; }
    for (const [uid, id, op] of todo.books) {
      if (uid === me) now.books = { ...now.books, [id]: bookWith(now.books[id], op) }; else { const at = (near[uid] ??= nearOne()); at.books = { ...at.books, [id]: bookWith(at.books[id], op) }; }
      wait[`+${uid}/${id}`] = opsTogether(wait[`+${uid}/${id}`], op);
    }
    own = now; store.state = lay(); if (todo.own.length + todo.far.length + todo.books.length) { keepWait(); copy1(); clearTimeout(timer); timer = setTimeout(flush, 250); }
  }
  // A recipe of somebody else in a shared cookbook, changed by me.
  function editGuest(id, doc) {
    const uid = Object.keys(guests).find((u) => guests[u][id]); if (!pass || !uid) return; const k = `~${uid}/user/${id}`;
    guests[uid] = { ...guests[uid], [id]: { ...guests[uid][id], ...doc } }; wait[k] = { ...wait[k], ...doc }; keepWait(); seat(); store.state = lay(); store.onchange(true); copy1(); clearTimeout(timer); timer = setTimeout(flush, 250);
  }
  // Lets somebody into a cookbook that was shared with me, or takes them out, me too.
  async function access(owner, book, who, yes) { await flush(); await rpc("book_access", { owner_id: owner, book_id: book, who, yes }); await around(); store.state = lay(); store.onchange(true); copy1(); }
  const keepWait = () => put(`${KEY}:${pass.id}`, Object.keys(wait).length ? wait : null);
  const post = (some) => mine("/rest/v1/docs?on_conflict=owner,part,id", { headers: { prefer: "resolution=merge-duplicates,return=minimal" }, body: some.map(([k, doc]) => ({ owner: pass.id, part: k.slice(0, k.indexOf("/")), id: k.slice(k.indexOf("/") + 1), doc })) });
  // One change to something of somebody else, or to a cookbook that others change too.
  const pass1 = (k, x) => { const [who, a, ...rest] = k.slice(1).split("/"), b = rest.join("/"); return k[0] === "+" ? rpc("edit_book", { owner_id: who, book_id: a, patch: x.patch, added: x.add, cut: x.cut }) : rpc("near_save", { owner_id: who, in_part: a, doc_id: b, new_doc: x }); };
  function flush() { return (sending ??= send().finally(() => { sending = null; })); }
  async function send() {
    clearTimeout(timer); let books = false;
    while (pass && Object.keys(wait).length) {
      let size = 0; const every = Object.entries(wait), far = every.filter(([k]) => /^[~+]/.test(k)), all = every.length > far.length ? every.filter(([k]) => !/^[~+]/.test(k)) : far.slice(0, 1), some = all.filter(([, d], i) => { size += JSON.stringify(d).length; return !i || size < 2e6; }), done = (list) => { for (const [k, d] of list) if (wait[k] === d) delete wait[k]; if (pass) keepWait(); };
      if (some.some(([k]) => /^(books\/|\+)/.test(k))) books = true; const go = (l) => (/^[~+]/.test(l[0][0]) ? pass1(...l[0]) : post(l));
      try { await go(some); done(some); slow = 2000; }
      catch (e) {
        if (!pass) return; if (e.status >= 400 && e.status < 500 && ![401, 408, 429].includes(e.status)) { // one of them can't be saved, such as a picture that is too big. The others can.
          for (const one of some) { try { if (some.length > 1) await go([one]); else throw e; done([one]); } catch (x) { if (!(x.status >= 400 && x.status < 500) || [401, 408, 429].includes(x.status)) break; done([one]); store.onerror(); } }
          continue;
        }
        timer = setTimeout(flush, slow); slow = Math.min(slow * 2, MIN); return;
      }
    }
    if (books && pass) catchUp().catch(() => {}); // who is in them may have changed
  }

  // Everybody who joined is a friend on both sides. Someone taken off the list here is taken off the server too.
  let anew; // recipes of a friend that didn't come are asked for again
  async function friends(back) {
    met = Date.now(); let missing = false; const rows = await rpc("my_friends"); if (!pass) return; const at = {};
    store.change((s) => {
      for (const f of rows) {
        const known = Object.entries(s.people).find(([, p]) => p.uid === f.id) || Object.entries(s.people).find(([, p]) => !p.uid && p.mail && p.mail.toLowerCase() === f.mail), id = known ? known[0] : `p${f.id.replace(/\W/g, "").slice(0, 14)}`, p = known?.[1] || {};
        if (p.off && p.uid && !back) { rpc("drop_friend", { friend: f.id }).catch(() => {}); continue; }
        at[id] = f.id; const next = { ...p, uid: f.id, joined: true, off: false, face: goodFace(f.face), mail: p.mail || f.mail || "", name: String(f.name || p.name || nameFor(f.mail)).slice(0, 40), colour: p.colour || PEOPLE[Object.keys(s.people).length % PEOPLE.length] }; if (JSON.stringify(next) !== JSON.stringify(p)) s = setPerson(s, id, next);
      }
      for (const [id, p] of Object.entries(s.people)) if (p.uid && !p.off && !at[id]) s = setPerson(s, id, { off: true });
      return s;
    }, true);
    for (const id in theirs) if (!at[id]) delete theirs[id];
    const gifts = sent(at); await Promise.all(Object.entries(at).filter(([, uid]) => !mateIn(uid)).map(async ([id, uid]) => { try { theirs[id] = cloud.recipes(await rpc("friend_recipes", { friend: uid })); } catch { missing = true; } })); await gifts; if (!pass) return; if (missing) { clearTimeout(anew); anew = setTimeout(() => { if (pass) friends().catch(() => {}); }, 15000); } seat(); store.state = lay(); store.onchange(true); await settle();
  }
  // What friends sent me. A database that doesn't have it yet, or a bad connection, just means there is nothing new.
  async function sent(at) {
    let rows; try { rows = await rpc("my_handed"); } catch { return; } if (!pass) return; const by = Object.fromEntries(Object.entries(at).map(([id, uid]) => [uid, id]));
    handed = (Array.isArray(rows) ? rows : []).filter((x) => by[x.sender] && goodId(x.item) && ["recipe", "book"].includes(x.kind)).map((x) => {
      const r = x.kind === "recipe" ? cloud.recipes([...(x.doc?.made ? [] : [{ id: "", doc: { only: [x.item] } }]), ...(x.doc ? [{ id: x.item, doc: x.doc }] : [])])[0] : null, was = handed.find((h) => h.id === x.id);
      return { id: x.id, from: by[x.sender], kind: x.kind, item: x.item, note: String(x.note || "").slice(0, 300), at: x.made_at, r, ...(was?.closed ? { closed: true } : {}) };
    }).filter((x) => x.kind === "book" || x.r).concat(handed.filter((h) => h.closed && h.r && !(rows || []).some((x) => x.id === h.id)));
  }
  const nameFor = (mail) => (mail ? mail.split("@")[0] : "A friend");

  async function take(id) { const yes = await rpc("take_invite", { invite: id }) === true; if (yes && store.ready) { await catchUp().catch(() => {}); await friends(true).catch(() => {}); } return yes; }
  async function part() { await flush(); if (Object.keys(wait).length) throw no("offline", 0); await rpc("leave_home"); await catchUp(); await catchUp(); await friends().catch(() => {}); }
  const uuid = (id) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
  function leave() { clearTimeout(timer); clearTimeout(copying); wait = {}; last = ""; near = {}; guests = {}; nearLast = ""; tried = {}; setHome(null); for (const id in theirs) delete theirs[id]; handed = []; for (const id in shelved) delete shelved[id]; for (const id in ratedBy) delete ratedBy[id]; for (const id in visitors) delete visitors[id]; open(session(emptyState(), false)); }
  async function out() {
    if (!pass) return leave(); await Promise.race([flush(), nap(4000)]); const was = pass; if (!was) return; const left = Object.keys(wait).length;
    ask("/auth/v1/logout?scope=local", { token: was.access }).catch(() => {}); if (!left) put(`${KEY}:${was.id}`, null); // what never arrived is sent the next time this person signs in here
    keepPass(null); leave(); await copies("readwrite", (c) => c.delete(was.id));
  }

  if (on) {
    const WHYS = { user_already_exists: "taken", email_exists: "taken", invalid_credentials: "login", weak_password: "weak", email_not_confirmed: "confirm", email_address_invalid: "email", validation_failed: "email", otp_expired: "wrong", same_password: "same", offline: "offline" };
    const why = (e) => no(e.status === 429 ? "many" : WHYS[e.code] || "other", e.status), guest = async () => { const g = account.guest; if (g) { g.took = await take(g.id).catch(() => false); account.guest = null; } };
    let lost = null; // who has typed the right code and still has to choose a new password
    Object.assign(account, {
      live: true, codes: false, resets: !!CLOUD.resets,
      async signUp(email, password) {
        const x = await ask("/auth/v1/signup", { body: { email, password } }).catch((e) => { throw why(e); }); if (!x?.access_token) throw no("confirm");
        keepPass(x); const n = email.split(/[@+._\d-]/)[0].slice(0, 24), old = store.saved(account.id(email)); // a cookbook made in this browser before there were accounts comes along
        open(session(emptyState(), true)); store.change((s) => { const b = old && Object.values(old.user || {}).length ? { ...s, ...old, app: { ...old.app, session: { in: true } } } : s; return setApp(setApp(setApp(b, "account", { fresh: true }), "settings", { example: false }), "profile", { ...(b.app.profile?.me ? {} : { me: anyFace() }), ...(b.app.profile?.name || !n ? {} : { name: n[0].toUpperCase() + n.slice(1) }) }); });
        await Promise.race([flush(), nap(8000)]); await guest();
      },
      async logIn(email, password) {
        keepPass(await ask("/auth/v1/token?grant_type=password", { body: { email, password } }).catch((e) => { throw why(e); }));
        try { await enter(false); } catch (e) { keepPass(null); throw why(e); } await guest();
      },
      async sendCode(email) { await ask("/auth/v1/recover", { body: { email } }).catch((e) => { throw why(e); }); }, // says the same whether or not there is an account
      async check(email, code) { lost = await ask("/auth/v1/verify", { body: { type: "recovery", email, token: code } }).catch((e) => { throw why(e); }); if (!lost?.access_token) { lost = null; throw no("wrong"); } },
      async newPassword(password) {
        if (!lost) throw no("wrong"); await ask("/auth/v1/user", { method: "PUT", token: lost.access_token, body: { password } }).catch((e) => { throw why(e); });
        keepPass(lost); lost = null; try { await enter(false); } catch (e) { keepPass(null); throw why(e); } await guest();
      },
      async invitation(id) { if (!uuid(id)) return null; const x = await (pass ? mine : ask)("/rest/v1/rpc/see_invite", { body: { invite: id } }); return x && { ...x, face: goodFace(x.face) }; },
      async recipe(id) { // what is behind a link to one recipe
        if (!uuid(id)) return null; const x = await (pass ? mine : ask)("/rest/v1/rpc/see_recipe", { body: { link: id } }); if (!x || !/^[\w-]{1,80}$/.test(x.item)) return null;
        const r = cloud.recipes([...(x.doc?.made ? [] : [{ id: "", doc: { only: [x.item] } }]), ...(x.doc ? [{ id: x.item, doc: x.doc }] : [])])[0]; return r && { r, mine: x.mine === true, name: String(x.from || "A friend").slice(0, 40), face: goodFace(x.face) };
      },
      async recipeLink(item, yes = true) { await flush(); const id = await rpc("recipe_link", { item_id: item, yes }); if (yes && !uuid(id)) throw no("busy"); return id; },
      async openLink(fresh) { const id = await rpc("my_link", { fresh: !!fresh }); if (!uuid(id)) throw no("busy"); return id; }, // one link for all friends
      async link(email, book, home) { // an invitation without an email, for a link they send themselves
        const x = await rpc("make_invite", { to_email: email || "", book_id: book || null, as_home: !!home }).catch((e) => { throw no(/too many/.test(e.said) ? "many" : "busy", e.status); }); if (!uuid(x?.id)) throw no("busy"); return x.id;
      },
      async invite(email, book, home) {
        const res = await fetch("/api/invite", { method: "POST", signal: AbortSignal.timeout(40000), headers: { "content-type": "application/json", authorization: `Bearer ${await token()}` }, body: JSON.stringify({ email, book, home: !!home }) }), x = await res.json().catch(() => null);
        if (!res.ok || !x?.sent) throw no(x?.error || "busy"); return x;
      },
    });
    store.save = save;
    store.start = async () => { if (!pass) return open(session(emptyState(), false)); await enter(true).catch(() => { if (!store.ready) leave(); }); };
    addEventListener("online", () => { slow = 2000; flush(); });
    addEventListener("visibilitychange", () => { if (document.hidden) return void flush(); if (pass && store.ready && Date.now() - pulled > 2e4) catchUp().catch(() => {}); if (pass && store.ready && Date.now() - met > (own.app.friendlink || Object.values(own.people).some((p) => !p.off && !p.uid && (p.sent || p.link)) ? MIN / 2 : 10 * MIN)) friends().catch(() => {}); });
    setInterval(() => { if (pass && store.ready && !document.hidden && (atHome.mates.length || atHome.books.length) && Date.now() - pulled > 2e4) catchUp().catch(() => {}); }, 25000); // someone at home may be cooking too
    addEventListener("storage", (e) => { if (e.key === KEY && read(KEY)?.id !== pass?.id) location.reload(); else if (e.key === KEY) pass = read(KEY); }); // signed in or out in another tab
  }
  return { on, out, take, part, editGuest, access, near: () => catchUp(), late() {}, recipes: () => [], shelf: (uid) => rpc("friend_shelf", { friend: uid }), hand: async (to, what, item, message) => { await flush(); return rpc("hand_over", { takers: to, what, item_id: item, message }); }, unhand: (id) => rpc("close_handed", { which: id }), drop: (uid) => rpc("drop_friend", { friend: uid }), who: () => pass?.id };
})();
