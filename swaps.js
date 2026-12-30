// Cooking a recipe another way: vegetarian, vegan or without gluten. Plain rules, no HTML and no server, so that it works
// at once and for free. A dish that would no longer be the same dish is refused, with the reason.
const EATS = { Vegetarian: 1, Vegan: 2, "Gluten free": 3 };
const inText = (r, re) => re.test(plain(`${r.title} ${r.steps.join(" ")}`)), itemsText = (r) => plain(r.ingredients.map((i) => i.name).join(" "));
const perPlate = (r, i) => (gramsOf(i) || 0) / (r.serves || 2);
const TOFU = [160, 17, 4, 9, 1], CHEESY = [280, 1, 20, 22, 0], OYSTERS = [43, 3.3, 6, 0.4, 2];
const firstName = (i) => { const n = bareName(i.name.split(",")[0].replace(/ or .*$/, "")); return inEnglish(n) === lettersOf(n) || /^(?:pasta|noodle)$/.test(whatIs(n)?.en) ? n : whatIs(n)?.en || n; }; // "pan de molde" becomes gluten-free bread
const same = (word) => (i) => `${word} ${firstName(i)}`;
// for: who can't have it (1 vegetarian and vegan, 2 vegan only, 3 gluten free) | find | to: the new name | how: what changes in the pan
// x: how much of the old weight, weigh: count it in grams from now on, v: values for 100 g, not: when the swap would spoil the dish
const SWAPS = [
  // stock, sauces and seasonings with fish or meat in them
  { for: 1, find: /stock|broth|\bcaldo\b|bouillon/, soft: true, free: /(?:^|[^a-z])(?:vegetable|veg|veggie|vegan|vegetarian|water|mushroom|agua|eau)\b|verdura|legumes|gemuse/, to: "vegetable stock", how: "" },
  { for: 1, find: /\bdashi\b/, free: /kombu dashi|vegan/, to: "kombu dashi", how: "Soak a piece of kombu in cold water for 30 minutes, warm it up and take it out before it boils." },
  { for: 1, find: /fish sauce|nuoc mam|nam pla/, free: /vegan/, to: "light soy sauce", how: "Add a small squeeze of lime. Taste before you salt." },
  { for: 1, find: /oyster sauce/, soft: true, free: /vegan|mushroom/, to: "mushroom oyster sauce", how: "It is sold as vegetarian oyster sauce, made from shiitake." },
  { for: 1, find: /worcestershire/, soft: true, free: /vegan/, to: "soy sauce", how: "Add a few drops of vinegar. Worcestershire sauce has anchovies in it." },
  { for: 1, find: /okonomiyaki sauce.*katsuobushi/, to: "okonomiyaki sauce, vegan mayonnaise, aonori and green onions", how: "Leave out the bonito flakes. Check the sauce, because some have fish or oyster in them." },
  { for: 1, find: /katsuobushi|bonito/, to: "crumbled nori", how: "Toast it for a few seconds first. It brings back the taste of the sea." },
  { for: 1, find: /ponzu/, soft: true, free: /vegan/, to: "soy sauce and lemon juice, half and half", how: "Most ponzu is made with bonito, so mix your own." },
  { for: 1, find: /shrimp paste|belacan|terasi/, to: "miso", how: "Fry it for a moment with the garlic." },
  { for: 1, find: /dried shrimp/, to: "dried shiitake mushrooms", how: "Soak them for 20 minutes and chop them finely." },
  { for: 1, find: /kimchi/, soft: true, free: /vegan/, to: "vegan kimchi", how: "Most kimchi has fish sauce or shrimp in it. The jar says so when it is vegan." },
  { for: 1, find: /anchov|anchoa|anchois/, to: "capers", spoons: 0.5, how: "Chop them and add a pinch of salt where the anchovies would have been." },
  // meat and fish
  { for: 1, find: /whole (?:chicken|duck|turkey|fish)|roast (?:beef|lamb)|\bsteak|\bribs\b|whole leg/, not: () => "is the dish itself" },
  { for: 1, find: /chorizo/, free: /vegan/, to: "smoked tofu", x: 1, v: TOFU, how: "Dice it and fry it until crisp with 1 teaspoon of smoked paprika and some garlic, which is where chorizo gets its taste." },
  { for: 1, find: /sausage|wurst|butifarra|salchicha|saucisse|merguez/, free: /vegan/, to: "vegan sausages", v: [220, 16, 8, 13, 4], how: "Fry them on their own and add them at the end, because they fall apart in a long stew." },
  { for: 1, find: /\bmince\b|\bminced (?:pork|beef|meat|chicken|turkey|lamb|veal)|\bground (?:pork|beef|meat|chicken|turkey|lamb)|carne picada|viande hachee/, to: "firm tofu", x: 1, v: [125, 14, 3, 7, 1], how: "Crumble it and fry it hot until it is brown and dry before anything wet goes in." },
  { for: 1, find: /confit|duck|canard|\bpato\b/, to: "king oyster mushrooms", weigh: 130, v: OYSTERS, how: "Halve them, score the cut side and fry it in plenty of oil with garlic and thyme until deep brown. They go on top at the end." },
  { for: 1, find: /bacon|panceta|pancetta|guanciale|lardon|smoked pork belly/, to: "smoked tofu", x: 0.8, v: TOFU, how: "Cut it small and fry it in a spoonful of oil until crisp. It has no fat of its own." },
  { for: 1, find: /\bham\b|jamon|jambon|prosciutto/, to: "smoked tofu", weigh: 25, x: 1, v: TOFU, how: "Slice it very thinly." },
  { for: 1, find: /chicken|pollo|poulet|turkey|\bpavo\b/, to: "extra firm tofu", weigh: 120, x: 1, v: TOFU, how: "Press it for 10 minutes, tear it into pieces and fry it until golden. It only has to warm through after that, so add it late." },
  { for: 1, find: /pork|beef|veal|\blamb\b(?!'s| s)|cerdo|ternera|cordero|boeuf|\bporc\b|\bmeat\b|\bcarne\b|viande/, to: "king oyster mushrooms", weigh: 150, x: 1, v: OYSTERS, how: "Tear them into strips and leave them alone in a hot pan until they brown. They need minutes, not hours." },
  { for: 1, find: /\btuna\b|\batun\b|\bthon\b/, to: "tinned chickpeas", weigh: 110, x: 1, v: [139, 7.5, 22, 2.6, 6], how: "Mash them roughly with a fork, with some crumbled nori or capers for the taste of the sea." },
  { for: 1, find: /shrimp|prawn|gamba|crevette|langostino|squid|calamar|scallop/, to: "king oyster mushrooms", weigh: 12, x: 1, v: OYSTERS, how: "Slice the stems into thick coins and fry them on both sides until golden." },
  { for: 1, find: /salmon|\bcod\b|bacalao|merluza|\bhake\b|\bfish\b|pescado|mussel|mejillon|\bclam|almeja|sardine|cabillaud/, not: () => "is the dish itself" },
  { for: 1, find: /gelatin/, to: "agar-agar", x: 0.3, how: "Boil it for 2 minutes in the liquid. It sets as it cools." },
  // eggs and dairy
  { for: 2, find: /\bmayonnaise|mayonesa/, free: /vegan/, to: "vegan mayonnaise", v: [600, 0, 3, 65, 0], how: "" },
  { for: 2, find: /egg yolk|\beggs?\b|\bhuevos?\b|\boeufs?\b|egg whites?/, free: /vegan/, egg: true },
  { for: 2, find: /pesto/, soft: true, free: /vegan/, to: "vegan pesto", how: "Pesto has parmesan in it. Look for a jar without, or blend basil, pine nuts, garlic and oil." },
  { for: 2, find: /pecorino|parmes|parmigiano|\bgrana\b|\bcomte\b/, to: "nutritional yeast", x: 0.4, v: [360, 50, 36, 5, 22], how: "Stir it in off the heat with a pinch of salt. You need less than half.", not: (r, i) => perPlate(r, i) > 45 && "makes the sauce" },
  { for: 2, find: /ricotta|cottage|quark|cream cheese|requeson/, to: "soft tofu", x: 1, v: [61, 7, 2, 4, 0], how: "Blend it smooth with a spoonful of oil, lemon juice and salt." },
  { for: 2, find: /\bfeta\b|goat|cotija|fresh cow|queso fresco|queso de cabra/, free: /vegan/, to: "firm tofu", x: 1, v: [125, 14, 3, 7, 1], how: "Crumble it and leave it for 15 minutes with lemon juice, olive oil and plenty of salt." },
  { for: 2, find: /gorgonzola|roquefort|blue cheese/, free: /vegan/, to: "vegan blue cheese", x: 1, v: CHEESY, how: "Or use white miso and tahini, 1 teaspoon of each for every plate." },
  { for: 2, find: /mozzarella|burrata|halloumi|cheese|queso|fromage|gruyere|cheddar/, free: /vegan|nut cheese/, to: "vegan melting cheese", x: 1, v: CHEESY, how: "It melts more slowly, so grate it finely and cover the dish for the first minutes." },
  { for: 2, find: /evaporated milk/, to: "soy cooking cream", v: [170, 2.5, 4, 16, 1], how: "" },
  { for: 2, find: /(?<!coconut )\bcream\b(?! of)|\bnata\b|\bcreme\b/, free: /coconut|soy|oat|vegan/, to: "soy cooking cream", v: [170, 2.5, 4, 16, 1], how: "Don't let it boil hard, or it splits." },
  { for: 2, find: /\bmilk\b(?! caps?)|\bleche\b|\blait\b/, free: /coconut|coco|soy|oat|almond|rice milk/, to: "unsweetened soy milk", v: [40, 3.5, 1, 2, 0.5], how: "" },
  { for: 2, find: /yog/, free: /soy|vegan|coconut/, to: "thick soy yoghurt", v: [70, 5, 3, 4, 1], how: "" },
  { for: 2, find: /(?<!peanut |almond |nut |cocoa |vegan )\bbutter\b(?! ?(?:nut|milk|bean))|mantequilla|\bbeurre\b/, free: /vegan/, to: "olive oil", x: 0.8, v: [884, 0, 0, 100, 0], how: "" , bake: "vegan butter" },
  { for: 2, find: /\bhoney\b|\bmiel\b/, soft: true, to: "agave syrup", how: "" },
  { for: 2, find: /puff pastry|shortcrust|hojaldre|pate (?:feuilletee|brisee)/, free: /vegan/, to: "vegan puff pastry", how: "Many supermarket ones are made with oil and happen to be vegan. Brush it with soy milk instead of egg." },
  // gluten
  { for: 3, find: /soy sauce|\btamari\b|salsa de soja|sauce soja/, free: /tamari|gluten/, to: (i) => (/lemon/.test(plain(i.name)) ? "tamari and lemon juice, half and half" : "tamari"), how: "It is a soy sauce brewed without wheat." },
  { for: 3, find: /shaoxing/, to: "dry sherry", how: "" },
  { for: 3, find: /chinkiang|black vinegar|malt vinegar/, to: "rice vinegar", how: "Add a few drops of tamari for the dark taste." },
  { for: 3, find: /ponzu/, free: /gluten/, to: "tamari and lemon juice, half and half", how: "" },
  { for: 3, find: /doubanjiang|gochujang/, free: /gluten/, to: "rice miso", how: "Mix it with 1 teaspoon of chilli flakes for every spoonful." },
  { for: 3, find: /teriyaki|oyster sauce|hoisin|okonomiyaki sauce|black bean sauce|kecap|worcestershire/, free: /gluten/, to: same("gluten-free"), how: "The usual ones have wheat in them." },
  { for: 3, find: /tenkasu|tempura/, to: "puffed rice", how: "It gives the same crunch." },
  { for: 3, find: /puff pastry|shortcrust|hojaldre|pate (?:feuilletee|brisee)|filo/, free: /gluten/, to: (i) => `gluten-free ${firstName(i).replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}`, how: "Keep it cold and roll it between two sheets of paper, because it tears easily." },
  { for: 3, find: /bread ?crumb|panko|pan rallado|chapelure/, free: /gluten/, to: "gluten-free breadcrumbs", how: "" },
  { for: 3, find: /bread|baguette|\bpan\b(?! de)|\bpain\b|tortilla|ciabatta|brioche|\bbuns?\b/, free: /gluten|corn tortilla/, to: (i) => `gluten-free ${firstName(i).replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}`, how: "Toast it lightly, since it is drier." },
  { for: 3, find: /couscous|cuscus|bulgur|barley|cebada|freekeh|\bspelt\b|\bfarro\b/, to: "quinoa", x: 0.9, how: "Rinse it and cook it for 15 minutes." },
  { for: 3, find: /udon|ramen|yakisoba|\bsoba\b|egg noodle|wheat noodle|^noodles?$/, free: /rice|glass/, to: "rice noodles", x: 0.7, how: "Soak them in hot water until they bend, and finish them in the pan." },
  { for: 3, find: /spaghetti|pasta\b|macarron|lasagn|penne|bucatini|tagliatelle|linguine|rigatoni|orzo|fideo|\bpates\b|noodle/, free: /gluten|rice|glass|curry|chil|tomato|miso|harissa/, to: (i) => `gluten-free ${firstName(i).replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}`, how: "Taste it 2 minutes before the packet says and keep a cup of the cooking water, which binds the sauce." },
  { for: 3, find: /\bflour\b|\bharina\b|\bfarine\b/, free: /rice|corn|chickpea|almond|gluten|buckwheat|tapioca|potato/, to: "gluten-free flour mix", how: "Let a batter rest for 10 minutes before you use it.", not: (r, i) => (inText(r, /dumpling|gyoza|wonton|knead/) && perPlate(r, i) > 40 ? "makes the dough, which only stretches because of the gluten" : "") },
  { for: 3, find: /\boats?\b|\bavena\b|avoine/, free: /gluten/, to: "gluten-free oats", how: "Plain oats are often milled together with wheat." },
  { for: 3, find: /(?<!ginger )\bbeer\b|cerveza|\bbiere\b/, free: /gluten/, to: "gluten-free beer", how: "" },
  { for: 3, find: /seitan/, to: "extra firm tofu", x: 1, v: TOFU, how: "" },
  { for: 3, find: /sausage|wurst|butifarra|merguez/, free: /gluten/, to: same("gluten-free"), how: "Some have breadcrumbs in them, so read the label." },
];
const breaksFor = (w, wants) => (w.for === 1 ? wants.has("Vegetarian") || wants.has("Vegan") : w.for === 2 ? wants.has("Vegan") : wants.has("Gluten free"));
const meatless = (t) => /stock|broth|\bcaldo\b|bouillon/.test(t) && SWAPS[0].free.test(t); // "vegetable or chicken stock" already says how
const swapFor = (name, wants) => {
  const t = lettersOf(name), en = inEnglish(name, true); if (!wants.has("Gluten free") && (meatless(t) || meatless(en))) return undefined;
  const plants = !naturesOf(name).size && foodsIn(name).length > 0; // "butter beans" and "oyster mushrooms" only sound like something else
  return SWAPS.find((w) => breaksFor(w, wants) && (w.find.test(t) || w.find.test(en)) && !w.free?.test(t) && !w.free?.test(en) && !(plants && w.for < 3 && !w.soft && !/pastry|shortcrust/.test(en)));
};
// What an egg does in the dish decides what can take its place.
function eggSwap(r, i) {
  const each = (i.qty || 1) / (r.serves || 2), text = plain(r.steps.join(" ")), sweet = r.tags?.dish?.includes("Dessert");
  if (/white/.test(plain(i.name)) || (sweet && each >= 0.75) || /tortilla de|omelet|frittata|souffle|quiche|flott|meringue|carbonara/.test(plain(r.title))) return { not: "hold this dish together" };
  if (/brush|glaze|egg wash|pincel/.test(text) && each <= 0.5) return { to: "unsweetened soy milk", qty: 2, unit: "tbsp", v: [40, 3.5, 1, 2, 0.5], how: "Brush the pastry with it. It browns almost as well." };
  if (/(?:fried|fry|poach|scrambl|boil(?:ed)?|soft|hard)[^.]{0,28}\beggs?\b|\beggs?\b[^.]{0,28}(?:fried|poach|scrambl|boil|sunny)|crack[^.]{0,30}(?:pan|wok)|beaten egg[^.]*(?:pan|wok)/.test(text)) return { to: "soft tofu", qty: 60 * (i.qty || 1), unit: "g", v: [61, 7, 2, 4, 0], how: "Fry it in big pieces with a pinch of turmeric and black salt, and put it on top at the end." };
  if (/yolk/.test(plain(i.name))) return { to: "vegan mayonnaise", qty: i.qty || 1, unit: "tbsp", v: [600, 0, 3, 65, 0], how: "It thickens a sauce or a dressing like a yolk does." };
  if (!/flour|bread|mince|\bmeat\b|harina|farine|\boats/.test(itemsText(r))) return { to: "soft tofu", qty: 60 * (i.qty || 1), unit: "g", v: [61, 7, 2, 4, 0], how: "Crumble it into the hot pan with a pinch of turmeric and leave it alone for 2 minutes, like scrambled eggs." };
  return { to: "ground flaxseed", qty: i.qty || 1, unit: "tbsp", v: [534, 18, 29, 42, 27], how: "Stir each spoonful with 3 tablespoons of water and wait 10 minutes. It binds like an egg." };
}
// One ingredient made fit for everything that is wanted at once. Null when nothing has to change.
function swapOne(r, i, wants) {
  let now = i, hows = [];
  for (let turn = 0; turn < 4; turn++) {
    const w = swapFor(now.name, wants); if (!w) break;
    const reason = w.not?.(r, now); if (reason) return { not: reason };
    const other = / or /.test(now.name) && !w.free ? now.name.split(/,| or /).map((x) => x.trim()).find((x) => x && !swapFor(x, wants) && foodOf(x)) : / or /.test(now.name) && w.for === 3 ? now.name.split(/,| or /).map((x) => x.trim()).find((x) => x && !swapFor(x, wants) && foodOf(x)) : null;
    if (other) { now = { ...now, name: other, prep: "" }; continue; } // the recipe itself already names a way out
    if (w.egg) { const e = eggSwap(r, now); if (e.not) return { not: e.not }; now = { ...now, name: e.to, qty: e.qty, unit: e.unit, v: e.v, prep: "" }; hows.push(e.how); continue; }
    const to = typeof w.to === "function" ? w.to(now) : w.bake && /\bcake|cookie|dough|crust|biscuit|crumble/.test(plain(r.title + r.steps.join(" "))) ? w.bake : w.to;
    const next = { ...now, name: to, v: w.v }; if (!w.v) delete next.v;
    if (w.spoons && now.qty) { next.qty = Math.max(1, Math.round(now.qty * w.spoons)); next.unit = "tsp"; }
    else if (w.weigh && now.qty && /^(?:small|medium|large|big)?$/.test(now.unit || "")) { next.qty = tidyQty(now.qty * w.weigh * (w.x || 1), "g"); next.unit = "g"; } // two chicken breasts become so many grams of tofu
    else if (w.x && w.x !== 1 && now.qty && !/slice|tin|can|sheet|packet/.test(now.unit || "")) next.qty = tidyQty(now.qty * w.x * 2, now.unit || "") / 2;
    if (w.for !== 3 && (w.v || w.x)) next.prep = "";
    if (w.how) hows.push(w.how); now = next;
  }
  return now === i ? null : { item: now, how: hows.join(" ") };
}
// A recipe that was tagged vegetarian or vegan is one: a kimchi, a stock or a spoon of honey is the right kind then, and what is
// optional or only for the meat version stays out. Real meat, eggs or cheese in the list are still named, tag or no tag.
const HEADING = /^(?:pour (?:la|le|les|l')|for the|para (?:la|el|los|las)|fur (?:die|den|das)|per (?:la|il|le|i))\b/, SPARE = /optional|opcional|facultati|leave (?:it )?out|omit|meat version|sin carne|sans viande/;
function trusted(i, said, wants) {
  if (wants.has("Gluten free")) return false; const vegan = said.includes("Vegan"), ok = wants.has("Vegan") ? vegan : vegan || said.includes("Vegetarian"); if (!ok) return false;
  const w = swapFor(i.name, wants); return !!w && (w.soft === true || SPARE.test(lettersOf(`${i.name} ${i.prep || ""}`)));
}
// Meat, fish, egg or milk that has no swap here, in any of the languages: never call that vegetarian or vegan.
function leftOver(i, wants) {
  const t = lettersOf(i.name), veg = wants.has("Vegetarian") || wants.has("Vegan"), kinds = naturesOf(i.name); if (!veg || !kinds.size || meatless(t) || meatless(inEnglish(i.name, true)) || /vegan|vegetari|vegetal/.test(t)) return "";
  if (i.name.split(/ \/ | or | o | ou | oder | oppure /).some((x) => x !== i.name && foodsIn(x).length && !naturesOf(x).size)) return ""; // it already names one that fits
  return kinds.has("meat") || kinds.has("fish") && !/kimchi|ponzu|kombu|\b(?:mushroom|soy|soja)\b/.test(t) || wants.has("Vegan") ? "has no good swap here" : "";
}
const swappedName = (i, wants) => i.name.split(",")[0].split(/ or /).find((x) => swapFor(x, wants)) || firstName(i);
// The recipe for these wishes: the new list, what was swapped and what can't be. Same swaps for two ingredients share one line.
function suited(r, wishes) {
  const wants = new Set(wishes), rows = [], stuck = [], said = r.tags?.diet || [], items = r.ingredients.map((i) => {
    if (i.qty == null && HEADING.test(lettersOf(i.name)) || trusted(i, said, wants)) return i;
    const s = swapOne(r, i, wants); if (!s) { const why = leftOver(i, wants); if (why) stuck.push({ name: plainName(i.name), why }); return i; } if (s.not) { stuck.push({ name: plainName(i.name), why: s.not }); return i; }
    const line = rows.find((x) => x.to === s.item.name && x.how === s.how); if (line) line.from.push(swappedName(i, wants)); else rows.push({ from: [swappedName(i, wants)], to: s.item.name, how: s.how });
    return { ...s.item, light: true, instead: i.name };
  });
  return { rows, stuck, items };
}
// Which ways are worth offering: "is" already fits, "can" with swaps, "cannot" with the reason.
const waysOf = (r) => Object.fromEntries(Object.keys(EATS).map((k) => { const s = suited(r, [k]); return [k, { state: s.stuck.length ? "cannot" : s.rows.length ? "can" : "is", stuck: s.stuck }]; }));
if (typeof module !== "undefined") module.exports = { suited, waysOf };
