# NOXERA

NOXERA is a Persian-first, bilingual electronics storefront built as a static React application. Its visual identity uses dark graphite surfaces, restrained titanium accents, original product photography and an editorial approach to shopping.

## Stack

- React 19, TypeScript and Vite 6
- Tailwind CSS for project design tokens and utility support, with a small custom CSS design system
- React Router `HashRouter` for static hosting and GitHub Pages deep links
- GSAP + ScrollTrigger for the homepage product story
- Motion for route transitions, menus and component reveals
- Native browser scrolling on every device; GSAP ScrollTrigger follows native scroll and skips choreographed motion when reduced motion is requested
- Zustand with browser-local persistence for language, cart, comparison, wishlist, recent products and demo orders
- Lucide React icons

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL. The default storefront language is Persian. Use the `EN` / `فا` control in the header to switch between Persian RTL and English LTR.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

`npm test` runs the catalog, asset, locale formatting and cart-total checks with Vitest. `npm run test:e2e` uses Playwright with the local Chromium executable configured in `playwright.config.ts`; it checks all route groups, shopping and checkout interactions, RTL/LTR switching, accessibility landmarks and the requested viewport widths. Desktop and mobile review captures are written to `artifacts/visual-review/`.

## GitHub Pages

The app uses `HashRouter`; client routes stay after `#` and do not need a server rewrite. For this repository, build with its repository path and publish `dist` to the `gh-pages` branch:

```bash
npm run deploy
```

This runs `tsc -b`, builds Vite with `/noxera-store/` as its asset base, and uses `gh-pages -d dist`. The command writes the local `gh-pages` branch and pushes it to the configured remote. Publishing is intentionally left to the project owner; the deployment command has not been run here.

For a different repository name, set the correct static base before building, for example:

```bash
VITE_BASE_PATH=/your-repository/ npm run build
```

Use `/` for a user or organization site deployed at the domain root.

## Storefront behavior

- Search, category browsing, brand and price filters, availability filtering and sorting are client-side.
- Product details include a gallery, colors, specifications, recent views and related products.
- Cart quantities, wishlist, comparison (up to four items), language preference, coupon and sample order history persist in local browser storage.
- `NOXERA10` applies a simulated 10% discount. Standard delivery is simulated at 250,000 toman; delivery is free at 30,000,000 toman.
- Checkout validates recipient and delivery fields, then creates a local demo order. It never requests card details, connects to a payment service or sends a real order.
- Sign-in and registration show the intended flow only. Passwords are never saved. Contact and newsletter forms show local confirmation and do not transmit messages.
- Product data and display are separate: replace `src/data/catalog.ts` with an API adapter later while keeping the page components and `Product` types.

## Layout

```text
src/
  components/      Shared site chrome and UI components
  data/            Product and category catalog
  pages/           Home, shopping, account and information routes
  assets.ts        GitHub Pages-aware static asset URL helper
  commerce.ts      Cart and demo discount/shipping calculations
  i18n.ts          Localized labels and number formatting
  store.ts         Persistent client-side storefront state
  styles.css       Responsive tokens, layout and motion styles
public/assets/     Optimized generated WebP assets used at runtime
design-assets/     Original generated source images
```

Original campaign and product imagery was generated for this project. The source files are kept in `design-assets/source`; the storefront uses a WebP campaign image and nine cropped WebP catalog images.
