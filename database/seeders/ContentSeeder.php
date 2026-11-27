<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\LabTest;
use App\Models\Package;
use App\Models\Service;
use App\Models\TestCategory;
use App\Models\WebsiteSection;
use Illuminate\Database\Seeder;

/**
 * Starter content taken from the old sas-homes code (data/services.js,
 * data/packages.js and the lab-test catalogue in lib/seed.js).
 * Only fills tables that are empty, so it is safe to run more than once.
 * Live data from MongoDB is brought over with: php artisan sas:import-mongo
 */
class ContentSeeder extends Seeder
{
    public function run(): void
    {
        if (Service::count() === 0) {
            foreach ($this->json('services') as $i => $s) {
                Service::create([
                    'id' => $s['id'] ?? $s['slug'],
                    'slug' => $s['slug'],
                    'nav_label' => $s['navLabel'] ?? $s['title'],
                    'title' => $s['title'],
                    'tagline' => $s['tagline'] ?? null,
                    'hero_image' => $s['heroImage'] ?? null,
                    'icon_key' => $s['iconKey'] ?? null,
                    'intro' => $s['intro'] ?? null,
                    'why_choose' => $s['whyChoose'] ?? null,
                    'process' => $s['process'] ?? null,
                    'offerings' => $s['offerings'] ?? null,
                    'meta_description' => $s['metaDescription'] ?? null,
                    'status' => $s['status'] ?? 'active',
                    'featured' => (bool) ($s['featured'] ?? false),
                    'display_order' => $s['displayOrder'] ?? $i + 1,
                ]);
            }
        }

        if (Package::count() === 0) {
            foreach ($this->json('packages') as $i => $p) {
                Package::create([
                    'id' => $p['id'] ?? $p['slug'],
                    'slug' => $p['slug'],
                    'nav_label' => $p['navLabel'] ?? $p['title'],
                    'title' => $p['title'],
                    'tagline' => $p['tagline'] ?? null,
                    'hero_image' => $p['heroImage'] ?? null,
                    'icon_key' => $p['iconKey'] ?? null,
                    'category' => $p['category'] ?? 'other',
                    'description' => $p['description'] ?? null,
                    'biomarkers' => $p['biomarkers'] ?? null,
                    'preparation' => $p['preparation'] ?? null,
                    'home_collection' => $p['homeCollection'] ?? null,
                    'reports' => $p['reports'] ?? null,
                    'pricing' => $p['pricing'] ?? null,
                    'meta_description' => $p['metaDescription'] ?? null,
                    'status' => $p['status'] ?? 'active',
                    'featured' => (bool) ($p['featured'] ?? false),
                    'display_order' => $p['displayOrder'] ?? $i + 1,
                ]);
            }
        }

        if (TestCategory::count() === 0) {
            foreach ($this->json('categories') as $c) {
                TestCategory::create([
                    'name' => $c['name'],
                    'slug' => $c['slug'],
                    'icon' => $c['icon'] ?? null,
                    'description' => $c['description'] ?? null,
                    'display_order' => $c['order'] ?? 0,
                ]);
            }
        }

        if (LabTest::count() === 0) {
            $now = now();
            collect($this->json('tests'))->chunk(200)->each(function ($chunk) use ($now) {
                LabTest::insert($chunk->map(fn ($t) => [
                    'id' => $t['id'],
                    'name' => $t['name'],
                    'slug' => $t['slug'],
                    'category_slug' => $t['categorySlug'] ?? null,
                    'price' => $t['price'] ?? 0,
                    'discount_price' => $t['discountPrice'] ?? null,
                    'duration' => $t['duration'] ?? null,
                    'report_time' => $t['reportTime'] ?? null,
                    'sample_type' => $t['sampleType'] ?? null,
                    'popular' => (bool) ($t['popular'] ?? false),
                    'featured' => (bool) ($t['featured'] ?? false),
                    'home_collection' => (bool) ($t['homeCollection'] ?? true),
                    'short_description' => $t['shortDescription'] ?? null,
                    'description' => $t['description'] ?? null,
                    'preparation' => $t['preparation'] ?? null,
                    'seo_title' => $t['seoTitle'] ?? null,
                    'seo_description' => $t['seoDescription'] ?? null,
                    'thumbnail' => $t['thumbnail'] ?? null,
                    'banner' => $t['banner'] ?? null,
                    'gallery' => json_encode($t['gallery'] ?? []),
                    'status' => $t['status'] ?? 'active',
                    'display_order' => $t['displayOrder'] ?? 0,
                    'created_at' => $now,
                    'updated_at' => $now,
                ])->values()->all());
            });
        }

        WebsiteSection::firstOrCreate(['id' => 'homepage'], ['data' => [
            'heroHeading' => 'Doctors & Nurses at Your Door',
            'heroHighlight' => 'in 30 Minutes',
            'heroDescription' => 'DHA-licensed doctors, nurses, lab tests, IV therapy and physiotherapy at home across Dubai, Sharjah and Ajman.',
            'heroImage' => '/images/SAS-Hero-Img.webp',
            'appointmentText' => 'Book an Appointment',
            'appointmentLink' => '/book-appointment',
            'whatsappText' => 'WhatsApp Us',
            'whatsappNumber' => '971547306263',
            'trustPoints' => [
                ['text' => 'DHA-licensed professionals', 'isActive' => true],
                ['text' => '30-minute average response', 'isActive' => true],
                ['text' => 'Available 24/7', 'isActive' => true],
            ],
            'featureCards' => [],
            'badges' => [],
            'ctaText' => 'Book an Appointment',
            'ctaLink' => '/book-appointment',
            'statistics' => [
                ['label' => 'Patients served', 'value' => '1000+'],
                ['label' => 'Average response', 'value' => '30 min'],
                ['label' => 'Availability', 'value' => '24/7'],
                ['label' => 'Google rating', 'value' => '5.0'],
            ],
        ]]);

        if (Faq::count() === 0) {
            $faqs = [
                ['What services does Sila Al Shifa Home Healthcare provide?', 'Doctor at home, nurse at home, lab tests at home, IV therapy, physiotherapy, newborn care and specialised care across Dubai, Sharjah and Ajman.'],
                ['Who delivers the care?', 'All care is delivered by DHA-licensed doctors, nurses and therapists.'],
                ['How quickly can someone reach me?', 'Our average response time is 30 minutes, and we are available 24/7.'],
            ];
            foreach ($faqs as $i => [$q, $a]) {
                Faq::create(['question' => $q, 'answer' => $a, 'display_order' => $i + 1]);
            }
        }
    }

    private function json(string $name): array
    {
        return json_decode(file_get_contents(__DIR__."/data/{$name}.json"), true, flags: JSON_THROW_ON_ERROR);
    }
}
