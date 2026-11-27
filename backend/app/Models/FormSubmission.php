<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class FormSubmission extends Model
{
    use HasUuids;

    public const TYPES = [
        'contact' => 'Contact',
        'booking' => 'Booking',
        'career' => 'Career',
        'newsletter' => 'Newsletter',
    ];

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            
            'crm_synced_at' => 'datetime',
            'data' => 'array',
        ];
    }
}
