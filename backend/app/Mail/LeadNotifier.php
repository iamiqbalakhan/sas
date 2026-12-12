<?php

namespace App\Mail;

use App\Models\FormSubmission;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Emails staff (BOOKING_ADMIN_EMAILS) the full record of a contact-form or
 * quick-lead submission. Runs after the response, and a mail failure never
 * fails the form.
 */
class LeadNotifier
{
    public static function dispatchFor(FormSubmission $submission): void
    {
        dispatch(function () use ($submission) {
            self::send($submission);
            app(\App\Services\TeleCrm::class)->sync($submission);
        })->afterResponse();
    }

    public static function send(FormSubmission $submission): void
    {
        $admins = array_values(array_filter(array_map('trim', explode(',', (string) config('services.booking.admin_emails')))));
        if (! $admins) {
            return;
        }

        try {
            Mail::to($admins)->send(new LeadMail($submission));
        } catch (Throwable $e) {
            Log::error('Lead email failed', ['submission' => $submission->id, 'error' => $e->getMessage()]);
        }
    }
}
