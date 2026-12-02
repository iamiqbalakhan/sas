<?php

namespace App\Filament\Resources\Appointments\Pages;

use App\Filament\Resources\Appointments\AppointmentResource;
use App\Filament\Support\CsvExport;
use Filament\Resources\Pages\ListRecords;

class ListAppointments extends ListRecords
{
    protected static string $resource = AppointmentResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CsvExport::action('appointments', [
                'Received' => 'created_at',
                'Reference' => 'id',
                'Service' => fn ($r) => $r->package['title'] ?? $r->appointment,
                'Name' => 'customer_name',
                'Phone' => 'customer_phone',
                'Email' => 'customer_email',
                'Address' => 'address',
                'Date' => fn ($r) => $r->appointment_date?->format('Y-m-d'),
                'Time' => 'appointment_time',
                'Add-on tests' => 'add_on_tests',
                'Total' => 'pricing.totalAmount',
                'Currency' => 'pricing.currency',
                'Status' => 'status',
                'Notes' => 'admin_notes',
            ]),
        ];
    }
}
