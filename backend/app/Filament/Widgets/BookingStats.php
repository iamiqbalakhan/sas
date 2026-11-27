<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Appointments\AppointmentResource;
use App\Filament\Resources\FormSubmissions\FormSubmissionResource;
use App\Filament\Resources\TestBookings\TestBookingResource;
use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\TestBooking;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class BookingStats extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected ?string $pollingInterval = '60s';

    public static function canView(): bool
    {
        return (bool) auth()->user()?->canManageBookings();
    }

    protected function getStats(): array
    {
        $today = now('Asia/Dubai')->toDateString();
        $weekAgo = now()->subDays(7);

        return [
            Stat::make('New appointment requests', Appointment::where('status', 'unread')->count())
                ->description(Appointment::where('created_at', '>=', $weekAgo)->count().' in the last 7 days')
                ->color('danger')->url(AppointmentResource::getUrl('index')),
            Stat::make('New lab test bookings', TestBooking::where('status', 'unread')->count())
                ->description(TestBooking::where('created_at', '>=', $weekAgo)->count().' in the last 7 days')
                ->color('danger')->url(TestBookingResource::getUrl('index')),
            Stat::make('Visits today', Appointment::whereDate('appointment_date', $today)->whereNotIn('status', ['cancelled'])->count()
                    + TestBooking::whereDate('appointment_date', $today)->whereNotIn('status', ['cancelled'])->count())
                ->description('Appointments + lab visits scheduled for today'),
            Stat::make('Unread messages', FormSubmission::where('status', 'unread')->count())
                ->url(FormSubmissionResource::getUrl('index')),
        ];
    }
}
