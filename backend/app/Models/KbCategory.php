<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KbCategory extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['seo' => 'array', 'is_active' => 'boolean'];
    }

    public function articles(): HasMany
    {
        return $this->hasMany(KbArticle::class);
    }

    public function publishedArticles(): HasMany
    {
        return $this->articles()->where('status', 'published')->orderBy('display_order')->orderBy('question');
    }
}
