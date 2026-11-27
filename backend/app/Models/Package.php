<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Package extends Model
{
    /** Ids are readable strings (the original slug, e.g. "doctor-at-home"), not UUIDs. */
    public $incrementing = false;

    protected $keyType = 'string';

    public const CATEGORIES = [
        'fitness' => 'Fitness',
        'wellness' => 'Wellness',
        'general-health' => 'General health',
        'men-health' => "Men's health",
        'women-health' => "Women's health",
        'senior-care' => 'Senior care',
        'executive-health' => 'Executive health',
        'other' => 'Other',
    ];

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
            'biomarkers' => 'array',
            'preparation' => 'array',
            'home_collection' => 'array',
            'reports' => 'array',
            'pricing' => 'array',
            'featured' => 'boolean',
            'display_order' => 'integer',
        ];
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('status', 'active');
    }

    public function priceAmount(): float
    {
        return (float) ($this->pricing['amount'] ?? 0);
    }
}
