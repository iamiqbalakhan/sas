<?php

namespace App\Filament\Resources\LabTests\Pages;

use App\Filament\Resources\LabTests\LabTestResource;
use App\Support\LabTestCsv;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Forms\Components\FileUpload;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Storage;

class ListLabTests extends ListRecords
{
    protected static string $resource = LabTestResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('template')->label('CSV template')->color('gray')->icon('heroicon-o-arrow-down-tray')
                ->action(fn () => response()->streamDownload(fn () => print (LabTestCsv::template()), 'lab-tests-template.csv')),
            Action::make('import')->label('Import CSV')->color('gray')->icon('heroicon-o-arrow-up-tray')
                ->modalDescription('Add many tests at once, or update prices in bulk. Existing tests are matched by id or name.')
                ->schema([
                    FileUpload::make('file')->label('CSV file')->disk('local')->directory('imports')
                        ->acceptedFileTypes(['text/csv', 'text/plain', 'application/vnd.ms-excel'])->maxSize(10240)->required(),
                ])
                ->action(function (array $data) {
                    $path = Storage::disk('local')->path($data['file']);
                    $result = LabTestCsv::import($path);
                    Storage::disk('local')->delete($data['file']);

                    Notification::make()
                        ->title("Imported: {$result['created']} new, {$result['updated']} updated")
                        ->body($result['errors'] ? implode("\n", array_slice($result['errors'], 0, 10)) : null)
                        ->{$result['errors'] ? 'warning' : 'success'}()->persistent()->send();
                }),
            CreateAction::make(),
        ];
    }
}
