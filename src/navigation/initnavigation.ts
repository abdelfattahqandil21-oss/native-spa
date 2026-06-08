import { handleRoute } from "../router/router";
/**
 * Initializes the navigation system
 * Sets up click and popstate event listeners
 * @returns {void}
 * @description This function sets up the navigation system by adding event listeners to the document
 */
export function initNavigation() : void {
  /**
   * @description Handles click events on links with data-route attribute
   * @param {Event} event - The click event
   * @returns {void}
   */
  addEventListener("click", (event: Event) => {
    event.preventDefault();
    const link = (event.target as HTMLElement)?.closest("[data-route]");
    if (link) {
      const href = link.getAttribute("href");
      if (href) {
        pushStateHandle({}, "", href);
      }
    }
  });
  
  /**
   * @description Handles popstate events (back/forward buttons)
   * @returns {void}
   * @description This function calls handleRoute to update the UI
   */
  addEventListener("popstate", () => {
    popStateHandle();
  });
}
/**
 * @description Pushes a new state to the history
 * @param {any} data - The data to push
 * @param {string} title - The title of the page
 * @param {string} url - The URL of the page
 * @returns {void}
 * @description This function pushes a new state to the history and calls handleRoute to update the UI
 */
export function pushStateHandle(data: any , title: string, url: string) : void {
  window.history.pushState(data, title, url);
  handleRoute();
}
/**
 * @description Handles popstate events (back/forward buttons)
 * @returns {void}
 * @description This function calls handleRoute to update the UI
 */
export function popStateHandle() : void {
  handleRoute();
}


