<?php

namespace App\Filament\Resources\TestBookings\Pages;

use App\Filament\Resources\TestBookings\TestBookingResource;
use App\Filament\Support\CsvExport;
use Filament\Resources\Pages\ListRecords;

class ListTestBookings extends ListRecords
{
    protected static string $resource = TestBookingResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CsvExport::action('test-bookings', [
                'Received' => 'created_at',
                'Reference' => 'id',
                'Name' => 'customer_name',
                'Phone' => 'customer_phone',
                'Email' => 'customer_email',
                'Address' => 'address',
                'Date' => fn ($r) => $r->appointment_date?->format('Y-m-d'),
                'Time' => 'appointment_time',
                'Tests' => 'tests',
                'Total' => 'pricing.total',
                'Currency' => 'pricing.currency',
                'Status' => 'status',
                'Notes' => 'admin_notes',
            ]),
        ];
    }
}
