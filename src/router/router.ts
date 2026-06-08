
export interface Page {
  render(): string;
  init?(signal?: AbortSignal): void;
  destroy?(): void;
  [key: string]: any;
}
export const routes: Record<string, () => Promise<Page>> = {
  "/": () => import("../pages/home/home.js").then(m => m.HomePage),
  "/checkout": () => import("../pages/checkout/checkout.js").then(m => m.checkoutPage),
  "/product": () => import("../pages/product/product.js").then(m => m.productPage),
  "/cart": () => import("../pages/cart/cart.js").then(m => m.cartPage),
  "/**": () => import("../pages/404/404.js").then(m => m.NotFoundPage),
};
let currentController: AbortController | null = null;

export async function handleRoute() {
  const path = window.location.pathname;
  const view = document.getElementById("router-view")!;

  currentController?.abort();
  currentController = new AbortController();

  view.innerHTML = `
    <div class="flex items-center justify-center min-h-[40vh]">
      <div class="w-10 h-10 border-4 border-amber-400/20 border-t-amber-400 rounded-full animate-spin"></div>
    </div>
  `;

  const routeHandler = routes[path] ?? routes["/**"];
  const page = await routeHandler();

  view.innerHTML = page.render();
  page.init?.(currentController.signal);
}