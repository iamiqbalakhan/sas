<?php

namespace App\Console\Commands;

use App\Models\Setting;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;

/**
 * Imports the file produced by tools/old-admin-export.js (run in the old admin's browser console).
 * Splits it into collections and hands them to sas:import-mongo. Re-running updates instead of duplicating.
 * Staff accounts are never imported. Imported leads are marked "imported" so they are not sent to
 * TeleCRM automatically; use Admin → Settings → TeleCRM → "Send ALL past leads" if you want them there.
 */
class ImportAdminExport extends Command
{
    protected $signature = 'sas:import-admin-export {file : Path to sas-admin-export-*.json} {--only= : Comma-separated collections to import, e.g. appointments,form_submissions}';

    protected $description = 'Import the old admin export (appointments, enquiries, testimonials, media, website sections, settings)';

    public function handle(): int
    {
        $file = $this->argument('file');
        $data = json_decode((string) @file_get_contents($file), true);
        if (! is_array($data)) {
            $this->error("Cannot read {$file}");

            return self::FAILURE;
        }

        $collections = ['services', 'packages', 'categories', 'tests', 'blogs', 'website', 'doctors', 'testimonials', 'media', 'appointments', 'test_bookings', 'form_submissions'];
        if ($only = $this->option('only')) {
            $collections = array_intersect($collections, array_map('trim', explode(',', $only)));
        }

        $dir = storage_path('app/admin-export-'.uniqid());
        mkdir($dir, 0700, true);
        foreach ($collections as $c) {
            if (! empty($data[$c]) && is_array($data[$c])) {
                file_put_contents("{$dir}/{$c}.json", json_encode(array_values($data[$c])));
            }
        }

        Artisan::call('sas:import-mongo', ['dir' => $dir], $this->output);

        if (! empty($data['settings']) && is_array($data['settings'])) {
            Setting::put('legacy_settings', $data['settings']); // kept for reference; not applied automatically
            $this->line('settings          saved as "legacy_settings" (review in Admin → Settings → SEO & business details)');
        }
        $this->line('users             skipped ('.count($data['users'] ?? []).' in file): create staff in Admin → Settings → Staff users');

        array_map('unlink', glob("{$dir}/*.json"));
        rmdir($dir);
        $this->warn('Delete the export file now: it contains patient data.');

        return self::SUCCESS;
    }
}
