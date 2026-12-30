// Diet mode: changes the amounts of a recipe so that one serving comes closer to what a person needs at a meal, and
// suggests a protein to add when that is not enough. No HTML here. All of it is an estimate from average values.
// words | kcal, protein, carbs, fat, fibre in 100 g | part it plays | grams in one piece
const FOOD = [
  ["soft tofu|silken tofu", [61, 7, 2, 4, 0], "protein"], ["pressed tofu|smoked tofu", [160, 17, 4, 9, 1], "protein"], ["tofu", [125, 14, 3, 7, 1], "protein"], ["tempeh", [192, 20, 8, 11, 5], "protein"], ["seitan", [140, 25, 8, 2, 1], "protein"],
  ["sun-?dried tomato", [200, 6, 24, 8, 6], ""], ["confit duck|duck leg", [330, 25, 0, 25, 0], "protein", 130],
  ["pork belly|bacon|panceta", [518, 9, 0, 53, 0], "protein"], ["cooked pork|cooked chicken", [220, 27, 0, 12, 0], "protein"], ["whole chicken", [180, 19, 0, 11, 0], "protein", 900], ["chicken breast|pechuga|turkey|pavo", [120, 22, 0, 3, 0], "protein", 170], ["chicken(?! stock)(?! or vegetable stock)|pollo(?!.*caldo)|poulet", [180, 19, 0, 11, 0], "protein", 120],
  ["\\bmince\\b|minced (?:meat|beef|pork|lamb|veal|chicken|turkey)|ground (?:pork|beef|meat|lamb|turkey|chicken)|carne picada|viande hachee|hackfleisch|carne macinata", [235, 18, 0, 18, 0], "protein"], ["chorizo|sausage|salchicha|wurst|saucisse", [330, 17, 3, 28, 0], "protein", 80], ["pork|beef|veal|lamb(?!'s)|cerdo|ternera|cordero|boeuf|porc", [190, 19, 0, 12, 0], "protein"], ["\\bham\\b|jamon", [145, 21, 1, 6, 0], "protein", 25],
  ["dried shrimp", [250, 55, 0, 3, 0], ""], ["shrimp(?! paste)|prawn|gambas?|crevette", [85, 20, 0, 1, 0], "protein", 12], ["salmon", [205, 20, 0, 13, 0], "protein", 150], ["tuna|atun", [120, 26, 0, 1, 0], "protein"], ["cod\\b|bacalao|merluza|hake|\\bfish\\b(?! sauce)|pescado|cabillaud", [82, 18, 0, 1, 0], "protein", 150], ["squid|calamar|mussel|mejillon|clam|almeja", [90, 15, 4, 2, 0], "protein"],
  ["\\beggs?\\b(?! noodle)|huevos?|oeufs?", [143, 12.5, 1, 9.5, 0], "protein", 55], ["edamame", [121, 12, 9, 5, 5], "protein"],
  ["(?:cooked|tinned|canned|cocid[oa]s?|de bote).*(?:lentil|lenteja|chickpea|garbanzo|beans|alubia|judias)|(?:lentil|lenteja|chickpea|garbanzo|beans|alubia|judias).*(?:cooked|tinned|canned|cocid|bote|drained)", [120, 8, 19, 1, 7], "protein"], ["(?<!green )(?<!broad )(?:lentil|lenteja|chickpea|garbanzo|\\bbeans\\b(?! sprout)|alubia|lentilles|pois chiches)", [345, 23, 58, 2, 14], "protein"],
  ["(?<!coconut )(?<!peanut )(?:pecorino|parmesan|parmigiano|\\bgrana\\b)", [390, 33, 3, 27, 0], "cheese"], ["feta|goat'?s? cheese|queso de cabra", [264, 15, 3, 21, 0], "cheese"], ["mozzarella|halloumi|cheese|queso|fromage", [310, 21, 3, 24, 0], "cheese"], ["ricotta|requeson|cottage", [140, 11, 4, 9, 0], "cheese"], ["yog", [75, 6, 5, 3, 0], ""],
  ["cooked (?:white |brown )?(?:rice|quinoa)|(?:rice|quinoa).*cooked", [130, 3, 28, 0.5, 1], "starch"], ["rice cake|tteok", [230, 4, 50, 1, 1], "starch"], ["rice noodle", [364, 6, 80, 1, 2], "starch"], ["(?<!cauliflower )\\brice\\b(?! vinegar| wine)|arroz|\\briz\\b", [360, 7, 79, 1, 1], "starch"], ["spaghetti|pasta\\b|macarron|noodle|fideo|lasagn|ravioli|penne|bucatini|tagliatelle", [365, 13, 74, 2, 3], "starch"], ["quinoa", [368, 14, 64, 6, 7], "starch"], ["polenta|couscous|cuscus|barley|cebada|bulgur|oats|avena", [360, 11, 72, 2, 8], "starch"],
  ["baguette", [270, 9, 55, 2, 3], "starch", 125], ["bread ?crumb|panko|pan rallado", [390, 13, 72, 5, 4], ""], ["bread|\\bpan\\b|\\bpain\\b", [260, 9, 49, 3, 4], "starch", 40], ["sweet potato|boniato", [86, 2, 20, 0, 3], "starch", 200], ["(?<!sweet )potato(?! starch)(?! or corn)|patatas?\\b|pommes? de terre", [77, 2, 17, 0, 2], "starch", 170], ["flour|harina|farine", [364, 10, 76, 1, 3], ""], ["starch|maizena", [370, 0, 90, 0, 0], ""],
  ["peanut butter|tahini|almond butter", [600, 20, 20, 52, 8], ""], ["peanut(?! oil)|cacahuete|almond|almendra|walnut|nuez|nueces|cashew|pine nut|pinones", [595, 20, 20, 51, 8], ""], ["sesame seed", [573, 18, 23, 50, 12], ""],
  ["chil[il]i? (?:oil|crisp)|\\boil\\b|aceite|huile", [884, 0, 0, 100, 0], "oil"], ["(?<!peanut )(?<!almond )butter(?!nut|milk)|mantequilla|beurre", [717, 1, 0, 81, 0], "oil"], ["mayonnaise|mayonesa", [690, 1, 2, 75, 0], ""], ["coconut milk|leche de coco", [200, 2, 3, 21, 0], ""], ["cream(?! cheese)|\\bnata\\b|creme", [290, 2, 3, 30, 0], ""], ["(?<!coconut )milk|leche|\\blait\\b", [60, 3, 5, 3, 0], ""],
  ["sugar|azucar|sucre|honey|miel|syrup|mirin|kecap manis|teriyaki", [330, 0, 82, 0, 0], ""], ["avocado|aguacate", [160, 2, 9, 15, 7], "", 150], ["wine|vino|\\bvin\\b|beer|cerveza|umeshu|whiske?y", [85, 0, 3, 0, 0], ""],
  ["water|agua|stock|broth|caldo|dashi|vinegar|vinagre|salt\\b|\\bsal\\b|pepper(?:corn)?s?$|sauce|soy|powder|spice|soda", [8, 0.5, 1, 0, 0], ""],
];
const PORTION = { g: 1, kg: 1000, ml: 1, cl: 10, dl: 100, l: 1000, tsp: 5, tbsp: 14, clove: 4, handful: 30, bunch: 40, slice: 25, tin: 240, can: 240, pinch: 0.5, dash: 1, sheet: 3, packet: 10 };
const foodHits = ([w], t) => { const re = (FOOD.re ??= new Map()); if (!re.has(w)) re.set(w, new RegExp(w)); return re.get(w).test(t); }, foodRows = new Map();
// The food decides which row counts; the rest of the name only picks between rows of that food, such as chicken breast and chicken.
function foodOf(name) {
  if (foodRows.has(name)) return foodRows.get(name);
  const w = whatIs(name), en = inEnglish(name), t = lettersOf(bareName(name)), first = (s) => FOOD.find((x) => foodHits(x, s) && (!w || w.all.length < 2 || !foodHits(x, w.rest))); // not the garlic of a garlic sausage
  const row = first(en) || first(t) || w && FOOD.find((x) => foodHits(x, w.en)) || FOOD.find((x) => foodHits(x, lettersOf(name))) || null;
  foodRows.set(name, row); return row;
}
// What one of it weighs, for amounts without a unit. The first that fits counts, in the five languages of the recipes.
const PIECE = [
  ["\\bbay\\b|laurel|laurier|alloro|lorbeer", 0.2], ["saffron|azafran|safran|zafferano", 0.2], ["star anise|anis estrellado|badiane", 1], ["cinnamon|canela|cannelle|cannella|zimt", 3], ["vanilla|vainilla|vanille|vaniglia", 3], ["thyme|tomillo|thym\\b|timo|rosemary|romero|romarin|rosmarin|sage\\b|salvia|oregano|\\bdill\\b|mint\\b|menta|menthe|basil|albahaca|basilic|parsley|perejil|persil|shiso|curry lea", 1.5],
  ["dried (?:\\w+ )?chil|chil\\w* sec|guindilla|cayenne|cayena", 1], ["\\bancho\\b|pasilla|guajillo", 15], ["chipotle", 10], ["dried (?:shiitake|mushroom|porcini)", 4], ["garlic shoot|ajetes?", 20], ["head of garlic|garlic (?:head|bulb)|cabeza de ajo|tete d'ail", 50], ["garlic|\\bajos?\\b|\\bail\\b|\\baglio|knoblauch", 4], ["ginger|jengibre|gingembre|ingwer|zenzero|galangal", 6], ["lemongrass|citronela|citronnelle", 15],
  ["spring onion|green onion|scallion|cebollet|cebollin|ciboule|cipollott|fruhlingszwiebel", 15], ["pickled|encurtid|pepinillo|gherkin|cornichon", 15], ["shallot|chalota|echalote|scalogn|schalotte", 30], ["onion|cebolla|oignon|cipoll|zwiebel", 120], ["leek|puerro|poireau|\\bporr|\\blauch\\b", 150],
  ["bell pepper|(?:red|green|yellow|orange) pepper|pimiento|poivron|peperon[ie]|paprikaschote", 150], ["jalapeno|serrano|chil[il]i?e?s?\\b|piment\\b|peperoncin", 12], ["cherry tomato|tomates? cherry|tomates? cerise", 12], ["sun-?dried tomato", 5], ["tomat|pomodor", 110],
  ["celery rave|celeriac|apionabo|celeri.?rave|sellerie", 600], ["celery|\\bapio\\b|celeri\\b|sedano", 40], ["carrot|zanahoria|carotte|carot[ae]|karotte|mohre", 70], ["aubergine|eggplant|berenjena|melanzan", 280], ["courgette|zucchin|calabacin", 200], ["cucumber|pepino|concombre|cetriol|gurke", 300], ["pumpkin|squash|calabaza|courge|potimarron|zucca|kurbis", 1000], ["cauliflower|coliflor|chou-?fleur|cavolfiore|blumenkohl", 600], ["broccoli|brocoli|brokkoli", 350], ["cabbage|repollo|\\bcol\\b|\\bchou\\b|cavolo|kohl", 900], ["lettuce|lechuga|laitue|lattuga|salat", 300], ["artichoke|alcachofa|artichaut|carciof", 120], ["salsif", 90], ["beet|remolacha|betterave|barbabietol", 130], ["radish|rabanito|radis", 10], ["mushroom|shiitake|champinon|champignon|setas?|funghi", 18], ["tortilla", 28], ["corn cob|corn\\b|mazorca|\\bmais\\b", 150], ["pak choi|bok choy", 120],
  ["lemon|limon\\b|citron\\b|zitrone", 60], ["\\blimes?\\b|\\blimas?\\b|citrons? verts?", 40], ["orange|naranja|arancia", 150], ["\\bapple(?!.*vinegar)|manzana|pomme\\b(?! de)|\\bmela\\b|apfel", 160], ["\\bpears?\\b|\\bperas?\\b|\\bpoires?\\b|birne", 160], ["\\bfigs?\\b|\\bhigos?\\b|figue|feige", 40], ["pomegranate|granada|grenade", 200], ["pineapple|pina\\b|ananas", 900], ["mango", 200], ["banana|platano|banane", 120], ["\\bdates?\\b|datil|datte", 8],
  ["yeast|levure|levadura|lievito|hefe", 9], ["lasa[gn]+[ae]", 18], ["puff pastry|hojaldre|pate feuilletee", 270], ["anchov|anchoa|boqueron|anchois|acciug", 4], ["almond|almendra|amande|mandorl", 1.2], ["yolk|\\byemas?\\b|jaune", 18], ["egg white|\\bclaras?\\b|blancs? d'oeuf", 33],
].map(([w, g]) => [new RegExp(w), g]);
// Spoons and weights that a recipe wrote into the name, like "2 to 4 tablespoons olive oil" or "1 c. a cafe de cumin".
const SAID = [[/^(?:g|gr|grams?)\b/, 1], [/^kg\b/, 1000], [/^(?:c\.? ?a ?\.?|cuil\.?(?:leres?)? a |cucharadas? de |cucharadas?)(?:soupe|s\b)|^cucharadas?\b|^cuil\w* a soupe|^(?:tbsp|tablespoons?|cda|el)\b|^cucchiai/, 12], [/^c\.? ?a ?\.?(?:cafe|c\b)|^cuil\w*\.? a cafe|^(?:tsp|teaspoons?|cucharaditas?|cdta|tl)\b|^cucchiain/, 4], [/^(?:bouquet|manojo|bunch)/, 40], [/pellizco|pincee|pizzic|^prise/, 0.5]];
const PER_CM = [[/ginger|jengibre|gingembre|ingwer|zenzero/, 5], [/daikon|leek|cucumber/, 25], [/lemongrass/, 1]]; // grams in one centimetre
function gramsOf(i) {
  if (i.qty == null) return null; const unit = (i.unit || "").replace(/^(bunch|pinch|dash)es$/, "$1").replace(/s$/, ""), t = lettersOf(i.name).trim();
  if (/^(bunch|handful|sheet|slice|packet)$/.test(unit) && /thyme|rosemary|sage\b|\bbay\b/.test(t)) return i.qty * 8;
  if (PORTION[unit]) return i.qty * PORTION[unit];
  if (unit === "part") return i.qty * 45; if (unit === "cm") return i.qty * (PER_CM.find(([w]) => w.test(t))?.[1] || 10); if (unit === "sprig" || unit === "leave" || unit === "leaf") return i.qty * 1.5;
  const said = !unit && t.replace(/^(?:[-–]|to |a |o )\s*[\d.,/]+\s*/, ""), as = said && SAID.find(([w]) => w.test(said)); if (as) return i.qty * as[1];
  const own = foodOf(i.name), can = /\bcans?\b|\btins?\b/.test(t) && 240, one = can || PIECE.find(([w]) => w.test(t))?.[1], each = own?.[3] && !/yolk|yema|jaune|white|clara/.test(t) ? own[3] : one || own?.[3] || 100;
  return i.qty * each * (unit === "small" ? 0.7 : unit === "large" ? 1.3 : 1);
}
const valuesIn = (per, g) => Object.fromEntries(NUTRIENTS.map((k, n) => [k, (per[n] * g) / 100]));
const plusOf = (a, b, x = 1) => Object.fromEntries(NUTRIENTS.filter((k) => a[k] != null).map((k) => [k, Math.max(0, a[k] + (b[k] || 0) * x)]));
// Oil for frying mostly stays in the pan, so no more than a tablespoon of it is counted for each serving.
const eaten = (i, g, r) => (foodOf(i.name)?.[2] === "oil" ? Math.min(g, (/frying/.test(plain(i.prep || "")) ? 15 : 30) * r.serves) : g);
// One serving: the values that came with the recipe, or else counted from its ingredients.
function servingOf(r) {
  if (r.nutrition?.kcal != null && r.nutrition.protein != null && !(r.changed && !r.nutrition.own)) return { ...r.nutrition };
  const known = r.ingredients.map((i) => [i, gramsOf(i)]).filter(([, g]) => g); if (known.length < 2 || !r.serves) return null;
  return known.reduce((sum, [i, g]) => plusOf(sum, valuesIn(i.v || foodOf(i.name)?.[1] || [30, 1.5, 5, 0.3, 2], eaten(i, g, r)), 1 / r.serves), { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, about: true });
}
// What can be added: name, values, the most that makes sense in one serving, diet it breaks (1 vegan, 2 vegetarian), kitchen
const ADD = [
  ["Firm tofu", [125, 14, 3, 7, 1], 180, 0, "east"], ["Edamame", [121, 12, 9, 5, 5], 120, 0, "east"], ["Tempeh", [192, 20, 8, 11, 5], 120, 0, "east"], ["Cooked lentils", [116, 9, 20, 0.4, 8], 160, 0, "west"], ["Cooked chickpeas", [139, 7.5, 22, 2.6, 6], 150, 0, "west"], ["Cooked white beans", [125, 9, 22, 0.5, 6], 150, 0, "west"],
  ["Eggs", [143, 12.5, 1, 9.5, 0], 110, 1, "", 55], ["Chicken breast", [120, 22, 0, 3, 0], 150, 2, ""], ["Prawns", [85, 20, 0, 1, 0], 150, 2, "east"], ["Salmon", [205, 20, 0, 13, 0], 130, 2, ""], ["Cottage cheese", [98, 11, 3.5, 4, 0], 150, 1, "west"], ["Tinned tuna", [116, 26, 0, 1, 0], 110, 2, "west"],
];
// Ways to take fat out without losing the dish. Each one looks for an ingredient that brings a lot of fat and says what
// to use instead (to, with its values for 100 g) or how much less (x), and how to cook it so that it still works.
// "for" checks the recipe, "breaks" is the diet it does not suit (1 vegan), "least" is the fat one serving must get from it.
const steps = (r) => plain(r.steps.join(" ")), dry = (i) => plain(i.prep || "");
const LIGHTER = [
  { key: "fry", find: /\boil\b/, for: (r, i) => /for frying/.test(dry(i)) && /plenty of|deep|fry (?:them |it )?in batches|cm of oil|submerg|coat/.test(steps(r)), least: 9, spoon: true, what: "Bake instead of frying", how: "Brush with the oil and bake at 220 °C for 20 to 25 minutes, turning once. An air fryer at 200 °C takes about 15." },
  { key: "coconut", find: /coconut milk/, to: ["light coconut milk", [75, 0.7, 2, 7, 0]], how: "The sauce is thinner, so let it simmer uncovered for 5 more minutes." },
  { key: "cream", find: /\bcream\b(?! cheese)/, to: ["semi-skimmed evaporated milk", [107, 7.5, 10, 4, 0]], breaks: 1, how: "Stir it in at the end over a low heat. It thickens like cream." },
  { key: "mayo", find: /mayonnaise/, to: ["mayonnaise and thick yoghurt, half and half", [375, 4, 4, 38, 0]], breaks: 1, how: "Mix the two first. It stays creamy and tastes fresher." },
  { key: "bacon", find: /bacon|panceta/, to: ["cooked ham or lean back bacon", [145, 21, 1, 6, 0]], how: "Crisp it in a dry pan. It needs no oil." },
  { key: "belly", find: /pork belly/, to: ["lean pork loin", [143, 21, 0, 6, 0]], how: "Cut it just as thin and give it less time, because it dries out sooner." },
  { key: "sausage", find: /sausages?$/, x: 0.5, for: (r) => /\bbeans\b|lentil/.test(plain(r.ingredients.map((i) => i.name).join(" "))), how: "Slice them, so that every plate still gets some. The beans have protein too." },
  { key: "duck", find: /duck/, to: ["confit duck legs without skin", [205, 28, 0, 10, 0]], how: "Warm them for a few minutes first. The fat melts and the skin comes off easily." },
  { key: "mince", find: /minced meat|\bmince\b|ground (?:pork|beef)/, to: ["lean minced meat, 5% fat", [130, 21, 0, 5, 0]], how: "Lean meat dries out faster, so keep the heat gentle and leave it in the sauce." },
  { key: "skin", find: /whole chicken/, to: ["whole chicken, eaten without the skin", [145, 21, 0, 6, 0]], how: "Roast it with the skin on so that it stays juicy, and take the skin off on your plate." },
  { key: "thigh", find: /chicken thigh/, to: ["chicken breast", [120, 22, 0, 3, 0]], how: "Cook it a minute or two less than thighs." },
  { key: "mozzarella", find: /mozzarella/, to: ["light mozzarella", [170, 20, 2, 9, 0]], how: "Pat it dry and grate it finely, so that it melts evenly." },
  { key: "fresh", find: /fresh cow's cheese|\bfeta\b/, least: 6, to: ["cottage cheese", [98, 11, 3.5, 4, 0]], breaks: 1, how: "Drain it well in a sieve and season it, because it is milder." },
  { key: "hard", find: /pecorino|parmesan|parmigiano/, least: 9, x: 0.7, how: "Grate it very finely. It melts better and you taste as much with less." },
  { key: "butter", find: /\bbutter\b/, least: 8, x: 0.5, how: "Keep it for the very end, where you taste it, and loosen with a spoonful of cooking water." },
  { key: "dressing", find: /\boil\b/, for: (r, i) => /dressing/.test(dry(i)), least: 8, x: 0.5, how: "Replace the other half with lemon juice and a spoonful of water, and whisk well." },
  { key: "oven", find: /\boil\b/, for: (r, i) => /roast|bake|tray/.test(steps(r)) && !/dressing|frying/.test(dry(i)), least: 9, x: 0.5, how: "Toss everything in a bowl by hand, so that less oil covers it all." },
  { key: "pan", find: /\boil\b/, for: (r, i) => !/dressing|deep/.test(dry(i)) && !/sesame|chil/.test(plain(i.name)), least: 9, x: 0.5, how: "Use a non-stick pan. If it catches, add a spoonful of water instead of more oil." },
  { key: "milk", find: /^(?:whole )?milk$/, to: ["semi-skimmed milk", [46, 3.4, 5, 1.6, 0]], breaks: 1, how: "Nothing else changes." },
];

// The swaps that fit this recipe, best first. The ones in "picks" are on.
function lighterWays(r, picks = []) {
  const vegan = tagsOf(r, "diet").includes("Vegan"), found = [];
  r.ingredients.forEach((i, n) => {
    if (i.light) return; const name = plain(i.name), w = LIGHTER.find((w) => w.find.test(name) && !(vegan && w.breaks) && (!w.for || w.for(r, i))); if (!w) return;
    const food = foodOf(i.name), g = gramsOf(i) ?? (w.spoon ? 12 * r.serves : null); if (!food || !g) return;
    const old = valuesIn(food[1], eaten(i, g, r) / r.serves); if (old.fat < (w.least || 4)) return;
    let next; const { prep } = i;
    if (w.to) next = { ...i, name: w.to[0], v: w.to[1], prep: /thinly|cube|strip|slice|piece|chop|grated|divided/.test(plain(prep || "")) ? prep : "" };
    else if (w.spoon) next = { ...i, qty: Math.max(1, Math.round(r.serves / 2)), unit: "tbsp", prep: "to brush" };
    else next = { ...i, qty: tidyQty(i.qty * w.x * 2, i.unit || "") / 2 };
    if (w.x && next.qty >= i.qty) return;
    if (w.x) next.qty = /^(g|ml)$/.test(i.unit) ? tidyQty(i.qty * w.x, i.unit) : i.unit ? Math.max(0.25, Math.round(i.qty * w.x * 4) / 4) : Math.max(1, Math.round(i.qty * w.x));
    const diff = plusOfSigned(valuesIn(next.v || food[1], eaten(i, gramsOf({ ...next, name: i.name }), r) / r.serves), old), less = Math.round(-diff.fat); if (less < 3) return;
    const same = found.find((f) => f.w === w); // the same swap for two ingredients is one choice
    if (same) { same.rows.push([n, next, i]); same.less += less; same.diff = Object.fromEntries(NUTRIENTS.map((k) => [k, same.diff[k] + diff[k]])); return; }
    found.push({ w, key: w.key, rows: [[n, next, i]], diff, less, how: w.how, on: picks.includes(w.key) });
  });
  return found.sort((a, b) => b.on - a.on || b.less - a.less).slice(0, 4).map((f) => {
    const names = f.rows.map(([, , i]) => plainName(i.name)).filter((x, n, all) => all.indexOf(x) === n).join(" and ");
    return { ...f, title: f.w.what || (f.w.to ? `${f.w.key === "skin" ? "Leave the skin on the plate" : f.rows[0][1].name[0].toUpperCase() + f.rows[0][1].name.slice(1)}${f.w.key === "skin" ? "" : ` instead of ${names}`}` : `Less ${f.rows.every(([, , i]) => foodOf(i.name)[2] === "oil" && !/butter/.test(plain(i.name))) ? "oil" : names}`) };
  });
}
const plainName = (n) => n.split(",")[0].replace(/ or .*$/, "").replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
const plusOfSigned = (a, b) => Object.fromEntries(NUTRIENTS.map((k) => [k, (a[k] || 0) - (b[k] || 0)]));
const tidyQty = (q, unit) => /^(g|ml)$/.test(unit) ? Math.max(5, Math.round(q / (q >= 60 ? 10 : 5)) * (q >= 60 ? 10 : 5)) : /^t(sp|bsp)$|^kg$|^l$/.test(unit) ? Math.max(0.5, Math.round(q * 2) / 2) : Math.max(1, Math.round(q));

// The recipe as cooked in diet mode. "adds" are names from ADD that the person picked.
function dietRecipe(r, need, adds = [], picks = []) {
  const from = servingOf(r); if (!need || !from || !r.serves) return null;
  const side = ["Drink", "Basics", "Dessert"].some((d) => r.tags?.dish?.includes(d)); let now = { ...from };
  const first = r, ways = side ? [] : lighterWays(r, picks), lighter = ways.filter((w) => w.on || from.fat > need.fat * 0.6); // a light dish needs no swaps
  for (const w of lighter) if (w.on) { now = plusOf(now, w.diff); for (const [n, next] of w.rows) r = { ...r, ingredients: r.ingredients.map((i, k) => (k === n ? next : i)) }; }
  const items = r.ingredients.map((i, n) => { const o = first.ingredients[n]; return i === o ? { ...i } : { ...i, light: true, ...(i.name !== o.name && { instead: o.name }), ...(i.qty !== o.qty && o.qty != null && i.unit === o.unit && { was: o.qty }) }; }), rows = r.ingredients.map((i, n) => ({ n, i, g: gramsOf(i), food: foodOf(first.ingredients[n].name) })).map((x) => (x.i.v ? { ...x, food: [x.food?.[0], x.i.v, x.food?.[2] || "", x.food?.[3]] } : x)).filter((x) => x.g && x.food), changes = [];
  if (side) return { from, now, items, changes, options: [], lighter, side };
  const change = (x, factor) => { // changes an amount to something you can weigh, and counts what really changed
    const old = items[x.n].qty, qty = tidyQty(old * factor, x.i.unit || ""), diff = valuesIn(x.food[1], (x.g * (qty / x.i.qty - old / x.i.qty)) / r.serves); if (qty === old) return;
    items[x.n].qty = qty; items[x.n].was ??= x.i.qty; now = plusOf(now, diff);
    const seen = changes.find((c) => c.n === x.n); if (seen) seen.to = qty; else changes.push({ n: x.n, name: x.i.name, unit: x.i.unit, was: x.i.qty, to: qty, why: x.food[2] });
  };
  const per = (x, k) => valuesIn(x.food[1], x.g / r.serves)[k], of = (kind) => rows.filter((x) => x.food[2] === kind).sort((a, b) => per(b, "protein") - per(a, "protein"));
  const diets = tagsOf(r, "diet"), meatless = diets.includes("Vegan") || diets.includes("Vegetarian");
  const main = of("protein").filter((x) => !(meatless && ANIMAL.test(plain(x.i.name))) && per(x, "protein") >= 4 && x.food[1][1] * 9 > x.food[1][3] * 4); // not the fatty ones
  for (const x of main.slice(0, 2)) { const gap = need.protein - now.protein; if (gap > need.protein * 0.08) change(x, Math.min(1.5, 1 + gap / per(x, "protein"))); }
  const picked = ADD.filter(([n]) => adds.includes(n)), gap = need.protein - now.protein, diet = tagsOf(r, "diet"), limit = diet.includes("Vegan") ? 0 : diet.includes("Vegetarian") ? 1 : 2, east = r.tags?.theme?.some((t) => ["Asian", "Izakaya"].includes(t)) ? "east" : "west";
  const have = plain(r.ingredients.map((i) => i.name).join(" ")), sized = ([name, v, most, , , piece]) => { let g = Math.min(most, (Math.max(gap, 6) / v[1]) * 100); g = piece ? Math.max(1, Math.round(g / piece)) * piece : Math.max(30, Math.round(g / 10) * 10); return { name, g, piece, qty: (piece ? g / piece : g) * r.serves, unit: piece ? "" : "g", protein: (v[1] * g) / 100, v }; };
  const options = (gap > need.protein * 0.15 || picked.length ? ADD.filter(([n, , , breaks, where]) => adds.includes(n) || (breaks <= limit && (!where || where === east) && !have.includes(plain(n).replace(/^(?:firm|cooked|tinned) |s$/g, "")))) : []).map(sized);
  const show = [...options.filter((o) => adds.includes(o.name)), ...options.filter((o) => !adds.includes(o.name))].slice(0, 4).map((o) => ({ ...o, on: adds.includes(o.name) }));
  for (const o of show.filter((o) => o.on)) { now = plusOf(now, valuesIn(o.v, o.g)); items.push({ qty: o.qty, unit: o.unit, name: o.name, prep: "", tag: null, added: true }); }
  // Then the energy: less oil first, then the rice or pasta. More of it only when the plate is really too small.
  const over = () => now.kcal - need.kcal;
  if (over() > need.kcal * 0.1) {
    for (const x of of("oil")) if (over() > 0 && x.g / r.serves <= 30) change(x, Math.max(0.5, 1 - over() / per(x, "kcal")));
    for (const x of of("starch")) if (over() > need.kcal * 0.05) change(x, Math.max(0.6, 1 - over() / per(x, "kcal")));
  } else if (over() < -need.kcal * 0.15 && now.kcal > need.kcal * 0.45) for (const x of of("starch").slice(0, 1)) change(x, Math.min(1.4, 1 - over() / per(x, "kcal")));
  return { from, now, items, changes, options: show, lighter, side, short: need.protein - now.protein > need.protein * 0.15, small: now.kcal < need.kcal * 0.5 };
}
if (typeof module !== "undefined") Object.assign(globalThis, require("./words.js"));
if (typeof module !== "undefined") module.exports = { dietRecipe, lighterWays, servingOf, gramsOf, foodOf };
