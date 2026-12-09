# Basil & Syama · Wedding Invitation (Plan A)

A fast, mobile-first wedding invitation site (v2 design) built with [Astro](https://astro.build), hosted free on Cloudflare Pages.

## Edit the details
Everything (names, events, verses, RSVP, contacts) is in **`src/config/wedding.js`**.
Leave a value empty (`""` or `[]`) to hide that section.

- **Malayalam:** the "മലയാളം / English" switch uses **`src/config/malayalam.js`**. When you change a text in `wedding.js`, change its Malayalam version there too (parents' names, contacts, RSVP date…).
- **Parents' names, RSVP link and contacts** are dummy values for now: replace them in both files.
- **Music:** `music: ""` plays a soft built-in piano melody made by the browser (no file, no copyright issue). To use your own track, put an MP3 you have the rights to in `public/` (e.g. `public/music.mp3`, ideally under 2 MB) and set `music: "/music.mp3"`. It starts when the guest taps "Open Invitation"; the ♪ button pauses it.
- **Wedding-day mode:** on the wedding day the countdown turns into "Today!" with directions, and after the last event it becomes "Just married". Preview it with `?day=today` or `?day=married` at the end of the address.

## Add photos
Until real photos are added, the site uses **free placeholder photos from Unsplash** ([licence](https://unsplash.com/license): free to use, no permission needed). Their ids are listed under `placeholders` in `src/config/wedding.js`; copies live in `src/assets/images/placeholders/` (re-download them with `npm run placeholders` after changing the ids).

To use your own photos, drop them into `src/assets/images/` (JPG/PNG/WebP, the bigger the better; they are resized and compressed automatically, and GPS data is not copied). **A real photo always replaces the placeholder:**

| File | Used for |
|---|---|
| `hero.jpg` | Full-screen photo behind the names (landscape works best; the middle is kept on phones) |
| `couple.jpg` | "Our Story" photo (portrait, 4:5) |
| `quote.jpg` | Background of the Bible-verse banner near the end |
| `share.jpg` | WhatsApp link preview (falls back to hero) |
| `gallery/01.jpg`, `gallery/02.jpg` … | Gallery, in file-name order (any shape; it lays out like a mosaic). Adding even one replaces all placeholder gallery photos |

When every real photo is in, delete the `src/assets/images/placeholders/` folder.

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

## v2 site: https://basilwedssyama.pages.dev
Every push to the `v2` branch is published there automatically by `.github/workflows/deploy-v2.yml`
(Cloudflare Pages project `basilwedssyama`, separate from the first site). It needs the repository
secret `CLOUDFLARE_API_TOKEN` (a Cloudflare API token with *Account → Cloudflare Pages → Edit*).
Older versions can be restored from the project's **Deployments** tab in Cloudflare (Rollback).

## Branches
- `v2`: the new design (full-photo hero, story, gallery mosaic, verse banner). Merge into `main` when happy.
- `dev`: work in progress (Cloudflare gives it its own preview link).
- `main`: what guests see. Merge `dev` into `main` when happy.
