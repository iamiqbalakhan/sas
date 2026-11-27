<?php

namespace App\Mail;

use App\Models\Appointment;
use App\Models\TestBooking;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BookingRequestMail extends Mailable
{
    use Queueable, SerializesModels;

    /** @param 'admin'|'customer' $audience */
    public function __construct(public Appointment|TestBooking $booking, public string $audience) {}

    public function envelope(): Envelope
    {
        $when = $this->scheduleLabel();

        return new Envelope(subject: $this->audience === 'admin'
            ? "New service request | {$when} | SAS Homecare"
            : 'We received your request | SAS Homecare');
    }

    public function content(): Content
    {
        $b = $this->booking;
        $isTest = $b instanceof TestBooking;

        $items = $isTest ? ($b->tests ?? []) : ($b->add_on_tests ?? []);
        $total = $isTest ? ($b->pricing['total'] ?? 0) : ($b->pricing['totalAmount'] ?? 0);
        $currency = $b->pricing['currency'] ?? 'AED';
        $whatsapp = preg_replace('/\D+/', '', (string) config('services.booking.whatsapp_number'));

        return new Content(view: 'mail.booking-request', with: [
            'audience' => $this->audience,
            'reference' => $b->id,
            'service' => $isTest ? 'Lab tests at home' : ($b->package['title'] ?? $b->appointment),
            'name' => $b->customer_name,
            'phone' => $b->customer_phone,
            'email' => $b->customer_email,
            'address' => $isTest ? null : $b->address,
            'when' => $this->scheduleLabel(),
            'items' => $items,
            'packageAmount' => $isTest ? null : ($b->pricing['packageAmount'] ?? null),
            'total' => $total,
            'currency' => $currency,
            'location' => $b->location,
            'whatsappUrl' => $whatsapp ? "https://wa.me/{$whatsapp}" : null,
            'adminUrl' => url('/admin'),
        ]);
    }

    private function scheduleLabel(): string
    {
        $date = $this->booking->appointment_date?->format('d M Y') ?? 'Date to be confirmed';
        $time = $this->booking->appointment_time
            ? \Illuminate\Support\Carbon::createFromFormat('H:i', $this->booking->appointment_time)->format('g:i A')
            : 'Time to be confirmed';

        return "{$date} | {$time}";
    }
}
