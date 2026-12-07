# SAS Homecare: complete deployment guide (Hostinger, staging first)

Follow the parts in order. Tick each box as you go.
This sets up a **staging** copy. The live sashomecares.com WordPress site keeps running until Part 9.

| | Address (example) | What |
|---|---|---|
| Backend (CMS + API) | `https://cms.sashomecares.com` | Laravel, PHP + MySQL |
| Website (staging) | `https://staging.sashomecares.com` | Next.js, Node.js app |
| Admin panel | `https://cms.sashomecares.com/admin` | Staff login |

> Use the **SAS Hostinger account only** (not CEECO). You need a **Business** or **Cloud** web hosting plan: Node.js apps are not available on cheaper plans.

---

## Part 0: Gather these first

- [ ] Hostinger login for the SAS account
- [ ] GitHub login for `iamiqbalakhan/sas`
- [ ] Access to wherever the DNS for **sashomecares.com** is managed (Hostinger, GoDaddy, Cloudflare…)
- [ ] **Brevo SMTP** details: host `smtp-relay.brevo.com`, port `587`, login, SMTP key (Brevo → SMTP & API)
- [ ] Email addresses that should receive new-booking emails
- [ ] **TeleCRM**: enterprise ID + access token (TeleCRM → Settings → API / Developer). Also note your workspace's *Field API names* for name, phone, email and lead source.
- [ ] Optional: **Cloudinary** URL (`cloudinary://key:secret@cloud`) if uploads should go to Cloudinary
- [ ] Email + strong password (12+ characters) for the first admin account

> **Rotate old secrets.** The old `sas-homes` repo had the MongoDB password, Cloudinary secret and Brevo SMTP key committed in `.env`. Create a new Brevo SMTP key and Cloudinary secret before using them here, and change the MongoDB password after the data import (Part 7).

---

## Part 1: Create the backend site + database

1. hPanel → **Websites → Add website** → choose **Empty PHP/HTML website**, or add a **subdomain** `api` under sashomecares.com (Domains → Subdomains).
2. hPanel → the new site → **Advanced → PHP Configuration**:
   - [ ] PHP version **8.3** (or 8.4)
   - [ ] PHP extensions enabled: `intl`, `zip`, `fileinfo`, `pdo_mysql`, `mbstring`, `openssl`, `gd` (Filament needs `intl`)
   - [ ] `memory_limit` 256M or more
3. hPanel → **Databases → MySQL Databases** → create:
   - [ ] database name, e.g. `u123456789_sas`
   - [ ] user, e.g. `u123456789_sasuser`, with a strong password
   - Write all three down. The app connects to host `127.0.0.1`, port `3306`.

## Part 2: Put the code on the backend site

**Option A: Git (recommended, easy updates)**
1. hPanel → the api site → **Advanced → Git**.
2. Repository: `https://github.com/iamiqbalakhan/sas.git`, branch `main`, install path: leave empty (`public_html`). The folder must be empty: delete the default `index.php` / `default.php` first in File Manager.
3. Private repo? Copy the SSH key Hostinger shows into GitHub → repo → **Settings → Deploy keys → Add** (read-only).
4. Click **Deploy**. Optional: copy the webhook URL into GitHub → Settings → Webhooks, so every push deploys automatically.

**Option B: Upload**: download the repo ZIP from GitHub and extract it into `public_html` with File Manager.

**Point the site at `backend/public`:**
- If hPanel offers it (Website → Advanced → *Change document root*), set it to `public_html/backend/public`.
- Otherwise do nothing: the repo's root `.htaccess` already routes all traffic to `backend/public`, so `.env` and source files are never reachable.

## Part 3: Configure the backend (SSH)

1. hPanel → **Advanced → SSH Access** → enable SSH, note the command (`ssh -p 65002 u123456789@IP`). Or use the browser terminal if your plan has one.
2. Connect and run:

```bash
cd ~/domains/cms.sashomecares.com/public_html/backend
php -v                                    # must say 8.3 or newer
composer install --no-dev --optimize-autoloader
cp .env.example .env
nano .env
```

3. Fill `.env` (save with Ctrl+O, Enter, Ctrl+X):

