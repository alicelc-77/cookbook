// Page behaviour with no HTML in it. State is plain JSON:
// { user: { [recipeId]: { rating, done, fav, tags, edit: { title, ingredients, steps, ... }, notes: [{ id, text, step, at, by }] } },
//   plan: { "2026-12-21": { Dinner: [{ id, serves }] } },
//   books: { [bookId]: { name, recipes: [recipeId], with: [personId], deleted } },
//   list, people: see shopping.js,
//   app: { profile: { name, me }, settings: { home, place: { city, country } }, tags: { gone: ["group:tag"] }, diet: { on, kg, cm, age, body, move, goal, rest } } }
const emptyState = () => ({ user: {}, plan: {}, books: {}, app: {}, list: {}, people: {} });

const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Automatic tags for an imported recipe. Each group that came empty is filled from the title, ingredients and times,
// always with names from the tag list in data.js. Tags that came with the recipe are kept as they are.
const WORDS = {
  theme: {
    Izakaya: "japan|izakaya|okonomiyaki|agedashi|teriyaki|karaage|miso|ponzu|dashi|umeshu|furikake|yakitori|gyoza|ramen|udon|donburi|tempura",
    Asian: "asia|chin(?:a|ese)|korea|thai|vietnam|sichuan|szechuan|kung pao|mapo|kimchi|pad thai|nasi goreng|banh mi|wok|stir[ -]?fr|bibimbap|bulgogi|satay|laksa|\\bpho\\b|bao\\b|tom (?:yum|kha)|rice cake|dumpling|curry",
    Trattoria: "ital|minestrone|pasta|spaghetti|risotto|polenta|ravioli|lasagn|gnocchi|pesto|pizza|milanes|tiramisu",
    Spanish: "espan|spanish|paella|arroz|lenteja|tortilla|albondiga|sofrito|escabeche|gazpacho|croqueta|cazuela|importancia",
    Mezze: "hummus|tahini|harissa|falafel|zaatar|shakshuka|baba|tabbouleh|halloumi|berenjenas? rellena",
    Bistro: "french|wellington|en croute|pithivier|blanquette|confit|ratatouille|cassoulet|gratin|quiche|vinaigrette|bourguignon|cazadora|souffle|tarte",
    Comfort: "stew|guiso|kohl|wurst|roast|soup|sopa|pie|burger",
    Picnic: "sandwich|baguette|picnic|wrap",
  },
  dish: {
    Soup: "soup|sopa|crema|minestrone|broth|ramen|stew", Salad: "salad|ensalada", Drink: "cocktail|cocktial|spritz|lemonade|smoothie",
    Dessert: "(?<!rice )cakes?|tart(?!ar)|cookie|ice cream|tiramisu|brownie|pudding|postre", Basics: "(?:.*(?:sauce|pesto|sofrito|furikake|stock|dressing|seasoning|paste)$)",
    Starter: "dip|croqueta|tapas|bruschetta", Side: "side|slaw|escabeche|cabbage|cauliflower",
  },
  season: {
    Autumn: "otono|autumn|calabaza|pumpkin|squash|seta|mushroom|polenta", Winter: "winter|invierno|repollo|cabbage|kohl|lentil|lenteja|cassoulet|stew|cebada|lasagn",
    Summer: "summer|verano|tomat|cucumber|eggplant|aubergine|berenjena|calabacin|courgette|zucchini|gazpacho|umeshu|escabeche", Spring: "primavera|asparag|esparrago|artichoke|alcachofa|barlauch|wild garlic",
  },
};
// What a kitchen smells of. One of these proves nothing, since soy sauce goes in a mushroom Wellington too: it takes two different ones.
const SIGNS = {
  Izakaya: ["miso", "mirin", "\\bsake\\b", "dashi|kombu|bonito|katsuobushi", "\\bnori\\b", "furikake|shichimi|togarashi", "ponzu|yuzu", "wasabi", "udon|soba|ramen", "panko", "tenkasu|okonomi"],
  Asian: ["soy sauce|tamari|salsa de soja|sauce soja", "fish sauce|oyster sauce|hoisin", "sesame oil|toasted sesame", "\\bginger|jengibre|gingembre", "rice (?:vinegar|wine)|shaoxing", "gochu|sriracha|sambal|doubanjiang|sichuan|szechuan|chil(?:l)?i (?:oil|crisp)", "\\btofu|tempeh", "kimchi|pak choi|bok choy|napa", "lemongrass|galangal|kaffir|thai basil", "coconut milk", "rice noodle|glass noodle|rice paper", "curry paste|garam masala"],
  Trattoria: ["pasta|spaghetti|penne|rigatoni|tagliatelle|linguine|lasagn|gnocchi|orzo", "parmesan|parmigiano|pecorino|grana", "mozzarella|burrata|ricotta|mascarpone|gorgonzola", "\\bbasil\\b|albahaca", "pancetta|guanciale|prosciutto|nduja", "polenta|arborio|carnaroli", "passata|san marzano|sun[- ]dried tomato"],
  Spanish: ["pimenton|smoked paprika", "chorizo|jamon|morcilla", "\\bsaffron|azafran", "sherry|jerez", "piquillo|noras?\\b", "manchego", "garbanzos?|alubias?|judion"],
  Mezze: ["tahini", "sumac|za.?atar|harissa|ras el hanout", "pomegranate", "chickpea", "\\bfeta|halloumi|labneh", "bulgur|couscous|freekeh", "\\bcumin|comino"],
  Bistro: ["puff pastry|shortcrust|hojaldre|pate (?:feuilletee|brisee)", "tarragon|estragon|chervil|herbes de provence", "dijon", "(?:red|white) wine(?! vinegar)|cognac|brandy", "creme fraiche|double cream", "gruyere|comte\\b|roquefort|\\bbrie", "\\bthyme|bay lea", "\\bshallot", "chestnut(?! mushroom)", "\\bcapers|cornichon"],
};
const smellsOf = (items) => { const [[k, n], [, next]] = Object.entries(SIGNS).map(([k, l]) => [k, l.filter((x) => new RegExp(`(?:^|[^a-z])(?:${x})`).test(items)).length]).sort((a, b) => b[1] - a[1]); return n >= 2 && n > next ? [k] : []; };
const ANIMAL = /meat|pork|beef|veal|lamb|chicken|turkey|duck|bacon|ham\b|jamon|chorizo|sausage|wurst|mince|fish|salmon|tuna|cod\b|anchov|shrimp|prawn|squid|clam|mussel|oyster|katsuobushi|bonito|dashi|gelatin|lard|worcestershire|pancetta|guanciale|nduja|ponzu|kimchi/;
const DAIRY = /egg|milk|butter|cream|cheese|yog|honey|pecorino|parmesan|ricotta|mozzarella|feta|mayonnaise|ghee/;
function autoTags(r) {
  const t = { ...r.tags }, title = plain(r.title), items = r.ingredients.map((i) => plain(i.name)).join(", "), time = minutes(r);
  const none = (g) => !t[g]?.length, match = (g, text) => Object.keys(WORDS[g]).filter((k) => new RegExp(`(^|[^a-z])(${WORDS[g][k]})`).test(text));
  if (none("theme")) { const by = match("theme", title); t.theme = by.length ? by : smellsOf(items); }
  if (none("dish")) t.dish = [match("dish", title)[0] || "Main"];
  if (none("season")) { // the word that comes first in the title decides
    const text = `${title}, ${plain(r.main || "")}`, at = (k) => text.search(new RegExp(`(^|[^a-z])(${WORDS.season[k]})`));
    t.season = [match("season", text).sort((a, b) => at(a) - at(b))[0] || "All year"];
  }
  if (none("level") && time != null) { const work = time + r.ingredients.length * 2; t.level = [work <= 25 ? "Very easy" : work <= 75 ? "Easy" : work <= 130 ? "Medium" : "Long"]; }
  if (none("diet") && items && !t.dish.includes("Drink") && !ANIMAL.test(items)) t.diet = DAIRY.test(items) ? ["Vegetarian"] : ["Vegetarian", "Vegan"];
  const is = (...ds) => ds.some((d) => t.dish.includes(d));
  if (none("occasion")) t.occasion = is("Drink", "Starter") ? ["Apéro"] : is("Main", "Soup") ? ["Lunch", "Dinner"] : is("Salad") ? ["Lunch"] : is("Side", "Dessert") ? ["Dinner"] : [];
  if (is("Main", "Soup") && time != null && time <= 40 && !t.occasion.includes("Weeknight")) t.occasion = [...t.occasion, "Weeknight"];
  return t;
}

