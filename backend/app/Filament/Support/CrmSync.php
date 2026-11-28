<?php

namespace App\Filament\Support;

use App\Services\TeleCrm;
use Filament\Actions\Action;
use Filament\Actions\BulkAction;
use Filament\Notifications\Notification;
use Filament\Tables\Columns\TextColumn;
use Illuminate\Support\Collection;

/** TeleCRM status column and "send again" actions for the booking tables. */
class CrmSync
{
    public static function column(): TextColumn
    {
        return TextColumn::make('crm_status')->label('CRM')->badge()
            ->formatStateUsing(fn ($state) => ['synced' => 'Synced', 'failed' => 'Failed', 'pending' => 'Waiting', 'skipped' => 'Skipped', 'imported' => 'Imported'][$state] ?? $state)
            ->color(fn ($state) => ['synced' => 'success', 'failed' => 'danger', 'pending' => 'gray', 'skipped' => 'gray', 'imported' => 'info'][$state] ?? 'gray')
            ->tooltip(fn ($record) => $record->crm_error)
            ->toggleable();
    }

    public static function action(): Action
    {
        return Action::make('crmSync')->label('Send to TeleCRM')->icon('heroicon-o-arrow-up-on-square')
            ->visible(fn ($record) => $record->crm_status !== 'synced')
            ->action(function ($record) {
                $ok = app(TeleCrm::class)->sync($record);
                Notification::make()->title($ok ? 'Sent to TeleCRM' : 'Not sent: '.($record->fresh()->crm_error ?? 'TeleCRM is not enabled'))
                    ->{$ok ? 'success' : 'danger'}()->send();
            });
    }

    public static function bulkAction(): BulkAction
    {
        return BulkAction::make('crmSyncMany')->label('Send to TeleCRM')->icon('heroicon-o-arrow-up-on-square')
            ->action(function (Collection $records) {
                $crm = app(TeleCrm::class);
                $ok = $records->filter(fn ($r) => $crm->sync($r))->count();
                Notification::make()->title("{$ok} of {$records->count()} sent to TeleCRM")->info()->send();
            });
    }
}
