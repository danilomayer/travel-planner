/**
 * router.js
 * Minimal hash router. A link like #/trips shows the section with id
 * "view-trips" and hides the others.
 */

const DEFAULT_VIEW = "explore";

/**
 * Start listening for hash changes and show the current view.
 * @param {Function} onChange - Called with the view name after each change.
 */
export function initRouter(onChange) {
  function show() {
    const requested = location.hash.replace("#/", "") || DEFAULT_VIEW;
    const views = [...document.querySelectorAll(".view")];
    const name = views.some((v) => v.id === `view-${requested}`) ? requested : DEFAULT_VIEW;

    for (const view of views) {
      view.hidden = view.id !== `view-${name}`;
    }

    for (const link of document.querySelectorAll("[data-nav]")) {
      if (link.dataset.nav === name) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    }

    const heading = document.querySelector(`#view-${name} h1`);
    document.title = `${heading?.textContent ?? "Travel Planner"} | Travel Planner`;
    heading?.focus();

    onChange(name);
  }

  window.addEventListener("hashchange", show);
  show();
}
