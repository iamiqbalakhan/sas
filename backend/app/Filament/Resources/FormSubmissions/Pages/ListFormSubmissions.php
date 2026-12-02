<?php

namespace App\Filament\Resources\FormSubmissions\Pages;

use App\Filament\Resources\FormSubmissions\FormSubmissionResource;
use App\Filament\Support\CsvExport;
use Filament\Resources\Pages\ListRecords;

class ListFormSubmissions extends ListRecords
{
    protected static string $resource = FormSubmissionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CsvExport::action('messages', [
                'Received' => 'created_at',
                'Type' => 'type',
                'Name' => 'name',
                'Email' => 'email',
                'Phone' => 'phone',
                'Service' => 'service',
                'Position' => 'data.position',
                'Experience' => 'data.experience',
                'Message' => 'message',
                'Status' => 'status',
            ]),
        ];
    }
}
