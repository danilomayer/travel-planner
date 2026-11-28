/**
 * countriesApi.js
 * Fetches country data from the REST Countries API and normalizes it so the
 * rest of the app never has to deal with missing or deeply nested fields.
 * Docs: https://restcountries.com/
 */

import { getItem, setItem } from "../storage.js";

const BASE_URL = "https://restcountries.com/v3.1";
const FIELDS = "cca3,name,capital,region,population,flags,currencies,languages,timezones";
const CACHE_KEY = "countries";
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Convert one raw API record into the shape used by the app.
 * @param {object} raw - Country object from REST Countries.
 * @returns {object} Normalized country.
 */
function normalizeCountry(raw) {
  return {
    code: raw.cca3,
    name: raw.name?.common ?? "Unknown",
    officialName: raw.name?.official ?? "",
    capital: raw.capital?.[0] ?? "No capital listed",
    region: raw.region || "Other",
    population: raw.population ?? 0,
    flag: raw.flags?.svg ?? raw.flags?.png ?? "",
    flagAlt: raw.flags?.alt || `Flag of ${raw.name?.common ?? "this country"}`,
    currencies: Object.entries(raw.currencies ?? {}).map(([code, info]) => ({
      code,
      name: info.name,
      symbol: info.symbol ?? ""
    })),
    languages: Object.values(raw.languages ?? {}),
    timezones: raw.timezones ?? []
  };
}

/**
 * Load every country, using a 24-hour cache to limit API requests.
 * @returns {Promise<object[]>} Countries sorted by name.
 * @throws {Error} When the request fails and no cached data exists.
 */
export async function fetchAllCountries() {
  const cached = getItem(CACHE_KEY);
  if (cached && Date.now() - cached.savedAt < CACHE_MAX_AGE_MS) {
    return cached.data;
  }

  const response = await fetch(`${BASE_URL}/all?fields=${FIELDS}`);
  if (!response.ok) {
    throw new Error(`REST Countries request failed (${response.status})`);
  }

  const raw = await response.json();
  const data = raw
    .map(normalizeCountry)
    .sort((a, b) => a.name.localeCompare(b.name));

  setItem(CACHE_KEY, { savedAt: Date.now(), data });
  return data;
}
