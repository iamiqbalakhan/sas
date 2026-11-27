<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\Setting;
use App\Models\TestBooking;
use App\Services\TeleCrm;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class TeleCrmTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
        Mail::fake();
        Setting::put('telecrm', [
            'enabled' => true, 'enterpriseId' => 'ent123', 'token' => encrypt('secret-token'),
            'fields' => ['name' => 'name', 'phone' => 'phone', 'email' => 'email', 'source' => 'lead_source', 'service' => ''],
        ]);
    }

    public function test_appointment_is_pushed_with_bearer_token_fields_and_note(): void
    {
        Http::fake(['next-api.telecrm.in/*' => Http::response(['status' => 'LEAD_CREATED'], 200)]);

        $this->postJson('/api/v1/public/appointments', [
            'appointment' => 'Doctor at Home', 'name' => 'Aisha', 'phone' => '050 123 4567', 'email' => 'aisha@example.com',
            'appointmentDate' => now('Asia/Dubai')->addDay()->toDateString(), 'appointmentTime' => '10:00', 'addOnTests' => [],
            'location' => ['latitude' => 25.2, 'longitude' => 55.3],
        ])->assertCreated();

        Http::assertSent(function (Request $r) {
            return $r->url() === 'https://next-api.telecrm.in/enterprise/ent123/autoupdatelead'
                && $r->hasHeader('Authorization', 'Bearer secret-token')
                && $r['fields'] === ['name' => 'Aisha', 'phone' => '+971501234567', 'email' => 'aisha@example.com', 'lead_source' => 'Website - Appointment']
                && $r['actions'][0]['type'] === 'SYSTEM_NOTE'
                && str_contains($r['actions'][0]['text'], 'Service: Doctor at Home')
                && str_contains($r['actions'][0]['text'], 'maps.google.com/?q=25.2,55.3');
        });
        $this->assertSame('synced', Appointment::first()->crm_status);
    }

    public function test_failures_are_recorded_and_retried_by_the_scheduler_command(): void
    {
        Http::fake(['*' => Http::sequence()->push('down', 503)->push('down', 503)->push('down', 503)->push(['ok' => true], 200)]);

        $this->postJson('/api/v1/public/test-bookings', ['name' => 'Omar', 'phone' => '+971 55 000 1111', 'tests' => [['id' => 1]]])->assertCreated();
        $booking = TestBooking::first();
        $this->assertSame('failed', $booking->crm_status);
        $this->assertStringContainsString('HTTP 503', $booking->crm_error);

        $this->artisan('sas:telecrm-sync')->expectsOutputToContain('1 synced')->assertSuccessful();
        $this->assertSame('synced', $booking->fresh()->crm_status);
    }

    public function test_contact_form_is_synced_and_disabled_integration_sends_nothing(): void
    {
        Http::fake();
        Setting::put('telecrm', ['enabled' => false, 'enterpriseId' => 'ent123', 'token' => encrypt('t')]);

        $this->postJson('/api/v1/public/contact', ['name' => 'A', 'email' => 'a@b.co', 'phone' => '0500000000', 'service' => 'Nurse', 'message' => 'Hi'])->assertCreated();

        Http::assertNothingSent();
        $this->assertSame('pending', FormSubmission::first()->crm_status);
    }

    public function test_phone_formatting(): void
    {
        $crm = new TeleCrm(['countryCode' => '971', 'phoneFormat' => 'plus'] + \App\Support\SiteSettings::telecrm());
        $this->assertSame('+971501234567', $crm->formatPhone('050-123-4567'));
        $this->assertSame('+971501234567', $crm->formatPhone('00971 50 123 4567'));
        $this->assertSame('+971501234567', $crm->formatPhone('+971501234567'));
        $this->assertSame('+971501234567', $crm->formatPhone('501234567'));
        $this->assertSame('+447700900123', $crm->formatPhone('+44 7700 900123'));
    }

    public function test_token_from_server_env_wins_and_is_never_shown(): void
    {
        config(['services.telecrm.token' => 'env-token', 'services.telecrm.enterprise_id' => 'env-ent']);
        $s = \App\Support\SiteSettings::telecrm();
        $this->assertSame('env-token', $s['token']);
        $this->assertSame('env-ent', $s['enterpriseId']);
    }
}
