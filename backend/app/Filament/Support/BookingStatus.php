<?php

namespace App\Filament\Support;

use App\Models\Appointment;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Tables\Columns\TextColumn;

class BookingStatus
{
    public static function color(?string $status): string
    {
        return match ($status) {
            'unread' => 'danger',
            'read', 'pending' => 'warning',
            'confirmed' => 'info',
            'completed' => 'success',
            default => 'gray',
        };
    }

    public static function column(): TextColumn
    {
        return TextColumn::make('status')->badge()
            ->formatStateUsing(fn ($state) => Appointment::STATUSES[$state] ?? $state)
            ->color(fn ($state) => self::color($state));
    }

    public static function select(): Select
    {
        return Select::make('status')->options(Appointment::STATUSES)->required()->native(false);
    }

    /** Quick "change status" action for table rows. */
    public static function action(): Action
    {
        return Action::make('setStatus')
            ->label('Status')
            ->icon('heroicon-o-arrow-path')
            ->schema([self::select()])
            ->fillForm(fn ($record) => ['status' => $record->status])
            ->action(fn ($record, array $data) => $record->update(['status' => $data['status']]));
    }
}
