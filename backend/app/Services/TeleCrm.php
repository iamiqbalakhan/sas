<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\TestBooking;
use App\Support\SiteSettings;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Pushes website leads into TeleCRM (Async API):
 *   POST {baseUrl}/enterprise/{enterpriseId}/autoupdatelead
 *   Authorization: Bearer <token>
 *   { "fields": { <field API name>: value, ... }, "actions": [ { "type": "SYSTEM_NOTE", "text": "..." } ] }
 * TeleCRM matches leads by phone, so a returning customer updates their existing lead.
 * Field API names differ per workspace, so they're mapped in Admin → Settings → TeleCRM.
 */
class TeleCrm
{
    public const MAX_ATTEMPTS = 8;

    public function __construct(private ?array $config = null)
    {
        $this->config ??= SiteSettings::telecrm();
    }

    public function isConfigured(): bool
    {
        return filled($this->config['token']) && filled($this->config['enterpriseId']);
    }

    public function isEnabled(): bool
    {
        return (bool) $this->config['enabled'] && $this->isConfigured();
    }

    /** Sync one lead and record the outcome on it. Never throws. */
    public function sync(Appointment|TestBooking|FormSubmission $lead): bool
    {
        if (! $this->isEnabled()) {
            return false;
        }
        if ($lead instanceof FormSubmission && blank($lead->phone)) {
            $lead->forceFill(['crm_status' => 'skipped', 'crm_error' => 'No phone number'])->saveQuietly();

            return false;
        }

        try {
            $response = $this->send($this->payload($lead));
            if ($response->successful()) {
                $lead->forceFill(['crm_status' => 'synced', 'crm_synced_at' => now(), 'crm_error' => null, 'crm_attempts' => $lead->crm_attempts + 1])->saveQuietly();

                return true;
            }
            $error = 'HTTP '.$response->status().': '.mb_substr($response->body(), 0, 500);
        } catch (Throwable $e) {
            $error = $e->getMessage();
        }

        $lead->forceFill(['crm_status' => 'failed', 'crm_error' => mb_substr($error, 0, 1000), 'crm_attempts' => $lead->crm_attempts + 1])->saveQuietly();
        Log::warning('TeleCRM sync failed', ['lead' => $lead->getKey(), 'error' => $error]);

        return false;
    }

    /** @return array{ok:bool, status:int|null, body:string} */
    public function sendTestLead(string $name, string $phone): array
    {
        try {
            $r = $this->send([
                'fields' => $this->fields($name, $phone, null, 'Website - Test lead', 'Integration test'),
                'actions' => [['type' => 'SYSTEM_NOTE', 'text' => 'Test lead sent from the SAS Homecare admin panel. You can delete it.']],
            ]);

            return ['ok' => $r->successful(), 'status' => $r->status(), 'body' => mb_substr($r->body(), 0, 500)];
        } catch (Throwable $e) {
            return ['ok' => false, 'status' => null, 'body' => $e->getMessage()];
        }
    }

    public function payload(Model $lead): array
    {
        [$type, $name, $phone, $email, $service, $note] = match (true) {
            $lead instanceof Appointment => ['appointment', $lead->customer_name, $lead->customer_phone, $lead->customer_email,
                $lead->package['title'] ?? $lead->appointment, $this->appointmentNote($lead)],
            $lead instanceof TestBooking => ['test_booking', $lead->customer_name, $lead->customer_phone, $lead->customer_email,
                'Lab tests at home', $this->testBookingNote($lead)],
            default => [in_array($lead->type, FormSubmission::QUICK_LEAD_TYPES, true) ? $lead->type : 'contact',
                $lead->name, $lead->phone, $lead->email, $lead->service, $this->contactNote($lead)],
        };

        $source = ($this->config['sources'][$type] ?? null) ?: ($this->config['sources']['contact'] ?? 'Website');

        return [
            'fields' => $this->fields($name, $phone, $email, $source, $service),
            'actions' => [['type' => 'SYSTEM_NOTE', 'text' => $note]],
        ];
    }

