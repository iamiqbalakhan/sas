# SAS Homecare backend (Laravel + Filament)

Replaces the old `sas-homes` Next.js + MongoDB backend. It does two jobs:

1. **Public API** at `/api/v1/public/*` for the website (`sila-al-shifa`). Same URLs and the same JSON as before, so the website only needs its `NEXT_PUBLIC_API_URL` changed.
2. **Admin panel** at `/admin`, for bookings, services, packages, lab tests, blogs, FAQs, homepage content, media and staff.

Stack: PHP 8.3+, Laravel 13, Filament 5, MySQL.

![Admin dashboard](docs/admin-dashboard.png)

## What's in the admin

| Section | Who can use it |
|---|---|
| **Bookings**: appointments, lab test bookings, messages. Unread counts in the menu. Opening a request marks it read. WhatsApp and Google Maps buttons. | Admin, Super admin |
| **Website**: homepage, services, health packages, blog posts, FAQs, testimonials, doctors, media library | Everyone |
| **Lab tests**: 1,475-test catalogue and its categories | Everyone |
| **Knowledge base**: questions and answers by category (articles flagged "homepage FAQ" feed the homepage) | Everyone |
| **SEO**: redirects (301/302/410) and the 404 monitor with one-click "Fix with redirect" | Everyone |
| **Settings**: SEO & business details, AI search (llms.txt + AI crawlers) | Admin, Super admin |
| **Settings → TeleCRM**, **Settings → Staff users** | Super admin only |

Roles: **Editor** (content only, never sees patient data), **Admin** (adds bookings and messages), **Super admin** (adds staff management).

## Security fixes compared with the old backend

| Old problem | Now |
|---|---|
| `forgot-password` returned the reset token in the response (account takeover) | Filament's emailed reset link |
| Tokens signed with a hard-coded fallback secret | Laravel sessions signed with `APP_KEY` |
| Any logged-in user could create super admins or delete anything | Role policies (`app/Policies`) |
| Seeded `admin@healthcare.com / admin123` accounts | No default accounts. The first admin comes from `.env` or `make:filament-user` |
| `.env` with live secrets committed | `.env` is git-ignored. Use `.env.example` |
| Booking prices trusted from the browser | Package and test prices are always read from the database |
| Raw user input used as a MongoDB regex | Parameterised `LIKE` queries |
| Blog HTML rendered unsanitised | Cleaned on save (`app/Support/HtmlCleaner.php`) |
| No spam protection | Rate limits (5/min, 30/hour per IP) plus an optional honeypot field |
| CORS `*`, admin embeddable in any site | CORS limited to `CORS_ALLOWED_ORIGINS`, Laravel's default frame protection |

## Run locally

```bash
composer install
cp .env.example .env      # then set DB_CONNECTION=sqlite for a quick start
php artisan key:generate
php artisan migrate --seed
php artisan make:filament-user
php artisan serve         # admin at http://localhost:8000/admin
```

Tests: `php artisan test` (63 tests: API contract, admin pages and forms, roles, import, SEO, redirects, knowledge base, TeleCRM).

## Deploy on Hostinger

Hostinger's Business / Cloud web hosting runs Laravel. Use PHP 8.3 or newer.

1. **Create the site**: a subdomain such as `cms.sashomecares.com`, plus a MySQL database and user (hPanel → Databases).
2. **Get the code there**: hPanel → Advanced → Git, connect this repository, deploy to the site folder.
3. **Point the site at `public/`**: hPanel → Websites → *Website settings* lets you change the document root to `.../public`. If your plan can't, replace `public_html` with a symlink to `public`.
4. **SSH in** (hPanel → Advanced → SSH) and run:

   ```bash
   cd ~/domains/cms.sashomecares.com/public_html   # your site folder
   composer install --no-dev --optimize-autoloader
   cp .env.example .env && nano .env              # fill DB_*, MAIL_*, APP_URL, CORS_*, BOOKING_*
   php artisan key:generate
   php artisan migrate --force
   php artisan db:seed --force                    # loads services, packages, 1,475 lab tests and the first admin
   php artisan storage:link
   php artisan filament:assets
   php artisan optimize
   ```

5. **After every later deploy**: `composer install --no-dev -o && php artisan migrate --force && php artisan optimize`.

The database password belongs only in `.env` on the server, never in Git.

## Move the live data from MongoDB

1. Export (run from the old `sas-homes` folder, which already has the `mongodb` package):

   ```bash
   MONGO_URL="mongodb+srv://..." DB_NAME="..." node /path/to/sas-backend/tools/export-mongo.mjs ./mongo-export
   ```

   `mongoexport` or MongoDB Compass JSON exports also work: one `<collection>.json` per collection.
2. Copy the folder to the server and import:

   ```bash
   php artisan sas:import-mongo ./mongo-export --dry-run   # check counts first
   php artisan sas:import-mongo ./mongo-export
   ```

   Re-running updates records instead of duplicating them. Old staff accounts are not imported, so create staff again in the admin.
3. **Delete the export folder**: it contains patient details.
4. **Rotate the old secrets** (MongoDB, Cloudinary, Brevo SMTP). They were committed in the old repo.

## Point the website at the new backend

In `sila-al-shifa`, set:

```
NEXT_PUBLIC_API_URL=https://cms.sashomecares.com/api/v1/public
```

If you upload images to the Media library *without* Cloudinary, add the backend domain to `images.remotePatterns` in `next.config.mjs`.

## API reference

All responses: `{ "success": true, "message": "...", "data": ..., "meta"?: {page, limit, total, totalPages} }`
Errors: `{ "success": false, "message": "...", "errors": [] }`

| Method | Path | Notes |
|---|---|---|
| GET | `/website/homepage` | |
| GET | `/services`, `/services/{slug}` | `limit`, `search`, `featured=true` |
| GET | `/packages`, `/packages/{slug}` | `limit`, `search`, `category`, `featured=true` |
| GET | `/tests`, `/tests/{id}` | `page`, `limit`, `search`, `category`, `sortBy`, `sortOrder` |
| GET | `/test-categories` | |
| GET | `/blogs`, `/blogs/{slug}` | `page`, `limit`, `search`, `category` |
| GET | `/faqs` | knowledge-base articles flagged "show on homepage" |
| GET | `/pages`, `/pages/{slug}` | CMS pages |
| GET | `/knowledge-base`, `/knowledge-base/{category}`, `/knowledge-base/{category}/{slug}` | `search` on the index |
| GET | `/site`, `/redirects`, `/sitemap` | SEO settings, redirect map, all public URLs |
| GET | `/llms.txt`, `/llms-full.txt` | generated for AI assistants |
| POST | `/not-found`, `/redirect-hit` | beacons from the website |
| POST | `/contact` | name, email, phone, service, message |
| POST | `/appointments` | appointment, name, phone, email, appointmentDate, appointmentTime, package?, addOnTests?, location? |
| POST | `/test-bookings` | name, phone, email?, appointmentDate?, appointmentTime?, tests[{id}], location? |

## Where things live

```
app/Http/Controllers/Api/V1/Public/   public API
app/Http/Presenters/Present.php       DB columns → the website's JSON field names
app/Filament/                          admin panel (resources, homepage page, dashboard widgets)
app/Policies/                          who can see what
app/Mail/                              booking emails (sent after the response, never block a booking)
app/Console/Commands/ImportMongo.php   MongoDB import
database/seeders/data/                 starter content from the old code
```
