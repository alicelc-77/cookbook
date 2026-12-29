// People who cook together share a home: recipes, cook books, the week and the shopping list. Everybody keeps their own
// profile, favourites and diet, and sees the ratings and notes of the others. On the server every recipe and cook book stays with whoever made it. weave()
// lays them over each other for the screen, and unweave() finds out where a change belongs. No HTML in here.
//   at: { me, home: { host, mates: [{ id, name, face }], books: [{ owner, id, name, face, people: [{ id, name, face }] }] },
//         near: { [their id]: { user, books, plan, list } } }
const PRIVATE = ["fav", "rating", "done", "eat", "lighter", "adds", "plain", "notes", "note"], VIRTUAL = ["of", "look", "member"];
const omit = (o, keys) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !keys.includes(k)));
const only = (o, keys) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => keys.includes(k)));
const sameDoc = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const aRecipe = (u) => !!u && (u.made === true || !!u.edit);
const goodId = (id) => typeof id === "string" && /^[\w-]{1,80}$/.test(id);
const goodFace = (f) => (typeof f === "string" && /^[a-z]+(-[a-z]+)?$/.test(f) ? f : "tall-purple");
// Whose home it is now, and people who are in a cook book I can see without being a friend of mine. cloud.js fills them.
const atHome = { host: null, mates: [], books: [] }, visitors = {}, ratedBy = {}; // ratedBy: what the people at home gave a recipe, { recipe: [{ uid, rating }] }
const mateIn = (uid) => (uid ? atHome.mates.find((m) => m.id === uid) || null : null);
const noHome = () => ({ host: null, mates: [], books: [] });
const nearOne = () => ({ user: {}, books: {}, plan: {}, list: {} });
// The id somebody has in my list of people, or one made from their account for whoever isn't in it.
const pidOf = (own, uid) => Object.keys(own.people).find((k) => own.people[k].uid === uid && !own.people[k].off) || `p${uid.replace(/\W/g, "").slice(0, 14)}`;

