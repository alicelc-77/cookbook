// Search in four languages: a word for a food in English, French, Spanish or German finds recipes written in any of them.
// One line for each food: English | French | Spanish | German, with a comma between words for the same thing.
// "?" in front: people type it, but in a recipe it can mean something else, so it isn't looked for there.
// German joins words together, so a German word of five letters or more is also found inside a longer one, unless "=" is in front.
const FOOD_WORDS = `
asparagus|asperge|esparrago|spargel
tomato, tomatoes|tomate|tomate|tomate
cucumber|concombre|pepino|gurke
gherkin, pickles|cornichon|pepinillo|gewurzgurke, essiggurke
potato, potatoes|pomme de terre, pommes de terre, patate|patata, papa|kartoffel
sweet potato, sweet potatoes|patate douce, patates douces|boniato, batata, camote|susskartoffel
onion|oignon|cebolla|zwiebel
spring onion, scallion, green onion|cebette, ciboule, oignon nouveau, oignon vert|cebolleta, cebollin|fruhlingszwiebel, lauchzwiebel
shallot|echalote|chalota, escalonia|schalotte
garlic|ail, gousse d'ail, gousses d'ail|ajo|knoblauch
ginger|gingembre|jengibre|ingwer
carrot|carotte|zanahoria|karotte, mohre
aubergine, eggplant|aubergine|berenjena|aubergine
courgette, zucchini|courgette|calabacin, calabacines|zucchini
pumpkin, squash, butternut|courge, citrouille, potiron, potimarron, butternut|calabaza|kurbis
bell pepper, red pepper, green pepper, yellow pepper, sweet pepper, ?pepper, ?peppers|poivron|pimiento, ?pimientos|paprikaschote, rote paprika, grune paprika, gelbe paprika, ?paprika
chilli, chili, chile|piment|chile, guindilla|=chili, chilischote, peperoni
pepper, black pepper, peppercorn|poivre|pimienta|=pfeffer, schwarzer pfeffer
paprika, smoked paprika|paprika|pimenton|=paprika, paprikapulver
mushroom|champignon|seta, setas, champinon, hongo|pilz, champignon
chanterelle|girolle, chanterelle|rebozuelo|pfifferling
porcini, cep|cepe|boletus, boleto|steinpilz
oyster mushroom|pleurote|seta de ostra, setas ostra|austernpilz, austernseitling
shiitake|shiitake, shitake|shiitake|shiitake
morel|morille|colmenilla|morchel
spinach|epinard|espinaca|spinat
chard, swiss chard|blette, bette|acelga|mangold
kale|chou kale, chou frise|kale, col rizada|grunkohl
cabbage|chou, choux|col, repollo|=kohl, weisskohl, spitzkohl
red cabbage|chou rouge|lombarda, col lombarda|rotkohl, blaukraut
savoy cabbage|chou de savoie, chou vert|col de saboya|wirsing
chinese cabbage, napa cabbage|chou chinois|col china|chinakohl
pak choi, bok choy|pak choi|pak choi|pak choi
brussels sprout|chou de bruxelles, choux de bruxelles|col de bruselas, coles de bruselas|rosenkohl
broccoli|brocoli|brocoli|brokkoli, broccoli
cauliflower|chou-fleur, choux-fleurs|coliflor|blumenkohl, karfiol
romanesco|romanesco|romanesco|romanesco
kohlrabi|chou-rave|colinabo|kohlrabi
leek|poireau, poireaux|puerro|=lauch, lauchstange, porree
celery|celeri, celeri branche|apio|staudensellerie, stangensellerie
celeriac|celeri-rave|apionabo|knollensellerie
fennel|fenouil|hinojo|fenchel
beetroot, beet|betterave|remolacha|rote bete, rote beete, rote rube
radish|radis|rabano, rabanito|radieschen
daikon|daikon, radis blanc|daikon|daikon, rettich
turnip|navet|nabo|=rube, mairube, speiserube
swede, rutabaga|rutabaga|colinabo|steckrube
parsnip|panais|chirivia|pastinake
salsify|salsifis|salsifi|schwarzwurzel
jerusalem artichoke, sunchoke|topinambour|topinambur, tupinambo|topinambur
artichoke|artichaut|alcachofa|artischocke
avocado|avocat|aguacate|avocado
lettuce|laitue|lechuga|kopfsalat, blattsalat, eisbergsalat
lamb's lettuce, corn salad|mache|canonigo|feldsalat
rocket, arugula|roquette|rucula|rucola
watercress|cresson|berro|brunnenkresse
endive, chicory|endive|endibia|chicoree
escarole|scarole|escarola|endiviensalat
radicchio|radicchio, trevise|radicchio|radicchio
okra|gombo|okra|okra
pea, peas|petit pois, petits pois|guisante|erbse
snow pea, sugar snap, mangetout|pois gourmand, pois mange-tout|tirabeque|zuckerschote, zuckererbse
green bean, french bean|haricot vert, haricots verts|judia verde, judias verdes|grune bohne, buschbohne, prinzessbohne
broad bean, fava bean|feve|haba|dicke bohne, saubohne
bean|haricot, flageolet|alubia, judia, frijol, frijoles|bohne
white bean, cannellini|haricot blanc, haricots blancs|alubia, judia blanca|weisse bohne
kidney bean|haricot rouge, haricots rouges|judia roja, alubia roja|kidneybohne
chickpea, garbanzo|pois chiche|garbanzo|kichererbse
lentil|lentille|lenteja|linse
sweetcorn, corn|mais|maiz, elote|=mais, maiskolben, maiskorner
olive|olive|aceituna|olive
caper|capre|alcaparra|=kaper
seaweed, nori, wakame|algue|alga|algen, meeresalge
apple|pomme|manzana|=apfel, apfelmus, apfelkuchen
pear|poire|pera|birne
quince|coing|membrillo|quitte
banana|banane|platano, banana|banane
orange|orange|naranja|=orange, orangensaft, apfelsine
mandarin, tangerine, clementine|mandarine, clementine|mandarina, clementina|mandarine, clementine
lemon|citron|limon, limones|zitrone
lime|citron vert, citrons verts|lima|limette
grapefruit|pamplemousse|pomelo|grapefruit, pampelmuse
grape|raisin|uva|traube
raisin, sultana, currants|raisin sec, raisins secs|pasa, pasas, uvas pasas|rosine, sultanine
strawberry, strawberries|fraise|fresa|erdbeere
raspberry, raspberries|framboise|frambuesa|himbeere
blackberry, blackberries|mure|mora, zarzamora|brombeere
blueberry, blueberries|myrtille|arandano|heidelbeere, blaubeere
redcurrant|groseille|grosella|johannisbeere
blackcurrant|cassis|grosella negra, casis|schwarze johannisbeere, cassis
gooseberry, gooseberries|groseille a maquereau|grosella espinosa|stachelbeere
cherry, cherries|cerise|cereza|=kirsche, sauerkirsche, susskirsche
plum|prune|ciruela|pflaume, zwetschge
prune|pruneau, pruneaux|ciruela pasa|trockenpflaume, dorrpflaume
peach|peche|melocoton, durazno|pfirsich
nectarine|nectarine|nectarina|nektarine
apricot|abricot|albaricoque|aprikose, marille
fig|figue|higo|=feige
melon|melon|melon|=melone, honigmelone
watermelon|pasteque|sandia|wassermelone
mango|mangue|mango|mango
pineapple|ananas|pina, ananas|ananas
kiwi|kiwi|kiwi|kiwi
pomegranate|grenade|granada|granatapfel
persimmon|kaki|caqui|=kaki, khaki
loquat|nefle|nispero|mispel
rhubarb|rhubarbe|ruibarbo|rhabarber
date, medjool|datte|datil|dattel
coconut|coco, noix de coco|coco|kokos, kokosnuss
chicken|poulet, volaille|pollo|=huhn, hahnchen, huhner
turkey|dinde|pavo|=pute, =puten, putenbrust, truthahn
duck|canard|pato|=ente, entenbrust
beef|boeuf|ternera, carne de vaca, buey|rindfleisch, rinderhack, rinderfilet, ?rind
veal|veau|ternera|kalb, kalbfleisch
pork|porc|cerdo|schwein, schweinefleisch
lamb|agneau|cordero|=lamm, lammfleisch
rabbit|lapin|conejo|kaninchen
mince, minced meat, ground beef, ground pork|viande hachee, boeuf hache|carne picada|hackfleisch, gehacktes
meatball|boulette|albondiga|frikadelle, fleischballchen, hackballchen
sausage|saucisse|salchicha|=wurst, wurstchen, bratwurst
bacon|lard, lardon, bacon|bacon, panceta, tocino|speck, bacon
ham|jambon|jamon|schinken
meat|viande|carne|fleisch
fish|poisson|pescado|=fisch, fischfilet
salmon|saumon|salmon|lachs
tuna|thon|atun|thunfisch
cod|cabillaud, morue|bacalao|kabeljau, dorsch
hake|colin, merlu|merluza|seehecht
trout|truite|trucha|forelle
sardine|sardine|sardina|sardine
anchovy, anchovies|anchois|anchoa, boqueron|sardelle, anchovis
mackerel|maquereau, maquereaux|caballa|makrele
sea bass|?bar, loup de mer|lubina|wolfsbarsch
prawn, shrimp|crevette|gamba, langostino, camaron|garnele, shrimps
mussel|moule|mejillon, mejillones|miesmuschel
clam|palourde|almeja|venusmuschel
scallop|saint-jacques, coquille saint-jacques|vieira|jakobsmuschel
squid, calamari|calamar, encornet|calamar, sepia|tintenfisch, kalmar
octopus|poulpe|pulpo|oktopus, krake
crab|crabe|cangrejo|krabbe, krebsfleisch
seafood|fruits de mer|marisco|meeresfruchte
egg|oeuf|huevo|=ei, =eier, eigelb, eiweiss, spiegelei, ruhrei
milk|lait|leche|=milch, vollmilch
butter|beurre|mantequilla|=butter
cream|creme, creme fraiche|nata|sahne, =rahm
yoghurt, yogurt|yaourt, yogourt|yogur|joghurt
cheese|fromage|queso|=kase, reibekase, frischkase, ziegenkase, schafskase
goat cheese, goat's cheese|chevre, fromage de chevre|queso de cabra|ziegenkase
parmesan|parmesan|parmesano|parmesan
cottage cheese|fromage frais, cottage cheese|requeson|huttenkase
quark|fromage blanc|quark|quark
tofu|tofu|tofu|tofu
soy, soya|soja|soja|soja
soy sauce|sauce soja|salsa de soja|sojasauce, sojasosse
rice|riz|arroz|=reis, basmatireis, risottoreis, reisnudel
rice noodle|nouille de riz, nouilles de riz, vermicelle de riz|fideos de arroz|reisnudel
pasta|pates|pasta|=nudeln, pasta, teigwaren
noodle, noodles|nouille|fideo, tallarin, tallarines|nudel
lasagne, lasagna|lasagne, lasagnes|lasana|lasagne
dumpling, gyoza|ravioli chinois, gyoza|empanadilla, gyoza|teigtasche, maultasche, gyoza
flour|farine|harina|=mehl, weizenmehl
bread|pain|?pan, barra de pan, pan de molde, pan tostado|=brot, toastbrot, fladenbrot, brotchen
breadcrumbs, panko|chapelure, panko|pan rallado, panko|paniermehl, semmelbrosel, panko
puff pastry|pate feuilletee|hojaldre|blatterteig
dough, pastry|pate brisee, pate sablee|masa|=teig, murbeteig, hefeteig
yeast|levure|levadura|=hefe, trockenhefe
baking powder|levure chimique|levadura quimica, polvo de hornear|backpulver
sugar|sucre|azucar|zucker
honey|miel|miel|honig
maple syrup|sirop d'erable|sirope de arce|ahornsirup
chocolate|chocolat|chocolate|schokolade
cocoa|cacao|cacao|kakao
coffee|cafe|cafe|kaffee
tea|the vert, the noir, ?the|te verde, te negro, ?te|=tee
vanilla|vanille|vainilla|vanille
cinnamon|cannelle|canela|=zimt
oats, oatmeal|flocons d'avoine, avoine|avena|haferflocken
couscous|couscous, semoule|cuscus|couscous
quinoa|quinoa|quinoa|quinoa
bulgur|boulgour|bulgur|bulgur
buckwheat, soba|sarrasin|trigo sarraceno|buchweizen
polenta|polenta|polenta|polenta
nut, nuts|noix, fruits a coque|fruto seco, frutos secos|=nuss, =nusse
walnut|cerneaux de noix, noix|nuez, nueces|walnuss, walnusse
almond|amande|almendra|mandel
hazelnut|noisette|avellana|haselnuss, haselnusse
peanut|cacahuete, cacahouete|cacahuete, mani|erdnuss, erdnusse
peanut butter|beurre de cacahuete, beurre de cacahuetes|crema de cacahuete, mantequilla de cacahuete|erdnussbutter, erdnussmus
cashew|cajou, noix de cajou|anacardo|cashew
pistachio|pistache|pistacho|pistazie
pine nut|pignon|pinon, pinones|pinienkern
chestnut|chataigne, marron|castana|=marone, esskastanie, kastanie
sesame|sesame|sesamo|sesam
tahini|tahini, tahin|tahini, tahin|tahini, tahin
seed, seeds|graine|semilla|kerne, samen
oil|huile|aceite|=ol, olivenol, sonnenblumenol, sesamol
olive oil|huile d'olive|aceite de oliva|olivenol
vinegar|vinaigre|vinagre|=essig, balsamico, weissweinessig, reisessig
mustard|moutarde|mostaza|=senf
mayonnaise, mayo|mayonnaise|mayonesa, mahonesa|mayonnaise
salt|sel|sal|=salz, meersalz
stock, broth|bouillon|caldo|bruhe
wine|vin blanc, vin rouge, ?vin|vino|=wein, weisswein, rotwein
beer|biere|cerveza|=bier
miso|miso|miso|miso
curry|curry|curry|curry
basil|basilic|albahaca|basilikum
parsley|persil|perejil|petersilie
coriander, cilantro|coriandre|cilantro, coriandro|koriander
mint|menthe|menta, hierbabuena|=minze, pfefferminze
dill|aneth|eneldo|=dill
chives|ciboulette|cebollino|schnittlauch
thyme|thym|tomillo|thymian
rosemary|romarin|romero|rosmarin
sage|sauge|salvia|salbei
oregano|origan|oregano|oregano
tarragon|estragon|estragon|estragon
bay leaf, bay leaves|laurier|laurel|lorbeer
cumin|cumin|comino|kreuzkummel
turmeric|curcuma|curcuma|kurkuma
saffron|safran|azafran|safran
nutmeg|muscade, noix de muscade|nuez moscada|muskat
clove, cloves|clou de girofle, clous de girofle|clavo de olor|gewurznelke
lemongrass|citronnelle|citronela, hierba limon|zitronengras
herbs, herb|herbes|hierbas|krauter
vegetable, veggie|legume|verdura, hortaliza|gemuse
fruit|fruit|fruta|=obst, =fruchte
salad|salade|ensalada|salat
soup|soupe, potage, veloute|sopa, crema de|suppe
stew|ragout, mijote|guiso, estofado, potaje|eintopf
sauce|sauce|salsa|sauce, =sosse
cake|gateau, gateaux|tarta, pastel, bizcocho|kuchen, torte
tart, pie, quiche|tarte, tourte, quiche|tarta, quiche, empanada|=tarte, quiche
cookie, biscuit|biscuit, sable|galleta|=keks, platzchen
pancake|crepe, pancake|tortita, crepe|pfannkuchen, eierkuchen
ice cream|glace|helado|=eis, eiscreme, speiseeis
gratin|gratin|gratinado|auflauf, =gratin
omelette, omelet|omelette|tortilla francesa, tortilla de patatas|omelett
sandwich|sandwich|bocadillo, sandwich|sandwich, belegtes brot
burger|burger|hamburguesa|=burger, hamburger
roll, wrap|rouleau, rouleaux|rollito|sommerrolle, fruhlingsrolle
skewer, kebab|brochette|brocheta, pincho|spiess, spiesse
roast, roasted|roti, rotie|asado, asada|=braten, schweinebraten, sonntagsbraten
stuffed|farci, farcie, farcis|relleno, rellena|gefullt
grilled|grille, grillee|a la parrilla, a la plancha|gegrillt
breakfast|petit dejeuner|desayuno|fruhstuck
lunch|dejeuner|almuerzo|mittagessen
dinner|diner|cena|abendessen
dessert|dessert|postre|nachtisch, dessert
starter, appetizer|entree|entrante|vorspeise
snack, aperitif|aperitif, apero|aperitivo, tapa, picoteo|=snack, happchen
side, side dish|accompagnement|guarnicion, acompanamiento|beilage
vegetarian|vegetarien, vegetarienne|vegetariano, vegetariana|vegetarisch
vegan|vegan, vegane, vegetalien|vegano, vegana|vegan
quick, fast|rapide|rapido, rapida|schnell
easy|facile|facil|einfach
drink, cocktail|boisson, cocktail|bebida, coctel|getrank, cocktail`;