// The category a new tag belongs to, from its words. What isn't recognised is a kitchen or a mood: a main tag.
const SORTS = {
  diet: "vegan|vegetarian|veggie|pescatarian|flexitarian|keto|paleo|halal|kosher|gluten|lactose|dairy|sugar|(?:high|low|rich)[ -]|protein|fibre|fiber|light\\b|healthy|nut[ -]free|sin gluten|sans gluten",
  season: "spring|summer|autumn|winter|\\bfall\\b|all year|primavera|verano|otono|invierno|printemps|\\bete\\b|automne|hiver",
  level: "easy|quick|fast|hard|difficult|medium|\\blong\\b|beginner|minutes?|\\bmins?\\b|one[ -]pot|no[ -]cook|slow|facil|rapide|rapido",
  occasion: "breakfast|brunch|lunch|dinner|supper|snack|apero|weeknight|weekend|weekday|part(?:y|ies)|friends|family|kids|date|guests|birthday|christmas|easter|new year|halloween|bbq|barbecue|meal prep|batch|leftover|lunch ?box|office|sunday|holiday|cena|comida|fiesta|navidad|diner\\b",
  dish: "starter|\\bmains?\\b|side|soup|salad|dessert|drink|basic|sauce|bread|cake|cookie|pastr|baking|stew|curry|curries|pasta|noodle|pizza|sandwich|burger|\\bpies?\\b|\\bdips?\\b|bowl|taco|dumpling|casserole|gratin|cocktail|smoothie|sopa|ensalada|postre|tapas|condiment|pickle|\\brice\\b",
};
const guessGroup = (text) => Object.keys(SORTS).find((g) => new RegExp(`(?:^|[^a-z])(?:${SORTS[g]})`).test(plain(text))) || "theme";

