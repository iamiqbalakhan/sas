<?php

namespace App\Console\Commands;

use App\Models\Appointment;
use App\Models\Blog;
use App\Models\Doctor;
use App\Models\KbArticle;
use App\Models\KbCategory;
use App\Models\FormSubmission;
use App\Models\LabTest;
use App\Models\Media;
use App\Models\Package;
use App\Models\Service;
use App\Models\TestBooking;
use App\Models\TestCategory;
use App\Models\Testimonial;
use App\Models\WebsiteSection;
use App\Support\HtmlCleaner;
use Illuminate\Console\Command;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/**
 * One-time copy of the old MongoDB data into MySQL.
 *
 * Export each collection to <dir>/<collection>.json first, either with
 *   mongoexport --uri="$MONGO_URL" --db=<db> --collection=services --out=services.json
 * or with tools/export-mongo.mjs (see README). Both one-document-per-line and
 * JSON-array files are accepted, in relaxed or canonical Extended JSON.
 *
 * Records are matched on their old "id", so running it twice updates instead of duplicating.
 * Staff accounts are NOT imported: old password hashes are not compatible, and
 * the old seeded accounts used a shared default password.
 */
class ImportMongo extends Command
{
    protected $signature = 'sas:import-mongo {dir : Folder containing the exported <collection>.json files} {--dry-run : Read and count, write nothing}';

    protected $description = 'Import the old sas-homes MongoDB export into MySQL';

    private array $counts = [];

    public function handle(): int
    {
        $dir = rtrim($this->argument('dir'), '/');
        if (! is_dir($dir)) {
            $this->error("Folder not found: {$dir}");

            return self::FAILURE;
        }

        $steps = [
            'services' => fn ($d) => $this->service($d),
            'packages' => fn ($d) => $this->package($d),
            'categories' => fn ($d) => $this->category($d),
            'tests' => fn ($d) => $this->test($d),
            'blogs' => fn ($d) => $this->blog($d),
            'website' => fn ($d) => $this->website($d),
            'doctors' => fn ($d) => $this->doctor($d),
            'testimonials' => fn ($d) => $this->testimonial($d),
            'media' => fn ($d) => $this->media($d),
            'appointments' => fn ($d) => $this->appointment($d),
            'test_bookings' => fn ($d) => $this->testBooking($d),
            'form_submissions' => fn ($d) => $this->submission($d),
        ];

        foreach ($steps as $collection => $import) {
            $file = "{$dir}/{$collection}.json";
            if (! is_file($file)) {
                $this->line("<fg=gray>skip</> {$collection} (no {$collection}.json)");

                continue;
            }

            $docs = $this->read($file);
            $ok = $failed = 0;
            DB::beginTransaction();
            foreach ($docs as $doc) {
                try {
                    if (! $this->option('dry-run')) {
                        $import($doc);
                    }
                    $ok++;
                } catch (Throwable $e) {
                    $failed++;
                    $this->warn("  {$collection} ".($doc['id'] ?? '?').': '.$e->getMessage());
                }
            }
            DB::commit();
            $this->info(sprintf('%-17s %5d imported%s', $collection, $ok, $failed ? ", {$failed} failed" : ''));
        }

        $this->newLine();
        $this->line('Done. Create staff accounts with: php artisan make:filament-user (then set the role in Settings → Staff users).');

        return self::SUCCESS;
    }

    // ---------------------------------------------------------------- readers

    private function read(string $file): array
    {
        $raw = trim(file_get_contents($file));
        $docs = str_starts_with($raw, '[')
            ? json_decode($raw, true, 512, JSON_THROW_ON_ERROR)
            : array_map(fn ($l) => json_decode($l, true, 512, JSON_THROW_ON_ERROR), array_filter(explode("\n", $raw), 'strlen'));

        return array_map(fn ($d) => $this->ejson($d), $docs);
    }

