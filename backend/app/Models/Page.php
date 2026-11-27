<?php

namespace App\Models;

use App\Support\HtmlCleaner;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use HasUuids;

    /** Slugs already used by the website's own routes. */
    public const RESERVED = ['about', 'blogs', 'services', 'packages', 'contact', 'book-appointment', 'create-your-own-test',
        'knowledge-base', 'api', 'admin', 'sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt', '_next'];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['seo' => 'array', 'show_in_footer' => 'boolean', 'published_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::saving(function (Page $p) {
            if ($p->isDirty('content')) {
                $p->content = HtmlCleaner::clean($p->content);
            }
            if ($p->status === 'published' && ! $p->published_at) {
                $p->published_at = now();
            }
        });
    }

    public function scopePublished(Builder $q): Builder
    {
        return $q->where('status', 'published');
    }
}
