/**
 * storage.js
 * Small wrapper around localStorage. Values are stored as JSON under a
 * shared prefix, and every call is wrapped in try/catch so the app keeps
 * working when storage is full or disabled.
 */

const PREFIX = "travelPlanner:";

/**
 * Read a value from storage.
 * @param {string} key - Key without the app prefix.
 * @param {*} fallback - Returned when the key is missing or unreadable.
 * @returns {*} The parsed value or the fallback.
 */
export function getItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Save a value to storage.
 * @param {string} key - Key without the app prefix.
 * @param {*} value - Any JSON-serializable value.
 * @returns {boolean} True when the value was saved.
 */
export function setItem(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Remove a value from storage.
 * @param {string} key - Key without the app prefix.
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Nothing to do: storage is unavailable.
  }
}
