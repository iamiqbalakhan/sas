<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class TestBooking extends Model
{
    use HasUuids;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'crm_synced_at' => 'datetime',
            'appointment_date' => 'date:Y-m-d',
            'tests' => 'array',
            'pricing' => 'array',
            'location' => 'array',
        ];
    }
}