// Changing a recipe by hand. Ingredients and steps are typed one per line, "200 g tofu, in cubes".
const FRACTIONS = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
const UNITS = "kg|g|mg|ml|cl|dl|l|tsp|tbsp|cups?|cloves?|sprigs?|ears?|bunch(?:es)?|handfuls?|sheets?|leaves|cm|packets?|tins?|cans?|slices?|parts?|dash|pinch(?:es)?|large|medium|small|fl\\.? oz|fluid ounces?|oz|ounces?|lbs?|pounds?|pints?|quarts?|sticks?|inch(?:es)?|tablespoons?|teaspoons?|grams?|gramos?|lit(?:er|re|ro)s?|cda|cdta|cucharadas?|cucharaditas?|dientes?|vasos?|tazas?";
// Recipes are always metric. Cups become grams for the foods below and millilitres for everything else; ounces,
// pounds, inches and Fahrenheit are converted too. Spoons stay: 1 tbsp is 15 ml and 1 tsp is 5 ml.
const CUP = [ // grams in a cup of 240 ml, the first match counts
  ["panko|bread ?crumb", 90], ["cooked.*rice|rice.*cooked", 160], ["cooked quinoa", 185], ["flour|harina|farine", 125], ["corn ?starch|potato starch|maizena", 128], ["icing sugar|powdered sugar", 120], ["sugar|azucar|sucre", 200],
  ["quinoa", 170], ["noodle|pasta|macaroni", 100], ["rice|arroz|barley|cebada", 190], ["oats|avena", 90], ["lentil|lenteja|chickpea|garbanzo|bean(?!.*(?:sprout|green))|alubia", 180], ["edamame|peas|guisante", 150], ["kimchi", 150], ["tenkasu", 50], ["pickled", 150],
  ["peanut butter|tahini|honey|miel", 300], ["peanut|almond|cashew|walnut|hazelnut|pecan|pistachio|\\bnuts?\\b|cacahuete|nueces|almendra", 140], ["sesame seed|pine nut", 140], ["butter(?!milk|nut)|mantequilla", 227], ["cream cheese|ricotta", 240], ["parmesan|pecorino|cheese|queso", 100],
  ["(?:red|purple|green|white|napa|shredded) cabbage|cabbage|repollo", 80], ["carrot|zanahoria", 110], ["kale|spinach|espinaca|rocket|lettuce", 40], ["cucumber|pepino|pepper(?!corn)|pimiento", 130], ["green onion|spring onion|scallion", 60], ["shallot|onion|cebolla", 150], ["mushroom|seta|champi", 75], ["tomato(?! (?:sauce|paste|puree))", 180], ["courgette|zucchini|aubergine|eggplant|pumpkin|squash|calabaza", 120], ["bean sprout|green bean", 100], ["coriander|cilantro|parsley|basil|mint|dill|perejil|herbs", 20], ["corn|maiz", 150], ["cocoa|coconut flake|shredded coconut", 85], ["berr|fresa", 145], ["raisin|pasas", 150],
];
const WET = /water|milk|stock|broth|oil|vinegar|wine|juice|sauce|cream|dashi|beer|soda|syrup|agua|leche|caldo|aceite|vino/;
const wet = (name) => { const w = plain(name).split(/,|\(/)[0].trim().split(/\s+/); return WET.test(w.at(-1)) || /^(?:agua|leche|caldo|aceite|vino)$/.test(w[0]); }; // "vegetable stock", "leche de coco"
const gramsPerCup = (name) => !wet(name) && CUP.find(([w]) => new RegExp(w).test(plain(name)))?.[1];
const SAME = { cda: "tbsp", cucharada: "tbsp", tablespoon: "tbsp", cdta: "tsp", cucharadita: "tsp", teaspoon: "tsp", taza: "cup", ounce: "oz", pound: "lb", lbs: "lb", inches: "inch", gram: "g", gramo: "g", litre: "l", liter: "l", litro: "l", diente: "clove" };
const VOLUME = { cup: 240, vaso: 200, "fl oz": 30, pint: 473, quart: 946, gallon: 3785 }, tidy = (n) => (n >= 20 ? Math.round(n / 5) * 5 : n >= 2 ? Math.round(n) : Math.round(n * 10) / 10);
function metric(qty, unit, name = "") { // [quantity, unit] in metric, or the same back when it already is
  let u = unit.toLowerCase().replace(/\.$/, "").replace(/^fluid ounces?$/, "fl oz"); u = SAME[u] || SAME[u.replace(/s$/, "")] || (VOLUME[u.replace(/s$/, "")] ? u.replace(/s$/, "") : u);
  if (u === "oz" && wet(name)) u = "fl oz";
  if (qty == null) return [qty, u];
  const g = u === "cup" && gramsPerCup(name); if (g) return [tidy(qty * g), "g"];
  if (VOLUME[u]) return [tidy(qty * VOLUME[u]), "ml"];
  if (u === "oz") return [tidy(qty * 28.35), "g"];
  if (u === "lb") return [tidy(qty * 453.6), "g"];
  if (u === "stick" && /butter/.test(plain(name))) return [tidy(qty * 113), "g"];
  if (u === "inch") return [Math.round(qty * 2.54 * 2) / 2, "cm"];
  return [qty, u];
}
const NUM = "(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s?[¼½¾⅓⅔⅛]?|[¼½¾⅓⅔⅛])", OLD = "cups?|fl\\.? oz|fluid ounces?|oz|ounces?|lbs?|pounds?|pints?|quarts?|gallons?|inch(?:es)?|tazas?";
const amountOf = (x) => x.trim().replace(",", ".").replace(/([¼½¾⅓⅔⅛])/, " $1").trim().split(/\s+/).reduce((n, p) => n + (FRACTIONS[p] ?? (p.includes("/") ? p.split("/")[0] / p.split("/")[1] : +p)), 0);
function metricText(text) {
  const c = (f) => Math.round(((amountOf(f) - 32) * 5) / 9 / 5) * 5, both = "\\s*(?:\\(|\\/)\\s*";
  return text
    .replace(new RegExp(`(\\d+\\s?°\\s?C)${both}\\d+\\s?°?\\s?F\\)?`, "g"), "$1").replace(new RegExp(`\\d+\\s?°?\\s?F${both}(\\d+\\s?°?\\s?C)\\)?`, "g"), "$1") // both were given
    .replace(/(\d+)(?:\s?(?:-|–|to)\s?(\d+))?\s?(?:°\s?F|degrees F(?:ahrenheit)?|F)\b/g, (_, a, b) => `${c(a)}${b ? ` to ${c(b)}` : ""} °C`)
    .replace(new RegExp(`${NUM}\\s?(?:${OLD})\\s*\\(\\s*(\\d+(?:[.,]\\d+)?\\s?(?:g|kg|ml|l|cm))\\s*\\)`, "gi"), "$1")
    .replace(new RegExp(`(${NUM})(?:\\s?(?:-|–|to)\\s?(${NUM}))?[\\s-]?(${OLD})\\b\\.?((?:\\s+of)?)(?=([^.,;()]{0,24}))`, "gi"), (_, a, b, u, of, next) => {
      const [x, unit] = metric(amountOf(a), u, next), y = b && metric(amountOf(b), u, next)[0]; return `${x}${b ? ` to ${y}` : ""} ${unit}${of}`;
    });
}
function metricRecipe(r) {
  return { ...r, intro: metricText(r.intro || ""), steps: r.steps.map(metricText), ingredients: r.ingredients.map((i) => { const [qty, unit] = metric(i.qty, i.unit, i.name); return { ...i, qty, unit, prep: metricText(i.prep || "") }; }) };
}
const showNumber = (q) => { const whole = Math.floor(q + 1e-6), f = Object.keys(FRACTIONS).find((k) => Math.abs(FRACTIONS[k] - (q - whole)) < 0.006); return f ? `${whole || ""}${f}` : String(Math.round(q * 100) / 100); };
const ingredientLine = (i) => [i.qty == null ? "" : showNumber(i.qty), i.unit, i.name].filter(Boolean).join(" ") + (i.prep ? `, ${i.prep}` : "");
function readIngredient(line, known = []) {
  const text = line.trim().replace(/^[-*•·]\s*/, ""), same = known.find((i) => ingredientLine(i) === text); if (same) return same;
  const m = text.match(new RegExp(`^(\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?(?:\\s+\\d+/\\d+)?)?\\s*([¼½¾⅓⅔⅛])?\\s*(?:(${UNITS})\\b\\.?(?:\\s+(?:of|de)\\b)?)?\\s*(.*)$`, "i"));
  const number = (x) => x.replace(",", ".").split(/\s+(?=\d+\/)/).reduce((n, p) => n + (p.includes("/") ? p.split("/")[0] / p.split("/")[1] : +p), 0);
  const has = m[1] || m[2], rest = has ? m[4] : text, cut = rest.indexOf(",");
  if (!rest || !Number.isFinite(m[1] ? number(m[1]) : 0)) return { qty: null, unit: "", name: text, prep: "", tag: null };
  const name = cut > 0 ? rest.slice(0, cut) : rest, [qty, unit] = metric(has ? (m[1] ? number(m[1]) : 0) + (FRACTIONS[m[2]] || 0) : null, has ? m[3] || "" : "", name);
  return { qty, unit, name: metricText(name), prep: cut > 0 ? metricText(rest.slice(cut + 1).trim()) : "", tag: null };
}
const lines = (text) => String(text || "").split("\n").map((x) => x.trim()).filter(Boolean);
const goodLink = (x) => { try { return /^https?:$/.test(new URL(x).protocol); } catch { return false; } };
// What the edit form shows, and the recipe with the saved form laid over it. Only what differs is kept in "edit".
const formOf = (r) => ({ title: r.title, intro: r.intro, serves: r.serves ?? "", prep: r.prep ?? "", cook: r.cook ?? "", link: r.link || "", ingredients: r.ingredients.map(ingredientLine).join("\n"), steps: r.steps.join("\n") });
function changesOf(base, form) {
  const was = formOf(base), same = (k) => (["ingredients", "steps"].includes(k) ? lines(form[k]).join("\n") : String(form[k]).trim()) === String(was[k]);
  return Object.fromEntries(Object.keys(was).filter((k) => form[k] !== undefined && !same(k)).map((k) => [k, String(form[k]).trim()]));
}
function edited(base, edit = {}, names = []) {
  const r = { ...base }, num = (x) => (String(x).trim() === "" || !(+x >= 0) ? null : Math.round(+x)), has = (k) => edit[k] !== undefined;
  if (edit.title) r.title = edit.title;
  if (has("intro")) r.intro = metricText(edit.intro);
  if (has("link")) r.link = goodLink(edit.link) ? edit.link : null;
  for (const k of ["prep", "cook"]) if (has(k)) r[k] = num(edit[k]);
  if (has("serves")) r.serves = num(edit.serves) || null;
  if (has("ingredients")) {
    r.ingredients = lines(edit.ingredients).map((x) => readIngredient(x, base.ingredients)).map((i) => (i.tag || !names.length ? i : { ...i, tag: names.find((t) => plain(i.name).includes(plain(t))) || null }));
  }
  if (has("steps")) r.steps = lines(edit.steps).map((x) => metricText(x.replace(/^\d+[.)]\s+/, "")));
  if ((r.steps.length || r.ingredients.length) && !r.serves) r.serves = 2;
  r.changed = Object.keys(edit).length > 0;
  return r;
}

