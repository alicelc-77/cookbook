# Cook Book

A cook book to keep recipes, plan the week and write the shopping list. Plain HTML, CSS and JavaScript, with no build step.

## Put it online

In Vercel, import this repository, keep the settings as they are, and deploy. Every push to `main` then updates the site.

- `index.html`, `app.js` and the other files at the root are served as they are.
- `api/import.js` is a function that opens a recipe page and returns only the recipe.
- `vendor/ocr` reads recipes from pictures on the visitor's own device (Tesseract.js, Apache 2.0).
- `vercel.json` holds the time limit of the function and the caching and security headers.

## Not built yet

Recipes, notes and plans are saved in the visitor's browser (`store.js`). Accounts, an online database and friends come next.
