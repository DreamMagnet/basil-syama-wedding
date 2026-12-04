# Basil & Syama · Wedding Invitation (Plan A)

A fast, mobile-first wedding invitation site built with [Astro](https://astro.build), hosted free on Cloudflare Pages.

## Edit the details
Everything (names, events, verses, RSVP, contacts) is in **`src/config/wedding.js`**.
Leave a value empty (`""` or `[]`) to hide that section.

## Add photos
Drop photos into `src/assets/images/` (JPG/PNG/WebP, the bigger the better; they are resized and compressed automatically, and GPS data is not copied):

| File | Used for |
|---|---|
| `hero.jpg` | Background of the first screen (portrait works best) |
| `couple.jpg` | "Our Story" photo (shows the section) |
| `share.jpg` | WhatsApp link preview (falls back to hero) |
| `gallery/01.jpg`, `gallery/02.jpg` … | Gallery (shows the section), in file-name order |

## Run locally
```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Deploy free on Cloudflare Pages
1. Push this folder to a **private** GitHub repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
3. Framework preset: **Astro**. Build command `npm run build`, output folder `dist`.
4. Deploy. You get `https://<project>.pages.dev`. Add a custom domain under *Custom domains* if you buy one.
5. Update `site.url` in `src/config/wedding.js` to the final address (used for the WhatsApp preview).

## Safety built in
- `public/_headers`: strict Content-Security-Policy, HSTS, no framing, nosniff, locked-down permissions, noindex.
- `public/robots.txt` + `noindex` meta: kept out of search engines.
- No trackers, no ads, fonts self-hosted, no secrets or API keys in the code, no guest data stored.
- Respects "reduce motion"; works without JavaScript (content still shows).

## Tests and scans
```bash
npm run test:install   # once: downloads the test browser
npm run check          # build + security audit + all tests
```
- `tests/invite.spec.mjs`: end-to-end checks (envelope, opening card, names, countdown, event links, no trackers, no-JS, reduced motion) on a small Android, an iPhone and desktop.
- `tests/fit.spec.mjs`: no sideways scrolling on 10 screen sizes from 320px phones to laptops; screenshots go to `fit-screens/`.
- `tests/static.spec.mjs`: security headers, no inline scripts, no secrets in the build.
- `tests/security.spec.mjs`: real response headers (via `tests/server.mjs`, which applies `_headers` like Cloudflare), zero CSP violations, no framing, no path traversal, no cookies or forms, and a WCAG 2.1 AA accessibility scan.
- Devices: Android (320px, Pixel 7, Galaxy S24, Galaxy Tab) on Chrome; iPhone SE, 13 mini, 15, 15 Pro Max, landscape and iPad mini on WebKit (Safari engine); desktop Chrome and Safari. Plus a sweep of 21 sizes from a 280px Galaxy Fold to Full HD.
- GitHub Actions (`.github/workflows/check.yml`) runs all of this plus a **ClamAV virus scan**, a **Gitleaks** secret scan of the whole history and an **OSV** dependency-vulnerability scan on every push to `main` or `dev`. Dependabot opens weekly security updates against `dev`.

## Branches
- `dev`: work in progress (Cloudflare gives it its own preview link).
- `main`: what guests see. Merge `dev` into `main` when happy.
