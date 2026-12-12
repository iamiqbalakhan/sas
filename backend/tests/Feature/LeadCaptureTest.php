<?php

namespace Tests\Feature;

use App\Mail\LeadMail;
use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\Setting;
use App\Models\TestBooking;
use App\Models\LabTest;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

/** WhatsApp micro-form, timed pop-up leads, and typed home addresses on bookings. */
class LeadCaptureTest extends TestCase
{
    use RefreshDatabase;

    private const API = '/api/v1/public';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
        Mail::fake();
        RateLimiter::clear('forms:min:127.0.0.1');
        RateLimiter::clear('forms:hour:127.0.0.1');
    }

    private function enableCrm(): void
    {
        Setting::put('telecrm', [
            'enabled' => true, 'enterpriseId' => 'ent123', 'token' => encrypt('secret-token'),
            'fields' => ['name' => 'name', 'phone' => 'phone', 'email' => 'email', 'source' => 'lead_source', 'service' => ''],
        ]);
    }

    public function test_contact_form_emails_staff_the_full_record(): void
    {
        config(['services.booking.admin_emails' => 'leads@example.com, other@example.com']);

        $this->postJson(self::API.'/contact', [
            'name' => 'Layla Haddad', 'email' => 'layla@example.com', 'phone' => '+971501112233',
            'service' => 'Nurse at Home', 'message' => 'Need a nurse for my father',
        ])->assertCreated();

        Mail::assertSent(LeadMail::class, 1);
        Mail::assertSent(LeadMail::class, function (LeadMail $m) {
            $html = $m->render();

            return $m->hasTo('leads@example.com') && $m->hasTo('other@example.com')
                && $m->submission->type === 'contact' && $m->hasReplyTo('layla@example.com')
                && str_contains($html, 'Layla Haddad') && str_contains($html, '+971501112233')
                && str_contains($html, 'Need a nurse for my father') && str_contains($html, 'Nurse at Home');
        });
    }

    public function test_quick_lead_emails_staff(): void
    {
        config(['services.booking.admin_emails' => 'leads@example.com']);

        $this->postJson(self::API.'/leads', ['name' => 'Omar', 'phone' => '+971501234567', 'source' => 'popup', 'page' => 'https://sashomecares.com/'])->assertCreated();

        Mail::assertSent(LeadMail::class, fn (LeadMail $m) => $m->hasTo('leads@example.com')
            && $m->submission->type === 'popup' && str_contains($m->render(), 'Website pop-up'));
    }

    public function test_no_lead_email_without_admin_addresses(): void
    {
        config(['services.booking.admin_emails' => '']);
        $this->postJson(self::API.'/leads', ['name' => 'Omar', 'phone' => '+971501234567', 'source' => 'popup'])->assertCreated();
        Mail::assertNothingSent();
    }

    public function test_whatsapp_lead_is_saved_and_sent_to_telecrm(): void
    {
        $this->enableCrm();
        Http::fake(['next-api.telecrm.in/*' => Http::response(['status' => 'LEAD_CREATED'], 200)]);

        $this->postJson(self::API.'/leads', [
            'name' => 'Omar', 'phone' => '+971501234567', 'source' => 'whatsapp', 'service' => 'Doctor at Home',
            'page' => 'https://sashomecares.com/services/doctor-at-home', 'utm' => ['source' => 'google', 'campaign' => 'dubai-doctor'],
        ])->assertCreated()->assertJsonPath('success', true);

        $lead = FormSubmission::sole();
        $this->assertSame('whatsapp', $lead->type);
        $this->assertSame('https://sashomecares.com/services/doctor-at-home', $lead->data['page']);
        $this->assertSame('google', $lead->data['utm']['source']);

        Http::assertSent(fn (Request $r) => $r['fields']['lead_source'] === 'Website - WhatsApp'
            && $r['fields']['phone'] === '+971501234567'
            && str_contains($r['actions'][0]['text'], 'Website WhatsApp chat request')
            && str_contains($r['actions'][0]['text'], 'Page: https://sashomecares.com/services/doctor-at-home')
            && str_contains($r['actions'][0]['text'], 'campaign=dubai-doctor'));
        $this->assertSame('synced', $lead->fresh()->crm_status);
    }

    public function test_popup_lead_accepts_text_plain_json_body(): void
    {
        $this->call('POST', self::API.'/leads', [], [], [], ['CONTENT_TYPE' => 'text/plain;charset=UTF-8', 'HTTP_ACCEPT' => 'application/json'],
            json_encode(['name' => 'Sara', 'phone' => '050 765 4321', 'source' => 'popup']))
            ->assertCreated();

        $this->assertSame('popup', FormSubmission::sole()->type);
    }

    public function test_lead_validation_and_honeypot(): void
    {
        $this->postJson(self::API.'/leads', ['name' => 'A', 'phone' => 'abc', 'source' => 'spam'])
            ->assertStatus(422)
            ->assertJsonPath('errors', ['Please enter your name', 'Please enter a valid phone number', 'Invalid lead source']);

        $this->postJson(self::API.'/leads', ['name' => 'Bot', 'phone' => '0501234567', 'source' => 'popup', 'website' => 'http://spam'])
            ->assertCreated();
        $this->assertSame(0, FormSubmission::count());
    }

    public function test_site_endpoint_serves_lead_capture_settings(): void
    {
        $this->getJson(self::API.'/site')->assertOk()
            ->assertJsonPath('data.leadCapture.popup.enabled', true)
            ->assertJsonPath('data.leadCapture.popup.delays', [10, 30, 50])
            ->assertJsonPath('data.leadCapture.popup.hidePaths', ['/book-appointment', '/contact'])
            ->assertJsonPath('data.leadCapture.whatsapp.formEnabled', true);

        Setting::put('leads', ['popup' => ['enabled' => true, 'delays' => '50, 1, 20, 20', 'hidePaths' => "/a\r\n/b/"]]);
        $this->getJson(self::API.'/site')
            ->assertJsonPath('data.leadCapture.popup.delays', [3, 20, 50])
            ->assertJsonPath('data.leadCapture.popup.hidePaths', ['/a', '/b/']);

        Setting::put('leads', ['popup' => ['enabled' => false]]);
        $this->getJson(self::API.'/site')->assertJsonPath('data.leadCapture.popup.enabled', false);
    }

    public function test_bookings_accept_typed_address_without_location(): void
    {
        $this->postJson(self::API.'/appointments', [
            'appointment' => 'Nurse at Home', 'name' => 'Lina', 'phone' => '0501112222', 'email' => 'lina@example.com',
            'address' => 'Flat 1203, Marina Heights, Dubai Marina',
            'appointmentDate' => now('Asia/Dubai')->addDay()->toDateString(), 'appointmentTime' => '11:00',
        ])->assertCreated();
        $a = Appointment::sole();
        $this->assertSame('Flat 1203, Marina Heights, Dubai Marina', $a->address);
        $this->assertNull($a->location);

        $test = LabTest::active()->first();
        $this->postJson(self::API.'/test-bookings', [
            'name' => 'Lina', 'phone' => '0501112222', 'tests' => [['id' => $test->id]],
            'address' => 'Villa 12, Street 4, Al Barsha',
        ])->assertCreated();
        $this->assertSame('Villa 12, Street 4, Al Barsha', TestBooking::sole()->address);
    }

    public function test_appointment_email_is_optional(): void
    {
        $this->postJson(self::API.'/appointments', [
            'appointment' => 'Doctor at Home', 'name' => 'Rami', 'phone' => '0503334444', 'email' => '',
            'address' => 'Villa 3, Mirdif',
            'appointmentDate' => now('Asia/Dubai')->addDay()->toDateString(), 'appointmentTime' => '12:00',
        ])->assertCreated();
        $this->assertNull(Appointment::sole()->customer_email);
    }

    public function test_test_booking_address_is_in_the_crm_note(): void
    {
        $this->enableCrm();
        Http::fake(['next-api.telecrm.in/*' => Http::response(['status' => 'LEAD_CREATED'], 200)]);
        $test = LabTest::active()->first();

        $this->postJson(self::API.'/test-bookings', [
            'name' => 'Lina', 'phone' => '0501112222', 'tests' => [['id' => $test->id]], 'address' => 'Villa 12, Al Barsha',
        ])->assertCreated();

        Http::assertSent(fn (Request $r) => str_contains($r['actions'][0]['text'], 'Address: Villa 12, Al Barsha'));
    }

    public function test_admin_can_open_leads_settings_page(): void
    {
        $admin = \App\Models\User::factory()->create(['role' => \App\Enums\Role::Admin, 'status' => 'active']);
        $this->actingAs($admin)->get('/admin/settings/leads')->assertOk()->assertSee('Leads &amp; pop-up', false);
    }
}
