// The shopping list, without any HTML. state.list holds one small document for each thing, so that two people can
// change it at the same time: "r-<recipe>" { recipe, serves } for a recipe on the list, "i-<id>" { text, at } for
// something typed in, and "c-<item>" { is: "done" or "gone", at: amount } for a line that was ticked or taken off.
// A tick only counts for the amount it was made at, so a line comes back when another recipe needs more of it.
const AISLES = [ // name, picture, words in English, Spanish, French and German. The first match counts.
  ["Tofu, eggs and dairy", "🥚", "tofu|\\beggs?\\b|huevo|oeuf|\\beier?\\b|(?<!coconut |peanut |almond |oat )milk|leche(?! de coco)|(?<!peanut )(?<!almond )butter(?!nut|milk squash)|mantequilla|yog|cheese|queso|fromage|kase|pecorino|parmesan|ricotta|mozzarella|feta|halloumi|cream(?! of)|\\bnata\\b|\\bcreme"],
  ["Meat and fish", "🥩", "pork|beef|veal|lamb(?!'s)|chicken(?! stock)|turkey|duck|bacon|\\bham\\b|jamon|chorizo|sausage|wurst|mince|\\bcarne\\b|pollo|cerdo|ternera|poulet|boeuf|fleisch|(?<!dried )shrimp(?! paste)|prawn|gambas?|\\bfish\\b(?! sauce)|pescado|salmon|tuna|atun|\\bcod\\b|bacalao|squid|clam|mussel|anchov"],
  ["Oils, sauces and tins", "🥫", "\\boil\\b|aceite|huile|vinegar|vinagre|sauce|salsa|soy|miso|mirin|ponzu|kecap|paste|doubanjiang|harissa|tahini|mayonnaise|mustard|mostaza|honey|miel|syrup|stock|broth|caldo|dashi|tinned|canned|\\btins?\\b|\\bcans?\\b|coconut milk|leche de coco|chilli crisp|(?:peanut|almond) butter|tamarind|kimchi|pickled|preserved|olives?\\b|aceitunas|capers|alcaparras|shaoxing|wine \\(mirin\\)"],
  ["Rice, pasta and flour", "🍚", "\\brice\\b|arroz|\\briz\\b|\\breis\\b|spaghetti|pasta|noodle|fideos|lasagn|flour|harina|farine|mehl|starch|maizena|quinoa|lentil|lenteja|chickpea|garbanzo|\\bbeans\\b(?! sprout)|alubia|polenta|barley|cebada|oats|avena|sugar|azucar|sucre|zucker|baking powder|levadura|yeast|bread ?crumb|panko|tenkasu|rice cake"],
  ["Spices and seeds", "🧂", "\\bsalt\\b|\\bsal\\b|peppercorn|(?:black|white|ground) pepper|pimienta|dried (?:\\w+ )?chil|chil[il]i? flakes|gochugaru|five-spice|spice|cumin|comino|turmeric|curcuma|oregano|cinnamon|canela|pimenton|paprika|saffron|azafran|bay lea|laurel|sesame seed|sesamo|\\bseeds?\\b|peanuts?\\b|cacahuete|almond|almendra|walnut|nuez|nueces|pine nut|pinones|katsuobushi|kombu|kobucha|\\bnori\\b|aonori|furikake|togarashi|dried shrimp|dried shiitake|dried mushroom"],
  ["Bread", "🥖", "bread|baguette|\\bpan\\b|\\bpain\\b|\\bbrot|bun\\b|tortillas?\\b|pitta|pita\\b"],
  ["Drinks", "🍷", "wine|\\bvino\\b|\\bvin\\b|beer|cerveza|soda|whiske?y|umeshu|sake\\b|juice(?<!lemon juice|lime juice)|zumo|water|agua\\b|coffee|cafe\\b|\\btea\\b"],
  ["Fruit and vegetables", "🥬", "ginger|jengibre|coriander|cilantro|parsley|perejil|basil|albahaca|\\bmint|menta|\\bdill\\b|rosemary|romero|thyme|tomillo|chives|shiso|sprouts|edamame|chil[li]|guindilla|jalapeno|\\byam\\b|enoki|mushroom|\\bherbs?\\b|salad|ensalada|fruta|verdura|vegetable|\\blimes?\\b|\\blima\\b|sage|salvia"],
];
const PICTURES = [ // a closer picture than the one of the aisle
  ["🥛", "milk|leche|cream|yog|nata\\b"], ["🧀", "cheese|queso|pecorino|parmesan|ricotta|mozzarella|feta"], ["🧈", "butter|mantequilla"], ["🥡", "tofu"], ["🫚", "ginger|jengibre"], ["🌿", "coriander|cilantro|parsley|perejil|basil|albahaca|mint|menta|dill|rosemary|romero|thyme|tomillo|chives|shiso|herb|sage|salvia|oregano|laurel|bay lea"], ["🌶️", "chil[li]|guindilla|jalapeno|gochugaru|harissa|togarashi"], ["🌱", "sprouts"], ["🫛", "edamame"], ["🍄", "mushroom|enoki|shiitake"], ["🍋", "limes?\\b"],
  ["🍗", "chicken(?! stock)|pollo|poulet"], ["🦐", "shrimp|prawn|gamba"], ["🐟", "fish(?! sauce)|salmon|tuna|cod\\b|bacalao|anchov|pescado|katsuobushi"], ["🥓", "pork|bacon|cerdo|ham\\b|jamon"], ["🍝", "spaghetti|pasta|lasagn"], ["🍜", "noodle|fideos"], ["🌾", "flour|harina|starch|tenkasu|barley|cebada|oats|quinoa"], ["🫘", "beans\\b|lentil|lenteja|chickpea|garbanzo|alubia"], ["🫙", "sugar|azucar|baking powder|pickled|preserved|kimchi|paste"], ["🍯", "honey|miel"], ["🫒", "olive"], ["🥜", "peanut|cacahuete|almond|nut\\b"], ["🍶", "soy|mirin|vinegar|vinagre|shaoxing|ponzu|sake"], ["🍲", "stock|broth|caldo|dashi"], ["🍺", "beer|cerveza"], ["🥃", "whisk"], ["🧻", "paper|papel"],
];
const ORDER = ["Fruit and vegetables", "Meat and fish", "Tofu, eggs and dairy", "Bread", "Rice, pasta and flour", "Oils, sauces and tins", "Spices and seeds", "Drinks", "Other things"];
const TIDY = [ // different words for the same thing to buy
  [/^(?:kosher|coarse|sea|fine) salt$|^sal$/, "Salt"], [/^(?:neutral|vegetable|cooking|sunflower)? ?oil$/, "Vegetable oil"], [/^(?:extra-virgin )?olive oil$/, "Olive oil"], [/^(?:toasted )?sesame oil$/, "Sesame oil"],
  [/^(?:light |low-salt )?soy sauce$/, "Soy sauce"], [/^(?:toasted |white )?sesame seeds$/, "Sesame seeds"], [/^(?:ground )?black pepper(?:corns)?$/, "Black pepper"], [/^(?:ground )?sichuan peppercorns?$/, "Sichuan peppercorns"], [/^chinkiang (?:black )?vinegar$/, "Chinkiang vinegar"],
  [/^(?:eggs?|huevos?|oeufs?)$/, "Eggs"], [/^(?:leche|lait|milch)$/, "Milk"], [/^(?:mantequilla|beurre)$/, "Butter"], [/^(?:arroz|riz|reis)$/, "Rice"], [/^(?:harina|farine|mehl)(?: de trigo)?$/, "Plain flour"], [/^(?:extra firm|firm|medium-firm|pressed) tofu$/, "Firm tofu"], [/^dried shiitake(?: mushrooms)?$/, "Dried shiitake"], [/^(?:raw |white )?sugar$|^azucar$|^sucre$/, "Sugar"], [/^lemon juice$/, "Lemons"], [/^lime juice$|^limes?$/, "Limes"], [/^mirin$|^rice wine \(mirin\)$/, "Mirin"], [/^dried chil[li]+(?:es)?$/, "Dried chillies"],
];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// What a line on the list is called, which aisle it is in and which photo it has.
const known = new Map();
function product(name) {
  if (known.has(name)) return known.get(name);
  const text = plain(name).replace(/^(?:small|medium|large|big|ripe|fresh) /, "").trim(), tidied = TIDY.find(([w]) => w.test(text))?.[1];
  const juice = /^(?:lemon|lime) juice$/.test(text), choice = / or | o | ou |,/.test(text), aisle = AISLES.find(([, , w]) => new RegExp(w).test(text));
  const crops = PRODUCE.filter((p) => new RegExp(p.words).test(text)), crop = crops.length === 1 && !choice && (!aisle || aisle[0] === "Fruit and vegetables" || juice) ? crops[0] : null;
  const pic = crops[0] && (!aisle || aisle[0] === "Fruit and vegetables" || juice) ? crops[0] : null, title = tidied || crop?.name || cap(name.trim());
  const out = { key: plain(title).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80) || "item", name: title, aisle: pic ? "Fruit and vegetables" : aisle?.[0] || "Other things", emoji: PICTURES.find(([, w]) => new RegExp(w).test(text))?.[0] || (pic ? "🥬" : aisle?.[1] || "🛒"), photo: pic?.id || null };
  known.set(name, out); return out;
}
const SKIP = /^(?:(?:hot|cold|warm|boiling|mushroom soaking|ice) )?(?:water|agua|eau|wasser)$/;
// A recipe's ingredients as things to buy. "Carrots, potatoes and courgettes" is three of them.
function shoppingOf(r, serves) {
  return r.ingredients.flatMap((i) => {
    const qty = i.qty == null ? null : (i.qty * serves) / (r.serves || serves), text = plain(i.name);
    const names = i.qty == null && !/ or | o /.test(text) ? i.name.split(/,\s*(?:and\s+)?|\s+(?:and|y|et|und)\s+/) : [i.name];
    return names.filter((n) => n.trim() && !SKIP.test(plain(n).trim())).map((n) => ({ ...product(n), qty, unit: i.unit }));
  });
}
const SPOON = { tsp: 5, tbsp: 15, ml: 1, cl: 10, dl: 100, l: 1000 }, WEIGHT = { mg: 0.001, g: 1, kg: 1000 }, COUNT = /^(?:|small|medium|large)$/;
const up = (n, step) => Math.ceil(n / step - 1e-6) * step; // shops don't sell a third of an onion
function addAmounts(items) { // "450 g", "3 tbsp", "5 cloves, 1 tsp"
  const sum = {}, order = [], add = (k, n) => { if (!(k in sum)) { sum[k] = 0; order.push(k); } sum[k] += n; };
  let spoons = true;
  for (const { qty, unit = "" } of items) {
    if (qty == null) continue;
    if (SPOON[unit]) { if (!/^t/.test(unit)) spoons = false; add("ml", qty * SPOON[unit]); } else if (WEIGHT[unit]) add("g", qty * WEIGHT[unit]); else if (COUNT.test(unit)) add("", qty); else add(unit.replace(/^(clove|slice|sheet|packet|tin|can|part)s$/, "$1"), qty);
  }
  return order.map((k) => {
    const n = sum[k];
    if (k === "g") return n >= 1000 ? `${Math.round(n / 10) / 100} kg` : `${formatQty(n, "g")} g`;
    if (k === "ml") return spoons && n < 150 ? (n < 15 ? `${formatQty(n / 5, "tsp")} tsp` : `${formatQty(n / 15, "tbsp")} tbsp`) : n >= 1000 ? `${Math.round(n / 10) / 100} l` : `${formatQty(n, "ml")} ml`;
    if (k === "") return String(up(n, n < 1 ? 0.5 : 1)).replace("0.5", "½");
    return `${formatQty(n, k)} ${k}${n > 1 && /^(clove|slice|sheet|packet|tin|can|part)$/.test(k) ? "s" : ""}`;
  }).join(", ");
}
const listed = (state) => Object.entries(state.list).filter(([, x]) => !x.off);
const onList = (state, recipes) => listed(state).filter(([k]) => k.startsWith("r-")).map(([, x]) => ({ r: recipes.find((r) => r.id === x.recipe), serves: x.serves })).filter((x) => x.r);
// Every line of the list, with the same thing from several recipes added up into one.
function shoppingList(state, recipes) {
  const lines = new Map(), put = (item, from) => { if (!lines.has(item.key)) lines.set(item.key, { ...item, parts: [], from: [] }); const l = lines.get(item.key); l.parts.push({ ...item, from }); if (!l.from.includes(from)) l.from.push(from); };
  for (const { r, serves } of onList(state, recipes)) for (const x of shoppingOf(r, serves)) put(x, r.id);
  for (const [k, x] of listed(state)) if (k.startsWith("i-")) { const i = readIngredient(x.text); put({ ...product(i.name), qty: i.qty, unit: i.unit, id: k }, ""); }
  return [...lines.values()].map((l) => { const amount = addAmounts(l.parts), mark = state.list[`c-${l.key}`], is = mark && !mark.off && mark.at === `${amount}|${l.parts.length}` ? mark.is : ""; return { ...l, amount, is }; }).filter((l) => l.is !== "gone");
}
const setList = (state, docs) => { const s = copy(state); Object.assign(s.list, docs); return s; };
const addRecipeToList = (state, id, serves) => setList(state, { [`r-${id}`]: { recipe: id, serves } });
const addTyped = (state, text, id) => setList(state, { [`i-${id}`]: { text, at: Date.now() } });
function markLine(state, line, is) { // typed lines are really taken off; the ones from recipes are only hidden
  const docs = { [`c-${line.key}`]: is ? { is, at: `${line.amount}|${line.parts.length}` } : { off: true } };
  if (is === "gone") for (const p of line.parts) if (p.id) docs[p.id] = { off: true };
  if (is === "gone" && line.parts.every((p) => p.id)) docs[`c-${line.key}`] = { off: true };
  else if (is === "gone") { const rest = line.parts.filter((p) => !p.id); docs[`c-${line.key}`] = { is, at: `${addAmounts(rest)}|${rest.length}` }; }
  return setList(state, docs);
}
const clearList = (state) => setList(state, Object.fromEntries(Object.keys(state.list).map((k) => [k, { off: true }])));

// Friends and family: state.people holds { name, colour }. A cook book is shared once somebody is in its "with".
const PEOPLE = ["#b5c9ff", "#ffbc93", "#cdedb3", "#c7b7ef", "#d5ff62", "#d5bec5"];
const peopleOf = (state) => Object.fromEntries(Object.entries(state.people).filter(([, p]) => !p.off));
const someone = (state, id) => peopleOf(state)[id] || (typeof visitors === "undefined" ? null : visitors[id]) || null; // also who is in a shared cook book without being a friend
const sharedWith = (state, ids = []) => ids.filter((id) => someone(state, id));
function setPerson(state, id, patch) { const s = copy(state); s.people[id] = { ...s.people[id], ...patch }; return s; }
if (typeof module !== "undefined") { const L = require("./logic.js"); Object.assign(globalThis, { plain: L.plain, formatQty: L.formatQty, readIngredient: L.readIngredient, copy: (x) => JSON.parse(JSON.stringify(x)), PRODUCE: require("./produce.js").PRODUCE }); module.exports = { product, shoppingOf, addAmounts, shoppingList, addRecipeToList, addTyped, markLine, clearList, setPerson, sharedWith, ORDER }; }
