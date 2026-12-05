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
        'whatsapp' => 'WhatsApp click',
        'popup' => 'Website pop-up',
    ];

    /** Short name + phone leads posted to POST /api/v1/public/leads. */
    public const QUICK_LEAD_TYPES = ['whatsapp', 'popup'];

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            
            'crm_synced_at' => 'datetime',
            'data' => 'array',
        ];
    }
}
