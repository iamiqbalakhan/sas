<?php

namespace App\Filament\Resources\FormSubmissions\Pages;

use App\Filament\Resources\FormSubmissions\FormSubmissionResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditFormSubmission extends EditRecord
{
    protected static string $resource = FormSubmissionResource::class;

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
