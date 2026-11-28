<?php

namespace App\Console\Commands;

use App\Models\Blog;
use App\Models\LabTest;
use App\Models\Media;
use App\Models\Package;
use App\Models\Service;
use App\Models\Testimonial;
use App\Models\WebsiteSection;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Moves backed-up images into this server's storage (or Cloudinary, if CLOUDINARY_URL is set)
 * and replaces every old image URL in the content with the new one.
 *
 * Input: a manifest CSV with columns original_url,local_file (as produced by the migration backup),
 * plus the folder the local files are relative to.
 *
 *   php artisan sas:relink-media backup/media-rescued/manifest.csv --base=backup
 */
class RelinkMedia extends Command
{
    protected $signature = 'sas:relink-media {manifest} {--base= : Folder the local_file paths are relative to} {--dry-run}';

    protected $description = 'Store backed-up images on this server and point all content at the new URLs';

    public function handle(): int
    {
        $base = rtrim($this->option('base') ?: dirname($this->argument('manifest'), 2), '/');
        $rows = array_map('str_getcsv', file($this->argument('manifest'), FILE_IGNORE_NEW_LINES));
        $header = array_shift($rows);
        $map = [];

        foreach ($rows as $row) {
            $r = array_combine($header, array_pad($row, count($header), ''));
            $file = $r['local_file'] ? "{$base}/{$r['local_file']}" : null;
            if (! $file || ! is_file($file)) {
                continue;
            }

            $mime = mime_content_type($file) ?: 'application/octet-stream';
            $ext = ['image/webp' => 'webp', 'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif', 'image/svg+xml' => 'svg', 'image/avif' => 'avif'][$mime] ?? pathinfo($file, PATHINFO_EXTENSION);
            $name = Str::slug(pathinfo(parse_url($r['original_url'], PHP_URL_PATH), PATHINFO_FILENAME)) ?: Str::random(8);
            $path = 'legacy/'.substr(md5($r['original_url']), 0, 8)."-{$name}.{$ext}";

            if (! $this->option('dry-run')) {
                Storage::disk('public')->put($path, file_get_contents($file));
                $media = Media::firstOrNew(['path' => $path]);
                $media->fill(['name' => $name, 'url' => Storage::disk('public')->url($path), 'folder' => 'legacy', 'disk' => 'public', 'size' => filesize($file), 'mime_type' => $mime])->save();
                $map[$r['original_url']] = $media->url;
            } else {
                $map[$r['original_url']] = "(new) {$path}";
            }
        }

        $this->info(count($map).' images stored.');
        if ($this->option('dry-run') || ! $map) {
            return self::SUCCESS;
        }

        $changed = 0;
        // Strings are replaced directly; JSON columns are encoded, replaced, and decoded again.
        $replace = function ($value) use ($map) {
            if (is_string($value)) {
                return strtr($value, $map);
            }
            if (is_array($value)) {
                return json_decode(strtr(json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), $map), true);
            }

            return $value;
        };

        $targets = [
            Service::class => ['hero_image', 'intro', 'why_choose', 'process', 'offerings'],
            Package::class => ['hero_image', 'description'],
            Blog::class => ['featured_image', 'content', 'featured_image_meta', 'images'],
            LabTest::class => ['thumbnail', 'banner', 'gallery'],
            WebsiteSection::class => ['data'],
            Testimonial::class => ['photo'],
        ];
        foreach ($targets as $model => $columns) {
            $model::query()->each(function ($record) use ($columns, $replace, &$changed) {
                foreach ($columns as $col) {
                    $new = $replace($record->{$col});
                    if ($new !== $record->{$col}) {
                        $record->{$col} = $new;
                    }
                }
                if ($record->isDirty()) {
                    $record->timestamps = false;
                    $record->saveQuietly();
                    $changed++;
                }
            });
        }
        Media::whereIn('url', array_keys($map))->delete(); // old Cloudinary entries replaced by the stored copies

        $this->info("{$changed} records updated to the new image URLs.");

        return self::SUCCESS;
    }
}
