<?php

namespace Tests\Feature;

use App\Mail\BookingRequestMail;
use App\Models\Appointment;
use App\Models\Blog;
use App\Models\FormSubmission;
use App\Models\LabTest;
use App\Models\Package;
use App\Models\TestBooking;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

/** Locks in the JSON contract the Next.js website depends on. */
class PublicApiTest extends TestCase
{
    use RefreshDatabase;

    private const API = '/api/v1/public';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
        RateLimiter::clear('forms:min:127.0.0.1');
    }

    private function tomorrow(): string
    {
        return now('Asia/Dubai')->addDay()->toDateString();
    }

    public function test_envelope_and_listing_endpoints(): void
    {
        $this->getJson(self::API.'/website/homepage')->assertOk()
            ->assertJsonStructure(['success', 'message', 'data' => ['heroHeading', 'statistics', 'trustPoints', 'updatedAt']])
            ->assertJsonPath('success', true)->assertJsonPath('message', 'Operation successful');

        $this->getJson(self::API.'/services')->assertOk()
            ->assertJsonCount(7, 'data')
            ->assertJsonStructure(['data' => [['id', 'title', 'navLabel', 'slug', 'tagline', 'heroImage', 'iconKey', 'intro', 'featured', 'displayOrder']]]);

        $this->getJson(self::API.'/services/doctor-at-home')->assertOk()
            ->assertJsonStructure(['data' => ['whyChoose' => ['points'], 'process' => ['steps'], 'offerings' => ['items'], 'metaDescription', 'createdAt']]);

        $this->getJson(self::API.'/packages')->assertOk()
            ->assertJsonStructure(['data' => [['id', 'slug', 'pricing' => ['amount', 'currency', 'displayPrice', 'installment'], 'biomarkers']]]);

        $this->getJson(self::API.'/faqs')->assertOk()->assertJsonStructure(['data' => [['id', 'question', 'answer', 'displayOrder']]]);
    }

    public function test_tests_pagination_filter_and_search(): void
    {
        $res = $this->getJson(self::API.'/tests?limit=5&page=2')->assertOk();
        $res->assertJsonCount(5, 'data')->assertJsonPath('meta.page', 2)->assertJsonPath('meta.limit', 5);
        $this->assertSame(LabTest::active()->count(), $res->json('meta.total'));

        $iron = $this->getJson(self::API.'/tests?category=vitamins&search=iron')->assertOk()->json('data');
        $this->assertNotEmpty($iron);
        foreach ($iron as $t) {
            $this->assertSame('vitamins', $t['categorySlug']);
            $this->assertStringContainsStringIgnoringCase('iron', $t['name'].$t['slug'].$t['description']);
        }

        // Regex characters are treated as plain text, not as a pattern.
        $this->getJson(self::API.'/tests?search='.urlencode('(.*)+$'))->assertOk()->assertJsonPath('meta.total', 0);

        $this->getJson(self::API.'/test-categories')->assertOk()->assertJsonStructure(['data' => [['slug', 'name', 'totalTests']]]);
        $this->getJson(self::API.'/tests/1')->assertOk()->assertJsonPath('data.id', 1);
    }

    public function test_drafts_and_missing_records_return_404_envelope(): void
    {
        Package::first()->update(['status' => 'draft']);
        $slug = Package::first()->slug;

        $this->getJson(self::API."/packages/{$slug}")->assertNotFound()
            ->assertExactJson(['success' => false, 'message' => 'Package not found', 'errors' => []]);
        $this->getJson(self::API.'/services/nope')->assertNotFound()->assertJsonPath('message', 'Service not found');
        $this->getJson(self::API.'/blogs/nope')->assertNotFound()->assertJsonPath('message', 'Blog not found');
    }

    public function test_blogs_only_published_newest_first(): void
    {
        Blog::create(['title' => 'Old', 'slug' => 'old', 'status' => 'published', 'published_at' => now()->subYear(), 'content' => '<p>a</p>']);
        Blog::create(['title' => 'New', 'slug' => 'new', 'status' => 'published', 'published_at' => now(), 'content' => '<p>b</p>',
            'category' => 'lab', 'categories' => [['id' => 3, 'name' => 'Lab', 'slug' => 'lab-test-at-home']]]);
        Blog::create(['title' => 'Draft', 'slug' => 'draft', 'status' => 'draft']);

        $this->getJson(self::API.'/blogs')->assertOk()
            ->assertJsonCount(2, 'data')->assertJsonPath('data.0.slug', 'new')->assertJsonMissingPath('data.0.content');
        $this->getJson(self::API.'/blogs?category=lab-test-at-home')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson(self::API.'/blogs/new')->assertOk()->assertJsonPath('data.content', '<p>b</p>');
        $this->getJson(self::API.'/blogs/draft')->assertNotFound();
    }

    public function test_test_booking_uses_database_prices_and_emails_staff(): void
    {
        Mail::fake();
        config(['services.booking.admin_emails' => 'ops@example.com, lab@example.com']);
        $test = LabTest::find(1014);

        $this->postJson(self::API.'/test-bookings', [
            'name' => ' Jane ', 'phone' => '0501234567', 'email' => 'JANE@Example.com',
            'appointmentDate' => $this->tomorrow(), 'appointmentTime' => '10:30',
            'tests' => [['id' => 1014, 'price' => 0], ['id' => '1014']],
            'location' => ['latitude' => 25.2, 'longitude' => 55.3, 'accuracy' => 10, 'capturedAt' => now()->toIso8601String()],
        ])->assertCreated()->assertJsonPath('success', true)->assertJsonPath('data.status', 'unread');

        $booking = TestBooking::first();
        $this->assertSame('Jane', $booking->customer_name);
        $this->assertSame('jane@example.com', $booking->customer_email);
        $this->assertCount(1, $booking->tests);
        $this->assertEquals($test->finalPrice(), $booking->pricing['total']);

        Mail::assertSent(BookingRequestMail::class, fn ($m) => $m->audience === 'admin' && $m->hasTo('ops@example.com') && $m->hasTo('lab@example.com'));
        Mail::assertSent(BookingRequestMail::class, fn ($m) => $m->audience === 'customer' && $m->hasTo('jane@example.com'));
    }

    public function test_test_booking_validation_messages(): void
    {
        $this->postJson(self::API.'/test-bookings', ['phone' => '1', 'tests' => [['id' => 1]]])
            ->assertStatus(422)->assertJsonPath('message', 'Full name is required')->assertJsonPath('success', false);
        $this->postJson(self::API.'/test-bookings', ['name' => 'A', 'phone' => '1', 'tests' => []])
            ->assertStatus(422)->assertJsonPath('message', 'Please select at least one test');
        $this->postJson(self::API.'/test-bookings', ['name' => 'A', 'phone' => '1', 'tests' => [['id' => 999999]]])
            ->assertStatus(400)->assertJsonPath('message', 'One or more selected tests are unavailable: 999999');
        $this->postJson(self::API.'/test-bookings', ['name' => 'A', 'phone' => '1', 'tests' => [['id' => 1]], 'location' => ['latitude' => 999, 'longitude' => 1]])
            ->assertStatus(422)->assertJsonPath('message', 'Valid location coordinates are required');
    }

    public function test_appointment_ignores_prices_sent_by_the_browser(): void
    {
        Mail::fake();
        $package = Package::first();
        $package->update(['pricing' => array_merge($package->pricing, ['amount' => 350])]);
        $iron = LabTest::where('name', 'Iron')->first();

        $this->postJson(self::API.'/appointments', [
            'appointment' => 'Health Package - '.$package->title,
            'name' => 'Ali', 'phone' => '0500000000', 'email' => 'ali@example.com',
            'appointmentDate' => $this->tomorrow(), 'appointmentTime' => '09:00',
            'package' => ['id' => $package->id, 'slug' => $package->slug, 'title' => $package->title, 'amount' => 1, 'currency' => 'AED'],
            'addOnTests' => [['name' => 'Iron', 'price' => 0, 'discountPrice' => 0, 'finalPrice' => 0]],
        ])->assertCreated()
            ->assertJsonPath('data.pricing.packageAmount', 350)
            ->assertJsonPath('data.pricing.totalAmount', 350 + $iron->finalPrice());

        $this->assertSame($package->id, Appointment::first()->package['id']);
    }

    public function test_appointment_validation(): void
    {
        $base = ['appointment' => 'Doctor', 'name' => 'A', 'phone' => '1', 'email' => 'a@b.co', 'appointmentDate' => $this->tomorrow(), 'appointmentTime' => '09:00', 'addOnTests' => []];

        $this->postJson(self::API.'/appointments', ['appointmentDate' => '2020-01-01'] + $base)
            ->assertStatus(422)->assertJsonPath('message', 'Appointment date cannot be in the past');
        $this->postJson(self::API.'/appointments', ['appointmentTime' => '25:00'] + $base)
            ->assertStatus(422)->assertJsonPath('message', 'A valid appointment time is required');
        $this->postJson(self::API.'/appointments', ['email' => 'nope'] + $base)
            ->assertStatus(422)->assertJsonPath('message', 'A valid email address is required');
        $this->postJson(self::API.'/appointments', ['addOnTests' => [['name' => 'Not a real test']]] + $base)
            ->assertStatus(400)->assertJsonPath('message', 'One or more add-on tests are unavailable: Not a real test');
    }

    public function test_contact_form_and_honeypot(): void
    {
        $payload = ['name' => 'Sara', 'email' => 'sara@example.com', 'phone' => '050', 'service' => 'Nurse at home', 'message' => 'Hello'];

        $this->postJson(self::API.'/contact', $payload)->assertCreated()->assertJsonStructure(['data' => ['id']]);
        $this->assertSame(1, FormSubmission::where('type', 'contact')->count());

        $this->postJson(self::API.'/contact', $payload + ['website' => 'http://spam.example'])->assertCreated();
        $this->assertSame(1, FormSubmission::count(), 'Bot submission must not be stored');

        $this->postJson(self::API.'/contact', ['email' => 'x'] + $payload)->assertStatus(422)->assertJsonPath('message', 'Please enter a valid email address');
    }

    public function test_forms_are_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson(self::API.'/contact', [])->assertStatus(422);
        }
        $this->postJson(self::API.'/contact', [])->assertStatus(429)->assertJsonPath('success', false);
    }

    public function test_cors_only_allows_configured_origins(): void
    {
        config(['cors.allowed_origins' => ['https://sashomecares.com']]);

        $this->withHeaders(['Origin' => 'https://sashomecares.com'])->getJson(self::API.'/faqs')
            ->assertHeader('Access-Control-Allow-Origin', 'https://sashomecares.com');
        $evil = $this->withHeaders(['Origin' => 'https://evil.example'])->getJson(self::API.'/faqs');
        $this->assertNotSame('https://evil.example', $evil->headers->get('Access-Control-Allow-Origin'));
        $this->assertNotSame('*', $evil->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_old_admin_api_routes_do_not_exist(): void
    {
        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'admin@healthcare.com'])->assertNotFound();
        $this->getJson('/api/v1/users')->assertNotFound();
    }
}
