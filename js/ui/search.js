/**
 * search.js
 * Filtering logic for the country search box.
 */

/**
 * Keep countries whose name or capital contains the query.
 * @param {object[]} countries - Normalized countries.
 * @param {string} query - Text typed by the user.
 * @returns {object[]} Matching countries.
 */
export function filterCountries(countries, query) {
  const term = query.trim().toLowerCase();
  if (!term) return countries;

  return countries.filter(
    (country) =>
      country.name.toLowerCase().includes(term) ||
      country.capital.toLowerCase().includes(term)
  );
}
