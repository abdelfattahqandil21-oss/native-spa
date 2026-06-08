# Native SPA — API Documentation

## Table of Contents

1. [main.ts](#maints)
2. [router/router.ts](#routerrouterts)
3. [navigation/initnavigation.ts](#navigationinitnavigationts)
4. [app/appRoot.ts](#appapprootts)
5. [pages/](#pages)
   - [Home](#home)
   - [Product](#product)
   - [Cart](#cart)
   - [Checkout](#checkout)
   - [404](#404)
6. [data/product-data.ts](#dataproduct-datats)

---

## main.ts

**Role:** Application entry point. Bootstraps the entire SPA.

### `bootstrap()`

| Aspect   | Details |
|----------|---------|
| Purpose  | Renders the app shell, starts the router, and enables navigation |
| Params   | none |
| Returns  | `void` |
| Behavior | 1. Injects `AppRoot.render()` HTML into `#app`<br>2. Calls `handleRoute()` to render the initial route<br>3. Calls `initNavigation()` to attach click/popstate listeners |

```ts
function bootstrap(): void
```

Called immediately at the bottom of the file.

---

## router/router.ts

**Role:** Core routing system. Defines the `Page` contract, route map, and navigation handler.

### `interface Page`

| Method      | Signature                              | Purpose                              |
|-------------|----------------------------------------|--------------------------------------|
| `render()`  | `() => string`                         | Returns HTML string for the page     |
| `init()`    | `(signal?: AbortSignal) => void`       | Runs after render — attach events, populate data |
| `destroy()` | `() => void`                           | Cleanup before page is removed       |

```ts
interface Page {
  render(): string;
  init?(signal?: AbortSignal): void;
  destroy?(): void;
}
```

### `routes`

| Aspect   | Details |
|----------|---------|
| Type     | `Record<string, () => Promise<Page>>` |
| Purpose  | Maps URL paths to lazy-loaded page modules |
| Behavior | Each value is a function that calls `import()` and resolves to a `Page` object |

```ts
const routes: Record<string, () => Promise<Page>>
```

| Key         | Lazy import → exports       |
|-------------|-----------------------------|
| `"/"`       | `pages/home/home.js` → `HomePage` |
| `"/product"`| `pages/product/product.js` → `productPage` |
| `"/cart"`   | `pages/cart/cart.js` → `cartPage` |
| `"/checkout"`| `pages/checkout/checkout.js` → `checkoutPage` |
| `"/**"`     | `pages/404/404.js` → `NotFoundPage` (fallback) |

### `handleRoute()`

| Aspect   | Details |
|----------|---------|
| Purpose  | Navigate to the page matching `window.location.pathname` |
| Params   | none |
| Returns  | `Promise<void>` |
| Behavior | 1. Aborts previous page's `AbortController` (triggers cleanup)<br>2. Creates a new `AbortController`<br>3. Shows a CSS spinner in `#router-view`<br>4. Looks up route handler from `routes` (falls back to `/**`)<br>5. Awaits the dynamic `import()`<br>6. Sets `view.innerHTML = page.render()`<br>7. Calls `page.init(controller.signal)` |

**User story:** Every time the user clicks a link or presses back/forward, `handleRoute()` fires. The user sees a spinner while the page chunk loads, then the new page content appears.

---

## navigation/initnavigation.ts

**Role:** Manages the History API — intercepts link clicks, handles browser back/forward.

### `initNavigation()`

| Aspect   | Details |
|----------|---------|
| Purpose  | Sets up global click and popstate listeners |
| Params   | none |
| Returns  | `void` |
| Behavior | **Click listener:** Intercepts every click on `document`. If the target (or an ancestor) has `[data-route]`, it reads `href`, calls `pushStateHandle()`. Prevents default anchor navigation.<br><br>**Popstate listener:** On back/forward, calls `popStateHandle()` which runs `handleRoute()`. |

### `pushStateHandle(data, title, url)`

| Aspect   | Details |
|----------|---------|
| Purpose  | Push a new history entry and navigate |
| Params   | `data: any` — serializable state object (stored in `history.state`)<br>`title: string` — page title (currently unused by browsers)<br>`url: string` — new URL path |
| Returns  | `void` |
| Behavior | `window.history.pushState(data, title, url)` then `handleRoute()` |

**User story:** When a user clicks "Add to Cart" on the product page, `pushStateHandle({ productId: id }, "", "/cart")` is called. This adds a new entry to browser history and renders the cart page.

### `popStateHandle()`

| Aspect   | Details |
|----------|---------|
| Purpose  | Handle browser back/forward navigation |
| Params   | none |
| Returns  | `void` |
| Behavior | Simply calls `handleRoute()`, which reads the current URL from `window.location.pathname` and renders the matching page. |

**User story:** When the user presses the browser's back button, `popstate` fires → `popStateHandle()` → `handleRoute()` renders the previous route. The page module is already cached by the browser, so it loads instantly.

---

## app/appRoot.ts

**Role:** The app shell — nav bar and main content outlet.

### `AppRoot: Page`

| Method      | Behavior |
|-------------|----------|
| `render()`  | Returns the full HTML shell: a dark-themed div with a sticky nav (Home, Product, Cart, Checkout links using `data-route`) and a `<main id="router-view">` where page content is injected |
| `init()`    | Logs "App root initialized" |
| `destroy()` | Logs "App root destroyed" |

All navigation links use `data-route` so they are intercepted by `initNavigation()` instead of triggering a full page reload.

---

## pages/

Every page follows the `Page` interface. Each lives in its own folder with a `.html` template file imported via `?raw`.

### Home

`src/pages/home/home.ts` → `HomePage`

| Method      | Behavior |
|-------------|----------|
| `render()`  | Returns `<h1>Home</h1>` from template |
| `init()`    | Logs "Home page initialized" |
| `destroy()` | Logs "Home page destroyed" |

---

### Product

`src/pages/product/product.ts` → `productPage`

| Method      | Behavior |
|-------------|----------|
| `render()`  | Returns product grid HTML from template (3 static product cards) |
| `init()`    | Attaches a click delegation listener on `#router-view`. When a `[data-product-id]` button is clicked, calls `pushStateHandle({ productId: id }, "", "/cart")` to navigate to cart |
| `destroy()` | Removes the click listener and nulls the handler reference |

**User story:** The user sees 3 product cards (Angular, React, Vue). Clicking "Add to Cart" navigates to the cart page and passes the product ID through history state.

---

### Cart

`src/pages/cart/cart.ts` → `cartPage`

| Method      | Behavior |
|-------------|----------|
| `render()`  | Returns cart skeleton from template (heading, cart-content div, checkout + continue shopping buttons) |
| `init()`    | Reads `history.state.productId`. If a product ID exists, finds the matching product from `products` array and renders its details in `#cart-content`. If no product ID, shows "Your cart is empty." |
| `destroy()` | No-op |

**User story:** Arriving from product → cart, the user sees the product they added. They can click "Proceed to Checkout" (`/checkout`) or "Continue Shopping" (`/product`). Navigating directly to `/cart` shows an empty cart message.

---

### Checkout

`src/pages/checkout/checkout.ts` → `checkoutPage`

| Method      | Behavior |
|-------------|----------|
| `render()`  | Returns checkout confirmation from template ("Thank you for your order!" + "Back to Home" link) |
| `init()`    | No-op |
| `destroy()` | No-op |

---

### 404

`src/pages/404/404.ts` → `NotFoundPage`

| Method      | Behavior |
|-------------|----------|
| `render()`  | Returns 404 page from template (large "404" heading + "Page Not Found") |
| `init()`    | Logs "404 page initialized" |
| `destroy()` | Logs "404 page destroyed" |

---

## data/product-data.ts

**Role:** Static product data used by the product listing and cart.

### `interface Product`

```ts
interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
}
```

### `products: Product[]`

A static array of 3 products:

| id | name    | price | description |
|----|---------|-------|-------------|
| 1  | angular | 100   | zoneless change detection SPA framework |
| 2  | react   | 200   | component + JSX library |
| 3  | vue     | 300   | reactive component framework |

---

## Navigation Flow (End-to-End)

```
User clicks "Product" in nav
  → `[data-route]` click intercepted by `initNavigation`
  → `pushStateHandle({}, "", "/product")`
  → `history.pushState` + `handleRoute()`
  → spinner shows in #router-view
  → `import("./pages/product/product.js")` resolves
  → `productPage.render()` → product grid HTML
  → `productPage.init()` → attaches Add to Cart listener

User clicks "Add to Cart" on Angular
  → product page handler calls `pushStateHandle({ productId: "1" }, "", "/cart")`
  → `history.pushState` + `handleRoute()`
  → previous page's AbortController aborts → productPage.destroy() cleans listener
  → spinner shows
  → `import("./pages/cart/cart.js")` resolves
  → `cartPage.render()` → cart skeleton
  → `cartPage.init()` → reads history.state → renders Angular details

User clicks browser Back
  → `popstate` fires → `popStateHandle()` → `handleRoute()`
  → reads `/product` from URL
  → loads product page (already cached)
  → user sees product page again
```
