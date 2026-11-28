<?php

namespace Database\Seeders;

use App\Models\Redirect;
use Illuminate\Database\Seeder;

/**
 * 301s from the old WordPress site (sashomecares.com) to the new pages, so
 * Google rankings and old links carry over. Safe to re-run; edit them in Admin → SEO → Redirects.
 */
class RedirectSeeder extends Seeder
{
    public function run(): void
    {
        $exact = [
            '/blog' => '/blogs',
            '/about-us' => '/about',
            '/our-team' => '/about',
            '/doctor-details' => '/about',
            '/career' => '/contact',
            '/contact-us' => '/contact',
            '/make-appointment' => '/book-appointment',
            '/book-an-appointment' => '/book-appointment', // was linked from the About page but never existed (404)
            '/wp-booking-calendar' => '/book-appointment',
            '/own-lab-test' => '/create-your-own-test',
            '/service/create-your-own-test' => '/create-your-own-test',
            '/product/custom-package' => '/create-your-own-test',
            '/service/new-born-baby-sitting' => '/services/new-born-babysitting',
            '/service-category/new-born-baby-sitting' => '/services/new-born-babysitting',
            '/service-category/physiotherapy' => '/services/physiotherapy-at-home',
            '/service-category/iv-drip-therapy-at-home' => '/services/iv-therapy-at-home',
            '/service-category/lab-at-home' => '/services/lab-test-at-home',
            '/category/iv-drips-at-home' => '/services/iv-therapy-at-home',
            '/category/lab-test-at-home' => '/services/lab-test-at-home',
            '/category/doctor-at-home' => '/services/doctor-at-home',
            '/category/advanced-medical-care' => '/services/specialized-care',
            '/product-category/on-call-wellness-therapist' => '/services/physiotherapy-at-home',
            '/brand/sila-alshifa-home-healthcare' => '/about',
            // Old WordPress blog posts lived at the site root; new ones are under /blogs.
            '/lab-test-at-home-dubai-silicon-oasis' => '/blogs/lab-test-at-home-dubai-silicon-oasis',
            '/lab-test-at-home-dubai-marina' => '/blogs/lab-test-at-home-dubai-marina',
            '/lab-test-at-home-downtown-dubai' => '/blogs/lab-test-at-home-downtown-dubai',
            '/lab-test-at-home-al-barsha' => '/blogs/lab-test-at-home-al-barsha',
            '/doctor-at-home-in-dubai-healthcare-at-your-doorstep' => '/blogs/doctor-at-home-in-dubai-healthcare-at-your-doorstep',
            '/what-does-your-blood-type-have-to-do-with-your-health' => '/blogs/what-does-your-blood-type-have-to-do-with-your-health',
            '/modern-medical-treatment-with-new-technology' => '/blogs',
            // WooCommerce products → the closest service or package.
            '/product/womens-health-package' => '/packages/women-wellness-package',
            '/product/perimenopause-test-package' => '/packages/female-hormone-panel',
            '/product/female-fertility-profile' => '/packages/female-hormone-panel',
            '/product/hormone-profile-men' => '/packages/male-hormone-panel',
            '/product/general-full-body-checkup' => '/packages/full-body-check-up',
            '/product/doctor-at-home' => '/services/doctor-at-home',
            '/product/tele-video-consultation' => '/services/doctor-at-home',
            '/product/on-call-pharmacy-at-home' => '/services/doctor-at-home',
            '/product/chronic-disease-management' => '/services/specialized-care',
            '/product/weight-loss-program' => '/services/specialized-care',
            '/product/nurse-at-home' => '/services/nurse-at-home',
            '/product/wound-care' => '/services/nurse-at-home',
            '/product/home-injection-service' => '/services/nurse-at-home',
            '/product/home-vaccination-services' => '/services/nurse-at-home',
            '/product/dry-needling-therapy' => '/services/physiotherapy-at-home',
            '/product/sports-injury-rehab' => '/services/physiotherapy-at-home',
            '/product/full-body-adjustment' => '/services/physiotherapy-at-home',
            '/product/dry-cupping' => '/services/physiotherapy-at-home',
        ];

        // Everything else under these old sections goes to the matching new section.
        $prefix = [
            '/service' => '/services',
            '/product' => '/create-your-own-test',
            '/product-category/iv-therapy-at-home' => '/services/iv-therapy-at-home',
            '/product-category/doctor-at-home' => '/services/doctor-at-home',
            '/product-category/nurse-at-home' => '/services/nurse-at-home',
            '/product-category/lab-test-at-home' => '/services/lab-test-at-home',
            '/product-category/physiotherapy-at-home' => '/services/physiotherapy-at-home',
            '/product-category' => '/services',
            '/service-category' => '/services',
            '/category' => '/blogs',
            '/tag' => '/blogs',
            '/pxl-template' => '/',
        ];

        foreach ($exact as $from => $to) {
            Redirect::firstOrCreate(['source_path' => $from], ['target' => $to, 'status_code' => 301, 'note' => 'Old WordPress URL']);
        }
        foreach ($prefix as $from => $to) {
            Redirect::firstOrCreate(['source_path' => $from], ['target' => $to, 'status_code' => 301, 'match_prefix' => true, 'note' => 'Old WordPress section']);
        }

        // Old service URLs keep their slug under the new /services section.
        // IV drip products → the IV therapy page.
        foreach (['iv-fitness-booster-therapy', 'iv-fitness-booster', 'vitamin-c-iv-booster', 'vitamin-d-iv-booster', 'summer-glow-iv',
            'iv-weight-loss', 'iv-vip-wellness', 'iv-vitamin-c', 'iv-hydration-express', 'iv-nad-100mg', 'iv-immunity-booster',
            'iv-liver-detox', 'iv-hair-nails-growth', 'iv-nad-250mg', 'iv-nac-250mg', 'iv-performance', 'iv-skin-glowing',
            'iv-glutathione-vitamin-c', 'iv-after-party', 'iv-administration-at-home', 'iv-glutathione-1200mg'] as $slug) {
            Redirect::firstOrCreate(['source_path' => "/product/{$slug}"], ['target' => '/services/iv-therapy-at-home', 'status_code' => 301, 'note' => 'Old WordPress product']);
        }

        foreach (['doctor-at-home', 'iv-therapy-at-home', 'lab-test-at-home', 'nurse-at-home', 'physiotherapy-at-home', 'specialized-care'] as $slug) {
            Redirect::firstOrCreate(['source_path' => "/service/{$slug}"], ['target' => "/services/{$slug}", 'status_code' => 301, 'note' => 'Old WordPress URL']);
            Redirect::firstOrCreate(['source_path' => "/service-category/{$slug}"], ['target' => "/services/{$slug}", 'status_code' => 301, 'note' => 'Old WordPress URL']);
        }
    }
}
