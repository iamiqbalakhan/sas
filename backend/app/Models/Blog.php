<?php

namespace App\Models;

use App\Support\HtmlCleaner;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Blog extends Model
{
    use HasUuids;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'featured_image_meta' => 'array',
            'images' => 'array',
            'categories' => 'array',
            'tags' => 'array',
            'author' => 'array',
            'seo' => 'array',
            'featured' => 'boolean',
            'published_at' => 'datetime',
            'modified_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (Blog $blog) {
            if ($blog->isDirty('content')) {
                $blog->content = HtmlCleaner::clean($blog->content);
                $blog->plain_text_content = trim(preg_replace('/\s+/', ' ', strip_tags((string) $blog->content)));
            }
            if (blank($blog->excerpt) && filled($blog->plain_text_content)) {
                $blog->excerpt = Str::limit($blog->plain_text_content, 200);
            }
            if ($blog->status === 'published' && ! $blog->published_at) {
                $blog->published_at = now();
            }
            if ($blog->exists && $blog->isDirty()) {
                $blog->modified_at = now();
            }
        });
    }

    public function scopePublished(Builder $q): Builder
    {
        return $q->where('status', 'published');
    }
}
