// The shopping list, without any HTML. state.list holds one small document for each thing, so that two people can
// change it at the same time: "r-<recipe>" { recipe, serves } for a recipe on the list, "i-<id>" { text, at } for
// something typed in, and "c-<item>" { is: "done" or "gone", at: amount } for a line that was ticked or taken off.
// A tick only counts for the amount it was made at, so a line comes back when another recipe needs more of it.
const AISLES = [ // name, picture, words in English, Spanish, French and German. The first match counts.
  ["Tofu, eggs and dairy", "🥚", "tofu|quark|gorgonzola|labneh|requeson|ricota|panna\\b|\\blatte\\b|\\blait\\b|milch\\b|sahne|burro\\b|beurre|\\buov|\\beggs?\\b|huevo|oeuf|\\beier?\\b|(?<!coconut |peanut |almond |oat )milk|leche(?! de coco)|(?<!peanut )(?<!almond )butter(?!nut|milk squash)|mantequilla|yog|cheese|queso|fromage|kase|pecorino|parmesan|ricotta|mozzarella|feta|halloumi|cream(?! of)|\\bnata\\b|\\bcreme"],
  ["Meat and fish", "🥩", "pork|beef|veal|lamb(?!'s)|chicken(?! stock)|turkey|duck|bacon|\\bham\\b|jamon|chorizo|sausage|saucisse|salchicha|butifarra|sobrasada|wurst|\\bmince\\b|minced meat|picadillo|viande|pancetta|guanciale|prosciutto|lardons?|\\bporc\\b|agneau|cordero|\\bcarne\\b|pollo|cerdo|ternera|poulet|boeuf|fleisch|(?<!dried )shrimp(?! paste)|prawn|gambas?|\\bfish\\b(?! sauce)|pescado|salmon|tuna|atun|\\bcod\\b|bacalao|squid|clams?\\b|mussel|anchov|anchoa|sardin|langostin|crevette|saumon|thon\\b"],
  ["Oils, sauces and tins", "🥫", "\\boil\\b|aceite|huile|\\bolio\\b|vinegar|vinagre|vinaigre|aceto|crushed tomatoes|chopped tomatoes|tomato puree|tomate triturado|concassees|passata|sun-?dried tomato|tomates sechees|pesto|gochujang|mayonesa|mayonnaise|moutarde|bouillon|pepinillo|gherkin|cornichon|adobo|sauce|salsa|soy|miso|mirin|ponzu|kecap|paste|doubanjiang|harissa|tahini|mayonnaise|mustard|mostaza|honey|miel|syrup|stock|broth|caldo|dashi|tinned|canned|\\btins?\\b|\\bcans?\\b|coconut milk|leche de coco|chilli crisp|(?:peanut|almond) butter|tamarind|kimchi|pickled|preserved|olives?\\b|aceitunas|capers|alcaparras|shaoxing|wine \\(mirin\\)"],
  ["Rice, pasta and flour", "🍚", "\\brice\\b|arroz|\\briz\\b|\\breis\\b|spaghetti|pasta|noodle|fideos|lasagn|flour|harina|farine|mehl|starch|maizena|quinoa|lentil|lenteja|chickpea|garbanzo|\\bbeans\\b(?! sprout)|alubia|polenta|barley|cebada|oats|avena|sugar|azucar|sucre|zucker|baking powder|baking soda|bicarbonat|levadura|levure|yeast|couscous|cuscus|bulgur|pois chiches|lentille|vermicelli|puff pastry|hojaldre|pate feuilletee|placas de lasana|bread ?crumb|panko|tenkasu|rice cake"],
  ["Spices and seeds", "🧂", "\\bsalt\\b|\\bsal\\b|peppercorn|(?:black|white|ground) pepper|pimienta|dried (?:\\w+ )?chil|chil[il]i? flakes|gochugaru|five-spice|spice|cumin|comino|turmeric|curcuma|oregano|cinnamon|canela|pimenton|paprika|saffron|azafran|bay lea|laurel|sesame seed|sesamo|garam masala|za'?atar|ras el hanout|cayenne|cayena|nutmeg|nuez moscada|muscade|cannelle|vanill|vainilla|\\bsel\\b|\\bsale\\b|\\bpepe\\b|\\bpoivre\\b|^pepper$|garlic powder|onion powder|granulated (?:garlic|onion)|ground coriander|coriander seed|graines? de|hazelnut|avellana|noisette|amande|mandorl|chestnut|currants|raisins?\\b|pasas\\b|sultanas|cashew|pistach|seaweed|dried (?:basil|dill|thyme|rosemary|parsley|mint|sage)|\\bseeds?\\b|peanuts?\\b|cacahuete|almond|almendra|walnut|nuez|nueces|pine nut|pinones|katsuobushi|kombu|kobucha|\\bnori\\b|aonori|furikake|togarashi|dried shrimp|dried shiitake|dried mushroom"],
  ["Bread", "🥖", "bread|baguette|\\bpan\\b|\\bpain\\b|\\bbrot|bun\\b|corn tortilla|tortillas?\\b|pitta|pita\\b"],
  ["Drinks", "🍷", "wine|\\bvino\\b|\\bvin\\b|\\bbeer|cerveza|soda|whiske?y|umeshu|sake\\b|juice(?<!lemon juice|lime juice)|zumo|water|agua\\b|coffee|cafe\\b|\\btea\\b"],
  ["Fruit and vegetables", "🥬", "ginger|jengibre|coriander|cilantro|parsley|perejil|basil|albahaca|\\bmint|menta|\\bdill\\b|rosemary|romero|thyme|tomillo|chives|shiso|sprouts|edamame|chil[li]|guindilla|jalapeno|\\byam\\b|enoki|mushroom|\\bherbs?\\b|salad|ensalada|fruta|verdura|vegetable|\\blimes?\\b|\\blima\\b|\\bsage\\b|salvia|coriandre|eneldo|\\baneth|persil|basili[cq]|\\bmenthe|tarragon|estragon|lemongrass|citronnelle|\\baglio|\\bajo\\b|cebollino|ciboulette|chile|pineapple"],
];
const PICTURES = [ // a closer picture than the one of the aisle
  ["🥛", "milk|leche|cream|yog|nata\\b|\\blait\\b|creme\\b"], ["🧀", "cheese|queso|pecorino|parmesan|ricotta|mozzarella|feta"], ["🥚", "\\beggs?\\b|huevo|oeuf"], ["🧈", "butter(?!nut)|mantequilla|beurre"], ["🥡", "tofu"], ["🥩", "garlic sausage|sausage|butifarra|sobrasada"], ["🫚", "ginger|jengibre"], ["🌿", "coriander|cilantro|parsley|perejil|basil|albahaca|mint|menta|dill|rosemary|romero|thyme|tomillo|chives|shiso|herb|\\bsage\\b|salvia|coriandre|eneldo|persil|tarragon|estragon|oregano|laurel|bay lea"], ["🌶️", "chil[li]|guindilla|jalapeno|gochugaru|harissa|togarashi"], ["🌱", "sprouts"], ["🫛", "edamame"], ["🍄", "mushroom|enoki|shiitake"], ["🍋", "limes?\\b"],
  ["🍗", "chicken(?! stock)|pollo|poulet"], ["🦐", "shrimp|prawn|gamba"], ["🐟", "fish(?! sauce)|salmon|tuna|cod\\b|bacalao|anchov|pescado|katsuobushi"], ["🥓", "pork|bacon|cerdo|ham\\b|jamon"], ["🍝", "spaghetti|pasta|lasagn"], ["🍜", "noodle|fideos"], ["🌾", "flour|harina|starch|tenkasu|barley|cebada|oats|quinoa"], ["🫘", "beans\\b|lentil|lenteja|chickpea|garbanzo|alubia"], ["🫙", "sugar|azucar|baking powder|pickled|preserved|kimchi|paste"], ["🍯", "honey|miel"], ["🫒", "olive"], ["🥜", "peanut|cacahuete|almond|nut\\b"], ["🍶", "soy|mirin|vinegar|vinagre|shaoxing|ponzu|sake"], ["🍲", "stock|broth|caldo|dashi"], ["🍺", "beer|cerveza"], ["🥃", "whisk"], ["🧻", "paper|papel"],
];
const ORDER = ["Fruit and vegetables", "Meat and fish", "Tofu, eggs and dairy", "Bread", "Rice, pasta and flour", "Oils, sauces and tins", "Spices and seeds", "Drinks", "Other things"];
const TIDY = [ // different words for the same thing to buy
  [/^(?:kosher|coarse|sea|fine) salt$|^sal$/, "Salt"], [/^(?:neutral|vegetable|cooking|sunflower)? ?oil$/, "Vegetable oil"], [/^(?:extra-virgin )?olive oil$/, "Olive oil"], [/^(?:toasted )?sesame oil$/, "Sesame oil"],
  [/^(?:light |low-salt |low-sodium )?soy sauce$/, "Soy sauce"], [/^(?:toasted |white )?sesame seeds$/, "Sesame seeds"], [/^(?:ground )?black pepper(?:corns)?$/, "Black pepper"], [/^(?:ground )?sichuan peppercorns?$/, "Sichuan peppercorns"], [/^chinkiang (?:black )?vinegar$/, "Chinkiang vinegar"],
  [/^(?:eggs?(?: yolks?| whites?)?|huevos?|oeufs?|uov[ao]|eier?|yemas?(?: de huevo)?|claras?(?: de huevo)?|jaunes? d'oeufs?|blancs? d'oeufs?)$/, "Eggs"], [/^(?:milk|whole milk|leche(?: entera)?|lait(?: entier)?|milch|latte)$/, "Milk"], [/^(?:(?:unsalted |salted )?butter|mantequilla|beurre(?: doux| demi-sel)?|burro)$/, "Butter"], [/^(?:arroz|riz|reis|riso)$/, "Rice"], [/^(?:(?:plain |all-purpose |wheat |plain wheat )?flour|(?:harina|farine|mehl|farina)(?: blanca)?(?: de trigo| de ble)?)$/, "Plain flour"],
  [/^(?:sel|sale(?: fino)?|salz|(?:sal|sel) fin[ao]?|flaky salt|table salt|big salt)$/, "Salt"], [/^(?:pepper|(?:freshly )?(?:ground |cracked )+(?:black )?pepper|pimienta(?: negra)?(?: molida)?|poivre(?: noir)?|pepe(?: nero)?|pfeffer)$/, "Black pepper"], [/^(?:aceite de oliva|huile d'olive|olio(?: extravergine)? d'oliva|olivenol)(?: virgen(?: extra)?| vierge(?: extra)?)?$|^extra virgin olive oil$/, "Olive oil"], [/^(?:d')?huile$|^aceite$/, "Vegetable oil"], [/^aceite de sesamo$|^huile de sesame$/, "Sesame oil"], [/^salsa de soja$|^sauce soja$/, "Soy sauce"],
  [/^(?:garlic(?: cloves?| heads?)?|cloves? of garlic|head of garlic|(?:dientes? de )?ajos?|(?:gousses? )?d'ail|gousses? d'ail|ail|aglio|knoblauch)$/, "Garlic"], [/^(?:oignons?|cipoll[ae]|zwiebeln?)$/, "Onions"], [/^(?:ginger|jengibre|gingembre|ingwer|zenzero|slice of ginger)$/, "Ginger"], [/^(?:coriander|cilantro|coriandre|koriander)(?: leaves| leaves and tender stems)?$|^cilantro\/coriander$|^cilantro fresco$/, "Coriander"], [/^(?:parsley|perejil|persil|prezzemolo|petersilie)$/, "Parsley"], [/^(?:basil|albahaca|basilic|basilico|basilikum)(?: leaves)?$/, "Basil"], [/^(?:dill|eneldo|aneth)(?: fronds)?$/, "Dill"], [/^mint(?: leaves)?$|^menta$|^menthe$/, "Mint"], [/^jalapenos?(?: peppers?)?$/, "Jalapeños"], [/^(?:red |green )?chill?i(?:e?s)?$/, "Chillies"], [/^(?:bay lea(?:f|ves)|laurel|laurier)$/, "Bay leaves"], [/^limes?(?: wedges)?$|^limas?$/, "Limes"],
  [/^(?:veggie|vegetable) (?:stock|broth)$|^caldo de verduras$|^bouillon de legumes$/, "Vegetable stock"], [/^chicken (?:stock|broth)$|^caldo de pollo$|^bouillon de (?:poule|volaille)$/, "Chicken stock"], [/^(?:parmesano?|parmigiano(?: reggiano)?)$/, "Parmesan"], [/^pecorino(?: romano)?$/, "Pecorino"], [/^ricott?a$/, "Ricotta"], [/^mayonesa$|^mayonnaise$/, "Mayonnaise"], [/^corn ?starch$|^corn ?flour$|^maizena$|^fecule de mais$/, "Cornstarch"], [/^miel(?: liquide)?$|^honey$/, "Honey"], [/^(?:sucre|azucar) (?:en poudre|blanc[oa]?)$|^granulated sugar$/, "Sugar"], [/^(?:tomates? concassees|(?:tinned |canned )?(?:crushed|diced|chopped)(?: or crushed)? tomatoes|tomate (?:natural )?triturado)$/, "Tinned tomatoes"], [/^(?:tinned|canned|can) chickpeas$/, "Tinned chickpeas"], [/^(?:concentrated )?tomato (?:paste|puree)$|^tomate concentrado$/, "Tomato paste"], [/^(?:chil[li]+|dried chil[li]+) flakes$/, "Chilli flakes"], [/^(?:ground )?(?:cumin|comino)(?: seeds?)?$/, "Cumin"], [/^(?:ground )?(?:turmeric|curcuma)(?: en poudre)?$/, "Turmeric"], [/^(?:ground )?(?:cinnamon|canela|cannelle)(?: en poudre)?$/, "Cinnamon"], [/^(?:saffron|azafran|safran)$/, "Saffron"], [/^(?:extra firm|firm|medium-firm|pressed) tofu$/, "Firm tofu"], [/^dried shiitake(?: mushrooms)?$/, "Dried shiitake"], [/^(?:raw |white |caster )?sugar$|^azucar$|^sucre$|^zucker$|^zucchero$/, "Sugar"], [/^lemon juice$/, "Lemons"], [/^lime juice$|^limes?$/, "Limes"], [/^mirin$|^rice wine \(mirin\)$/, "Mirin"], [/^dried chil[li]+(?:es)?$/, "Dried chillies"],
];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const SEVERAL = new Set("almond,walnut,hazelnut,peanut,cashew,pistachio,pine nut,chestnut,date,prune,raisin,prawn,mussel,clam,scallop,anchovy,sardine,lentil,chickpea,bean,white bean,kidney bean,olive,caper,gherkin,nut,mushroom,chilli,clove,pumpkin seed,sunflower seed,fennel seed,coriander seed,mustard seed,sesame seed,bean sprout,strawberry,cherry,sun-dried tomato,rice cake,king oyster mushroom,corn tortilla,butter beans".split(","));
const FAMILY = new Set("pasta,noodle,rice noodle,egg noodle,gruyere,gorgonzola,butifarra,halibut,hot sauce,cayenne,soda,sake,five-spice,jalapeno,pecorino,meat,fish,seafood,dumpling,sausage,pumpkin,bread,bun,steak,venison,oil,sauce,juice,seed,herbs,vegetable,fruit,brown sugar,mozzarella,caviar,cheese,oyster".split(",")); // names for several things, which stay as they were written
const many = (t) => t.replace(/([^aeiou])y$/, "$1ie").replace(/(ch|sh|x|ss)$/, "$1e") + "s";
// What a line on the list is called, which aisle it is in and which photo it has. The food decides, so "garlic (minced)" and "ajo picado"
// are both garlic. Only a name that holds no known food goes by the words above.
const known = new Map();
function product(name) {
  if (known.has(name)) return known.get(name);
  const tidy = (t) => TIDY.find(([w]) => w.test(t))?.[1], asIs = lettersOf(name).trim(), bare = tidy(asIs) ? name.trim() : bareName(name), text = lettersOf(bare).trim(), food = whatIs(name), choice = / or | o | ou |,/.test(text);
  const same = food?.alone && food.main && !FAMILY.has(food.en) ? food.en : "", from = food ? food.en : text, aisle = food ? AISLES.find(([a]) => a === food.aisle) || [food.aisle] : AISLES.find(([, , w]) => new RegExp(w).test(text));
  const green = !aisle || aisle[0] === "Fruit and vegetables", crops = green ? PRODUCE.filter((p) => new RegExp(p.words).test(from)) : [], crop = crops.length === 1 && !choice && (!food || food.alone && !FAMILY.has(food.en) && !/juice|zest/.test(food.en)) ? crops[0] : null;
  const title = tidy(text) || (same && tidy(same)) || crop?.name || (same ? cap(SEVERAL.has(same) ? (/s$/.test(same) ? same : many(same)) : same) : cap(bare));
  const out = { key: plain(title).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80) || "item", name: title, aisle: crops[0] ? "Fruit and vegetables" : aisle?.[0] || "Other things", emoji: food?.emoji || (!food && PICTURES.find(([, w]) => new RegExp(w).test(text))?.[0]) || (crops[0] ? "🥬" : aisle?.[1] || "🛒"), photo: crops[0]?.id || null };
  known.set(name, out); return out;
}
const SKIP = /^(?:(?:hot|cold|warm|boiling|mushroom soaking|ice) )?(?:water|agua|eau|wasser)$/;
// A recipe's ingredients as things to buy. "Carrots, potatoes and courgettes" is three of them.
function shoppingOf(r, serves) {
  return r.ingredients.flatMap((i) => {
    const qty = i.qty == null ? null : (i.qty * serves) / (r.serves || serves), text = plain(i.name);
    const names = i.qty == null && !/ or | o /.test(text) ? i.name.split(/,\s*(?:and\s+)?|\s+(?:and|y|et|und)\s+/) : [i.name];
    return names.filter((n) => n.trim() && !SKIP.test(plain(n).trim()) && !SKIP.test(lettersOf(bareName(n)).replace(/^d[' ]/, "").trim())).map((n) => ({ ...product(n), qty, unit: i.unit }));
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

// Friends and family: state.people holds { name, colour }. A cookbook is shared once somebody is in its "with".
const PEOPLE = ["#b5c9ff", "#ffbc93", "#cdedb3", "#c7b7ef", "#d5ff62", "#d5bec5"];
const peopleOf = (state) => Object.fromEntries(Object.entries(state.people).filter(([, p]) => !p.off));
const someone = (state, id) => peopleOf(state)[id] || (typeof visitors === "undefined" ? null : visitors[id]) || null; // also who is in a shared cookbook without being a friend
const sharedWith = (state, ids = []) => ids.filter((id) => someone(state, id));
function setPerson(state, id, patch) { const s = copy(state); s.people[id] = { ...s.people[id], ...patch }; return s; }
if (typeof module !== "undefined") { const L = require("./logic.js"); Object.assign(globalThis, { plain: L.plain, lettersOf: L.lettersOf, formatQty: L.formatQty, readIngredient: L.readIngredient, copy: (x) => JSON.parse(JSON.stringify(x)), PRODUCE: require("./produce.js").PRODUCE }); module.exports = { product, shoppingOf, addAmounts, shoppingList, addRecipeToList, addTyped, markLine, clearList, setPerson, sharedWith, ORDER }; }
