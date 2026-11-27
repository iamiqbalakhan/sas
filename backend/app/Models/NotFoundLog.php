<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotFoundLog extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['is_resolved' => 'boolean', 'is_ignored' => 'boolean', 'first_seen_at' => 'datetime', 'last_seen_at' => 'datetime'];
    }
}