    /** Flattens Extended JSON ({"$date":..}, {"$oid":..}, {"$numberLong":..}) into plain values. */
    private function ejson(mixed $v): mixed
    {
        if (! is_array($v)) {
            return $v;
        }
        if (count($v) === 1) {
            $k = array_key_first($v);
            $inner = $v[$k];
            return match ($k) {
                '$date' => is_array($inner) ? Carbon::createFromTimestampMs((int) ($inner['$numberLong'] ?? 0))->toIso8601String() : $inner,
                '$oid' => $inner,
                '$numberLong', '$numberInt' => (int) $inner,
                '$numberDouble', '$numberDecimal' => (float) $inner,
                default => [$k => $this->ejson($inner)],
            };
        }

        return array_map(fn ($x) => $this->ejson($x), $v);
    }

    private function id(array $d): string
    {
        return (string) ($d['id'] ?? $d['_id'] ?? Str::uuid());
    }

    private function date(mixed $v): ?Carbon
    {
        if (blank($v)) {
            return null;
        }
        try {
            return Carbon::parse($v);
        } catch (Throwable) {
            return null;
        }
    }

    private function stamps(array $d): array
    {
        return ['created_at' => $this->date($d['createdAt'] ?? null) ?? now(), 'updated_at' => $this->date($d['updatedAt'] ?? null) ?? now()];
    }

    private function save(string $model, string|int $id, array $attributes): void
    {
        $record = $model::findOrNew($id);
        if ($record->exists && isset($attributes['crm_status']) && $record->crm_status !== 'imported') {
            unset($attributes['crm_status']);
        }
        $record->forceFill(['id' => $id] + $attributes);
        $record->timestamps = false;
        $record->save();
    }

    // ---------------------------------------------------------------- mappers

    private function service(array $d): void
    {
        $this->save(Service::class, $this->id($d), [
            'slug' => $d['slug'], 'nav_label' => $d['navLabel'] ?? $d['title'], 'title' => $d['title'],
            'tagline' => $d['tagline'] ?? null, 'hero_image' => $d['heroImage'] ?? null, 'icon_key' => $d['iconKey'] ?? null,
            'intro' => $d['intro'] ?? null, 'why_choose' => $d['whyChoose'] ?? null, 'process' => $d['process'] ?? null,
            'offerings' => $d['offerings'] ?? null, 'meta_description' => $d['metaDescription'] ?? null,
            'status' => $d['status'] ?? 'draft', 'featured' => (bool) ($d['featured'] ?? false), 'display_order' => (int) ($d['displayOrder'] ?? 0),
        ] + $this->stamps($d));
    }

    private function package(array $d): void
    {
        // The old seed bug stored staff accounts in "packages"; skip anything that isn't a package.
        if (! isset($d['slug']) || isset($d['password'])) {
            return;
        }
        $this->save(Package::class, $this->id($d), [
            'slug' => $d['slug'], 'nav_label' => $d['navLabel'] ?? $d['title'], 'title' => $d['title'],
            'tagline' => $d['tagline'] ?? null, 'hero_image' => $d['heroImage'] ?? null, 'icon_key' => $d['iconKey'] ?? null,
            'category' => $d['category'] ?? 'other', 'description' => $d['description'] ?? null,
            'biomarkers' => $d['biomarkers'] ?? null, 'preparation' => $d['preparation'] ?? null,
            'home_collection' => $d['homeCollection'] ?? null, 'reports' => $d['reports'] ?? null, 'pricing' => $d['pricing'] ?? null,
            'meta_description' => $d['metaDescription'] ?? null, 'status' => $d['status'] ?? 'draft',
            'featured' => (bool) ($d['featured'] ?? false), 'display_order' => (int) ($d['displayOrder'] ?? 0),
        ] + $this->stamps($d));
    }

    private function category(array $d): void
    {
        TestCategory::updateOrCreate(['slug' => $d['slug']], [
            'name' => $d['name'], 'icon' => $d['icon'] ?? null, 'description' => $d['description'] ?? null, 'display_order' => (int) ($d['order'] ?? 0),
        ]);
    }

