# SAS Homecare: backup & migration plan (old system → new system)

## What runs today (checked 28 Nov 2026)

| Part | Address | Runs on | Data |
|---|---|---|---|
| Website | sashomecares.com | Next.js on **Hostinger** | reads the API below |
| Old admin + API | admin.sashomecares.com | Next.js on **Vercel** | **MongoDB Atlas** (not MySQL) |
| Images | res.cloudinary.com/**xci9qwsr** | Cloudinary | ⚠️ **account disabled** |

> **Cloudinary is disabled.** Every image link answers `401: cloud_name xci9qwsr is disabled`. The live site still shows most images only because Hostinger's Next.js server cached copies. 61 of those were rescued into the backup (see section 2). **45 images are already broken on the live site** and couldn't be rescued; see "Missing images" below.

## 1. Backups

| What | How | Status |
|---|---|---|
| Public content: 7 services, 21 packages, 36 blogs, 1,475 tests, 21 categories, homepage, 4 FAQs, media list | `php artisan sas:backup-live <folder>` (reads the old public API) | ✅ done 28 Nov; re-run just before go-live |
| HTML snapshot of all 76 public URLs + URL list | backup folder `pages/`, `url-inventory.csv` | ✅ done |
| Images | rescued from the live site's image cache: `media-rescued/` + `manifest.csv` | ✅ 61 rescued, 45 missing |
| Login-only data: appointments (16), contact forms (3), testimonials (5), users (4), settings, media library, website sections | `backend/tools/old-admin-export.js`: paste in the browser console while logged in to the old admin. Downloads one JSON file. No password needed. | ⏳ **you run this** |
| Full database (everything, incl. history) | `backend/tools/export-mongo.mjs` with the `MONGO_URL` from the old project's `.env` | ⏳ optional, recommended as an archive |
| Hostinger website files | hPanel → sashomecares.com → **Files → Backups → Generate new backup**, then download | ⏳ you |
| Vercel project (old admin) | keep the Vercel project and GitHub repo unchanged for 30 days after go-live | ⏳ you |

**Why not phpMyAdmin / mysqldump?** The old system stores its data in MongoDB Atlas, not MySQL, so there is nothing in phpMyAdmin. Use the export script or the Mongo export.

### How to run the old-admin export (5 minutes)

1. Open https://admin.sashomecares.com/admin/dashboard and log in (Super Admin).
2. Press **F12** and open the **Console** tab. If Chrome blocks pasting, type `allow pasting` and press Enter.
3. Open `backend/tools/old-admin-export.js` from the repo, copy all of it, paste it into the console and press **Enter**.
4. Wait for `Export finished { appointments: 16, form_submissions: 3, testimonials: 5, ... }`. A file `sas-admin-export-2026-..json` downloads.
5. The script only *reads* data, so nothing changes in the old admin. The file contains patient data: keep it private and delete it after the import.

### Old admin endpoints the script uses (for reference)

All under `https://admin.sashomecares.com/api/v1`, with `Authorization: Bearer <accessToken from the logged-in browser>`:

| Section | Endpoint |
|---|---|
| Appointments | `GET /appointments?page=N&limit=100` |
| Test bookings | `GET /test-bookings?page=N&limit=100` |
| Forms | `GET /forms/contact`, `/forms/bookings`, `/forms/careers`, `/forms/newsletter` |
| Testimonials / Doctors | `GET /testimonials`, `GET /doctors` |
| Media library | `GET /media` |
| Services / Packages / Tests / Categories / Blogs | `GET /services`, `/packages`, `/tests`, `/categories`, `/blogs` |
| Website sections | `GET /website/{homepage,about,contact,faqs,header,footer,seo,social}` |
| Settings | `GET /settings` |
| Users (record only) | `GET /users` |

Note: the old dashboard's **"Homepage Banners: 3"** is a fixed number in the old code (`homepageBanners: 3`), not real data. There's no banners collection. The homepage content is the `website/homepage` record (hero heading, image, cards, badges, statistics), which is backed up and imported.

## 2. Mapping: old → new

| Old (MongoDB) | New (MySQL / admin) | Notes |
|---|---|---|
| services, packages, tests, categories | same tables | same slugs, so same URLs |
| blogs | blogs | same slugs; HTML cleaned of scripts |
| website/homepage | Website → Homepage | identical fields |
| website/faqs | Knowledge base → Articles (category "General", *homepage FAQ* ticked) | |
| website/about, contact, header, footer, seo, social | stored as website sections | kept for reference |
| **appointments** | **Bookings → Appointments** (leads) | name, phone, email, service/package, price, location, status, date kept. Marked *Imported*: not sent to TeleCRM unless you click "Send ALL past leads" |
| test_bookings | Bookings → Lab test bookings | (0 today) |
| form_submissions (contact) | **Bookings → Messages** (enquiries) | delete the spam one after import |
| testimonials | Website → Testimonials | |
| doctors | Website → Doctors | (0 today) |
| media | Website → Media library | images re-hosted on the new server (below) |
| settings | saved as `legacy_settings` | copy the real values into Settings → SEO & business details |
| **users** | **not migrated** | James Wilson, Priya Sharma and "Dr. Sarah Chen" (admin@healthcare.com) are template demo accounts. Create Anupam Tiwari again in Settings → Staff users. Passwords can't be carried over. |

## 3. Migration steps (on the new backend, via SSH)

```bash
cd ~/domains/cms.sashomecares.com/public_html/backend

# 1. Latest public content (same slugs and URLs as today)
php artisan sas:backup-live storage/app/live-backup
php artisan sas:import-mongo storage/app/live-backup

# 2. Login-only data from the old admin export (upload the JSON to storage/app first)
php artisan sas:import-admin-export storage/app/sas-admin-export-2026-11-28.json

# 3. Images: upload the backup's media-rescued folder + manifest.csv to storage/app/backup/, then
php artisan sas:relink-media storage/app/backup/media-rescued/manifest.csv --base=storage/app/backup

# 4. Remove private files
rm -f storage/app/sas-admin-export-*.json
```

`sas:relink-media` copies the images to this server (or to a new Cloudinary account if `CLOUDINARY_URL` is set) and rewrites every image link in services, packages, blogs, homepage and testimonials. **Keep `cms.sashomecares.com` attached to the backend after go-live**, because the image links point there. Alternatively, run step 3 again after switching `APP_URL` to `admin.sashomecares.com`.

## 4. URLs: every current address keeps working

- All **76 live URLs** (sitemap + service pages) were tested on the new site built from the imported data: **76 / 76 return 200**, same paths. That covers `/`, `/about`, `/blogs`, `/services`, `/packages`, `/book-appointment`, `/contact`, `/create-your-own-test`, the 7 `/services/…`, the 21 `/packages/…` and the 36 `/blogs/…`.
- Older WordPress addresses (`/about-us/`, `/service/…`, `/product/…`) **301** to the new pages: 72 rules in Admin → SEO → Redirects.
- Trailing slashes (`/packages/x/`) 308 to the same page without the slash.
- Old admin bookmarks redirect to the matching new screens: `/admin/dashboard`, `/admin/tests`, `/admin/categories`, `/admin/forms/contact`, `/admin/website/homepage`, `/admin/settings`.
- New addresses added: `/knowledge-base/…`, `/robots.txt`, `/llms.txt` (these were 404 before).
- After go-live, Admin → SEO → **404 monitor** shows anything missed, with one-click fixes.

## 5. Pre-DNS checklist (old vs new counts)

Run on the new backend:

```bash
php artisan sas:migration-report \
  --export=storage/app/sas-admin-export-2026-11-28.json \
  --live-backup=storage/app/live-backup \
  --urls=storage/app/backup/urls-live.txt --site=https://staging.sashomecares.com
```

It prints the table below and fails if anything is missing. Expected values:

| Item | Old system | New system must show |
|---|---|---|
| Services | 7 | 7 |
| Packages | 21 | 21 |
| Blogs | 36 | 36 |
| Lab tests | 1,475 | 1,475 |
| Test categories | 21 | 21 |
| Homepage content | 1 | 1 |
| Homepage FAQs | 4 | 4 |
| Appointments | 16 | 16 |
| Test bookings | 0 | 0 |
| Contact enquiries | 3 | 3 (then delete the spam one) |
| Testimonials | 5 | 5 |
| Doctors | 0 | 0 |
| "Homepage banners" | 3 (fake number in old code) | n/a: homepage content above |
| Media library | 2 (+ images in content) | 61 re-hosted images |
| Public URLs | 76 | 76 working |
| Staff users | 4 (3 demo) | your real staff only |

Also check by hand before the DNS switch:
- [ ] Open 5 random blogs and 5 packages on staging: text and images look right.
- [ ] One test booking and one contact form on staging reach email and TeleCRM.
- [ ] Missing images below are re-uploaded or replaced.

## Missing images (already broken on the live site)

You need the original files. Ask the designer, check Cloudinary if the account can be re-enabled, or check an old WordPress backup.

- **13 IV drip icons** used on `/services/iv-therapy-at-home`: `01-express-hydration-drip.svg` … `13-performance-support-drip.svg`. File: `website/app/services/iv-therapy-at-home/iv-drips.data.ts`
- `bg-test-page.png` (Create Your Own Test background) and `faqs.png` (homepage FAQ image).
- **Inline blog images** in older posts: about 30 Cloudinary images, plus images from the old WordPress `wp-content/uploads`. Full list in the backup: `lost-used.txt`.

**Fastest fix:** if you can log in to Cloudinary (cloud `xci9qwsr`), reactivate the account or upgrade the plan for a day. Then everything works again, and you can download all assets (Media Library → select all → Download) and run the relink step.
