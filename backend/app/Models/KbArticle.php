<?php

namespace App\Models;

use App\Support\HtmlCleaner;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** A knowledge-base question & answer. Articles flagged show_on_homepage feed the homepage FAQ. */
class KbArticle extends Model
{
    use HasUuids;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['seo' => 'array', 'show_on_homepage' => 'boolean', 'published_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::saving(function (KbArticle $a) {
            if ($a->isDirty('body')) {
                $a->body = HtmlCleaner::clean($a->body);
            }
            if ($a->status === 'published' && ! $a->published_at) {
                $a->published_at = now();
            }
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(KbCategory::class, 'kb_category_id');
    }

    public function scopePublished(Builder $q): Builder
    {
        return $q->where('status', 'published')->whereHas('category', fn ($c) => $c->where('is_active', true));
    }

    public function url(): string
    {
        return '/knowledge-base/'.$this->category->slug.'/'.$this->slug;
    }
}
