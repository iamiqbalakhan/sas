<?php

namespace App\Support;

use App\Models\Setting;

/** Defaults for the settings edited in Admin → Settings. */
class SiteSettings
{
    public const AI_CRAWLERS = [
        'GPTBot' => 'OpenAI GPTBot (trains ChatGPT)',
        'OAI-SearchBot' => 'OpenAI search (ChatGPT search results)',
        'ChatGPT-User' => 'ChatGPT browsing on a user\'s request',
        'ClaudeBot' => 'Anthropic ClaudeBot',
        'Claude-SearchBot' => 'Anthropic Claude search',
        'Claude-User' => 'Claude browsing on a user\'s request',
        'PerplexityBot' => 'Perplexity',
        'Perplexity-User' => 'Perplexity on a user\'s request',
        'Google-Extended' => 'Google Gemini / AI Overviews training',
        'Applebot-Extended' => 'Apple Intelligence',
        'Meta-ExternalAgent' => 'Meta AI',
        'Amazonbot' => 'Amazon / Alexa',
        'CCBot' => 'Common Crawl (used by many AI models)',
        'Bytespider' => 'ByteDance',
    ];

    public static function seo(): array
    {
        return Setting::group('seo', [
            'siteName' => 'Sila Al Shifa Home Healthcare',
            'siteUrl' => rtrim((string) config('services.website_url'), '/'),
            'titleTemplate' => '%s | SAS Homecares Dubai',
            'defaultTitle' => 'SAS Homecares | Doctors & Nurses at Home in Dubai',
            'defaultDescription' => 'DHA-licensed doctors, nurses, lab tests, IV therapy and physiotherapy at home across Dubai, Sharjah and Ajman. Average response in 30 minutes, 24/7.',
            'defaultOgImage' => '',
            'twitterHandle' => '',
            'googleVerification' => '',
            'bingVerification' => '',
            'organization' => [
                'type' => 'MedicalBusiness',
                'name' => 'Sila Al Shifa Home Healthcare',
                'legalName' => "SA's Home Care Services",
                'logo' => '',
                'phone' => '+971547306263',
                'email' => 'info@sashomecares.com',
                'streetAddress' => 'M16, Karama Gold Building, Near Central Bus Station',
                'locality' => 'Karama, Dubai',
                'region' => 'Dubai',
                'country' => 'AE',
                'latitude' => '',
                'longitude' => '',
                'priceRange' => 'AED',
                'openingHours' => 'Mo-Su 00:00-23:59',
                'areaServed' => ['Dubai', 'Sharjah', 'Ajman'],
                'sameAs' => [
                    'https://www.instagram.com/silaalshifahomecare',
                    'https://www.facebook.com/share/1GeU7UAz5N/',
                    'https://www.linkedin.com/company/sila-al-shifa-home-healthcare-center/',
                    'https://youtube.com/@silaalshifahomehealthcarecente',
                ],
                'googleMapsUrl' => '',
                'rating' => ['value' => '', 'count' => ''],
            ],
        ]);
    }

    /**
     * Public site details the old admin had under Settings → Hospital / Analytics / Theme.
     * Everything here is safe to publish: it is served on GET /api/v1/public/site. No passwords or API keys.
     */
    public static function site(): array
    {
        $org = self::seo()['organization'];

        return Setting::group('site', [
            'contact' => [
                'name' => $org['name'],
                'tagline' => 'Doctors, nurses and lab tests at home in Dubai, 24/7',
                'email' => $org['email'],
                'phone' => $org['phone'],
                'whatsapp' => preg_replace('/\D+/', '', (string) config('services.booking.whatsapp_number')) ?: '971547306263',
                'address' => trim($org['streetAddress'].', '.$org['locality'], ', '),
            ],
            'analytics' => [
                'googleAnalyticsId' => '',
                'metaPixelId' => '',
            ],
            'theme' => [
                'primaryColor' => '',
                'defaultMode' => 'light',
            ],
        ]);
    }

    public static function ai(): array
    {
        return Setting::group('ai', [
            'llmsEnabled' => true,
            'summary' => 'Sila Al Shifa Home Healthcare (SAS Homecares) is a DHA-licensed home healthcare provider in Dubai, UAE. We send doctors, nurses, physiotherapists and lab phlebotomists to homes, hotels and offices across Dubai, Sharjah and Ajman, 24/7, with an average response time of 30 minutes.',
            'keyFacts' => [
                'Licensed by the Dubai Health Authority (DHA)',
                'Available 24 hours a day, 7 days a week',
                'Average response time: 30 minutes',
                'Areas served: Dubai, Sharjah and Ajman',
                'Booking: website, phone or WhatsApp +971 54 730 6263',
            ],
            'extraInstructions' => '',
            'include' => ['services' => true, 'packages' => true, 'knowledgeBase' => true, 'blogs' => true, 'pages' => true, 'tests' => false],
            'allowedCrawlers' => array_fill_keys(array_keys(self::AI_CRAWLERS), true),
            'disallowPaths' => ['/api/', '/admin/'],
        ]);
    }

    public static function telecrm(): array
    {
        $s = Setting::group('telecrm', [
            'enabled' => false,
            'baseUrl' => 'https://next-api.telecrm.in',
            'enterpriseId' => '',
            'token' => '', // stored encrypted
            'countryCode' => '971',
            'phoneFormat' => 'plus', // plus => +971501234567, digits => 971501234567
            'fields' => ['name' => 'name', 'phone' => 'phone', 'email' => 'email', 'source' => '', 'service' => ''],
            'sources' => ['contact' => 'Website - Contact form', 'appointment' => 'Website - Appointment', 'test_booking' => 'Website - Lab test booking'],
        ]);

        // Server .env wins if set (keeps the token out of the database if you prefer).
        $env = config('services.telecrm');
        $s['tokenFromEnv'] = filled($env['token']);
        $s['token'] = $env['token'] ?: self::decrypt($s['token'] ?? '');
        $s['enterpriseId'] = $env['enterprise_id'] ?: ($s['enterpriseId'] ?? '');
        if ($env['enabled'] !== null && $env['enabled'] !== '') {
            $s['enabled'] = filter_var($env['enabled'], FILTER_VALIDATE_BOOL);
        }

        return $s;
    }

    private static function decrypt(string $value): string
    {
        if ($value === '') {
            return '';
        }
        try {
            return decrypt($value);
        } catch (\Throwable) {
            return '';
        }
    }
}
