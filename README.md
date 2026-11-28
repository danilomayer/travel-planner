# Travel Planner

WDD330 final project. Explore countries and plan international trips.

- **APIs:** [REST Countries](https://restcountries.com/) and [Frankfurter](https://frankfurter.dev/)
- **Stack:** HTML, CSS, vanilla JavaScript (ES modules). No JS frameworks or libraries.

## Setup: REST Countries API key

The old REST Countries v3.1 API was shut down. v5 needs a free API key:

1. Sign up at https://restcountries.com/sign-up and copy your key from the API Keys page.
2. Paste it into `js/config.js`.
3. On the API Keys page, add your allowed origins, for example `danilomayer.github.io` and `localhost` / `127.0.0.1` for local testing.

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
  config.js       API key
  router.js       hash router
  storage.js      localStorage wrapper
  utils.js        debounce, number formatting
  api/            countriesApi.js (exchangeApi.js comes in Week 6)
  ui/             countryCard.js, search.js
```