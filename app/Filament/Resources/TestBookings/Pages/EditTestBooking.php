<?php

namespace App\Filament\Resources\TestBookings\Pages;

use App\Filament\Resources\TestBookings\TestBookingResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditTestBooking extends EditRecord
{
    protected static string $resource = TestBookingResource::class;

    /** Opening an unread request marks it as read. */
    public function mount(int|string $record): void
    {
        parent::mount($record);

        if ($this->record->status === 'unread') {
            $this->record->update(['status' => 'read']);
            $this->refreshFormData(['status']);
        }
    }

    protected function getHeaderActions(): array
    {
        return [DeleteAction::make()];
    }
}
