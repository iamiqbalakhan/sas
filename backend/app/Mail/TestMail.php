<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Sent from Admin → Settings → Site settings → "Send test email" to check the server mail setup. */
class TestMail extends Mailable
{
    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Test email from SAS Homecare admin');
    }

    public function content(): Content
    {
        return new Content(htmlString: '<p>This is a test email from the SAS Homecare admin panel.</p>'
            .'<p>If you can read this, booking and contact emails can be delivered.</p>'
            .'<p style="color:#888">Sent '.e(now('Asia/Dubai')->format('d M Y, g:i A')).' (Dubai time).</p>');
    }
}
