<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Redirect extends Model
{
    public const CODES = [301 => '301 Moved permanently (SEO-safe)', 302 => '302 Temporary', 410 => '410 Gone (page removed for good)'];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'match_prefix' => 'boolean', 'last_hit_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::saving(function (Redirect $r) {
            $r->source_path = self::normalize($r->source_path);
            if ($r->target && str_starts_with($r->target, '/')) {
                $r->target = self::normalize($r->target);
            }
        });
        static::saved(function (Redirect $r) {
            Cache::forget('redirects:map');
            // A redirect fixes the matching 404s.
            NotFoundLog::where('path', $r->source_path)->update(['is_resolved' => true]);
        });
        static::deleted(fn () => Cache::forget('redirects:map'));
    }

    /** "/Foo/bar/?x=1" -> "/Foo/bar" (case kept; query and trailing slash removed). */
    public static function normalize(?string $path): string
    {
        $path = trim((string) $path);
        if (preg_match('#^https?://[^/]+(/.*)?$#i', $path, $m)) {
            $path = $m[1] ?? '/';
        }
        $path = '/'.ltrim(strtok($path, '?#') ?: '/', '/');

        return $path === '/' ? '/' : rtrim($path, '/');
    }

    /** Find the redirect for a path: exact match first, then the longest prefix rule. */
    public static function resolve(string $path): ?self
    {
        $path = self::normalize($path);
        $exact = static::where('is_active', true)->where('source_path', $path)->first();
        if ($exact) {
            return $exact;
        }

        return static::where('is_active', true)->where('match_prefix', true)->get()
            ->filter(fn ($r) => str_starts_with($path.'/', rtrim($r->source_path, '/').'/'))
            ->sortByDesc(fn ($r) => strlen($r->source_path))
            ->first();
    }
}
