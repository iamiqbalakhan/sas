<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use HasUuids;

    protected $table = 'media';

    protected $guarded = [];

    protected static function booted(): void
    {
        static::deleted(fn (Media $m) => \App\Support\MediaUploader::delete($m->disk, $m->path, $m->public_id));
    }

    protected function casts(): array
    {
        return ['size' => 'integer'];
    }
}