function recipeTags(r) {
  return { ...r.tags, ingredient: [...new Set([r.main, ...r.ingredients.map((i) => i.tag)].filter(Boolean))] };
}

// Rating and cooked: what is saved in the app, or else what came with the recipe.
const userOf = (state, r) => ({ rating: r.rating || 0, done: !!r.done, ...state.user[r.id] });
const minutes = (r) => (r.prep == null && r.cook == null ? null : (r.prep || 0) + (r.cook || 0));

// filters: { season: ["Summer"], ... }. Within a group any match counts; across groups all must match.
function findRecipes(recipes, query = "", filters = {}, sort = "title", state = { user: {} }) { // sort can also be a function
  const finds = typeof asked === "function" ? asked : require("./words.js").asked;
  const hits = recipes.filter((r) => {
    const tags = recipeTags(r);
    const text = [r.title, r.intro, ...Object.values(tags).flat(), ...r.ingredients.map((i) => i.name)].join(" ");
    return finds(text, query) &&
      Object.entries(filters).every(([g, vals]) => !vals.length || (g === "who" ? !(r.of || r.by || r.theirs) : vals.some((v) => (tags[g] || []).includes(v))));
  });
  const by = typeof sort === "function" ? sort : {
    title: () => 0,
    time: (a, b) => (minutes(a) ?? 1e9) - (minutes(b) ?? 1e9),
    rating: (a, b) => userOf(state, b).rating - userOf(state, a).rating,
  }[sort];
  return hits.sort((a, b) => by(a, b) || a.title.localeCompare(b.title));
}

