<?php

namespace App\Mail;

use App\Models\FormSubmission;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class LeadMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public FormSubmission $submission) {}

    public function envelope(): Envelope
    {
        $s = $this->submission;
        $source = FormSubmission::TYPES[$s->type] ?? ucfirst((string) $s->type);

        return new Envelope(
            subject: "New lead | {$source} | {$s->name} | SAS Homecare",
            replyTo: filled($s->email) ? [new Address($s->email, $s->name)] : [],
        );
    }

    public function content(): Content
    {
        $s = $this->submission;
        $data = $s->data ?? [];
        $utm = collect($data['utm'] ?? [])->map(fn ($v, $k) => "{$k}: {$v}")->implode(', ');

        return new Content(view: 'mail.lead', with: [
            'rows' => array_filter([
                'Reference' => $s->id,
                'Form' => FormSubmission::TYPES[$s->type] ?? $s->type,
                'Received' => $s->created_at?->timezone('Asia/Dubai')->format('d M Y, g:i A').' (Dubai)',
                'Name' => $s->name,
                'Phone' => $s->phone,
                'Email' => $s->email,
                'Service' => $s->service,
                'Message' => $s->message,
                'Page' => $data['page'] ?? null,
                'Campaign (UTM)' => $utm ?: null,
            ], fn ($v) => filled($v)),
            'phone' => preg_replace('/[^\d+]/', '', (string) $s->phone),
            'adminUrl' => url('/admin/form-submissions'),
        ]);
    }
}