    private function test(array $d): void
    {
        if (! is_numeric($d['id'] ?? null)) {
            throw new \RuntimeException('test id is not numeric');
        }
        $this->save(LabTest::class, (int) $d['id'], [
            'name' => $d['name'], 'slug' => $d['slug'] ?? Str::slug($d['name']), 'category_slug' => $d['categorySlug'] ?? null,
            'price' => (float) ($d['price'] ?? 0), 'discount_price' => isset($d['discountPrice']) ? (float) $d['discountPrice'] : null,
            'duration' => $d['duration'] ?? null, 'report_time' => $d['reportTime'] ?? null, 'sample_type' => $d['sampleType'] ?? null,
            'popular' => (bool) ($d['popular'] ?? false), 'featured' => (bool) ($d['featured'] ?? false),
            'home_collection' => (bool) ($d['homeCollection'] ?? true), 'short_description' => $d['shortDescription'] ?? null,
            'description' => $d['description'] ?? null, 'preparation' => $d['preparation'] ?? null,
            'seo_title' => $d['seoTitle'] ?? null, 'seo_description' => $d['seoDescription'] ?? null,
            'thumbnail' => $d['thumbnail'] ?: null, 'banner' => $d['banner'] ?: null, 'gallery' => $d['gallery'] ?? [],
            'status' => $d['status'] ?? 'active', 'display_order' => (int) ($d['displayOrder'] ?? 0),
        ] + $this->stamps($d));
    }

    private function blog(array $d): void
    {
        $id = Str::isUuid($this->id($d)) ? $this->id($d) : (string) Str::uuid();
        $existing = Blog::where('slug', $d['slug'])->first();
        $content = HtmlCleaner::clean($d['content'] ?? null);

        Blog::withoutEvents(fn () => $this->save(Blog::class, $existing?->id ?? $id, [
            'wordpress_id' => $d['wordpressId'] ?? null, 'title' => html_entity_decode($d['title'] ?? ''), 'slug' => $d['slug'],
            'content' => $content, 'excerpt' => $d['excerpt'] ?? null,
            'plain_text_content' => $d['plainTextContent'] ?? trim(strip_tags((string) $content)),
            'featured_image' => $d['featuredImage'] ?? null, 'featured_media_id' => $d['featuredMediaId'] ?? null,
            'featured_image_meta' => $d['featuredImageMeta'] ?? null, 'images' => $d['images'] ?? [],
            'category' => $d['category'] ?? null, 'categories' => $d['categories'] ?? [], 'tags' => $d['tags'] ?? [],
            'author' => $d['author'] ?? null, 'status' => ($d['status'] ?? '') === 'published' ? 'published' : 'draft',
            'published_at' => $this->date($d['publishedAt'] ?? null), 'modified_at' => $this->date($d['modifiedAt'] ?? null),
            'wordpress_url' => $d['wordpressUrl'] ?? null, 'seo' => $d['seo'] ?? null,
        ] + $this->stamps($d)));
    }

    private function website(array $d): void
    {
        $section = $d['id'] ?? $d['section'];
        if ($section === 'faqs') {
            $general = KbCategory::firstOrCreate(['slug' => 'general'], ['name' => 'General', 'display_order' => 1]);
            // Real FAQs replace the starter placeholders created by the seeder.
            KbArticle::where('kb_category_id', $general->id)->whereIn('slug', [
                'what-services-does-sila-al-shifa-home-healthcare-provide', 'who-delivers-the-care', 'how-quickly-can-someone-reach-me',
            ])->delete();
            foreach (array_values($d['data']['faqs'] ?? []) as $i => $f) {
                $q = $f['q'] ?? $f['question'];
                KbArticle::updateOrCreate(['kb_category_id' => $general->id, 'slug' => Str::limit(Str::slug($q), 180, '')], [
                    'question' => $q, 'answer' => $f['a'] ?? $f['answer'] ?? '', 'status' => 'published',
                    'show_on_homepage' => true, 'display_order' => $i + 1,
                ]);
            }

            return;
        }
        WebsiteSection::updateOrCreate(['id' => $section], ['data' => $d['data'] ?? []]);
    }

