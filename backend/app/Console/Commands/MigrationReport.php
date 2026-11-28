<?php

namespace App\Console\Commands;

use App\Models\Appointment;
use App\Models\Blog;
use App\Models\Doctor;
use App\Models\FormSubmission;
use App\Models\KbArticle;
use App\Models\LabTest;
use App\Models\Media;
use App\Models\Package;
use App\Models\Service;
use App\Models\TestBooking;
use App\Models\TestCategory;
use App\Models\Testimonial;
use App\Models\WebsiteSection;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

/**
 * Pre-DNS-switch checklist: old system counts vs new system counts, plus an optional
 * check that every current public URL still works on the new website.
 *
 *   php artisan sas:migration-report --export=sas-admin-export.json --live-backup=storage/app/live-backup
 *   php artisan sas:migration-report --urls=urls-live.txt --site=https://staging.sashomecares.com
 */
class MigrationReport extends Command
{
    protected $signature = 'sas:migration-report {--export= : Old admin export file} {--live-backup= : Folder from sas:backup-live} {--urls= : File with one live URL per line} {--site= : New website base URL to test the URLs against}';

    protected $description = 'Compare old vs new content counts and check every live URL before switching DNS';

    public function handle(): int
    {
        $export = $this->option('export') ? ImportAdminExport::normalize(json_decode((string) @file_get_contents($this->option('export')), true) ?? []) : [];
        $live = fn (string $name) => ($d = $this->option('live-backup')) && is_file("{$d}/{$name}.json")
            ? count(json_decode(file_get_contents("{$d}/{$name}.json"), true) ?? []) : null;
        $old = fn (string $exportKey, ?string $liveName = null) => isset($export[$exportKey]) ? count($export[$exportKey]) : ($liveName ? $live($liveName) : null);

        $contacts = isset($export['form_submissions']) ? collect($export['form_submissions'])->where('type', 'contact')->count() : null;
        $homeFaqs = $live('website') !== null ? count(collect(json_decode(file_get_contents($this->option('live-backup').'/website.json'), true))->firstWhere('id', 'faqs')['data']['faqs'] ?? []) : null;

        $rows = [
            ['Services', $old('services', 'services'), Service::count()],
            ['Packages', $old('packages', 'packages'), Package::count()],
            ['Blogs', $old('blogs', 'blogs'), Blog::count()],
            ['Lab tests', $old('tests', 'tests'), LabTest::count()],
            ['Test categories', $old('categories', 'categories'), TestCategory::count()],
            ['Homepage content', $live('website') !== null ? 1 : null, WebsiteSection::where('id', 'homepage')->count()],
            ['Homepage FAQs', $homeFaqs, KbArticle::where('show_on_homepage', true)->count()],
            ['Appointments', $old('appointments'), Appointment::count()],
            ['Test bookings', $old('test_bookings'), TestBooking::count()],
            ['Contact enquiries', $contacts, FormSubmission::where('type', 'contact')->count()],
            ['All form submissions', $old('form_submissions'), FormSubmission::count()],
            ['Testimonials', $old('testimonials'), Testimonial::count()],
            ['Doctors', $old('doctors'), Doctor::count()],
            ['Media library', $old('media', 'media'), Media::count()],
        ];

        $ok = true;
        $table = array_map(function ($r) use (&$ok) {
            [$label, $before, $after] = $r;
            $status = $before === null ? '? (no old data given)' : ($after >= $before ? 'OK' : 'MISSING '.($before - $after));
            if ($before !== null && $after < $before) {
                $ok = false;
            }

            return [$label, $before ?? '—', $after, $status];
        }, $rows);
        $this->table(['Item', 'Old site', 'New site', 'Check'], $table);

        if ($this->option('urls') && $this->option('site')) {
            $site = rtrim($this->option('site'), '/');
            $failed = [];
            $urls = array_filter(array_map('trim', file($this->option('urls'))));
            foreach ($urls as $u) {
                $path = preg_replace('#^https?://[^/]+#', '', $u) ?: '/';
                $code = Http::withoutRedirecting()->timeout(30)->get($site.$path)->status();
                if (! in_array($code, [200, 301, 308], true)) {
                    $failed[] = "{$path} → {$code}";
                }
            }
            $this->info(sprintf('URLs: %d checked, %d OK', count($urls), count($urls) - count($failed)));
            foreach ($failed as $f) {
                $this->error('  '.$f);
            }
            $ok = $ok && ! $failed;
        }

        $ok ? $this->info('All checks passed.') : $this->error('Fix the items marked MISSING and the failed URLs before switching DNS.');

        return $ok ? self::SUCCESS : self::FAILURE;
    }
}
