/**
 * countriesApi.js
 * Fetches country data from the REST Countries v5 API and normalizes it so
 * the rest of the app never has to deal with missing or deeply nested fields.
 * Docs: https://restcountries.com/docs/countries
 */

import { REST_COUNTRIES_API_KEY } from "../config.js";
import { getItem, setItem } from "../storage.js";

const BASE_URL = "https://api.restcountries.com/countries/v5";
const PAGE_SIZE = 100; // Maximum page size on the free plan
const RESPONSE_FIELDS = [
  "names.common",
  "names.official",
  "codes.alpha_2",
  "codes.alpha_3",
  "capitals",
  "region",
  "population",
  "flag.url_svg",
  "flag.url_png",
  "flag.description",
  "currencies",
  "languages",
  "timezones"
].join(",");
const CACHE_KEY = "countries-v5";
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Turn the currencies field into a list of { code, name, symbol }.
 * The field can arrive as an object keyed by code or as an array.
 * @param {object|Array|undefined} raw - Currencies from the API.
 * @returns {object[]} Normalized currencies.
 */
function normalizeCurrencies(raw) {
  if (!raw) return [];

  const entries = Array.isArray(raw)
    ? raw.map((item) => [item.code ?? item.alpha_3 ?? "", item])
    : Object.entries(raw);

  return entries.map(([code, info]) => ({
    code: info?.code ?? code,
    name: typeof info === "string" ? info : info?.name ?? code,
    symbol: info?.symbol ?? ""
  }));
}

/**
 * Turn the languages field into a list of English language names.
 * @param {Array|object|undefined} raw - Languages from the API.
 * @returns {string[]} Language names.
 */
function normalizeLanguages(raw) {
  if (!raw) return [];
  const items = Array.isArray(raw) ? raw : Object.values(raw);

  return items
    .map((item) =>
      typeof item === "string"
        ? item
        : item?.name ?? item?.english_name ?? item?.english ?? item?.native ?? ""
    )
    .filter(Boolean);
}

/**
 * Convert one raw API record into the shape used by the app.
 * @param {object} raw - Country object from REST Countries v5.
 * @returns {object} Normalized country.
 */
export function normalizeCountry(raw) {
  const name = raw.names?.common ?? "Unknown";
  const alpha2 = raw.codes?.alpha_2?.toLowerCase();
  const capital =
    raw.capitals?.find((item) => item.attributes?.primary) ?? raw.capitals?.[0];

  return {
    code: raw.codes?.alpha_3 ?? name,
    name,
    officialName: raw.names?.official ?? "",
    capital: capital?.name ?? "No capital listed",
    region: raw.region || "Other",
    population: typeof raw.population === "number" ? raw.population : 0,
    flag:
      raw.flag?.url_svg ??
      raw.flag?.url_png ??
      (alpha2 ? `https://flags.restcountries.com/v5/w320/${alpha2}.png` : ""),
    flagAlt: raw.flag?.description || `Flag of ${name}`,
    currencies: normalizeCurrencies(raw.currencies),
    languages: normalizeLanguages(raw.languages),
    timezones: raw.timezones ?? []
  };
}

/**
 * Request one page of countries.
 * @param {number} offset - How many records to skip.
 * @returns {Promise<{objects: object[], more: boolean}>} The page.
 * @throws {Error} With a message that is safe to show to the user.
 */
async function fetchPage(offset) {
  const url = `${BASE_URL}?limit=${PAGE_SIZE}&offset=${offset}&response_fields=${RESPONSE_FIELDS}`;
  let response;

  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${REST_COUNTRIES_API_KEY}` }
    });
  } catch {
    // Browsers report blocked CORS requests as a generic network error.
    throw new Error(
      "We could not reach REST Countries. Check your internet connection and make sure this site's address is listed as an allowed origin for your API key."
    );
  }

  if (response.status === 401) {
    throw new Error("The REST Countries API key was rejected. Check the key in js/config.js.");
  }
  if (!response.ok) {
    throw new Error(`REST Countries returned an error (${response.status}). Try again later.`);
  }

  const json = await response.json();
  return {
    objects: json.data?.objects ?? [],
    more: Boolean(json.data?.meta?.more)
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

  if (REST_COUNTRIES_API_KEY === "PASTE_YOUR_API_KEY_HERE") {
    throw new Error("Add your REST Countries API key to js/config.js to load countries.");
  }

  const raw = [];
  let offset = 0;
  let more = true;

  // The free plan returns at most 100 countries per request, so page through.
  while (more) {
    const page = await fetchPage(offset);
    raw.push(...page.objects);
    more = page.more && page.objects.length > 0;
    offset += PAGE_SIZE;
  }

  const data = raw
    .map(normalizeCountry)
    .sort((a, b) => a.name.localeCompare(b.name));

  setItem(CACHE_KEY, { savedAt: Date.now(), data });
  return data;
}