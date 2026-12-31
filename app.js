{
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ICONS = {
  dots: `<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>`, globe: `<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`, film: `<path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>`,
  text: `<path d="M4 6h16M4 11h16M4 16h9"/>`, logout: `<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>`, // Feather, the icon set on the Figma page, and a pot drawn to match
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="m22 6-10 7L2 6"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  grip: '<path d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01" stroke-width="3"/>',
  calcheck: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8.5 15.5l2.5 2.5 4.5-4.5"/>',
  pot: '<path d="M4 10h16v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 12h2M20 12h2M3 7h18M10 7V5h4v2"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  right: '<path d="M5 12h14M12 5l7 7-7 7"/>', left: '<path d="M19 12H5M12 19l-7-7 7-7"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>', prev: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>', minus: '<path d="M5 12h14"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  bookmark: '<path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>', sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>', message: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  edit: '<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>', copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
};
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
// Category colours from the design system: [background, text], then the character and ground used when a recipe has no photo.
const TABS = [["profile", "Profile"], ["diet", "Diet profile"], ["friends", "Friends"]];
const LOOK = {
  Asian: ["orange-500", "neon-green-300", "purple", "neon-green-500"], Izakaya: ["earthy-purple-700", "category-blue", "orange", "earthy-purple-950"], Bistro: ["neon-purple-400", "neon-green-300", "purple", "neon-green-200"],
  Trattoria: ["neon-green-500", "dark-moss-700", "purple", "orange-500"], Mezze: ["neon-green-200", "category-brown", "lime", "neon-purple-500"], Comfort: ["orange-950", "orange-600", "purple", "orange-500"],
  Spanish: ["light-moss-500", "dark-moss-700", "orange", "earthy-purple-600"], Picnic: ["orange-100", "orange-800", "orange", "light-moss-500"],
};
for (const k in LOOK) LOOK[k] = LOOK[k].map((c, i) => i === 2 ? c : `var(--${c})`);
// Every character on the Figma page: four shapes in seven colours, and the rainbow star.
const SHAPES = { tall: "Big eyes", small: "Small eyes", round: "Round", side: "Side eye" }, COLOURS = ["purple", "lime", "orange", "green", "rose", "brown", "black"];
const INK = { purple: "var(--neon-purple-600)", lime: "var(--neon-green-500)", orange: "var(--orange-500)", green: "var(--light-moss-800)", rose: "var(--earthy-purple-600)", brown: "var(--orange-800)", black: "var(--earthy-purple-950)" };
const GROUND = { lime: "var(--neon-green-500)", orange: "var(--orange-500)", purple: "var(--neon-purple-500)", black: "var(--black-500)" };
const CHARACTERS = [...Object.keys(SHAPES).flatMap((s) => COLOURS.map((c) => `${s}-${c}`)), "rainbow"];
const recipe = (id) => RECIPES.find((r) => r.id === id) || (location.hash === `#edit-${id}` ? guestRecipe(id)?.r : undefined); // in Edit also one of somebody else in a shared cookbook
const isGuest = (id) => !RECIPES.some((r) => r.id === id) && !!guestRecipe(id);
const look = (r) => LOOK[r.tags.theme[0]] || ["var(--earthy-purple-950)", "var(--base-white)", "purple", "var(--light-moss-100)"];
const shapeOf = (r) => Object.keys(SHAPES)[[...(r.by?.recipe || r.id)].reduce((n, c) => n + c.charCodeAt(0), 0) % 4];
const pic = (r) => r.image ? `<div class="pic"><img src="${esc(r.image)}" alt=""></div>`
  : `<div class="pic toon" style="--c:${look(r)[3]}"><img src="assets/me-${shapeOf(r)}-${look(r)[2]}.svg" alt=""></div>`;
// The colour behind a fruit or vegetable: one that sets it off, so greens go on lilac and reds and yellows on blue.
const ON_LILAC = "artichoke asparagus avocado broad-beans broccoli brussels-sprouts cabbage celery chard chinese-cabbage courgette cucumber endive escarole fennel gooseberries green-beans kale kiwi kohlrabi lambs-lettuce leeks lettuce okra peas pears romanesco rocket savoy-cabbage snow-peas spinach spring-onions watercress watermelon".split(" ");
const ON_BLUE = "apples apricots bananas carrots cherries chanterelles grapefruit lemons loquats mandarins mango melon nectarines oranges peaches peppers persimmon pomegranate pumpkin-and-squash quince raspberries redcurrants strawberries sweet-potato sweetcorn tomatoes".split(" ");
const tint = (id) => (ON_LILAC.includes(id) ? "t-lilac" : ON_BLUE.includes(id) ? "t-blue" : "t-peach");
const cat = (t) => `<button type="button" class="cat" data-act="find" data-g="theme" data-t="${esc(t)}" title="All ${esc(t)} recipes" style="background:${LOOK[t][0]};color:${LOOK[t][1]}">${esc(t)}</button>`; // opens every recipe with this main tag
const paint = (c) => (c ? `data-c style="--c:${c[0]};--t:${c[1]}"` : "");
const empty = (r) => !r.steps.length && !r.ingredients.length;
const quick = (r) => minutes(r) != null ? `${icon("clock")}${minutes(r)} mins` : empty(r) ? (r.link && !fetching.off && wants(r) ? `${icon("clock")}Importing recipe` : `${icon("edit")}No details yet`) : "";
const serves = (r, n) => `${n} ${r.makes || "serving"}${n === 1 ? "" : "s"}`;
const site = (r) => r.by ? `${esc(r.by.name)}${r.link ? ` and ${site({ link: r.link })}` : ""}` : r.link ? `<a href="${esc(r.link)}" target="_blank" rel="noopener">${new URL(r.link).hostname.replace(/^www\./, "")}</a>` : r.from || SOURCES[r.source];

const view = { filters: {}, sort: "", week: 0, serves: {} };
const MINE = "Only added by me"; // a filter of its own: without what friends, or the others at home, added
const on = (g, t) => (view.filters[g] || []).includes(t);
const toggle = (g, t) => { view.filters[g] = on(g, t) ? view.filters[g].filter((x) => x !== t) : [...(view.filters[g] || []), t]; };
const tagBtn = (g, t) => `<button type="button" class="tag ${on(g, t) ? "on" : ""}" aria-pressed="${on(g, t)}" data-act="tag" data-g="${g}" data-t="${esc(t)}">${esc(t)}${icon(on(g, t) ? "x" : "plus")}</button>`;
// Tags changed in the app replace the ones a recipe came with. A deleted tag disappears everywhere. The themes are the
// main tags, shown on the card. What is saved about tags: gone (deleted), home (their category), names (old name to
// new), look (their colour) and order (the tags of a category as somebody sorted them).
const tagsaved = () => store.state.app.tags || {};
const has2 = (o, k) => !!o && Object.hasOwn(o, k);
const named = (t) => (has2(tagsaved().names, t) ? tagsaved().names[t] : t);
const gone = () => store.state.app.tags?.gone || [];
const staying = (g, ts) => ts.filter((t) => !gone().includes(`${g}:${t}`));
// Every tag lives in one category. "home" holds the ones somebody moved or made; the rest are where data.js has them.
const homes = () => store.state.app.tags?.home || {};
const homeOf = (g, t) => (Object.hasOwn(homes(), t) ? homes()[t] : g === "own" || !GROUPS[g] ? guessGroup(t) : g);
const sorted = (tags) => { const out = {}; for (const g in tags) for (const x of tags[g] || []) { const t = named(x), to = homeOf(g, t); if (!(out[to] ??= []).includes(t)) out[to].push(t); } return out; };
// The colours a tag can have, all from the design system: background, text, then the character and ground of a recipe
// without a photo. A main tag always has one: its own, or the next from the list.
const PALETTE = {
  orange: ["Orange", "orange-500", "neon-green-300", "lime", "light-moss-100"], peach: ["Peach", "orange-100", "orange-800", "orange", "light-moss-500"], brown: ["Brown", "orange-950", "orange-600", "purple", "orange-500"],
  lime: ["Lime", "neon-green-500", "dark-moss-700", "purple", "orange-500"], mint: ["Pale lime", "neon-green-200", "category-brown", "lime", "neon-purple-500"], green: ["Green", "light-moss-500", "dark-moss-700", "orange", "earthy-purple-600"],
  blue: ["Blue", "category-blue", "neon-purple-700", "orange", "category-blue"], lilac: ["Lilac", "neon-purple-100", "neon-purple-700", "lime", "neon-purple-100"], violet: ["Violet", "neon-purple-400", "neon-green-300", "purple", "neon-green-200"],
  rose: ["Rose", "earthy-purple-200", "earthy-purple-900", "purple", "earthy-purple-200"], plum: ["Plum", "earthy-purple-700", "category-blue", "orange", "earthy-purple-950"], black: ["Black", "black-500", "neon-green-500", "lime", "black-500"],
};
const FIRST = { ...LOOK }, inkOf = (k) => { const [, b, f, face, ground] = PALETTE[k]; return [`var(--${b})`, `var(--${f})`, face, `var(--${ground})`]; };
const pickedColour = (t) => (has2(tagsaved().look, t) && PALETTE[tagsaved().look[t]] ? tagsaved().look[t] : null);
const NEXT = ["orange", "mint", "plum", "violet", "lime", "brown"];
const colourTag = (t) => { LOOK[t] = pickedColour(t) ? inkOf(pickedColour(t)) : has2(FIRST, t) ? FIRST[t] : inkOf(NEXT[[...t].reduce((n, c) => n + c.charCodeAt(0), 0) % NEXT.length]); };
const dress = (g, t) => { if (g !== "theme" && !pickedColour(t)) return null; colourTag(t); return LOOK[t]; }; // null is the dashed outline
const FOODS = [...new Set(RECIPES.flatMap((r) => [r.main, ...r.ingredients.map((i) => i.tag)]).filter(Boolean))];
// Lays what was changed in the app over every recipe. Tags nobody chose are worked out again from the new content.
const arriving = () => cloud.on && !store.ready; // somebody is signed in and their cookbook is still on its way
const allowed = (q) => { const t = sorted(q); for (const g in t) t[g] = staying(g, t[g]); return t; }; // under your own names, without the ones you deleted
const SEED = [...RECIPES]; // the recipes the first cookbook came with. A new account starts without them.
function applyChanges() {
  const start = arriving() || store.state.app.account?.fresh ? [] : SEED.filter((r) => !store.state.user[r.id]?.binned); if (SEED.some((r) => RECIPES.includes(r) !== start.includes(r))) RECIPES.splice(0, RECIPES.length, ...start, ...RECIPES.filter((r) => r.made));
  const added = Object.entries(store.state.user).filter(([, u]) => u.made && !u.binned); // recipes imported or written in the app
  for (const r of RECIPES.filter((x) => x.made && !added.some(([id]) => id === x.id))) RECIPES.splice(RECIPES.indexOf(r), 1);
  for (const [id] of added) if (!recipe(id)) RECIPES.push(rec({ id, title: "Untitled", source: "website", made: true, tags: { occasion: [], theme: [], diet: [], level: [], dish: [] } }));
  for (const r of RECIPES) {
    r.base ??= metricRecipe(r); const mine = store.state.user[r.id] || {};
    Object.assign(r, edited(r.base, mine.edit, FOODS)); r.got = mine.got; if (mine.image && !/^assets\//.test(mine.image)) r.image = mine.image; // the photos the first recipes came with are gone
    if (r.made) r.from = r.link || mine.by ? null : mine.photo ? (mine.film ? "your video" : "your photo") : "your own notes"; r.by = mine.by; r.of = mine.of;
    const guess = !mine.tags || mine.hints ? quietTags({ ...r, tags: r.base.tags }) : null, t = sorted(mine.tags || guess.show); r.quiet = guess && allowed(guess.quiet); if (mine.tags) for (const g in r.quiet) if (t[g]?.length) delete r.quiet[g]; for (const g in GROUPS) t[g] ??= [];
    if (!mine.tags) for (const [x, g] of Object.entries(homes())) if (x.length > 3 && !t[g].includes(x) && !Object.values(TAGS).flat().includes(x) && plain(r.title).includes(plain(x))) t[g].push(x); // your tags find new recipes by title
    r.hidden = Object.entries(t).flatMap(([g, ts]) => ts.filter((x) => !staying(g, [x]).length)); for (const g in t) t[g] = staying(g, t[g]); if (t.level.length > 1) t.level = t.level.slice(-1); t.theme.forEach(colourTag); r.tags = t;
  }
  for (const r of [...friendsOf(store.state), ...Object.values(visitors), ...Object.values(passed)].flatMap(allOf)) { // friends' recipes, under your own tag names
    if (!r.base) { r.base = metricRecipe(r); Object.assign(r, { intro: r.base.intro, steps: r.base.steps, ingredients: r.base.ingredients }); } // one from the server comes with its own base, from before their changes
    const guess = quietTags({ ...r, tags: r.base.tags }), t = sorted(guess.show); r.quiet = allowed(guess.quiet); for (const g in GROUPS) t[g] = staying(g, t[g] || []); t.theme.forEach(colourTag); r.tags = t;
  }
}
const GROUPS = { theme: "Main tags", occasion: "Occasion", diet: "Diet", dish: "Dish", level: "Difficulty", season: "Season" };
const tagsIn = (g) => {
  const all = staying(g, [...new Set([...(TAGS[g] || []).map(named).filter((t) => homeOf(g, t) === g), ...Object.keys(homes()).filter((t) => homes()[t] === g).sort(), ...RECIPES.flatMap((r) => r.tags[g] || [])])]);
  if (g === "theme") all.forEach(colourTag); const order = tagsaved().order?.[g] || [], at = (t) => (order.includes(t) ? order.indexOf(t) : 1e6); return all.sort((a, b) => at(a) - at(b));
};
const allTags = () => Object.keys(GROUPS).flatMap((g) => tagsIn(g).map((t) => [g, t]));
const less = (o, k) => Object.fromEntries(Object.entries(o || {}).filter(([x]) => x !== k));
// Puts a tag in a category, before another tag or at the end.
function placeTag(t, g, before) {
  const list = tagsIn(g).filter((x) => x !== t), at = before ? list.indexOf(before) : -1; list.splice(at < 0 ? list.length : at, 0, t);
  store.change((s) => { const a = s.app.tags || {}; return setApp(s, "tags", { home: { ...a.home, [t]: g }, gone: (a.gone || []).filter((x) => x.slice(x.indexOf(":") + 1) !== t), order: { ...Object.fromEntries(Object.entries(a.order || {}).map(([k, l]) => [k, l.filter((x) => x !== t)])), [g]: list } }); });
}
// Makes a tag, or with "old" renames, recolours and moves one. Recipes keep the name they were saved with, so the new
// name is found through "names". A new tag with the name of a deleted one starts empty.
function saveTag(old, t, g, colour) {
  if (!old) for (const r of RECIPES.filter((r) => r.hidden?.includes(t))) store.change((s) => setUser(s, r.id, keptTags(r.id, r.tags)));
  store.change((s) => {
    const a = s.app.tags || {}, to = (x) => (old && x === old ? t : x); let names = a.names || {};
    if (old && old !== t) names = less({ ...Object.fromEntries(Object.entries(names).map(([k, v]) => [k, to(v)])), [old]: t }, t);
    const look = less(less(a.look, old), t);
    return setApp(s, "tags", { names, home: { ...less(a.home, old), [t]: g }, look: colour ? { ...look, [t]: colour } : look, gone: (a.gone || []).filter((x) => x.slice(x.indexOf(":") + 1) !== t), order: Object.fromEntries(Object.entries(a.order || {}).map(([k, l]) => [k, l.map(to).filter((x) => k === g || x !== t)])) });
  });
  if (old) for (const k in view.filters) view.filters[k] = view.filters[k].filter((x) => x !== old);
}

// Seasons: nothing is ranked until a city is set in Profile.
const place = () => { const p = settings().place; return p?.country && SEASON_COUNTRIES[p.country] ? p : null; };
const thisMonth = () => new Date().getMonth();
const fit4 = (r, month = thisMonth()) => (place() ? seasonOf(r, PRODUCE, place().country, month) : { score: 0, good: [], bad: [], fits: false });
const bySeason = (month) => { const s = new Map(RECIPES.map((r) => [r, fit4(r, month).score])); return (a, b) => s.get(b) - s.get(a); };
const SORTS = () => [...(place() ? [["season", "In season first"]] : []), ["title", "A to Z"], ["new", "Last added first"], ["time", "Quickest first"], ["rating", "Top rated first"]];
const sortMenu = () => `<div class="at sortby"><button type="button" class="atb" data-act="atopen" aria-haspopup="listbox" aria-expanded="false"><span><i>Sort by</i> ${SORTS().find(([v]) => v === sorting())[1].replace(" first", "")}</span>${icon("next")}</button><div class="atm" popover role="listbox" aria-label="Sort by">${SORTS().map(([v, l]) => `<button type="button" role="option" data-act="sort" data-v="${v}" aria-selected="${sorting() === v}"><span>${l}</span>${icon("check")}</button>`).join("")}</div></div>`;
const when = (x) => +x || Date.parse(x) || 0, addedAt = (r) => when(store.state.user[r.id]?.at) || when(r.at), newest = (a, b) => addedAt(b) - addedAt(a);
const sorting = () => view.sort || (place() ? "season" : "title");
const fresh = (r, month) => (fit4(r, month).fits ? '<small class="fresh">In season</small>' : "");
const inPlace = () => countryName(place().country).replace(/^(United Kingdom|Netherlands|Czech Republic|Isle of Man|Faroe Islands)$/, "the $1");
const crop = (id) => PRODUCE.find((p) => p.id === id);
const recipesWith = (p) => RECIPES.filter((r) => { const c = cropsIn(r, PRODUCE); return c.main.includes(p) || c.lines.some((l) => l.includes(p)); });
const placeField = () => `<form class="placef"><input class="field" id="city" maxlength="60" autocomplete="off" aria-label="Your city" aria-describedby="places" placeholder="Enter your city" value="${esc(settings().place ? placeName(settings().place) : "")}"><div id="places" aria-live="polite"></div></form>`;

const NOBODY = () => (store.state.app.account?.fresh ? "Me" : "Alice"), profile = () => ({ name: NOBODY(), me: "tall-purple", ...store.state.app.profile });
const settings = () => ({ home: "change", ...store.state.app.settings });
const diet = () => ({ ...DIET, ...store.state.app.diet });
const faceSrc = () => `assets/me-${CHARACTERS.includes(profile().me) ? profile().me : "tall-purple"}.svg`;
const face = () => `<img src="${faceSrc()}" alt="">`;
// Who I share a home with. "of" is on whatever somebody else added.
const homely = () => atHome.mates.length > 0, both = (list) => list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0] || "", matePid = (uid) => pidOf(store.state, uid), atHomeNames = () => both(atHome.mates.map((m) => m.name));
const isMate = (pid) => !!mateIn(store.state.people[pid]?.uid) || atHome.mates.some((m) => matePid(m.id) === pid);
const whose = (uid) => { const m = mateIn(uid); return m ? { name: m.name, img: `<img src="assets/me-${m.face}.svg" alt="">`, href: `#friend-${esc(matePid(uid))}` } : { name: profile().name, img: face(), href: "#cook" }; };
const openBooks = () => Object.entries(booksOf(store.state));
const isSaved = (id) => !!store.state.user[id]?.fav || openBooks().some(([, b]) => b.recipes.includes(id));
const saveBtn = (r) => `<button class="save ${isSaved(r.id) ? "on" : ""}" data-act="save" data-id="${r.id}" aria-label="${isSaved(r.id) ? "Saved. Edit cookbooks" : "Save"} ${esc(r.title)}">${icon("bookmark")}</button>`;
function card(r) {
  if (r.theirs) return theirCard(r.theirs);
  const u = userOf(store.state, r), w = whose(r.of);
  return `<div class="card">${pic(r)}<div class="cats">${r.tags.theme.map(cat).join("")}</div>${saveBtn(r)}<div class="body"><h3><a href="#recipe-${r.id}">${esc(r.title)}</a></h3><div class="meta">${quick(r)}${fresh(r)}</div>
    <div class="by"><a class="who" href="${w.href}">${w.img}${esc(w.name)}</a>${u.rating ? `<span aria-label="Rated ${+u.rating} out of 5">★ ${+u.rating}</span>` : ""}</div></div></div>`;
}

// A friend's recipe: the same card, with their badge and a button that adds it to your own.
const avatar = (p, cls = "ava") => `<img class="${cls}" src="assets/me-${faceOf(p)}.svg" alt="">`; // whoever somebody is. The letters are only on what is shared.
const dot = (f) => avatar(f, "mono");
const toFriend = (f, cls, name) => isMate(f.id) || friendsOf(store.state).some((x) => x.id === f.id) ? `<a class="${cls}" href="#friend-${esc(f.id)}">${dot(f)}${name}</a>` : `<span class="${cls}">${dot(f)}${name}</span>`; // no page for someone who is only in a shared cookbook
const theirId = ({ f, r }) => `${f.id}.${r.id}`;
function theirCard(x, i = 0) {
  const { f, r } = x, mine = myCopy(store.state, f, r), id = esc(theirId(x));
  return `<div class="card their" style="--i:${Math.min(i, 8)}">${pic(r)}<div class="cats">${r.tags.theme.map(cat).join("")}</div><button class="save ${mine ? "on" : ""}" data-act="keep" data-id="${id}" aria-label="${mine ? `Open my copy of ${esc(r.title)}` : `Add ${esc(r.title)} to my recipes`}" title="${mine ? "In my recipes" : "Add to my recipes"}">${icon(mine ? "check" : "plus")}</button>
    <div class="body"><h3><a href="#theirs-${id}">${esc(r.title)}</a></h3><div class="meta">${quick(r)}${fresh(r)}</div><div class="by">${toFriend(f, "who", esc(f.name))}${r.stars ? `<span aria-label="Rated ${r.stars} out of 5">★ ${r.stars}</span>` : f.example ? "<span>Example</span>" : ""}</div></div></div>`;
}
// What holds the place of recipes that are still on their way.
const unread = (f) => !!f.uid && !!f.joined && !theirs[f.id];
const ghosts = (n, cls = "grid") => `<div class="${cls} ghosts" aria-busy="true"><p class="hid" role="status">Loading recipes</p>${`<div class="card"><div class="gp"></div><div class="body"><i></i><i></i></div></div>`.repeat(n)}</div>`;
const ghostPage = () => `<div class="lead ghosts gone1" aria-busy="true"><div><p class="hid" role="status">Loading the recipe</p><i></i><i></i><i></i><i></i></div><div class="gp"></div></div>`;
const exampleLine = (f) => `<p class="exline">${esc(f.name)} is an example. <button class="link" data-act="noexample">Remove the example</button></p>`;

const writer = (x) => whose(x.by === "me" ? null : x.by);
const pin = (x) => `<div class="pin">${writer(x).img}<span><span class="nt">${esc(x.text)}</span></span></div>`;
// Where a note shows: the whole recipe or one of its steps. A line that says it, and a list with the steps to pick from.
const atText = (v) => (v === "each" ? "Each on its own step" : v === "" ? "On the whole recipe" : `On step ${+v + 1}`);
const where = (r, id, step) => { const now = String(step ?? ""), say = atText(now);
  return `<div class="at" id="${id}" data-v="${now}"><button type="button" class="atb" data-act="atopen" aria-haspopup="listbox" aria-expanded="false" aria-label="Where the note shows: ${say}"><span>${say}</span>${icon("next")}</button><div class="atm" popover role="listbox" aria-label="Where the note shows">${[["", icon("book"), "The whole recipe"], ...r.steps.map((t, i) => [i, i + 1, esc(t)])].map(([v, n, l]) => `<button type="button" role="option" data-act="at" data-v="${v}" aria-selected="${String(v) === now}"><b>${n}</b><span>${l}</span>${icon("check")}</button>`).join("")}</div></div>`; };
function setAt(box, v) {
  const b = box.querySelector(".atb"); if (!b || box.dataset.v === v) return; box.dataset.v = v; const say = atText(v);
  b.firstElementChild.textContent = say; b.setAttribute("aria-label", `Where the note shows: ${say}`); if (!motion.less) b.firstElementChild.animate([{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "ease-out" });
  box.querySelectorAll("[role=option]").forEach((o) => o.setAttribute("aria-selected", o.dataset.v === v));
}
document.addEventListener("toggle", (e) => { if (e.target.matches?.(".atm")) e.target.previousElementSibling.setAttribute("aria-expanded", e.newState === "open"); }, true);
document.addEventListener("keydown", (e) => { const o = e.target.closest?.(".atm [role=option]"), to = { ArrowDown: "nextElementSibling", ArrowUp: "previousElementSibling" }[e.key]; if (o && to) { e.preventDefault(); o[to]?.focus(); } });
// The unsent note for each recipe, kept while this tab is open. "chosen" means the step was picked by hand.
const draft = {
  all: (() => { try { return JSON.parse(sessionStorage.getItem("drafts")) || {}; } catch { return {}; } })(),
  get: (id) => draft.all[id] || { text: "", step: null },
  set(id, d) { if (d) draft.all[id] = d; else delete draft.all[id]; try { sessionStorage.setItem("drafts", JSON.stringify(draft.all)); } catch {} },
};

// The badge from Alice's drawing: one circle for a personal cookbook, overlapping circles when it is shared.
const initial = (name) => esc([...name.trim()][0]?.toUpperCase() || "?");
const badge = (ids = [], book = "", words = "") => { // with a book, pressing it opens who has access
  const who = [{ name: profile().name, colour: "#fcf09a" }, ...sharedWith(store.state, ids).map((id) => someone(store.state, id))], more = who.length - 3, shown = more > 1 ? [...who.slice(0, 2), { name: "", colour: "var(--base-white)", more: more + 1 }] : who;
  const l = `<span class="badge" ${book ? 'aria-hidden="true"' : `role="img" aria-label="${who.length > 1 ? `Shared with ${who.slice(1).map((p) => esc(p.name)).join(", ")}` : "Personal"}"`} title="${who.length > 1 ? `You and ${who.slice(1).map((p) => esc(p.name)).join(", ")}` : "Only you"}">${shown.map((p, i) => `<i style="background:${esc(p.colour)};z-index:${9 - i}">${p.more ? `+${p.more}` : initial(p.name)}</i>`).join("")}</span>`;
  return book ? `<button class="access" data-act="access" data-id="${esc(book)}" aria-label="Who has access to ${esc(booksOf(store.state)[book].name)}: ${who.length > 1 ? `you and ${both(who.slice(1).map((p) => esc(p.name)))}` : "only you"}">${l}${words}</button>` : l;
};
const cover = (rs) => rs.length === 1 ? pic(rs[0]) : rs.length ? `<div class="pic quad">${[0, 1, 2, 3].map((i) => pic(rs[i % rs.length])).join("")}</div>` : `<div class="pic empty">${face()}</div>`;
const recipesIn = (b) => b.recipes.map((id) => { const mine = recipe(id); if (mine) return mine; const x = guestRecipe(id); if (x) Object.defineProperty(x.r, "theirs", { value: x, configurable: true }); return x?.r; }).filter(Boolean);
// Every saved recipe, also one that is only in a cookbook.
const favourites = () => RECIPES.filter((r) => isSaved(r.id));
const count = (n) => `${n} ${n === 1 ? "recipe" : "recipes"}`;
// Favourites come first, as a cookbook of their own.
const bookTile = ([href, name, rs, ids, id]) => `<div class="card book">${cover(rs)}<div class="body"><h3><a href="${href}">${name}</a></h3><p>${count(rs.length)}${badge(ids, id)}</p></div></div>`;
const asTile = ([id, b]) => [`#book-${esc(id)}`, esc(b.name), recipesIn(b), sharedWith(store.state, b.with), id], ownBooks = () => openBooks().map(asTile);
const shelf = (kind = "") => [["#favourites", "Favourite recipes", favourites(), []], ...openBooks().filter(([, b]) => !kind || !b.of).map(asTile)].map(bookTile).join(""); // "yours" leaves out what others share with you
const shelfOf = () => ownBooks().map(bookTile).join("");
const bookHead = (rs, name, extra, ids = [], id = "") => `<div class="bookhd">${cover(rs)}<div><h1>${name}</h1><p class="by2">${((words) => (id ? badge(ids, id, words) : badge(ids) + words))(ids.length ? `${ids.length > 1 ? "You, " : "You and "}${both(ids.map((x) => esc(someone(store.state, x).name)))}` : "Personal")}<span class="howmany">${count(rs.length)}</span></p>${extra}</div></div>`;

// Diet mode: what each meal should give, from the diet profile, next to what the recipes give.
const NUTRIENT = { kcal: ["Energy", "kcal"], protein: ["Protein", "g"], carbs: ["Carbs", "g"], fat: ["Fat", "g"], fibre: ["Fibre", "g"] };
const amount = (k, v) => `${k === "kcal" ? Math.round(v / 10) * 10 : Math.round(v)} ${NUTRIENT[k][1]}`;
const needs = () => dietNeeds(store.state.app.diet);
const dieting = () => (diet().on ? needs() : null);
const dietSwitch = () => `<button class="switch" role="switch" data-act="dietmode" aria-checked="${diet().on === true}"><i></i>Diet mode</button>`;
const needRow = (n) => `<ul class="need">${NUTRIENTS.map((k) => `<li><b>${amount(k, n[k])}</b>${NUTRIENT[k][0]}</li>`).join("")}</ul>`;
const CARE = "An estimate for healthy adults, not medical advice. If you are pregnant or breastfeeding, or have a health condition or an eating disorder, ask a doctor or dietitian first.";
function needsBox() { // under the fields, once there is something to say
  const n = needs(); return n ? `${n.light ? "Your weight is already low for your height, so this keeps you where you are instead of losing. " : ""}${CARE}` : "";
}
const bars = (has, need) => `<ul class="bars">${NUTRIENTS.filter((k) => has[k] != null).map((k) => `<li><span>${NUTRIENT[k][0]}</span><i><u class="${has[k] > need[k] * 1.1 && k !== "fibre" && k !== "protein" ? "over" : ""}" style="width:${Math.min(100, (has[k] / need[k]) * 100)}%"></u></i><b>${amount(k, has[k])}<small> of ${amount(k, need[k])}</small></b></li>`).join("")}</ul>`;
// Diet mode on a recipe: the changed amounts, proteins to add, and where that brings one serving.
const addsOf = (r) => store.state.user[r.id]?.adds || [];
// How somebody wants to eat this recipe: what was picked on it, or else what the diet settings say.
const wishesOf = (r) => { const d = diet(), u = store.state.user[r.id]; return !d.on || u?.plain === true || empty(r) ? [] : u?.eat || [...(EATS[d.eat] ? [d.eat] : []), ...(d.gluten === "free" ? ["Gluten free"] : [])]; };
function adapted(r) { // with its ingredients swapped for those wishes, as far as the dish allows
  const wants = wishesOf(r); if (!wants.length) return null; const can = wants.filter((k) => !suited(r, [k]).stuck.length), s = suited(r, can); if (!s.rows.length) return null;
  return { can, rows: s.rows, r: { ...r, ingredients: s.items, nutrition: null, tags: { ...r.tags, diet: [...new Set([...tagsOf(r, "diet"), ...can, ...(can.includes("Vegan") ? ["Vegetarian"] : [])])] } } };
}
const cooked = (r) => { const n = dieting(); return n && store.state.user[r.id]?.plain !== true ? dietRecipe(adapted(r)?.r || r, n.meal, addsOf(r), store.state.user[r.id]?.lighter || []) : null; };
const asCooked = (r) => { const d = cooked(r); return d ? { ...r, ingredients: d.items, nutrition: d.now } : adapted(r)?.r || r; };
// What to do differently at the stove, for the swaps that are on.
const tipsOf = (r) => [...(adapted(r)?.rows || []).filter((x) => x.how).map((x) => ({ title: `${x.to} instead of ${x.from.join(" and ")}`, how: x.how })), ...(cooked(r)?.lighter || []).filter((w) => w.on)];
const cooking = () => (diet().on ? RECIPES.map(asCooked) : RECIPES);
const shownAmount = (q, unit, r, n) => [formatQty((q * n) / (r.serves || n), unit), unit].filter(Boolean).join(" ");
const addTags = (r, d, n) => d.options.map((o) => `<button class="tag ${o.on ? "on" : ""}" data-act="addfood" data-id="${r.id}" data-n="${esc(o.name)}" aria-pressed="${o.on}">${shownAmount(o.qty, o.unit, r, n)} ${esc(o.name.toLowerCase())}${icon(o.on ? "x" : "plus")}</button>`).join("");
// Swaps that take fat out, each with the way to cook it. The person switches them on one by one.
const lightList = (r, d) => !d.lighter.length ? "" : `<div class="lite"><h3>Cut the fat</h3><p>${d.lighter.some((w) => w.on) ? `One plate went from ${Math.round(d.from.fat)} g to ${Math.round(d.now.fat)} g of fat.` : `One plate has about ${Math.round(d.from.fat)} g of fat.`}</p><ul>${d.lighter.map((w) => `<li class="${w.on ? "on" : ""}"><div><b>${esc(cap(w.title))}</b><span>${esc(w.how)}</span></div><em>${w.less} g less</em><button class="tag ${w.on ? "on" : ""}" data-act="lighten" data-id="${r.id}" data-k="${w.key}" aria-pressed="${w.on}" aria-label="${w.on ? "Undo" : "Use"}: ${esc(w.title)}">${w.on ? "Used" : "Use it"}${icon(w.on ? "x" : "plus")}</button></li>`).join("")}</ul></div>`;
const ingLine = (i) => `<b>${esc([i.text, i.unit].filter(Boolean).join(" "))}</b> ${esc(i.name)}${i.prep ? `<i>, ${esc(i.prep)}</i>` : ""}`;
// Vegetarian, vegan, gluten free: the ways this recipe can go, what is swapped, and why one of them can't be done.
function makeIt(r, mine) {
  const ways = waysOf(r), wants = wishesOf(r), can = Object.keys(ways).filter((k) => ways[k].state === "can"), no = Object.entries(ways).filter(([, w]) => w.state === "cannot"), is = Object.keys(ways).filter((k) => ways[k].state === "is" && !(k === "Vegetarian" && ways.Vegan.state === "is"));
  const why = [...new Set(no.map(([, w]) => `the ${w.stuck[0].name} ${w.stuck[0].why}`))].map((t) => `It can't be made ${no.filter(([, w]) => t === `the ${w.stuck[0].name} ${w.stuck[0].why}`).map(([k]) => k.toLowerCase()).join(" or ")}: ${t}.`);
  return `<div class="makeit">${can.length ? `<h3>Make it</h3><div class="tags" role="group" aria-label="Make it">${can.map((k) => { const on = wants.includes(k); return `<button class="tag ${on ? "on" : ""}" data-act="eatas" data-id="${r.id}" data-k="${k}" aria-pressed="${on}">${k}${icon(on ? "x" : "plus")}</button>`; }).join("")}</div>` : ""}${mine ? `<ul class="swaps">${mine.rows.map((x) => `<li><b><s>${esc(cap(x.from.join(", ")))}</s></b><span><mark>${esc(x.to)}</mark></span></li>`).join("")}</ul>` : ""}${[...(is.length ? [`Already ${is.map((k) => k.toLowerCase()).join(" and ")}.`] : []), ...why, ...(wants.includes("Gluten free") ? ["Read the labels of sauces, stock and spice mixes too, above all with coeliac disease."] : [])].map((t) => `<p>${esc(t)}</p>`).join("")}</div>`;
}
function dietBox(r) {
  if (empty(r) || !diet().on) return ""; const n = dieting(), mine = adapted(r), make = store.state.user[r.id]?.plain === true ? "" : makeIt(r, mine), named = mine ? `Cooked ${mine.can.map((k) => k.toLowerCase()).join(" and ")}` : "";
  const d = cooked(r), sv = view.serves[r.id] || r.serves || 2, own = store.state.user[r.id]?.plain === true;
  const head = (t, p) => `<div class="fuelhd"><div><h2>${t}</h2><p>${p}</p></div></div>`, back = `<button class="link" data-act="plainrecipe" data-id="${r.id}">${own ? "Adjust this recipe" : "Use the original recipe"}</button>`;
  if (own) return `<section class="fuel">${head("Original recipe", "Diet mode makes no changes to this recipe.")}${back}</section>`;
  if (!n) return `<section class="fuel">${head(named || "Diet mode", mine ? "The ingredients below are already swapped." : "Cook it the way you eat.")}${make}<p class="short"><a href="#settings-diet" data-act="todiet">Add my weight and height</a> to adjust the amounts too. ${mine ? back : ""}</p></section>`;
  if (!d) return `<section class="fuel">${head(named || "Diet mode", "This recipe has too few amounts to work with. Fill them in and they can be adjusted.")}${make}${needRow(n.meal)}</section>`;
  if (d.side) return `<section class="fuel">${head(named || "Not a meal on its own", "Drinks, desserts and basics keep their amounts.")}${make}${mine ? `<p class="short">${back}</p>` : ""}</section>`;
  const says = { protein: "for more protein", oil: "to save some fat", starch: "" };
  const rows = d.changes.map((c) => `<li><b>${esc(cap(c.name))}</b><span><s>${shownAmount(c.was, c.unit, r, sv)}</s> <mark>${shownAmount(c.to, c.unit, r, sv)}</mark></span><small>${says[c.why] || (c.to > c.was ? "for more energy" : "for less energy")}</small></li>`).join("");
  const used = d.lighter.some((w) => w.on), title = named ? named : d.changes.length || used || d.options.some((o) => o.on) ? "Adjusted for you" : d.short ? "Needs some protein" : "No changes needed";
  const text = mine ? "The ingredients below are already swapped, and the amounts fit you." : d.changes.length || used ? `${serves(r, sv)}. The ingredients below already have these amounts.` : d.short ? "There is little protein in this dish to increase, so add some." : "One plate fits what you need, so nothing changes.";
  return `<section class="fuel">${head(title, text)}${make}<div class="fuelcols"><div>${rows ? `<ul class="swaps">${rows}</ul>` : ""}${d.options.length ? `<h3>${d.short ? "Add a protein" : "Added protein"}</h3><div class="tags">${addTags(r, d, sv)}</div>` : ""}</div><div>${bars(d.now, n.meal)}</div></div>${lightList(r, d)}
    <p class="short">Per plate, estimated from average values. ${mine || d.changes.length || used || d.options.some((o) => o.on) ? back : ""}</p></section>`;
}

// On a recipe: what it uses that is in season now, and what is better kept for later.
function seasonLine(r) {
  if (!place()) return "";
  const { good } = fit4(r), link = ({ p }) => `<a href="#season-${p.id}">${p.name}</a>`; if (!good.length) return "";
  return `<section class="season"><p><b>In season now</b>${good.map(link).join(", ")}</p></section>`;
}
const until = (mask, m) => { while (has(mask, m + 1)) m++; return m % 12; };
const PHOTOS = [["https://commons.wikimedia.org/wiki/File:Agedashi_dofu_by_dbdbrobot_in_Boston.jpg", "dbdbrobot", "CC BY 2.0", "Agedashi tofu"], ["https://commons.wikimedia.org/wiki/File:Okonomiyaki_and_beer_by_tsc_traveler_in_Osaka.jpg", "tsc_traveler", "CC BY 2.0", "Okonomiyaki"]]; // the pictures of the onboarding that ask for a name

// Wherever there are no recipes yet: somebody to cook with. In a cookbook of one's own that means filling it together.
const withFriend = (book, cls = "link") => (book ? `<button class="${cls}" data-act="share" data-id="${esc(book)}">Cook with a friend</button>` : `<a class="${cls}" href="#settings-friends">Cook with a friend</a>`);
const blank = () => `<section class="nothing"><img src="${faceSrc()}" alt=""><h2>Your cookbook is empty</h2><button class="btn" data-act="add">${icon("plus")}Add my first recipe</button>${withFriend()}</section>`; // before the first recipe

// The landing until there is a recipe: the same page, with a link field where the search is and one place to drop the rest.
const firsts = () => `<div class="firsts ${view.met ? "" : "hello"}"><h1>Add your first recipe</h1><p class="lead1">Start building your cookbook or just upload a recipe you love.</p>
    <form class="importf wayl" data-id="" novalidate><label for="from">From a link</label><div class="search">${icon("globe")}<input id="from" type="url" inputmode="url" enterkeyhint="go" placeholder="https://" autocomplete="off"></div><button class="go" aria-label="Add this recipe"><b>Add</b>${icon("right")}</button><p class="oops" role="alert"></p></form>
    ${dropBox("", `<span class="peeks" aria-hidden="true">${door.crew(homeGround()).slice(0, 3).map((n) => `<img src="assets/me-${n}.svg" alt="">`).join("")}</span>`)}<p class="oops" id="photooops" role="alert"></p>
    <div class="more1"><button class="nt" data-act="paste">Write it myself</button>${withFriend("", "nt")}</div></div>`;

const pages = {
  soon: (h) => (/^(recipe|theirs|edit)-/.test(h) ? ghostPage() : `<div class="gh"></div>${ghosts(8)}`), // until it is there
  home() {
    if (arriving()) return `<section class="row first"><div class="gh"></div>${ghosts(6, "strip")}</section>`; if (!RECIPES.length) return "";
    const row = ([id, b]) => `<section class="row"><div class="hd"><h2>${esc(b.name)}</h2>${badge(b.with, id)}<button class="round green" data-act="fill" data-id="${esc(id)}" aria-label="Add a recipe to ${esc(b.name)}">${icon("plus")}</button><a href="#book-${esc(id)}">See all</a></div>
      ${recipesIn(b).length ? `<div class="strip">${recipesIn(b).map(card).join("")}</div>` : `<p>No recipes yet.</p>${withFriend(id)}`}</section>`;
    const now = place() ? inSeason(PRODUCE, place().country, thisMonth()).filter((x) => !x.m.year) : [], top = place() ? RECIPES.filter((r) => fit4(r).fits).sort(bySeason()).slice(0, 8) : [];
    const season = place() ? `<section class="row seas"><div class="hd"><h2>In season in ${esc(place().city || inPlace())}</h2><a href="#seasons"><span class="long">Seasonal calendar</span><span class="short1">Calendar</span></a></div><div class="tags line">${now.slice(0, 14).map(({ p }) => `<a class="veg" href="#season-${p.id}"><picture class="cut ${tint(p.id)}"><img src="assets/veg/${p.id}.webp" alt=""></picture>${p.name}</a>`).join("")}</div>${top.length ? `<div class="strip">${top.map(card).join("")}</div>` : ""}</section>`
      : `<section class="ask1 seas"><div><h2>What is in season near you?</h2></div>${placeField()}</section>`;
    const friends = friendsOf(store.state), theirs = [0, 1, 2, 3, 4, 5].flatMap((i) => friends.map((f) => f.recipes[i] && { f, r: f.recipes[i] })).filter(Boolean).slice(0, 12); // a bit of everyone
    const ours = [...RECIPES].sort(newest).slice(0, 12), latest = ours.length ? `<section class="row first"><div class="hd"><h2>Latest recipes</h2><a href="#recipes" data-act="lastadded">See all</a></div><div class="strip">${ours.map(card).join("")}</div></section>` : ""; // who you live with cooks from the same recipes
    const cooking = !theirs.length && friends.some(unread) ? `<section class="row first"><div class="hd"><h2>Latest from friends</h2></div>${ghosts(5, "strip")}</section>` : theirs.length ? `<section class="row first"><div class="hd"><h2>Latest from friends</h2><a href="#settings-friends"><span class="long">My friends</span><span class="short1">Friends</span></a></div><div class="strip">${theirs.map(theirCard).join("")}</div>${friends.some((f) => f.example) ? exampleLine(friends.find((f) => f.example)) : ""}</section>`
      : `<section class="row first"><div class="hd"><h2>Latest from friends</h2></div><div class="table"><div><h3>${friends.length ? "Nothing cooked yet" : "Who do you cook with?"}</h3><a class="btn" href="#settings-friends">${icon("plus")}Invite someone</a></div><div class="huddle guests" aria-hidden="true">${door.crew("black").map((n) => `<span><img src="assets/me-${n}.svg" alt=""></span>`).join("")}</div></div></section>`;
    return `<div class="home">${handedBox()}${latest}
      ${cooking}
      ${season}
      <section class="row first"><div class="hd"><h2>Cookbooks</h2><button class="round green" data-act="newbook" aria-label="New cookbook">${icon("plus")}</button><a href="#cookbooks">See all</a></div><div class="strip books">${shelf()}</div></section>
      <div class="addbox"><img src="assets/cocktail.svg" alt=""><button data-act="add">${icon("upload")}Add a recipe to the cookbook</button></div>
      ${openBooks().map(row).join("")}</div>`;
  },
  favourites() {
    const favs = favourites(); if (!RECIPES.length) return blank();
    return `<a class="back" href="#cookbooks">${icon("left")}Cookbooks</a>${bookHead(favs, "Favourite recipes", "")}${favs.length ? `<div class="grid">${favs.map(card).join("")}</div>` : `<div class="none"><h2>No favourites yet</h2><a class="btn" href="#cook-all">Browse recipes</a>${withFriend()}</div>`}`;
  },
  cookbooks() {
    const kind = view.shelf || "", kinds = [["", "All"], ["yours", "My cookbooks"]];
    return `<div class="pagehd"><h1>Cookbooks</h1><div class="seg" role="group" aria-label="Show">${kinds.map(([k, l]) => `<button data-act="shelf" data-k="${k}" aria-pressed="${k === kind}">${l}</button>`).join("")}</div></div><div class="grid">${shelf(kind)}<button class="new" data-act="newbook">${icon("plus")}New cookbook</button></div>`;
  },
  book(id) {
    const b = booksOf(store.state)[id], rs = recipesIn(b), ids = sharedWith(store.state, b.with);
    const acts = [`<button class="btn" data-act="fill" data-id="${esc(id)}">${icon("plus")}Add recipes</button>`, `<button class="btn light" data-act="share" data-id="${esc(id)}">${icon("users")}Share</button>`, `<button class="btn light" data-act="editbook" data-id="${esc(id)}">Rename or delete</button>`].join("");
    return `<a class="back" href="#cookbooks">${icon("left")}Cookbooks</a>${bookHead(rs, esc(b.name), `<div class="acts">${acts}</div>`, ids, id)}
      ${rs.length ? `<div class="grid">${rs.map(card).join("")}</div>` : `<div class="none"><h2>No recipes yet</h2>${withFriend(id, "btn")}</div>`}`;
  },
  // A cook's own page: who, then their cookbooks and favourite recipes.
  cook(at) {
    const p = profile(), favs = favourites(), tab = ["favourites", "books"].includes(at) ? at : "all", n = openBooks().length;
    const cooked = RECIPES.filter((r) => userOf(store.state, r).done).length;
    return `<div class="cook"><header style="--c:${GROUND[homeGround()]}"><img src="${faceSrc()}" alt=""><div><h1>${esc(p.name)}</h1><p>${count(RECIPES.length)} · ${cooked} cooked</p></div><a class="btn light" href="#settings-profile">${icon("edit")}Edit profile</a></header>
      <nav class="tabs" aria-label="${esc(p.name)}"><a href="#cook-all" ${tab === "all" ? 'aria-current="page"' : ""}>All recipes <small>${RECIPES.length}</small></a><a href="#cook-books" ${tab === "books" ? 'aria-current="page"' : ""}>Cookbooks <small>${n}</small></a><a href="#cook-favourites" ${tab === "favourites" ? 'aria-current="page"' : ""}>Favourite recipes <small>${favs.length}</small></a></nav>
      ${tab === "books" ? `<div class="grid">${shelfOf()}<button class="new" data-act="newbook">${icon("plus")}New cookbook</button></div>` : tab === "all" ? `<div class="grid">${[...RECIPES].sort((a, b) => a.title.localeCompare(b.title)).map(card).join("")}</div>` : favs.length ? `<div class="grid">${favs.map(card).join("")}</div>` : `<div class="none"><h2>No favourites yet</h2><a class="btn" href="#cook-all">Browse recipes</a>${withFriend()}</div>`}</div>`;
  },
  settings(at) {
    const s = settings(), p = profile(), d = diet(), [shape, colour] = p.me.split("-"), ground = homeGround();
    const dot = (attrs, label, bg, sel) => `<button class="dot" ${attrs} aria-label="${label}" title="${label}" aria-pressed="${sel}"><i style="background:${bg}"></i></button>`;
    const set = (k, v) => `data-act="setting" data-k="${k}" data-v="${v}"`;
    const num = (k, label, unit) => `<label class="num"><b>${label}</b><span><input class="field" id="${k}" type="number" inputmode="decimal" autocomplete="off" value="${esc(d[k] ?? "")}"><i>${unit}</i></span></label>`;
    const seg = (k, label, opts) => `<div class="ask"><b id="q-${k}">${label}</b><div class="seg" role="group" aria-labelledby="q-${k}">${opts.map(([v, l]) => `<button data-act="diet" data-k="${k}" data-v="${v}" aria-pressed="${d[k] === v}">${l}</button>`).join("")}</div></div>`;
    const tab = TABS.some(([k]) => k === at) ? at : "profile", ps = Object.entries(peopleOf(store.state)).filter(([id, p]) => isMate(id) || !(p.home && !p.joined)).sort(([a], [b]) => isMate(b) - isMate(a)), ex = friendsOf(store.state).find((f) => f.example);
    const pages = {
      profile: () => `<div class="set"><div class="look ${ground === "black" ? "dark" : ""} ${colour === ground ? "clash" : ""}" style="background:${GROUND[ground]}">${face()}</div><div>
      <section><h2><label for="name">Name</label></h2><input class="field" id="name" maxlength="40" autocomplete="off" value="${esc(p.name)}"></section>
      <section><h2>Character</h2><div class="shapes">${[...Object.keys(SHAPES), "rainbow"].map((k) => { const c = k === "rainbow" ? k : `${k}-${colour || view.colour || "purple"}`; return `<button data-act="character" data-c="${c}" aria-pressed="${shape === k}" aria-label="${SHAPES[k] || "Rainbow star"}"><img src="assets/me-${c}.svg" alt=""></button>`; }).join("")}</div>
      ${shape === "rainbow" ? "" : `<div class="dots" role="group" aria-label="Character colour">${COLOURS.map((c) => dot(`data-act="character" data-c="${shape}-${c}"`, c, INK[c], colour === c)).join("")}</div>`}</section>
      <section><h2>Landing page colour</h2><div class="dots">${Object.entries(GROUND).map(([k, c]) => dot(set("home", k), k, c, s.home === k)).join("")}${dot(set("home", "change"), "A new colour each time", "conic-gradient(var(--orange-500) 0 25%,var(--neon-purple-500) 0 50%,var(--black-500) 0 75%,var(--neon-green-500) 0)", s.home === "change")}</div></section>
      <section><h2><label for="city">City</label></h2>${placeField()}</section>${motion.asked ? `<section><h2>Movement</h2><button class="switch" role="switch" data-act="moving" aria-checked="${s.moving === true}"><i></i>Play animations</button></section>` : ""}</div></div>`,
      diet: () => `<div class="dietset" id="diet">${dietSwitch()}
      <h2>What you eat</h2>
      ${seg("eat", "Meat, fish, eggs and dairy", [["all", "Everything"], ["Vegetarian", "Vegetarian"], ["Vegan", "Vegan"]])}
      ${seg("gluten", "Gluten", [["fine", "No restrictions"], ["free", "Gluten free"]])}
      <h2>How much you need</h2><p>For adults from 18.</p>
      <div class="nums">${num("kg", "Weight", "kg")}${num("cm", "Height", "cm")}${num("age", "Age", "years")}</div>
      ${seg("body", "Sex, used to estimate energy", [["f", "Female"], ["m", "Male"], ["x", "Rather not say"]])}
      ${seg("move", "Exercise a week", [["0", "Hardly any"], ["1", "1 to 2 days"], ["2", "3 to 5 days"], ["3", "Most days"]])}
      ${seg("goal", "Goal", [["lose", "Lose slowly"], ["keep", "Stay the same"], ["gain", "Gain slowly"]])}
      ${seg("rest", "Do you eat breakfast or snacks?", [["yes", "Yes"], ["no", "No, only lunch and dinner"]])}<p id="needs" class="short" aria-live="polite">${needsBox()}</p></div>`,
      friends: () => `${homeBox()}<h2 class="fh">Friends</h2><div class="people">${ps.map(([id, p]) => { const n = booksWith(id).length; return `<div class="personrow"><a class="person" href="#friend-${esc(id)}">${avatar(p)}<span><b>${esc(p.name)}</b><small>${isMate(id) ? "Cooks at home with you" : n ? `${n} shared ${n === 1 ? "cookbook" : "cookbooks"}` : "No shared cookbooks yet"}${isMate(id) ? "" : invited(p)}</small></span>${isMate(id) ? icon("next") : ""}</a>${isMate(id) ? "" : `<button class="round dots3" data-act="frienddots" data-id="${esc(id)}" aria-label="More for ${esc(p.name)}" title="More" aria-haspopup="true" aria-expanded="false">${icon("dots")}</button>`}</div>`; }).join("")}${ex ? `<a class="person" href="#friend-${ex.id}">${avatar(ex)}<span><b>${ex.name}</b><small>Example friend, ${count(ex.recipes.length)}</small></span>${icon("next")}</a>` : ""}
      ${linkForAll()}<form class="personf" novalidate><h3><label for="person">Or invite one person</label></h3>${inviteBox()}</form><div class="showme"><button class="switch" role="switch" data-act="onlyshared" aria-checked="${settings().onlyshared === true}"><i></i>Hide recipes that aren't in a shared cookbook</button></div></div>`,
    };
    return `<div class="setpage"><h1>Settings</h1><nav class="tabs" aria-label="Settings">${TABS.map(([k, l]) => `<a href="#settings-${k}" ${k === tab ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</nav>${pages[tab]()}</div>`;
  },
  // Laid out like the search page in Figma, with the panel working like Mob's: sorting on top, then plain
  // lists with a count, where the picked ones turn black.
  recipes() {
    if (!RECIPES.length) return blank();
    const q = $("#q2").value, wide = innerWidth > 760, hits = findRecipes(RECIPES, q, view.filters, sorting() === "season" ? bySeason() : sorting() === "new" ? newest : sorting(), store.state);
    const looking = !!(q.trim() || Object.values(view.filters).some((v) => v.length)), others = looking && !on("who", MINE) ? findTheirs(store.state, q, view.filters) : [], ex = others.find((x) => x.f.example);
    const seen = others.map(theirId).join(), arrived = seen !== view.seen; view.seen = seen; // they only move in when they are new, not on every letter
    const total = (g, t) => RECIPES.filter((r) => recipeTags(r)[g]?.includes(t)).length;
    const found = (g, t) => findRecipes(RECIPES, q, { ...view.filters, [g]: [t] }).length;
    const names = { occasion: "Cooking for", theme: "In the mood for", diet: "Only show me", dish: "Make me a", level: "How hard", season: "In season", ingredient: "Made with" };
    const groups = Object.keys(names).map((g) => [g, (g === "level" ? tagsIn(g) : [...(GROUPS[g] ? tagsIn(g) : new Set(RECIPES.flatMap((r) => recipeTags(r).ingredient)))].sort((x, y) => total(g, y) - total(g, x) || x.localeCompare(y))).filter((t) => total(g, t))]).filter(([g, ts]) => ts.length > 1);
    const list = ([g, ts]) => {
      const live = ts.map((t) => [t, found(g, t)]).filter(([t, n]) => n || on(g, t)), open = view.more?.[g];
      const shown = open ? live : live.filter(([t], i) => i < 8 || on(g, t));
      return live.length ? `<section><h3>${names[g]}</h3>${shown.map(([t, n]) => `<button class="opt" data-act="tag" data-g="${g}" data-t="${esc(t)}" aria-pressed="${on(g, t)}">${esc(t)}<span>${n}</span></button>`).join("")}${live.length > 8 ? `<button class="more" data-act="more" data-g="${g}">${open ? "Show less" : `Show all ${live.length}`}</button>` : ""}</section>` : "";
    };
    const picked = Object.entries(view.filters).flatMap(([g, ts]) => ts.map((t) => tagBtn(g, t)));
    const wipe = (c) => (picked.length ? `<button class="${c}" data-act="clear" data-keep="1">Clear filters</button>` : ""); // next to the count, so it never moves away with the tags
    const ideas = ["occasion", "theme", "diet", "dish"].flatMap((g) => tagsIn(g).filter((t) => !on(g, t)).map((t) => [g, t, found(g, t)])).filter((x) => x[2] && x[2] < hits.length).sort((x, y) => y[2] - x[2]).slice(0, 8);
    const many = !hits.length && others.length ? `${others.length} from friends` : count(hits.length);
    return `<div class="results"><details class="panel" ${wide || view.panel ? "open" : ""}><summary ${wide ? 'tabindex="-1"' : ""}><span>${icon("sliders")}Filters</span></summary>
      <section class="who1"><h3>Added by</h3><button class="opt" data-act="tag" data-g="who" data-t="${MINE}" aria-pressed="${on("who", MINE)}">Only me<span>${found("who", MINE)}</span></button></section>${groups.map(list).join("")}<div class="showall">${wipe("btn light")}<button class="btn" data-act="showall">Show ${many.toLowerCase()}</button></div></details>
      <div class="found"><div class="rhead"><b role="status">${many}</b>${wipe("wipe")}${sortMenu()}</div><div class="tags line">${picked.join("")}${on("who", MINE) ? "" : tagBtn("who", MINE)}${ideas.map(([g, t]) => tagBtn(g, t)).join("")}</div>
      ${hits.length && others.length ? `<div class="own"><h2>Your recipes</h2><button class="link" data-act="totheirs">${others.length} from ${new Set(others.map((x) => x.f.id)).size > 1 ? "friends" : esc(others[0].f.name)}${icon("down")}</button></div>` : ""}${hits.length ? `<div class="grid">${hits.map(card).join("")}</div>` : others.length ? `<p class="nomine">${face()}<span>${q.trim() ? `No “${esc(q.trim())}” in your own recipes.` : "Nothing in your own recipes with these tags."}</span></p>` : `<div class="none"><img src="${faceSrc()}" alt="" width="122"><h2>Nothing matches</h2><button class="btn" data-act="clear">Clear search</button></div>`}
      ${others.length ? `<section class="theirs ${arrived ? "in" : ""}" aria-labelledby="theirs"><h2 id="theirs" tabindex="-1">From your friends</h2><div class="grid">${others.map(theirCard).join("")}</div>${ex ? exampleLine(ex.f) : ""}</section>` : ""}
      <div class="addbox"><button data-act="add">${icon("upload")}Add a recipe to the cookbook</button></div></div></div>`;
  },
  recipe(id) {
    const r = recipe(id), u = userOf(store.state, r), notes = notesOf(r, u), n = view.serves[id] || r.serves;
    const listed = inList(id), others = Object.keys(GROUPS).filter((g) => g !== "theme").flatMap((g) => (r.tags[g] || []).map((t) => [g, t])), mins = (n) => n < 90 ? `${n} mins` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60}` : ""}`;
    const facts = [...(minutes(r) == null ? [] : [[mins(+r.prep || 0), "to prepare"], ...(r.cook ? [[mins(+r.cook), "to cook"]] : [])]), ...(empty(r) ? [] : [[n, n === 1 ? "serving" : "servings"]])];
    const planned = plannedFor(id), L = tongueOf(r);
    return `<article class="recipe"><div class="topline"><a class="back" href="#home" data-act="back">${icon("left")}Back</a></div>
      <div class="lead"><div>${r.tags.theme.length ? `<div class="cats">${r.tags.theme.map(cat).join("")}</div>` : ""}<h1>${esc(L.t(r.title))}</h1>
      <p class="by2"><a class="whom" href="${whose(r.of).href}" title="${r.of ? `Added by ${esc(whose(r.of).name)}` : `${esc(profile().name)}'s cookbooks and favourites`}">${whose(r.of).img}<b>${esc(whose(r.of).name)}</b></a><span>from ${site(r)}</span></p>${r.intro ? `<p class="intro">${esc(L.t(r.intro))}</p>` : ""}
      <ul class="facts">${facts.map(([b, l]) => `<li><b>${b}</b>${l}</li>`).join("")}<li><a href="#recipe-${id}" data-act="tonotes"><b>${notes.length}</b>${notes.length === 1 ? "note" : "notes"}</a></li></ul>
      <div class="ias" role="group" aria-label="Recipe actions">${[
        ["plan", planned.length ? "calcheck" : "calendar", planned.length === 1 ? `Planned ${dayName(planned[0].day, { weekday: "short" })} ${planned[0].meal.toLowerCase()}` : planned.length ? `Planned ${planned.length} times` : "Plan this week", `aria-pressed="${!!planned.length}"`, planned.length ? "full" : "main"],
        ...(r.ingredients.length ? [["tolist", listed ? "check" : "cart", listed ? "Added to list" : "Add to list", `data-swap="1" aria-pressed="${listed}"`, listed ? "full" : ""]] : []),
        ["save", "bookmark", isSaved(id) ? "Saved" : "Save", isSaved(id) ? 'aria-haspopup="dialog"' : "", isSaved(id) ? "full fillic" : ""],
        ["done", "pot", u.done ? "Cooked" : "Mark as cooked", `aria-pressed="${!!u.done}"`, u.done ? "full" : ""],
        ["edit", "edit", "Edit", "", ""],
      ].map(([act, ic, label, more, cls]) => `<button class="ia ${cls} ${view.opened === act ? "open" : ""}" data-act="${act}" data-id="${id}" ${more}>${icon(ic)}<span><b>${label}</b></span></button>`).join("")}${dots3(id)}</div>
      <div class="rate"><span>${u.rating ? "Your rating" : "Rate it"}</span><div class="stars" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map((k) => `<button class="${k <= (u.rating || 0) ? "full" : ""}" data-act="rate" data-id="${id}" data-k="${k}" aria-label="${k} out of 5" aria-pressed="${k === u.rating}">${icon("star")}</button>`).join("")}</div>${(ratedBy[id] || []).map((x) => `<span class="also">${whose(x.uid).img}${esc(whose(x.uid).name)} <b>★ ${x.rating}</b></span>`).join("")}${empty(r) ? "" : dietSwitch()}</div>
      ${others.length ? `<div class="kind">${others.map(([g, t]) => `<button class="tag" ${paint(dress(g, t))} data-act="find" data-g="${g}" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}</div>
      ${film(r) || shot1(r)}</div>
      ${empty(r) && notes.some((x) => x.step == null) ? `<section class="whole" aria-label="Notes on the whole recipe">${notes.filter((x) => x.step == null).map(pin).join("")}</section>` : ""}
      ${unsureBox(id)}${seasonLine(r)}${dietBox(r)}${L.bar(id)}
      ${empty(r) ? ((w) => `<section class="todo ${w[3] ? "busy" : ""}" ${w[3] ? 'aria-live="polite"' : ""}>${face()}<div><h2>${w[0]}</h2><p>${w[1]}</p>${w[2]}</div></section>`)(waiting(r)) : `<div class="cols" ${L.attrs}><section><h2>${esc(L.t("Ingredients"))}</h2><div class="serves"><button data-act="serve" data-id="${id}" data-d="-1" ${n < 2 ? "disabled" : ""} aria-label="Fewer servings">${icon("minus")}</button><b>${serves(r, n)}</b><button data-act="serve" data-id="${id}" data-d="1" ${n > 19 ? "disabled" : ""} aria-label="More servings">${icon("plus")}</button></div><ul class="ings">${scale(asCooked(r), n).map((i) => `<li class="${i.was != null || i.added || i.light ? "chg" : ""} ${L.cls}">${ingLine(L.ing(i))}${i.instead ? ` <s>${esc(i.instead)}</s>` : i.was != null ? ` <s>${shownAmount(i.was, i.unit, r, n)}</s>` : i.added ? " <em>Added</em>" : ""}</li>`).join("")}</ul></section>
      <section><h2>${esc(L.t("Directions"))}</h2>${((on) => on.length ? `<div class="lighthow"><h3>With your changes</h3><ul>${on.map((w) => `<li><b>${esc(cap(w.title))}.</b> ${esc(w.how)}</li>`).join("")}</ul></div>` : "")(tipsOf(r))}${notes.some((x) => x.step == null) ? `<div class="whole" role="group" aria-label="Notes on the whole recipe">${notes.filter((x) => x.step == null).map((x) => pin({ ...x, text: L.t(x.text) })).join("")}</div>` : ""}<ol class="steps">${r.steps.map((s, i) => `<li id="step-${i + 1}" class="${L.cls}"><b>${i + 1}</b><div>${esc(L.t(s))}${notes.filter((x) => x.step === i).map((x) => pin({ ...x, text: L.t(x.text) })).join("")}<div><button class="addnote" data-act="note" data-id="${id}" data-step="${i}" aria-label="Add a note to step ${i + 1}">${icon("plus")}Note</button></div></div></li>`).join("")}</ol>${r.link || r.from ? `<p class="short">${r.got || r.made ? `From ${r.from || site(r)}` : r.changed ? `Changed by you. Original from ${r.from || site(r)}` : r.from ? `From ${r.from}` : `This is a short version of the recipe on ${site(r)}`}.${fetching.id === id ? " The full recipe is on its way." : ""}</p>` : ""}</section></div>`}
      <section class="notes"><h2>Notes</h2>${notes.length ? `<ul class="talk">${notes.map((x) => `<li><a href="${writer(x).href}" aria-label="${esc(writer(x).name)}">${writer(x).img}</a><div><small><a href="${writer(x).href}"><b>${esc(writer(x).name)}</b></a>${x.at ? ` · ${new Date(x.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""} · ${x.step == null ? "Whole recipe" : `<a href="#recipe-${id}" data-act="tostep" data-step="${+x.step + 1}">Step ${+x.step + 1}</a>`}</small><p>${esc(x.text)}</p></div>${x.by && x.by !== "me" ? "" : `<button class="round clear" data-act="note" data-id="${id}" data-note="${esc(x.id)}" aria-label="Edit note">${icon("edit")}</button>`}</li>`).join("")}</ul>` : ""}
      <form class="write" data-id="${id}">${face()}<div><textarea id="note" data-id="${id}" aria-label="Write a note" placeholder="What would you change next time?">${esc(draft.get(id).text)}</textarea><div class="wrow">${empty(r) ? '<div hidden id="where" data-v=""></div>' : where(r, "where", draft.get(id).step)}<button class="btn">${noteWord(draft.get(id).text)}</button></div></div></form></section></article>`;
  },
  edit(id) {
    const r = recipe(id), f = view.typed?.[id] || formOf(r);
    const line = (k, label, extra = "") => `<label class="fill"><b>${label}</b><input class="field" name="${k}" autocomplete="off" value="${esc(f[k])}" ${extra}></label>`;
    const mins = (k, label) => `<label class="num"><span><input class="field" name="${k}" type="number" inputmode="numeric" min="0" max="5000" autocomplete="off" value="${esc(f[k])}"><i>min</i></span><small>${label}</small></label>`;
    const box = (k, label, hint, rows) => `<label class="fill"><b>${label}</b><textarea name="${k}" placeholder="${hint}" rows="${Math.max(rows, Math.min(24, f[k].split("\n").length + 2))}">${esc(f[k])}</textarea></label>`;
    return `<article class="recipe"><a class="back" href="#recipe-${id}" data-act="cancel" data-id="${id}">${icon("left")}Back to the recipe</a><form class="editf" data-id="${id}"><h1>Edit recipe</h1>
      ${line("title", "Title", 'required maxlength="120"')}${photoField(id)}${line("intro", "Short description", 'maxlength="300"')}${isGuest(id) ? "" : tagField(id)}
      <div class="nums">${line("serves", "Servings", 'type="number" inputmode="numeric" min="1" max="50"')}<div class="fill timed" role="group" aria-label="Time"><b>Time</b>${mins("prep", "Prep")}${mins("cook", "Cooking")}</div></div>
      ${box("ingredients", "Ingredients", "200 g tofu, in cubes&#10;1 leek", 8)}${box("steps", "Steps", "Boil the water.&#10;Add the tofu.", 8)}
      ${line("link", "Link to the original", 'type="url" placeholder="https://"')}
      <div class="bar"><button class="btn">Save</button><button type="button" class="btn light" data-act="cancel" data-id="${id}">Cancel</button>${r.changed && !r.made ? `<button type="button" class="wipe" data-act="restore" data-id="${id}">Restore original</button>` : ""}${isGuest(id) ? "" : `<button type="button" class="wipe danger" data-act="bin" data-id="${id}">Delete recipe</button>`}</div></form></article>`;
  },
  // From the Seasons file in Figma: the month in the country, All / Fruits / Vegetables, then a card for each crop.
  seasons() {
    if (!place()) return `<div class="none"><img src="${faceSrc()}" alt="" width="122"><h1>Seasonal calendar</h1><p>Where do you live?</p>${placeField()}</div>`;
    const month = view.month ?? thisMonth(), kinds = [["", "All"], ["f", "Fruits"], ["v", "Vegetables"]], kind = view.kind || "";
    const all = inSeason(PRODUCE, place().country, month).filter((x) => !kind || (x.p.kind === "f") === (kind === "f")), now = all.filter((x) => !x.m.year), always = all.filter((x) => x.m.year);
    const tile = ({ p, m, first, last }) => { const n = recipesWith(p).length; return `<a class="crop" href="#season-${p.id}"><picture class="cut ${tint(p.id)}"><img src="assets/veg/${p.id}.webp" alt="" loading="lazy"></picture><b>${p.name}</b><span>${m.year ? "All year" : first && last ? "Only this month" : first ? "Just in" : last ? "Last weeks" : `Until ${MONTHS[until(m.mask, month)]}`}</span>${n ? `<i title="${count(n)}">${n}</i>` : ""}</a>`; }, card2 = (x) => { const has2 = isListed(x.p.name); return `<div class="cropbox">${tile(x)}<button data-act="crop" data-n="${x.p.name}" aria-pressed="${has2}" aria-label="${has2 ? `${x.p.name}, on my shopping list` : `Add ${x.p.name} to my shopping list`}">${icon(has2 ? "check" : "plus")}</button></div>`; };
    return `<div class="cal"><h1>${MONTHS[month]} <button data-act="where" title="Change my city">in ${esc(inPlace())}</button></h1>
      <div class="months" role="group" aria-label="Month">${MONTHS.map((m, i) => `<button data-act="month" data-m="${i}" aria-label="${m}" aria-pressed="${i === month}" ${i === thisMonth() ? 'class="now"' : ""}>${m.slice(0, 3)}</button>`).join("")}</div>
      <div class="tags kinds" role="group" aria-label="Show">${kinds.map(([k, l]) => `<button class="tag ${k === kind ? "on" : ""}" data-act="kind" data-k="${k}" aria-pressed="${k === kind}">${l}</button>`).join("")}</div>
      ${now.length ? `<div class="crops">${now.map(card2).join("")}</div>` : `<p class="none">No short-season produce this month.</p>`}
      ${always.length ? `<h2>Around all year</h2><div class="crops">${always.map(card2).join("")}</div>` : ""}</div>`;
  },
  contact: () => `<div class="reach"><h1>Contact</h1><p>Hi, I'm ${MAKER} and I made Cook Book.</p><div><button class="btn" data-act="writeme">${icon("mail")}Contact me</button><a class="btn light" href="${esc(CONTACT)}" target="_blank" rel="noopener">Check my other apps</a></div></div>`,
  // Everything that asks for a name, in one place. The licences allow that.
  credits() {
    const out = (url, words) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(words)}</a>`, row = (what, who) => `<li><span>${what}</span><span>${who}</span></li>`, by4 = out("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0"), by2 = out("https://creativecommons.org/licenses/by/2.0/", "CC BY 2.0");
    return `<div class="about credits"><h1>Credits</h1>
      <section><h2>Data</h2><ul>${row("Seasons and tips, shortened", `${out("https://github.com/NunzioLangiulli/peak-season-database", "Peak Season Database")} by Nunzio Langiulli, ${by4}, with data from ${out("https://www.eufic.org/en/explore-seasonal-fruit-and-vegetables-in-europe", "EUFIC")}`)}${row("Towns", `${out("https://www.geonames.org", "GeoNames")}, ${by4}`)}</ul></section>
      <section><h2>Introduction photos, cropped</h2><ul>${PHOTOS.map(([url, by, , what]) => row(what, `${out(url, by)}, ${by2}`)).join("")}</ul></section>
      <section><h2>Fruit and vegetable photos, cut out from their background</h2><ul>${[...PRODUCE].sort((a, b) => a.name.localeCompare(b.name)).map((p) => row(esc(p.name), `${out(p.photo[2], p.photo[0].replace(/ ?[/,] Pixabay$/, ""))}, ${esc(p.photo[1])}`)).join("")}</ul></section>
      <section><h2>Made with</h2><ul>${row("Letters", `${out("https://fonts.google.com/specimen/Baloo+Bhaijaan+2", "Baloo Bhaijaan 2")}, Open Font License`)}${row("Icons", `${out("https://feathericons.com", "Feather")}, MIT`)}${row("Reading printed recipes", `${out("https://github.com/naptha/tesseract.js", "Tesseract.js")}, Apache 2.0`)}</ul></section></div>`;
  },
  season(id) {
    const p = crop(id), m = place() && monthsOf(p, place().country), rs = recipesWith(p).sort(bySeason()), now = m && !m.year && has(m.mask, thisMonth()), name = p.name.toLowerCase();
    return `<div class="cal one"><a class="back" href="#seasons" data-act="back">${icon("left")}Seasonal calendar</a><div class="lead"><div class="shot"><picture class="cut ${tint(p.id)}"><img src="assets/veg/${p.id}.webp" alt=""></picture>${m ? `<b>${m.year ? "All year" : monthRange(m.mask, true)}</b>` : ""}</div><div><h1>${p.name}</h1>
      ${m ? `<p class="intro">${m.year ? `Around all year in ${esc(inPlace())}.` : `${now ? "In season now" : "Not in season now"} in ${esc(inPlace())}.`}${m.glass ? " Outside these months it is mostly grown in greenhouses." : ""}${m.own ? "" : ` There are no figures for ${esc(inPlace())}, so these are the months for its climate.`}</p><ol class="yr" aria-hidden="true">${MONTHS.map((x, i) => `<li class="${has(m.mask, i) ? "in" : ""} ${i === thisMonth() ? "now" : ""}">${x[0]}</li>`).join("")}</ol>` : `<p class="intro">${place() ? `I have no season for this in ${esc(inPlace())}.` : '<a href="#seasons">Set my city</a> to see its months.'}</p>`}
      <div class="find2"><button class="btn" data-act="crop" data-n="${p.name}" aria-pressed="${isListed(p.name)}">${icon(isListed(p.name) ? "check" : "cart")}${isListed(p.name) ? "On my shopping list" : "Add to shopping list"}</button>${rs.length ? `<a class="btn light" href="#season-${p.id}" data-act="torecipes">${icon("pot")}My recipes with ${esc(name)}</a>` : ""}<a class="btn light" href="#recipes" data-act="seasonal">${icon("sun")}My seasonal recipes</a></div>
      <details open><summary>Taste${icon("next")}</summary><p>${esc(p.taste)}</p></details><details open><summary>How to choose${icon("next")}</summary><p>${esc(p.pick)}</p></details><details open><summary>Preservation${icon("next")}</summary><p>${esc(p.keep)}</p></details></div></div>
      ${rs.length ? `<h2 id="with">Your recipes with ${esc(name)}</h2><div class="grid">${rs.map(card).join("")}</div>` : ""}</div>`;
  },
  // Laid out like the grocery list Alice sent: the recipes on top, then every item by aisle with a box to tick.
  list() {
    const all = shoppingList(store.state, cooking()), rs = onList(store.state, RECIPES), todo = all.filter((l) => !l.is), got = all.filter((l) => l.is), mode = view.by || "aisle", ids = atHome.mates.map((m) => matePid(m.id));
    const line = (l, parts) => { const amount = parts ? addAmounts(parts) : l.amount; return `<li class="${l.is ? "got" : ""}"><label><input type="checkbox" data-tick="${esc(l.key)}" ${l.is ? "checked" : ""}><span class="thing">${l.photo ? `<picture class="cut ${tint(l.photo)}"><img src="assets/veg/${l.photo}.webp" alt=""></picture>` : `<i aria-hidden="true">${l.emoji}</i>`}</span><span><b>${esc(l.name)}</b>${amount ? `<small>${esc(amount)}</small>` : ""}</span></label><button data-act="unlist" data-k="${esc(l.key)}" aria-label="Remove ${esc(l.name)}">${icon("x")}</button></li>`; };
    const groups = mode === "aisle" ? ORDER.map((a) => [a, todo.filter((l) => l.aisle === a).map((l) => line(l))]) : [["Added by hand", todo.filter((l) => l.from.includes("")).map((l) => line(l, l.parts.filter((p) => !p.from)))], ...rs.map(({ r }) => [esc(r.title), todo.filter((l) => l.from.includes(r.id)).map((l) => line(l, l.parts.filter((p) => p.from === r.id)))])];
    return `<div class="shop"><div class="pagehd"><h1>Shopping list</h1>${ids.length ? badge(ids) : ""}${homely() && !all.length ? "" : `<button class="round dots3" data-act="listdots" aria-label="More" title="More" aria-haspopup="true" aria-expanded="false">${icon("dots")}</button>`}<div class="end">${homely() ? "" : `<button class="round" data-act="sharelist" aria-label="Share the list" title="Share the list">${icon("users")}</button>`}${all.length ? `<button class="round" data-act="copylist" aria-label="Copy as text" title="Copy as text">${icon("copy")}</button><button class="round" data-act="wipelist" aria-label="Empty the list" title="Empty the list">${icon("trash")}</button>` : ""}</div></div>
      <section class="from"><h2>Recipes <span>${rs.length}</span></h2><div class="strip2">${rs.map(({ r, serves: n }) => `<div class="mini">${pic(r)}<span><a href="#recipe-${r.id}">${esc(r.title)}</a><small>${serves(r, n)}</small></span><button data-act="offlist" data-id="${r.id}" aria-label="Take ${esc(r.title)} off the list">${icon("x")}</button></div>`).join("")}<button class="mini add" data-act="picklist">${icon("plus")}<span>Add a recipe</span></button></div></section>
      <form class="itemf"><input class="field" id="item" maxlength="120" autocomplete="off" aria-label="Add an ingredient" placeholder="Add an ingredient"><button class="round plus" aria-label="Add">${icon("plus")}</button></form>
      ${all.length ? `<div class="count"><p>${todo.length ? `${todo.length} ${todo.length === 1 ? "item" : "items"}` : "All done"}</p><div class="seg" role="group" aria-label="Group by">${[["aisle", "By aisle"], ["recipe", "By recipe"]].map(([k, l]) => `<button data-act="by" data-k="${k}" aria-pressed="${k === mode}">${l}</button>`).join("")}</div></div>
      ${groups.filter(([, ls]) => ls.length).map(([name, ls]) => `<section><h2>${name}</h2><ul>${ls.join("")}</ul></section>`).join("")}
      ${got.length ? `<section class="basket"><h2>In the basket</h2><ul>${got.map((l) => line(l)).join("")}</ul></section>` : ""}` : `<div class="none"><img src="${faceSrc()}" alt="" width="122"><h2>Your list is empty</h2></div>`}</div>`;
  },
  friend(at) { const [id, tab] = at.split("/"); return friendPage(id, tab); },
  shelf(at) { // one of their cookbooks
    const [id, book] = at.split("/"), p = cookOf(id), b = onShelf(p).books.find((x) => x.id === book), xs = theirPicks(p, b.recipes);
    return `<a class="back" href="#friend-${esc(id)}/books">${icon("left")}${esc(p.name)}</a><div class="bookhd">${cover(xs.map((x) => x.r))}<div><h1>${esc(b.name)}</h1><p class="by2">${toFriend(p, "whom", `<b>${esc(p.name)}</b>`)}<span>${count(xs.length)}</span></p></div></div>${xs.length ? `<div class="grid">${xs.map(pickCard).join("")}</div>` : `<div class="none"><h2>No recipes yet</h2></div>`}`;
  },
  // A friend's recipe is for reading. Everything else starts once it is added to your own.
  // One recipe behind a link. Whoever has an account can keep it, and anybody else can read it and sign up.
  see(id) {
    const f = passed[passKey(id)]; if (f) return pages.theirs(`${f.id}.${f.recipes[0].id}`); void lookIn(id);
    return lost.has(id) ? `<div class="none"><img src="assets/me-round-orange.svg" alt="" width="122"><h2>${lost.get(id) === "gone" ? "This recipe isn't shared any more" : "The recipe can't be reached"}</h2>${lost.get(id) === "gone" ? "" : `<button class="btn" data-act="lookagain" data-id="${esc(id)}">Try again</button>`}</div>` : ghostPage();
  },
  theirs(id) {
    const out = !signedIn(), x = friendRecipe(store.state, id), { f, r } = x, mine = myCopy(store.state, f, r), key = `theirs-${id}`, n = view.serves[key] || r.serves, mins = minutes(r), L = tongueOf(r), said = r.said || [], says = (n) => `<div class="pin">${avatar(f, "")}<span><span class="nt">${esc(L.t(n.text))}</span></span></div>`;
    const facts = [...(mins == null ? [] : [[`${r.prep || 0} mins`, "to prepare"], ...(r.cook ? [[`${r.cook} mins`, "to cook"]] : [])]), [n, n === 1 ? "serving" : "servings"]];
    return `<article class="recipe">${out ? "" : `<div class="topline"><a class="back" href="${f.link ? "#home" : `#friend-${esc(f.id)}`}" data-act="back">${icon("left")}Back</a></div>`}
      <div class="lead"><div>${r.tags.theme.length ? `<div class="cats">${r.tags.theme.map(cat).join("")}</div>` : ""}<h1>${esc(L.t(r.title))}</h1>
      <p class="by2">${toFriend(f, "whom", `<b>${esc(f.name)}</b>`)}${f.example ? "<span>Example</span>" : r.link ? `<span>from ${site(r)}</span>` : ""}</p>${r.intro ? `<p class="intro">${esc(L.t(r.intro))}</p>` : ""}
      <ul class="facts">${facts.map(([b, l]) => `<li><b>${b}</b>${l}</li>`).join("")}${said.length ? `<li><a href="#theirs-${esc(id)}" data-act="totheirnotes"><b>${said.length}</b>${said.length === 1 ? "note" : "notes"}</a></li>` : ""}</ul>
      <div class="keep"><button class="btn ${mine ? "full" : ""}" data-act="keep" data-id="${esc(id)}">${icon(mine ? "check" : "bookmark")}<span>${mine ? "Open my copy" : "Save to a cookbook"}</span></button>${mine ? `<button class="round" data-act="savein" data-id="${esc(mine)}" aria-label="Choose cookbooks" title="Choose cookbooks">${icon("bookmark")}</button>` : ""}${guestRecipe(r.id)?.f.id === f.id && isGuest(r.id) ? `<a class="btn light" href="#edit-${esc(r.id)}">${icon("edit")}Edit</a>` : ""}${out || !(mayShare(key) || !empty(r) && (mayPrint(key) || helped)) ? "" : dots3(key)}</div>
      ${r.stars ? `<div class="rate"><span>${esc(f.name)}'s rating</span><div class="stars still" role="img" aria-label="${r.stars} out of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= r.stars ? "full" : ""}">${icon("star")}</i>`).join("")}</div></div>` : ""}
      <div class="kind">${["occasion", "diet", "dish", "level", "season"].flatMap((g) => r.tags[g].map((t) => out ? `<span class="tag" ${paint(dress(g, t))}>${esc(t)}</span>` : `<button class="tag" ${paint(dress(g, t))} data-act="find" data-g="${g}" data-t="${esc(t)}">${esc(t)}</button>`)).join("")}</div></div>${film(r) || pic(r)}</div>
      ${L.bar(key)}<div class="cols" ${L.attrs}><section><h2>${esc(L.t("Ingredients"))}</h2><div class="serves"><button data-act="serve" data-id="${esc(key)}" data-d="-1" ${n < 2 ? "disabled" : ""} aria-label="Fewer servings">${icon("minus")}</button><b>${serves(r, n)}</b><button data-act="serve" data-id="${esc(key)}" data-d="1" ${n > 19 ? "disabled" : ""} aria-label="More servings">${icon("plus")}</button></div><ul class="ings">${scale(r, n).map((i) => `<li class="${L.cls}">${ingLine(L.ing(i))}</li>`).join("")}</ul></section>
      <section><h2>${esc(L.t("Directions"))}</h2>${said.some((x) => x.step == null) ? `<div class="whole" role="group" aria-label="Notes on the whole recipe">${said.filter((x) => x.step == null).map(says).join("")}</div>` : ""}<ol class="steps">${r.steps.map((s, i) => `<li class="${L.cls}"><b>${i + 1}</b><div>${esc(L.t(s))}${said.filter((x) => x.step === i).map(says).join("")}</div></li>`).join("")}</ol></section></div>
      ${said.length ? `<section class="notes"><h2>Notes</h2><ul class="talk">${said.map((x) => `<li>${avatar(f)}<div><small><b>${esc(f.name)}</b>${x.at ? ` · ${new Date(x.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""} · ${x.step == null ? "Whole recipe" : `Step ${+x.step + 1}`}</small><p>${esc(L.t(x.text))}</p></div></li>`).join("")}</ul></section>` : ""}</article>${out ? `<section class="joinin"><div><h2>Keep this one and start your own cookbook</h2><div class="again2"><a class="btn" href="#signup">Sign up</a><a class="link" href="#login">Log in</a></div></div><div class="gang" aria-hidden="true">${["side-lime", "tall-purple", "round-orange", "small-rose"].map((n) => `<img src="assets/me-${n}.svg" alt="">`).join("")}</div></section>` : ""}`;
  },
  // Phone: a list of the week by day. Wider screens: a calendar with one row for lunch and one for dinner.
  planner() {
    const days = weekDays(new Date(), view.week), today = dayKey(new Date()), n = dieting(), f = (d, o) => d.toLocaleDateString("en-GB", o), long = (d) => f(d, { weekday: "long" }), month = days[3].getMonth();
    const meal = (x, d, m, i) => {
      const r = recipe(x.id), k = dayKey(d); return r ? `<div class="meal" draggable="true" data-day="${k}" data-meal="${m}" data-i="${i}"><a href="#recipe-${r.id}" draggable="false">${pic(r)}<span><b>${esc(r.title)}</b><span><i class="when ${m}">${m}</i><small>${serves(r, +x.serves)}</small></span></span></a><button data-act="meal" data-day="${k}" data-meal="${m}" data-i="${i}" aria-label="Move or remove ${esc(r.title)}">${icon("more")}</button></div>` : "";
    };
    const fuel = (day, m) => {
      const xs = store.state.plan[day]?.[m] || [], rs = xs.map((x) => recipe(x.id)).filter(Boolean); const ways = [...new Set(rs.flatMap((r) => adapted(r)?.can || []))], way = ways.length ? `<p class="done"><b>Cooked ${esc(ways.map((k) => k.toLowerCase()).join(" and "))}</b></p>` : ""; if (!n || !rs.length) return way && `<div class="sum">${way}</div>`;
      const known = rs.map(asCooked).filter((r) => servingOf(r)), have = known.reduce((s, r) => { const v = r.nutrition?.protein != null ? r.nutrition : servingOf(r); return { kcal: s.kcal + v.kcal, protein: s.protein + v.protein }; }, { kcal: 0, protein: 0 });
      const d = rs.length === 1 && cooked(rs[0]), sv = +xs[0].serves || 2, first = d && d.options.find((o) => !o.on), done = d ? [...d.changes.map((c) => `${shownAmount(c.to, c.unit, rs[0], sv)} ${c.name}`), ...d.options.filter((o) => o.on).map((o) => `+ ${shownAmount(o.qty, o.unit, rs[0], sv)} ${o.name.toLowerCase()}`)] : [];
      return `<div class="sum">${way}${known.length ? bars(have, n.meal) : ""}${done.length ? `<p class="done"><b>Adjusted</b> ${esc(done.join(", "))}</p>` : ""}${d && d.short && first ? `<button class="tag mini1" data-act="addfood" data-id="${rs[0].id}" data-n="${esc(first.name)}" title="Add protein to this meal">${shownAmount(first.qty, first.unit, rs[0], sv)} ${esc(first.name.toLowerCase())}${icon("plus")}</button>` : ""}${known.length < rs.length ? `<p>${known.length ? "Without the dishes that have no amounts yet" : "No amounts filled in yet"}</p>` : ""}</div>`;
    };
    const name = { 0: "This week", 1: "Next week", "-1": "Last week" }[view.week] || "Week", range = `${f(days[0], days[0].getMonth() === days[6].getMonth() ? { day: "numeric" } : { day: "numeric", month: "short" })} to ${f(days[6], { day: "numeric", month: "short", year: "numeric" })}`;
    const planned = (k) => MEALS.some((m) => store.state.plan[k]?.[m]?.length);
    return `<div class="plan"><header><h1>Week planner</h1>
      <div class="wknav"><button class="round clear" data-act="week" data-d="-1" aria-label="Previous week">${icon("prev")}</button><p><b>${name}</b> <span>${range}</span></p><button class="round clear" data-act="week" data-d="1" aria-label="Next week">${icon("next")}</button></div>
      <button class="btn light wklist" data-act="weeklist" aria-label="Add the week to my shopping list">${icon("cart")}<span>Add week to list</span></button></header>
      <div class="dietbar ${diet().on ? "" : "off"}">${dietSwitch()}${n ? `${needRow(n.meal)}<a href="#settings-diet" data-act="todiet">Change</a>` : diet().on ? `<a href="#settings-diet">Change</a>` : ""}${view.week ? '<button class="link" data-act="week" data-d="0">Back to this week</button>' : ""}</div>
      <div class="week"><div class="rows" aria-hidden="true">${MEALS.map((m) => `<i class="when ${m}">${m}</i>`).join("")}</div>${days.map((d) => { const k = dayKey(d); return `<section class="day ${k === today ? "now" : ""} ${k < today ? "past" : ""}"><h3><span class="dw">${f(d, { weekday: "short" })}</span><span class="dl">${long(d)}</span> <span class="dn">${d.getDate()}</span>${k === today ? '<em>Today</em>' : ""}<button data-act="pick" data-day="${k}" aria-label="Plan something on ${long(d)}">${icon("plus")}</button></h3>${planned(k) ? "" : '<p class="nil">Nothing planned</p>'}${MEALS.map((m) => { const xs = store.state.plan[k]?.[m] || []; return `<div class="slot ${xs.length ? "" : "free"}" data-day="${k}" data-meal="${m}">${xs.map((x, i) => meal(x, d, m, i)).join("")}${fuel(k, m)}<button class="put" data-act="pick" data-day="${k}" data-meal="${m}" aria-label="Add a recipe to ${long(d)} ${m.toLowerCase()}">${icon("plus")}</button></div>`; }).join("")}</section>`; }).join("")}</div>
      <section class="ideas" ${RECIPES.length ? "" : "hidden"}><h2>Drag onto a day</h2><div class="tray">${[...RECIPES].sort(bySeason(month)).map((r) => `<a class="mini" draggable="true" data-id="${r.id}" href="#recipe-${r.id}">${pic(r)}<span>${esc(r.title)}${fresh(r, month)}</span></a>`).join("")}</div></section></div>`;
  },
};

const passKey = (id) => `l${id.replace(/-/g, "")}`, lost = new Map(), looking = new Set(); // lost: links that lead nowhere, with why
async function lookIn(id) {
  if (looking.has(id) || lost.has(id) || signedIn() && !store.ready) return; looking.add(id);
  let x = null, why = "gone"; try { x = await account.recipe(id); } catch { why = "later"; } looking.delete(id);
  if (x) { const key = passKey(id); passed[key] = { id: key, name: x.name, face: x.face, link: id, recipes: [x.r] }; } else lost.set(id, why);
  if (route()[0] !== "see" || route()[1] !== id) return; if (x?.mine && signedIn() && recipe(x.r.id)) return location.replace(`#recipe-${x.r.id}`);
  render(); keepIt(id);
}
// Whoever pressed Save before they had an account doesn't have to press it again.
function keepIt(id) {
  const f = passed[passKey(id)]; if (!f || !signedIn() || !store.ready || kept("keepit") !== id) return; kept("keepit", "");
  if (!myCopy(store.state, f, f.recipes[0])) acts.keep({ id: `${f.id}.${f.recipes[0].id}` });
}
// Everything but the landing, the introduction and the forms needs somebody signed in. Null means not known yet.
// Whoever has things saved from before there was a log out counts as signed in.
function signedIn() {
  if (!store.ready) return { in: true, out: false }[kept("session")] ?? null;
  return store.state.app.session?.in ?? Object.values(store.state).some((part) => Object.keys(part).length > 0);
}
function route() {
  if (location.hash.startsWith("#see-") && cloud.on && signedIn() !== null) return ["see", location.hash.slice(5)];
  if (arriving() && signedIn() && !/^#?(home)?$/.test(location.hash) && !location.hash.startsWith("#join-")) return ["soon", location.hash.slice(1)];
  const h = location.hash.slice(1);
  if (h === "contact" || h === "credits") return [h]; // open to anybody
  if (signedIn() === false) return [door.is(h) ? h : "start"];
  if (h.startsWith("recipe-") && recipe(h.slice(7))) return ["recipe", h.slice(7)];
  if (h.startsWith("edit-") && recipe(h.slice(5))) return ["edit", h.slice(5)];
  if (h.startsWith("book-") && Object.hasOwn(booksOf(store.state), h.slice(5))) return ["book", h.slice(5)];
  if (h.startsWith("book-")) return ["cookbooks"];
  if (/^(friend|shelf)-/.test(h)) { const [, k, id, at = ""] = /^(friend|shelf)-([^/]*)\/?(.*)$/.exec(h), p = (isMate(id) || friendsOf(store.state).some((f) => f.id === id)) && cookOf(id); if (p) return k === "friend" ? ["friend", `${id}/${at}`] : onShelf(p)?.books?.some((b) => b.id === at) ? ["shelf", `${id}/${at}`] : ["friend", `${id}/books`]; }
  if (h.startsWith("friend-")) return ["settings", "friends"];
  if (h.startsWith("theirs-")) return friendRecipe(store.state, h.slice(7)) ? ["theirs", h.slice(7)] : friendsOf(store.state).some((f) => f.id === h.slice(7).split(".")[0] && unread(f)) ? ["soon", h] : ["recipes"];
  if (/^cook(-|$)/.test(h)) return ["cook", h.slice(5) || "all"];
  if (/^settings(-|$)/.test(h)) return ["settings", h.slice(9) || "profile"];
  if (["profile", "friends"].includes(h)) return ["settings", h]; // addresses from before the tabs
  if (h.startsWith("season-") && crop(h.slice(7))) return ["season", h.slice(7)];
  return [["recipes", "seasons", "list", "planner", "favourites", "cookbooks"].includes(h) ? h : "home"];
}
// The end of every page, except where something of the page itself is stuck to the bottom.
const CONTACT = "https://alicelecorre-portfolio.vercel.app"; // the site of whoever made Cook Book. Not shown while it is empty
const MAKER = "Alice Le Corre", MAILTO = ["le.corre.alice", "gmail.com"].join("@"); // in two parts, for the robots that collect addresses
const foot = document.createElement("footer"); foot.id = "foot"; foot.hidden = true; $("#main").after(foot);
foot.innerHTML = `<div><img class="flogo" src="assets/logo-white.svg" alt="Cook Book" width="104" height="67"><nav aria-label="About"><a href="#contact">Contact</a><a href="#credits">Credits</a></nav><div class="gang" aria-hidden="true">${["side-lime", "tall-purple", "round-orange", "small-rose"].map((n) => `<span><img src="assets/me-${n}.svg" alt="" data-skin="${n.split("-")[1]}" ${/tall|small/.test(n) ? "data-flat=1" : ""}></span>`).join("")}</div></div>`;
function render() {
  foot.hidden = (!signedIn() && !["contact", "credits"].includes(route()[0])) || ["planner", "edit"].includes(route()[0]);
  motion.set(store.ready ? settings().moving === true : kept("moving") === "on");
  applyChanges();
  const known = signedIn(); document.documentElement.classList.toggle("wait", known === null); document.documentElement.classList.toggle("night", known !== null && route()[0] === "contact");
  if (known === null) { $("#hero").hidden = false; $("#hero").className = homeGround(); return; } // a moment of plain colour rather than the wrong page
  if (store.ready) kept("session", known ? "in" : "out");
  const guest = !known && ["see", "contact", "credits"].includes(route()[0]); document.documentElement.classList.toggle("visit", guest); // somebody without an account, with a link to one recipe
  if (!known && !guest) { $("#hero").hidden = true; $("#main").innerHTML = ""; document.title = "Cook Book"; return door.show(route()[0], homeGround()); } door.hide();
  const [name, id] = route(), old = $(".tray")?.scrollLeft, strips = [...document.querySelectorAll(".strip")].map((s) => s.scrollLeft);
  $("#hero").hidden = name !== "home" || (view.folded && RECIPES.length > 0); document.documentElement.classList.toggle("folded", name === "home" && $("#hero").hidden); $("#first").innerHTML = "";
  dress1($("#bar .me img"), faceSrc()); // the landing page has its own, below
  if (name === "home") { paintHero(); if (!RECIPES.length && !arriving()) $("#first").innerHTML = firsts(); }
  redraw($("#main"), pages[name](id)); if (name === "recipe") setTimeout(lookForPhoto, 0, id);
  const mon = $(".months [aria-pressed=true]"); if (mon) mon.parentNode.scrollLeft = mon.offsetLeft - mon.parentNode.clientWidth / 2;
  if (old && $(".tray")) $(".tray").scrollLeft = old;
  const tab = $("#main .tabs [aria-current]"); if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - (tab.parentNode.clientWidth - tab.offsetWidth) / 2;
  document.querySelectorAll(".strip").forEach((s, i) => { s.scrollLeft = strips[i] || 0; }); if ($(".firsts")) view.met = true; zone(); const five = $("#main .five"); if (five && !greeted) clap(five); greeted = !!five;
  document.title = name === "see" ? `${passed[passKey(id)]?.recipes[0].title || "Recipe"} · Cook Book` : name === "theirs" ? `${friendRecipe(store.state, id).r.title} · Cook Book` : name === "recipe" ? `${recipe(id).title} · Cook Book` : name === "season" ? `${crop(id).name} · Cook Book` : name === "contact" || name === "credits" ? `${cap(name)} · Cook Book` : "Cook Book";
}
// The tags in the edit page wait there too, until the recipe is saved.
const picked = {}; // recipe: its tags as they will be
const tagsNow = (id) => { if (route()[0] !== "edit" || !picked[id]) return recipe(id).tags; const out = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, []])), all = allTags(); for (const t of Object.values(picked[id]).flat()) { const at = all.find(([, x]) => x === named(t)); if (at && !out[at[0]].includes(at[1])) out[at[0]].push(at[1]); } return out; }; // one that was moved or deleted meanwhile follows
const tagField = (id) => { const now = tagsNow(id); return `<div class="fill tagsof" data-id="${esc(id)}" role="group" aria-label="Tags"><b>Tags</b><div class="tags">${Object.keys(GROUPS).flatMap((g) => (now[g] || []).map((t) => `<button type="button" class="tag" ${paint(dress(g, t))} data-act="untag" data-id="${esc(id)}" data-g="${g}" data-t="${esc(t)}" aria-label="Remove ${esc(t)}">${esc(t)}${icon("x")}</button>`)).join("")}<button type="button" class="tag addin1" data-act="tags" data-id="${esc(id)}">${icon("plus")}Add tags</button></div></div>`; };
const paintTags = (id) => { const f = $(".tagsof"); if (f?.dataset.id === id) f.outerHTML = tagField(id); };
// The photo in the edit page. What is picked waits there until the recipe is saved.
const shots = {}; // recipe: a new photo, or "" to take the old one away
const photoField = (id, why = "") => { const r = recipe(id), mine = !/^assets\//.test(store.state.user[id]?.image) && store.state.user[id]?.image, now = shots[id] ?? r.image ?? "", none = shots[id] === "" ? r.base.image : now;
  // The whole box is the button. A picture can also be dropped on it or pasted.
  return `<div class="fill photof" data-id="${esc(id)}" role="group" aria-label="Photo"><b>Photo</b><div class="pf ${none ? "has" : ""}"><label>${none ? pic({ ...r, image: none }) : ""}<span class="pf1">${icon("camera")}<span>${none ? "Change" : "Add a photo"}</span></span><input type="file" accept="image/*,.heic" data-photo="${esc(id)}" aria-label="${none ? "Change photo" : "Add a photo"}"></label>${shots[id] || (shots[id] == null && mine) ? `<button type="button" class="round" data-act="nophoto" data-id="${esc(id)}" aria-label="Remove photo" title="Remove">${icon("x")}</button>` : ""}</div><p class="oops" role="alert">${why}</p></div>`; };
const newPhotoField = (id, why) => { const f = $(".photof"); if (f?.dataset.id === id) f.outerHTML = photoField(id, why); };
async function smaller(file) { // it is kept with the recipe, so it has to be light
  const img = new Image(), url = URL.createObjectURL(file);
  try {
    img.src = url; await img.decode(); let long = 1200, out = "";
    for (const q of [.82, .7, .6, .5]) {
      const k = Math.min(1, long / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"), x = c.getContext("2d"); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", q); if (out.length < 300000) break; long -= 150;
    }
    return out;
  } finally { URL.revokeObjectURL(url); }
}
async function pickPhoto(id, file) {
  if (!file) return; if (!isPicture(file)) return newPhotoField(id, "This file isn't a photo. Try a JPEG or PNG.");
  try { shots[id] = await smaller(file); newPhotoField(id); } catch { newPhotoField(id, "This photo can't be opened. Try a JPEG or PNG."); }
}
const WEBPIC = /^https:\/\/[^\s"'<>()\\]+$/;
const picIn = (html) => { const page = new DOMParser().parseFromString(html || "", "text/html"), all = [...page.images].map((i) => i.getAttribute("src") || ""); return !page.body.textContent.trim() && all.length === 1 && WEBPIC.test(all[0]) ? all[0] : ""; }; // some browsers copy a picture as its address only
// The edit page leaves no trace: "Back" on the recipe goes to where you were before it was opened.
// After Save or Cancel you are on the recipe, one step back. A second press while the page changes must not take another step,
// and if the browser's history isn't what it should be, the recipe opens anyway, with the page it was opened from behind it.
const doneEditing = (id) => {
  const to = isGuest(id) ? `#theirs-${guestRecipe(id).f.id}.${id}` : `#recipe-${id}`; if (view.leaving) return; if (route()[0] !== "edit") return go(to); if (history.state?.from !== to) return location.replace(to);
  view.leaving = to; history.back(); setTimeout(() => { if (view.leaving !== to) return; view.leaving = null; location.replace(to); }, 600);
};
// Edit is never a place to come back to: whatever is opened from it takes its place. What was typed is kept for the next time.
const go = (hash) => { if (location.hash === hash) render(); else if (route()[0] === "edit") location.replace(hash); else location.hash = hash; };
// Surprise me: the star jumps out of its button, draws a star in the air, and drops on the recipe it picked.
let flying = false;
function surprise(button) {
  if (flying || !RECIPES.length) return; const to = `#recipe-${RECIPES[Math.floor(Math.random() * RECIPES.length)].id}`, own = button.querySelector("img");
  if (motion.less) return go(to);
  flying = true; const box = own.getBoundingClientRect(), W = innerWidth, H = innerHeight, size = box.width, big = Math.min(150, W * .3) / size, sky = document.createElement("div"); sky.className = "sky"; sky.setAttribute("aria-hidden", "true"); document.body.append(sky);
  const star = own.cloneNode(); star.removeAttribute("width"); star.removeAttribute("height"); star.style.width = star.style.height = `${size}px`; sky.append(star); own.style.visibility = "hidden";
  const from = [box.left + size / 2, box.top + size / 2], mid = [W / 2, H * .43], R = Math.min(W * .36, H * .3), tip = (i) => [mid[0] + R * Math.sin(i * Math.PI * .8), mid[1] - R * Math.cos(i * Math.PI * .8)];
  const COLOURS = ["orange-500", "neon-green-500", "neon-purple-500", "neon-green-200", "orange-200"], mix = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k), out = (k) => 1 - (1 - k) ** 3;
  const spark = (x, y, s, dx, dy, ms) => {
    const e = document.createElement("i"); e.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:var(--${COLOURS[sky.n = ((sky.n || 0) + 1) % COLOURS.length]})`; sky.append(e);
    e.animate([{ transform: "scale(.3)" }, { transform: `translate(${dx * .6}px,${dy * .6}px) rotate(120deg) scale(1)`, offset: .3 }, { transform: `translate(${dx}px,${dy + 30}px) rotate(300deg) scale(0)` }], { duration: ms, easing: "ease-out" }).onfinish = () => e.remove();
  };
  const burst = (x, y, n, far) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, d = far * (i % 2 ? 1 : .6); spark(x, y, i % 2 ? 26 : 16, Math.cos(a) * d, Math.sin(a) * d, 750); } };
  let land = null, last = 0, popped = false, done = false; const T = { crouch: 170, leap: 330, draw: 1000, rise: 330, drop: 420, rest: 620 }, at = { leap: 170, draw: 500, rise: 1500, drop: 1830, rest: 2250, end: 2870 };
  const put = (x, y, s, turn = 0, tilt = 0, sx = 1, sy = 1) => { star.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) rotate(${tilt}deg) scale(${s * sx * Math.cos(turn * Math.PI * 2)},${s * sy})`; };
  const finish = () => { if (done) return; done = true; if (!land) go(to); own.style.visibility = ""; removeEventListener("pointerdown", finish, true); removeEventListener("keydown", finish, true); sky.classList.add("off"); setTimeout(() => { sky.remove(); flying = false; }, 250); };
  setTimeout(() => { addEventListener("pointerdown", finish, true); addEventListener("keydown", finish, true); }, 200); // anyone in a hurry can press to skip
  setTimeout(finish, 4500); // also when the page is hidden and nothing is drawn
  const start = performance.now(), step = (now) => {
    if (done) return; const t = now - start; let x, y;
    if (t < at.leap) { const k = Math.max(0, t) / T.crouch; put(from[0], from[1] + size * .12 * k, 1, 0, 0, 1 + .25 * k, 1 - .3 * k); }
    else if (t < at.draw) {
      if (!popped) { popped = true; burst(...from, 8, 70); } const k = (t - at.leap) / T.leap, e = out(k), to = tip(0); [x, y] = [mix(from[0], to[0], e), mix(from[1], to[1], e)];
      put(x, y, mix(1, big, e), e, mix(0, -20, e), 1 - .18 * (1 - k), 1 + .25 * (1 - k));
    } else if (t < at.rise) {
      const k = (t - at.draw) / T.draw * 5, i = Math.min(4, Math.floor(k)), e = soft(k - i), a = tip(i), b = tip(i + 1); [x, y] = [mix(a[0], b[0], e), mix(a[1], b[1], e)];
      put(x, y, big, 0, -20 + (i + e) * 144, 1 + .18 * Math.sin(e * Math.PI), 1 - .12 * Math.sin(e * Math.PI));
    } else if (t < at.drop) { const k = (t - at.rise) / T.rise, a = tip(5); [x, y] = [mix(a[0], mid[0], soft(k)), mix(a[1], mid[1], soft(k)) - Math.sin(k * Math.PI) * 40]; put(x, y, mix(big, big * 1.7, out(k)), soft(k) * 2, -20 * (1 - k)); }
    else {
      if (!land) { burst(...mid, 16, Math.min(W, H) * .5); land = [W / 2, H / 2]; go(to); requestAnimationFrame(() => { const p = $(".lead .pic")?.getBoundingClientRect(); if (p) land = [p.left + p.width / 2, Math.min(p.top + p.height / 2, innerHeight - 110)]; }); }
      if (t < at.rest) { const k = (t - at.drop) / T.drop; [x, y] = [mix(mid[0], land[0], k), mix(mid[1], land[1], k * k) - Math.sin(k * Math.PI) * Math.min(150, H * .16)]; put(x, y, mix(big * 1.7, big, k), k, 0, 1 - .12 * k, 1 + .15 * k); }
      else {
        if (popped !== 2) { popped = 2; burst(land[0], land[1] + 30, 12, 170); } const k = Math.min(1, (t - at.rest) / T.rest), b = Math.exp(-5 * k) * Math.cos(k * 20) * .42, end = k > .8 ? 1 - (k - .8) / .2 : 1; [x, y] = [land[0], land[1] + b * size * big * .4];
        put(x, y, big * end, 0, 0, 1 + b, 1 - b); if (t > at.end) return finish();
      }
    }
    if (x != null && t < at.rest && now - last > 26) { last = now; spark(x, y, 12 + (now % 3) * 6, (now % 7 - 3) * 6, 14, t < at.rise ? 1100 : 500); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
let toastTimer;
function toast(text, back) { const t = $("#toast"), host = $("#dlg").open ? $("#dlg") : document.body; if (t.parentNode !== host) host.append(t); t.textContent = text; if (back) { const b = document.createElement("button"); b.textContent = back.label; const { label, ...data } = back; Object.assign(b.dataset, data); t.append(b); } t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), back ? 7000 : 2600); }
// Recipes with a link fill themselves in. /api/import reads the page, and it only runs on the hosted app.
const WHY = { link: "That doesn't look like a link to a recipe page.", missing: "That page can't be found.", refused: "The site didn't let the app in this time. Try again, or copy the recipe and paste the text.", recime: "This ReciMe page doesn't show its recipe. In ReciMe, tap Share and save it as a PDF, then add it with Add multiple recipes.", none: "There is no written recipe on that page.", video: "No recipe could be read from under this video. Save the video to your phone or computer and add it here.", silent: "No recipe could be read from under this video.", reader: "This Just the Recipe link doesn't say which page it came from. Use the link of the original page, or copy the recipe and paste the text.", down: "This site is not working right now. Try again later, or paste the text of the recipe.", slow: "This site isn't answering right now. Try again later, or paste the text of the recipe.", offline: "Cook Book can't be reached. Check your connection and try again.", preview: "Links only work on the online app, not in this preview." };
const fetching = { id: null, off: !!window.claude?.use, asked: new Set() };
const missed = (r) => store.state.user[r.id]?.miss;
const wants = (r) => { if (r.of) return false; // whoever added it gets it filled in. And never over something you wrote yourself, or under a note that hangs on a step
  const mine = store.state.user[r.id] || {}, again = mine.miss && (["none", "link", "video", "reader"].includes(mine.miss.why) || Date.now() - mine.miss.at < 864e5);
  return goodLink(r.link) && !r.got && !mine.edit?.ingredients && !mine.edit?.steps && !notesOf(r, mine).some((x) => x.step != null) && !again;
};
async function fillIn() {
  if (fetching.id || fetching.off || !store.ready || !signedIn()) return;
  const r = RECIPES.find((x) => fetching.asked.has(x.id) && wants(x)) || RECIPES.find((x) => empty(x) && wants(x)) || RECIPES.find(wants); if (!r) return;
  const { id, link } = r, asked = fetching.asked.delete(id); fetching.id = id; if (route()[1] === id) news();
  let res = null, got = null; try { res = await fetch(`/api/import?url=${encodeURIComponent(link)}`); got = await res.json(); } catch {}
  fetching.id = null; const now = recipe(id);
  if (!got) { fetching.off = true; return news(); } // no server here, or no connection: it tries again at the next visit
  if (now && now.link === link && wants(now)) { view.calm = true; try {
    if (res.ok && !got.error) { saveRecipe(now, { ...got, ingredients: got.ingredients.map(String), steps: got.steps.map(String) }, link); if (asked) toast(`${recipe(id).title} is ready`); }
    else { keepPhoto(id, got.image); store.change((s) => setUser(s, id, { miss: { at: Date.now(), why: got.error || "refused" } })); }
  } finally { view.calm = false; } }
  setTimeout(fillIn, 400);
}
const waiting = (r) => { // what an empty recipe says about itself
  const paste = `<button class="btn light" data-act="paste" data-id="${r.id}">${icon("upload")}Paste text</button>`, write = `<button class="btn light" data-act="add" data-id="${r.id}">${icon("camera")}Upload photo</button><a class="btn light" href="#edit-${r.id}">${icon("edit")}Enter manually</a>`;
  if (r.link && missed(r)) return ["Couldn't import recipe", WHY[missed(r).why === "video" && !helped ? "silent" : missed(r).why] || WHY.refused, `<button class="btn" data-act="refetch" data-id="${r.id}">Try again</button>${paste}${write}`];
  if (r.link && !fetching.off && wants(r)) return ["Importing recipe", `The ingredients and steps are on their way from ${site(r)}.`, "", true];
  if (r.link) return ["No details yet", `This fills itself in from ${site(r)} once the app is online. The preview can't open other websites.`, paste + write];
  return ["No details yet", `Your Notion page has no link, ingredients or steps${r.from ? `. The recipe is in ${r.from}` : ""}.`, `<button class="btn" data-act="add" data-id="${r.id}">${icon("plus")}Add a link or photo</button><a class="btn light" href="#edit-${r.id}">${icon("edit")}Enter manually</a>`];
};
const nameOf = (link) => { const t = decodeURI(new URL(link).pathname).split("/").filter((x) => /[a-z]{3}/i.test(x)).pop() || new URL(link).hostname.replace(/^www\./, ""); return cap(t.replace(/\.\w+$/, "").replace(/[-_+]+/g, " ").replace(/\b\d{5,}\b/g, "").replace(/\s+/g, " ").trim()) || "New recipe"; };
// The window has the same fields as the first landing, so that one lets go of them until the window is closed.
const lend = () => document.querySelectorAll(".firsts [id]").forEach((x) => x.removeAttribute("id"));
$("#dlg").addEventListener("close", () => { if ($(".firsts")) render(); });
function importDialog(r) {
  lend(); reel = null;
  dialog(r ? "Add a link" : "Add a recipe", `<form class="importf bylink" data-id="${r ? r.id : ""}" novalidate><label class="fill" for="from"><b>Paste link</b></label><div class="linkin"><input class="field" id="from" type="url" inputmode="url" enterkeyhint="go" placeholder="https://" autocomplete="off"><button class="go2" aria-label="Get this recipe" title="Get this recipe">${icon("right")}</button></div><p class="oops" role="alert"></p></form>
    ${r ? "" : `<button class="btn multi" data-act="many">${icon("plus")}Add multiple recipes</button>`}<div class="tiles">${pictureTile(r)}</div><p class="oops" id="photooops" role="alert"></p><button class="link myself" data-act="paste" data-id="${r ? r.id : ""}">Write it myself</button>`);
  if (matchMedia("(hover:hover)").matches) $("#from").focus(); // on a phone the keyboard would cover the picture button
}
// Instagram and TikTok don't let other apps read their videos. A saved one can be read, so this says how, and takes it. The link stays with the recipe.
let reel = null;
const reelOf = (link) => { const h = new URL(link).hostname; return /(^|\.)instagram\.com$/.test(h) ? "Instagram" : /(^|\.)tiktok\.com$/.test(h) ? "TikTok" : ""; };
function reelDialog(link, r) {
  lend(); reel = link; const at = reelOf(link), id = r ? r.id : "";
  dialog(helped ? "Save the video first" : "Take a screenshot first", `<p>${at} doesn't let other apps read its videos. ${helped ? "A saved one works." : "A screenshot of the caption works."}</p>
    ${helped ? `<ol class="how2"><li><span>In ${at} on your phone, tap <b>Share</b>, then <b>${at === "TikTok" ? "Save video" : "Download"}</b>.</span></li><li><span>Add the video here.</span></li></ol>` : ""}${dropBox(id)}<p class="oops" id="photooops" role="alert"></p>
    <p class="short">${helped ? "Can't save it? Add a screenshot of the caption, or paste its text." : "You can also paste the text."}</p><div class="again2"><button class="btn light" data-act="paste" data-id="${id}" data-link="${esc(link)}">Paste text</button><a class="btn light" href="${esc(link)}" target="_blank" rel="noopener">Open in ${at}</a></div>`);
}
$("#dlg").addEventListener("close", () => { reel = null; });
const addAgain = (r) => (reel ? reelDialog(reel, r) : importDialog(r));
// Video and translation need a key on the server. Until it says that it has one, they are not offered.
let helped = false, mailing = false; // mailing: the server can send invitations
if (!window.claude?.use && /^http/.test(location.protocol)) fetch("/api/ready").then((r) => r.ok && r.json()).then((x) => { if (x?.mail === true) { mailing = true; if (/^#(friend-|settings-friends)/.test(location.hash)) render(); } if (x?.ready !== true) return; helped = true; const b = $(".firsts .shoot"); if (b) b.outerHTML = dropBox($("#any", b).dataset.id, $(".peeks", b)?.outerHTML); }).catch(() => {});
// One place for pictures, videos and texts: what was dropped, pasted or chosen decides how it is read. It starts by itself, and closing the window stops it.
const ANY = () => `image/*,${helped ? "video/*," : ""}text/plain,.txt,.md,.heic`, isFilm = (f) => /^video\//.test(f.type) || /\.(?:mov|mp4|m4v|webm)$/i.test(f.name), isPicture = (f) => /^image\//.test(f.type) || /\.hei[cf]$/i.test(f.name), isText = (f) => /^text\/(?:plain|markdown)/.test(f.type) || /\.(?:txt|md)$/i.test(f.name);
const dropBox = (id, more = "") => `<label class="shoot">${more}<input type="file" id="any" data-id="${esc(id)}" accept="${ANY()}" multiple><span class="takes" aria-hidden="true">${icon("camera")}${helped ? icon("film") : ""}${icon("text")}</span><b><span class="fine">${helped ? "Drop a photo, video or text file" : "Drop a photo or text file"}</span><span class="thumb">${helped ? "Upload photo or video" : "Upload photo"}</span></b></label>`;
// The same place as a tile in the window. Text has a tile of its own there, but a text dropped on this one is still read.
const peek = (n) => `<span class="peek" aria-hidden="true"><img src="assets/me-${n}.svg" alt=""></span>`;
const pictureTile = (r) => `<label class="shoot tile wide upbox"><input type="file" id="any" data-id="${r ? esc(r.id) : ""}" accept="${ANY()}" multiple><b>${helped ? "Upload photo or video" : "Upload photo"}</b><span class="does" aria-hidden="true">${icon("camera")}${helped ? icon("film") : ""}</span>${peek("round-purple")}</label>`;
const anyBox = () => ($("#dlg").open ? $("#dlg #any") : $(".firsts #any"));
const sorry = (t) => { $("#photooops").textContent = t; };
function takeFiles(files, id) {
  files = [...files]; const film = files.find(isFilm), text = files.find(isText); if (!files.length) return;
  if (files.some(isPicture)) return void fromPhotos(files, id);
  if (film && helped) return void fromFilm(film, id);
  if (text) return void text.text().then((t) => takeText(t, id));
  sorry(helped ? "This kind of file can't be read. Try a photo, video or text file." : film ? "Videos can't be read yet. Try a photo or text file." : "This kind of file can't be read. Try a photo or text file.");
}
// Apps share a link inside a sentence, like "Check out this recipe on ReciMe. https://...". Only the link counts then.
const linkIn = (t) => { const all = [...new Set((String(t).match(/https?:\/\/[^\s"'<>]+/gi) || []).map((l) => l.replace(/[),.;!\]]+$/, "")))].filter(goodLink); return all.length === 1 ? all[0] : ""; };
function takeText(text, id) { // a link is followed, anything else is searched for a recipe
  text = text.trim(); if (!text) return; const old = recipe(id); if (!/\s/.test(text) && goodLink(text)) return followLink(text, old);
  const all = recipesFromText(text); if (all.length) return keepText({ ...all[0], all }, old, old?.link || reel || ""); if (linkIn(text)) return followLink(linkIn(text), old); pasteDialog(old, old?.link || reel || "", "No ingredients were found in this text. Put the word Ingredients above the ingredients and Method above the steps."); $("#pastebox").value = text;
}
function keepText(got, old, link = old?.link || "", more) { // a new recipe that is there already is only added when somebody says so
  if (got.all?.length > 1) return severalDialog(got.all, old, link, more);
  const add = () => { const id = saveRecipe(old, got, link); if (more) store.change((s) => setUser(s, id, more)); $("#dlg").close(); go(`#recipe-${id}`); toast(old ? "Recipe updated" : `${got.title || "Recipe"} added`); };
  const twin = !old && twinOf(got, link); if (twin) twinDialog(twin, add, "", { link, image: got.image }); else add();
}
// One page or picture with a few recipes: they are all ticked, except the ones that are there already.
let several = null;
function severalDialog(all, old, link, more) {
  const list = all.map((r, i) => ({ ...r, title: r.title || `Recipe ${i + 1}` })).map((r) => { const twin = twinOf(r, r.link); return { r, twin, on: !twin || twin.r.id === old?.id }; }); several = { list, old, link, more };
  dialog(`${list.length} recipe${list.length === 1 ? "" : "s"} found`, `${list.length > 6 ? `<p class="manyall"><button class="link" data-act="allthese"></button></p>` : ""}<div class="pick many">${list.map(({ r, twin, on }, i) => `<button class="mini" data-act="onemore" data-i="${i}" aria-pressed="${on}"><i class="tick">${icon("check")}</i><span>${esc(r.title)}<small>${twin && !on ? "Already in your recipes" : `${r.ingredients.length} ingredient${r.ingredients.length === 1 ? "" : "s"}, ${r.steps.length} step${r.steps.length === 1 ? "" : "s"}`}</small></span></button>`).join("")}</div><div class="bar"><button class="btn" data-act="addthese"></button></div>`); countThese();
}
const countThese = () => { const n = several.list.filter((x) => x.on).length, b = $("#dlg [data-act=addthese]"); b.disabled = !n; b.textContent = n ? `Add ${n} recipe${n === 1 ? "" : "s"}` : "Choose a recipe"; const all = $("#dlg [data-act=allthese]"); if (all) all.textContent = n ? "Deselect all" : "Select all"; };
function addThese() {
  const { list, old, link, more } = several, on = list.filter((x) => x.on).map((x) => x.r); if (!on.length) return; several = null;
  const into = old && (on.find((r) => bare(r.title) === bare(old.title)) || on[0]), ids = [], draw = store.onchange; store.onchange = () => {}; // the page is drawn once, after the last one
  try { for (const r of on) { const id = saveRecipe(r === into ? old : null, r, r.link || link); ids.push(id); if (more) store.change((s) => setUser(s, id, { ...more, unsure: r.unsure })); if (r.notes) store.change((s) => setUser(s, id, { notes: [{ id: newId(), text: r.notes, at: new Date().toISOString() }] })); } } finally { store.onchange = draw; } store.onchange();
  $("#dlg").close(); go(ids.length > 1 ? "#recipes" : `#recipe-${ids[0]}`); toast(ids.length > 1 ? `${ids.length} recipes added` : `${on[0].title} added`);
}
// The same link, the same name or the same ingredients.
const bare = (t) => plain(t || "").replace(/[^\p{L}\p{N}]+/gu, " ").trim(), stuff = (r) => (r.ingredients.length < 3 ? "" : r.ingredients.map((i) => bare(i.name)).sort().join("|"));
function twinOf(got, link = "") {
  const x = edited(rec({ id: "new", title: got.title || "", source: "website", tags: { occasion: [], theme: [], diet: [], level: [], dish: [] } }), { ingredients: got.ingredients.map((i) => i.name ? i.name : i).join("\n") }, FOODS), name = bare(got.title), all = stuff(x), there = RECIPES.filter((r) => !empty(r)), by = (why, f) => { const r = there.find(f); return r && { r, why }; };
  return (link && by("link", (r) => r.link && page(r.link) === page(link))) || (name && name !== "untitled" && by("name", (r) => bare(r.title) === name)) || (all && by("stuff", (r) => stuff(r) === all)) || null;
}
let anyway = null, spare = {};
function twinDialog({ r, why }, add, news = "", extra = {}) {
  anyway = add; spare = extra; const own = r.of ? `Added by ${esc(whose(r.of).name)}` : "In your recipes";
  dialog("Recipe already added", `<p>${{ link: "It has the same link as this one.", name: "It has the same name as this one.", stuff: "It has the same ingredients as this one." }[why]}${news ? ` ${news}` : ""}</p><div class="pick twin"><a class="mini" href="#recipe-${esc(r.id)}" data-act="totwin">${pic(r)}<span>${esc(r.title)}<small>${own}</small></span>${icon("right")}</a></div><div class="again2"><button class="btn" data-act="close">Skip</button><button class="btn light" data-act="anyway">${icon("plus")}Add anyway</button>${extra.image && !r.image && !r.of ? `<button class="btn light" data-act="onlypic" data-id="${esc(r.id)}">${icon("camera")}Only add the photo</button>` : ""}</div>`);
  $("#dlg .again2 .btn").focus();
}
async function fromFilm(file, id) {
  if (!file || photoStop) return; const old = recipe(id), stop = (photoStop = new AbortController());
  dialog("Reading video", `<div class="reading"><div class="shots film" data-n="1"><span>${icon("film")}</span><i></i></div><p role="status">This can take a minute.</p><div class="how"><b></b></div><button class="btn light" data-act="close">Cancel</button></div>`);
  const say = (k, still) => { const b = $(".how b"); if (b) b.style.transform = `scaleX(${k})`; if (still && $(".film span")) $(".film span").innerHTML = `<img src="${still}" alt="">`; };
  try {
    const got = await askServer("video", await watchFilm(file, stop.signal, (k, still) => say(k * .7, still)), stop.signal); say(1); if (stop.signal.aborted) return;
    photoStop = null; keepText(got, old, old?.link || reel || "", { photo: true, film: true, unsure: got.unsure });
  } catch (e) { if (!stop.signal.aborted) { photoStop = null; addAgain(old); $("#photooops").textContent = serverWhy(e); } }
  finally { if (photoStop === stop) photoStop = null; }
}
let photoStop = null;
async function fromPhotos(files, id) {
  files = [...files].filter(isPicture); if (!files.length || photoStop) return;
  const old = recipe(id), stop = (photoStop = new AbortController()), urls = files.slice(0, 3).map((f) => URL.createObjectURL(f));
  dialog("Reading photo", `<div class="reading"><div class="shots" data-n="${urls.length}">${urls.map((u) => `<span><img src="${u}" alt=""></span>`).join("")}<i></i></div><p role="status">This can take a minute.</p><div class="how"><b></b></div><button class="btn light" data-act="close">Cancel</button></div>`);
  for (const i of document.querySelectorAll(".shots img")) i.onerror = () => { i.parentNode.innerHTML = icon("camera"); };
  try {
    const got = await readPhotos(files, stop.signal, (k) => { const b = $(".how b"); if (b) b.style.transform = `scaleX(${k})`; }, helped ? () => { const p = $(".reading [role=status]"); if (p) p.textContent = "This is hard to read, so it may take a little longer."; } : null); if (stop.signal.aborted) return;
    photoStop = null; keepText(got, old, old?.link || reel || "", { photo: true, film: false, unsure: got.unsure });
  } catch (e) { if (!stop.signal.aborted) { photoStop = null; if (e?.code === "text") { pasteDialog(old, old?.link || reel || "", "This is the text in your photo. Keep the ingredients and the steps, and put the word Ingredients above the ingredients and Method above the steps."); $("#pastebox").value = e.text; } else { addAgain(old); $("#photooops").textContent = e?.page && e.code !== "norecipe" ? serverWhy(e) : photoWhy(e?.page ? { code: "none2" } : e); } } }
  finally { urls.forEach((u) => URL.revokeObjectURL(u)); if (photoStop === stop) photoStop = null; }
}
$("#dlg").addEventListener("close", () => { photoStop?.abort(); photoStop = null; });
// What was hard to read stays on the recipe until it is changed or said to be right.
const unsureBox = (id) => { const l = store.state.user[id]?.unsure; return l?.length ? `<section class="unsure">${icon(store.state.user[id].film ? "film" : "camera")}<div><h2>Check these words</h2><p>They were hard to ${store.state.user[id].film ? "make out in your video" : "read in your photo"}: ${l.map((x) => `<b>${esc(x)}</b>`).join(", ")}.</p><div><a class="btn" href="#edit-${id}">${icon("edit")}Edit</a><button class="btn light" data-act="sure" data-id="${id}">Confirm</button></div></div></section>` : ""; };
function pasteDialog(r, link = "", why = "") {
  dialog("Write it myself", `<form class="importf pasted" data-id="${r ? r.id : ""}" data-link="${esc(link)}">${why ? `<p class="why">${why}</p>` : ""}<label class="fill">${goodLink(link) ? `<small><a href="${esc(link)}" target="_blank" rel="noopener">Open the recipe</a>, select the whole page, copy it and paste it here.</small>` : ""}<textarea id="pastebox" class="field" rows="10" aria-label="The recipe" placeholder="Pancakes&#10;&#10;Ingredients&#10;2 eggs&#10;200 g flour&#10;&#10;Method&#10;Whisk it all together."></textarea></label><p class="oops" role="alert"></p><button class="btn">${r ? "Save" : "Add recipe"}</button></form>`);
  $("#pastebox").focus();
}
function saveRecipe(old, got, link = "") { // a recipe that is there already keeps its title, rating, notes and tags
  const id = old ? old.id : `r${newId()}`, form = { serves: got.serves ?? "", prep: got.prep ?? "", cook: got.cook ?? "", ingredients: got.ingredients.join("\n"), steps: got.steps.join("\n"), link };
  if (!old || (store.state.user[id]?.auto && got.title)) form.title = got.title || "Untitled"; for (const k of ["serves", "prep", "cook"]) if (form[k] === "") delete form[k];
  store.change((s) => setUser(s, id, { edit: { ...s.user[id]?.edit, ...form }, miss: null, auto: false, got: !!(got.ingredients.length || got.steps.length), ...(got.image && !old?.image ? { image: got.image } : {}), ...(old ? {} : { made: true, at: new Date().toISOString() }) }));
  delete view.serves[id]; delete view.typed?.[id]; return id;
}
// Only a title, only ingredients or only text is a recipe too. Lines go under the heading they stand below, and without one a line with an amount is an ingredient.
function roughly(text, old) {
  const ls = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean); if (!ls.length) return null;
  const head = (l) => { const t = l.replace(/[:*#_]/g, "").trim(); return t.length > 30 ? "" : HEAD.ingredients.test(t) ? "ingredients" : HEAD.steps.test(t) ? "steps" : ""; }, numbered = /^\d+\s*[.)]\s+/, amount = (l) => !numbered.test(l) && /^(?:[-•*]\s*)?[\d¼½¾⅓⅔⅛]/.test(l);
  const got = { title: "", ingredients: [], steps: [] }; let at = "", last = ""; if (!old && !head(ls[0]) && !amount(ls[0]) && !numbered.test(ls[0]) && ls[0].length < 90) got.title = ls.shift().replace(/^#+\s*/, "");
  for (const l of ls) { const h = head(l); if (h) at = h; else got[last = at || (amount(l) || (last === "ingredients" && l.split(" ").length < 5 && !/[.!?]$/.test(l)) ? "ingredients" : "steps")].push(l.replace(numbered, "").replace(/^[-•*]\s+/, "")); }
  const had = (old && store.state.user[old.id]?.edit) || {}; for (const k of ["ingredients", "steps"]) if (!got[k].length && had[k]) got[k] = had[k].split("\n");
  return got;
}
function importRecipe(f) {
  const old = recipe(f.dataset.id), oops = (t) => { $(".oops", f).textContent = t; };
  if (f.matches(".pasted")) {
    const all = recipesFromText($("#pastebox").value); if (!all.length && linkIn($("#pastebox").value)) return void followLink(linkIn($("#pastebox").value), old); if (!all.length || (all.length === 1 && !all[0].steps.length)) { const got = roughly($("#pastebox").value, old); if (!got) { $("#pastebox").focus(); return oops("Enter a recipe first."); } return keepText(got, old, f.dataset.link); }
    return keepText({ ...all[0], all }, old, f.dataset.link);
  }
  let link = $("#from").value.trim(); if (!link) { $("#from").focus(); return oops("Paste a link first."); } if (/\s/.test(link)) link = linkIn(link) || link;
  if (!/^\w+:/.test(link) && /^[^\s/]+\.[a-z]{2,}(?:[/?#]|$)/i.test(link)) link = `https://${link}`; if (!goodLink(link)) return oops(WHY.link); followLink(link, old);
}
// The same page can be linked with or without www, a slash at the end and the tail that newsletters add.
const page = (l) => { try { const u = new URL(sourceOf(l)); for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|igsh?|si$)/.test(k)) u.searchParams.delete(k); return (u.hostname.replace(/^(www|m)\./, "") + u.pathname.replace(/\/+$/, "") + u.search).toLowerCase(); } catch { return l; } };
const askPage = async (link, signal) => { const res = await fetch(`/api/import?url=${encodeURIComponent(link)}`, { signal }), got = await res.json(); return { got, why: got.error || (res.ok ? "" : "refused") }; };
const { bringMany } = bringFrom({ $, esc, icon, dialog, severalDialog, askPage, page, bare, WHY, fetching }); // "Add multiple recipes". Its Settings page, bringPage, is put aside for now
function keepPhoto(id, url, fresh) { const r = recipe(id); if (!r || r.of || (r.image && !fresh) || !/^https:\/\/[^\s"'<>()\\]+$/.test(url || "")) return false; store.change((s) => setUser(s, id, { image: url })); return true; } // a photo that is there only makes way for one from a new link
// The photo of a recipe that has its text already. A new link reloads it, and a recipe with a link and no photo looks for one when it is opened.
const photos = new Map(); // recipe: { link, on } while it is being looked for, and after a site didn't answer
const shot1 = (r) => { const p = photos.get(r.id), now = p?.link === r.link && p; return now ? pic(r).replace(/^<div class="pic/, `<div class="pic ${now.on ? "coming" : "lost"}`).replace(/<\/div>$/, now.on ? `<p role="status">Loading photo</p></div>` : `<button class="btn" data-act="rephoto" data-id="${esc(r.id)}">Reload photo</button></div>`) : pic(r); };
// When a recipe comes from a video, the player takes the place of its picture. The picture stays on the cards, and shows until the player is there.
const videoOf = (r) => (playerOf(r.link) ? led.get(r.link) || r.link : "");
const film = (r) => {
  const link = videoOf(r), x = playerOf(link); if (!x) return ""; if (x.short) void leadTo(r, link);
  const src = x.short ? "" : x.src, open = framed || (x.short && !leading.has(link)); // shown inside another page, other sites can't be: there the picture opens the video
  return `<div class="film ${x.shape}" data-film="${esc(open ? "" : src)}">${pic(r)}${open ? `<a class="playit" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Watch on ${esc(x.on)}">${icon("play")}</a>` : !src ? "" : x.file ? `<video src="${esc(src)}" controls playsinline preload="metadata"></video>` : `<iframe src="${esc(src)}" title="Video: ${esc(r.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}</div>`;
};
const leading = new Set(), led = new Map(); // short links whose video is being looked up, and where the others lead
async function leadTo(r, link) {
  if (led.has(link) || framed) return; led.set(link, ""); leading.add(link); let to = "";
  try { to = (await askPage(link)).got?.link || ""; } catch {} leading.delete(link); if (!playerOf(to)?.src) return void render();
  led.set(link, to); if (r.id && recipe(r.id) === r && !r.of) store.change((s) => setUser(s, r.id, { edit: { ...s.user[r.id]?.edit, link: to } })); else render(); // kept, so that it is looked up once
}
// Players say how high they are, and a film file which shape it has.
addEventListener("message", (e) => {
  if (e.origin !== "https://www.instagram.com") return; const f = $(".film.post iframe"); if (!f || e.source !== f.contentWindow) return;
  try { const x = typeof e.data === "string" ? JSON.parse(e.data) : e.data, h = +x?.details?.height; if (x?.type === "MEASURE" && h > 200 && h < 1400) f.parentNode.style.height = `${Math.ceil(h)}px`; } catch {}
});
for (const name of ["load", "loadedmetadata"]) document.addEventListener(name, (e) => { const box = e.target.parentNode; if (!box?.matches?.(".film")) return; box.classList.add("on"); if (e.target.videoHeight > e.target.videoWidth) box.classList.replace("wide", "tall"); }, true);
// A page is drawn again after every change. A video that plays has to stay where it is, or it would start over: only what is around it is replaced.
function redraw(main, html) {
  const now = $(".film[data-film]", main), page = document.createElement("template"); if (!now?.dataset.film) { main.innerHTML = html; return; } page.innerHTML = html;
  const next = $(".film[data-film]", page.content), way = (el, top) => { const l = []; for (; el && el !== top; el = el.parentNode) l.push(el); return l; }, a = way(now, main), b = next ? way(next, page.content) : [];
  if (next?.dataset.film !== now.dataset.film || a.length !== b.length) { main.innerHTML = html; return; }
  a.forEach((el, i) => {
    const twin = b[i], before = [], after = []; for (let x = twin.previousSibling; x; x = x.previousSibling) before.unshift(x); for (let x = twin.nextSibling; x; x = x.nextSibling) after.push(x);
    while (el.previousSibling) el.previousSibling.remove(); while (el.nextSibling) el.nextSibling.remove(); el.before(...before); el.after(...after); if (i) for (const { name, value } of twin.attributes) if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  });
}
const paintShot = (id) => { const [name, at] = route(), r = recipe(id), old = $("#main .lead > .pic"); if (name === "recipe" && at === id && r && old) old.outerHTML = shot1(r); };
async function photoFrom(id, link, asked) {
  if (fetching.off || window.claude?.use || photos.get(id)?.on && photos.get(id).link === link) return;
  const mine = { link, on: true }, gone = () => photos.get(id) !== mine; photos.set(id, mine); paintShot(id);
  let got = null, why = "offline"; const fresh = asked;
  for (const rest of asked ? [0, 3000, 8000] : [0]) { // busy sites answer some visits and refuse others
    if (rest) await new Promise((r) => setTimeout(r, rest)); if (gone()) return;
    try { ({ got, why } = await askPage(link)); } catch { got = null; why = "offline"; }
    if (got?.image || !["refused", "slow", "down", "offline"].includes(why)) break;
  }
  if (gone()) return; const r = recipe(id); if (!r || r.link !== link) return void photos.delete(id); if (playerOf(videoOf(r))) asked = false; // the page shows its video, so a missing picture is no news
  view.calm = true; try {
  if (got?.image) { photos.delete(id); if (keepPhoto(id, got.image, fresh) && asked) toast("Photo added"); }
  else if (["refused", "slow", "down", "offline"].includes(why)) { mine.on = false; if (asked) toast(why === "offline" ? "Cook Book can't be reached, so there is no photo yet" : `${new URL(link).hostname.replace(/^www\./, "")} didn't let the app in this time`); }
  else { photos.delete(id); store.change((s) => setUser(s, id, { nophoto: link })); if (asked) toast("There is no photo on that page"); }
  } finally { view.calm = false; }
  paintShot(id);
}
function lookForPhoto(id) { const r = recipe(id); if (r && !r.of && !r.image && goodLink(r.link) && !empty(r) && !wants(r) && store.ready && !photos.has(id) && store.state.user[id]?.nophoto !== r.link) void photoFrom(id, r.link); }
// A link becomes a recipe only when something was read from it. When nothing came, a window says why, and nothing is added.
async function followLink(link, old, sure) {
  link = sourceOf(link);
  const same = RECIPES.find((x) => x.link && page(x.link) === page(link) && x.id !== old?.id), only = !sure && same && !empty(same);
  if (only && (same.image || same.of || window.claude?.use)) return twinDialog({ r: same, why: "link" }, () => void followLink(link, old, true));
  if (same && empty(same)) old ??= same; if (!only && reelOf(link)) return reelDialog(link, old); const stop = (photoStop = new AbortController());
  dialog(only ? "Loading photo" : "Importing recipe", `<div class="busy2"><img src="${faceSrc()}" alt=""><p role="status">Reading ${esc(new URL(link).hostname.replace(/^www\./, ""))}</p><button class="btn light" data-act="close">Cancel</button></div>`);
  const long = setTimeout(() => { const t = $("#dlg .busy2 p"); if (t && !stop.signal.aborted) t.textContent = "This page is slow. Still reading."; }, 5000);
  let got = null, why = window.claude?.use ? "preview" : "";
  if (!why) try { ({ got, why } = await askPage(link, stop.signal)); } catch { why = "offline"; }
  clearTimeout(long); if (stop.signal.aborted) return; photoStop = null;
  if (only) return twinDialog({ r: same, why: "link" }, () => void followLink(link, old, true), keepPhoto(same.id, got?.image) ? "It had no photo, so the one from the page is on it now." : "It has no photo, and none came with the link.");
  if (old) keepPhoto(old.id, got?.image);
  if (!why && !(got?.ingredients?.length || got?.steps?.length)) why = "none";
  if (why) return failDialog(link, old, why);
  const whole = (r) => ({ ...r, ingredients: (r.ingredients || []).map(String), steps: (r.steps || []).map(String) }), all = Array.isArray(got.all) ? got.all.map(whole) : [];
  try { if (goodLink(got.link) && new URL(got.link).hostname !== new URL(link).hostname) link = got.link; } catch {} // a short link from a share button: keep the page it leads to
  got = { ...whole(got), title: got.title || nameOf(link) }; if (all.length > 1) return severalDialog(all, old, link);
  if (!sure) return keepText(got, old, link); const id = saveRecipe(old, got, link); $("#dlg").close(); go(`#recipe-${id}`); toast(old ? "Recipe updated" : `${got.title} added`);
}
function failDialog(link, old, why) {
  const id = old ? old.id : "", again = ["refused", "offline", "missing", "slow", "down"].includes(why), at = `data-id="${id}" data-link="${esc(link)}"`, b = (act, ic, label, main) => `<button class="btn ${main ? "" : "light"}" data-act="${act}" ${at}>${ic ? icon(ic) : ""}${label}</button>`;
  const the = (t) => plain(t).replace(/[^a-z0-9]+/g, " ").trim().replace(/^(?:the|les?|la|l|un|une|el|los|las|una|der|die|das) /, ""), same = !old && again && RECIPES.find((r) => !empty(r) && the(r.title) === the(nameOf(link)));
  dialog("Couldn't import recipe", `<div class="failed" role="alert"><img src="${faceSrc()}" alt=""><p>${WHY[why === "video" && !helped ? "silent" : why] || WHY.refused}</p>${old ? "" : same ? "<p>You already have a recipe with this name.</p>" : "<p>Nothing was added to your recipes.</p>"}</div>${same ? `<div class="pick twin"><a class="mini" href="#recipe-${esc(same.id)}" data-act="totwin">${pic(same)}<span>${esc(same.title)}</span>${icon("right")}</a></div>` : ""}<div class="again2">${again ? b("relink", "", "Try again", true) : ""}${why === "video" && helped ? b("add", "film", "Add the video", true) + b("paste", "text", "Paste text") : b("paste", "text", "Paste text", !again) + b("add", "camera", "Upload photo")}</div>`);
  $("#dlg .again2 .btn").focus();
}
// Where a recipe is planned in the seven days from today.
const nextDays = () => [...Array(7).keys()].map((i) => { const t = new Date(); t.setDate(t.getDate() + i); return dayKey(t); });
const plannedFor = (id) => nextDays().flatMap((day) => MEALS.flatMap((meal) => (store.state.plan[day]?.[meal] || []).map((x, index) => ({ id: x.id, day, meal, index })))).filter((x) => x.id === id);
function planDialog(id) {
  const mine = plannedFor(id), at = (day, meal) => mine.some((x) => x.day === day && x.meal === meal);
  dialog(`Plan ${esc(recipe(id).title)}`, `<div class="slots">${nextDays().map((k, i) => `<div><b>${i ? dayName(k, { weekday: "long" }) : "Today"} <small>${dayName(k, { day: "numeric", month: "short" })}</small></b>${MEALS.map((m) => { const on = at(k, m), other = (store.state.plan[k]?.[m] || []).filter((x) => x.id !== id && recipe(x.id)).map((x) => recipe(x.id).title); return `<button class="tag ${on ? "on" : ""}" data-act="planset" data-id="${id}" data-day="${k}" data-meal="${m}" aria-pressed="${on}" ${other.length ? `title="Also planned: ${esc(other.join(", "))}"` : ""}>${m}${icon(on ? "check" : "plus")}</button>`; }).join("")}</div>`).join("")}</div><div class="bar"><button class="btn" data-act="close">Done</button><a class="btn light" href="#planner" data-act="toplan">View week</a></div>`);
}
function dialog(title, body) {
  const t = $("#toast"); document.body.append(t); $("#dlg").classList.remove("wide"); // a message over an open dialog lives inside it
  $("#dlg").innerHTML = `<div class="dh"><h2 tabindex="-1" autofocus>${title}</h2><button class="round" data-act="close" aria-label="Close">${icon("x")}</button></div>${body}`;
  if (!$("#dlg").open) $("#dlg").showModal(); if (t.classList.contains("show")) $("#dlg").append(t);
}
$("#dlg").addEventListener("close", () => document.body.append($("#toast")));
const dayName = (k, o = { weekday: "long" }) => new Date(`${k}T12:00`).toLocaleDateString("en-GB", o);
function plan(id, day, meal) {
  store.change((s) => planAdd(s, day, meal, { id, serves: view.serves[id] || recipe(id).serves || 2 }));
  toast(`${recipe(id).title} added to ${dayName(day)} ${meal.toLowerCase()}`);
}

// Printing: one A4 sheet, laid out like "Recipes template when printing" in Figma. On its own address the app prints it.
// Shown inside another page it is not allowed to, so there it saves the sheet as a file that prints when opened.
const framed = window.top !== window.self;
function sheet(r, n, withNotes) {
  const c = asCooked(r), u = userOf(store.state, r), notes = withNotes ? notesOf(r, u) : [], light = tipsOf(r), mins = minutes(r), L = tongueOf(r);
  return `<article class="sheet"><header>${pic(r)}<div><h1>${esc(L.t(r.title))}</h1><p>${u.rating ? `<span class="stars" aria-label="${u.rating} out of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= u.rating ? "full" : ""}">${icon("star")}</i>`).join("")}</span>` : ""}<b>${serves(r, n)}</b>${mins ? `<b>${mins} mins</b>` : ""}</p></div></header>
    <div class="two"><section><h2>${esc(L.t("Ingredients"))}</h2><ul>${scale(c, n).map((i) => `<li>${ingLine(L.ing(i))}</li>`).join("")}</ul></section>
    <section><h2>${esc(L.t("Directions"))}</h2>${light.map((w) => `<p class="tip"><b>${esc(cap(w.title))}.</b> ${esc(w.how)}</p>`).join("")}${((all) => all.length ? `<div class="over">${all.map(pin).join("")}</div>` : "")(notes.filter((x) => x.step == null || !r.steps[x.step]))}<ol>${r.steps.map((s, k) => `<li>${esc(L.t(s))}${notes.filter((x) => x.step != null && +x.step === k).map(pin).join("")}</li>`).join("")}</ol></section></div>
    <footer>Cook Book${r.link ? ` · ${esc(new URL(r.link).hostname.replace(/^www\./, ""))}` : ""}</footer></article>`;
}
const printing = (d) => [anyRecipe(d.id), view.serves[d.id] || anyRecipe(d.id).serves || 2, view.paper !== false];
function printDialog(id) {
  const r = anyRecipe(id), has = notesOf(r, userOf(store.state, r)).length;
  dialog("Print recipe", `<div class="paper"><div>${sheet(...printing({ id }))}</div></div><div class="bar">${has ? `<button class="switch" role="switch" data-act="papernotes" data-id="${id}" aria-checked="${view.paper !== false}"><i></i>With notes</button>` : ""}<button class="btn" data-act="printnow" data-id="${id}">${icon("print")}${framed ? "Save PDF" : "Print"}</button></div>${framed ? `<p class="hint">Open the saved file to print it.</p>` : ""}`);
  const p = $("#dlg .paper"); p.firstElementChild.style.zoom = (p.clientWidth - (p.clientWidth > 380 ? 40 : 20)) / 794; // the whole width of the page
}
const dataUrl = async (src) => { const b = await (await fetch(src)).blob(); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }); };
async function printFile(r, n, notes) { // the same sheet as a page of its own, with its picture and styles inside
  let html = sheet(r, n, notes);
  for (const src of new Set([...html.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]))) html = html.replaceAll(`"${src}"`, `"${await dataUrl(src.replace(/&amp;/g, "&")).catch(() => src)}"`);
  const css = await (await fetch("style.css")).text();
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(r.title)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@400;500;700;800&display=swap"><style>${css}</style></head><body class="alone"><div id="sheet">${html}</div><script>addEventListener("load",()=>document.fonts.ready.then(()=>setTimeout(print,200)))<\/script></body></html>`;
}
// Sharing: the recipe as plain text, so it can be read in any message.
function recipeText(r, n) {
  const c = asCooked(r), light = tipsOf(r), L = tongueOf(r);
  return [L.t(r.title), [serves(r, n), minutes(r) ? `${minutes(r)} mins` : ""].filter(Boolean).join(", "), "", ...(empty(r) ? [] : [L.t("Ingredients"), ...scale(c, n).map(L.ing).map((i) => `- ${[i.text, i.unit, i.name].filter(Boolean).join(" ")}${i.prep ? `, ${i.prep}` : ""}`), "", L.t("Directions"), ...light.map((w) => `${cap(w.title)}. ${w.how}`), ...r.steps.map((s, k) => `${k + 1}. ${L.t(s)}`), ""]), ...(r.link ? [`Original: ${r.link}`] : [])].join("\n").trim();
}
const badgeSrc = (f) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><circle cx="48" cy="48" r="48" fill="${/^#\w{3,8}$/.test(f.colour) ? f.colour : "#cdedb3"}"/><text x="48" y="64" font-family="sans-serif" font-weight="700" font-size="46" text-anchor="middle">${esc(f.name.slice(0, 1).toUpperCase())}</text></svg>`)}`;
// What the picture of a recipe shows: the same as its page, with the servings and the diet mode of the moment.
function cardOf(r, n) {
  const L = tongueOf(r), f = holds(r), u = userOf(store.state, r), notes = notesOf(r, u), mins = minutes(r), whole = (x) => x.step == null || !r.steps[x.step];
  const drink = (g) => (r.tags[g] || []).map((t) => { const c = dress(g, t); return [t, c?.[0], c?.[1]]; });
  return {
    title: L.t(r.title), name: f ? f.name : profile().name, from: f ? "a friend" : site(r).replace(/<[^>]+>/g, ""), face: f ? badgeSrc(f) : faceSrc(), photo: r.image || `assets/me-${shapeOf(r)}-${look(r)[2]}.svg`, ground: r.image ? null : look(r)[3], spare: [`assets/me-${shapeOf(r)}-${look(r)[2]}.svg`, look(r)[3]], rating: u.rating || 0,
    main: drink("theme"), others: Object.keys(GROUPS).filter((g) => g !== "theme").flatMap(drink), facts: [...(mins ? [[mins < 90 ? `${mins} mins` : `${Math.floor(mins / 60)} h${mins % 60 ? ` ${mins % 60}` : ""}`, "in all"]] : []), ...(empty(r) ? [] : [[String(n), n === 1 ? "serving" : "servings"]])],
    serves: serves(r, n), notes: notes.filter(whole).map((x) => x.text), tips: tipsOf(r).map((w) => [cap(w.title), w.how]),
    ingredients: r.ingredients.length ? scale(asCooked(r), n).map(L.ing).map((i) => { const amount = [i.text, i.unit].filter(Boolean).join(" "); return [...(amount ? [{ text: amount, weight: 700, mark: i.was != null || !!i.added || !!i.light }] : []), { text: `${amount ? "  " : ""}${i.name}` }, ...(i.prep ? [{ text: `, ${i.prep}`, soft: true }] : [])]; }) : [],
    steps: r.steps.map((text, k) => ({ text: L.t(text), notes: notes.filter((x) => !whole(x) && +x.step === k).map((x) => L.t(x.text)) })),
  };
}
let shot = null; // what is on show: { id, blob: the PDF, png: its picture when it isn't long, urls: of the strips it is drawn in }
const dropShot = () => { shot?.urls.forEach((u) => URL.revokeObjectURL(u)); shot = null; };
const SENDS = [["photo", "PDF"], ["text", "Text only"]];
async function sendDialog(id, as = view.sendAs || "photo") {
  const [r, n] = printing({ id }), b = (act, ic, label) => `<button class="btn light" data-act="${act}" data-id="${id}">${icon(ic)}${label}</button>`;
  const kept = $("#dlg").open && $("#dlg #ways"); view.sendAs = as; dropShot();
  if (!kept) dialog(`Share “${esc(r.title)}”`, `${sendBox(id)}${linkRow(id)}<section class="copyof"><div><h3>Send a copy</h3><div class="seg sendas" role="group" aria-label="Send a copy">${SENDS.map(([k, l]) => `<button data-act="sendas" data-id="${id}" data-k="${k}">${l}</button>`).join("")}</div></div><div class="paper shot1"></div><div id="ways"></div></section><div class="bar shareend">${id.startsWith("theirs-") ? "" : `<button class="btn light" data-act="reclink" data-id="${esc(id)}">${icon("link")}Copy link</button>`}<button class="btn" data-act="close">Done</button></div>`);
  for (const x of document.querySelectorAll("#dlg .sendas button")) x.setAttribute("aria-pressed", x.dataset.k === as);
  const box = $("#dlg .shot1"), here = () => box.isConnected && view.sendAs === as && $("#dlg").open; box.scrollTop = 0;
  const ways = (html) => { $("#ways").innerHTML = html; };
  if (as === "text") {
    const direct = !framed && navigator.share; box.removeAttribute("aria-busy"); box.innerHTML = `<div class="astext" tabindex="0" role="region" aria-label="Recipe as text">${esc(recipeText(r, n))}</div>`;
    return ways(`${direct ? b("sendtext", "share", "Share text") : ""}${b("copyrecipe", "copy", "Copy text")}`);
  }
  if (!$("img", box)) box.innerHTML = "<p>Making the PDF…</p>"; box.setAttribute("aria-busy", "true"); // the picture before stays until the new one is there
  let page, blob, lost = false; try { page = await recipePage({ ...cardOf(r, n), ...(r.image ? {} : { photo: null }), spare: null, lost: () => { lost = true; } }); blob = await recipePdf(page, r.title); } catch (e) { console.error("picture", e); blob = null; }
  if (!here()) return; box.removeAttribute("aria-busy");
  if (!blob) { box.innerHTML = "<p>The PDF could not be made here. You can still share the recipe as text.</p>"; return ways(""); }
  shot = { id, blob, png: page.png, urls: page.strips.map((p) => URL.createObjectURL(p.jpeg)) }; box.innerHTML = `<div class="onepage" role="img" aria-label="${esc(r.title)}">${shot.urls.map((u) => `<img src="${u}" alt="">`).join("")}</div>`; if (lost) toast("That site doesn't share its photo, so the PDF comes without it");
  const direct = !framed && navigator.canShare?.({ files: [pdfOf(r)] });
  ways(`${direct ? b("sendshot", "share", "Share PDF") : ""}${b("saveshot", "down", "Save PDF")}${shot.png ? b("copyshot", "copy", "Copy photo") : ""}`);
}
const pdfOf = (r) => new File([shot.blob], fileName(r, "pdf"), { type: "application/pdf" });
const fileName = (r, end) => `${plain(r.title).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "recipe"}.${end}`;

function noteDialog(r, note, step) {
  dialog(note ? "Edit note" : `Note on step ${step + 1}`, `<form class="notef" data-id="${r.id}" data-note="${esc(note?.id || "")}"><textarea id="note2" aria-label="Note">${esc(note?.text || "")}</textarea>${where(r, "where2", note ? note.step : step)}<div class="dlgrow"><button class="btn">${note ? "Save" : "Add note"}</button>${note ? `<button type="button" class="btn light danger" data-act="delnote" data-id="${r.id}" data-note="${esc(note.id)}">Delete note</button>` : ""}</div></form>`);
  $("#note2").focus();
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const noteWord = (text) => { const n = notesIn(text).length; return n > 1 ? `Add ${n} notes` : "Add note"; };
const addNote = (r, text, step) => { const all = notesIn(text), at = new Date().toISOString(); if (!all.length) return; store.change((s) => setNotes(s, r, (ns) => [...ns, ...all.map((t) => ({ id: newId(), text: t, step: step === "each" ? suggestStep(r, t) : step, at, by: "me" }))])); toast(all.length > 1 ? `${all.length} notes added` : step == null ? "Note added to the recipe" : `Note added to step ${step + 1}`); };
const stepOf = (sel) => { const v = $(sel).dataset.v; return v === "" ? null : v === "each" ? v : +v; };
// The first press on Save puts a recipe in the favourites at once. From then on it opens this list, to put it in cookbooks too.
function saveDialog(id) {
  const row = (attrs, rs, name, has) => `<button class="mini" ${attrs} data-id="${esc(id)}" aria-pressed="${has}">${cover(rs)}<span>${name}<small>${count(rs.length)}</small></span><i class="tick">${icon("check")}</i></button>`;
  dialog("Save in", `<button class="btn light newin" data-act="newbook" data-id="${esc(id)}">${icon("plus")}New cookbook</button><div class="pick many saves">${row('data-act="fav"', favourites(), "Favourite recipes", !!store.state.user[id]?.fav)}${openBooks().filter(([, b]) => !fromLink(id) || !openBook(b) || b.recipes.includes(id)).map(([k, b]) => row(`data-act="inbook" data-book="${esc(k)}" data-from="recipe"`, recipesIn(b), esc(b.name), b.recipes.includes(id))).join("")}</div><div class="bar"><button class="btn" data-act="close">Done</button></div>`);
}
const ticked = (b, has, n) => { b.setAttribute("aria-pressed", has); $("small", b).textContent = count(n); };
function fillDialog(book) {
  const b = booksOf(store.state)[book], top = $("#dlg").scrollTop;
  const q = $("#fillq")?.dataset.book === book ? $("#fillq").value : "";
  dialog(`Add to ${esc(b.name)}`, `<div class="fillq"><label>${icon("search")}<input id="fillq" type="search" data-book="${esc(book)}" autocomplete="off" value="${esc(q)}" placeholder="Search my recipes and my friends'" aria-label="Search my recipes and my friends'"></label></div><div id="fills" aria-live="polite">${fills(book, q)}</div>`);
  $("#dlg").scrollTop = top; if (matchMedia("(hover:hover)").matches) $("#fillq").focus({ preventScroll: true });
}
// Yours first. What friends have stands apart, with their badge, and comes with a copy of your own.
function fills(book, q) {
  const b = booksOf(store.state)[book], fits = searchFor(q, RECIPES), inTitle = (r) => fits(r)?.at < 10, first = (all, of) => (q.trim() ? [...all.filter((x) => inTitle(of(x))), ...all.filter((x) => !inTitle(of(x)))] : all), mine = first(findRecipes(RECIPES, q).filter((r) => !openBook(b) || !fromLink(r.id) || b.recipes.includes(r.id)), (r) => r), guests = recipesIn(b).filter((r) => r.theirs && inTitle(r)), theirs = first(findTheirs(store.state, q, {}).filter((x) => !b.recipes.includes(x.r.id) || recipe(x.r.id)), (x) => x.r), cut = q.trim() && theirs.length && mine.length > 7 && view.allMine !== q ? 5 : 1e6, by = (r) => store.state.user[r.id]?.by;
  const row = (r, has, attrs, sub) => `<button class="mini" ${attrs} data-book="${esc(book)}" aria-pressed="${has}">${pic(r)}<span>${esc(r.title)}${sub}</span>${icon(has ? "check" : "plus")}</button>`;
  const inside = guests.length ? `<section><h3>Added by others <small>${guests.length}</small></h3><div class="pick">${guests.map((r) => row(r, true, `data-act="inbook" data-id="${esc(r.id)}"`, `<small class="who2">${dot(r.theirs.f)}${esc(r.theirs.f.name)}</small>`)).join("")}</div></section>` : "";
  if (!mine.length && !theirs.length && !guests.length) return `<p class="none">Nothing found for "${esc(q)}".</p>`;
  const fr = theirs.length ? `<section class="fr"><h3>From friends <small>${theirs.length}</small></h3><div class="pick">${theirs.map((x) => { const copy = myCopy(store.state, x.f, x.r); return row(x.r, !!copy && b.recipes.includes(copy), `data-act="theirsinbook" data-id="${esc(theirId(x))}"`, `<small class="who2">${dot(x.f)}${esc(x.f.name)}${x.f.example ? ", example" : ""}</small>`); }).join("")}</div></section>` : "";
  const own = mine.length ? `<section><h3>Your recipes <small>${mine.length}</small></h3><div class="pick">${mine.slice(0, cut).map((r) => row(r, b.recipes.includes(r.id), `data-act="inbook" data-id="${r.id}"`, r.of ? `<small>Added by ${esc(whose(r.of).name)}</small>` : by(r) ? `<small>Your copy from ${esc(by(r).name)}</small>` : "")).join("")}</div>${mine.length > cut ? `<button class="link" data-act="allmine">Show ${mine.length - cut} more</button>` : ""}</section>` : "";
  return inside + (q ? own + fr : fr + own); // with nothing typed your own list is long, so friends would never be seen under it
}
// Reading a recipe in another language. The original stays as it is; diet, amounts and the shopping list work from it.
const TONGUES = { en: "English", fr: "Français", es: "Español", it: "Italiano", de: "Deutsch", pt: "Português", nl: "Nederlands", ca: "Català", pl: "Polski", ro: "Română", sv: "Svenska", da: "Dansk", el: "Ελληνικά", tr: "Türkçe", uk: "Українська", ar: "العربية", hi: "हिन्दी", zh: "中文", ja: "日本語", ko: "한국어", vi: "Tiếng Việt" };
view.tongue = {};
const holds = (r) => [...friendsOf(store.state), ...Object.values(visitors), ...Object.values(passed)].find((x) => x.recipes.includes(r));
const tongueKey = (r) => { const f = holds(r); return f ? `theirs-${f.id}.${r.id}` : r.id; };
function tongueOf(r) {
  const x = view.tongue[tongueKey(r)], t = (s) => (x && Object.hasOwn(x.words, s) ? x.words[s] : s), fresh = x?.fresh; 
  return { t, ing: (i) => (x ? { ...i, name: t(i.name), unit: t(i.unit), prep: t(i.prep) } : i), cls: fresh ? "tr" : "", attrs: x ? `lang="${x.to}" dir="${x.to === "ar" ? "rtl" : "ltr"}"` : "",
    bar: (id) => (x ? `<div class="tongue">${icon("globe")}<b lang="${x.to}">${TONGUES[x.to]}</b><small>Translated automatically</small><button class="link" data-act="untongue" data-id="${esc(id)}">Show original</button></div>` : "") };
}
const wordsOf = (r) => [...new Set(["Ingredients", "Directions", r.title, r.intro, ...asCooked(r).ingredients.flatMap((i) => [i.name, i.prep, /^(?:g|kg|mg|ml|cl|dl|l)?$/.test(i.unit || "") ? "" : i.unit]), ...r.steps, ...notesOf(r, userOf(store.state, r)).map((x) => x.text)].filter(Boolean))];
function tongueDialog(id, why = "") {
  const first = [settings().tongue, ...navigator.languages.map((l) => l.slice(0, 2))].filter((k, i, all) => TONGUES[k] && all.indexOf(k) === i), now = view.tongue[id]?.to;
  dialog("Translate", `${why ? `<p class="oops" role="alert">${why}</p>` : ""}<div class="tongues">${[...first, ...Object.keys(TONGUES).filter((k) => !first.includes(k))].map((k) => `<button data-act="tongue" data-id="${esc(id)}" data-k="${k}" lang="${k}" aria-pressed="${k === now}">${TONGUES[k]}${k === now ? icon("check") : ""}</button>`).join("")}</div>`);
}
async function translateTo(id, to) {
  const r = anyRecipe(id), texts = wordsOf(r), at = `tongue-${id}-${to}`, wait = `<div class="busy2" role="status"><img src="${faceSrc()}" alt=""><p>Translating to <b lang="${to}">${TONGUES[to]}</b></p><button class="btn light" data-act="close">Cancel</button></div>`;
  let words = null; try { words = JSON.parse(kept(at)); } catch {}
  if (!words || texts.some((t) => !Object.hasOwn(words, t))) {
    const stop = (photoStop = new AbortController()); dialog("Translate", wait);
    try { const got = await askServer("translate", { to, texts }, stop.signal); words = Object.fromEntries(texts.map((t, i) => [t, got.texts[i]])); kept(at, JSON.stringify(words)); }
    catch (e) { if (!stop.signal.aborted) { photoStop = null; tongueDialog(id, serverWhy(e)); } return; }
    photoStop = null;
  }
  $("#dlg").close(); view.tongue[id] = { to, words, fresh: true }; if (settings().tongue !== to) store.change((s) => setApp(s, "settings", { tongue: to })); render(); view.tongue[id].fresh = false;
}
// All tags. For a recipe a press puts one on or takes it off, and typing finds a tag or makes a new one. Editing is a
// view of its own: drag to sort or move, press for the name, colour and category, drop on the bin to delete.
function tagDialog(id, editing = !id) {
  applyChanges();
  const r = !editing && recipe(id), box = $("#dlg"), top = box.classList.contains("wide") ? box.scrollTop : 0, typed = r ? $("#newtag")?.value || "" : "";
  const chip = (g, t) => {
    const sel = r && (tagsNow(id)[g] || []).includes(t), c = dress(g, t);
    return r ? `<button type="button" class="tag ${sel ? "on" : ""}" ${paint(c)} aria-pressed="${sel}" data-act="settag" data-id="${id}" data-g="${g}" data-t="${esc(t)}">${esc(t)}${icon(sel ? "check" : "plus")}</button>`
      : `<button type="button" class="tag" ${paint(c)} data-drag="${esc(t)}" data-from="${g}" data-act="tagform" data-id="${id || ""}" data-g="${g}" data-t="${esc(t)}" aria-label="Edit ${esc(t)}">${icon("grip")}${esc(t)}</button>`;
  };
  dialog(editing ? "Edit tags" : "Tags", `<div class="tagger ${editing ? "editing" : ""}">${editing ? `<div class="tagbar"><button class="btn" data-act="tagform" data-id="${id || ""}">${icon("plus")}Create new tag</button></div>` : `<form class="tagf" data-id="${id}"><label class="field">${icon("search")}<input id="newtag" maxlength="24" autocomplete="off" aria-label="Find or add a tag" placeholder="Find a tag or add a new one"></label></form><div id="mktag" aria-live="polite"></div>`}
    ${Object.entries(GROUPS).map(([g, name]) => `<section data-zone="${g}"><h3>${name}</h3><div class="tags">${tagsIn(g).map((t) => chip(g, t)).join("")}${editing ? `<button class="addin" data-act="tagform" data-id="${id || ""}" data-g="${g}" aria-label="New tag in ${name}" title="New tag in ${name}">${icon("plus")}</button>` : ""}</div></section>`).join("")}</div>
    ${editing ? `<div class="binzone" data-zone="bin" aria-hidden="true">${icon("trash")}Drop to delete</div>` : ""}
    <div class="bar tagend">${editing ? "" : `<button class="btn light" data-act="tags" data-id="${id}" data-edit="1">${icon("edit")}Edit tags</button>`}<button class="btn" data-act="${editing && id ? "tags" : "close"}" data-id="${id || ""}">Done</button></div>`);
  box.classList.add("wide"); box.scrollTop = top; if (typed) { $("#newtag").value = typed; siftTags(); }
}
const sameTag = (text) => allTags().find(([, t]) => plain(t) === plain(text));
// While typing: only the tags that fit stay, and a name that isn't there yet can be added.
function siftTags() {
  const text = $("#newtag").value.trim(), known = sameTag(text);
  document.querySelectorAll(".tagger section").forEach((sec) => { let n = 0; sec.querySelectorAll(".tag").forEach((b) => { b.hidden = !!text && !plain(b.dataset.t).includes(plain(text)); n += !b.hidden; }); sec.hidden = !n; });
  $("#mktag").innerHTML = text && !known ? `<button data-act="maketag">${icon("plus")}<span>Add <b>${esc(cap(text))}</b></span><small>${GROUPS[guessGroup(text)]}</small></button>` : "";
}
// One tag: name, category and colour, with the tag itself on top as it will look.
function tagForm(d) {
  const f = view.tag, c = f.colour ? inkOf(f.colour) : f.g === "theme" ? (colourTag(f.t || f.name), LOOK[f.t || f.name]) : null;
  const uses = f.t ? RECIPES.filter((x) => (x.tags[f.from] || []).includes(f.t)).length : 0;
  dialog(f.t ? "Edit tag" : "New tag", `<form class="tagone"><div class="seen"><span class="tag" ${paint(c)}>${esc(f.name || "New tag")}</span>${f.t ? `<small>${uses ? `On ${count(uses)}` : "No recipes yet"}</small>` : ""}</div>
    <label class="fill"><b>Name</b><input class="field" id="tagname" maxlength="24" autocomplete="off" value="${esc(f.name)}"></label><p class="oops" role="alert"></p>
    <h3 id="tc">Colour</h3><div class="swatches" role="group" aria-labelledby="tc">${f.g === "theme" ? "" : `<button type="button" class="blank" data-act="tagcolour" data-k="" aria-pressed="${!f.colour}" aria-label="No colour" title="No colour"></button>`}${Object.entries(PALETTE).map(([k, [n, b, t]]) => `<button type="button" style="--c:var(--${b});--t:var(--${t})" data-act="tagcolour" data-k="${k}" aria-pressed="${f.colour === k}" aria-label="${n}" title="${n}">A</button>`).join("")}</div>
    <h3 id="tg">Category</h3><div class="tags" role="group" aria-labelledby="tg">${Object.entries(GROUPS).map(([g, name]) => `<button type="button" class="tag ${g === f.g ? "on" : ""}" data-act="tagplace" data-g="${g}" aria-pressed="${g === f.g}">${name}</button>`).join("")}</div>
    <div class="bar tagend">${f.t ? `<button type="button" class="btn light" data-act="deltag" data-id="${f.id}" data-g="${f.from}" data-t="${esc(f.t)}">${icon("trash")}Delete</button>` : ""}<button type="button" class="btn light" data-act="tags" data-id="${f.id}" data-edit="1">Cancel</button><button class="btn">${f.t ? "Save" : "Create tag"}</button></div></form>`);
}
const setGone = (list) => store.change((s) => setApp(s, "tags", { gone: list }));
const keptTags = (id, tags) => { const u = store.state.user[id] || {}; return { tags, ...(!u.tags || u.hints ? { hints: true } : {}) }; }; // tags chosen by hand: the quiet guesses stay behind them
const setTags = (id, tags) => { if (route()[0] === "edit") { picked[id] = tags; paintTags(id); } else store.change((s) => setUser(s, id, keptTags(id, tags))); tagDialog(id); };
function nameDialog(book, recipeId) {
  const b = book && booksOf(store.state)[book];
  dialog(b ? "Rename or delete" : "New cookbook", `<form class="bookf" data-book="${esc(book || "")}" data-id="${recipeId || ""}"><input class="field" id="bookname" maxlength="60" autocomplete="off" aria-label="Cookbook name" placeholder="Name" value="${esc(b?.name || "")}"><div class="dlgrow"><button class="btn">${b ? "Save name" : "Create"}</button>${b ? `<button type="button" class="btn light danger" data-act="delbook" data-id="${esc(book)}">Delete cookbook</button>` : ""}</div></form>`);
  $("#bookname").focus();
}
function closeMenu(focus) { const m = $("#menu"); if (m.hidden) return; m.hidden = true; const b = $("[aria-haspopup][aria-expanded=true]"); b?.setAttribute("aria-expanded", "false"); if (focus) b?.focus(); }
function openMenu(b) {
  const m = $("#menu"), here = route()[0], box = b.getBoundingClientRect();
  m.innerHTML = `<p>${esc(profile().name)}</p>${[["cook", "user", "My cook page"], ["cookbooks", "book", "Cookbooks"], ["planner", "calendar", "Week planner"], ["list", "cart", "Shopping list"], ["seasons", "sun", "Seasonal calendar"], 0, ["settings", "sliders", "Settings"]].map((x) => x ? `<a href="#${x[0]}" ${here === x[0] ? 'aria-current="page"' : ""}>${icon(x[1])}${x[2]}</a>` : "<hr>").join("")}<button type="button" class="danger" data-act="logout">${icon("logout")}Log out</button>`;
  m.style.top = `${box.bottom + 8}px`; m.style.right = `${Math.max(16, document.documentElement.clientWidth - box.right)}px`;
  m.style.removeProperty("--from"); m.setAttribute("aria-label", "My menu"); m.hidden = false; view.menuAt = scrollY; b.setAttribute("aria-expanded", "true"); $("a", m).focus({ preventScroll: true });
}
// The ... of a recipe: what is done with the whole of it.
const dots3 = (id) => `<button class="ia dots3" data-act="dots" data-id="${esc(id)}" aria-label="More" title="More" aria-haspopup="true" aria-expanded="false">${icon("dots")}</button>`;
function openDots(b, id) {
  const r = anyRecipe(id);
  popMenu(b, [...(mayShare(id) ? [["send", "share", "Share"]] : []), ...(empty(r) ? [] : [...(mayPrint(id) ? [["print", "print", "Print"]] : []), ...(helped ? [["translate", "globe", "Translate"]] : [])]), ...(id.startsWith("theirs-") ? [] : [["bin", "trash", "Delete recipe"]])].map(([act, ic, l]) => `<button type="button" data-act="${act}" data-id="${esc(id)}" ${act === "bin" ? 'class="danger"' : ""}>${icon(ic)}${l}</button>`).join(""));
}
function popMenu(b, html) {
  const m = $("#menu"), box = b.getBoundingClientRect(), w = document.documentElement.clientWidth, right = Math.min(Math.max(16, w - box.right - 200), w - 286); m.innerHTML = html;
  m.hidden = false; const high = m.offsetHeight; m.style.top = `${box.bottom + 16 + high > innerHeight ? Math.max(8, box.top - high - 8) : box.bottom + 8}px`; m.style.right = `${right}px`; m.style.setProperty("--from", `${box.left + box.width / 2 - (w - right - 270)}px`); m.setAttribute("aria-label", "More");
  view.menuAt = scrollY; b.setAttribute("aria-expanded", "true"); $("button", m).focus({ preventScroll: true });
}
// A friend's recipe is theirs to pass on. It can be shared from here once they sent it to me, it is in a cookbook we share, or I saved it myself.
// One that came with a link is only for reading and cooking. A copy of it stays private too: "by" remembers the link (passKey).
const fromLink = (id) => /^l[0-9a-f]{32}$/.test(recipe(id)?.by?.person || ""), openBook = (b) => !!b.of || (b.with || []).length > 0;
const stays = () => toast("This recipe came from a link, so it can't be shared");
const mayShare = (id) => {
  if (!id.startsWith("theirs-")) return !!recipe(id) && !fromLink(id); const x = friendRecipe(store.state, id.slice(7)); if (!x) return false; const { f, r } = x;
  return !f.link && (!!myCopy(store.state, f, r) || guestRecipe(r.id)?.f.id === f.id || handed.some((h) => h.kind === "recipe" && h.from === f.id && h.item === r.id));
};
// Printing asks for the same, but a recipe that came with a link was sent to me, so that one can be printed.
const mayPrint = (id) => (id.startsWith("theirs-") ? mayShare(id) || !!friendRecipe(store.state, id.slice(7))?.f.link : !!recipe(id));
const anyRecipe = (id) => (id.startsWith("theirs-") ? friendRecipe(store.state, id.slice(7))?.r : recipe(id));

const booksWith = (id) => Object.entries(booksOf(store.state)).filter(([, b]) => (b.with || []).includes(id));
const inList = (id) => { const l = store.state.list[`r-${id}`]; return !!l && !l.off; };
const isListed = (name) => { const key = product(name).key; return shoppingList(store.state, cooking()).some((l) => l.key === key && !l.is); };
const lineOf = (key) => shoppingList(store.state, cooking()).find((l) => l.key === key);
const addItem = (text) => store.change((s) => { const key = product(readIngredient(text).name).key, mark = s.list[`c-${key}`]; return setList(addTyped(s, text, newId()), mark ? { [`c-${key}`]: { off: true } } : {}); });
// A recipe going on the list brings back lines of it that were taken off or ticked before.
const listRecipe = (s, r, n) => setList(addRecipeToList(s, r.id, n), Object.fromEntries(shoppingOf(r, n).map((x) => `c-${x.key}`).filter((k) => s.list[k]).map((k) => [k, { off: true }])));
// Sending something to friends: pick them, add a little note, and it is on their home page the next time they open the app.
const nameList = (l) => (l.length < 3 ? l.join(" and ") : `${l.length} friends`);
const chosen = (kind, id) => (view.hand?.kind === kind && view.hand.id === id ? view.hand : (view.hand = { kind, id, to: [], note: "" }));
const handLabel = (h) => `${h.kind === "book" ? "Share with" : "Send to"} ${esc(nameList(h.to.map((k) => store.state.people[k]?.name || EXAMPLE.name)))}`;
const handForm = (h) => `<form class="handf ${h.to.length ? "on" : ""}" novalidate${h.to.length ? "" : " inert"}><div><div class="saynote">${face()}<textarea id="handnote" rows="2" maxlength="300" aria-label="Message" placeholder="I think you're gonna like this">${esc(h.note)}</textarea></div><button class="btn">${h.to.length ? handLabel(h) : "Send"}</button><p class="oops" role="alert"></p></div></form>`;
const canGet = () => { const l = Object.entries(peopleOf(store.state)).filter(([, p]) => p.uid && p.joined); return l.length || cloud.on ? l : friendsOf(store.state).filter((f) => f.example).map((f) => [f.id, f]); };
function sendBox(id) {
  const l = canGet(), h = chosen("recipe", id); if (!l.length || id.startsWith("theirs-")) return "";
  return `<div class="handbox"><h3>To a friend</h3><div class="faces" role="group" aria-label="Friends">${l.map(([k, p]) => `<button type="button" data-act="handto" data-p="${esc(k)}" aria-pressed="${h.to.includes(k)}">${avatar(p)}<span>${esc(p.name)}</span></button>`).join("")}</div>${handForm(h)}</div>`;
}
const linkRow = (id) => { if (id.startsWith("theirs-")) return ""; const on = !!store.state.app.links?.[id]; return `<div class="linkrow ${on ? "on" : ""}"><h3>General access</h3><button class="switch" role="switch" data-act="${on ? "unlink" : "linkon"}" data-id="${esc(id)}" aria-checked="${on}"><span class="ring">${icon(on ? "globe" : "lock")}</span><span>Anyone with the link<small>${on ? "Can see the recipe" : "Off"}</small></span><i></i></button></div>`; };
const paintLink = (id) => { const l = $("#dlg .linkrow"), had = l?.contains(document.activeElement); if (!l) return; l.outerHTML = linkRow(id); if (had) $("#dlg .linkrow .switch").focus({ preventScroll: true }); };
async function handOver(f) {
  const h = view.hand, btn = $(".btn", f), oops = $(".oops", f), book = h.kind === "book", names = nameList(h.to.map((k) => store.state.people[k]?.name || EXAMPLE.name)); if (!h?.to.length || btn.disabled) return;
  const uids = h.to.map((k) => store.state.people[k]).filter((p) => p?.uid && p.joined).map((p) => p.uid); h.note = $("textarea", f).value.trim(); oops.textContent = "";
  if (!cloud.on && !book) { $("#dlg").close(); return void toast(`${names} is an example, so nothing was sent`); }
  if (book) for (const k of h.to) if (!sharedWith(store.state, booksOf(store.state)[h.id].with).includes(k)) { if (await toggleShare(h.id, k) === false) return; }
  btn.disabled = true; let got = 0; try { got = uids.length && cloud.on ? await cloud.hand(uids, h.kind, h.id, h.note) : 0; } catch (e) { got = -1; }
  if (!book && got < 1) { btn.disabled = false; oops.textContent = "It couldn't be sent. Try again in a moment."; return; }
  view.hand = null; if (f.isConnected) $("#dlg").close(); render(); toast(!book ? `Sent. ${names} will see it on the home page.` : got < 0 && h.note ? `Shared with ${names}, but your note couldn't be sent` : `Shared with ${names}`);
}
// The colours of the landing, one further on, so that the block stands out below it and changes along. Never the colour of who sent it.
const NEAR = { lime: /lime|green/, orange: /orange/, purple: /purple|violet/, black: /black|brown/ };
const heyGround = (p, n) => { const all = Object.keys(GROUND), at = all.indexOf(homeGround()), l = [...all.slice(at + 1), ...all.slice(0, at)].filter((g) => !NEAR[g].test(faceOf(p))); return l[n % l.length]; };
// What friends sent me, at the top of the home page: who, what they say about it, and the recipe or cookbook.
function handedBox() {
  let n = 0;
  const l = (cloud.on ? handed : view.noHey || settings().example === false ? [] : [{ id: "example", from: EXAMPLE.id, kind: "recipe", item: "lentil-soup", note: "I think you're gonna like this", r: EXAMPLE.recipes.find((r) => r.id === "lentil-soup") }]).filter((x) => !x.closed).map((x) => {
    const p = store.state.people[x.from] || (x.from === EXAMPLE.id ? EXAMPLE : null), b = x.kind === "book" ? booksOf(store.state)[x.item] : null; if (!p || p.off || (x.kind === "book" ? !b?.of : myCopy(store.state, { id: x.from }, x.r))) return "";
    const rs = b ? recipesIn(b) : [], mine = x.r && isMate(x.from) && RECIPES.some((r) => r.id === x.r.id), href = b ? `#book-${esc(x.item)}` : mine ? `#recipe-${esc(x.item)}` : `#theirs-${esc(x.from)}.${esc(x.item)}`, what = b ? "a cookbook" : "a recipe";
    return `<article class="hey ${heyGround(p, n++)}" data-hey="${esc(x.id)}">${avatar(p, "who3")}<div class="bub"><small><b>${esc(p.name)}</b> ${b ? "shared" : "sent you"} ${what}${b ? " with you" : ""}</small>${x.note ? `<p>${esc(x.note)}</p>` : ""}</div><a class="gift" href="${href}">${b ? cover(rs) : pic(x.r)}<span><b>${esc(b ? b.name : x.r.title)}</b><small>${b ? count(rs.length) : quick(x.r) || esc(x.r.tags.dish[0] || "Recipe")}</small></span>${icon("next")}</a><button class="round" data-act="closehey" data-id="${esc(x.id)}" aria-label="Dismiss what ${esc(p.name)} sent" title="Dismiss">${icon("x")}</button></article>`;
  }).filter(Boolean);
  const d = $("#hero .down"), who = [...new Set(l.map((x) => /<small><b>(.*?)<\/b>/.exec(x)[1]))], face1 = l.length ? /<img[^>]*>/.exec(l[0])[0] : ""; // the landing says it too, since it covers the page
  if (d) d.innerHTML = l.length && cloud.on ? `${face1}<span>${who.length > 1 ? "Your friends" : who[0]} sent you something</span>` : "Scroll down";
  return l.length ? `<section class="heys ${l.length > 1 ? "many1" : ""}" aria-label="From your friends">${l.join("")}</section>` : "";
}
// Who a cookbook is shared with. Nobody is in it by themselves, the people at home neither, but they come first in the list.
function shareDialog(id, fresh) { // fresh: someone who was just added and needs an invitation
  const book = booksOf(store.state)[id], ids = sharedWith(store.state, book.with), ps = Object.entries(peopleOf(store.state)).filter(([k, p]) => isMate(k) || !(p.home && !p.joined)).sort(([a], [b]) => isMate(b) - isMate(a)), h = chosen("book", id); h.to = h.to.filter((k) => !ids.includes(k));
  const row = (p, what, end = "") => `<li>${avatar(p)}<span>${esc(p.name)}<small>${what}</small></span>${end}</li>`, others = ps.filter(([k]) => !ids.includes(k));
  const out = (k, l, name) => `<button class="btn light" data-act="sharewith" data-id="${esc(id)}" data-p="${esc(k)}" aria-label="${name}">${l}</button>`, maker = book.of ? someone(store.state, ids[0]) : null, you = { ...profile(), name: "You" };
  const people = [maker ? row(maker, "Made this cookbook") : row(you, "Made this cookbook"), ...(maker ? [row(you, "Can edit", out("me", "Leave", `Leave ${esc(book.name)}`))] : []), ...ids.slice(maker ? 1 : 0).map((k) => { const p = someone(store.state, k); return row(p, p.joined || isMate(k) || maker ? "Can edit" : "Invite pending", out(k, "Remove", `Remove ${esc(p.name)}`)); })].join("");
  const more = maker ? `<p class="short"><a href="#settings-friends">Invite a new friend</a></p>` : "";
  dialog("Who has access", `<p>${esc(book.name)}</p><ul class="having">${people}</ul><h3 class="sharetoo">Share with ${ids.length ? "someone else" : "someone"}</h3>${others.length ? `<div class="pick">${others.map(([k, p]) => { const on2 = h.to.includes(k); return `<button class="mini person" data-act="handto" data-id="${esc(id || "")}" data-p="${esc(k)}" aria-pressed="${on2}">${avatar(p)}<span>${esc(p.name)}</span>${icon(on2 ? "check" : "plus")}</button>`; }).join("")}</div>${handForm(h)}` : ""}
    ${more || `<form class="personf" novalidate data-share="${esc(id || "")}" data-on="1">${inviteBox("Email address")}</form>${fresh ? `<div class="newcomer">${linkCard(fresh)}</div>` : ""}`}`);
}
function toggleShare(id, p) { // false, later, when the server didn't take it
  const b = booksOf(store.state)[id]; if (b.of) return cloud.access(b.of, id, p === "me" ? cloud.who() : someone(store.state, p).uid, p !== "me" && !b.with.includes(p)).then(() => true, () => { toast("Something went wrong. Try again."); return false; });
  const kept1 = b.recipes.filter((x) => !fromLink(x)), out = b.recipes.length - kept1.length, adds = !sharedWith(store.state, b.with).includes(p); // what came with a link leaves a cookbook that is shared
  store.change((s) => { const had = sharedWith(s, booksOf(s)[id].with); return setBook(s, id, { with: had.includes(p) ? had.filter((x) => x !== p) : [...had, p], ...(adds && out ? { recipes: kept1 } : {}) }); });
  if (adds && out) toast(`${out === 1 ? "1 recipe" : `${out} recipes`} from a link stayed out of ${b.name}`);
}
// Someone is invited by email. Until they join, their name is taken from the address.
const inviteBox = (label, id = "person") => `<div><input class="field" id="${id}" type="email" inputmode="email" maxlength="120" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="name@example.com" aria-describedby="no${id}"${label ? ` aria-label="${label}"` : ""}><button class="btn">Invite</button></div><p class="oops" id="no${id}" role="alert"></p>`;
const nameFrom = (mail) => mail.split("@")[0].split("+")[0].split(/[._\d-]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ").slice(0, 40) || mail.split("@")[0];
function addPerson(mail, home) {
  const known = Object.entries(store.state.people).find(([, p]) => p.mail?.toLowerCase() === mail.toLowerCase()), n = Object.keys(store.state.people).length, id = known ? known[0] : `p${newId()}`;
  store.change((s) => setPerson(s, id, known ? { off: false, home: !!home } : { ...(home ? { home } : {}), name: nameFrom(mail), mail, colour: PEOPLE[n % PEOPLE.length] })); return id;
}
const dayOf = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
const invited = (p) => (!p.mail || p.joined ? "" : p.sent ? `, invited ${dayOf(p.sent)}` : p.link ? `, link copied ${dayOf(p.link.at)}` : ", not invited yet");
const letterTo = (id) => letter({ from: safeName(profile().name) || "A friend", home: store.state.people[id]?.home, book: safeName(booksWith(id)[0]?.[1].name, 60), link: "#", base: "" });
// Only the server sends invitations, and only its yes counts as sent.
async function invite(id, book) {
  const p = store.state.people[id], say = (patch) => store.change((s) => setPerson(s, id, patch));
  if (!mailing) { if (book !== undefined) shareDialog(book, id); else dialog(`Invite ${esc(p.name)}`, linkCard(id)); return false; }
  view.posting = id; render(); let res;
  try { res = await account.invite(p.mail, book || booksWith(id)[0]?.[0], p.home); } catch (e) { res = { error: e?.code || "busy" }; }
  view.posting = ""; if (res?.sent) { say({ sent: res.sent, fail: "" }); toast(`Invitation sent to ${p.mail}`); return true; }
  say({ fail: res?.error === "many" ? "many" : "busy" }); render(); toast(`The invitation to ${p.mail} didn't go out`); return false;
}
// Without emails, or next to them: a link to send in any chat. It is made by the server, works for one person and for 14 days, so the same one is used again for a while.
const linkButton = (id, plain) => `<button class="${plain ? "link" : "btn"}" data-act="copylink" data-id="${esc(id)}">Copy invitation link</button>`;
const linkCard = (id) => `<p>A link for ${esc(store.state.people[id].name)}. It works once, for 14 days.</p><div class="again2">${linkButton(id)}</div>`;
// The same link for every friend. It keeps working until a new one is made.
const linkForAll = () => `<section class="sentto forall"><div><h3>One link for all your friends</h3></div><div class="again2"><button class="btn" data-act="copyall">Copy my link</button>${store.state.app.friendlink ? `<button class="link" data-act="newlink">Create new link</button>` : ""}</div></section>`;
async function linkFor(id) {
  const p = store.state.people[id], kept = p.link, home = !!p.home; if (kept && !!kept.home === home && (home || !p.uid) && Date.now() - kept.at < 12 * 864e5) return joinUrl(kept.id);
  const made = await account.link(p.mail, booksWith(id)[0]?.[0], home); store.change((s) => setPerson(s, id, { link: { id: made, at: Date.now(), ...(home ? { home } : {}) } })); return joinUrl(made);
}
// The home, on top of the friends: who lives in it, or how to start one.
const hello = () => esc(both([...atHome.mates.map((m) => m.name), "you"]));
const waitingFor = () => Object.entries(peopleOf(store.state)).filter(([id, p]) => p.home && !isMate(id));
function homeBox() {
  const mates = atHome.mates, w = waitingFor(), asks = w.map(([id, p]) => `<div class="sentto" role="status"><p>${p.link?.home ? `You copied a link for <b>${esc(p.name)}</b> on ${dayOf(p.link.at)}. They haven't accepted yet.` : p.sent ? `The invitation went to <b>${esc(p.mail)}</b> on ${dayOf(p.sent)}. They haven't accepted yet.` : `<b>${esc(p.name)}</b> isn't in your home yet.`}</p><div class="again2">${linkButton(id)}<button class="link" data-act="uninvite" data-id="${esc(id)}">Cancel invitation</button></div></div>`).join("");
  const me = CHARACTERS.includes(profile().me) ? profile().me : "tall-purple", all = [me, ...mates.map((m) => m.face)], mid = (all.length - 1) / 2;
  const box = (title, text, rest, scene) => `<section class="table hearth"><div><h2>${title}</h2><p>${text}</p>${rest}</div>${scene}</section>`;
  if (!mates.length) return box("Cook together at home", "Share your recipes, week and shopping list.", asks || homeForm(), highFive(me, /^round/.test(me) ? "tall-lime" : "round-lime"));
  const scene = mates.length === 1 ? highFive(me, all[1]) : `<div class="huddle guests" aria-hidden="true">${all.map((n, i) => `<span>${onBlack(looking(n, Math.sign(mid - i) * .95, i === mid ? 1 : -.1))}</span>`).join("")}</div>`;
  return box(`${hello()} cook together`, "You share recipes, your week and the shopping list. Cookbooks stay personal until you share them.", `<div class="${mates.length === 1 && !asks ? "inline" : ""}"><div class="again2">${mates.map((m) => `<a class="btn" href="#friend-${esc(matePid(m.id))}">${esc(m.name)}'s recipes</a>`).join("")}</div>${asks}<div class="again2 quiet">${mates.length < 5 && !asks ? `<button class="link" data-act="addmate">Add someone</button>` : ""}<button class="link" data-act="leavehome">Leave home</button></div></div>`, scene);
}
const homeForm = () => `<form class="personf" novalidate data-home="1"><label class="hid" for="mate">Email of who you cook with</label>${inviteBox("", "mate")}</form>`;
// The high five: the arms swing up, meet, and it sparks. Once when the page opens, and again when the mouse comes by.
let greeted = false;
function clap(svg) {
  if (still() || svg.dataset.on) return; svg.dataset.on = 1; const T = { duration: 900, easing: "linear" };
  const swing = "cubic-bezier(.5,0,.9,.5)";
  svg.querySelectorAll(".arm").forEach((a) => a.animate([{ transform: "rotate(0)", easing: "ease-out" }, { transform: "rotate(-34deg)", offset: .36, easing: swing }, { transform: "rotate(3deg)", offset: .56, easing: "ease-out" }, { transform: "rotate(-4deg)", offset: .72, easing: "ease-in-out" }, { transform: "rotate(0)" }], T));
  svg.querySelectorAll(".who1").forEach((a) => a.animate([{ transform: "none", easing: "ease-out" }, { transform: "rotate(-5deg) scale(1.03,.96)", offset: .36, easing: swing }, { transform: "rotate(3deg) scale(.98,1.04)", offset: .56, easing: "ease-out" }, { transform: "none" }], T));
  svg.querySelector(".spark").animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(.2)", opacity: 0, offset: .54 }, { transform: "scale(1.25)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], T).finished.catch(() => {}).then(() => { delete svg.dataset.on; });
}
// The cook page of a friend, or of somebody I live with: all recipes, cookbooks, favourites and friends.
function cookOf(id) {
  if (!isMate(id)) return friendsOf(store.state).find((f) => f.id === id); const m = atHome.mates.find((x) => matePid(x.id) === id);
  return { ...m, id, uid: m.id, mate: true, joined: true, recipes: RECIPES.filter((r) => r.of === m.id).sort((a, b) => a.title.localeCompare(b.title)) };
}
// Recipes by their ids: from their own cookbook, or mine when it is one of mine. What I can't see is left out.
const theirPicks = (p, ids) => [...new Set(ids)].map((id) => { const r = p.mate ? null : allOf(p).find((x) => x.id === id); return r ? { f: p, r } : recipe(id) ? { r: recipe(id) } : null; }).filter(Boolean);
const pickCard = (x, i) => (x.f ? theirCard(x, i) : card(x.r));
async function openShelf(p) {
  const uid = p.uid, had = shelved[uid]; if (!uid || !cloud.on || had?.on || (had && Date.now() - had.at < 12e4)) return; shelved[uid] = { ...had, on: true };
  try {
    const x = await cloud.shelf(uid) || {}, all = (l) => (Array.isArray(l) ? l.filter((y) => y && typeof y === "object") : []), ids = (l) => (Array.isArray(l) ? l.filter(goodId) : []);
    shelved[uid] = { at: Date.now(), books: all(x.books).filter((b) => goodId(b.id)).map((b) => ({ id: b.id, name: String(b.name || "Cookbook").slice(0, 60), recipes: ids(b.recipes) })), favs: ids(x.favs), friends: all(x.friends).map((f) => ({ uid: String(f.id || ""), name: String(f.name || "A friend").slice(0, 40), face: goodFace(f.face), known: f.known === true })), more: cloud.recipes(all(x.more).filter((m) => goodId(m.id))) };
  } catch { if (!shelved[uid]) return; shelved[uid] = { ...had, at: Date.now(), failed: !had?.books }; }
  if (["friend", "shelf", "theirs"].includes(route()[0]) && !$("#dlg").open) render();
}
function friendPage(id, at) {
  const p = cookOf(id), back = `<a class="back" href="#settings-friends">${icon("left")}Friends</a>`, name = esc(p.name);
  const ours = p.example ? [] : booksWith(id).map(asTile), share = p.example ? "" : `<button class="new" data-act="sharebook" data-id="${esc(id)}">${icon("plus")}Share a cookbook</button>`;
  const head = (line) => `${back}<div class="cook"><header style="--c:${GROUND[/lime/.test(faceOf(p)) ? "purple" : "lime"]}"><img src="assets/me-${faceOf(p)}.svg" alt=""><div><h1>${name}</h1><p>${line}</p></div></header>`;
  if (!p.joined && !p.example) return `${head("Hasn't joined yet")}<div class="none">${p.mail ? inviteCard(id, p) : ""}</div><h2>Shared cookbooks</h2><div class="grid">${ours.map(bookTile).join("")}${share}</div></div>`;
  setTimeout(openShelf, 0, p); const s = onShelf(p), here = !!s?.books, tab = ["books", "favourites", "friends"].includes(at) ? at : "all";
  const others = p.mate ? [] : here ? s.books.map((b) => [`#shelf-${esc(id)}/${esc(b.id)}`, esc(b.name), theirPicks(p, b.recipes).map((x) => x.r)]) : [], favs = here ? theirPicks(p, [...s.favs, ...s.books.flatMap((b) => b.recipes)]) : [], friends = here ? s.friends : [];
  const wait = here ? "" : s?.failed ? `<div class="none"><p>This can't be read right now.</p><button class="btn light" data-act="reshelf" data-id="${esc(id)}">Try again</button></div>` : ghosts(4);
  const tile = ([href, title, rs]) => `<div class="card book">${cover(rs)}<div class="body"><h3><a href="${href}">${title}</a></h3><p>${count(rs.length)}</p></div></div>`;
  const inside = {
    all: () => (p.recipes.length ? `<div class="grid">${p.recipes.map((r, i) => (p.mate ? card(r) : theirCard({ f: p, r }, i))).join("")}</div>` : !p.mate && unread(p) ? ghosts(4) : `<div class="none"><p>${name} hasn't added any recipes yet.</p></div>`),
    books: () => {
      const none = ours.length || others.length ? "" : `<p class="hint">You don't share any cookbooks yet.</p>`;
      return `${none}<div class="grid">${others.map(tile).join("")}${ours.map(bookTile).join("")}${share}</div>`;
    },
    favourites: () => wait || (favs.length ? `<div class="grid">${favs.map(pickCard).join("")}</div>` : `<div class="none"><p>${name} hasn't saved any favourites yet.</p></div>`),
    friends: () => wait || (friends.length ? `<div class="people">${friends.map(theirFriend).join("")}</div>` : `<div class="none"><p>${name} has no other friends yet.</p></div>`),
  };
  const tabs = [["all", "All recipes", p.recipes.length], ["books", "Cookbooks", ours.length + others.length], ["favourites", "Favourite recipes", here ? favs.length : null], ...(p.example || (p.mate && !friends.length) ? [] : [["friends", "Friends", here ? friends.length : null]])];
  return `${head(`${p.mate ? "You cook together · " : p.example ? "Example friend · " : ""}${count(p.recipes.length)}`)}${p.example ? exampleLine(p) : ""}
    <nav class="tabs" aria-label="${name}">${tabs.map(([k, l, n]) => `<a href="#friend-${esc(id)}${k === "all" ? "" : `/${k}`}" ${k === tab ? 'aria-current="page"' : ""}>${l}${n == null ? "" : ` <small>${n}</small>`}</a>`).join("")}</nav>${inside[tab]()}</div>`;
}
// Somebody on the Friends tab of a friend. Those who are my friends too open their own page.
function theirFriend(f) {
  const mine = f.known && Object.entries(peopleOf(store.state)).find(([, x]) => x.uid === f.uid)?.[0], who = `${avatar(f)}<span><b>${esc(f.name)}</b>${mine ? `<small>${mateIn(f.uid) ? "Cooks at home with you" : "Your friend too"}</small>` : ""}</span>`;
  return mine ? `<a class="person" href="#friend-${esc(mine)}">${who}${icon("next")}</a>` : `<div class="person still">${who}</div>`;
}
const joinUrl = (id) => `${location.origin}/join/${id}`; // wherever the app lives today. api/join.js tells the chat it is sent in who invites, and opens the app
function inviteCard(id, p) {
  const at = esc(p.mail), busy = view.posting === id, see = `<button class="link" data-act="seeinvite" data-id="${esc(id)}">Preview email</button>`, send = (l) => `<button class="btn" data-act="invite" data-id="${esc(id)}" ${busy ? "disabled" : ""}>${busy ? "Sending" : l}</button>`;
  if (!mailing && !p.sent) return `<div class="sentto" role="status"><p>${p.link ? `You copied a link for ${esc(p.name)} on ${dayOf(p.link.at)}. They haven't joined yet.` : `The link works once, for 14 days.`}</p><div class="again2">${linkButton(id)}</div></div>`;
  const [text, first] = p.fail ? [p.fail === "many" ? "You've reached today's invitation limit. Try again tomorrow." : `The invitation to <b>${at}</b> didn't go out.`, p.fail === "many" ? "" : send("Try again")] : p.sent ? [`The invitation went to <b>${at}</b> on ${dayOf(p.sent)}.`, mailing ? send("Resend") : ""] : [`<b>${at}</b> hasn't been invited yet.`, send("Send invitation")];
  return `<div class="sentto ${p.fail ? "bad" : ""}" role="status"><p>${text}</p><div class="again2">${first}${linkButton(id, true)}${see}</div></div>`;
}

// The list of towns is only loaded once someone starts typing their city.
let townsReady;
const loadTowns = () => (townsReady ??= new Promise((ok, no) => { const s = document.createElement("script"); s.src = "cities.js"; s.onload = ok; s.onerror = () => { townsReady = null; s.remove(); no(); }; document.head.append(s); }));
let offered = [];
async function offerPlaces() {
  const text = $("#city")?.value || "";
  try { await loadTowns(); } catch { if ($("#places")) $("#places").innerHTML = "<p>The list of towns didn't load. Try again in a moment.</p>"; return []; }
  if (!$("#city") || $("#city").value !== text) return offered; // typed on in the meantime
  offered = findPlaces(text, CITIES);
  $("#places").innerHTML = offered.length ? offered.map((p, i) => `<button type="button" data-act="place" data-i="${i}">${esc(placeName(p))}</button>`).join("") : flat(text).length > 2 ? "<p>I can't find that place. Try a bigger town nearby, or your country.</p>" : "";
  return offered;
}
function setPlace(p) {
  if (p && !p.covered) { $("#places").innerHTML = `<p>${esc(placeName(p))} isn't covered yet. The calendar only knows seasons in Europe.</p>`; return; }
  $("#city")?.blur(); offered = []; if ($("#dlg").open) $("#dlg").close();
  store.change((s) => setApp(s, "settings", { place: p && { city: p.city, country: p.country } })); view.sort = "";
  toast(p ? `Showing what is in season in ${countryName(p.country)}` : "City removed");
}

const acts = {
  edit: (d) => go(`#edit-${d.id}`),
  shelf(d) { view.shelf = d.k; render(); $(`.pagehd [data-k="${d.k}"]`).focus({ preventScroll: true }); },
  atopen(d, b) {
    const m = b.nextElementSibling; if (!m.showPopover) return; if (m.matches(":popover-open")) return m.hidePopover(); m.showPopover();
    const k = m.currentCSSZoom || 1, // the page is a little smaller on some screens
      at = b.getBoundingClientRect(), high = m.offsetHeight * k, wide = m.offsetWidth * k, below = innerHeight - at.bottom - 16 >= high || at.top - 16 < high; m.style.left = `${Math.max(12, Math.min(at.left, document.documentElement.clientWidth - wide - 12)) / k}px`;
    m.style.top = `${(below ? Math.min(at.bottom + 8, innerHeight - high - 8) : at.top - high - 8) / k}px`; m.style.setProperty("--y", below ? "0" : "100%"); m.classList.add("in"); ($("[aria-selected=true]", m) || $("[role=option],[role=menuitem]", m)).focus();
  },
  at(d, b) { const box = b.closest(".at"); setAt(box, d.v); b.closest(".atm").hidePopover?.(); $(".atb", box).focus({ preventScroll: true }); if (box.id === "where") draft.set($("#note").dataset.id, { text: $("#note").value, step: stepOf("#where"), chosen: true }); },
  share: (d) => { view.hand = null; shareDialog(d.id); },
  access(d) { shareDialog(d.id); },
  async sharewith(d, btn) {
    if (d.p === "me" && !d.sure) { const b = booksOf(store.state)[d.id]; return dialog("Leave this cookbook?", `<p>${esc(b.name)} goes away for you and stays for the others. Your recipes stay yours.</p><div class="dlgrow"><button class="btn" data-act="sharewith" data-id="${esc(d.id)}" data-p="me" data-sure="1">Leave</button><button class="btn light" data-act="close">Cancel</button></div>`); }
    const name = booksOf(store.state)[d.id].name; btn.disabled = true; const yes = await toggleShare(d.id, d.p); if (yes === false) { btn.disabled = false; return; }
    if (d.p === "me" || !booksOf(store.state)[d.id]) { $("#dlg").close(); go("#cookbooks"); return toast(`You left ${name}`); }
    if (!$("#dlg").open) return; shareDialog(d.id); $(`#dlg [data-p="${CSS.escape(d.p)}"]`)?.focus({ preventScroll: true }); },
  sharelist() { dialog("Share the shopping list", `<p>The list is shared with whoever you live with.</p><a class="btn" href="#settings-friends">Cook together at home</a>`); },
  cooktogether(d) { if (homely() && atHome.mates.length > 4) return toast("Your home is full"); store.change((s) => setPerson(s, d.id, { home: true })); invite(d.id); },
  uninvite(d) { const p = store.state.people[d.id]; store.change((s) => setPerson(s, d.id, p.joined ? { home: false } : { off: true, home: false })); toast(`${p.name} is not invited to your home any more`); },
  addmate() { dialog("Add someone to your home", homeForm()); $("#mate").focus(); },
  leavehome() { dialog("Leave home?", `<p>${atHome.mates.length > 1 ? "You all" : `${hello()} both`} keep a copy of all the recipes. From then on you each have your own week and shopping list. Cookbooks stay as they are.</p><button class="btn" data-act="lefthome">Leave home</button> <button class="btn light" data-act="close">Cancel</button>`); },
  lefthome(d, b) { b.disabled = true; cloud.part().then(() => { $("#dlg").close(); toast("You have your own cookbook again"); render(); }, (e) => { b.disabled = false; toast(/full/.test(e?.said) ? "This home is full. Six people fit in one." : /already/.test(e?.said) ? "You already share a home. Leave that one first." : "Cook Book can't be reached. Try again in a moment."); }); },
  sharebook(d) { dialog("Share a cookbook", `<div class="pick">${openBooks().filter(([, b]) => !b.of || b.of !== store.state.people[d.id]?.uid).map(([k, b]) => { const on2 = (b.with || []).includes(d.id); return `<button class="mini" data-act="bookwith" data-book="${esc(k)}" data-id="${esc(d.id)}" aria-pressed="${on2}">${cover(recipesIn(b))}<span>${esc(b.name)}</span>${icon(on2 ? "check" : "plus")}</button>`; }).join("")}</div>`); },
  async bookwith(d, b) { b.disabled = true; await toggleShare(d.book, d.id); if ($("#dlg").open) acts.sharebook(d); },
  invite: (d) => invite(d.id),
  copylink(d) { const name = store.state.people[d.id]?.name; return acts.copyurl(() => linkFor(d.id), { copied: `Link copied. Send it to ${name} in any chat.`, title: `Invite ${esc(name)}`, text: `Copy this link and send it to ${esc(name)}. It works once, for 14 days.` }); },
  copyall(d) { return acts.copyurl(async () => { const id = await account.openLink(!!d.fresh); store.change((s) => setApp(s, "friendlink", { on: true })); return joinUrl(id); }, { copied: `${d.fresh ? "New link" : "Link"} copied. Send it to all your friends.`, title: "Your link", text: "Copy this link and send it to all your friends." }); },
  newlink() { dialog("Create new link?", `<p>The old one stops working for people who haven't joined yet. The friends you have stay your friends.</p><button class="btn" data-act="copyall" data-fresh="1">Create link</button> <button class="btn light" data-act="close">Cancel</button>`); },
  async copyurl(make, say) {
    if (!account.live) return toast("Invitation links work on the live site, not in this preview.");
    const link = make(), done = () => { if ($("#dlg").open) $("#dlg").close(); render(); toast(say.copied); };
    try { // Safari only lets a press copy something that isn't there yet when it gets the promise
      if (window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ "text/plain": link.then((t) => new Blob([t], { type: "text/plain" })) })]); else await navigator.clipboard.writeText(await link); done();
    } catch {
      let url; try { url = await link; } catch (e) { return toast(e?.code === "many" ? "You've reached today's invitation limit. Try again tomorrow." : "The link couldn't be created. Check your connection and try again."); }
      render(); dialog(say.title, `<p>${say.text}</p><input class="field" readonly aria-label="Invitation link" value="${esc(url)}">`); $("#dlg .field").select();
    }
  },
  seeinvite(d) {
    dialog("The invitation", `<p>This is what ${esc(peopleOf(store.state)[d.id].name)} gets by email.</p><div class="mailbox"></div>`);
    const { subject, html } = letterTo(d.id), box = $("#dlg .mailbox"), page = new DOMParser().parseFromString(html, "text/html");
    box.innerHTML = `<div class="mhead"><b>Cook Book</b><span>${esc(subject)}</span></div><div class="mbody"></div>`;
    const body = $(".mbody", box); body.append(...page.body.childNodes); body.querySelectorAll("a").forEach((a) => { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); });
  },
  totheirnotes(d, b, e) { e.preventDefault(); $(".notes").scrollIntoView({ behavior: "smooth", block: "start" }); },
  frienddots(d, b) { // what is done with a friend, in the settings
    const open = b.getAttribute("aria-expanded") === "true", p = peopleOf(store.state)[d.id]; closeMenu(); if (open || !p) return;
    popMenu(b, [...(p.joined ? [["cooktogether", "pot", "Cook together"]] : []), ["unfriend", "trash", "Remove friend"]].map(([act, ic, l]) => `<button type="button" data-act="${act}" data-id="${esc(d.id)}" ${act === "unfriend" ? 'class="danger"' : ""}>${icon(ic)}${l}</button>`).join(""));
  },
  reshelf(d) { const p = cookOf(d.id); delete shelved[p.uid]; render(); },
  onlyshared() { store.change((s) => setApp(s, "settings", { onlyshared: settings().onlyshared !== true })); $("[data-act=onlyshared]")?.focus({ preventScroll: true }); },
  unfriend(d) { const p = peopleOf(store.state)[d.id]; store.change((s) => setPerson(s, d.id, { off: true })); if (p.uid) cloud.drop(p.uid).catch(() => {}); toast(`${p.name} removed`); go("#settings-friends"); },
  tolist(d) { if (d.swap && inList(d.id)) { acts.offlist(d); return toast(`${recipe(d.id).title} is off your shopping list`); } const r = recipe(d.id), n = view.serves[d.id] || r.serves; store.change((s) => listRecipe(s, r, n)); if ($("#dlg").open) { $("#dlg").close(); } toast(`${r.title} is on your shopping list`); },
  offlist(d) { store.change((s) => setList(s, { [`r-${d.id}`]: { off: true } })); },
  picklist() {
    dialog("Add a recipe", `<label class="search">${icon("search")}<input id="q3" type="search" placeholder="Search recipes" aria-label="Search recipes"></label><div class="pick"></div>`);
    const list = () => { $(".pick").innerHTML = findRecipes(RECIPES.filter((r) => r.ingredients.length), $("#q3").value, {}, bySeason()).map((r) => `<button class="mini" data-act="tolist" data-id="${r.id}">${pic(r)}<span>${esc(r.title)}${fresh(r)}</span></button>`).join("") || "<p>Nothing matches. Recipes without ingredients can't be added yet.</p>"; };
    $("#q3").addEventListener("input", list); list();
  },
  weeklist() {
    const today = dayKey(new Date()), want = {}, days = weekDays(new Date(), view.week).map(dayKey).filter((k) => k >= today || view.week !== 0);
    for (const k of days) for (const x of Object.values(store.state.plan[k] || {}).flat()) if (recipe(x.id)) want[x.id] = (want[x.id] || 0) + +x.serves;
    const ids = Object.keys(want), full = ids.filter((id) => recipe(id).ingredients.length); if (!ids.length) return toast(view.week === 0 ? "Nothing is planned from today on" : "Nothing is planned this week");
    if (full.length) store.change((s) => full.reduce((x, id) => listRecipe(x, recipe(id), want[id]), s));
    toast(full.length ? `${count(full.length)} on your shopping list${full.length < ids.length ? `, ${ids.length - full.length} without ingredients left out` : ""}` : "Those recipes have no ingredients yet");
  },
  by(d) { view.by = d.k; render(); $(`.count [data-k="${d.k}"]`).focus({ preventScroll: true }); },
  unlist(d) { const l = lineOf(d.k); if (l) store.change((s) => markLine(s, l, "gone")); },
  crop(d) { if (isListed(d.n)) { go("#list"); return; } addItem(d.n); toast(`${d.n} added to your shopping list`); $(`[data-n="${CSS.escape(d.n)}"]`)?.focus({ preventScroll: true }); },
  wipelist() { const old = store.state.list; view.oldList = old; store.change(clearList); dialog("The list is empty", `<button class="btn" data-act="close">OK</button> <button class="btn light" data-act="undolist">Undo</button>`); },
  undolist() { $("#dlg").close(); store.change((s) => setList(s, view.oldList)); },
  async copylist() {
    const all = shoppingList(store.state, cooking()).filter((l) => !l.is), text = ORDER.map((a) => [a, all.filter((l) => l.aisle === a)]).filter(([, ls]) => ls.length).map(([a, ls]) => `${a}\n${ls.map((l) => `- ${l.name}${l.amount ? `, ${l.amount}` : ""}`).join("\n")}`).join("\n\n");
    try { await navigator.clipboard.writeText(text); toast("List copied"); } catch { dialog("Copy the list", `<textarea rows="12" readonly aria-label="Shopping list">${esc(text)}</textarea>`); $("#dlg textarea").select(); }
  },
  place(d) { setPlace(offered[+d.i]); },
  where() { dialog("Where do you live?", `${placeField()}`); $("#city").select(); },
  month(d) { view.month = +d.m; render(); $(`.months [data-m="${d.m}"]`).focus({ preventScroll: true }); },
  kind(d) { view.kind = d.k; render(); $(`.kinds [data-k="${d.k}"]`).focus({ preventScroll: true }); },
  torecipes(d, b, e) { e.preventDefault(); $("#with").scrollIntoView(); },
  seasonal() { view.sort = ""; view.filters = {}; },
  menu(d, b) { if ($("#menu").hidden) openMenu(b); else closeMenu(); },
  back(d, b, e) { if (!view.moved) return; e.preventDefault(); const at = location.hash, to = b.getAttribute("href"); history.back(); setTimeout(() => { if (location.hash === at && b.isConnected) go(view.place || to); }, 600); }, // nothing to go back to: the page it belongs to
  fav(d, b) { store.change((s) => setUser(s, d.id, { fav: !s.user[d.id]?.fav })); ticked(b, !!store.state.user[d.id].fav, favourites().length); },
  tonotes(d, b, e) { e.preventDefault(); $(".notes").scrollIntoView(); },
  note(d) { const r = recipe(d.id); noteDialog(r, d.note && notesOf(r, store.state.user[d.id]).find((x) => x.id === d.note), +d.step); },
  delnote(d) { $("#dlg").close(); store.change((s) => setNotes(s, recipe(d.id), (ns) => ns.filter((x) => x.id !== d.note))); },
  tostep(d, b, e) { e.preventDefault(); const li = $(`#step-${d.step}`); li.scrollIntoView({ block: "center" }); li.classList.remove("step-hit"); void li.offsetWidth; li.classList.add("step-hit"); },
  save(d, b) {
    if (isSaved(d.id)) return saveDialog(d.id); const spot = b.classList.contains("ia") ? ".ia" : ".save", at = [...document.querySelectorAll(`${spot}[data-act=save][data-id="${CSS.escape(d.id)}"]`)].indexOf(b);
    store.change((s) => setUser(s, d.id, { fav: true })); const now = document.querySelectorAll(`${spot}[data-act=save][data-id="${CSS.escape(d.id)}"]`)[at]; now?.classList.add("pop"); now?.focus({ preventScroll: true }); toast("Saved to Favourite recipes", { act: "savein", label: "Change", id: d.id });
  },
  savein(d) { $("#toast").classList.remove("show"); saveDialog(d.id); }, fill: (d) => fillDialog(d.id), newbook: (d) => nameDialog("", d.id), editbook: (d) => nameDialog(d.id),
  inbook(d, b) { const at = booksOf(store.state)[d.book]; if (fromLink(d.id) && openBook(at) && !at.recipes.includes(d.id)) return stays(); store.change((s) => toggleInBook(s, d.book, d.id)); const book = booksOf(store.state)[d.book]; if (d.from) ticked(b, book.recipes.includes(d.id), recipesIn(book).length); else fillDialog(d.book); },
  delbook(d) {
    const b = booksOf(store.state)[d.id]; if (!d.sure && sharedWith(store.state, b.with).length) return dialog("Delete for everyone?", `<p>${esc(b.name)} goes away for everybody it is shared with. The recipes stay.</p><div class="dlgrow"><button class="btn light danger" data-act="delbook" data-id="${esc(d.id)}" data-sure="1">Delete cookbook</button><button class="btn light" data-act="close">Cancel</button></div>`);
    $("#dlg").close(); store.change((s) => setBook(s, d.id, { deleted: true })); go("#cookbooks"); },
  character(d) { view.colour = d.c.split("-")[1] || profile().me.split("-")[1] || view.colour; store.change((s) => setApp(s, "profile", { me: d.c })); $(`.set [data-c="${d.c}"][aria-pressed=true]`)?.focus({ preventScroll: true }); },
  diet(d) { store.change((s) => setApp(s, "diet", { [d.k]: d.v })); $(`#diet [data-k="${d.k}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  dietmode() {
    flush();
    store.change((s) => setApp(s, "diet", { on: !diet().on })); $(".switch").focus({ preventScroll: true });
  },
  eatas(d) { // vegetarian and vegan take each other's place
    const has = wishesOf(recipe(d.id)), next = has.includes(d.k) ? has.filter((k) => k !== d.k) : [...has.filter((k) => k === "Gluten free" || d.k === "Gluten free"), d.k];
    store.change((s) => setUser(s, d.id, { eat: next })); $(`.makeit [data-k="${d.k}"]`)?.focus({ preventScroll: true }); toast(next.includes(d.k) ? `${d.k}: the ingredients and directions are updated` : "Back to the original");
  },
  todiet(d, b, e) { e.preventDefault(); $("#dlg").close(); go("#settings-diet"); setTimeout(() => { $("#kg").focus({ preventScroll: true }); }, 60); },
  moving() { const on = settings().moving !== true; store.change((s) => setApp(s, "settings", { moving: on })); kept("moving", on ? "on" : "asked"); motion.set(on); $("#toast").classList.remove("show"); if ($("#hero>.huddle")) jump($("#hero")); },
  setting(d) { store.change((s) => setApp(s, "settings", { [d.k]: d.v })); $(`.set [data-k="${d.k}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); if (d.k === "home") kept("home", d.v); },
  fold: () => toFold("instant"),
  add(d) { if (!d.id && $(".firsts") && !$("#dlg").open) { scrollTo({ top: 0, behavior: "smooth" }); return $("#from").focus({ preventScroll: true }); } importDialog(d.id && recipe(d.id)); },
  nophoto(d) { shots[d.id] = ""; newPhotoField(d.id); $(".photof input").focus({ preventScroll: true }); },
  rephoto(d) { const r = recipe(d.id); photos.delete(d.id); if (r?.link) void photoFrom(d.id, r.link, true); },
  onlypic(d) { const { link, image } = spare; $("#dlg").close(); const r = recipe(d.id); if (keepPhoto(d.id, image)) { if (link && !r.link) store.change((s) => setUser(s, d.id, { edit: { ...s.user[d.id]?.edit, link } })); go(`#recipe-${d.id}`); toast("Photo added"); } },
  anyway() { const add = anyway; anyway = null; add?.(); },
  totwin(d, el) { $("#dlg").close(); go(el.getAttribute("href")); },
  onemore(d, el) { const x = several?.list[d.i]; if (!x) return; x.on = !x.on; el.setAttribute("aria-pressed", x.on); countThese(); },
  addthese: () => several && addThese(), many: () => bringMany(),
  allthese() { if (!several) return; const on = !several.list.some((x) => x.on); for (const x of several.list) x.on = on; document.querySelectorAll("#dlg .many .mini").forEach((b) => b.setAttribute("aria-pressed", on)); countThese(); },
  relink: (d) => void followLink(d.link, recipe(d.id)),
  refetch(d) { fetching.asked.add(d.id); fetching.off = !!window.claude?.use; store.change((s) => setUser(s, d.id, { miss: null })); fillIn(); },
  paste(d) { pasteDialog(d.id && recipe(d.id), d.link || $("#from")?.value.trim() || recipe(d.id)?.link || ""); },
  toplan() { $("#dlg").close(); view.week = 0; go("#planner"); },
  bin(d) { const r = recipe(d.id); dialog("Delete this recipe?", `<p>${esc(r.title)} will be removed from your recipes, your week and your shopping list.${homely() ? ` ${esc(atHomeNames())} won't have it any more either.` : ""}</p><button class="btn" data-act="binned" data-id="${d.id}">Delete recipe</button> <button class="btn light" data-act="close">Cancel</button>`); },
  binned(d) { $("#dlg").close(); go("#recipes"); store.change((s) => setUser(s, d.id, { binned: true })); setTimeout(() => toast("Recipe deleted", { act: "unbin", label: "Undo", id: d.id }), 60); },
  unbin(d) { $("#toast").classList.remove("show"); store.change((s) => setUser(s, d.id, { binned: false })); go(`#recipe-${d.id}`); },
  close: () => $("#dlg").close(),
  sure(d) { store.change((s) => setUser(s, d.id, { unsure: [] })); toast("Good to go"); },
  lookagain(d) { lost.delete(d.id); render(); },
  async reclink(d) {
    if (!account.live) return toast("Links work on the live site, not in this preview.");
    return acts.copyurl(async () => { const id = await account.recipeLink(d.id); store.change((s) => setApp(s, "links", { [d.id]: id })); paintLink(d.id); return `${location.origin}/r/${id}`; }, { copied: "Link copied. Only people with the link can open it.", title: "Link to this recipe", text: "Copy this link and send it to anyone." });
  },
  async unlink(d) { try { await account.recipeLink(d.id, false); } catch { return toast("The link couldn't be turned off. Try again."); } store.change((s) => setApp(s, "links", { [d.id]: null })); paintLink(d.id); toast("Link turned off"); },
  async linkon(d) { if (!account.live) return toast("Links work on the live site, not in this preview."); let id; try { id = await account.recipeLink(d.id); } catch { return toast("The link couldn't be turned on. Try again."); } store.change((s) => setApp(s, "links", { [d.id]: id })); paintLink(d.id); },
  keep(d) {
    const x = friendRecipe(store.state, d.id); if (!signedIn()) { kept("keepit", x.f.link); return go("#signup"); }
    const had = myCopy(store.state, x.f, x.r); if (had) return go(`#recipe-${had}`);
    const twin = !d.sure && twinOf(x.r, x.r.link); if (twin) return twinDialog(twin, () => { $("#dlg").close(); acts.keep({ id: d.id, sure: true }); });
    const find = () => $(`[data-act="keep"][data-id="${CSS.escape(d.id)}"]`), top = find().getBoundingClientRect().top;
    const id = `r${newId()}`; store.change((s) => setUser(s, id, copyOf(x.f, x.r, new Date().toISOString())));
    const b = find(); if (b) scrollBy({ top: b.getBoundingClientRect().top - top, behavior: "instant" }); // your copy appears above, the card stays under the finger
    b?.classList.add("pop"); b?.focus({ preventScroll: true }); if (["theirs", "see"].includes(route()[0])) saveDialog(id); else toast("Added to your recipes", { act: "savein", label: "Choose cookbook", id });
  },
  allmine() { const i = $("#fillq"), n = document.querySelectorAll("#fills section:not(.fr) .mini").length; view.allMine = i.value; $("#fills").innerHTML = fills(i.dataset.book, i.value); document.querySelectorAll("#fills section:not(.fr) .mini")[n]?.focus({ preventScroll: true }); },
  theirsinbook(d) {
    const x = friendRecipe(store.state, d.id), had = myCopy(store.state, x.f, x.r), id = had || `r${newId()}`;
    store.change((s) => toggleInBook(had ? s : setUser(s, id, copyOf(x.f, x.r, new Date().toISOString())), d.book, id));
    fillDialog(d.book); toast(booksOf(store.state)[d.book].recipes.includes(id) ? `${x.r.title} added${had ? "" : ", with your own copy"}` : `${x.r.title} taken out`);
  },
  totheirs() { const h = $("#theirs"); h.scrollIntoView({ block: "start" }); h.focus({ preventScroll: true }); },
  noexample() { const away = ["friend", "theirs"].includes(route()[0]); if (away) go("#settings-friends"); store.change((s) => setApp(s, "settings", { example: false })); toast("Example removed"); },
  lucky(d, el) { surprise(el || $(".lucky")); },
  tag(d, b) { toggle(d.g, d.t); if (b.closest("#hero")) { heroTags(); $(`#hero [data-t="${CSS.escape(d.t)}"]`).focus(); } else { const from = b.closest(".panel") ? ".panel" : ".line"; render(); $(`${from} [data-t="${CSS.escape(d.t)}"]`)?.focus({ preventScroll: true }); } },
  searchfor(d) { keepSearch(d.q); hideHints(); view.filters = {}; $("#q1").value = $("#q2").value = d.q; document.activeElement?.blur(); go("#recipes"); },
  lastadded() { hideHints(); view.filters = {}; view.sort = "new"; $("#q1").value = $("#q2").value = ""; go("#recipes"); },
  nosearches() { const f = hinted; kept(searchKey(), "[]"); if (f) { f.focus({ preventScroll: true }); showHints(f); } },
  find(d) { view.filters = { [d.g]: [d.t] }; $("#q1").value = $("#q2").value = ""; go("#recipes"); },
  cancel(d, b, e) { e.preventDefault(); delete shots[d.id]; delete picked[d.id]; delete view.typed?.[d.id]; doneEditing(d.id); },
  restore(d) { const old = store.state.user[d.id].edit; delete view.typed?.[d.id]; store.change((s) => setUser(s, d.id, { edit: {} })); view.redo = old; addEventListener("hashchange", () => dialog("Original restored", `<p>Your changes were removed.</p><button class="btn" data-act="close">OK</button> <button class="btn light" data-act="redo" data-id="${d.id}">Undo</button>`), { once: true }); doneEditing(d.id); }, // after the page change, which closes dialogs
  redo(d) { $("#dlg").close(); store.change((s) => setUser(s, d.id, { edit: view.redo })); },
  untag(d) { const now = tagsNow(d.id); picked[d.id] = { ...now, [d.g]: now[d.g].filter((t) => t !== d.t) }; paintTags(d.id); $(".tagsof .addin1").focus({ preventScroll: true }); },
  tags(d) { tagDialog(d.id, !d.id || !!d.edit); },
  tagform(d) { $("#toast").classList.remove("show"); view.tag = { id: d.id || "", t: d.t || "", from: d.g, g: d.g || "theme", name: d.t || "", colour: d.t ? pickedColour(d.t) || "" : "" }; view.tag.was = tagWas(); tagForm(); if (!d.t || matchMedia("(hover:hover)").matches) { $("#tagname").focus(); $("#tagname").select(); } },
  tagcolour(d) { const y = $("#dlg").scrollTop; view.tag.colour = d.k; tagForm(); $("#dlg").scrollTop = y; $(`.swatches [data-k="${d.k}"]`)?.focus({ preventScroll: true }); },
  tagplace(d) { const y = $("#dlg").scrollTop; view.tag.g = d.g; tagForm(); $("#dlg").scrollTop = y; $(`.tagone [data-g="${d.g}"].tag`)?.focus({ preventScroll: true }); },
  maketag() { $(".tagf").requestSubmit(); },
  deltag(d) {
    setGone([...gone(), `${d.g}:${d.t}`]); if (on(d.g, d.t)) toggle(d.g, d.t);
    render(); tagDialog(d.id, true); toast(`${d.t} deleted`, { act: "undrop", label: "Undo", x: `${d.g}:${d.t}` });
  },
  undrop(d) { $("#toast").classList.remove("show"); setGone(gone().filter((x) => x !== d.x)); render(); if ($("#dlg .editing")) tagDialog($("#dlg .bar [data-id]").dataset.id, true); toast(`${d.x.slice(d.x.indexOf(":") + 1)} is back`); },
  settag(d) {
    const t = tagsNow(d.id), had = t[d.g] || [], has = had.includes(d.t);
    setTags(d.id, { ...t, [d.g]: has ? had.filter((x) => x !== d.t) : d.g === "level" ? [d.t] : [...had, d.t] }); // one difficulty at a time
    $(`#dlg [data-g="${d.g}"][data-t="${CSS.escape(d.t)}"]`)?.focus({ preventScroll: true });
  },
  sort(d, b) { b.closest(".atm").hidePopover?.(); view.sort = d.v; render(); $(".sortby .atb").focus({ preventScroll: true }); },
  showall() { view.panel = false; $(".panel").open = false; scrollTo({ top: 0, behavior: "instant" }); },
  more(d) { view.more = { ...view.more, [d.g]: !view.more?.[d.g] }; render(); $(`.more[data-g="${d.g}"]`)?.focus({ preventScroll: true }); },
  clear(d) { view.filters = {}; if (!d.keep) $("#q1").value = $("#q2").value = ""; render(); if (d.keep) $(".sortby .atb")?.focus({ preventScroll: true }); },
  rate: (d) => store.change((s) => setUser(s, d.id, { rating: userOf(s, recipe(d.id)).rating === +d.k ? 0 : +d.k })),
  done: (d) => store.change((s) => setUser(s, d.id, { done: !userOf(s, recipe(d.id)).done })),
  print(d) { if (mayPrint(d.id)) printDialog(d.id); },
  papernotes(d) { view.paper = view.paper === false; printDialog(d.id); },
  async printnow(d) {
    const [r, n, notes] = printing(d);
    if (!framed) { let el = $("#sheet"); if (!el) { el = document.createElement("div"); el.id = "sheet"; document.body.append(el); } el.innerHTML = sheet(r, n, notes); await Promise.all([...el.querySelectorAll("img")].map((i) => i.decode().catch(() => {}))); window.print(); return; }
    const saver = await window.claude?.use?.("downloads").catch(() => null); if (!saver) { toast("This view can't save files. Open the app in a browser to print."); return; }
    try { await saver.save({ filename: fileName(r, "html"), data: await printFile(r, n, notes) }); $("#dlg").close(); toast("Saved. Open the file to print it."); }
    catch (e) { if (e?.code !== "declined") toast("The file could not be saved here. Try it in a browser on your computer."); }
  },
  send(d) { if (!mayShare(d.id)) return stays(); view.hand = null; sendDialog(d.id); },
  handto(d, b) {
    const h = view.hand, f = $("#dlg .handf"), on = !h.to.includes(d.p); h.to = on ? [...h.to, d.p] : h.to.filter((k) => k !== d.p); b.setAttribute("aria-pressed", on); if (b.matches(".mini")) b.querySelector(":scope > .ic").outerHTML = icon(on ? "check" : "plus");
    f.classList.toggle("on", !!h.to.length); f.inert = !h.to.length; if (h.to.length) $(".btn", f).innerHTML = handLabel(h);
  },
  closehey(d, b) {
    const el = b.closest(".hey"), x = handed.find((h) => h.id === d.id), gone = () => { if (x) x.closed = true; else view.noHey = true; render(); }; if (x) cloud.unhand(x.id).catch(() => {});
    if (motion.less || !el.animate) gone(); else el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 180, easing: "ease-in", fill: "forwards" }).onfinish = gone;
  },
  sendas(d) { if (d.k !== view.sendAs) sendDialog(d.id, d.k); },
  async sendtext(d) { const [r, n] = printing(d); try { await navigator.share({ title: r.title, text: recipeText(r, n) }); $("#dlg").close(); } catch (e) { if (e.name !== "AbortError") toast("Sharing didn't work here. Copy the text instead."); } },
  async sendshot(d) { const r = anyRecipe(d.id); try { await navigator.share({ files: [pdfOf(r)], title: r.title }); $("#dlg").close(); } catch (e) { if (e.name !== "AbortError") toast("Sharing didn't work here. Save the PDF instead."); } },
  async copyshot() { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": shot.png })]); toast("Photo copied"); } catch { toast("This browser can't copy photos. Save it instead."); } },
  async saveshot(d) {
    const name = fileName(anyRecipe(d.id), "pdf");
    if (!framed) { const a = document.createElement("a"); a.href = URL.createObjectURL(shot.blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return; }
    const saver = await window.claude?.use?.("downloads").catch(() => null); if (!saver) { toast("This view can't save files. Open the app in a browser."); return; }
    try { await saver.save({ filename: name, data: shot.blob }); toast("PDF saved"); } catch (e) { if (e?.code !== "declined") toast("The PDF could not be saved here."); }
  },
  async copyrecipe(d) { const [r, n] = printing(d), text = recipeText(r, n); try { await navigator.clipboard.writeText(text); toast("Recipe copied"); } catch { dialog("Copy the recipe", `<textarea rows="14" readonly aria-label="Recipe">${esc(text)}</textarea>`); $("#dlg textarea").select(); } },
  lighten(d) { const on = store.state.user[d.id]?.lighter || [], has = on.includes(d.k); store.change((s) => setUser(s, d.id, { lighter: has ? on.filter((k) => k !== d.k) : [...on, d.k] })); toast(has ? "Back to the original" : "The ingredients and directions are updated"); },
  addfood(d) { const r = recipe(d.id), has = addsOf(r).includes(d.n); store.change((s) => setUser(s, d.id, { adds: has ? [] : [d.n] })); toast(has ? `${d.n} taken out` : `${d.n} added to ${r.title}`); },
  plainrecipe(d) { store.change((s) => setUser(s, d.id, { plain: s.user[d.id]?.plain !== true })); },
  down() { toFold(); },
  serve(d) { view.serves[d.id] = (view.serves[d.id] || (d.id.startsWith("theirs-") ? friendRecipe(store.state, d.id.slice(7)).r : recipe(d.id)).serves) + +d.d; render(); },
  plan(d) { planDialog(d.id); },
  planat(d) { $("#dlg").close(); plan(d.id, d.day, d.meal); },
  planset(d) { // on or off, the window stays open and shows what is picked
    const at = plannedFor(d.id).find((x) => x.day === d.day && x.meal === d.meal);
    if (at) { store.change((s) => planRemove(s, at.day, at.meal, at.index)); toast(`Off ${dayName(d.day)} ${d.meal.toLowerCase()}`); } else plan(d.id, d.day, d.meal);
    planDialog(d.id); $(`#dlg [data-day="${d.day}"][data-meal="${d.meal}"]`)?.focus({ preventScroll: true });
  },
  pick(d) {
    const month = +d.day.slice(5, 7) - 1, has = store.state.plan[d.day] || {}, meal = d.meal || MEALS.find((m) => !has[m]?.length) || MEALS[0], q = $("#q3")?.value || "";
    dialog(dayName(d.day), `<div class="tags at">${MEALS.map((m) => `<button class="tag ${m === meal ? "on" : ""}" data-act="pick" data-day="${d.day}" data-meal="${m}" aria-pressed="${m === meal}">${m}${icon(m === meal ? "check" : "plus")}</button>`).join("")}</div><label class="search">${icon("search")}<input id="q3" type="search" placeholder="Search recipes" aria-label="Search recipes" value="${esc(q)}"></label><div class="pick"></div>`);
    const list = () => { $(".pick").innerHTML = findRecipes(RECIPES, $("#q3").value, {}, bySeason(month)).map((r) => `<button class="mini" data-act="planat" data-id="${r.id}" data-day="${d.day}" data-meal="${meal}">${pic(r)}<span>${esc(r.title)}${fresh(r, month)}</span></button>`).join("") || "<p>Nothing matches.</p>"; };
    $("#q3").addEventListener("input", list); list();
  },
  // Moving and removing without dragging, which is how it works on a phone.
  meal(d) {
    const r = recipe(store.state.plan[d.day][d.meal][d.i].id);
    dialog(esc(r.title), `<h3>Move to</h3><div class="days">${weekDays(new Date(), view.week).map(dayKey).map((k) => `<div><b>${dayName(k, { weekday: "short", day: "numeric" })}</b>${MEALS.map((m) => { const here = k === d.day && m === d.meal; return `<button data-act="moveto" data-day="${d.day}" data-meal="${d.meal}" data-i="${d.i}" data-to="${k}" data-tomeal="${m}" ${here ? 'disabled aria-label="Planned here now"' : ""}>${m}</button>`; }).join("")}</div>`).join("")}</div><button class="btn light" data-act="unplan" data-day="${d.day}" data-meal="${d.meal}" data-i="${d.i}">${icon("trash")}Remove from the week</button>`);
  },
  moveto(d) { $("#dlg").close(); store.change((s) => planMove(s, { day: d.day, meal: d.meal, index: +d.i }, { day: d.to, meal: d.tomeal })); toast(`Moved to ${dayName(d.to)} ${d.tomeal.toLowerCase()}`); },
  unplan(d) { $("#dlg").close(); store.change((s) => planRemove(s, d.day, d.meal, +d.i)); },
  writeme() { location.href = `mailto:${MAILTO}?subject=Cook%20Book`; toast(MAILTO, { act: "copymail", label: "Copy" }); }, // the address too, for whoever has no mail app
  async copymail() { try { await navigator.clipboard.writeText(MAILTO); toast("Email address copied"); } catch { toast(MAILTO); } },
  listdots(d, b) {
    const open = b.getAttribute("aria-expanded") === "true"; closeMenu(); if (open) return; const any = shoppingList(store.state, cooking()).length;
    popMenu(b, [...(homely() ? [] : [["sharelist", "users", "Share the list"]]), ...(any ? [["copylist", "copy", "Copy as text"], ["wipelist", "trash", "Empty the list"]] : [])].map(([act, ic, l]) => `<button type="button" data-act="${act}" ${act === "wipelist" ? 'class="danger"' : ""}>${icon(ic)}${l}</button>`).join(""));
  },
  dots(d, b) { const open = b.getAttribute("aria-expanded") === "true"; closeMenu(); if (!open) openDots(b, d.id); },
  translate(d) { tongueDialog(d.id); },
  tongue(d) { translateTo(d.id, d.k); },
  untongue(d) { delete view.tongue[d.id]; render(); },
  logout() { closeMenu(); flush(); view.folded = false; history.pushState(null, "", "#start"); if (cloud.on) cloud.out(); else store.change((s) => setApp(s, "session", { in: false })); scrollTo({ top: 0, behavior: "instant" }); },
  accept(d, b) { b.disabled = true; cloud.take(d.id).then((yes) => { $("#dlg").close(); toast(yes ? `You and ${d.from} ${d.home ? "cook together now" : "are friends now"}` : "This invitation doesn't work any more"); if (yes) go("#settings-friends"); }, (e) => { b.disabled = false; toast(/full/.test(e?.said) ? "This home is full. Six people fit in one." : /already/.test(e?.said) ? "You already share a home. Leave that one first." : "Cook Book can't be reached. Try again in a moment."); }); },
  week(d) { view.week = +d.d ? view.week + +d.d : 0; render(); },
};
// A press outside a dialog closes it, but only one that starts and ends there: selecting text often ends past the field. Never when something typed would be lost.
const offDialog = (e) => { const d = $("#dlg"), b = d.getBoundingClientRect(); return e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom); };
const unsaved = () => [...$("#dlg").querySelectorAll("input:not([type=file],[type=checkbox],[type=radio],#newtag), textarea")].some((x) => x.value !== x.defaultValue && x.value.trim()) || !!$(".tagone") && view.tag.was !== tagWas();
const tagWas = () => JSON.stringify([view.tag.name, view.tag.g, view.tag.colour]);
document.addEventListener("pointerdown", (e) => { view.out = offDialog(e); }, true);
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing && e.target.matches?.(".editf input")) e.preventDefault(); }); // Enter in a field doesn't save and leave the page
document.addEventListener("click", (e) => { if (Date.now() - view.dropped < 80) return e.preventDefault(); if (!e.target.closest("#menu, .me, .dots3") || e.target.closest("#menu a, #menu button")) closeMenu(); const b = e.target.closest("[data-act]");
  if (b?.matches(".ia")) { clearTimeout(view.closing); view.opened = b.dataset.act; document.querySelectorAll(".ia.open").forEach((x) => x.classList.remove("open")); b.classList.add("open"); view.closing = setTimeout(() => { view.opened = ""; $(".ia.open")?.classList.remove("open"); }, 2000); }
  const step = !b && e.target.closest(".steps li"); document.querySelectorAll(".steps .tapped").forEach((x) => x !== step && x.classList.remove("tapped")); if (step) step.classList.toggle("tapped");
  if (b) acts[b.dataset.act](b.dataset, b, e); else if (view.out && offDialog(e) && !unsaved()) $("#dlg").close(); });
document.addEventListener("click", (e) => { const a = e.target.closest?.("a[href^='#']"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || route()[0] !== "edit") return; e.preventDefault(); if (a.hash !== location.hash) location.replace(a.hash); });
document.addEventListener("toggle", (e) => { if (e.target.matches?.(".panel")) view.panel = e.target.open; }, true);

document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(true); });
document.addEventListener("scroll", () => { if (Math.abs(scrollY - (view.menuAt ?? scrollY)) > 24) closeMenu(); }, { passive: true }); // a finger always moves a little
// The first fold under the landing screen starts with the bar, which would otherwise lie over what comes first.
const toFold = (behavior = motion.less ? "instant" : "smooth") => scrollTo({ top: Math.ceil($("#hero").getBoundingClientRect().bottom + scrollY), behavior });
// Phone: the search field slides away on the way down and comes back on the way up, at the top, and while you type.
let lastY = scrollY;
const phone = matchMedia("(max-width:760px)");
function barMoves() {
  const bar = $("#bar"), y = Math.max(0, scrollY), by = y - lastY, resting = $("#main").getBoundingClientRect().top >= bar.offsetHeight - 24, end = y + innerHeight >= document.documentElement.scrollHeight - 4; // a bounce at the very end is not a way up
  if (!phone.matches || resting || document.activeElement?.id === "q2") { bar.classList.remove("tucked"); lastY = y; return; }
  if (Math.abs(by) < 8) return; lastY = y; if (by > 0 || !end) bar.classList.toggle("tucked", by > 0);
}
document.addEventListener("scroll", barMoves, { passive: true }); phone.addEventListener("change", barMoves); $("#q2").addEventListener("focus", barMoves);

// The landing is there when the app opens. Once it has been scrolled past it is folded away, so that the way up ends at the
// first section. It comes back by pulling the page down from the top and letting go, or with the logo in the bar.
const still = () => motion.less, ARM = 130; // how far down the page has to be for it to catch
let touched = 0, resting1, pull = null; // touched: when a finger last moved here, 0 once it is gone
document.addEventListener("pointerover", (e) => { // over the button they jump as they do on the landing
  const box = e.target.closest?.(".guests span, .table .btn"); if (!box || box.contains(e.relatedTarget)) return;
  if (box.matches("span")) return door.salto(box);
  const five = box.closest(".table").querySelector(".five"); if (five) clap(five); else jump(box.closest(".table"));
});
document.addEventListener("pointerover", (e) => { const five = e.target.closest?.(".five"); if (five && !five.contains(e.relatedTarget)) clap(five); });
const crewOf = (ground) => `<div class="huddle" aria-hidden="true">${door.crew(ground).map((n, i) => `<span style="--i:${i}">${lookingDown(n)}</span>`).join("")}</div>`;
function foldAway() {
  const hero = $("#hero"); if (Date.now() - touched < 700) return whenStill(); // a phone doesn't always say that a finger is gone, so this doesn't wait for it
  if (hero.hidden || !RECIPES.length || route()[0] !== "home" || signedIn() !== true) return;
  const box = hero.getBoundingClientRect(); if (box.bottom > 1) return;
  const y = scrollY - box.height; view.folded = true; hero.hidden = true; $(".huddle", hero)?.remove(); document.documentElement.classList.add("folded"); scrollTo({ top: Math.max(0, y), behavior: "instant" }); lastY = scrollY; zone();
}
const whenStill = () => { clearTimeout(resting1); resting1 = setTimeout(foldAway, 160); }; // not under a finger, or while the page still glides
document.addEventListener("scroll", whenStill, { passive: true });
// The pull: the page follows the finger, the characters drip from the top edge behind it (pull.js), a tick says that they have
// snapped off, and letting go opens the landing. Going back up takes them up again.
const far = (dy) => (1 - 1 / (Math.max(0, dy) * .95 / 700 + 1)) * 700, step = (d) => 1 - .05 * Math.min(1, Math.max(0, d) / ARM);
const spring = (() => { // how a spring in iOS settles, as an easing. Its length is 0.7 s
  const w = 2 * Math.PI / .42 * .7, z = .78, wd = w * Math.sqrt(1 - z * z), at = (t) => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t));
  const e = `linear(${Array.from({ length: 41 }, (_, i) => (i === 40 ? 1 : at(i / 40)).toFixed(4)).join()})`; return window.CSS?.supports("transition-timing-function", e) ? e : "cubic-bezier(.3,1.25,.4,1)";
})();
const back = document.createElement("div"); back.id = "pull"; back.setAttribute("aria-hidden", "true"); document.documentElement.append(back); // behind the whole page
const root = document.documentElement, pageAt = (d) => { document.body.style.transform = `translateY(${d}px) scale(${step(d)})`; root.style.setProperty("--near", Math.min(1, Math.max(0, d / 60)).toFixed(3)); };
const drops = drips(back, ARM, pageAt);
const cleared = () => { if (pull?.on) return; document.body.style.transform = ""; root.classList.remove("pulling", ...GROUNDS); for (const k of ["--near", "--top"]) root.style.removeProperty(k); };
const jump = (box) => { const crew = box.querySelectorAll(".huddle span"); [2, 1, 3, 0, 4].forEach((n, i) => setTimeout(() => { if (crew[n]?.isConnected) door.salto(crew[n], true); }, i * 90)); };
function openLanding(from = 0) {
  const hero = $("#hero"), body = document.body; view.folded = false; closeMenu(); // the rest of the page isn't drawn again: the finger may still be on it, and its end would get lost
  paintHero(); hero.hidden = false; root.classList.remove("folded"); $(".huddle", hero)?.remove(); hero.insertAdjacentHTML("beforeend", crewOf(homeGround())); body.style.transform = body.style.transformOrigin = ""; scrollTo({ top: 0, behavior: "instant" }); lastY = 0; zone(); drops.stop();
  if (still()) { cleared(); if (!kept("moving")) { kept("moving", "asked"); toast("Your phone asks for less motion, so the characters stay put.", { act: "moving", label: "Play animations" }); } return; } const h = hero.getBoundingClientRect().height; root.classList.add("pulling", homeGround()); root.style.setProperty("--top", `${h}px`); root.style.setProperty("--near", from ? 1 : 0);
  body.style.transformOrigin = `50% ${h}px`; const end = () => { body.style.transformOrigin = ""; cleared(); };
  body.animate([{ transform: `translateY(${from - h}px) scale(${step(from)})` }, { transform: "none" }], { duration: 700, easing: spring }).finished.then(end, end);
  $("#hero .logo").animate([{ transform: "scale(.7)" }, { transform: "none" }], { duration: 700, delay: 60, fill: "backwards", easing: spring });
  setTimeout(() => jump(hero), 480); // once the landing is there
}
const letGo = (open) => {
  const p = pull; pull = null; if (!p?.on) return; if (open && p.caught) return openLanding(p.d);
  drops.let(cleared);
};
// Under the invisible switch the page doesn't scroll by itself, so a swipe up that starts there is followed here.
let glide = null, gliding = 0;
function rollOn() { let v = glide.v, t = performance.now(); const go1 = (n) => { const ms = Math.min(40, n - t); t = n; v *= .998 ** ms; if (Math.abs(v) < .03) return; scrollBy({ top: v * ms, behavior: "instant" }); gliding = requestAnimationFrame(go1); }; gliding = requestAnimationFrame(go1); }
const zone = () => { if (!hand.box) return; const on = root.classList.contains("folded") && scrollY <= 0 && $("#menu").hidden && document.activeElement?.id !== "q2", h = on && $("#main h2")?.getBoundingClientRect().bottom; hand.box.style.display = h ? "block" : "none"; if (h) hand.box.style.height = `${Math.round(h)}px`; };
document.addEventListener("scroll", () => { if (!glide) zone(); }, { passive: true }); for (const k of ["focusin", "focusout", "click"]) document.addEventListener(k, () => setTimeout(zone, 0));
document.addEventListener("touchstart", (e) => {
  touched = Date.now(); cancelAnimationFrame(gliding); glide = null; if (pull) letGo(); if (e.targetTouches.length > 1) return;
  const { clientX: x, clientY: y } = e.touches[0], ok = root.classList.contains("folded") && scrollY <= 0 && $("#menu").hidden && !$("#dlg").open && !e.target.closest("#dlg, #menu") && (e.target === hand.box || !e.target.closest("label, input")?.contains(document.activeElement)); pull = ok ? { x, y, d: 0 } : null;
}, { passive: true });
document.addEventListener("touchmove", (e) => {
  touched = Date.now(); const { clientX: x, clientY: y } = e.touches[0], own = e.target === hand.box;
  if (glide) { const n = performance.now(); glide.v = .7 * (glide.y - y) / Math.max(1, n - glide.t) + .3 * glide.v; glide.y = y; glide.t = n; return scrollTo({ top: glide.from - y, behavior: "instant" }); }
  if (!pull) return; const dx = x - pull.x, dy = y - pull.y;
  if (!pull.on) {
    if (!dx && !dy) return; if (dy <= 0 || Math.abs(dx) > dy || !e.cancelable) { if (own && dy < 0) glide = { from: pull.y, y, t: performance.now(), v: 0 }; pull = null; return; } // a swipe up or along a row
    pull.on = true; newGround(); const g = homeGround(); for (const a of document.body.getAnimations()) a.cancel(); root.classList.remove(...GROUNDS); root.classList.add("pulling", g); drops.start(door.crew(g));
  }
  if (!own) e.preventDefault(); // the switch only ticks when its touch is left alone
  const d = pull.d = far(dy), caught = d >= (pull.caught ? ARM - 16 : ARM); pageAt(d); drops.to(d, caught);
  if (caught !== !!pull.caught) { pull.caught = caught; hand.tick(caught ? 18 : 7); }
}, { passive: false });
for (const k of ["touchend", "touchcancel"]) document.addEventListener(k, () => { touched = 0; if (glide) { if (performance.now() - glide.t < 60) rollOn(); glide = null; } letGo(k === "touchend"); whenStill(); }, { passive: true });
// The same at the other end: past the footer the page keeps going up, by wheel or finger, and the characters of the footer stick to the bottom edge.
const below = document.createElement("div"); below.id = "lift"; below.setAttribute("aria-hidden", "true"); foot.after(below);
let up = null;
const footAt = (d) => { root.style.setProperty("--lift", `${Math.max(0, d).toFixed(1)}px`); };
const rises = sticky(below, ARM, footAt), atEnd = () => scrollY + root.clientHeight >= root.scrollHeight - 2;
const lowered = () => { if (up) return; root.classList.remove("risen"); root.style.removeProperty("--lift"); };
const liftable = (e) => !foot.hidden && !still() && signedIn() === true && $("#menu").hidden && !$("#dlg").open && !e.target.closest?.("#dlg, #menu, #hints, .atm, textarea") && !pull && atEnd();
function liftOn() { rises.start([...foot.querySelectorAll(".gang img")], foot.getBoundingClientRect().bottom); root.classList.add("risen"); }
function liftTo(d) { const caught = d >= (up.caught ? ARM - 16 : ARM); rises.to(d, caught); footAt(d); if (caught !== !!up.caught) { up.caught = caught; hand.tick(caught ? 18 : 7); } }
function drop() { const was = up; up = null; if (!was?.on) return; cancelAnimationFrame(was.frame); rises.let(lowered); }
let spun = { t: 0, by: 0 }, spent = false; // a trackpad keeps sending after the fingers are gone: what fades out is no new push
document.addEventListener("wheel", (e) => {
  const now = performance.now(), by = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1), rest = now - spun.t > 160, more = by > spun.by * 1.5 + 4; spun = { t: now, by }; if (rest || more) spent = false;
  if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(by)) return;
  if (!up) { if (by <= 0 || spent || !liftable(e)) return; up = { on: true, wheel: true, sum: 0, d: 0 }; liftOn(); const ease = () => { if (!up) return; up.d += (far(up.sum) - up.d) * .2; liftTo(up.d); up.frame = requestAnimationFrame(ease); }; up.frame = requestAnimationFrame(ease); }
  if (!up.wheel) return; up.sum = Math.min(300, Math.max(0, up.sum + by * .6)); if (by < 0 && !up.sum) { spent = true; clearTimeout(up.rest); return drop(); }
  if (Math.abs(by) > 5 || !up.rest) { clearTimeout(up.rest); up.rest = setTimeout(() => { spent = true; drop(); }, 260); }
}, { passive: true });
document.addEventListener("touchstart", (e) => { if (up) { clearTimeout(up.rest); drop(); } if (e.touches.length === 1 && e.target !== hand.box && liftable(e)) up = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
document.addEventListener("touchmove", (e) => {
  if (!up || up.wheel) return; const dx = e.touches[0].clientX - up.x, dy = up.y - e.touches[0].clientY;
  if (!up.on) { if (!dx && !dy) return; if (dy <= 0 || Math.abs(dx) > dy || !e.cancelable) { up = null; return; } up.on = true; pull = null; liftOn(); }
  e.preventDefault(); liftTo(Math.min(200, far(dy)));
}, { passive: false });
for (const k of ["touchend", "touchcancel"]) document.addEventListener(k, () => { if (up && !up.wheel) drop(); }, { passive: true });
const nearEnd = () => { root.classList.toggle("low", !foot.hidden && scrollY + root.clientHeight * 1.5 >= root.scrollHeight); root.classList.toggle("atfoot", !foot.hidden && foot.getBoundingClientRect().top < root.clientHeight); }; // nothing white behind the end
document.addEventListener("scroll", nearEnd, { passive: true }); new ResizeObserver(nearEnd).observe(document.body);
$("#bar .brand").addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || route()[0] !== "home" || !RECIPES.length) return; e.preventDefault(); if ($("#hero").hidden) openLanding(); else scrollTo({ top: 0 }); });
document.addEventListener("input", (e) => { if (e.target.id === "handnote" && view.hand) view.hand.note = e.target.value; });
document.addEventListener("submit", (e) => {
  const f = e.target;
  if (f.matches(".handf")) { e.preventDefault(); return void handOver(f); }
  if (!f.matches(".write, .notef, .bookf, .tagf, .tagone, .editf, .placef, .itemf, .personf, .importf")) return;
  e.preventDefault();
  if (f.matches(".importf")) return void importRecipe(f);
  if (f.matches(".itemf")) { const text = $("#item").value.trim(); if (text) { $("#item").value = ""; addItem(text); } return $("#item").focus(); }
  if (f.matches(".personf")) {
    const box = f.querySelector("input"), mail = box.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { f.querySelector(".oops").textContent = "Enter an email address, like name@example.com"; box.setAttribute("aria-invalid", "true"); return box.focus(); }
    if (f.dataset.home) { const id = addPerson(mail, true); box.value = ""; if (mailing && $("#dlg").open) $("#dlg").close(); return void invite(id); }
    const id = addPerson(mail); if (!f.dataset.on) { box.value = ""; return void invite(id); }
    const at = f.dataset.share, has = sharedWith(store.state, booksOf(store.state)[at].with).includes(id);
    if (!has) toggleShare(at, id); shareDialog(at); return void invite(id, at);
  }
  if (f.matches(".placef")) { if (!$("#city").value.trim()) return setPlace(null); return void offerPlaces().then((l) => l[0] && setPlace(l[0])); }
  const r = recipe(f.dataset.id);
  if (f.matches(".editf")) {
    const form = Object.fromEntries(new FormData(f)), link = form.link = sourceOf(form.link);
    if (!form.title.trim()) return f.elements.title.focus();
    if (link && !goodLink(link)) return toast("The link should start with https://");
    const was = r.link, shot = shots[r.id]; delete shots[r.id]; const tags = picked[r.id] && tagsNow(r.id); delete picked[r.id]; delete view.typed?.[r.id]; delete view.serves[r.id]; $("#main").innerHTML = "";
    if (isGuest(r.id)) { cloud.editGuest(r.id, { edit: changesOf(r.base, form), unsure: [], ...(shot ? { image: shot, ownphoto: true } : shot === "" ? { image: null, ownphoto: false, nophoto: link } : {}) }); doneEditing(r.id); return toast("Recipe saved for everyone"); }
    store.change((s) => setUser(s, r.id, { edit: changesOf(r.base, form), unsure: [], ...(tags ? keptTags(r.id, tags) : {}), ...(shot ? { image: shot, ownphoto: true } : shot === "" ? { image: null, ownphoto: false, nophoto: link } : {}) })); doneEditing(r.id); toast("Recipe saved"); { const now = recipe(r.id); if (now?.link && shot == null && !store.state.user[r.id]?.ownphoto && !wants(now) && !now.of && (now.link !== was || !now.image)) { photos.delete(r.id); void photoFrom(r.id, now.link, true); } }
  } else if (f.matches(".tagf")) {
    const text = $("#newtag").value.trim(); if (!text) return $("#newtag").focus();
    const known = sameTag(text), [g, t] = known || [guessGroup(text), cap(text)]; if (!known) saveTag("", t, g, ""); // one that exists already is switched on instead of made twice
    applyChanges(); const now = tagsNow(r.id), had = now[g] || []; $("#newtag").value = "";
    setTags(r.id, { ...now, [g]: had.includes(t) ? had : g === "level" ? [t] : [...had, t] }); toast(known ? `${t} is on this recipe` : `${t} created in ${GROUPS[g]}`, known ? null : { act: "tagform", label: "Edit", t, g, id: r.id }); $("#newtag").focus({ preventScroll: true });
  } else if (f.matches(".tagone")) {
    const k = view.tag, name = $("#tagname").value.trim(), t = name === k.t ? name : cap(name), twin = sameTag(t); if (!name) return $("#tagname").focus();
    if (twin && twin[1] !== k.t) { f.querySelector(".oops").textContent = `You already have ${twin[1]}, in ${GROUPS[twin[0]]}.`; return $("#tagname").focus(); }
    saveTag(k.t, t, k.g, k.colour); render(); tagDialog(k.id, true); toast(k.t ? `${t} saved` : `${t} created in ${GROUPS[k.g]}`);
  } else if (f.matches(".write")) {
    const text = $("#note").value.trim(); if (!notesIn(text).length) return $("#note").focus();
    const step = stepOf("#where"); draft.set(r.id); $("#note").blur(); addNote(r, text, step);
  } else if (f.matches(".notef")) {
    const text = $("#note2").value.trim(), step = stepOf("#where2"), id = f.dataset.note; if (!notesIn(text).length) return $("#note2").focus();
    $("#dlg").close(); const [first, ...more] = notesIn(text);
    if (id) store.change((s) => setNotes(s, r, (ns) => ns.flatMap((x) => (x.id === id ? [{ ...x, text: first, step }, ...more.map((t) => ({ ...x, id: newId(), text: t, step }))] : [x])))); else addNote(r, text, step);
  } else {
    const name = $("#bookname").value.trim(); if (!name) return $("#bookname").focus();
    const id = f.dataset.book || `b${newId()}`;
    $("#dlg").close(); store.change((s) => setBook(s, id, { name, ...(r ? { recipes: [r.id] } : {}) }));
    if (r) toast(`Added to ${name}`); else go(`#book-${id}`);
  }
});
// Dragging a tag to another category: with the mouse at once, with a finger after holding it for a moment.
let held = null;
const dropDrag = () => { if (!held) return; clearTimeout(held.hold); held.ghost?.remove(); held.el.classList.remove("lifted"); $("#dlg").classList.remove("dragging"); document.querySelectorAll(".over, .here").forEach((x) => x.classList.remove("over", "here")); held = null; };
// Where a dragged tag would land: the category, and the tag it would come before.
const spot = (e) => {
  const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-zone]"); if (!zone || zone.dataset.zone === "bin") return { zone };
  const next = [...zone.querySelectorAll("[data-drag]")].filter((x) => x !== held.el).find((x) => { const b = x.getBoundingClientRect(); return e.clientY < b.top || (e.clientY <= b.bottom + 6 && e.clientX < b.left + b.width / 2); });
  return { zone, before: next || zone.querySelector(".addin") };
};
const lift = () => { held.ghost = document.createElement("div"); held.ghost.className = "ghost"; held.ghost.textContent = held.el.dataset.drag; ($("#dlg").open ? $("#dlg") : document.body).append(held.ghost); held.el.classList.add("lifted"); $("#dlg").classList.add("dragging"); const css = getComputedStyle(held.el); if (held.el.dataset.c != null) held.ghost.style.cssText = `background:${css.backgroundColor};color:${css.color}`; held.on = true; };
document.addEventListener("pointerdown", (e) => {
  const el = e.target.closest("[data-drag]"); if (!el || e.button) return; dropDrag();
  held = { el, id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== "mouse" };
  if (held.touch) held.hold = setTimeout(() => { if (held) { lift(); held.ghost.style.translate = `${held.x + 10}px ${held.y - 46}px`; } }, 320);
});
document.addEventListener("pointermove", (e) => {
  if (!held || e.pointerId !== held.id) return; const far = Math.hypot(e.clientX - held.x, e.clientY - held.y) > 7;
  if (!held.on) { if (!far) return; if (held.touch) return dropDrag(); lift(); }
  held.ghost.style.translate = `${e.clientX + 10}px ${e.clientY - (held.touch ? 46 : 12)}px`;
  const { zone, before } = spot(e); document.querySelectorAll(".over").forEach((x) => x !== zone && x.classList.remove("over")); document.querySelectorAll(".here").forEach((x) => x.classList.remove("here"));
  if (zone) { zone.classList.add("over"); before?.classList.add("here"); }
  const { top, bottom } = $("#dlg").getBoundingClientRect(); held.by = zone?.dataset.zone === "bin" ? 0 : e.clientY < top + 70 ? -7 : e.clientY > bottom - 150 ? 7 : 0;
  if (held.by && !held.rolling) (function roll() { if (!held?.by) { if (held) held.rolling = false; return; } held.rolling = true; $("#dlg").scrollBy({ top: held.by, behavior: "instant" }); requestAnimationFrame(roll); })(); // keeps scrolling while the tag is held near an edge
});
document.addEventListener("touchmove", (e) => { if (held?.on) e.preventDefault(); }, { passive: false });
document.addEventListener("contextmenu", (e) => { if (held?.touch) e.preventDefault(); });
document.addEventListener("pointercancel", dropDrag);
document.addEventListener("pointerup", (e) => {
  if (!held || e.pointerId !== held.id) return; const { on: moved, el } = held, { zone, before } = moved ? spot(e) : {}, { drag: t, from, id } = el.dataset; dropDrag(); if (!moved) return;
  view.dropped = Date.now(); if (!zone) return; // the click that can follow is not a press
  if (zone.dataset.zone === "bin") return acts.deltag({ id, g: from, t });
  placeTag(t, zone.dataset.zone, before?.dataset.drag); render(); tagDialog(id, true); if (zone.dataset.zone !== from) toast(`${t} is now in ${GROUPS[zone.dataset.zone]}`);
});
let nameTimer, nameSave = null;
const flush = () => { clearTimeout(nameTimer); nameSave?.(); nameSave = null; };
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "note") { // suggest the step while typing, until one is picked by hand
    const id = el.dataset.id, d = draft.get(id), step = d.chosen ? d.step : notesIn(el.value).length > 1 ? "each" : suggestStep(recipe(id), el.value);
    draft.set(id, { ...d, text: el.value, step }); setAt($("#where"), String(step ?? "")); $(".write .btn").textContent = noteWord(el.value);
  }
  if (el.id === "note2" && !el.form.dataset.note) $(".btn", el.form).textContent = noteWord(el.value);
  if (el.id === "newtag") siftTags();
  if (el.id === "tagname") { view.tag.name = el.value; $(".seen .tag").textContent = el.value.trim() ? cap(el.value.trim()) : "New tag"; }
  if (el.id === "city") offerPlaces();
  if (el.id === "name") { const name = el.value.trim() || NOBODY(); clearTimeout(nameTimer); nameSave = () => store.change((s) => setApp(s, "profile", { name })); nameTimer = setTimeout(flush, 500); }
  if (el.closest(".editf")) { const f = el.closest("form"); (view.typed ??= {})[f.dataset.id] = Object.fromEntries(new FormData(f)); } // kept if you look elsewhere before saving
  if (["kg", "cm", "age"].includes(el.id)) {
    const { id, value } = el; if (id !== view.field) flush(); view.field = id; clearTimeout(nameTimer);
    nameSave = () => { store.change((s) => setApp(s, "diet", { [id]: value })); if ($("#needs")) $("#needs").innerHTML = needsBox(); }; nameTimer = setTimeout(flush, 400);
  }
  if (el.id === "fillq") { $("#fills").innerHTML = fills(el.dataset.book, el.value); return; }
  if (el.id === "q2" && document.activeElement === el) { $("#q1").value = el.value; if (route()[0] === "recipes") render(); } // anywhere else the list under the field is enough, until Enter
});
$(".find").addEventListener("submit", (e) => { e.preventDefault(); const q = $("#q1").value; keepSearch(q); hideHints(); $("#q2").value = q; go("#recipes"); });
// What shows under the search field when it is pressed: the last searches and what came in last. While somebody types, the recipes
// that match, those of friends too, and the tags. The landing page makes room for it, and on a phone it takes the whole screen.
const hints = document.createElement("div"); hints.id = "hints"; hints.hidden = true; hints.setAttribute("role", "group"); hints.setAttribute("aria-label", "Search suggestions"); document.body.append(hints);
let hinted = null; // the field it belongs to
const whole = (all) => all.filter((x) => !all.some((y) => plain(y).startsWith(plain(x)) && /^[a-z0-9]/.test(plain(y).slice(plain(x).length)))); // "pepitori" goes when there is "pepitoria"
const searchKey = () => `searches:${cloud.who?.() || store.book || ""}`, searches = () => { try { const x = JSON.parse(kept(searchKey())); return Array.isArray(x) ? whole(x.filter((s) => typeof s === "string")) : []; } catch { return []; } };
function keepSearch(q) { q = q.trim().replace(/\s+/g, " ").slice(0, 60); if (q.length > 1 && signedIn()) kept(searchKey(), JSON.stringify([q, ...searches().filter((x) => plain(x) !== plain(q))].slice(0, 6))); }
// The letters that were typed stand out in the name, whatever accents either of them has.
function marked(title, words) {
  const at = [...title], low = at.map((c) => plain(c)), on = at.map(() => false), text = low.join(""), of = low.flatMap((c, i) => [...c].map(() => i));
  for (const w of words) if (w) for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + w.length)) if (w.length > 4 || !/[a-z0-9]/.test(text[i - 1] || " ")) for (let k = 0; k < w.length; k++) on[of[i + k]] = true;
  return at.map((c, i) => `${on[i] && !on[i - 1] ? "<b>" : ""}${esc(c)}${on[i] && !on[i + 1] ? "</b>" : ""}`).join("");
}
function hintsFor(q) {
  const row = (r) => `<a class="mini" href="#recipe-${esc(r.id)}">${pic(r)}<span>${esc(r.title)}</span></a>`, part = (title, more, html) => `<section><div class="hh"><h3>${title}</h3>${more}</div>${html}</section>`;
  const tags = (list) => `<div class="tags">${list.map(([g, t]) => `<button type="button" class="tag" data-act="find" data-g="${g}" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
  if (q.trim()) {
    const want = plain(q.trim()), words = want.split(/\s+/), fits = searchFor(q, RECIPES), near1 = (x) => fits(x) || { at: 99 };
    const best = (list, of) => list.map((x) => [near1(of(x)).at, x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), hits = best(findRecipes(RECIPES, q), (x) => x), theirs = best(findTheirs(store.state, q, {}).filter((x) => !x.f.example), (x) => x.r), why = (x) => near1(x).by || "";
    const line = (x, href, by = "") => { const more = [by, why(x)].filter(Boolean).join(" · "); return `<a class="mini hit" href="${href}">${pic(x)}<span>${marked(x.title, plain(x.title).includes(want) || !words.some((w) => w.length > 2) ? words : words.filter((w) => w.length > 2))}${more ? `<small>${esc(more)}</small>` : ""}</span></a>`; };
    const like = Object.keys(GROUPS).flatMap((g) => tagsIn(g).filter((t) => plain(t).startsWith(want) && RECIPES.some((r) => recipeTags(r)[g]?.includes(t))).map((t) => [g, t])).slice(0, 4), all = hits.length + theirs.length, some = hits.slice(0, 8), rest = theirs.slice(0, Math.max(3, 8 - some.length));
    return all || like.length ? `${all ? part("Recipes", all > some.length + rest.length ? `<button type="button" class="link" data-act="searchfor" data-q="${esc(q)}">See all ${all}</button>` : "", `<div class="hrows">${some.map((x) => line(x, `#recipe-${esc(x.id)}`)).join("")}${rest.map((x) => line(x.r, `#theirs-${esc(theirId(x))}`, x.f.name)).join("")}</div>`) : ""}${like.length ? part("Tags", "", tags(like)) : ""}` : `<p class="short">Nothing matches “${esc(q.trim())}”.</p>`;
  }
  const last = searches().slice(0, 5), added = RECIPES.filter(addedAt).sort(newest).slice(0, 4);
  return `${last.length ? part("Last searched", `<button type="button" class="link" data-act="nosearches">Clear</button>`, `<div class="tags">${last.map((s) => `<button type="button" class="tag" data-act="searchfor" data-q="${esc(s)}">${icon("clock")}${esc(s)}</button>`).join("")}</div>`) : ""}${added.length ? part("Last added", RECIPES.length > 4 ? `<button type="button" class="link" data-act="lastadded">See all</button>` : "", `<div class="hrows">${added.map(row).join("")}</div>`) : ""}`;
}
const seeking = (on, up = 0) => { const d = document.documentElement, was = d.classList.contains("rise") || on; d.classList.toggle("seek", on && phone.matches); d.classList.toggle("rise", on && !phone.matches); if (on) d.style.setProperty("--up", `${up}px`); if (was && !phone.matches) { const end = performance.now() + 380, step = () => { placeHints(); if (performance.now() < end) requestAnimationFrame(step); }; step(); } };
function placeHints() {
  if (hints.hidden || !hinted) return; const s = hints.style, v = window.visualViewport, from = v ? v.offsetTop : 0, end = v ? from + v.height : innerHeight;
  if (document.documentElement.classList.contains("seek")) { document.documentElement.style.setProperty("--vt", `${from}px`); s.left = "0px"; s.width = "100%"; s.top = `${from}px`; const tall = Math.max(innerHeight, screen.height); s.height = s.maxHeight = `${tall}px`; s.paddingBottom = `${tall - (end - from) + 32}px`; return; } // it goes on behind the keyboard, which is see-through
  const b = hinted.closest(".search").getBoundingClientRect(); s.height = s.paddingBottom = "";
  if (b.bottom < 20 || b.top > end) return hideHints(); s.left = `${b.left}px`; s.width = `${b.width}px`; s.top = `${b.bottom + 10}px`; s.maxHeight = `${Math.max(160, end - b.bottom - 22)}px`;
}
function showHints(field) {
  if (!store.ready || !signedIn()) return hideHints(); const html = hintsFor(field.value); if (!html) return hideHints();
  const b = field.closest(".search").getBoundingClientRect(), opens = hints.hidden || hinted !== field; hinted = field; hints.innerHTML = html; hints.scrollTop = 0; hints.hidden = false; field.setAttribute("aria-expanded", "true");
  if (opens) seeking(field.id === "q1", Math.max(0, Math.min(b.top - 120, 470 - (innerHeight - b.bottom)))); placeHints();
}
function hideHints() { if (hints.hidden) return; hints.hidden = true; hinted?.setAttribute("aria-expanded", "false"); hinted = null; seeking(false); }
$(".find").insertAdjacentHTML("afterbegin", `<button type="button" class="quit" aria-label="Close search">${icon("left")}</button>`); $(".find .quit").addEventListener("click", () => { hideHints(); $("#q1").value = ""; document.activeElement?.blur(); });
const nearField = (el) => !!(hinted?.closest(".find") || hinted?.closest(".search"))?.contains(el);
const shortAsk = () => { for (const f of [$("#q1"), $("#q2")]) f.placeholder = phone.matches ? "Search recipes" : "Search for recipes, ingredients, categories..."; }; shortAsk(); phone.addEventListener("change", shortAsk);
for (const f of [$("#q1"), $("#q2")]) {
  f.setAttribute("aria-controls", "hints"); f.setAttribute("aria-expanded", "false"); f.setAttribute("role", "combobox"); f.setAttribute("autocomplete", "off");
  f.addEventListener("click", () => showHints(f)); f.addEventListener("input", () => showHints(f)); f.addEventListener("change", () => { if (f.id === "q2") keepSearch(f.value); });
  f.addEventListener("keydown", (e) => { if (e.key === "Escape" && !hints.hidden) { e.preventDefault(); hideHints(); } else if (e.key === "Enter") { if (f.id === "q2") { keepSearch(f.value); hideHints(); if (route()[0] !== "recipes" && f.value.trim()) go("#recipes"); if (phone.matches) f.blur(); } } else if (e.key === "ArrowDown") { e.preventDefault(); if (hints.hidden) showHints(f); $("button, a", hints)?.focus(); } });
}
hints.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { const f = hinted; e.preventDefault(); hideHints(); return f?.focus(); } if (!/^Arrow/.test(e.key)) return;
  e.preventDefault(); const all = [...hints.querySelectorAll("button, a")], i = all.indexOf(document.activeElement) + (/Down|Right/.test(e.key) ? 1 : -1); if (i < 0) hinted?.focus(); else all[Math.min(i, all.length - 1)].focus();
});
hints.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") e.preventDefault(); }); // the field keeps the cursor
hints.addEventListener("click", (e) => { if (e.target.closest("a, [data-act=find]") && hinted?.value) keepSearch(hinted.value); if (e.target.closest("a, [data-act=find]")) { const q = $("#q1"); hideHints(); if (route()[0] !== "recipes") q.value = $("#q2").value = ""; } });
document.addEventListener("pointerdown", (e) => { if (!hints.hidden && !hints.contains(e.target) && !nearField(e.target)) hideHints(); }, true);
document.addEventListener("focusin", (e) => { if (!hints.hidden && !hints.contains(e.target) && !nearField(e.target)) hideHints(); });
addEventListener("hashchange", hideHints); addEventListener("scroll", placeHints, { passive: true }); addEventListener("resize", placeHints); visualViewport?.addEventListener("resize", placeHints);
document.addEventListener("pointerdown", (e) => { if (e.target.closest("#places")) e.preventDefault(); }); // keeps the field from losing focus before the press lands
document.addEventListener("change", (e) => { if (e.target.dataset.photo) return void pickPhoto(e.target.dataset.photo, e.target.files[0]);
  if (e.target.id === "any") { takeFiles(e.target.files, e.target.dataset.id); e.target.value = ""; return; }
  const key = e.target.dataset?.tick; if (key) { const l = lineOf(key), is = e.target.checked ? "done" : ""; if (l) store.change((s) => markLine(s, l, is)); return; }
}); document.addEventListener("change", (e) => { // leaving the field with a whole name in it is enough
  if (e.target.id !== "city") return; const text = e.target.value.trim(); if (!text) { if (settings().place) setPlace(null); return; }
  offerPlaces().then((l) => { if (l[0]?.exact && $("#city")?.value.trim() === text) setPlace(l[0]); });
});
addEventListener("pagehide", flush);

// Drag and drop: from the tray adds, from another meal moves.
let drag = null;
document.addEventListener("dragstart", (e) => { const el = e.target.closest?.(".meal, .mini"); if (!el) return; drag = { ...el.dataset }; el.classList.add("drag"); e.dataTransfer.setData("text/plain", el.innerText); });
document.addEventListener("dragend", (e) => { drag = null; e.target.classList?.remove("drag"); document.querySelectorAll(".over").forEach((x) => x.classList.remove("over")); });
const dropped = (e) => { const kinds = [...(e.dataTransfer?.types || [])]; return !drag && anyBox() && (kinds.includes("Files") || (!e.target.closest?.("input, textarea") && kinds.some((k) => /^text\/(?:plain|uri-list)$/.test(k)))); };
document.addEventListener("dragover", (e) => { const f = !drag && e.dataTransfer?.types.includes("Files") && $(".photof"); if (f) { e.preventDefault(); return f.classList.toggle("over", f.contains(e.target)); } if (dropped(e)) { e.preventDefault(); return anyBox().closest(".shoot").classList.add("over"); } const s = drag && e.target.closest?.(".slot"); document.querySelectorAll(".over").forEach((x) => x !== s && x.classList.remove("over")); if (s) { e.preventDefault(); s.classList.add("over"); } });
document.addEventListener("dragleave", (e) => { if (!e.relatedTarget) document.querySelectorAll(".shoot").forEach((x) => x.classList.remove("over")); });
document.addEventListener("drop", (e) => {
  const pf = !drag && e.dataTransfer?.files.length && $(".photof"); if (pf) { e.preventDefault(); pf.classList.remove("over"); return void (pf.contains(e.target) && pickPhoto(pf.dataset.id, e.dataTransfer.files[0])); }
  if (dropped(e)) { e.preventDefault(); const box = anyBox(), id = box.dataset.id, d = e.dataTransfer; box.closest(".shoot").classList.remove("over"); return d.files.length ? takeFiles(d.files, id) : takeText((d.getData("text/uri-list") || d.getData("text/plain")).replace(/^#.*\n?/gm, ""), id); }
  const s = drag && e.target.closest?.(".slot"); if (!s) return;
  e.preventDefault(); const d = drag, to = s.dataset; drag = null;
  if (d.id) plan(d.id, to.day, to.meal); else store.change((x) => planMove(x, { day: d.day, meal: d.meal, index: +d.i }, { day: to.day, meal: to.meal }));
});

// The landing page takes the next colour each time it opens, as noted in Figma, unless one is fixed in Profile.
const GROUNDS = Object.keys(GROUND), kept = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
let homeChoice = kept("home"), turn = GROUNDS.includes(kept("ground")) ? GROUNDS.indexOf(kept("ground")) + 1 : Math.floor(Math.random() * GROUNDS.length);
kept("ground", GROUNDS[turn % GROUNDS.length]);
const nextGround = () => { const now = homeGround(); do turn++; while (homeGround() === now); kept("ground", homeGround()); };
const newGround = () => { if (!GROUNDS.includes(settings().home)) nextGround(); };
function homeGround() {
  const fixed = store.ready ? settings().home : homeChoice; if (GROUNDS.includes(fixed)) return fixed;
  const mine = store.ready ? profile().me.split("-")[1] : kept("mine"), i = turn % GROUNDS.length; if (store.ready) kept("mine", mine || "");
  return GROUNDS[i] === mine ? GROUNDS[(i + 1) % GROUNDS.length] : GROUNDS[i];
}
const START = { occasion: ["Weeknight", "Dinner", "Apéro"], theme: ["Asian", "Izakaya", "Trattoria", "Spanish"], diet: ["Vegetarian", "Vegan"], season: ["Summer"], dish: ["Soup"] };
const heroTags = () => { $("#hero .tags").innerHTML = !RECIPES.length ? "" : Object.entries(START).flatMap(([g, ts]) => ts.map(named).flatMap((t) => { const to = homeOf(g, t); return staying(to, [t]).map(() => tagBtn(to, t)); })).join(""); };
// Setting a picture again, even to the same address, starts its animation over. The page is drawn again each time a recipe fills itself in.
function dress1(img, src) { if (img.dataset.src !== src) { img.dataset.src = src; img.src = src; } }
function paintHero() {
  heroTags();
  const ground = homeGround(), mine = profile().me.split("-")[1];
  $("#hero").className = `${ground}${RECIPES.length || arriving() ? "" : " bare"}`;
  $("#hero .me").classList.toggle("clash", ground === mine);
  dress1($("#hero .me img"), faceSrc().replace("-purple.", ground === "lime" || ground === "orange" ? "-violet." : "-purple.")); // the lighter purple Figma uses on these two
  dress1($("#hero .logo"), `assets/logo-${ground === "black" ? "white" : "black"}.svg`);
}
document.querySelectorAll(".search>span").forEach((s) => { s.outerHTML = icon("search"); });
$(".go span").outerHTML = icon("right");
$("#hero .clear").innerHTML = icon("x");
document.querySelectorAll(".round[data-act=add]").forEach((b) => { b.innerHTML = icon("plus"); });

// Pages scale with the window, outlines don't: tags and cards keep the 1.5 of the design system on screen.
const dashOf = (w) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'><rect x='${w / 2}' y='${w / 2}' style='width:calc(100% - ${w}px);height:calc(100% - ${w}px)' rx='20' ry='20' fill='none' stroke='#000' stroke-width='${w}' stroke-dasharray='8 4'/></svg>`).replace(/'/g, "%27")}")`;
const fit = () => { const w = innerWidth > 760 ? document.documentElement.clientWidth / 1728 : 1; for (const [k, min] of [["--z", .7], ["--zm", .86]]) document.documentElement.style.setProperty(k, Math.min(1, Math.max(min, w))); const w2 = +(1.5 / Math.min(1, Math.max(.86, w))).toFixed(3), st = $("#main").style; st.setProperty("--k", w2 / 1.5); st.setProperty("--dash", dashOf(w2)); }; // only main is scaled this way
fit(); addEventListener("resize", fit);
matchMedia("(max-width:760px)").addEventListener("change", () => { if (route()[0] === "recipes") render(); });
// Bullets copied from a page often arrive without their dots, so they get them back.
document.addEventListener("paste", (e) => {
  const el = e.target, d = e.clipboardData, text = d?.getData("text/plain") || ""; if (!["note", "note2"].includes(el.id) || notesIn(text).length > 1) return;
  const page = new DOMParser().parseFromString(d?.getData("text/html") || "", "text/html"), own = (li) => { const c = li.cloneNode(true); c.querySelectorAll("ul, ol").forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); }, items = [...page.querySelectorAll("li")].map(own).filter(Boolean);
  const bare = plain(text).replace(/\s+/g, ""), all = plain(items.join("")).replace(/\s+/g, ""); if (items.length < 2 || bare !== all) return; // only when the list is all there is
  e.preventDefault(); const before = el.value.slice(0, el.selectionStart); el.setRangeText(`${before && !before.endsWith("\n") ? "\n" : ""}${items.map((t) => `• ${t}`).join("\n")}`, el.selectionStart, el.selectionEnd, "end"); el.dispatchEvent(new Event("input", { bubbles: true }));
});
// A copied picture lands in the photo field of the edit page, wherever the cursor is. Copied text stays text.
document.addEventListener("paste", (e) => {
  const f = $(".editf .photof"), d = e.clipboardData; if (!f || $("#dlg").open || !d) return; const file = [...d.files].find(isPicture), link = file ? "" : picIn(d.getData("text/html")); if ((!file && !link) || (e.target.closest?.("input, textarea") && d.getData("text/plain").trim())) return;
  e.preventDefault(); const id = f.dataset.id, show = () => $(".photof").scrollIntoView({ block: "nearest", behavior: "smooth" }); if (file) return void pickPhoto(id, file).then(show); shots[id] = link; newPhotoField(id); show();
});
// What is pasted starts by itself: a link, a picture, a video or a text. A typed link starts with Enter.
document.addEventListener("paste", (e) => {
  const box = anyBox(), d = e.clipboardData, text = d?.getData("text/plain").trim() || "", from = e.target.id === "from"; if (!box || (!from && e.target.closest?.("input, textarea"))) return;
  if (d?.files.length) { e.preventDefault(); return takeFiles(d.files, box.dataset.id); }
  if (goodLink(text) && !/\s/.test(text) ? true : from ? /\n/.test(text) || linkIn(text) : text) { e.preventDefault(); takeText(text, box.dataset.id); }
});
// Some keyboards put a copied link in without a paste. A whole link that arrives in one go starts too, and typing doesn't.
document.addEventListener("input", (e) => {
  const f = e.target; if (f.id !== "from") return; const v = f.value.trim(), was = f.was || 0; f.was = v.length;
  const link = /\s/.test(v) ? linkIn(v) : goodLink(v) && new URL(v).pathname.length > 1 && v; if (v.length - was > 11 && link) { f.was = 0; takeText(link, anyBox()?.dataset.id || ""); }
});
let failed = false;
// What happens by itself, such as news from others or a recipe that was read from its page, never touches a page while somebody types on it. It shows a moment after.
const typing = () => !!document.activeElement?.matches("#main input:not([type=checkbox],[type=radio],[type=file]), #main textarea");
const news = () => { if (typing()) view.late = true; else if (!(route()[0] === "edit" && $(".editf"))) render(); };
document.addEventListener("focusout", () => setTimeout(() => { if (view.late && !typing()) { view.late = false; news(); } }, 500));
$("#dlg").addEventListener("cancel", (e) => { if (e.target === e.currentTarget && unsaved()) e.preventDefault(); }); // Escape doesn't throw away what was typed, the cross does
// Links that were made to such a recipe before are turned off.
const shut = new Set();
async function closeLinks() {
  if (!store.ready || !account.live || !signedIn()) return;
  for (const id of Object.keys(store.state.app.links || {})) if (store.state.app.links[id] && fromLink(id) && !shut.has(id)) { shut.add(id); try { await account.recipeLink(id, false); store.change((s) => setApp(s, "links", { [id]: null })); } catch {} }
}
store.onchange = (far) => { setTimeout(fillIn, 0); setTimeout(closeLinks, 0); if (far === true || view.calm) return news(); if (route()[0] === "edit" && $(".editf")) return; if (!["note", "name", "city", "kg", "cm", "age"].includes(document.activeElement?.id)) render(); };
store.onerror = () => { if (!failed) toast("Your last change couldn't be saved. It will be lost when you close the page."); failed = true; };
$("#bar .end").insertAdjacentHTML("beforeend", `<a class="btn light out1" href="#login">Log in</a><a class="btn out1" href="#signup">Sign up</a>`);
let was = route()[0]; if (!["recipe", "edit"].includes(was)) view.place = location.hash; view.folded = was !== "home" && !door.is(was); history.scrollRestoration = "manual";
addEventListener("hashchange", (e) => {
  const l = view.leaving; view.leaving = null; if (l && location.hash !== l) { history.replaceState(null, "", view.place || "#home"); location.hash = l; return; }
  if (!["recipe", "edit"].includes(route()[0])) view.place = location.hash;
  if (route()[0] === "edit" && !history.state?.from) history.replaceState({ from: new URL(e.oldURL).hash || "#home" }, ""); if (location.hash.startsWith("#join-") && signedIn()) return void invitedIn(); flush(); view.moved = true; const now = route()[0]; if (now !== "home") view.folded = !door.is(now); else if (was !== "home" && (!view.folded || !RECIPES.length)) newGround(); was = now; closeMenu(); $("#dlg").close(); if (!["recipes", "recipe", "theirs", "see", "edit"].includes(route()[0])) { view.filters = {}; $("#q1").value = $("#q2").value = ""; } render(); scrollTo({ top: 0, behavior: "instant" }); });
door.onin = (text) => { view.folded = false; const link = Object.values(passed)[0]?.link; history.replaceState(null, "", link ? `#see-${link}` : "#home"); store.change((s) => setApp(s, "session", { in: true })); scrollTo({ top: 0, behavior: "instant" }); toast(text); if (link) keepIt(link); };
// What friends keep, as recipes to look at. It was written by somebody else, so only what a recipe needs comes through, and only in the shape it should have.
cloud.recipes = (rows) => {
  const docs = new Map(rows.map((r) => [r.id, r.doc || {}])), text = (x, n) => (["string", "number"].includes(typeof x) ? String(x).slice(0, n) : ""), some = docs.get("")?.only, first = docs.has("") ? SEED.map((r) => r.id).filter((id) => !Array.isArray(some) || some.includes(id)) : [];
  return [...new Set([...docs.keys(), ...first])].filter((id) => /^[\w-]{1,80}$/.test(id) && (first.includes(id) || docs.get(id).made === true) && !docs.get(id)?.binned).map((id) => {
    const u = docs.get(id) || {}, own = SEED.find((r) => r.id === id && first.includes(id)), base = own ? own.base || metricRecipe(own) : rec({ id, title: "Untitled", source: "website", tags: { occasion: [], theme: [], diet: [], level: [], dish: [] } });
    const form = u.edit && typeof u.edit === "object" ? Object.fromEntries(Object.entries({ title: 200, intro: 2000, serves: 6, prep: 6, cook: 6, link: 2000, ingredients: 20000, steps: 60000 }).filter(([k]) => u.edit[k] !== undefined).map(([k, n]) => [k, text(u.edit[k], n)])) : undefined;
    if (form?.link && !goodLink(form.link)) form.link = "";
    const image = typeof u.image === "string" && /^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|https:\/\/[^\s"'<>()\\]+)$/.test(u.image) ? u.image : own?.image, r = Object.assign({ ...base }, edited(metricRecipe(base), form, FOODS), { notes: [], rating: null, made: false, at: when(u.at) }); Object.defineProperty(r, "base", { value: metricRecipe(base), enumerable: false, configurable: true, writable: true }); if (image) r.image = image; else delete r.image;
    const own1 = cleanDoc("user", { rating: u.rating, notes: u.notes }); r.stars = own1.rating || 0; r.said = notesOf({ ...r, notes: (own?.notes || []).filter((t) => typeof t === "string") }, { note: text(u.note, 5000), ...(own1.notes ? { notes: own1.notes } : {}) }); return r; // their rating and their notes
  }).sort((a, b) => b.at - a.at);
};
cloud.late = () => toast("Your cookbook can't be reached. Trying again.");
// Somebody who already has an account opened an invitation.
async function invitedIn() {
  const id = /^#join-([^/]+)/.exec(location.hash)?.[1]; if (!id || !cloud.on || !store.ready || !signedIn()) return; history.replaceState(null, "", "#home"); render();
  const x = await account.invitation(id).catch(() => null); if (!signedIn()) return;
  if (!x) return void toast("This invitation has run out. Ask for a new one.");
  if (x.mine) return void toast("This is your own link. Send it to your friends.");
  if (x.known && !x.home) { go("#settings-friends"); return void toast(`You and ${x.from} are already friends`); }
  if (x.home && homely()) return void dialog(`${esc(x.from)} wants to cook together`, `<p>You already share a home with ${esc(atHomeNames())}. One person can be in one home, so leave that one first.</p><a class="btn" href="#settings-friends">My home</a>`);
  dialog(`${esc(x.from)} ${x.home ? "wants to cook together" : "invited you"}`, `<p>${x.home ? "You'll share your recipes, week and shopping list. You each have your own profile, ratings and diet." : x.book ? `Become friends and fill “${esc(x.book)}” together.` : "Become friends and see each other's recipes."}</p><button class="btn" data-act="accept" data-id="${esc(id)}" data-from="${esc(x.from)}" ${x.home ? 'data-home="1"' : ""}>${x.home ? "Cook together" : "Accept"}</button>`);
}
render();
store.start().then(invitedIn);
}
// A page that stays open for days would keep running an old version. When it is looked at again and nothing is being typed or read, it starts afresh.
if (!window.claude?.use && /^https:$/.test(location.protocol)) {
  const mark = async () => { try { const r = await fetch("app.js", { method: "HEAD", cache: "no-store" }); return r.ok ? r.headers.get("etag") : null; } catch { return null; } };
  let mine = null, seen = Date.now(); void mark().then((x) => (mine = x));
  const busy = () => $("#dlg").open || photoStop || fetching.id || route()[0] === "edit" || document.activeElement?.matches("input, textarea, [contenteditable]");
  addEventListener("visibilitychange", async () => {
    if (document.hidden || Date.now() - seen < 6e5) return; const now = await mark(); if (!now) return; seen = Date.now(); if (!mine) return void (mine = now);
    if (now !== mine) { if (busy()) seen = 0; else location.reload(); }
  });
}
