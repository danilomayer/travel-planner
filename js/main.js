/**
 * main.js
 * Entry point: loads country data, wires up search and the router, and
 * renders the country grid and the My Trips list.
 */

import { fetchAllCountries } from "./api/countriesApi.js";
import { createCountryCard } from "./ui/countryCard.js";
import { filterCountries } from "./ui/search.js";
import { initRouter } from "./router.js";
import { getItem, setItem } from "./storage.js";
import { debounce } from "./utils.js";

const grid = document.querySelector("#country-grid");
const status = document.querySelector("#status");
const searchInput = document.querySelector("#search-input");
const tripsList = document.querySelector("#trips-list");
const tripsEmpty = document.querySelector("#trips-empty");

let countries = [];
const savedCodes = new Set(getItem("savedTrips", []));

/** Show a message in the live region (read aloud by screen readers). */
function setStatus(message, { loading = false } = {}) {
  status.textContent = "";
  if (loading) {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    status.append(spinner);
  }
  status.append(message);
}

/** Add or remove a country from My Trips, then redraw both lists. */
function toggleSaved(code) {
  if (savedCodes.has(code)) {
    savedCodes.delete(code);
  } else {
    savedCodes.add(code);
  }
  setItem("savedTrips", [...savedCodes]);
  renderExplore();
  renderTrips();
}

/** Fill a list element with cards for the given countries. */
function renderCards(target, list) {
  const cards = list.map((country) =>
    createCountryCard(country, {
      isSaved: savedCodes.has(country.code),
      onToggleSave: toggleSaved
    })
  );
  target.replaceChildren(...cards);
}

/** Redraw the Explore grid using the current search text. */
function renderExplore() {
  const results = filterCountries(countries, searchInput.value);
  renderCards(grid, results);
  setStatus(
    results.length === 0
      ? "No countries match your search. Try a different name."
      : `Showing ${results.length} ${results.length === 1 ? "country" : "countries"}.`
  );
}

/** Redraw the My Trips list. */
function renderTrips() {
  const saved = countries.filter((country) => savedCodes.has(country.code));
  tripsEmpty.hidden = saved.length > 0;
  renderCards(tripsList, saved);
}

/** Load data and draw the first screen. */
async function init() {
  initRouter(() => { });
  setStatus("Loading countries...", { loading: true });

  try {
    countries = await fetchAllCountries();
    renderExplore();
    renderTrips();
  } catch (error) {
    console.error(error);
    setStatus(error.message || "We could not load the countries. Refresh the page to try again.");
  }
}

searchInput.addEventListener("input", debounce(renderExplore, 250));
document.querySelector("#search-form").addEventListener("submit", (event) => event.preventDefault());

init();