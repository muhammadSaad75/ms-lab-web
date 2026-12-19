# Kapra Corner — Shop & Admin Verification Report

Date: 2026-12-19
Stack: Vite 8 + React 19 + React Router v7 + TypeScript (strict) + Tailwind v4, static GitHub Pages hosting.

## Commands

```
npm run typecheck   # tsc --noEmit — clean
npm run build       # tsc --noEmit && vite build && vite build --ssr && node scripts/prerender.mjs — passes
npm run dev -- --port 4173
npm run preview -- --port 4174
```

## Verified

### Build / prerender
- `npm run build` succeeds; prerenders all shop routes (home, collections, 18 products, cart, checkout, about, contact, faqs, policies, admin, admin login), `404.html`, and `sitemap.xml` (55 indexable URLs).
- `dist/shop/admin/login/index.html` contains the login form; `/shop/admin/` and `/shop/cart/` are prerendered with `noindex, follow`.
- `dist/shop/products/forest-heritage-shirt/index.html` contains product copy/pricing (Rs. 3900 sale / Rs. 5200 original) and one Product JSON-LD block.
- MS Labs pages intact: `dist/index.html` and `dist/products/index.html` keep their titles.
- Sitemap contains `/shop/admin/login/` as noindex (excluded from sitemap by design); no duplicate non-slash admin URL.

### Dev API (`/api/shop/*`, vite dev only)
- GET list with `limit`, `search`, `sort=price-asc`, `featured=true` filters/sorts/paginates correctly (18 products; 5 featured; ascending prices 3900, 2800, 11500).
- GET by id returns the item; unknown id returns 404.
- POST returns 201 with id/timestamps; PUT updates and returns 200; DELETE removes and returns `{ ok: true }`; deleting a missing id returns 404.
- Writes persist to `public/shop/db/*.json`; smoke-test records were deleted and the working tree has no data-file modifications.

### Production build (preview)
- `/shop/`, `/shop/admin/login/`, `/shop/products/`, `/shop/products/forest-heritage-shirt/`, `/shop/men/`, `/shop/faqs/`, `/shop/checkout/` all return 200 with expected content.
- Static hosting has no `/api/shop` writes: client PROD writes throw `AdminWriteError` (documented limitation); reads fall back to `dist/shop/db/*.json`.

## Bugs found and fixed this session

1. `vite.config.ts` computed the repo root with an extra `..`, so the dev API read/wrote `/Users/saad/Documents/MSLAB/public/shop/db` (nonexistent) instead of the shop DB — all reads returned empty. Fixed path.
2. Dev API regex `([^\/]+)` captured the query string into the collection name (`products?limit=2`), so any request with a query param returned empty data. Fixed to `([^\/?]+)`.
3. `/shop/admin/login` lacked the trailing slash used by every other route and by the prerender/sitemap convention. Made it `/shop/admin/login/` in `seo.ts`, `AdminLayout`, `admin-auth`, and the logout redirect.
4. Deep-linking to `/shop/admin/*` while logged out rendered a blank page (layout returned `null`). Now the layout redirects to `/shop/admin/login/` after mount; the login route was moved out of the guarded layout to avoid a redirect loop. Also removed a prerender-only `<Navigate>` in `StaticRouter` warning by deferring the guard until after mount.

## Data/SSR changes

- New `src/shop/useShopCollection.ts`: SSR-safe hooks. Initial render uses the bundled seed (prerendered HTML and hydration match), then refreshes from the live source on mount. Applied to Home, Products, ProductDetail, Faqs, Legal, and the shop layout (marquee/settings/categories).
- Products/ProductDetail/Faqs/Legal no longer fetch on mount only; they render seeded content immediately.

## Known limitations

- Admin auth is a client-side password gate (`VITE_ADMIN_PASSWORD`, default `kapra-admin-2026`, 8h sessionStorage TTL) — not production-secure; put `/shop/admin/` behind real server auth before public launch.
- Production admin writes are not persisted (static hosting). Changes require committing `public/shop/db/*.json` and redeploying, or adding a backend.
- Cart/checkout/order confirmation are client-only (sessionStorage cart, no payment gateway) and are noindex.
- No browser/E2E run was performed: login redirect, cart add/update/remove, checkout submission, and CSV/XLSX import UI were reviewed by code and build, not driven in a browser.

## Manual checklist before launch

1. Log in at `/shop/admin/login/` with the admin password; confirm `/shop/admin/` renders and deep links redirect when logged out.
2. Add/edit a product in the admin, confirm the storefront reflects it after refresh (dev: API write; production: commit JSON + redeploy).
3. Cart: add, change qty, remove, persist across reloads (sessionStorage).
4. Checkout: place an order, confirm it appears in `/shop/admin/orders` (dev) and in `orders.json` (production after commit).
5. Import/Export: export CSV/XLSX, edit, re-import; verify validation/error reporting and that dry-run previews don't write.
6. Deploy to GitHub Pages and smoke-test the production URLs (especially `/shop/admin/login/` and a product page).
