import { products } from "../../data/product-data";
import type { Page } from "../../router/router";
import template from "./cart.html?raw";

export const cartPage: Page = {
  render() {
    return template;
  },

  init() {
    const productId = history.state?.productId;
    const content = document.getElementById("cart-content");
    if (!content) return;

    if (productId) {
      const product = products.find((p) => p.id === Number(productId));
      if (product) {
        content.innerHTML = `
          <div class="bg-black/40 border border-amber-900/30 rounded-xl p-6 max-w-md">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-bold text-amber-400 uppercase">${product.name}</h2>
              <span class="text-amber-300 font-bold text-lg">$${product.price}</span>
            </div>
            <p class="text-amber-50/60 text-sm">${product.description}</p>
          </div>
        `;
      }
    } else {
      content.innerHTML = `<p class="text-amber-50/60">Your cart is empty.</p>`;
    }
  },

  destroy() {},
};
