<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Appointment;
use App\Models\Blog;
use App\Models\FormSubmission;
use App\Models\LabTest;
use App\Models\Package;
use App\Models\Service;
use App\Models\TestBooking;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
    }

    private function user(Role $role, string $status = 'active'): User
    {
        return User::factory()->create(['role' => $role, 'status' => $status]);
    }

    public static function contentPages(): array
    {
        return [
            ['/admin'], ['/admin/homepage'],
            ['/admin/services'], ['/admin/services/create'],
            ['/admin/packages'], ['/admin/packages/create'],
            ['/admin/lab-tests'], ['/admin/lab-tests/create'],
            ['/admin/test-categories'], ['/admin/blogs'], ['/admin/blogs/create'],
            ['/admin/kb-articles'], ['/admin/kb-articles/create'], ['/admin/kb-categories'], ['/admin/pages'], ['/admin/pages/create'], ['/admin/redirects'], ['/admin/redirects/create'], ['/admin/not-found-logs'], ['/admin/testimonials'], ['/admin/doctors'],
            ['/admin/media'], ['/admin/media/create'], ['/admin/profile'],
        ];
    }

    #[DataProvider('contentPages')]
    public function test_editor_can_open_content_pages(string $url): void
    {
        $this->actingAs($this->user(Role::Editor))->get($url)->assertOk();
    }

    public function test_edit_pages_render_with_seeded_records(): void
    {
        $admin = $this->user(Role::SuperAdmin);
        $this->actingAs($admin);

        $this->get('/admin/services/'.Service::first()->id.'/edit')->assertOk()->assertSee('Doctor At Home');
        $this->get('/admin/packages/'.Package::first()->id.'/edit')->assertOk();
        $this->get('/admin/lab-tests/'.LabTest::first()->id.'/edit')->assertOk();

        $blog = Blog::create(['title' => 'Hello', 'slug' => 'hello', 'content' => '<p>Hi</p>', 'status' => 'published']);
        $this->get('/admin/blogs/'.$blog->id.'/edit')->assertOk();
    }

    public function test_admin_can_open_bookings_and_opening_marks_read(): void
    {
        $appointment = Appointment::create([
            'appointment' => 'Doctor at home', 'customer_name' => 'Jane', 'customer_phone' => '0501234567',
            'customer_email' => 'jane@example.com', 'appointment_date' => now()->addDay(), 'appointment_time' => '10:00',
            'add_on_tests' => [['name' => 'Iron', 'finalPrice' => 13.3]],
            'pricing' => ['packageAmount' => 0, 'addOnTotal' => 13.3, 'totalAmount' => 13.3, 'currency' => 'AED'],
            'location' => ['latitude' => 25.2, 'longitude' => 55.3],
        ]);
        $booking = TestBooking::create([
            'customer_name' => 'Sam', 'customer_phone' => '050', 'tests' => [['id' => 1, 'name' => 'CBC', 'price' => 99, 'finalPrice' => 99]],
            'pricing' => ['subtotal' => 99, 'savings' => 0, 'total' => 99, 'currency' => 'AED'],
        ]);
        $message = FormSubmission::create(['type' => 'contact', 'name' => 'Ali', 'email' => 'a@b.co', 'message' => 'Hello']);

        $this->actingAs($this->user(Role::Admin));
        foreach (['/admin', '/admin/appointments', '/admin/test-bookings', '/admin/form-submissions'] as $url) {
            $this->get($url)->assertOk();
        }

        $this->get("/admin/appointments/{$appointment->id}/edit")->assertOk()->assertSee('Jane')->assertSee('Open in Google Maps');
        $this->get("/admin/test-bookings/{$booking->id}/edit")->assertOk()->assertSee('CBC');
        $this->get("/admin/form-submissions/{$message->id}/edit")->assertOk()->assertSee('Hello');

        $this->assertSame('read', $appointment->fresh()->status);
        $this->assertSame('read', $booking->fresh()->status);
    }

    public function test_editor_cannot_see_patient_data_or_staff(): void
    {
        $appointment = Appointment::create(['appointment' => 'x', 'customer_name' => 'Jane', 'customer_phone' => '050']);
        $this->actingAs($this->user(Role::Editor));

        $this->get('/admin/appointments')->assertForbidden();
        $this->get("/admin/appointments/{$appointment->id}/edit")->assertForbidden();
        $this->get('/admin/test-bookings')->assertForbidden();
        $this->get('/admin/form-submissions')->assertForbidden();
        $this->get('/admin/users')->assertForbidden();
        $this->get('/admin')->assertOk()->assertDontSee('New appointment requests');
    }

    public function test_only_super_admin_manages_staff(): void
    {
        $this->actingAs($this->user(Role::Admin))->get('/admin/users')->assertForbidden();
        $this->actingAs($this->user(Role::SuperAdmin))->get('/admin/users')->assertOk();
        $this->get('/admin/users/create')->assertOk();
    }

    public function test_bookings_cannot_be_created_by_hand(): void
    {
        $this->actingAs($this->user(Role::SuperAdmin))->get('/admin/appointments/create')->assertNotFound();
    }

    public function test_disabled_accounts_and_guests_are_kept_out(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->actingAs($this->user(Role::SuperAdmin, 'inactive'))->get('/admin')->assertForbidden();
    }

    public function test_old_admin_bookmarks_redirect_to_new_screens(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/admin');
        $this->get('/admin/tests')->assertRedirect('/admin/lab-tests');
        $this->get('/admin/website/homepage')->assertRedirect('/admin/homepage');
        $this->get('/admin/forms/contact')->assertStatus(301);
        $this->get('/')->assertRedirect('/admin');
    }
}
