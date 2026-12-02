<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Filament\Pages\EditHomepage;
use App\Filament\Pages\Settings\SiteDetailsSettings;
use App\Filament\Resources\Appointments\Pages\ListAppointments;
use App\Filament\Resources\Blogs\Pages\CreateBlog;
use App\Filament\Resources\Blogs\Pages\EditBlog;
use App\Filament\Resources\FormSubmissions\Pages\EditFormSubmission;
use App\Filament\Resources\FormSubmissions\Pages\ListFormSubmissions;
use App\Filament\Resources\TestBookings\Pages\ListTestBookings;
use App\Filament\Resources\TestCategories\Pages\EditTestCategory;
use App\Filament\Support\CsvExport;
use App\Mail\TestMail;
use App\Models\Appointment;
use App\Models\Blog;
use App\Models\FormSubmission;
use App\Models\LabTest;
use App\Models\TestBooking;
use App\Models\TestCategory;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;
use Tests\TestCase;

/** Features the old admin had that were added to the new CMS (gap report, 3 Dec 2026). */
class CmsGapFeaturesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
        Filament::setCurrentPanel(Filament::getPanel('admin'));
    }

    private function admin(Role $role = Role::SuperAdmin): User
    {
        $user = User::factory()->create(['role' => $role]);
        $this->actingAs($user);

        return $user;
    }

    // 1-3. Blog tags, author, featured, caption

    public function test_blog_editor_saves_tags_author_featured_and_caption_and_api_serves_them(): void
    {
        $this->admin(Role::Editor);

        Livewire::test(CreateBlog::class)
            ->fillForm([
                'title' => 'IV drip at home', 'slug' => 'iv-drip-at-home', 'status' => 'published', 'content' => '<p>Hi</p>',
                'tags' => ['IV therapy', 'Dubai', 'iv therapy'],
                'author' => ['name' => 'Dr. Sara', 'url' => 'https://sashomecares.com/doctors/sara'],
                'featured' => true,
                'featured_image' => 'https://example.com/a.jpg',
                'featured_image_meta' => ['alt' => 'Nurse with drip', 'caption' => 'IV drip in a Dubai home'],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $blog = Blog::where('slug', 'iv-drip-at-home')->first();
        $this->assertTrue($blog->featured);
        $this->assertSame([['id' => null, 'name' => 'IV therapy', 'slug' => 'iv-therapy'], ['id' => null, 'name' => 'Dubai', 'slug' => 'dubai']], $blog->tags);
        $this->assertSame('Dr. Sara', $blog->author['name']);
        $this->assertSame('IV drip in a Dubai home', $blog->featured_image_meta['caption']);

        $this->getJson('/api/v1/public/blogs/iv-drip-at-home')
            ->assertJsonPath('data.featured', true)
            ->assertJsonPath('data.tags.1.slug', 'dubai')
            ->assertJsonPath('data.author.name', 'Dr. Sara')
            ->assertJsonPath('data.author.url', 'https://sashomecares.com/doctors/sara')
            ->assertJsonPath('data.featuredImageMeta.caption', 'IV drip in a Dubai home');
    }

    public function test_editing_blog_keeps_ids_of_imported_wordpress_tags(): void
    {
        $this->admin();
        $blog = Blog::create(['title' => 'Old', 'slug' => 'old', 'status' => 'published', 'content' => '<p>x</p>',
            'tags' => [['id' => 42, 'name' => 'Lab tests', 'slug' => 'lab-tests']]]);

        Livewire::test(EditBlog::class, ['record' => $blog->getRouteKey()])
            ->assertFormSet(['tags' => ['Lab tests']])
            ->fillForm(['tags' => ['Lab tests', 'Vitamins']])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertSame([
            ['id' => 42, 'name' => 'Lab tests', 'slug' => 'lab-tests'],
            ['id' => null, 'name' => 'Vitamins', 'slug' => 'vitamins'],
        ], $blog->fresh()->tags);
    }

    public function test_blogs_api_can_list_only_featured_posts(): void
    {
        Blog::create(['title' => 'A', 'slug' => 'a', 'status' => 'published', 'content' => '<p>a</p>', 'featured' => true]);
        Blog::create(['title' => 'B', 'slug' => 'b', 'status' => 'published', 'content' => '<p>b</p>']);

        $this->getJson('/api/v1/public/blogs?featured=1')->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'a');
        $this->getJson('/api/v1/public/blogs')->assertJsonCount(2, 'data')->assertJsonPath('data.1.featured', false);
    }

    // 4. Test category image + active switch

    public function test_inactive_test_categories_are_hidden_and_image_is_served(): void
    {
        $this->admin(Role::Editor);
        LabTest::query()->update(['status' => 'active']);
        $slugs = LabTest::whereNotNull('category_slug')->distinct()->pluck('category_slug');
        $this->assertGreaterThanOrEqual(2, $slugs->count(), 'seed data needs two categories with tests');

        [$shown, $hidden] = [$slugs[0], $slugs[1]];
        $shownCat = TestCategory::updateOrCreate(['slug' => $shown], ['name' => 'Shown']);
        $hiddenCat = TestCategory::updateOrCreate(['slug' => $hidden], ['name' => 'Hidden']);

        Livewire::test(EditTestCategory::class, ['record' => $shownCat->getRouteKey()])
            ->fillForm(['image' => 'https://example.com/blood.png'])->call('save')->assertHasNoFormErrors();
        Livewire::test(EditTestCategory::class, ['record' => $hiddenCat->getRouteKey()])
            ->fillForm(['is_active' => false])->call('save')->assertHasNoFormErrors();

        $data = collect($this->getJson('/api/v1/public/test-categories')->assertOk()->json('data'))->keyBy('slug');
        $this->assertFalse($data->has($hidden));
        $this->assertSame('https://example.com/blood.png', $data[$shown]['image']);
        $this->assertTrue(TestCategory::create(['name' => 'New', 'slug' => 'new-cat'])->fresh()->is_active);
    }

    // 5-7. Site settings

    public function test_site_settings_are_saved_and_served_publicly(): void
    {
        $this->admin(Role::Admin);
        $this->get('/admin/settings/site')->assertOk()->assertSee('Send test email');

        Livewire::test(SiteDetailsSettings::class)
            ->fillForm([
                'contact' => ['name' => 'SAS Homecare', 'tagline' => 'Care at home', 'email' => 'info@sashomecares.com', 'phone' => '+971547306263', 'whatsapp' => '971547306263', 'address' => 'Karama, Dubai'],
                'analytics' => ['googleAnalyticsId' => 'G-ABC123XYZ', 'metaPixelId' => '123456789012345'],
                'theme' => ['primaryColor' => '#0f766e', 'defaultMode' => 'dark'],
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->getJson('/api/v1/public/site')->assertOk()
            ->assertJsonPath('data.contact.tagline', 'Care at home')
            ->assertJsonPath('data.contact.whatsapp', '971547306263')
            ->assertJsonPath('data.analytics.googleAnalyticsId', 'G-ABC123XYZ')
            ->assertJsonPath('data.analytics.metaPixelId', '123456789012345')
            ->assertJsonPath('data.theme.primaryColor', '#0f766e')
            ->assertJsonPath('data.theme.defaultMode', 'dark')
            ->assertJsonPath('data.seo.siteName', 'Sila Al Shifa Home Healthcare');
    }

    public function test_site_settings_reject_bad_tracking_ids_and_editors_cannot_open_them(): void
    {
        $this->admin(Role::Admin);
        Livewire::test(SiteDetailsSettings::class)
            ->fillForm(['analytics' => ['googleAnalyticsId' => "G-1');alert(1)//", 'metaPixelId' => 'abc']])
            ->call('save')
            ->assertHasFormErrors(['analytics.googleAnalyticsId', 'analytics.metaPixelId']);

        $this->admin(Role::Editor);
        $this->get('/admin/settings/site')->assertForbidden();
    }

    public function test_site_api_has_defaults_and_no_secrets(): void
    {
        $json = $this->getJson('/api/v1/public/site')->assertOk()
            ->assertJsonPath('data.analytics.googleAnalyticsId', '')
            ->assertJsonPath('data.theme.defaultMode', 'light')
            ->json();

        $text = json_encode($json);
        foreach (['password', 'token', 'secret', 'apiKey', 'smtp'] as $word) {
            $this->assertStringNotContainsStringIgnoringCase($word, $text);
        }
    }

    // 8. Send test email

    public function test_send_test_email_uses_the_server_mailer(): void
    {
        Mail::fake();
        $this->admin(Role::Admin);

        Livewire::test(SiteDetailsSettings::class)
            ->callAction('testEmail', ['to' => 'ops@example.com'])
            ->assertHasNoActionErrors()
            ->assertNotified();

        Mail::assertSent(TestMail::class, fn (TestMail $m) => $m->hasTo('ops@example.com'));
    }

    // 9. CSV export

    public function test_messages_csv_export_respects_the_type_filter_and_shows_career_fields(): void
    {
        $this->admin(Role::Admin);
        FormSubmission::create(['type' => 'career', 'name' => 'Nadia', 'email' => 'n@example.com', 'phone' => '+971500000001', 'message' => 'CV attached',
            'data' => ['position' => 'Registered nurse', 'experience' => '5 years']]);
        FormSubmission::create(['type' => 'contact', 'name' => 'Omar', 'message' => '=HYPERLINK("http://evil")']);

        $csv = $this->downloadCsv(Livewire::test(ListFormSubmissions::class)->filterTable('type', 'career'));
        $this->assertStringContainsString('Received,Type,Name,Email,Phone,Service,Position,Experience,Message,Status', $csv);
        $this->assertStringContainsString('Registered nurse', $csv);
        $this->assertStringContainsString('5 years', $csv);
        $this->assertStringContainsString('+971500000001', $csv);
        $this->assertStringNotContainsString('Omar', $csv);

        $all = $this->downloadCsv(Livewire::test(ListFormSubmissions::class));
        $this->assertStringContainsString('"\'=HYPERLINK', $all, 'formula cells are neutralised');
    }

    public function test_career_position_and_experience_show_in_list_and_view(): void
    {
        $this->admin(Role::Admin);
        $career = FormSubmission::create(['type' => 'career', 'name' => 'Nadia', 'data' => ['position' => 'Physiotherapist', 'experience' => '3 years']]);

        Livewire::test(ListFormSubmissions::class)->filterTable('type', 'career')
            ->assertTableColumnVisible('data.position')
            ->assertTableColumnStateSet('data.position', 'Physiotherapist', $career)
            ->assertTableColumnStateSet('data.experience', '3 years', $career);
        Livewire::test(ListFormSubmissions::class)->assertTableColumnHidden('data.position');

        $this->get('/admin/form-submissions/'.$career->id.'/edit')->assertOk()->assertSee('Physiotherapist')->assertSee('3 years');
    }

    public function test_appointments_and_test_bookings_export_csv(): void
    {
        $this->admin(Role::Admin);
        Appointment::create(['appointment' => 'Doctor at home', 'customer_name' => 'Jane', 'customer_phone' => '0501234567',
            'pricing' => ['totalAmount' => 250, 'currency' => 'AED']]);
        TestBooking::create(['customer_name' => 'Sam', 'customer_phone' => '0507654321', 'tests' => [['name' => 'CBC'], ['name' => 'Vitamin D']],
            'pricing' => ['total' => 199, 'currency' => 'AED']]);

        $a = $this->downloadCsv(Livewire::test(ListAppointments::class));
        $this->assertStringContainsString('Jane', $a);
        $this->assertStringContainsString('250', $a);

        $t = $this->downloadCsv(Livewire::test(ListTestBookings::class));
        $this->assertStringContainsString('CBC; Vitamin D', $t);
        $this->assertStringContainsString('199', $t);
    }

    public function test_csv_cell_flattening(): void
    {
        $this->assertSame("'@SUM(A1)", CsvExport::cell('@SUM(A1)'));
        $this->assertSame('+971 50 123 4567', CsvExport::cell('+971 50 123 4567'));
        $this->assertSame('-12.5', CsvExport::cell(-12.5));
        $this->assertSame('Yes', CsvExport::cell(true));
        $this->assertSame('{"a":1}', CsvExport::cell(['a' => 1]));
    }

    // 11. Homepage FAQ heading

    public function test_homepage_faq_heading_is_editable_and_served(): void
    {
        $this->admin(Role::Editor);
        Livewire::test(EditHomepage::class)
            ->fillForm(['heroHeading' => 'Care at home', 'faqTitle' => 'Questions families ask us', 'faqEyebrow' => 'FAQ'])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->getJson('/api/v1/public/website/homepage')
            ->assertJsonPath('data.faqTitle', 'Questions families ask us')
            ->assertJsonPath('data.faqEyebrow', 'FAQ');
    }

    private function downloadCsv($livewire): string
    {
        $livewire->callAction('exportCsv')->assertFileDownloaded();
        $effects = $livewire->effects['download'] ?? null;
        $this->assertNotNull($effects, 'export should trigger a download');

        return base64_decode($effects['content']);
    }
}
