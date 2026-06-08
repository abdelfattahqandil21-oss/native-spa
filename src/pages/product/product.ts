import type { Page } from "../../router/router";
import { pushStateHandle } from "../../navigation/initnavigation";
import template from "./product.html?raw";

let handler: ((e: Event) => void) | null = null;

export const productPage: Page = {
  render() {
    return template;
  },

  init() {
    const view = document.getElementById("router-view")!;

    handler = (event: Event) => {
      const btn = (event.target as HTMLElement).closest("[data-product-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-product-id");
      pushStateHandle({ productId: id }, "", "/cart");
    };

    view.addEventListener("click", handler);
  },

  destroy() {
    const view = document.getElementById("router-view")!;
    if (handler) {
      view.removeEventListener("click", handler);
    }
    handler = null;
  },
};
