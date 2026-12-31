// Recipes that friends keep in their own cookbook. Everything on screen asks friendsOf(), so the server only has to
// fill "theirs" (person id to their recipes) once there are accounts. Until then there is one example friend, who is
// never written to anyone's saved data and can be removed.
const theirs = {};
// Everybody has an avatar: their own, and until they have joined one that is always the same for them. A new account starts with any of them.
const FACES = ["tall", "round", "side", "small"].flatMap((s) => ["purple", "violet", "orange", "lime", "green", "rose", "brown", "black"].map((c) => `${s}-${c}`)), anyFace = () => FACES[Math.floor(Math.random() * FACES.length)];
const faceOf = (p) => (FACES.includes(p.face) || p.face === "rainbow" ? p.face : FACES[[...(p.mail || p.uid || p.name || "")].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % FACES.length]);
const EXAMPLE = {
  id: "example", name: "Camila", colour: "#ffbc93", face: "round-orange", example: true,
  shelf: { books: [{ id: "sundays", name: "Slow Sundays", recipes: ["rosbif", "roast-carrots"] }], favs: ["lentil-soup"], friends: [{ name: "Nico", face: "side-lime" }, { name: "Inés", face: "small-violet" }], more: [] },
  recipes: [
    rec({ stars: 5, said: [{ id: "a", text: "Take it out at 52 °C if you like it pink", step: null, at: null }, { id: "b", text: "Don't move it for 3 minutes a side", step: 2, at: null }], id: "rosbif", title: "Rosbif with mustard potatoes", main: "Beef", intro: "Pink in the middle, with potatoes roasted in the same tin.", serves: 6, prep: 20, cook: 50,
      tags: { occasion: ["Dinner with friends"], theme: ["Comfort"], diet: [], level: ["Medium"], dish: ["Main"] },
      ingredients: [ing(1.2, "kg", "beef topside", "tied", "Beef"), ing(1, "kg", "small potatoes", "halved", "Potato"), ing(2, "tbsp", "grainy mustard"), ing(3, "tbsp", "olive oil"), ing(6, "cloves", "garlic", "unpeeled"), ing(4, "sprigs", "thyme"), ing(200, "ml", "beef stock"), ing(null, "", "salt and black pepper")],
      steps: ["Take the beef out of the fridge an hour before and salt it all over. Heat the oven to 220 °C.", "Toss the potatoes and garlic with half the oil and half the mustard, and spread them in a roasting tin.", "Brown the beef on every side in a hot pan with the rest of the oil. Brush it with the rest of the mustard, add pepper and the thyme, and set it on the potatoes.", "Roast for 15 minutes, turn the oven down to 180 °C and roast for about 25 minutes more, until the centre reaches 52 °C for pink.", "Rest the beef under foil for 15 minutes and leave the potatoes in the oven. Simmer the stock in the pan, then slice thinly and serve."] }),
    rec({ stars: 4, said: [{ id: "c", text: "A spoon of harissa on top", step: 2, at: null }], id: "lentil-soup", title: "Lentil soup with lemon", main: "Lentils", intro: "For a weeknight when the fridge is empty.", serves: 4, prep: 10, cook: 30,
      tags: { occasion: ["Weeknight"], theme: ["Mezze"], diet: ["Vegetarian", "Vegan"], level: ["Easy"], dish: ["Soup"] },
      ingredients: [ing(300, "g", "red lentils", "rinsed", "Lentils"), ing(1, "", "onion", "chopped"), ing(2, "", "carrots", "diced"), ing(2, "cloves", "garlic", "sliced"), ing(2, "tsp", "ground cumin"), ing(1.2, "l", "vegetable stock"), ing(1, "", "lemon"), ing(2, "tbsp", "olive oil")],
      steps: ["Soften the onion and carrots in the oil for 8 minutes. Add the garlic and cumin for one more minute.", "Add the lentils and stock and simmer for 20 minutes, until everything is soft.", "Blend half of it, stir it back in and season with lemon juice and salt."] }),
    rec({ id: "roast-carrots", title: "Roast carrots with yogurt", main: "Carrots", intro: "Good warm or cold.", serves: 4, prep: 10, cook: 35,
      tags: { occasion: ["Brunch"], theme: ["Mezze"], diet: ["Vegetarian"], level: ["Easy"], dish: ["Side"] },
      ingredients: [ing(800, "g", "carrots", "halved lengthways"), ing(2, "tbsp", "olive oil"), ing(1, "tbsp", "honey"), ing(200, "g", "Greek yogurt"), ing(1, "tsp", "cumin seeds"), ing(30, "g", "pistachios", "chopped")],
      steps: ["Heat the oven to 200 °C. Toss the carrots with the oil, honey, cumin and salt.", "Roast for 35 minutes, turning once, until the edges are dark.", "Spread the yogurt on a plate, pile the carrots on top and finish with the pistachios."] }),
  ],
};
// Everybody you added except who you live with, whose recipes are among your own, and the example until it is removed: [{ id, name, colour, example, recipes }].
const friendsOf = (state) => [...Object.entries(peopleOf(state)).filter(([, p]) => !mateIn(p.uid)).map(([id, p]) => ({ id, ...p, recipes: theirs[id] || [] })), ...(state.app.settings?.example === false ? [] : [EXAMPLE])];
// What friends sent me, for my home page: [{ id, from, kind, item, note, at, r }]. "r" is the recipe, and "closed" stays true once it was put away.
let handed = [];
// What else is on a friend's cook page: their cookbooks, favourites and friends. It is read when somebody opens it. "more" has recipes in there that they got from others.
const shelved = {}, onShelf = (p) => (p.example ? EXAMPLE.shelf : shelved[p.uid]), allOf = (f) => { const l = [...f.recipes, ...(onShelf(f)?.more || [])]; return [...l, ...handed.filter((x) => x.r && x.from === f.id && !l.some((r) => r.id === x.r.id)).map((x) => x.r)]; };
// A recipe that somebody opened with a link: { id, name, face, link, recipes: [it] }, by that id. It doesn't make them friends.
const passed = {};
const friendRecipe = (state, id) => { const at = id.indexOf("."), by = (f) => { const r = f && allOf(f).find((x) => x.id === id.slice(at + 1)); return r ? { f, r } : null; }; return by(passed[id.slice(0, at)]) || by(visitors[id.slice(0, at)]) || by(friendsOf(state).find((x) => x.id === id.slice(0, at))); }; // what is in a shared cookbook is the newest
// A recipe in a shared cookbook that is neither mine nor from my home.
const guestRecipe = (id) => { for (const f of Object.values(visitors)) { const r = f.recipes.find((x) => x.id === id); if (r) return { f, r }; } return null; };
const findTheirs = (state, query, filters) => friendsOf(state).flatMap((f) => findRecipes(f.recipes, query, filters).map((r) => ({ f, r })));
// A friend's recipe that was added is a recipe of your own from then on. "by" remembers whose it was.
const myCopy = (state, f, r) => Object.keys(state.user).find((id) => { const u = state.user[id]; return u.made && !u.binned && u.by?.person === f.id && u.by.recipe === r.id; });
const copyOf = (f, r, at) => ({ made: true, got: true, at, edit: formOf(r), tags: r.tags, ...(r.quiet ? { hints: true } : {}), ...(r.image ? { image: r.image } : {}), by: { person: f.id, recipe: r.id, name: f.name, colour: f.colour } });