// What somebody else wrote comes in with only the parts it should have, in the right shape.
function cleanDoc(part, doc) {
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return null;
  const text = (x, n) => (["string", "number"].includes(typeof x) ? String(x).slice(0, n) : ""), words = (l, n) => (Array.isArray(l) ? l.filter((x) => typeof x === "string").map((x) => x.slice(0, n)) : []);
  if (part === "books") return { name: text(doc.name, 60), recipes: words(doc.recipes, 80).filter(goodId), ...(doc.deleted ? { deleted: true } : {}) };
  if (part !== "user") { // the week and the list: plain values, or lists of them
    const flat = (o) => Object.fromEntries(Object.entries(o).filter(([k, v]) => (["id", "recipe"].includes(k) ? goodId(v) : v === null || ["string", "number", "boolean"].includes(typeof v))).map(([k, v]) => [k, typeof v === "string" ? v.slice(0, 500) : v]));
    return { ...flat(doc), ...Object.fromEntries(Object.entries(doc).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.filter((x) => x && typeof x === "object" && goodId(x.id)).map(flat)])) };
  }
  const u = {}; for (const k of ["made", "binned", "got", "photo", "film", "auto"]) if (k in doc) u[k] = doc[k] === true;
  if ("at" in doc) u.at = typeof doc.at === "number" ? doc.at : text(doc.at, 40);
  if (doc.edit && typeof doc.edit === "object") u.edit = Object.fromEntries(Object.entries({ title: 200, intro: 2000, serves: 6, prep: 6, cook: 6, link: 2000, ingredients: 20000, steps: 60000 }).filter(([k]) => doc.edit[k] !== undefined).map(([k, n]) => [k, text(doc.edit[k], n)]));
  if (typeof doc.image === "string" && /^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|https:\/\/[^\s"'<>()\\]+|assets\/[\w./-]+)$/.test(doc.image)) u.image = doc.image;
  if (doc.tags && typeof doc.tags === "object") u.tags = Object.fromEntries(Object.entries(doc.tags).filter(([g]) => /^[a-z]{1,20}$/.test(g)).map(([g, l]) => [g, words(l, 60)]));
  if (Array.isArray(doc.unsure)) u.unsure = words(doc.unsure, 300);
  if (doc.by && typeof doc.by === "object") u.by = { person: text(doc.by.person, 40), recipe: text(doc.by.recipe, 80), name: text(doc.by.name, 40), colour: text(doc.by.colour, 20) };
  if (Number.isInteger(doc.rating) && doc.rating > 0 && doc.rating < 6) u.rating = doc.rating;
  if (Array.isArray(doc.notes)) u.notes = doc.notes.filter((n) => n && typeof n === "object" && goodId(n.id)).map((n) => ({ id: n.id, text: text(n.text, 5000), step: Number.isInteger(n.step) ? n.step : null, at: n.at ? text(n.at, 40) : null, by: "me" }));
  return u;
}

function weave(own, { me, home, near }) {
  if (!home.mates.length && !home.books.length) return own;
  const s = { ...own, user: { ...own.user }, books: { ...own.books } }, mates = home.mates.map((m) => m.id), pid = (uid) => pidOf(own, uid), row = (owner, id) => home.books.find((b) => b.owner === owner && b.id === id);
  for (const uid of mates) for (const [id, doc] of Object.entries(near[uid]?.user || {})) {
    if (aRecipe(doc) && !aRecipe(s.user[id])) s.user[id] = { ...omit(doc, PRIVATE), ...only(own.user[id], PRIVATE), of: uid };
  }
  for (const uid of mates) for (const [id, doc] of Object.entries(near[uid]?.user || {})) if (doc.notes?.length && s.user[id]) s.user[id] = { ...s.user[id], notes: [...(s.user[id].notes || []), ...doc.notes.map((n) => ({ ...n, by: uid }))] };
  // My own cook books belong to the home until friends are in them.
  if (mates.length) for (const [id, b] of Object.entries(own.books)) if (!(b.with || []).some((p) => own.people[p] && !own.people[p].off)) s.books[id] = { ...b, with: [...(b.with || []), ...mates.map(pid)] };
  for (const uid of mates) for (const [id, b] of Object.entries(near[uid]?.books || {})) if (!own.books[id] || own.books[id].deleted) {
    const people = row(uid, id)?.people || [];
    s.books[id] = { ...b, of: uid, look: people.length > 0, with: [uid, ...(people.length ? people.map((p) => p.id) : mates.filter((m) => m !== uid))].map(pid) };
  }
  for (const b of home.books) if (b.owner !== me && !mates.includes(b.owner) && near[b.owner]?.books[b.id] && !s.books[b.id]) s.books[b.id] = { ...near[b.owner].books[b.id], of: b.owner, member: true, with: [b.owner, ...b.people.map((p) => p.id).filter((p) => p !== me)].map(pid) };
  if (home.host && home.host !== me) { s.plan = near[home.host]?.plan || {}; s.list = near[home.host]?.list || {}; }
  return s;
}

// What changed between two woven states: "own" for my part of the server, "far" for documents of the people I live with,
// and "books" for cook books that more than one person can change, as what was added and taken out.
function unweave(before, after, own, { me, home }) {
  const out = { own: [], far: [], books: [] }, mates = home.mates.map((m) => m.id), matePids = mates.map((u) => pidOf(own, u)), hosted = home.host && home.host !== me;
  const mine = (doc) => (doc.notes ? { ...doc, notes: doc.notes.filter((n) => !n.by || n.by === "me") } : doc), put = (part, id, doc) => { if (!sameDoc(own[part][id], doc)) out.own.push([part, id, doc]); };
  for (const part of Object.keys(after)) for (const id of Object.keys(after[part])) {
    const a = after[part][id], b = before[part][id]; if (part === "app" && id === "session" || sameDoc(a, b)) continue;
    if (part === "user" && a.of) {
      const was = only(own.user[id], PRIVATE), is = mine(only(a, PRIVATE)); if (!sameDoc(was, is)) put(part, id, is);
      const to = omit(a, [...PRIVATE, "of"]); if (!sameDoc(omit(b, [...PRIVATE, "of"]), to)) out.far.push([a.of, part, id, to]);
    } else if (part === "user") put(part, id, mine(omit(a, ["of"])));
    else if ((part === "plan" || part === "list") && hosted) out.far.push([home.host, part, id, a]);
    else if (part === "books" && (a.of || own.books[id])) {
      const people = home.books.find((x) => x.owner === (a.of || me) && x.id === id), doc = omit({ ...a, ...(a.with ? { with: a.with.filter((p) => !matePids.includes(p)) } : {}) }, VIRTUAL);
      if (!a.of && !mates.length && !people) { put(part, id, doc); continue; }
      const was = b?.recipes || [], is = a.recipes || [], patch = {};
      if (a.name !== b?.name) patch.name = a.name; if (!!a.deleted !== !!b?.deleted) patch.deleted = !!a.deleted;
      if (!a.of && !sameDoc(doc.with || [], own.books[id].with || [])) patch.with = doc.with || [];
      out.books.push([a.of || me, id, { patch, add: is.filter((x) => !was.includes(x)), cut: was.filter((x) => !is.includes(x)) }]);
    } else if (part === "books") put(part, id, omit({ ...a, ...(a.with ? { with: a.with.filter((p) => !matePids.includes(p)) } : {}) }, VIRTUAL));
    else put(part, id, a);
  }
  return out;
}
const bookWith = (doc, { patch, add, cut }) => ({ ...doc, ...patch, recipes: [...(doc?.recipes || []).filter((x) => !cut.includes(x)), ...add.filter((x) => !(doc?.recipes || []).includes(x))] });
const opsTogether = (a, b) => (a ? { patch: { ...a.patch, ...b.patch }, add: [...a.add.filter((x) => !b.cut.includes(x) && !b.add.includes(x)), ...b.add], cut: [...a.cut.filter((x) => !b.add.includes(x) && !b.cut.includes(x)), ...b.cut] } : b);
if (typeof module !== "undefined") module.exports = { atHome, visitors, ratedBy, weave, unweave, bookWith, opsTogether, cleanDoc, noHome, nearOne };
