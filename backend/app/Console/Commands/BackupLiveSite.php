<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

/**
 * Downloads all public content from the current live API (the old sas-homes backend)
 * and saves it in the format `sas:import-mongo` reads, so the new CMS starts with
 * exactly the same services, packages, tests, blogs, homepage and FAQs — same slugs, same URLs.
 *
 *   php artisan sas:backup-live storage/app/live-backup
 *   php artisan sas:import-mongo storage/app/live-backup
 *
 * Appointments, bookings and messages are private and are not in the public API:
 * export those from MongoDB with tools/export-mongo.mjs.
 */
class BackupLiveSite extends Command
{
    protected $signature = 'sas:backup-live {dir : Folder to save the backup in} {--api=https://admin.sashomecares.com/api/v1/public}';

    protected $description = 'Back up all public content from the current live site API';

    public function handle(): int
    {
        $dir = rtrim($this->argument('dir'), '/');
        @mkdir($dir, 0775, true);
        $api = rtrim($this->option('api'), '/');
        $get = function (string $path) use ($api) {
            $r = Http::timeout(60)->retry(3, 1000)->acceptJson()->get($api.$path);
            if (! $r->successful() || ! $r->json('success')) {
                throw new \RuntimeException("GET {$path} failed: HTTP ".$r->status());
            }

            return $r->json();
        };
        $save = function (string $name, array $docs) use ($dir) {
            file_put_contents("{$dir}/{$name}.json", json_encode(array_values($docs), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
            $this->info(sprintf('%-15s %5d', $name, count($docs)));
        };

        $services = collect($get('/services?limit=50')['data'])->map(fn ($s) => $get('/services/'.rawurlencode($s['slug']))['data']);
        $save('services', $services->all());

        $packages = collect($get('/packages?limit=50')['data'])->map(fn ($p) => $get('/packages/'.rawurlencode($p['slug']))['data']);
        $save('packages', $packages->all());

        $first = $get('/tests?page=1&limit=100&sortBy=name&sortOrder=asc');
        $tests = $first['data'];
        for ($page = 2; $page <= ($first['meta']['totalPages'] ?? 1); $page++) {
            $tests = array_merge($tests, $get("/tests?page={$page}&limit=100&sortBy=name&sortOrder=asc")['data']);
        }
        $save('tests', collect($tests)->unique('id')->all());

        $save('categories', collect($get('/test-categories')['data'])->map(fn ($c) => ['name' => $c['name'], 'slug' => $c['slug']])->all());

        $blogs = [];
        $page = 1;
        do {
            $res = $get("/blogs?page={$page}&limit=100");
            foreach ($res['data'] as $b) {
                $blogs[] = $get('/blogs/'.rawurlencode($b['slug']))['data'];
            }
            $page++;
        } while ($page <= ($res['meta']['totalPages'] ?? 1));
        $save('blogs', $blogs);

        $home = $get('/website/homepage')['data'];
        $updated = $home['updatedAt'] ?? null;
        unset($home['updatedAt']);
        $faqs = collect($get('/faqs')['data'])->map(fn ($f) => ['q' => $f['question'], 'a' => $f['answer']])->all();
        $save('website', [
            ['id' => 'homepage', 'section' => 'homepage', 'data' => $home, 'updatedAt' => $updated],
            ['id' => 'faqs', 'section' => 'faqs', 'data' => ['faqs' => $faqs]],
        ]);

        $media = $get('/media')['data'] ?? [];
        $save('media', $media);

        $this->newLine();
        $this->line("Saved to {$dir}. Import with: php artisan sas:import-mongo {$dir}");

        return self::SUCCESS;
    }
}
