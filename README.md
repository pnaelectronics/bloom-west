# Bloom West

A small online flower shop for Greater Perth, run as a project for Phong Bui. The brand is **Bloom West**. The intended domain is bloomwest.com.au, which is not registered yet. It is not affiliated with any other florist.

Customers can browse bouquets, plants and hampers, filter by occasion, flower and price, choose a size and add-ons, and check out with a Perth suburb, a delivery date and a card message. Prices are in Australian dollars and include GST.

## Requirements

- Node.js 22 or newer
- npm

The database is a SQLite file, using Node’s built-in `node:sqlite`. That API is still marked experimental in Node 22. You will see a warning on startup. It keeps the app free of native addons, so a normal Node host is enough.

## Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local`:

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public site URL, no trailing slash. Used for Stripe return links and SEO. |
| `ADMIN_PASSWORD` | Password for `/admin`. Never put this in source code. |
| `SESSION_SECRET` | At least 16 characters. Signs the admin cookie. |
| `STRIPE_SECRET_KEY` | Optional. Stripe **test** secret (`sk_test_...`). Leave blank for demo checkout. Live keys (`sk_live_...`) are rejected. |
| `STRIPE_WEBHOOK_SECRET` | Optional. Verifies `POST /api/stripe/webhook`. |
| `RESEND_API_KEY` and `EMAIL_FROM` | Optional. If both are set, order emails send through [Resend](https://resend.com). Otherwise the HTML and text are saved in `data/outbox`. |

```bash
npm run dev
```

Open http://localhost:3000.

The first request creates `data/shop.db` and seeds 24 products plus the Christmas banner. Deleting that file reseeds the shop and removes orders.

## Demo checkout and Stripe test mode

With no `STRIPE_SECRET_KEY`, checkout confirms the order in demo mode. No card is charged. The confirmation page says so.

With an `sk_test_` key, checkout redirects to Stripe Checkout. Use test card `4242 4242 4242 4242`, any future expiry, and any CVC. The return URL marks the order paid. A webhook is optional; the success page confirms payment as well.

Same-day delivery closes at **1 pm AWST** (`Australia/Perth`). Outer suburbs in the sample list are next-day. Christmas Day is closed. Fees are sample data in `src/config/suburbs.ts`.

Promo code **FESTIVE10** takes 10% off flowers and add-ons, not delivery. Change it under Admin → Banner.

## Admin

Open `/admin` and sign in with `ADMIN_PASSWORD`.

- Add, edit and remove products, prices and photos
- View orders and change their status
- Open the order email HTML, or prepare the confirmation again
- Edit the homepage banner, promo code and hero photo
- Read contact-form messages

Uploaded photos go to `public/uploads`. Keep that folder, and `data/`, on a persistent disk.

## Change the brand

Edit `src/config/brand.ts` for the name, colours, phone, email, address, delivery area, same-day cutoff and add-on prices. Colours are applied as CSS variables, so the shop and the email template follow the file.

Reviews live in `src/content/home.ts`. They are sample notes for the layout. Replace them with real customers before you launch.

## Scripts

```bash
npm run dev
npm run build
npm start
npm test
npm run lint
```

`npm test` checks delivery dates, GST, size pricing and Stripe line totals.

## Deploy

This app expects a long-running Node process and a writable disk.

```bash
npm ci
npm run build
npm start
```

Set the environment variables from `.env.example` on the host. Point `SITE_URL` at the public https URL.

Docker:

```bash
docker build -t bloom-west .
docker run --env-file .env.local -p 3000:3000 \
  -v bloom-west-data:/app/data \
  -v bloom-west-uploads:/app/public/uploads \
  bloom-west
```

Mount both volumes. The database holds orders, and `public/uploads` holds photos added in admin. Seed images in `public/images` are part of the image.

A single small VM, Fly.io, Railway, or any Docker host is a good fit. Cloudflare Workers would need the database calls swapped to D1. The SQL is ordinary SQLite, but this project does not ship a Workers adapter.

## GitHub Pages test site

`npm run build` is still the Node server build. The static test site is separate:

```bash
npm run build:pages
```

That sets `GITHUB_PAGES=true`, exports to `out/` with `basePath` `/bloom-west`, unoptimised images and trailing slashes. Browsing, the cart, suburb fees, the 1 pm AWST cutoff and `FESTIVE10` run in the browser. Checkout is demo only and stores `BW-` orders in `localStorage`. Admin shows a short note that it exists on the full version only.

Pushing `main` on GitHub runs `.github/workflows/pages.yml`, which uploads that export and deploys it with GitHub Actions. The expected address is https://pnaelectronics.github.io/bloom-west/. In the repo, Settings → Pages must use source **GitHub Actions**. bloomwest.com.au is not registered and is not used for this test site.

## Images

See `CREDITS.md`. Photos are Unsplash or Wikimedia Commons (CC0, public domain, or CC BY). Do not drop in pictures from another florist.
