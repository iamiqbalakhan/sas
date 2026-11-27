<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    use HasUuids;

    public const STATUSES = [
        'unread' => 'Unread',
        'read' => 'Read',
        'pending' => 'Pending',
        'confirmed' => 'Confirmed',
        'completed' => 'Completed',
        'cancelled' => 'Cancelled',
    ];

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'crm_synced_at' => 'datetime',
            'appointment_date' => 'date:Y-m-d',
            'package' => 'array',
            'add_on_tests' => 'array',
            'pricing' => 'array',
            'location' => 'array',
        ];
    }
}
