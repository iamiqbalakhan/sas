<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TestCategory extends Model
{
    protected $guarded = [];

    public function tests(): HasMany
    {
        return $this->hasMany(LabTest::class, 'category_slug', 'slug');
    }
}
