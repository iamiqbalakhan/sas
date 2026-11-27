<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LabTest extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'seo' => 'array',
            'price' => 'float',
            'discount_price' => 'float',
            'popular' => 'boolean',
            'featured' => 'boolean',
            'home_collection' => 'boolean',
            'gallery' => 'array',
            'display_order' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TestCategory::class, 'category_slug', 'slug');
    }

    public function scopeActive(Builder $q): Builder
    {
        return $q->where('status', 'active');
    }

    /** Price the customer actually pays. */
    public function finalPrice(): float
    {
        return (float) ($this->discount_price ?? $this->price);
    }
}
