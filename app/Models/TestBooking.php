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
            'appointment_date' => 'date:Y-m-d',
            'tests' => 'array',
            'pricing' => 'array',
            'location' => 'array',
        ];
    }
}
