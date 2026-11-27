<?php

namespace App\Filament\Resources\Appointments\Tables;

use App\Filament\Support\BookingStatus;
use App\Models\Appointment;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use App\Filament\Support\CrmSync;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class AppointmentsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->poll('60s')
            ->columns([
                TextColumn::make('created_at')->label('Received')->since('Asia/Dubai')->sortable(),
                TextColumn::make('customer_name')->label('Customer')->searchable()->description(fn ($record) => $record->customer_phone),
                TextColumn::make('appointment')->label('Service')->limit(40)->searchable(),
                TextColumn::make('appointment_date')->label('Preferred')->date('d M')->sortable()->description(fn ($record) => $record->appointment_time),
                TextColumn::make('pricing.totalAmount')->label('Total')->money('AED'),
                BookingStatus::column(),
                CrmSync::column(),
            ])
            ->filters([
                SelectFilter::make('status')->options(Appointment::STATUSES),
                Filter::make('upcoming')->query(fn (Builder $q) => $q->whereDate('appointment_date', '>=', now('Asia/Dubai')->toDateString())),
            ])
            ->toolbarActions([\Filament\Actions\BulkActionGroup::make([CrmSync::bulkAction()])])
            ->recordActions([CrmSync::action(), BookingStatus::action(), EditAction::make()->label('Open')]);
    }
}
