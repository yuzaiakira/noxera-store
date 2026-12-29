# NOXERA Store — Persian-first bilingual electronics storefront

NOXERA (نُکسرا) is a static React e-commerce demo for a premium electronics shop. The storefront is Persian-first with RTL layout, switches to English LTR from the header, and runs locally or on GitHub Pages without a backend.

نُکسرا یک فروشگاه نمایشی لوازم الکترونیکی است: فارسی و راست‌به‌چپ به‌صورت پیش‌فرض، با امکان تغییر به انگلیسی، کاتالوگ محصول، سبد خرید، مقایسه، علاقه‌مندی و حساب کاربری نمایشی.

**Keywords:** Persian React storefront, bilingual RTL e-commerce, Vite electronics shop, GitHub Pages HashRouter, product comparison, wishlist, demo checkout.

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Pages and routes](#pages-and-routes)
- [Tech stack](#tech-stack)
- [Requirements](#requirements)
- [Run locally](#run-locally)
- [Quality checks](#quality-checks)
- [GitHub Pages deployment](#github-pages-deployment)
- [Storefront behavior](#storefront-behavior)
- [Project structure](#project-structure)
- [SEO and accessibility notes](#seo-and-accessibility-notes)
- [FAQ](#faq)

## Overview

NOXERA is a client-side shopping experience with original product photography, a dark graphite and gold visual system, and editorial motion. Catalog data, cart totals, language, wishlist, comparison, recent views and demo orders live in the browser. Checkout, sign-in, contact and newsletter flows are simulated.

| Detail | Value |
| --- | --- |
| Default language | Persian (`fa`, RTL) |
| Secondary language | English (`en`, LTR) |
| Catalog | 36 products across 10 categories |
| Persistence | `localStorage` key `noxera-store-v1` |
| Routing | React Router `HashRouter` (`/#/products`) |
| Hosting | Static files; GitHub Pages ready |

## Features

- **Bilingual shopping:** Persian RTL by default; header `EN` / `فا` control switches copy, direction and document title.
- **Catalog discovery:** search, category pages, brand and price filters, availability filter, custom sort list, new arrivals and offers.
- **Product detail:** image gallery, color choice, specifications, related products and recently viewed items.
- **Cart and checkout:** quantity controls, local totals, `NOXERA10` demo coupon (10%), simulated shipping, and a local order confirmation.
- **Wishlist and compare:** saved products plus side-by-side comparison for up to four items, with header counts and add/remove feedback.
- **Account demo:** dashboard, profile, order history, login and registration screens without real authentication.
- **Information pages:** about, contact, FAQ, shipping and returns, terms, privacy and a not-found route.
- **Motion:** GSAP ScrollTrigger homepage story, Three.js phone model, Motion route transitions, with reduced-motion fallbacks.
- **Responsive layout:** desktop catalog with filters, mobile navigation, and touch-friendly product cards.

## Pages and routes

Hash routes keep GitHub Pages deep links working. Local examples use the Vite default URL.

| Page | Route |
| --- | --- |
| Home | `/#/` |
| All products | `/#/products` |
| Category | `/#/category/smartphones` |
| Product detail | `/#/product/s25-ultra` |
| Search | `/#/search?q=iphone` |
| New arrivals | `/#/new` |
| Offers | `/#/offers` |
| Compare | `/#/compare` |
| Wishlist | `/#/wishlist` |
| Cart | `/#/cart` |
| Checkout | `/#/checkout` |
| Order confirmation | `/#/order/NX-583104` |
| Account | `/#/account` |
| Profile | `/#/account/profile` |
| Orders | `/#/account/orders` |
| Login / register | `/#/account/login`, `/#/account/register` |
| About, contact, FAQ | `/#/about`, `/#/contact`, `/#/faq` |
| Shipping, terms, privacy | `/#/shipping`, `/#/terms`, `/#/privacy` |

Categories: smartphones, laptops, audio, wearables, cameras, gaming, tablets, accessories, smart home, charging.

## Tech stack

- React 19, TypeScript and Vite 6
- Tailwind CSS for design tokens, plus a custom CSS system in `src/styles.css`
- React Router `HashRouter` for static hosting
- GSAP, ScrollTrigger and `@gsap/react` for scroll-led homepage scenes
- Three.js for the homepage phone model, with an image fallback
- Motion for menus, route transitions and UI reveals
- Zustand persist for language, cart, wishlist, comparison, recent products and demo orders
- Lucide React icons; Vazirmatn and DM Sans fonts
- Vitest, Playwright and axe for unit, end-to-end and accessibility checks

## Requirements

- Node.js `>=22.12.0`
- npm

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL, typically `http://127.0.0.1:5173/`. Open `/#/products` for the catalog. Use the header language control to switch Persian RTL and English LTR.

Preview a production build:

```bash
npm run build
npm run preview
```

## Quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

- `npm test` runs Vitest checks for catalog data, assets, locale formatting and cart totals.
- `npm run test:e2e` runs Playwright against local Chromium (`playwright.config.ts`) for routes, shopping, checkout, RTL/LTR switching, landmarks and viewport widths.
- Visual review captures are written to `artifacts/visual-review/`.

## GitHub Pages deployment

`HashRouter` keeps client routes after `#`, so GitHub Pages can serve the app without rewrite rules. For this repository, build with the project path and publish `dist`:

```bash
npm run deploy
```

That command type-checks, builds with `/noxera-store/` as the asset base, and publishes `dist` through `gh-pages`. For another repository name:

```bash
VITE_BASE_PATH=/your-repository/ npm run build
```

Use `/` when the site is served from the domain root.

## Storefront behavior

- Search, filters, sorting, cart math and comparison all run in the browser.
- Comparison holds a maximum of four products. Adding a fifth item shows a limit notice and leaves the list unchanged.
- Header icons show wishlist, comparison and bag counts; comparison is also linked from the mobile menu.
- Adding to the bag or comparison shows a toast; product cards keep a visible added state.
- `NOXERA10` applies a simulated 10% discount. Standard delivery is 250,000 toman; delivery is free from 30,000,000 toman.
- Checkout validates recipient and delivery fields, then stores a local demo order. Card details and payment services are unused.
- Login and registration demonstrate the flow only. Passwords are discarded. Contact and newsletter forms confirm locally and send no messages.
- Product content lives in `src/data/catalog.ts` and can later be replaced by an API adapter that keeps the `Product` types.

## Project structure

```text
src/
  components/      Header, footer, product cards, toasts, 3D phone
  data/            Product and category catalog
  pages/           Home, shop, account and information routes
  assets.ts        Base-path-aware static asset URLs
  commerce.ts      Cart totals, coupon and shipping rules
  i18n.ts          Labels, product copy and price formatting
  store.ts         Persistent storefront state
  styles.css       Responsive layout, tokens and motion styles
public/assets/     Runtime WebP images, including category heroes
tests/             Playwright storefront and motion checks
```

## SEO and accessibility notes

- `index.html` sets `lang="fa"`, `dir="rtl"`, a Persian meta description, theme color and document title.
- Language switching updates `document.documentElement.lang`, `dir` and `document.title`.
- Pages expose a skip link, `main` landmark, labeled icon buttons and visible focus states.
- Hash routes are reliable on static hosts. Search engines that index client-rendered hash URLs may treat each view as part of the same document; a future server-rendered or prerendered build would give each route its own crawlable HTML.
- Images use WebP assets and descriptive `alt` text from product names.
- Motion respects `prefers-reduced-motion`.

## FAQ

### Is NOXERA a real shop?

No. It is a front-end demo. Orders, accounts, payments, contact messages and newsletter signups stay in the browser.

### How do I change the default language?

The store starts in Persian. Shoppers can switch with the header control; the choice is saved in local storage.

### Why do URLs include `#`?

Hash routing lets the static build open inner pages on GitHub Pages and similar hosts without server configuration.

### How many products can I compare?

Up to four. The compare page shows specifications side by side, and the header badge reflects the current count.

### Where do I edit products?

Update `src/data/catalog.ts`. Keep product `id`, bilingual names, category, price and image fields aligned with the `Product` type.
