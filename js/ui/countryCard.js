/**
 * countryCard.js
 * Builds the markup for a country card. Elements are created with the DOM
 * API and textContent (not innerHTML) so API data can never inject markup.
 */

import { formatNumber } from "../utils.js";

/**
 * Create a country card.
 * @param {object} country - Normalized country.
 * @param {object} options
 * @param {boolean} options.isSaved - Whether the country is in My Trips.
 * @param {Function} options.onToggleSave - Called with the country code.
 * @returns {HTMLLIElement} The card element.
 */
export function createCountryCard(country, { isSaved, onToggleSave }) {
  const card = document.createElement("li");
  card.className = "country-card";

  const flag = document.createElement("img");
  flag.src = country.flag;
  flag.alt = country.flagAlt;
  flag.loading = "lazy";
  flag.width = 320;
  flag.height = 144;

  const body = document.createElement("div");
  body.className = "country-card__body";

  const title = document.createElement("h2");
  title.textContent = country.name;

  const capital = document.createElement("p");
  capital.textContent = `Capital: ${country.capital}`;

  const region = document.createElement("p");
  region.textContent = `Region: ${country.region}`;

  const population = document.createElement("p");
  population.textContent = `Population: ${formatNumber(country.population)}`;

  body.append(title, capital, region, population);

  const actions = document.createElement("div");
  actions.className = "country-card__actions";

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "save-btn";
  saveButton.setAttribute("aria-pressed", String(isSaved));
  saveButton.textContent = isSaved ? "Saved" : "Save trip";
  saveButton.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${country.name}`);
  saveButton.addEventListener("click", () => onToggleSave(country.code));

  actions.append(saveButton);
  card.append(flag, body, actions);
  return card;
}
