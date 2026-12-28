// Saves ratings, notes, cook books, settings and the week plan. Uses the page's own database when it is
// there (one collection per part of the state, one document per recipe, day or book), and this browser otherwise.
const store = {
  state: emptyState(), db: null, ready: false, queue: [], writes: 0, chain: Promise.resolve(),
  onchange() {}, onerror() {},

  change(fn) {
    const before = store.state;
    store.state = fn(before);
    if (store.ready) store.save(before, store.state); else store.queue.push(fn);
    store.onchange();
  },
  save(before, after) {
    if (!store.db) {
      try { localStorage.setItem("cookbook", JSON.stringify(after)); } catch { store.onerror(); }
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
  async start() {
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
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem("cookbook")); } catch {}
    store.load({ ...emptyState(), ...saved });
  },
};