```dotenv
APP_NAME="SAS Homecare"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://cms.sashomecares.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=u123456789_sas
DB_USERNAME=u123456789_sasuser
DB_PASSWORD=the-database-password

MAIL_MAILER=smtp
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=your-brevo-login
MAIL_PASSWORD=your-new-brevo-smtp-key
MAIL_FROM_ADDRESS="info@sashomecares.com"
MAIL_FROM_NAME="SAS Homecare"

# The website(s) allowed to call the API from the browser
CORS_ALLOWED_ORIGINS=https://staging.sashomecares.com
WEBSITE_URL=https://staging.sashomecares.com

BOOKING_ADMIN_EMAILS=bookings@sashomecares.com,manager@sashomecares.com
BOOKING_WHATSAPP_NUMBER=971547306263

TELECRM_ENABLED=true
TELECRM_ENTERPRISE_ID=your-enterprise-id
TELECRM_TOKEN=your-telecrm-token

# Optional
CLOUDINARY_URL=
CLOUDINARY_FOLDER=sas-homecare

# First admin (delete these two lines after Part 3)
ADMIN_SEED_EMAIL=you@sashomecares.com
ADMIN_SEED_PASSWORD=a-strong-password
ADMIN_SEED_NAME="Your Name"
```

4. Then:

```bash
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force        # services, packages, 1,475 lab tests, 72 redirects, knowledge-base categories, first admin
php artisan storage:link
php artisan filament:assets
php artisan optimize
```

5. Remove `ADMIN_SEED_PASSWORD` from `.env`, then run `php artisan optimize` again.
6. If a command fails with *permission denied* on storage: `chmod -R 775 storage bootstrap/cache`.

**Check:**
- [ ] `https://cms.sashomecares.com/api/v1/public/services` shows JSON with 7 services
- [ ] `https://cms.sashomecares.com/admin` shows the login page, and you can sign in

## Part 4: Cron job (TeleCRM retries)

hPanel → **Advanced → Cron Jobs** → Custom, **every minute** (`* * * * *`):

```
/usr/bin/php /home/u123456789/domains/cms.sashomecares.com/public_html/backend/artisan schedule:run
```

Replace `u123456789` with your username; `pwd` in SSH shows the full path. If `/usr/bin/php` is the wrong version, use the path from `which php`.

## Part 5: Create the website (Node.js app)

1. hPanel → **Websites → Add website → Node.js Apps → Import Git repository**, connect GitHub and choose `iamiqbalakhan/sas`, branch `main`.
2. Domain: `staging.sashomecares.com`
3. Build settings:
   - Framework: **Next.js** (or "Other")
   - Root directory: `/` (the root `package.json` builds `website/`)
   - Node version: **20** or **22**
   - Build command: `npm run build`
   - Start command: `npm start`
