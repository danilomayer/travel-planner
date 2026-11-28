/**
 * utils.js
 * Small helpers shared across modules.
 */

/**
 * Delay a function until the user stops triggering it.
 * @param {Function} fn - Function to call.
 * @param {number} wait - Milliseconds to wait.
 * @returns {Function} The debounced function.
 */
export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/**
 * Format a number using the visitor's locale (for example 1,234,567).
 * @param {number} value - Number to format.
 * @returns {string} Formatted number.
 */
export function formatNumber(value) {
  return new Intl.NumberFormat().format(value);
}
