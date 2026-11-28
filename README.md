# Travel Planner

WDD330 final project. Explore countries and plan international trips.

- **APIs:** [REST Countries](https://restcountries.com/) and [Frankfurter](https://frankfurter.dev/)
- **Stack:** HTML, CSS, vanilla JavaScript (ES modules). No JS frameworks or libraries.

## Run locally

ES modules need a server, so open the folder with any static server (for example the VS Code Live Server extension or `python3 -m http.server`).

## Lint

```
npm install
npm run lint
```

## Structure

```
index.html
css/        styles.css, animations.css
js/
  main.js         entry point
  router.js       hash router
  storage.js      localStorage wrapper
  utils.js        debounce, number formatting
  api/            countriesApi.js (exchangeApi.js comes in Week 6)
  ui/             countryCard.js, search.js
```
