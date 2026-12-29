# Cook Book

A cook book to keep recipes, plan the week and write the shopping list. Plain HTML, CSS and JavaScript, with no build step.

## Put it online

In Vercel, import this repository, keep the settings as they are, and deploy. Every push to `main` then updates the site.

- `index.html`, `app.js` and the other files at the root are served as they are.
- `api/import.js` is a function that opens a recipe page and returns only the recipe.
- `api/photo.js` fetches the photo of a recipe from its site, so that it can be in the picture people share.
- `api/page.js` reads handwritten recipes from photos. Printed pages are read on the device and are not sent.
- `vendor/ocr` reads recipes from pictures on the visitor's own device (Tesseract.js, Apache 2.0).
- `vercel.json` holds the time limit of the function and the caching and security headers.

## Accounts, friends and homes

Everyone has an account in a free Supabase project (`cloud.js`, `supabase/schema.sql`). Friends see each other's recipes, and join with one link for everyone or an invitation of their own. People who cook together
share a home: one set of recipes and cook books, one week and one shopping list (`home.js`).

## Recipes from a video, and translation

`api/video.js`, `api/page.js` and `api/translate.js` use the free plan of [Groq](https://console.groq.com). Make a key there and add it to
the Vercel project as `GROQ_API_KEY` (Settings, Environment Variables), then deploy again. Don't add a payment card to that
account: without one it can't charge anything. The free plan allows about 100 requests a day for each model, shared by
everyone who uses the app, and the app says so when the day is used up.
Without the key, `api/ready.js` says so and the app doesn't offer video, handwriting or translation.

## Pictures in the onboarding

From Wikimedia Commons, cropped. CC BY asks for a credit, so the small print under the seasonal calendar names them (`PHOTOS` in `app.js`).

- `assets/hello-pumpkin-soup.jpg`: Cala, CC0, https://commons.wikimedia.org/wiki/File:Autumn_Soup_(Unsplash).jpg
- `assets/hello-okonomiyaki.jpg`: ノボホショコロトソ, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Okonomiyaki_in_Hiroshima_02.jpg
- `assets/hello-yaki-udon.jpg`: jetalone, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Yaki_udon_by_jetalone_in_Tsukishima,_Tokyo.jpg
- `assets/hello-agedashi-tofu.jpg`: dbdbrobot, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Agedashi_dofu_by_dbdbrobot_in_Boston.jpg
- `assets/hello-udon.jpg`: Alexander Klink, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Tokyo_Udon_Noodles_With_Egg.jpg
- `assets/hello-okonomiyaki-cut.jpg`: Sig., CC BY 2.0, https://commons.wikimedia.org/wiki/File:Okonomiyaki_004.jpg
- `assets/hello-teppan.jpg`: OiMax, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Modern_yaki,_okonomiyaki_and_rice_by_OiMax_in_Tokyo.jpg
- `assets/hello-beer.jpg`: tsc_traveler, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Okonomiyaki_and_beer_by_tsc_traveler_in_Osaka.jpg
- `assets/hello-counter.jpg`: sergejf, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Okonomiyaki_at_Zoo_in_Kawaguchiko.jpg
