<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Service extends Model
{
    /** Ids are readable strings (the original slug, e.g. "doctor-at-home"), not UUIDs. */
    public $incrementing = false;

    protected $keyType = 'string';

    protected $guarded = [];

    protected static function booted(): void
    {
        static::creating(function (self $model) {
            $model->id ??= $model->slug ?: (string) Str::uuid();
        });
    }

    protected function casts(): array
    {
        return [
            'seo' => 'array',
            'intro' => 'array',
            'why_choose' => 'array',
            'process' => 'array',
            'offerings' => 'array',
            'featured' => 'boolean',
            'display_order' => 'integer',
        ];
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('status', 'active');
    }
}
