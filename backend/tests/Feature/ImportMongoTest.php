<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Blog;
use App\Models\KbArticle;
use App\Models\Package;
use App\Models\User;
use App\Models\WebsiteSection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ImportMongoTest extends TestCase
{
    use RefreshDatabase;

    public function test_imports_mongo_export_and_is_repeatable(): void
    {
        $dir = base_path('tests/fixtures/mongo');

        $this->artisan('sas:import-mongo', ['dir' => $dir])->assertSuccessful();
        $this->artisan('sas:import-mongo', ['dir' => $dir])->assertSuccessful(); // second run updates, no duplicates

        $appointment = Appointment::find('3f2b9c1e-7a4d-4e8b-9c2a-1b3d5f7a9c0e');
        $this->assertSame('Fatima', $appointment->customer_name);
        $this->assertSame('confirmed', $appointment->status);
        $this->assertSame('2026-05-30 08:15:00', $appointment->created_at->utc()->format('Y-m-d H:i:s'));
        $this->assertSame(1, Appointment::count());

        // Staff accounts that the old seed bug wrote into "packages" are skipped, never imported.
        $this->assertSame(1, Package::count());
        $this->assertEquals(499, Package::find('womens-health')->pricing['amount']);
        $this->assertSame(0, User::count());

        $this->assertSame('Live heading', WebsiteSection::find('homepage')->data['heroHeading']);
        $this->assertSame(2, KbArticle::where('show_on_homepage', true)->count());
        $this->getJson('/api/v1/public/faqs')->assertJsonCount(2, 'data')->assertJsonPath('data.0.question', 'Do you cover Sharjah?');

        $blog = Blog::where('slug', 'lab-test-at-home-dubai-marina')->first();
        $this->assertSame('Lab Test at Home Dubai Marina – Fast', $blog->title);
        $this->assertStringNotContainsString('<script', $blog->content);
        $this->getJson('/api/v1/public/blogs?category=lab-test-at-home')->assertJsonPath('data.0.slug', 'lab-test-at-home-dubai-marina');
    }
}