    private function fields(string $name, string $phone, ?string $email, string $source, ?string $service): array
    {
        $map = $this->config['fields'];
        $fields = [];
        $set = function (?string $key, $value) use (&$fields) {
            if (filled($key) && filled($value)) {
                $fields[$key] = $value;
            }
        };
        $set($map['name'] ?? 'name', $name);
        $set($map['phone'] ?? 'phone', $this->formatPhone($phone));
        $set($map['email'] ?? 'email', $email);
        $set($map['source'] ?? null, $source);
        $set($map['service'] ?? null, $service);

        return $fields;
    }

    /** "050 123 4567" → "+971501234567" (or "971501234567" if the "digits" format is chosen). */
    public function formatPhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone);
        $cc = preg_replace('/\D+/', '', (string) ($this->config['countryCode'] ?? '971'));
        if (str_starts_with($digits, '00')) {
            $digits = substr($digits, 2);
        } elseif (str_starts_with($digits, '0')) {
            $digits = $cc.substr($digits, 1);
        } elseif (strlen($digits) <= 9 && $cc && ! str_starts_with($digits, $cc)) {
            $digits = $cc.$digits;
        }

        return ($this->config['phoneFormat'] ?? 'plus') === 'digits' ? $digits : '+'.$digits;
    }

    private function send(array $payload)
    {
        $url = rtrim($this->config['baseUrl'], '/').'/enterprise/'.rawurlencode($this->config['enterpriseId']).'/autoupdatelead';

        return Http::withToken($this->config['token'])->acceptJson()->timeout(15)->retry(2, 500, throw: false)->post($url, $payload);
    }

    private function appointmentNote(Appointment $a): string
    {
        $lines = ["Website appointment request ({$a->id})", "Service: {$a->appointment}"];
        if (! empty($a->package['title'])) {
            $lines[] = 'Package: '.$a->package['title'];
        }
        $lines[] = 'Preferred: '.($a->appointment_date?->format('d M Y') ?? 'TBC').' '.($a->appointment_time ?? '');
        foreach ($a->add_on_tests ?? [] as $t) {
            $lines[] = '+ '.$t['name'].' (AED '.($t['finalPrice'] ?? 0).')';
        }
        $lines[] = 'Estimated total: AED '.($a->pricing['totalAmount'] ?? 0);
        if ($a->address) {
            $lines[] = 'Address: '.$a->address;
        }

        return implode("\n", array_merge($lines, $this->locationLine($a->location)));
    }

    private function testBookingNote(TestBooking $b): string
    {
        $lines = ["Website lab test booking ({$b->id})", 'Preferred: '.($b->appointment_date?->format('d M Y') ?? 'TBC').' '.($b->appointment_time ?? '')];
        foreach ($b->tests ?? [] as $t) {
            $lines[] = '- '.$t['name'].' (AED '.($t['finalPrice'] ?? 0).')';
        }
        $lines[] = 'Total: AED '.($b->pricing['total'] ?? 0);

        if ($b->address) {
            $lines[] = 'Address: '.$b->address;
        }

        return implode("\n", array_merge($lines, $this->locationLine($b->location)));
    }

    private function contactNote(FormSubmission $f): string
    {
        $label = match ($f->type) {
            'whatsapp' => 'Website WhatsApp chat request',
            'popup' => 'Website pop-up lead',
            default => 'Website contact form',
        };
        $utm = collect($f->data['utm'] ?? [])->map(fn ($v, $k) => "{$k}={$v}")->implode(', ');

        return implode("\n", array_filter([
            "{$label} ({$f->id})",
            $f->service ? "Service: {$f->service}" : null,
            $f->message ? "Message: {$f->message}" : null,
            ! empty($f->data['page']) ? 'Page: '.$f->data['page'] : null,
            $utm !== '' ? "Campaign: {$utm}" : null,
        ]));
    }

    private function locationLine(?array $loc): array
    {
        return ! empty($loc['latitude']) ? ["Location: https://maps.google.com/?q={$loc['latitude']},{$loc['longitude']}"] : [];
    }
}
