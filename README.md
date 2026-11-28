# SAS Homecare: website + CMS

One repository, two apps:

| Folder | What | Runs on |
|---|---|---|
| `website/` | Public site, sashomecares.com (Next.js 14) | Node.js 20+ |
| `backend/` | CMS admin at `/admin` + the API the website reads (Laravel 13 + Filament) | PHP 8.3+, MySQL |

```
Visitor ──► sashomecares.com (website/) ──► cms.sashomecares.com/api/v1/public (backend/)
Staff   ──► cms.sashomecares.com/admin  (backend/)
Leads   ──► backend ──► TeleCRM + email
```

## What the CMS does

- **Bookings**: appointments, lab-test bookings and contact messages, with every lead sent to **TeleCRM** (retried automatically if TeleCRM is down).
- **Content**: homepage, services, packages, **pages** (any URL, e.g. `/privacy-policy` or area landing pages), **blogs**, doctors, testimonials, media library.
- **Lab tests**: 1,475 tests, plus **CSV import** to add many tests or update prices in bulk.
- **Knowledge base**: questions and answers by category at `/knowledge-base`. Ticked articles also feed the homepage FAQ.
- **SEO**:
  - **Redirects** (301/302/410). 72 old WordPress URLs are pre-mapped, so rankings carry over.
  - **404 monitor**: every missed URL is logged with a one-click "Fix with redirect".
  - Per-page SEO title, description, share image, canonical and noindex.
  - Business details for Google: address, hours, areas served, social profiles, rating.
  - Search Console and Bing verification.
  - Automatic `sitemap.xml` and `robots.txt`.
  - Structured data (JSON-LD): MedicalBusiness, WebSite, Service, Product, BlogPosting, FAQPage, MedicalWebPage, BreadcrumbList.
- **AI search (GEO)**: `/llms.txt` and `/llms-full.txt` are rebuilt from your live content. Each AI crawler (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) can be allowed or blocked from the admin.

Details: [`backend/README.md`](backend/README.md). **Deployment checklist: [`DEPLOY.md`](DEPLOY.md). Backup & migration plan: [`MIGRATION.md`](MIGRATION.md).**

## Deploy on Hostinger (Business or Cloud plan)

You need two sites on the same plan: the main domain for the website (Node.js) and a subdomain such as `cms.sashomecares.com` for the backend (PHP). Both deploy from this one Git repository.

### 1. Backend: `cms.sashomecares.com`

1. hPanel → **Websites → Add website** → the subdomain `cms.sashomecares.com` (PHP site). Set PHP to 8.3 or newer.
2. hPanel → **Databases → MySQL**: create a database and user. Keep the password for step 4.
3. hPanel → **Advanced → Git**: connect this repository (branch `main`) and deploy into the site folder.
4. Point the site's document root at `backend/public`. If your plan doesn't allow that, replace `public_html` with a symlink to `backend/public`.
5. hPanel → **Advanced → SSH access**, then:

   ```bash
   cd ~/domains/cms.sashomecares.com/public_html/backend   # wherever Git deployed it
   composer install --no-dev --optimize-autoloader
   cp .env.example .env
   nano .env      # APP_URL, DB_*, MAIL_* (Brevo), CORS_ALLOWED_ORIGINS, BOOKING_ADMIN_EMAILS,
                  # WEBSITE_URL, TELECRM_ENTERPRISE_ID, TELECRM_TOKEN, ADMIN_SEED_EMAIL/PASSWORD
   php artisan key:generate
   php artisan migrate --force
   php artisan db:seed --force          # content, 1,475 lab tests, redirects, first admin
   php artisan storage:link
   php artisan filament:assets
   php artisan optimize
   ```

6. hPanel → **Advanced → Cron jobs**, every minute:

   ```
   cd ~/domains/cms.sashomecares.com/public_html/backend && php artisan schedule:run
   ```

   This retries any lead that hasn't reached TeleCRM yet.
7. Open `https://cms.sashomecares.com/admin` and sign in.

### 2. Website: `sashomecares.com`

1. hPanel → **Websites → Add website → Node.js app**, connected to this same repository. The root `package.json` builds `website/`:
   - Build command: `npm run build`
   - Start command: `npm start`
   - Node 20 or newer
2. Environment variables:

   ```
   NEXT_PUBLIC_SITE_URL=https://sashomecares.com
   NEXT_PUBLIC_API_URL=https://cms.sashomecares.com/api/v1/public
   ```

   These are read at build time, so rebuild after changing them.
3. Switch DNS for `sashomecares.com` from WordPress to this app only when the new site is checked.

### 3. After go-live

- Google Search Console: submit `https://sashomecares.com/sitemap.xml`, then paste the verification code in **Admin → Settings → SEO & business details**.
- Check **Admin → SEO → 404 monitor** daily for the first two weeks and fix anything that shows up.
- Fill in **Settings → SEO & business details**: logo, map coordinates and Google rating.
- Fill in **Settings → AI search**: summary and key facts.
- Publish the legal pages (Privacy, Cancellation, Terms) in **Website → Pages**. They're seeded as drafts.

## Local development

```bash
cd backend && composer install && cp .env.example .env   # set DB_CONNECTION=sqlite for a quick start
php artisan key:generate && php artisan migrate --seed && php artisan serve --port=8000

cd website && npm ci
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1/public npm run dev
```

Backend tests: `cd backend && php artisan test`.