    private function doctor(array $d): void
    {
        $this->save(Doctor::class, $this->uuid($d), Arr::only($d, ['name', 'qualification', 'experience', 'department', 'image', 'description', 'availability'])
            + ['status' => $d['status'] ?? 'active', 'display_order' => (int) ($d['displayOrder'] ?? 0)] + $this->stamps($d));
    }

    private function testimonial(array $d): void
    {
        $this->save(Testimonial::class, $this->uuid($d), [
            'patient_name' => $d['patientName'] ?? 'Patient', 'photo' => $d['photo'] ?? null, 'review' => $d['review'] ?? '',
            'rating' => (int) ($d['rating'] ?? 5), 'status' => $d['status'] ?? 'active',
        ] + $this->stamps($d));
    }

    private function media(array $d): void
    {
        $this->save(Media::class, $this->uuid($d), [
            'name' => $d['name'] ?? basename((string) ($d['url'] ?? 'file')), 'url' => $d['url'], 'folder' => $d['folder'] ?? 'general',
            'disk' => str_contains((string) $d['url'], 'cloudinary.com') ? 'cloudinary' : 'external',
            'public_id' => $d['publicId'] ?? $d['public_id'] ?? null, 'size' => $d['size'] ?? null, 'mime_type' => $d['mimeType'] ?? null,
        ] + $this->stamps($d));
    }

    private function appointment(array $d): void
    {
        $c = $d['customer'] ?? $d;
        $this->save(Appointment::class, $this->uuid($d), [
            'appointment' => $d['appointment'] ?? ($d['package']['title'] ?? 'Appointment'),
            'customer_name' => $c['name'] ?? '', 'customer_phone' => $c['phone'] ?? '', 'customer_email' => $c['email'] ?? null,
            'address' => $d['address'] ?? null, 'appointment_date' => $this->date($d['appointmentDate'] ?? $d['preferredDate'] ?? null),
            'appointment_time' => $d['appointmentTime'] ?? $d['preferredTime'] ?? null, 'timezone' => $d['timezone'] ?? 'Asia/Dubai',
            'package' => $d['package'] ?? null, 'add_on_tests' => $d['addOnTests'] ?? [], 'pricing' => $d['pricing'] ?? null,
            'location' => $d['location'] ?? null, 'status' => $d['status'] ?? 'unread', 'source' => $d['source'] ?? 'public-website',
        ] + $this->crm() + $this->stamps($d));
    }

    private function testBooking(array $d): void
    {
        $c = $d['customer'] ?? $d;
        $this->save(TestBooking::class, $this->uuid($d), [
            'customer_name' => $c['name'] ?? '', 'customer_phone' => $c['phone'] ?? '', 'customer_email' => $c['email'] ?? null,
            'appointment_date' => $this->date($d['appointmentDate'] ?? null), 'appointment_time' => $d['appointmentTime'] ?? null,
            'tests' => $d['tests'] ?? [], 'pricing' => $d['pricing'] ?? null, 'location' => $d['location'] ?? null,
            'status' => $d['status'] ?? 'unread', 'source' => $d['source'] ?? 'public-website',
        ] + $this->crm() + $this->stamps($d));
    }

    private function submission(array $d): void
    {
        $known = ['id', '_id', 'type', 'name', 'email', 'phone', 'service', 'message', 'status', 'createdAt', 'updatedAt'];
        $this->save(FormSubmission::class, $this->uuid($d), [
            'type' => $d['type'] ?? 'contact', 'name' => $d['name'] ?? null, 'email' => $d['email'] ?? null,
            'phone' => $d['phone'] ?? null, 'service' => $d['service'] ?? null, 'message' => $d['message'] ?? null,
            'data' => Arr::except($d, $known) ?: null, 'status' => $d['status'] ?? 'unread',
        ] + $this->crm() + $this->stamps($d));
    }

    /** Old leads are not pushed to TeleCRM automatically (only via "Send ALL past leads"). Keeps an existing sync status. */
    private function crm(): array
    {
        return ['crm_status' => 'imported'];
    }

    private function uuid(array $d): string
    {
        $id = $this->id($d);

        return Str::isUuid($id) ? $id : (string) Str::uuid();
    }
}
