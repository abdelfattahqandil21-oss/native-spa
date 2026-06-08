# Native SPA

A single-page application built from scratch without React, Vue, or Angular — just vanilla TypeScript with Vite and Tailwind CSS.

## What is this?

It's a custom SPA with its own router, lazy-loaded pages, History API navigation, and a dark amber theme. No framework dependencies for the core architecture — only Vite for bundling and Tailwind for styling.

## Stack

- TypeScript
- Vite
- Tailwind CSS v4
- History API (`pushState` / `popstate`)
- Dynamic imports (`import()`)

## Theme

Dark mode with amber/gold accents, subtle glow effects, and glassmorphism.

## Pages

| Route   | Page       |
|---------|------------|
| `/`     | Home       |
| `/product` | Products (Angular, React, Vue) |
| `/cart` | Cart — shows the product you added |
| `/checkout` | Order confirmation |
| `*`     | 404        |

## Structure

```
src/
  main.ts              ← entry point
  app/appRoot.ts       ← app shell (nav + main)
  router/router.ts     ← custom router with lazy loading & loader
  navigation/          ← History API management
  pages/               ← each page in its own folder
    home/
    product/
    cart/
    checkout/
    404/
  data/                ← product data
```

Each page has:
- `.html` — template
- `.ts` — logic

Navigation works via `data-route` attributes on `<a>` tags. Add to Cart pushes state via `pushState` and navigates to `/cart`. Back/forward buttons work naturally through `popstate`.

## Usage

```bash
pnpm dev
pnpm build
```
