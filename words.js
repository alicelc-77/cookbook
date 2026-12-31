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

if (typeof module !== "undefined") Object.assign(globalThis, (({ plain, lettersOf, bareName, ANIMAL, DAIRY, PLANTY }) => ({ plain, lettersOf, bareName, ANIMAL, DAIRY, PLANTY }))(require("./logic.js")));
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
// Reading an ingredient: which food it is, in five languages, so that the list, the tags, the diet and the seasons all go by the same
// answer. A few more foods, above all the ones whose name holds another food: English | French | Spanish | German | Italian.
const MORE_FOODS = `
coconut milk|lait de coco|leche de coco|kokosmilch|latte di cocco
coconut cream|creme de coco|crema de coco|kokoscreme|crema di cocco
coconut oil|huile de coco|aceite de coco|kokosol|olio di cocco
soy milk, soya milk|lait de soja|leche de soja, bebida de soja|sojamilch, sojadrink|latte di soia
almond milk|lait d'amande|leche de almendras, bebida de almendras|mandelmilch|latte di mandorla
oat milk, oat drink|lait d'avoine|leche de avena, bebida de avena|hafermilch, haferdrink|latte di avena
rice milk|lait de riz|leche de arroz|reismilch|latte di riso
soy cream|creme soja, creme de soja|nata de soja|sojasahne, sojacreme|panna di soia
oat cream|creme d'avoine|nata de avena|hafersahne, hafercreme|panna di avena
butter beans, butter bean||||
bay leaf, bay leaves|feuille de laurier, feuilles de laurier|hoja de laurel, hojas de laurel|lorbeerblatt, lorbeerblatter|foglia di alloro, foglie di alloro
nutmeg|||muskatnuss, muskat|
tomato, cherry tomato|tomate cerise, tomates cerises|tomate cherry, tomates cherry|kirschtomate, cocktailtomate|pomodoro ciliegino, pomodori ciliegini
bread|pain de mie|pan de molde, pan de hogaza, pan sentado|toastbrot|pancarre
cream of tartar|creme de tartre|cremor tartaro|weinstein|cremor tartaro
cocoa butter|beurre de cacao|manteca de cacao|kakaobutter|burro di cacao
peanut butter||||burro di arachidi, burro d'arachidi, crema di arachidi
almond butter|puree d'amande|crema de almendras|mandelmus|burro di mandorle
milk caps, milk cap|lactaire|niscalo, niscalos|reizker|
chestnut mushroom, chestnut/brown mushroom, cremini, portobello||portobello|portobello|
king oyster mushroom|pleurote du panicaut|seta de cardo|krauterseitling|cardoncello, cardoncelli
dried shiitake, dried shiitake mushroom, dried mushroom, dried porcini mushroom, dried porcini|champignon seche|seta seca, setas secas, hongos secos|getrocknete pilze|funghi secchi
fish sauce, nuoc mam, nam pla|sauce de poisson, sauce poisson|salsa de pescado|fischsauce|salsa di pesce
oyster sauce|sauce huitre, sauce d'huitre|salsa de ostras|austernsauce|salsa di ostriche
tomato sauce|sauce tomate|salsa de tomate, tomate frito|tomatensauce|salsa di pomodoro, sugo di pomodoro
tomato paste, tomato puree, tomato concentrate|concentre de tomate, concentre de tomates|tomate concentrado, concentrado de tomate|tomatenmark|concentrato di pomodoro
tinned tomatoes, canned tomatoes, crushed tomatoes, chopped tomatoes, passata, tinned crushed tomatoes, canned crushed tomatoes, tinned chopped tomatoes, diced tomatoes|tomates concassees, tomates en boite, tomates pelees, coulis de tomate|tomate triturado, tomate natural triturado, tomate en conserva|dosentomaten, passierte tomaten, gehackte tomaten, geschalte tomaten|pomodori pelati, polpa di pomodoro, passata di pomodoro
sun-dried tomato, sundried tomato, sun dried tomato|tomate sechee, tomates sechees|tomate seco, tomates secos|getrocknete tomate|pomodori secchi
chicken stock, chicken broth|bouillon de poule, bouillon de volaille, bouillon de poulet, fond de volaille|caldo de pollo|huhnerbruhe, gefluegelbruhe, geflugelfond|brodo di pollo
beef stock, beef broth, meat stock|bouillon de boeuf, fond de veau|caldo de carne, caldo de ternera|rinderbruhe, fleischbruhe, rinderfond|brodo di carne, brodo di manzo
fish stock|fumet de poisson|caldo de pescado, fumet de pescado|fischfond|brodo di pesce
vegetable stock, vegetable or chicken stock, chicken or vegetable stock, vegetable or beef stock, vegetable or chicken broth, vegetable broth, veggie stock, veggie broth|bouillon de legumes, bouillon vegetal|caldo de verduras, caldo vegetal|gemusebruhe, gemusefond|brodo vegetale, brodo di verdure
chicken|||hahnchenbrust, hahnchenbrustfilet, huhnerbrust, hahnchenschenkel|
garlic, garlic clove, clove of garlic, cloves of garlic, head of garlic|gousse d'ail, gousses d'ail, tete d'ail|diente de ajo, dientes de ajo, cabeza de ajo|knoblauchzehe|spicchio d'aglio, spicchi d'aglio
turkey|||putenbrust|
garlic powder, granulated garlic|ail en poudre|ajo en polvo|knoblauchpulver|aglio in polvere
onion powder, granulated onion|oignon en poudre|cebolla en polvo|zwiebelpulver|cipolla in polvere
garlic salt||sal de ajo|knoblauchsalz|
celery salt|sel de celeri|sal de apio|selleriesalz|
celery seed||semillas de apio|selleriesamen|
ground ginger|gingembre en poudre, gingembre moulu|jengibre en polvo, jengibre molido|gemahlener ingwer, ingwerpulver|zenzero in polvere
fennel seed|graines de fenouil|semillas de hinojo|fenchelsamen|semi di finocchio
coriander seed, ground coriander, coriander powder|graines de coriandre, coriandre moulue, coriandre en poudre|semillas de cilantro, cilantro molido, cilantro en grano|koriandersamen, gemahlener koriander|semi di coriandolo
cumin seed, ground cumin|graines de cumin, cumin en poudre, cumin moulu|comino molido, semillas de comino|kreuzkummelsamen|semi di cumino
mustard seed|graines de moutarde|semillas de mostaza, mostaza en grano|senfkorner, senfsamen|semi di senape
pumpkin seed|graines de courge, graines de citrouille|semillas de calabaza, pipas de calabaza|kurbiskerne|semi di zucca
sunflower seed|graines de tournesol|pipas de girasol, semillas de girasol|sonnenblumenkerne|semi di girasole
sesame seed|graines de sesame|semillas de sesamo|sesamsamen|semi di sesamo
sesame oil|huile de sesame|aceite de sesamo|sesamol|olio di sesamo
peanut oil|huile d'arachide|aceite de cacahuete|erdnussol|olio di arachidi
vegetable oil, sunflower oil, neutral oil, cooking oil, rapeseed oil, canola oil|huile vegetale, huile de tournesol, huile neutre, huile de colza|aceite vegetal, aceite de girasol|sonnenblumenol, rapsol, pflanzenol|olio di semi, olio di girasole
chilli oil, chili oil, chile oil, chilli crisp, chili crisp|huile pimentee|aceite de chile, aceite de chiles, aceite picante|chiliol|olio al peperoncino
truffle oil|huile de truffe|aceite de trufa|truffelol|olio al tartufo
lemon juice|jus de citron|zumo de limon, jugo de limon|zitronensaft|succo di limone
lime juice|jus de citron vert|zumo de lima, jugo de lima|limettensaft|succo di lime
orange juice|jus d'orange|zumo de naranja|orangensaft|succo d'arancia
lemon zest|zeste de citron|ralladura de limon, piel de limon|zitronenschale, zitronenabrieb|scorza di limone
rice vinegar, rice wine vinegar|vinaigre de riz|vinagre de arroz|reisessig|aceto di riso
rice wine, shaoxing, shaoxing wine|vin de riz|vino de arroz|reiswein|
wine vinegar, red wine vinegar, white wine vinegar|vinaigre de vin|vinagre de vino|weinessig, weissweinessig, rotweinessig|aceto di vino
cider vinegar, apple cider vinegar|vinaigre de cidre|vinagre de manzana, vinagre de sidra|apfelessig|aceto di mele
sherry vinegar|vinaigre de xeres|vinagre de jerez|sherryessig|
balsamic vinegar, balsamic|vinaigre balsamique|vinagre balsamico, vinagre de modena|balsamico, balsamessig|aceto balsamico
cornstarch, corn starch, cornflour, corn flour|fecule de mais, maizena|maicena, almidon de maiz|maisstarke, speisestarke|amido di mais, maizena
potato starch|fecule de pomme de terre|fecula de patata, almidon de patata|kartoffelstarke|fecola di patate
rice flour|farine de riz|harina de arroz|reismehl|farina di riso
chickpea flour, gram flour|farine de pois chiche, farine de pois chiches|harina de garbanzo|kichererbsenmehl|farina di ceci
almond flour, ground almonds|poudre d'amande, poudre d'amandes|harina de almendra, almendra molida|mandelmehl, gemahlene mandeln|farina di mandorle
rice paper|galette de riz, galettes de riz, feuille de riz|papel de arroz|reispapier|
rice cake, tteok||pastel de arroz||
rice noodle, rice noodles, rice vermicelli|vermicelle de riz|fideo de arroz|reisnudeln|spaghetti di riso
egg noodle|nouilles aux oeufs|fideos de huevo|eiernudeln|pasta all'uovo
egg yolk, yolk|jaune d'oeuf, jaunes d'oeuf, jaunes d'oeufs|yema, yema de huevo, yemas de huevo|eigelb|tuorlo, tuorli
egg white|blanc d'oeuf, blancs d'oeuf, blancs d'oeufs|clara de huevo, claras de huevo, clara|eiweiss|albume, albumi
bean sprout, soy sprout, mung bean sprout|germes de soja, pousses de soja|brotes de soja|sojasprossen, mungobohnensprossen|germogli di soia
black bean sauce, fermented black bean||||
soy bean paste, doubanjiang, gochujang, bean paste||||
garlic chives|ciboulette chinoise|||
wild garlic|ail des ours|ajo de oso|barlauch|aglio orsino
corn tortilla, wheat tortilla, flour tortilla, tortilla, taco shell||tortilla de maiz, tortilla de trigo|maistortilla, weizentortilla|
peanut sauce||||
curry paste|pate de curry|pasta de curry|currypaste|pasta di curry
curry powder|curry en poudre|curry en polvo|currypulver|curry in polvere
miso paste|pate de miso|pasta de miso|misopaste|
shrimp paste, belacan|pate de crevette, pate de crevettes|pasta de gambas|garnelenpaste|
dried shrimp|crevettes sechees|gambas secas, camaron seco|getrocknete garnelen|
bonito flakes, katsuobushi, bonito|bonite|bonito, copos de bonito|bonitoflocken|tonnetto
dashi||||
kombu, kelp||||kombu
worcestershire sauce, worcestershire|sauce worcestershire|salsa worcestershire, salsa perrins|worcestersauce|
hoisin, hoisin sauce||||
teriyaki, teriyaki sauce|||teriyakisauce|
hot sauce, sriracha, tabasco|sauce piquante|salsa picante|scharfe sauce|salsa piccante
ponzu||||
mirin||||
harissa||||
pesto||||pesto
kimchi||||
tempeh||||
seitan||||
edamame||||
hummus||||
baking soda, bicarbonate of soda, bicarbonate|bicarbonate de soude, bicarbonate|bicarbonato, bicarbonato sodico|natron, backnatron|bicarbonato
gelatine, gelatin|gelatine|gelatina|gelatine|gelatina, colla di pesce
ricotta|ricotta, brousse|ricotta, ricota|ricotta|ricotta
mozzarella, burrata|||mozzarella|mozzarella, burrata
feta||||feta
gorgonzola, roquefort, blue cheese|bleu d'auvergne, fromage bleu|queso azul, cabrales|blauschimmelkase|gorgonzola
mascarpone||||mascarpone
pecorino, grana, grana padano||||pecorino
gruyere, comte, emmental, cheddar, gouda, manchego, camembert, brie, raclette, halloumi, provolone|comte, cantal, beaufort|queso manchego|emmentaler, bergkase|provolone, scamorza
cream cheese|fromage a tartiner, fromage frais|queso crema, queso de untar|frischkase|formaggio spalmabile
buttermilk|lait ribot, babeurre|suero de leche|buttermilch|latticello
condensed milk|lait concentre|leche condensada|kondensmilch|latte condensato
evaporated milk|lait evapore|leche evaporada|kondensmilch|
ghee|beurre clarifie|mantequilla clarificada|butterschmalz|burro chiarificato
lard|saindoux|manteca de cerdo|schweineschmalz|strutto
margarine|margarine|margarina|margarine|margarina
liver, chicken liver|foie|higado, higadito, higaditos|leber|fegato, fegatini
steak, sirloin, tenderloin, ribeye|entrecote, bavette, steak|solomillo, entrecot, chuleton|steak, rumpsteak|bistecca, filetto
chorizo||chorizo||
butifarra, sobrasada, morcilla, nduja, salami, salame, pepperoni, mortadella||butifarra, sobrasada, morcilla, longaniza, salchichon, fuet|salami|salame, nduja, mortadella
pancetta, guanciale|poitrine fumee|panceta|bauchspeck|pancetta, guanciale
prosciutto|jambon cru|jamon serrano, jamon iberico|rohschinken|prosciutto, speck
venison, game|chevreuil|ciervo, venado|reh, hirsch|cervo
caviar, roe|oeufs de lump|huevas, caviar|kaviar|caviale
halibut, haddock, plaice, sole, monkfish, swordfish|sole, lotte, lieu|cola de rape, lomos de rape, rape fresco, lenguado, pez espada|heilbutt, schellfisch, scholle|sogliola, spada
oyster|huitre|ostra|auster|ostrica, ostriche
lobster|homard|bogavante, langosta|hummer|aragosta
oregano|||oregano|origano
star anise|badiane, anis etoile|anis estrellado|sternanis|anice stellato
five-spice, five spice, garam masala, za'atar, zaatar, ras el hanout, sumac, baharat, berbere, dukkah, togarashi, furikake|quatre-epices, cinq-epices|cinco especias|funf-gewurze-pulver|
cayenne, cayenne pepper, chilli powder, chili powder, chilli flakes, chili flakes, chile flakes, gochugaru, dried chilli, dried chillies, dried chili|piment de cayenne, piment en poudre, piment d'espelette, piment seche|cayena, chile en polvo, copos de chile, guindilla seca, chile seco|cayennepfeffer, chiliflocken, chilipulver, getrocknete chili|peperoncino in polvere, peperoncino secco
sichuan pepper, sichuan peppercorn, szechuan pepper|poivre de sichuan|pimienta de sichuan|szechuanpfeffer|pepe di sichuan
white pepper|poivre blanc|pimienta blanca|weisser pfeffer|pepe bianco
cardamom|cardamome|cardamomo|kardamom|cardamomo
allspice|piment de la jamaique|pimienta de jamaica|piment|pimento
jalapeno, jalapeno pepper, serrano pepper, serrano chilli, serrano chile, habanero, ancho, pasilla, guajillo, chipotle|||jalapeno|
tamarind|tamarin|tamarindo|tamarinde|tamarindo
water|eau|agua|wasser|acqua
ice|glacons|hielo|eiswurfel|ghiaccio
soda, sparkling water, tonic|eau gazeuse|soda, gaseosa|sprudel, mineralwasser|acqua frizzante
sake, umeshu, sherry, whisky, whiskey, vodka, gin, rum, tequila, brandy, cognac, vermouth, port|rhum, xeres, porto, cognac|jerez, ron, brandy|rum, weinbrand, sherry|marsala, grappa
juice|jus|zumo, jugo|saft|succo
jam, marmalade|confiture, gelee|mermelada|marmelade, konfiture|marmellata, confettura
agave syrup, agave|sirop d'agave|sirope de agave|agavendicksaft|sciroppo d'agave
molasses, golden syrup|melasse|melaza|melasse, zuckerrubensirup|melassa
brown sugar, palm sugar, icing sugar, caster sugar, vanilla sugar|cassonade, sucre roux, sucre glace, sucre vanille, vergeoise|azucar moreno, azucar glas, panela|puderzucker, rohrzucker, vanillezucker|zucchero di canna, zucchero a velo
nutritional yeast|levure maltee, levure nutritionnelle|levadura nutricional|hefeflocken|lievito alimentare
pearl barley, barley|orge|cebada|gerste, graupen|orzo perlato
spelt, farro|epeautre|espelta|dinkel|farro
semolina|semoule fine|semola|griess|semola, semolino
chia|graines de chia|semillas de chia|chiasamen|semi di chia
flaxseed, linseed|graines de lin|semillas de lino|leinsamen|semi di lino
pecan|noix de pecan|pacana|pekannuss|noce pecan
macadamia||||
papaya||||
passion fruit|fruit de la passion|maracuya|passionsfrucht|frutto della passione
horseradish|raifort|rabano picante|meerrettich|rafano
wasabi||||
shiso||||
marjoram|marjolaine|mejorana|majoran|maggiorana
chervil|cerfeuil|perifollo|kerbel|cerfoglio
enoki||||
nagaimo, yam|igname|name|yamswurzel|
samphire||||
tenkasu||||
filo, phyllo|pate filo|pasta filo|filoteig|pasta fillo
shortcrust, shortcrust pastry|pate brisee, pate sablee|masa quebrada|murbeteig|pasta frolla, pasta brise
ketchup||||ketchup
tamari||||
kecap manis||||
bun, baguette, brioche, pita, naan, ciabatta, focaccia, flatbread|baguette, brioche|bollo|brotchen|focaccia, ciabatta, panino
stuffing||||
`;
// Italian for the foods of the search above.
const ITALIAN = `asparagus:asparago,asparagi|tomato:pomodoro,pomodori,pomodorini|cucumber:cetriolo,cetrioli|gherkin:cetriolini|potato:patata,patate|sweet potato:patata dolce,patate dolci|onion:cipolla,cipolle|spring onion:cipollotto,cipollotti|shallot:scalogno,scalogni|garlic:aglio|ginger:zenzero|carrot:carota,carote|aubergine:melanzana,melanzane|courgette:zucchina,zucchine|pumpkin:zucca|bell pepper:peperone,peperoni|chilli:peperoncino,peperoncini|pepper:pepe,pepe nero|paprika:paprica|mushroom:fungo,funghi|porcini:porcino|spinach:spinaci|chard:bietola,bietole,coste|kale:cavolo nero|cabbage:cavolo,verza|red cabbage:cavolo rosso|broccoli:broccolo|cauliflower:cavolfiore|leek:porro,porri|celery:sedano|celeriac:sedano rapa|fennel:finocchio,finocchi|beetroot:barbabietola,barbabietole|radish:ravanello,ravanelli|turnip:rapa|artichoke:carciofo,carciofi|lettuce:lattuga|rocket:rucola|endive:indivia|pea:pisello,piselli|green bean:fagiolini|broad bean:fave|bean:fagiolo,fagioli|white bean:cannellini|chickpea:cece,ceci|lentil:lenticchia,lenticchie|sweetcorn:mais|olive:oliva,olive|caper:capperi|seaweed:alghe|apple:mela,mele|pear:?pera,pere|banana:banana|orange:arancia,arance|mandarin:mandarino|lemon:limone,limoni|lime:lime|grapefruit:pompelmo|grape:uva|raisin:uvetta,uva passa|strawberry:fragola,fragole|raspberry:lamponi|blackberry:more di rovo|blueberry:mirtilli|cherry:ciliegia,ciliegie|plum:prugna,prugne|peach:pesca,pesche|apricot:albicocca,albicocche|fig:fico,fichi|melon:melone|watermelon:anguria|pineapple:ananas|pomegranate:melograno|persimmon:cachi|date:datteri|coconut:cocco|chicken:pollo|turkey:tacchino|duck:anatra|beef:manzo,bue|veal:vitello|pork:maiale|lamb:agnello|rabbit:coniglio|mince:carne macinata,macinato|meatball:polpette|sausage:salsiccia,salsicce|bacon:pancetta affumicata|ham:prosciutto cotto|meat:carne|fish:pesce|salmon:salmone|tuna:tonno|cod:merluzzo,baccala|trout:trota|sardine:sarde,sardine|anchovy:acciuga,acciughe,alici|mackerel:sgombro|sea bass:branzino|prawn:gambero,gamberi,gamberetti|mussel:cozze|clam:vongole|scallop:capesante|squid:calamari,seppia|octopus:polpo|crab:granchio|seafood:frutti di mare|egg:uovo,uova|milk:latte|butter:burro|cream:panna|yoghurt:yogurt|cheese:formaggio|parmesan:parmigiano|soy sauce:salsa di soia|rice:riso|pasta:pasta,spaghetti,penne,rigatoni,tagliatelle,linguine,fusilli,bucatini,orecchiette,macaroni,macarrones,espaguetis,farfalle,gnocchi|noodle:vermicelli,ramen,udon|flour:farina|bread:pane|breadcrumbs:pangrattato|puff pastry:pasta sfoglia|yeast:lievito|baking powder:lievito per dolci|sugar:zucchero|honey:miele|chocolate:cioccolato|cocoa:cacao|coffee:caffe|vanilla:vaniglia|cinnamon:cannella|oats:avena|couscous:cous cous|nut:noci|walnut:noce|almond:mandorla,mandorle|hazelnut:nocciola,nocciole|peanut:arachidi|pistachio:pistacchio,pistacchi|pine nut:pinoli|chestnut:castagne|sesame:sesamo|oil:olio|olive oil:olio d'oliva,olio extravergine d'oliva,olio di oliva,olio evo|vinegar:aceto|mustard:senape|mayonnaise:maionese|salt:sale|stock:brodo|wine:vino|beer:birra|basil:basilico|parsley:prezzemolo|coriander:coriandolo|mint:menta|dill:aneto|chives:erba cipollina|thyme:timo|rosemary:rosmarino|sage:salvia|tarragon:dragoncello|bay leaf:alloro|cumin:cumino|turmeric:curcuma|saffron:zafferano|nutmeg:noce moscata|clove:chiodi di garofano`;
// Where each food stands in the shop. Its picture comes after ">", for the foods up to the next one.
const SHELVES = {
  "Fruit and vegetables": "asparagus,tomato,cucumber,potato,sweet potato,onion,spring onion,shallot,garlic,carrot,aubergine,courgette,pumpkin,bell pepper,spinach,chard,kale,cabbage,red cabbage,savoy cabbage,chinese cabbage,pak choi,brussels sprout,broccoli,cauliflower,romanesco,kohlrabi,leek,celery,celeriac,fennel,beetroot,radish,daikon,turnip,swede,parsnip,salsify,jerusalem artichoke,artichoke,avocado,lettuce,lamb's lettuce,rocket,watercress,endive,escarole,radicchio,okra,pea,snow pea,green bean,broad bean,sweetcorn,apple,pear,quince,banana,orange,mandarin,grapefruit,grape,strawberry,raspberry,blackberry,blueberry,redcurrant,blackcurrant,gooseberry,cherry,plum,peach,nectarine,apricot,fig,melon,watermelon,mango,pineapple,kiwi,pomegranate,persimmon,loquat,rhubarb,coconut,papaya,passion fruit,horseradish,nagaimo,samphire,vegetable,fruit >🫚 ginger >🌶️ chilli,jalapeno >🍄 mushroom,chanterelle,porcini,oyster mushroom,shiitake,morel,milk caps,chestnut mushroom,king oyster mushroom,enoki >🫛 edamame >🌱 bean sprout >🍋 lemon,lime,lemon juice,lime juice,lemon zest >🌿 basil,parsley,coriander,mint,dill,chives,thyme,rosemary,sage,tarragon,lemongrass,garlic chives,wild garlic,shiso,marjoram,chervil,herbs",
  "Meat and fish": "beef,veal,lamb,rabbit,mince,meatball,meat,liver,steak,venison,sausage,chorizo,butifarra >🥓 pork,bacon,ham,pancetta,prosciutto >🍗 chicken,turkey,duck >🐟 fish,salmon,tuna,cod,hake,trout,sardine,anchovy,mackerel,sea bass,halibut,caviar >🦐 prawn,mussel,clam,scallop,squid,octopus,crab,seafood,oyster,lobster",
  "Tofu, eggs and dairy": "egg,egg yolk,egg white,quark,tempeh,seitan >🥛 milk,cream,yoghurt,soy milk,almond milk,oat milk,rice milk,soy cream,oat cream,buttermilk,condensed milk,evaporated milk >🧀 cheese,goat cheese,parmesan,cottage cheese,ricotta,mozzarella,feta,gorgonzola,mascarpone,pecorino,gruyere,cream cheese >🧈 butter,ghee,margarine,lard >🥡 tofu",
  "Bread": "bread,bun,corn tortilla",
  "Rice, pasta and flour": "rice,quinoa,polenta,couscous,bulgur,buckwheat,rice paper,rice cake,semolina,gelatine,puff pastry,filo,shortcrust,dough,yeast,breadcrumbs,tenkasu >🍝 pasta,lasagne >🍜 noodle,rice noodle,egg noodle,dumpling >🌾 flour,cornstarch,potato starch,rice flour,chickpea flour,oats,pearl barley,spelt >🫘 bean,white bean,kidney bean,chickpea,lentil,butter beans >🫙 sugar,brown sugar,baking powder,baking soda,cream of tartar >🍫 chocolate,cocoa,cocoa butter",
  "Oils, sauces and tins": "tahini,mustard,mayonnaise,caper,gherkin,pesto,hummus,fish sauce,oyster sauce,black bean sauce,worcestershire sauce,hoisin,teriyaki,peanut sauce,ketchup,kecap manis,wasabi,tamarind,oil,coconut oil,vegetable oil,sesame oil,truffle oil,sauce >🥫 tomato sauce,tinned tomatoes,sun-dried tomato >🫙 tomato paste,curry paste,shrimp paste,soy bean paste,miso,miso paste,kimchi,jam,molasses >🌶️ chilli oil,hot sauce,harissa >🥜 peanut butter,almond butter,peanut oil >🥥 coconut milk,coconut cream >🫒 olive,olive oil >🍯 honey,maple syrup,agave syrup >🍶 soy sauce,tamari,vinegar,rice vinegar,rice wine,wine vinegar,cider vinegar,sherry vinegar,balsamic vinegar,mirin,ponzu >🍲 stock,chicken stock,beef stock,fish stock,vegetable stock,dashi",
  "Spices and seeds": "pepper,paprika,salt,garlic powder,onion powder,garlic salt,celery salt,celery seed,ground ginger,fennel seed,coriander seed,cumin seed,cumin,mustard seed,turmeric,saffron,nutmeg,clove,cinnamon,vanilla,star anise,five-spice,sichuan pepper,white pepper,cardamom,allspice,curry,curry powder,sesame,sesame seed,pumpkin seed,sunflower seed,seed,chia,flaxseed,raisin,prune,date,kombu,seaweed,nutritional yeast >🌶️ cayenne >🌿 oregano,bay leaf >🥜 nut,walnut,almond,hazelnut,peanut,cashew,pistachio,pine nut,pecan,macadamia,almond flour >🌰 chestnut >🍄 dried shiitake >🦐 dried shrimp >🐟 bonito flakes",
  "Drinks": "wine,water,ice,soda,orange juice,juice,coffee,tea >🍺 beer >🥃 sake",
};
// What isn't only a plant. The rest is.
const NATURE = {
  meat: "beef,veal,lamb,rabbit,mince,meatball,meat,liver,steak,venison,sausage,chorizo,butifarra,pork,bacon,ham,pancetta,prosciutto,chicken,turkey,duck,lard,gelatine,chicken stock,beef stock",
  fish: "fish,salmon,tuna,cod,hake,trout,sardine,anchovy,mackerel,sea bass,halibut,caviar,prawn,mussel,clam,scallop,squid,octopus,crab,seafood,oyster,lobster,fish sauce,oyster sauce,shrimp paste,dried shrimp,bonito flakes,dashi,fish stock,worcestershire sauce,ponzu,kimchi",
  egg: "egg,egg yolk,egg white,egg noodle,mayonnaise",
  milk: "milk,cream,yoghurt,quark,buttermilk,condensed milk,evaporated milk,cheese,goat cheese,parmesan,cottage cheese,ricotta,mozzarella,feta,gorgonzola,mascarpone,pecorino,gruyere,cream cheese,butter,ghee,pesto",
  honey: "honey",
};
const { whatIs, inEnglish, foodsIn, restOf } = (() => {
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), foods = new Map(), at = new Map(), nature = new Map();
  for (const [aisle, all] of Object.entries(SHELVES)) { let emoji = ""; for (const part of all.split(">")) { const m = part.match(/^(\p{Extended_Pictographic}\uFE0F?) /u); if (m) emoji = m[1]; for (const f of part.slice(m ? m[0].length : 0).split(",")) at.set(f.trim(), { aisle, emoji }); } }
  for (const [k, all] of Object.entries(NATURE)) for (const f of all.split(",")) nature.set(f, k);
  const add = (line) => { const langs = line.split("|").map((l) => l.split(",").map((w) => w.trim()).filter(Boolean)), en = langs[0][0].replace(/^[?=]/, ""); if (!at.has(en)) return; const f = foods.get(en) || foods.set(en, langs.map(() => [])).get(en); langs.forEach((l, n) => (f[n] ??= []).push(...l)); };
  FOOD_WORDS.trim().split("\n").forEach(add); MORE_FOODS.trim().split("\n").forEach(add);
  for (const x of ITALIAN.split("|")) { const [en, words] = x.split(":"); (foods.get(en) || [])[4] = [...(foods.get(en)?.[4] || []), ...words.split(",")]; }
  const END = ["(?:s|es)?", "(?:s|x)?", "(?:s|es)?", "(?:n|en|e|r|er|nen|s)?", ""], INSIDE = /e?s$/;
  const words = [...foods].flatMap(([en, langs]) => langs.flatMap((l, lang) => (l || []).filter((w) => w[0] !== "?").map((w, n) => { const t = lettersOf(w.replace(/^=/, "")); return { en, lang, main: !n, re: `(?<![a-z0-9])${esc(t).replace(/ /g, "[ -]+")}${t.length > 2 ? END[lang] : ""}(?![a-z0-9])`, long: lang === 3 && w[0] !== "=" && t.length > 4 ? `${esc(t)}(?:${END[3]})(?![a-z])` : "" }; })));
  for (const w of words) { w.re = new RegExp(w.re, "g"); if (w.long) w.long = new RegExp(w.long, "g"); }
  const seen = new Map();
  function spots(text) { // every food in the text that isn't part of a longer name
    if (seen.has(text)) return seen.get(text); const all = [];
    for (const w of words) for (const re of [w.re, w.long]) if (re) { re.lastIndex = 0; for (let m; (m = re.exec(text)); ) all.push({ en: w.en, lang: w.lang, main: w.main, from: m.index, to: m.index + m[0].length }); }
    const best = all.filter((a) => !all.some((b) => b !== a && b.from <= a.from && b.to >= a.to && b.to - b.from > a.to - a.from)).sort((a, b) => a.from - b.from || a.lang - b.lang), out = [];
    for (const s of best) if (!out.length || s.from >= out.at(-1).to) out.push(s);
    if (seen.size > 3000) seen.clear(); seen.set(text, out); return out;
  }
  // "Chicken with rice" is chicken and "tomates en aceite" are tomatoes: what follows such a word doesn't say what it is.
  const LINK = /\s(?:in|with|for|from|of|packed|en|con|sin|para|avec|sans|pour|dans|a la|al|au|aux|mit|ohne|fur|aus|senza|per|alla?|allo)\s/;
  function whatIs(name) {
    const text = lettersOf(bareName(name)), first = text.split(/,| or | o | ou | oder | oppure |\//)[0], every = spots(text), start = every.filter((s) => s.from < first.length), here = start.length ? start : every; if (!here.length) return null;
    const link = LINK.exec(text), near = link && here.some((s) => s.to <= link.index) ? here.filter((s) => s.from < link.index) : here;
    const latin = near.every((s) => s.lang === 1 || s.lang === 2 || s.lang === 4), s = latin ? near[0] : near.at(-1), rest = (text.slice(0, s.from) + text.slice(s.to)).trim();
    return { en: s.en, ...at.get(s.en), nature: nature.get(s.en) || "", rest, alone: !rest, main: s.main, all: spots(text).map((x) => x.en) };
  }
  // The same words with the foods in English, for rules that are written in English.
  const inEnglish = (name, whole) => { const text = lettersOf(whole ? name : bareName(name)); let out = "", n = 0; for (const s of spots(text)) { out += text.slice(n, s.from) + (s.lang ? s.en : text.slice(s.from, s.to)); n = s.to; } return out + text.slice(n); };
  // Every food in a text as it was written, brackets and all: { en, nature, aisle }.
  const foodsIn = (text) => spots(lettersOf(text)).map((s) => ({ en: s.en, nature: nature.get(s.en) || "", ...at.get(s.en) }));
  // The text without the foods that were read, for what is left to go by.
  const restOf = (text) => { const t = lettersOf(text); let out = "", n = 0; for (const s of spots(t)) { out += `${t.slice(n, s.from)}+`; n = s.to; } return out + t.slice(n); };
  return { whatIs, inEnglish, foodsIn, restOf };
})();
const PLANT_MADE = /\b(?:vegan|vegetarian|veggie|plant[- ]based) [^,;]+|[^,;]+ (?:vegane?s?|vegetale?s?|vegetarian[ao]s?|vegetariennes?|vegetariens?)\b|\b(?:mushroom oyster sauce|kombu dashi|soy cooking cream)\b/g;
// What a text holds that isn't a plant: "meat", "fish", "egg", "milk" or "honey". Foods that were read decide; other words go by the lists.
const naturesOf = (text) => { const t = lettersOf(text).replace(PLANT_MADE, "plants").replace(PLANTY, "plants"), rest = restOf(t), out = new Set(foodsIn(t).map((f) => f.nature).filter(Boolean)); if (ANIMAL.test(rest)) out.add("meat"); if (DAIRY.test(rest)) out.add("milk"); return out; };
// The search. A word finds what starts with it, never the middle of another word, and a food finds itself in every language: "pollo"
// is in a recipe with chicken thighs, not in one with chicken stock. Small words such as "en" or "with" only help with the order.
const { searchFor } = (() => {
  const FILLERS = new Set("a al alla allo and au aux avec con da dans das de del della delle der des di die do du e el en et for from fur il in la las le les lo los mit no o of ohne or os ou para per pour sans senza sin sur the to todo um un una und une uno with y zu".split(" "));
  const list = (t) => t.split(",");
  const FAMILY = { fish: list("salmon,tuna,cod,hake,trout,sardine,anchovy,mackerel,sea bass,halibut"), seafood: list("prawn,mussel,clam,scallop,squid,octopus,crab,oyster,lobster"), meat: list("beef,veal,lamb,rabbit,mince,meatball,steak,venison,sausage,chorizo,butifarra,pork,bacon,ham,pancetta,prosciutto,chicken,turkey,duck"),
    pork: list("bacon,ham,pancetta,prosciutto,chorizo"), sausage: ["chorizo", "butifarra"], cheese: list("goat cheese,parmesan,cottage cheese,ricotta,mozzarella,feta,gorgonzola,mascarpone,pecorino,gruyere,cream cheese"), mushroom: list("chanterelle,porcini,oyster mushroom,shiitake,morel,enoki,milk caps,chestnut mushroom"),
    pasta: ["lasagne"], noodle: ["rice noodle", "egg noodle"], bean: ["white bean", "kidney bean", "butter beans"], tomato: ["tinned tomatoes", "sun-dried tomato", "tomato sauce", "tomato paste"], coconut: ["coconut milk", "coconut cream"], cabbage: ["red cabbage", "savoy cabbage", "chinese cabbage"], egg: ["egg yolk", "egg white"], curry: ["curry powder", "curry paste"], miso: ["miso paste"], stock: ["chicken stock", "beef stock", "fish stock", "vegetable stock"], milk: ["buttermilk"], sesame: ["sesame seed"], onion: ["spring onion", "shallot"], oil: ["coconut oil", "vegetable oil", "sesame oil", "truffle oil"], sugar: ["brown sugar"] };
  // Kinds of recipe, for the tags: the tag, then what people call it.
  const KINDS = Object.entries({ Soup: "soup,soupe,potage,veloute,sopa,suppe,zuppa,minestra", Salad: "salad,salade,ensalada,salat,insalata", Dessert: "dessert,desserts,postre,postres,nachtisch,nachspeise,dolce,dolci", Starter: "starter,entree,entrante,vorspeise,antipasto", Side: "side,accompagnement,guarnicion,beilage,contorno", Drink: "drink,boisson,bebida,getrank,bevanda", Dinner: "dinner,diner,cena,abendessen", Lunch: "lunch,dejeuner,almuerzo,mittagessen,pranzo", Vegetarian: "vegetarian,vegetarien,vegetarienne,vegetariano,vegetariana,vegetarisch,veggie", Vegan: "vegan,vegane,vegano,vegana", Spring: "spring,printemps,primavera,fruhling", Summer: "summer,verano,sommer,estate", Autumn: "autumn,automne,otono,herbst,autunno", Winter: "winter,hiver,invierno,inverno", Easy: "easy,facile,facil,einfach", Spanish: "spanish,espagnol,espanol,espanola,spanisch", Asian: "asian,asiatique,asiatico,asiatica,asiatisch" }).map(([tag, w]) => [tag, list(w)]);
  const fold = (t) => lettersOf(t).replace(/æ/g, "ae"), split = (t) => fold(t).split(/[^a-z0-9]+/).filter(Boolean), names = new Map(), firsts = new Set(), end = /^(?:s|es|x|n|en|e|er)$/, same = (a, b) => a === b || a === `${b}s` || b === `${a}s` || (Math.min(a.length, b.length) > 3 && ((a.startsWith(b) && end.test(a.slice(b.length))) || (b.startsWith(a) && end.test(b.slice(a.length)))));
  const put = (en, w) => { const n = split(w).join(" "); if (n) (names.get(n) || names.set(n, new Set()).get(n)).add(en); };
  for (const line of `${FOOD_WORDS.trim()}\n${MORE_FOODS.trim()}`.split("\n")) { const all = line.split(/[|,]/).map((w) => w.trim().replace(/^[?=]/, "")).filter(Boolean); for (const w of all) put(all[0], w); }
  for (const x of ITALIAN.split("|")) { const [en, words] = x.split(":"); for (const w of words.split(",")) put(en, w); }
  for (const n of names.keys()) n.split(" ").forEach((w) => firsts.add(w)); for (const [, ws] of KINDS) ws.forEach((w) => firsts.add(w));
  const exact = (p) => { if (names.has(p)) return [...names.get(p)]; const near = [...names.keys()].filter((n) => same(n, p)); return near.flatMap((n) => [...names.get(n)]); };
  const wider = (foods) => new Set(foods.flatMap((f) => [f, ...(FAMILY[f] || [])]));
  // What a recipe can be found by, read once.
  const cards = new WeakMap(), cardOf = (r) => {
    const old = cards.get(r); if (old && old.title === r.title && old.list === r.ingredients && old.tags === r.tags && old.quiet === r.quiet) return old;
    const tagsFor = typeof recipeTags === "function" ? recipeTags : require("./logic.js").recipeTags, tags = Object.entries(tagsFor(r)).flatMap(([g, ts]) => (g === "ingredient" ? [] : ts)), all = split(r.title), c = { title: r.title, list: r.ingredients, tags: r.tags, quiet: r.quiet, words: all, line: ` ${all.join(" ")}`, foods: new Set(foodsIn(r.title).map((f) => f.en)), tagged: tags.map((t) => [t, split(t)]), rows: r.ingredients.map((i) => ({ name: i.name, foods: foodsIn(i.name).map((f) => f.en), words: split(restOf(i.name)), whole: split(i.name).join(" ") })) };
    cards.set(r, c); return c;
  };
  // One mistake in a longer word, for a word that nothing starts with.
  const slip = (a, b) => { // how far "a" is from the start of "b": 0, 1 or more
    let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = next; } return Math.min(...row);
  };
  const mend = (w, recipes) => {
    if (w.length < 4 || FILLERS.has(w) || [...firsts].some((x) => x.startsWith(w))) return w; const own = recipes.flatMap((r) => { const c = cardOf(r); return [...c.words, ...c.tagged.flatMap((t) => t[1]), ...c.rows.flatMap((i) => i.whole.split(" "))]; });
    if (own.some((x) => x.startsWith(w) || (w.length > 4 && x.includes(w)))) return w; const near = (all) => all.find((x) => x.length > 3 && x[0] === w[0] && slip(w, x) <= (w.length > 7 ? 2 : 1)); return near(own) || near([...firsts]) || w;
  };
  // Gives back what tells how well a recipe fits: null when it doesn't, or { at, by }, where a lower "at" is closer: under 10 it is
  // in the name, under 20 in a tag, and from there on in an ingredient, which "by" then names.
  function searchFor(query, recipes = []) {
    const typed = split(query).map((w) => mend(w, recipes)), units = [], full = ` ${typed.join(" ")}`;
    for (let i = 0; i < typed.length;) { let n = Math.min(4, typed.length - i); for (; n > 1; n--) if (exact(typed.slice(i, i + n).join(" ")).length) break; units.push(typed.slice(i, i + n)); i += n; }
    const real = units.filter((u) => u.length > 1 || (!FILLERS.has(u[0]) && u[0].length > 1)), wanted = (real.length ? real : units).map((words) => {
      const p = words.join(" "), known = exact(p), last = words === units.at(-1), foods = wider(known.length ? known : words.length === 1 && p.length > 2 ? [...names].filter(([n]) => !n.includes(" ") && n.startsWith(p)).flatMap(([, en]) => [...en]) : []);
      const kinds = KINDS.filter(([, ws]) => ws.some((w) => w === p || (p.length > 3 && w.startsWith(p)))).map(([t]) => t); return { words, p, known: known.length > 0, foods, kinds, last };
    });
    const one = (u, c) => {
      if (u.words.every((w) => c.words.some((x) => same(x, w)))) return { at: 0 };
      if (u.words.every((w) => c.words.some((x) => x.startsWith(w)))) return { at: 1 };
      if (u.foods.size && (u.known || u.p.length > 3) && [...c.foods].some((f) => u.foods.has(f))) return { at: 3 };
      if (!u.known && u.p.length > 4 && c.words.some((x) => x.includes(u.p))) return { at: 4 };
      const tag = c.tagged.find(([t, ws]) => u.kinds.includes(t) || u.words.every((w) => ws.some((x) => x.startsWith(w)))); if (tag) return { at: 10, by: tag[0] };
      if (!u.known && u.p.length < 3) return null; const start = ` ${u.p}`, row = c.rows.find((i) => i.foods.some((f) => u.foods.has(f)) || (u.known && ` ${i.whole}` === start) || (!u.known && ` ${u.words.length > 1 ? i.whole : i.words.join(" ")}`.includes(start)));
      return row ? { at: 20, by: row.name } : null;
    };
    const whole = typed.length > 2 && recipes.some((r) => cardOf(r).line.includes(full)); // most of a name, so that recipe is the one
    return (r) => {
      const c = cardOf(r); if (!typed.length) return { at: 0 }; let at = 0, by = "";
      for (const u of wanted) { const x = one(u, c); if (!x) return null; if (x.at >= at) { at = x.at; if (x.by) by = x.by; } }
      if (whole && at > 9) return null; if (at < 10 && typed.length > 1) at = c.line.includes(full) ? 0 : at + 1; else if (at < 10 && at && c.line.startsWith(full)) at = 0.5; return { at, by: at < 10 ? "" : by };
    };
  }
  return { searchFor };
})();
if (typeof module !== "undefined") { module.exports = { searchFor, asked, unitsOf, FOOD_WORDS, whatIs, inEnglish, foodsIn, naturesOf }; Object.assign(globalThis, { searchFor, whatIs, inEnglish, foodsIn, naturesOf }); }