function formatQty(q, unit) {
  if (q == null) return "";
  if (unit === "g" || unit === "ml") return String(q >= 20 ? Math.round(q / 5) * 5 : Math.round(q));
  if (unit === "l") return String(Math.round(q * 100) / 100);
  let whole = Math.floor(q);
  const [f, sign] = [[0, ""], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"], [1, "+"]]
    .reduce((a, b) => (Math.abs(b[0] - (q - whole)) < Math.abs(a[0] - (q - whole)) ? b : a));
  if (f === 1) return String(whole + 1);
  if (!whole && !sign) return "¼";
  return (whole || "") + sign;
}
const scale = (r, serves) => r.ingredients.map((i) => ({ ...i, text: formatQty(i.qty == null ? null : (i.qty * serves) / r.serves, i.unit) }));

// Local calendar days as "YYYY-MM-DD". Noon avoids clock-change problems.
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function weekDays(today, offset = 0, first = 1) { // first: 1 starts the week on Monday, 0 on Sunday
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() - first + 7) % 7) + offset * 7, 12);
  return Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i, 12));
}

const copy = (s) => JSON.parse(JSON.stringify(s));
function planAdd(state, day, meal, item) {
  const s = copy(state);
  ((s.plan[day] ??= {})[meal] ??= []).push(item);
  return s;
}
function planRemove(state, day, meal, index) {
  const s = copy(state);
  s.plan[day]?.[meal]?.splice(index, 1);
  return s;
}
function planMove(state, from, to) {
  const item = state.plan[from.day]?.[from.meal]?.[from.index];
  if (!item || (from.day === to.day && from.meal === to.meal)) return state;
  return planAdd(planRemove(state, from.day, from.meal, from.index), to.day, to.meal, item);
}
function setUser(state, id, patch) {
  const s = copy(state);
  s.user[id] = { ...s.user[id], ...patch };
  return s;
}
// The step a note most likely belongs to: the one sharing most words with it. null means the whole recipe.
const COMMON = new Set("more less with this that next time instead minutes little better very from into about than them then some much when after before need needs should would could make made".split(" "));
const stems = (s) => [...new Set(plain(s).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !COMMON.has(w)).map((w) => w.slice(0, 5)))];
function suggestStep(r, text) {
  const words = stems(text);
  let best = null, top = 0;
  r.steps.forEach((s, i) => { const has = stems(s), n = words.filter((w) => has.includes(w)).length; if (n > top) { top = n; best = i; } });
  return best;
}
// Notes for a recipe, starting from the ones that came with it. The first version kept one text box per recipe ("note"): each of its lines becomes a note.
function notesOf(r, u = {}) {
  const old = (u.note || "").split("\n").map((t) => t.trim()).filter(Boolean).map((text, i) => ({ id: `old${i}`, text, step: suggestStep(r, text), at: null, by: "me" }));
  const all = [...old, ...(u.notes || (r.notes || []).map((text, i) => ({ id: `first${i}`, text, step: suggestStep(r, text), at: null, by: "me" })))];
  return all.map((x) => (x.step >= r.steps.length ? { ...x, step: null } : x)); // its step may have been removed
}
// A list becomes one note for each bullet. A line without a bullet belongs to the one above it.
const BULLET = /^\s*(?:(?:[-*•]\s*)?(?:\[[ xX]?\]|[☐☑✓✔])\s*|[•◦▪▫‣⁃●○∙·*–—-]\s+|[•◦▪‣●○](?=\S))/, NUMBER = /^\s*\d{1,2}[.)]\s+/;
function notesIn(text) {
  const rows = text.split(/\r?\n/).filter((l) => l.trim()), mark = rows.some((l) => BULLET.test(l)) ? BULLET : rows.filter((l) => NUMBER.test(l)).length > 1 ? NUMBER : null; if (!mark) return text.trim() ? [text.trim()] : [];
  const out = []; let open = false;
  for (const l of rows) { const hit = mark.test(l), t = l.replace(mark, "").trim(); if (hit) { open = true; if (t) out.push(t); else out.push(""); } else if (open) out[out.length - 1] = `${out[out.length - 1]}\n${t}`.trim(); else out.push(t); }
  return out.filter(Boolean);
}
const setNotes = (state, r, fn) => setUser(state, r.id, { notes: fn(notesOf(r, state.user[r.id])), note: "" });

