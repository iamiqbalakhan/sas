<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Appointments\AppointmentResource;
use App\Filament\Support\BookingStatus;
use App\Models\Appointment;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class LatestAppointments extends TableWidget
{
    protected static ?int $sort = 2;

    protected int|string|array $columnSpan = 'full';

    protected static ?string $heading = 'Latest appointment requests';

    public static function canView(): bool
    {
        return (bool) auth()->user()?->canManageBookings();
    }

    public function table(Table $table): Table
    {
        return $table
            ->query(Appointment::query()->latest()->limit(8))
            ->paginated(false)
            ->recordUrl(fn (Appointment $record) => AppointmentResource::getUrl('edit', ['record' => $record]))
            ->columns([
                TextColumn::make('created_at')->label('Received')->since('Asia/Dubai'),
                TextColumn::make('customer_name')->label('Customer')->description(fn ($record) => $record->customer_phone),
                TextColumn::make('appointment')->label('Service')->limit(40),
                TextColumn::make('appointment_date')->label('Preferred')->date('d M')->description(fn ($record) => $record->appointment_time),
                BookingStatus::column(),
            ]);
    }
}
