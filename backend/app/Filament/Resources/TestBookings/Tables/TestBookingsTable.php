<?php

namespace App\Filament\Resources\TestBookings\Tables;

use App\Filament\Support\BookingStatus;
use App\Models\Appointment;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use App\Filament\Support\CrmSync;
use Filament\Tables\Table;

class TestBookingsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->poll('60s')
            ->columns([
                TextColumn::make('created_at')->label('Received')->since('Asia/Dubai')->sortable(),
                TextColumn::make('customer_name')->label('Customer')->searchable()->description(fn ($record) => $record->customer_phone),
                TextColumn::make('tests')->label('Tests')->state(fn ($record) => count($record->tests ?? []).' test(s)')
                    ->tooltip(fn ($record) => collect($record->tests)->pluck('name')->implode(', ')),
                TextColumn::make('appointment_date')->label('Preferred')->date('d M')->sortable()->description(fn ($record) => $record->appointment_time),
                TextColumn::make('pricing.total')->label('Total')->money('AED'),
                BookingStatus::column(),
                CrmSync::column(),
            ])
            ->filters([SelectFilter::make('status')->options(Appointment::STATUSES)])
            ->toolbarActions([\Filament\Actions\BulkActionGroup::make([CrmSync::bulkAction()])])
            ->recordActions([CrmSync::action(), BookingStatus::action(), EditAction::make()->label('Open')]);
    }
}