const DEFAULT_BOOKS = {
  friends: { name: "Dinner with friends", recipes: ["okonomiyaki", "agedashi-tofu", "cassoulet", "vegetarian-lasagnas", "paella-de-verduras", "pollo-mariposa", "roasted-cauliflower", "spicy-cucumber-salad"] },
  izakaya: { name: "Izakaya", recipes: ["agedashi-tofu", "okonomiyaki", "umeshu-cocktail", "grilled-eggplant-ponzu", "furikake"] },
};
const booksOf = (state) => Object.fromEntries(Object.entries({ ...(state.app.account?.fresh ? {} : DEFAULT_BOOKS), ...state.books }).filter(([, b]) => !b.deleted));
function setBook(state, id, patch) {
  const s = copy(state);
  s.books[id] = { name: "", recipes: [], ...copy(DEFAULT_BOOKS[id] || {}), ...s.books[id], ...patch };
  return s;
}
function toggleInBook(state, id, recipeId) {
  const has = booksOf(state)[id].recipes;
  return setBook(state, id, { recipes: has.includes(recipeId) ? has.filter((x) => x !== recipeId) : [...has, recipeId] });
}
function setApp(state, part, patch) {
  const s = copy(state);
  s.app[part] = { ...s.app[part], ...patch };
  return s;
}
const timesPlanned = (state, id) =>
  Object.values(state.plan).flatMap((d) => Object.values(d).flat()).filter((x) => x.id === id).length;