4. **Environment variables** (set these *before* the first build; they're read at build time):

```
NEXT_PUBLIC_SITE_URL=https://staging.sashomecares.com
NEXT_PUBLIC_API_URL=https://cms.sashomecares.com/api/v1/public
```

5. Deploy and wait for the build to finish. If it fails, copy the build log and send it to me.

**Check:**
- [ ] `https://staging.sashomecares.com` shows the homepage with services
- [ ] `/create-your-own-test` lists lab tests
- [ ] `/knowledge-base` shows categories
- [ ] `/service/doctor-at-home/` redirects to `/services/doctor-at-home`

## Part 6: DNS and SSL for the new subdomains

Only adds `api` and `staging`; **the main domain is not touched.**

- If sashomecares.com's DNS is at Hostinger, the subdomains are created automatically.
- If it's elsewhere, add two records at your DNS provider, using the IP from hPanel → each site → *Dashboard*:
  - `A` `api` → the backend site's IP
  - `A` `staging` → the Node.js site's IP (or the CNAME Hostinger gives)
- hPanel → **Security → SSL** → install the free SSL for both subdomains. Allow up to 1 hour.

## Part 7: Bring over the live data from MongoDB (optional, recommended)

This copies current appointments, bookings, messages, blogs, homepage content and FAQs.

1. On a computer with Node.js, open the old `sas-homes` project folder and run:

   ```bash
   npm install
   MONGO_URL="mongodb+srv://…" DB_NAME="…" node path/to/sas/backend/tools/export-mongo.mjs ./mongo-export
   ```

2. Upload the `mongo-export` folder to `backend/storage/app/` with File Manager.
3. In SSH:

   ```bash
   cd ~/domains/cms.sashomecares.com/public_html/backend
   php artisan sas:import-mongo storage/app/mongo-export --dry-run
   php artisan sas:import-mongo storage/app/mongo-export
   rm -rf storage/app/mongo-export          # contains patient data
   ```

4. Change the MongoDB password afterwards (it was exposed in the old repo).

## Part 8: Set up the admin (about 20 minutes)

Sign in at `https://cms.sashomecares.com/admin`.

- [ ] **Settings → Staff users**: add your team. *Editor* = content only; *Admin* = also bookings; *Super admin* = also staff and TeleCRM.
- [ ] **Settings → TeleCRM**:
  1. Check the enterprise ID.
  2. Under *Field mapping*, set the field names to match TeleCRM's Field API names (defaults: `name`, `phone`, `email`).
  3. Turn on **Send leads to TeleCRM** and save.
  4. Click **Send a test lead**. It should say "TeleCRM accepted". If it's rejected, send me the error text.
  5. After go-live, click **Send ALL past leads** once to backfill.
- [ ] **Settings → SEO & business details**: logo URL, map coordinates, Google rating and review count, Google Business link, social profiles.
- [ ] **Settings → AI search**: check the summary and key facts, and keep the AI crawlers on.
- [ ] **Website → Homepage**: check the hero text and statistics.
- [ ] **Website → Pages**: paste the Privacy Policy, Cancellation & Refund Policy and Terms, then set each to *Published*.
- [ ] **Knowledge base → Articles & FAQs**: add your industry Q&As by category. Tick *Show in the homepage FAQ* for the top ones.
- [ ] **Lab tests**: *CSV template* → fill in Excel → *Import CSV* to add or update prices in bulk.
- [ ] **Website → Media library**: upload the images that currently live on `sashomecares.com/wp-content/...`, then replace those links in services, packages and the homepage. They will disappear when WordPress is switched off.

Test a booking end to end on staging:
- [ ] Book a lab test → it appears in **Bookings**, an email arrives, and the lead appears in TeleCRM.

## Part 9: Go live (only when staging is approved)

0. Follow **MIGRATION.md** first: final content refresh, old admin export, image relink, and the count checklist must pass.
1. Hostinger Node.js app → **Domains**: add `sashomecares.com` and `www.sashomecares.com`.
1b. Backend site → add the domain **`admin.sashomecares.com`** (it currently points to Vercel), so the API address and staff bookmarks stay exactly the same as today. Then set `APP_URL=https://admin.sashomecares.com` in the backend `.env`.
2. Change the app's environment variables to `NEXT_PUBLIC_SITE_URL=https://sashomecares.com` and `NEXT_PUBLIC_API_URL=https://admin.sashomecares.com/api/v1/public` (the same address the live site uses today), then **redeploy**.
3. Backend `.env`, then `php artisan optimize`:
   ```
   CORS_ALLOWED_ORIGINS=https://sashomecares.com,https://www.sashomecares.com
   WEBSITE_URL=https://sashomecares.com
   ```
4. DNS: point `sashomecares.com` and `www` at the Node.js app, and `admin` at the backend site (it moves away from Vercel). Use the A record or CNAME Hostinger shows. Install SSL for all three.
5. Keep the WordPress hosting for 2 weeks as a fallback, but stop editing it.
6. Google Search Console:
   - Add the property and paste the verification code in Admin → Settings → SEO.
   - Submit `https://sashomecares.com/sitemap.xml`.
   - Use *URL Inspection* on the homepage and a few service pages.
7. Bing Webmaster Tools: import from Search Console.
8. Check **SEO → 404 monitor** every day for 2 weeks and fix entries with **Fix with redirect**.
9. Remove the staging subdomain (or set it to noindex) once live.

## Updating later

- Code changes: push to `main`. The website redeploys from Hostinger's Node.js panel (or automatically with auto-deploy). For the backend, pull with hPanel → Git → Deploy, then in SSH:

  ```bash
  cd ~/domains/cms.sashomecares.com/public_html/backend
  composer install --no-dev -o && php artisan migrate --force && php artisan optimize
  ```

- Content changes: just edit in the admin. The website picks them up within about 5 minutes.

## Troubleshooting

| Problem | Fix |
|---|---|
| Admin page has no styling | `php artisan filament:assets && php artisan optimize` |
| 500 error | Check `backend/storage/logs/laravel.log`. Temporarily set `APP_DEBUG=true` (switch back after) |
| `could not find driver` | Enable `pdo_mysql` in PHP extensions |
| `intl` error | Enable `intl` in PHP extensions |
| Website shows no services | `NEXT_PUBLIC_API_URL` is wrong or was set after the build, so redeploy. Or `CORS_ALLOWED_ORIGINS` is missing the website address |
| Booking emails not sent | Check `MAIL_*` and Brevo sender verification for `info@sashomecares.com` |
| TeleCRM shows "Failed" | Hover the CRM badge in Bookings to see the error. Fix the settings, then click *Send to TeleCRM* |
| Changed `.env` but nothing happened | `php artisan optimize` (config is cached) |

## Agent-ready features (AI agents and crawlers)

These work with no extra setup after deploy:

| URL | What it is |
| --- | --- |
| `/robots.txt` | Crawler rules from Admin → Settings → AI search, plus `Content-Signal: search=yes, ai-input=yes, ai-train=no` and the `Sitemap:` line |
| `/sitemap.xml`, `/llms.txt` | Unchanged, built from the CMS |
| `/about.md`, `/index.md`, any page + `.md` | Markdown copy of the page. Asking a page with `Accept: text/markdown` returns the same Markdown |
| `Link` response header | Every page points to its `.md` copy and to `/llms.txt` |
| `/mcp` | Small read-only MCP server (services, packages, contact details). No forms, no patient data |
| `/.well-known/mcp/server-card.json` | MCP server card that points to `/mcp` |

WebMCP tools (`get_contact_info`, `list_services`, `open_booking_page`) are registered in the browser on every page, and the contact form is a WebMCP form tool (`send_contact_message`). The visitor still presses Send.

Optional env var: `INTERNAL_SITE_ORIGIN` (for example `http://127.0.0.1:3000`). The Markdown copy reads the page's own HTML. By default it uses the address the request came in on; set this only if that address is not reachable from the server.

## Lead capture (WhatsApp form, timed pop-up, typed address)

Added 2026-12-05. Needs the backend update **and** a new website zip.

- Backend: deploy as in "Updating later". `php artisan migrate --force` adds the `address` column to `test_bookings`. Then run `php artisan optimize` so the new admin page and the `POST /api/v1/public/leads` route are picked up.
- Admin → Settings → **Leads & pop-up**: turn the pop-up on or off, set the times (default 10, 30, 50 seconds), the text, the pages it should not appear on, and the WhatsApp form text. The website picks up changes within about 5 minutes.
- Admin → Settings → TeleCRM → Lead source values: two new values, "WhatsApp button form" and "Website pop-up".
- Leads land in Admin → Form submissions with type "WhatsApp click" or "Website pop-up", and go to TeleCRM like the contact form.
- How the pop-up behaves: it appears at each time (time on the site during this visit, across pages). If the visitor closes it, it comes back at the next time. After the last time it stays hidden for the "snooze" days. Once someone sends either form, they never see the pop-up again and WhatsApp buttons open directly. It waits if the visitor is typing in a form or another window is open.
- Booking forms (book-appointment, service, package and lab-test bookings) now accept a typed address (area, building, flat/villa), the current location, or both.

### Quick wins (2026-12-05, later)

- Mobile: sticky Call / WhatsApp / Book bar at the bottom of every page except /book-appointment and /create-your-own-test (they have their own bottom button).
- Email is optional on all booking forms (the API accepts bookings without email; confirmation emails go only to those who give one).
- Google rating badge (Google logo, rating, stars, review count, link to the Google profile) on the homepage hero, service pages and /book-appointment. It reads Admin → Settings → SEO → Google rating / Number of Google reviews / Google Business Profile link. When those are empty it shows 4.9 and 82 reviews (checked on Google on 5 Dec 2026), so keep them updated in the admin.
- /book-appointment no longer has a hydration error: the dates and free time slots are worked out in the visitor's browser (and refresh every minute) instead of at build time. It also uses the site's own fonts instead of loading Google Fonts.
- No migration is needed for these.

### Blog categories and image fix (2026-12-05, evening)

- Backend: run `php artisan migrate --force && php artisan optimize`. A new `blog_categories` table is created and filled from the categories your blogs already use.
- Admin → Website → **Blog categories**: add, rename, reorder (drag) or hide categories. On each blog, pick its category from the list (you can also add a new one there). A category shows as a pill on /blogs once it has at least one published blog.
- Note: Admin → Knowledge base → Categories is for the Knowledge base pages, not the blog.
- Website images: WebP only (AVIF from large PNGs came out empty on Hostinger). After uploading the new zip, old broken AVIF copies are no longer used.

### CMS stability fixes (2026-12-07)
- The CMS auto-deploys from `main` but never runs migrations. After merging a PR with a migration, run in SSH: `cd ~/domains/sashomecares.com/public_html/cms/backend && php artisan migrate --force && php artisan optimize`.
- Use `CACHE_STORE=file` in the CMS `.env`. With `database`, every API request's rate-limit check opened a MySQL connection, and traffic bursts hit the hosting plan's connection limit (500 errors, and service/package pages cached as 404).
- If pages are stuck on "not found", delete the cached 404s and restart the website app: in `~/domains/sashomecares.com/hbuilds/versions/<current>/nodejs/.next/server/app`, remove the `.meta`/`.html`/`.rsc` files whose `.meta` contains `"status":404`, then `pkill -u $(whoami) -f next-server`.
