<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** Blog categories managed in Admin → Website → Blog categories. Blogs store the category slug in blogs.category. */
class BlogCategory extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'display_order' => 'integer'];
    }

    protected static function booted(): void
    {
        static::saving(function (BlogCategory $c) {
            $c->slug = Str::slug($c->slug ?: $c->name);
        });
    }

    public static function options(): array
    {
        return static::orderBy('display_order')->orderBy('name')->pluck('name', 'slug')->all();
    }
}
