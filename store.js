// Saves ratings, notes, cook books, settings and the week plan. Uses the page's own database when it is
// there (one collection per part of the state, one document per recipe, day or book), and this browser otherwise.
const store = {
  state: emptyState(), db: null, book: "", made: {}, ready: false, queue: [], writes: 0, chain: Promise.resolve(),
  onchange() {}, onerror() {},

  change(fn, far) {
    const before = store.state;
    store.state = fn(before);
    if (store.ready) store.save(before, store.state); else store.queue.push(fn);
    store.onchange(far);
  },
  save(before, after) {
    if (store.book) store.made[store.book] = after;
    if (store.book || !store.db) {
      try { localStorage.setItem(store.key(), JSON.stringify(after)); } catch { if (!store.db) store.onerror(); }
      return;
    }
    for (const part of Object.keys(emptyState())) for (const id of Object.keys(after[part])) {
      const doc = after[part][id];
      if (JSON.stringify(doc) === JSON.stringify(before[part][id])) continue;
      store.writes++;
      store.chain = store.chain.then(() => store.db.doc(`${part}/${id}`).set(doc)).catch(() => store.onerror())
        .then(() => { store.writes--; });
    }
  },
  load(saved) {
    store.state = saved;
    store.ready = true;
    const waiting = store.queue.splice(0);
    if (waiting.length) store.change((s) => waiting.reduce((x, fn) => fn(x), s));
    else store.onchange();
  },
  // Until there are real accounts, whoever signs up gets a cook book of their own in this browser, apart from the first one.
  key: (book = store.book) => (book ? `cookbook:${book}` : "cookbook"),
  saved(book) { if (book && store.made[book]) return store.made[book]; try { return JSON.parse(localStorage.getItem(store.key(book))); } catch { return null; } },
  begin(book, name) { store.book = book; store.keep(); store.state = emptyState(); store.change((s) => setApp(setApp(setApp(setApp(s, "session", { in: false }), "account", { fresh: true }), "settings", { example: false }), "profile", { me: anyFace(), ...(name ? { name } : {}) })); },
  keep() { try { localStorage.setItem("book", store.book); } catch {} },
  async open(book) { await store.chain; store.ready = false; store.book = book; store.keep(); store.state = emptyState(); await store.start(); },
  async start() {
    try { store.book ||= localStorage.getItem("book") || ""; } catch {}
    if (store.book) { const mine = store.saved(store.book); if (mine) return store.load({ ...emptyState(), ...mine }); store.book = ""; }
    const late = new Promise((r) => setTimeout(r, 10000, null));
    const db = await Promise.race([window.claude?.use ? window.claude.use("db").catch(() => null) : null, late]);
    if (db) {
      try {
        const read = async (part) => Object.fromEntries((await db.collection(part).get()).docs.map((d) => [d.id, copy(d.data())]));
        const parts = await Promise.all(Object.keys(emptyState()).map(async (p) => [p, await read(p)]));
        store.db = db;
        return store.load(Object.fromEntries(parts));
      } catch { store.onerror(); }
    }
    store.load({ ...emptyState(), ...store.saved("") });
  },
};