// What a person needs in a day and at each meal. Returns null until weight, height and age make sense for an adult.
// Energy at rest: Mifflin-St Jeor (1990). "x" is the middle of its two versions. Exercise multiplies it by 1.4 to 2.
// Fat is 30% of the energy and fibre 25 g, within EFSA's values for adults. Protein goes by body weight, counted
// up to a BMI of 25, and carbs are the rest.
const DIET = { body: "x", move: "1", goal: "keep", rest: "yes", eat: "all", gluten: "fine" };
const NUTRIENTS = ["kcal", "protein", "carbs", "fat", "fibre"];
function dietNeeds(diet = {}) {
  const d = { ...DIET, ...diet }, kg = +d.kg, cm = +d.cm, age = +d.age;
  if (!(kg >= 30 && kg <= 300 && cm >= 120 && cm <= 230 && age >= 18 && age <= 110)) return null;
  const m2 = (cm / 100) ** 2, light = kg / m2 < 18.5, goal = d.goal === "lose" && light ? "keep" : d.goal;
  const use = (10 * kg + 6.25 * cm - 5 * age + { f: -161, m: 5, x: -78 }[d.body]) * [1.4, 1.6, 1.8, 2][+d.move];
  const kcal = goal === "lose" ? Math.max(Math.min(use, 1200), use * 0.85) : goal === "gain" ? use * 1.1 : use;
  const protein = Math.min(kg, 25 * m2) * Math.max([0.83, 1, 1.2, 1.4][+d.move], goal === "lose" ? 1.2 : 0);
  const fat = (kcal * 0.3) / 9, day = { kcal, protein, carbs: (kcal - protein * 4 - fat * 9) / 4, fat, fibre: 25 };
  const share = d.rest === "yes" ? 0.35 : 0.5; // lunch and dinner get the same share of the day
  return { day, share, light: light && d.goal === "lose", meal: Object.fromEntries(NUTRIENTS.map((k) => [k, day[k] * share])) };
}
// One serving of each recipe added up. A nutrient missing from any of them is left out.
function addUp(recipes) {
  return Object.fromEntries(NUTRIENTS.filter((k) => recipes.length && recipes.every((r) => r.nutrition?.[k] != null)).map((k) => [k, recipes.reduce((n, r) => n + r.nutrition[k], 0)]));
}

if (typeof module !== "undefined") module.exports = { plain, metric, metricText, metricRecipe, emptyState, recipeTags, userOf, minutes, findRecipes, formatQty, scale, dayKey, weekDays, planAdd, planRemove, planMove, setUser, timesPlanned, suggestStep, notesIn, notesOf, setNotes, booksOf, setBook, toggleInBook, setApp, dietNeeds, addUp, autoTags, ingredientLine, readIngredient, formOf, changesOf, edited, guessGroup };