if (typeof module !== "undefined") globalThis.plain ??= require("./logic.js").plain;
const { asked, unitsOf } = (() => {
  const fold = (t) => plain(t).replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/’/g, "'");
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), END = "(?:s|es|x|n|en|e|r|er|nen)?";
  const ELSE = { pomme: "(?! de terre)", patate: "(?! douce)", noix: "(?! de |-de-)" }; // the first word of another food
  const rows = FOOD_WORDS.trim().split("\n").map((line) => {
    const type = [], find = [];
    line.split("|").forEach((words, lang) => words.split(",").map((w) => w.trim()).filter(Boolean).forEach((w) => {
      const t = fold(w.replace(/^[?=]/, "")); type.push(t); if (w[0] === "?") return;
      find.push(lang === 3 && w[0] !== "=" && t.length > 4 ? esc(t) : `(?<![a-z0-9])${esc(t)}${t.length > 2 ? END : ""}(?![a-z0-9])${ELSE[t] || ""}`);
    }));
    return { type, find };
  });
  const tail = /^(?:s|es|x|n|en|e|er)$/, akin = (a, b) => a === b || (Math.min(a.length, b.length) > 2 && ((a.startsWith(b) && tail.test(a.slice(b.length))) || (b.startsWith(a) && tail.test(b.slice(a.length)))));
  const seen = new Map();
  // The search in parts: a food in up to four words ("pomme de terre") is one part, any other word stands alone.
  function unitsOf(query) {
    const q = fold(query).trim(); if (seen.has(q)) return seen.get(q);
    const words = q.split(/\s+/).filter(Boolean), units = [];
    for (let i = 0; i < words.length;) {
      let n = Math.min(4, words.length - i), hit = [];
      for (; n; n--) { const p = words.slice(i, i + n).join(" "); hit = rows.filter((r) => r.type.some((t) => akin(t, p))); if (!hit.length && n === 1 && p.length > 3) hit = rows.filter((r) => r.type.some((t) => t.startsWith(p) && !t.includes(" "))); if (hit.length) break; }
      n ||= 1; units.push({ words: words.slice(i, i + n), re: hit.length ? new RegExp(hit.flatMap((r) => r.find).join("|")) : null }); i += n;
    }
    if (seen.size > 60) seen.clear(); seen.set(q, units); return units;
  }
  // What was typed is looked for as it is, and then in the other languages.
  const asked = (text, query) => { const t = fold(text); return unitsOf(query).every((u) => u.words.every((w) => t.includes(w)) || !!u.re?.test(t)); };
  return { asked, unitsOf };
})();
if (typeof module !== "undefined") module.exports = { asked, unitsOf, FOOD_WORDS };
