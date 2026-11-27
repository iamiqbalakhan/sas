<?php

namespace App\Filament\Resources\TestBookings\Pages;

use App\Filament\Resources\TestBookings\TestBookingResource;
use Filament\Resources\Pages\ListRecords;

class ListTestBookings extends ListRecords
{
    protected static string $resource = TestBookingResource::class;

    protected function getHeaderActions(): array
    {
        return [
        ];
    }
}
