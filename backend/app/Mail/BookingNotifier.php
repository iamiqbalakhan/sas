<?php

namespace App\Mail;

use App\Models\Appointment;
use App\Models\TestBooking;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Sends the "new request" email to staff and a confirmation to the customer.
 * Runs after the HTTP response is sent, so a slow SMTP server never delays
 * the website, and a mail failure never fails the booking.
 */
class BookingNotifier
{
    public static function dispatchFor(Appointment|TestBooking $booking): void
    {
        dispatch(function () use ($booking) {
            self::send($booking);
            app(\App\Services\TeleCrm::class)->sync($booking);
        })->afterResponse();
    }

    public static function send(Appointment|TestBooking $booking): void
    {
        $admins = array_values(array_filter(array_map('trim', explode(',', (string) config('services.booking.admin_emails')))));

        try {
            if ($admins) {
                Mail::to($admins)->send(new BookingRequestMail($booking, 'admin'));
            }
            if (filled($booking->customer_email)) {
                Mail::to($booking->customer_email)->send(new BookingRequestMail($booking, 'customer'));
            }
        } catch (Throwable $e) {
            Log::error('Booking email failed', ['booking' => $booking->id, 'error' => $e->getMessage()]);
        }
    }
}
