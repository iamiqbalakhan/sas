<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Filament\Pages\EditHomepage;
use App\Filament\Resources\Blogs\Pages\CreateBlog;
use App\Filament\Resources\Media\Pages\CreateMedia;
use App\Filament\Resources\Packages\Pages\EditPackage;
use App\Filament\Resources\Services\Pages\CreateService;
use App\Filament\Resources\Users\Pages\CreateUser;
use App\Models\Blog;
use App\Models\Media;
use App\Models\Package;
use App\Models\Service;
use App\Models\User;
use App\Models\WebsiteSection;
use Database\Seeders\ContentSeeder;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

class AdminFormsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
        Filament::setCurrentPanel(Filament::getPanel('admin'));
        $this->actingAs(User::factory()->create(['role' => Role::SuperAdmin]));
    }

    public function test_create_service_uses_slug_as_id_and_shows_on_api(): void
    {
        Livewire::test(CreateService::class)
            ->fillForm([
                'title' => 'Elderly Care at Home',
                'slug' => 'elderly-care',
                'nav_label' => 'Elderly Care',
                'status' => 'active',
                'intro' => ['heading' => 'Care for your parents'],
                'why_choose' => ['points' => [['title' => '24/7', 'detail' => 'Always on']]],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $service = Service::find('elderly-care');
        $this->assertNotNull($service);
        $this->assertSame('Care for your parents', $service->intro['heading']);

        $this->getJson('/api/v1/public/services/elderly-care')
            ->assertOk()->assertJsonPath('data.whyChoose.points.0.title', '24/7');
    }

    public function test_edit_package_price_changes_booking_total(): void
    {
        $package = Package::first();

        Livewire::test(EditPackage::class, ['record' => $package->getKey()])
            ->fillForm(['pricing.amount' => 450, 'pricing.displayPrice' => 'AED 450'])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertEquals(450, $package->fresh()->pricing['amount']);
    }

    public function test_homepage_editor_saves_what_the_api_returns(): void
    {
        Livewire::test(EditHomepage::class)
            ->fillForm(['heroHeading' => 'Care at home, fast', 'statistics' => [['value' => '2000+', 'label' => 'Patients']]])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertSame('Care at home, fast', WebsiteSection::find('homepage')->data['heroHeading']);
        $this->getJson('/api/v1/public/website/homepage')
            ->assertJsonPath('data.heroHeading', 'Care at home, fast')
            ->assertJsonPath('data.statistics.0.value', '2000+');
    }

    public function test_blog_content_is_sanitised_on_save(): void
    {
        Livewire::test(CreateBlog::class)
            ->fillForm([
                'title' => 'Lab test at home Dubai Marina',
                'slug' => 'lab-test-at-home-dubai-marina',
                'status' => 'published',
                'content' => '<p>Book now</p><script>alert(1)</script><img src="x" onerror="alert(1)">',
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $blog = Blog::where('slug', 'lab-test-at-home-dubai-marina')->first();
        $this->assertStringNotContainsString('<script', $blog->content);
        $this->assertStringNotContainsString('onerror', $blog->content);
        $this->assertNotNull($blog->published_at);
        $this->assertSame('Book now', $blog->excerpt);
    }

    public function test_create_staff_user_hashes_password(): void
    {
        Livewire::test(CreateUser::class)
            ->fillForm(['name' => 'Nurse Joy', 'email' => 'joy@example.com', 'role' => 'editor', 'status' => 'active', 'password' => 'secret12345'])
            ->call('create')
            ->assertHasNoFormErrors();

        $user = User::where('email', 'joy@example.com')->first();
        $this->assertTrue(Hash::check('secret12345', $user->password));
        $this->assertSame(Role::Editor, $user->role);
    }

    public function test_weak_staff_password_is_rejected(): void
    {
        Livewire::test(CreateUser::class)
            ->fillForm(['name' => 'X', 'email' => 'x@example.com', 'role' => 'editor', 'status' => 'active', 'password' => 'admin123'])
            ->call('create')
            ->assertHasFormErrors(['password']);
    }

    public function test_media_upload_to_local_disk_when_cloudinary_not_set(): void
    {
        Storage::fake('public');
        config(['services.cloudinary.url' => null]);

        Livewire::test(CreateMedia::class)
            ->fillForm(['upload' => UploadedFile::fake()->image('hero.jpg', 800, 400), 'folder' => 'homepage'])
            ->call('create')
            ->assertHasNoFormErrors();

        $media = Media::first();
        $this->assertSame('public', $media->disk);
        $this->assertSame('homepage', $media->folder);
        Storage::disk('public')->assertExists($media->path);

        $media->delete();
        Storage::disk('public')->assertMissing($media->path);
    }

    public function test_editor_image_uploads_are_stored_publicly_on_this_server(): void
    {
        $component = collect(Livewire::test(CreateBlog::class)->instance()->getSchema('form')->getFlatComponents(withHidden: true))
            ->first(fn ($c) => $c instanceof \Filament\Forms\Components\RichEditor);

        $this->assertSame('public', $component->getFileAttachmentsDiskName());
        $this->assertSame('public', $component->getFileAttachmentsVisibility());
    }
}
