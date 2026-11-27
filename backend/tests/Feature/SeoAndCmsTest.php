<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Filament\Pages\Settings\AiSettings;
use App\Filament\Pages\Settings\SeoSettings;
use App\Models\Blog;
use App\Models\KbArticle;
use App\Models\KbCategory;
use App\Models\LabTest;
use App\Models\NotFoundLog;
use App\Models\Page;
use App\Models\Redirect;
use App\Models\Service;
use App\Models\User;
use App\Support\LabTestCsv;
use Database\Seeders\ContentSeeder;
use Database\Seeders\RedirectSeeder;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class SeoAndCmsTest extends TestCase
{
    use RefreshDatabase;

    private const API = '/api/v1/public';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([ContentSeeder::class, RedirectSeeder::class]);
    }

    public function test_wordpress_urls_redirect_to_new_pages(): void
    {
        $cases = [
            'https://sashomecares.com/service/doctor-at-home/' => '/services/doctor-at-home',
            '/product/iv-nad-100mg' => '/services/iv-therapy-at-home',
            '/product/some-future-product' => '/create-your-own-test',
            '/lab-test-at-home-dubai-marina/' => '/blogs/lab-test-at-home-dubai-marina',
            '/about-us' => '/about',
            '/tag/anything/at/all' => '/blogs',
        ];
        foreach ($cases as $from => $to) {
            $this->assertSame($to, Redirect::resolve($from)?->target, "{$from} should go to {$to}");
        }
        $this->assertNull(Redirect::resolve('/services/doctor-at-home'));
        $this->assertNull(Redirect::resolve('/productivity')); // prefix rules match whole path segments only

        $map = $this->getJson(self::API.'/redirects')->assertOk()->json('data');
        $this->assertContains(['from' => '/about-us', 'to' => '/about', 'status' => 301, 'prefix' => false], $map);
    }

    public function test_404s_are_logged_counted_and_fixed_by_a_redirect(): void
    {
        $this->postJson(self::API.'/not-found', ['path' => '/old-offer/', 'referrer' => 'https://google.com'])->assertOk();
        $this->call('POST', self::API.'/not-found', [], [], [], ['CONTENT_TYPE' => 'text/plain'], json_encode(['path' => '/old-offer?utm=x']))->assertOk();
        $this->postJson(self::API.'/not-found', ['path' => '/wp-login.php'])->assertJsonPath('data.logged', false);

        $log = NotFoundLog::where('path', '/old-offer')->first();
        $this->assertSame(2, $log->hits);
        $this->assertSame(1, NotFoundLog::count());

        Redirect::create(['source_path' => '/old-offer/', 'target' => '/packages/full-body-check-up']);
        $this->assertTrue($log->fresh()->is_resolved);
        $this->getJson(self::API.'/redirects')->assertJsonFragment(['from' => '/old-offer', 'to' => '/packages/full-body-check-up']);

        $this->postJson(self::API.'/redirect-hit', ['from' => '/old-offer'])->assertOk();
        $this->assertSame(1, Redirect::where('source_path', '/old-offer')->value('hits'));
    }

    public function test_knowledge_base_api_and_homepage_faq(): void
    {
        $cat = KbCategory::where('slug', 'lab-tests-at-home')->first();
        $a = KbArticle::create(['kb_category_id' => $cat->id, 'question' => 'Do I need to fast before a lipid test?', 'slug' => 'fasting-lipid-test',
            'answer' => 'Usually 9–12 hours of fasting is recommended.', 'body' => '<p>Water is fine.</p><script>x()</script>', 'status' => 'published', 'related_service' => 'lab-test-at-home']);
        KbArticle::create(['kb_category_id' => $cat->id, 'question' => 'Draft question', 'slug' => 'draft', 'answer' => 'x', 'status' => 'draft']);

        $this->assertStringNotContainsString('<script', $a->fresh()->body);

        $index = $this->getJson(self::API.'/knowledge-base')->assertOk()->json('data.categories');
        $this->assertSame(['general', 'lab-tests-at-home'], collect($index)->pluck('slug')->all()); // empty categories hidden

        $this->getJson(self::API.'/knowledge-base?search=fast')->assertJsonPath('data.results.0.slug', 'fasting-lipid-test')
            ->assertJsonPath('data.results.0.url', '/knowledge-base/lab-tests-at-home/fasting-lipid-test');
        $this->getJson(self::API.'/knowledge-base/lab-tests-at-home')->assertOk()->assertJsonCount(1, 'data.articles');
        $this->getJson(self::API.'/knowledge-base/lab-tests-at-home/fasting-lipid-test')->assertOk()
            ->assertJsonPath('data.relatedService', 'lab-test-at-home')->assertJsonPath('data.category.name', 'Lab tests at home');
        $this->getJson(self::API.'/knowledge-base/lab-tests-at-home/draft')->assertNotFound();

        $this->getJson(self::API.'/faqs')->assertJsonCount(3, 'data'); // only "show on homepage" ones
    }

    public function test_pages_api(): void
    {
        $this->getJson(self::API.'/pages/privacy-policy')->assertNotFound(); // seeded as draft
        Page::where('slug', 'privacy-policy')->update(['status' => 'published', 'content' => '<p>We protect your data.</p>']);
        $this->getJson(self::API.'/pages/privacy-policy')->assertOk()->assertJsonPath('data.content', '<p>We protect your data.</p>');
        $this->getJson(self::API.'/site')->assertJsonPath('data.footerPages.0.href', '/privacy-policy');
    }

    public function test_site_settings_sitemap_and_noindex(): void
    {
        $this->getJson(self::API.'/site')->assertOk()
            ->assertJsonPath('data.seo.organization.phone', '+971547306263')
            ->assertJsonPath('data.robots.aiCrawlers.GPTBot', true)
            ->assertJsonPath('data.llmsEnabled', true);

        Service::where('slug', 'specialized-care')->update(['seo' => ['noindex' => true]]);
        $paths = collect($this->getJson(self::API.'/sitemap')->assertOk()->json('data'))->pluck('path');
        $this->assertContains('/services/doctor-at-home', $paths);
        $this->assertNotContains('/services/specialized-care', $paths);
        $this->assertContains('/knowledge-base/general', $paths);
    }

    public function test_llms_txt_is_built_from_live_content(): void
    {
        Blog::create(['title' => 'Lab test at home in Dubai Marina', 'slug' => 'marina', 'status' => 'published', 'content' => '<h2>Fast</h2><p>Same day.</p>']);

        $txt = $this->get(self::API.'/llms.txt')->assertOk()->assertHeader('Content-Type', 'text/plain; charset=utf-8')->getContent();
        $this->assertStringStartsWith('# Sila Al Shifa Home Healthcare', $txt);
        $this->assertStringContainsString('> Sila Al Shifa Home Healthcare (SAS Homecares) is a DHA-licensed', $txt);
        $this->assertStringContainsString('- [Doctor At Home Services](https://sashomecares.com/services/doctor-at-home)', $txt);
        $this->assertStringContainsString('## Knowledge base: General', $txt);
        $this->assertStringContainsString('(https://sashomecares.com/blogs/marina)', $txt);

        $full = $this->get(self::API.'/llms-full.txt')->assertOk()->getContent();
        $this->assertStringContainsString('#### Fast', $full);
        $this->assertStringContainsString('Same day.', $full);
    }

    public function test_settings_pages_save_and_are_restricted(): void
    {
        Filament::setCurrentPanel(Filament::getPanel('admin'));
        $admin = User::factory()->create(['role' => Role::Admin]);
        $this->actingAs($admin);

        foreach (['/admin/settings/seo', '/admin/settings/ai'] as $url) {
            $this->get($url)->assertOk();
        }
        $this->get('/admin/settings/telecrm')->assertForbidden(); // super admin only

        Livewire::test(SeoSettings::class)->fillForm(['organization.rating.value' => '4.9', 'organization.sameAs' => ['https://instagram.com/sashomecares']])
            ->call('save')->assertHasNoFormErrors();
        $this->getJson(self::API.'/site')->assertJsonPath('data.seo.organization.sameAs.0', 'https://instagram.com/sashomecares');

        Livewire::test(AiSettings::class)->fillForm(['summary' => 'We are the best home care in Dubai.', 'allowedCrawlers.GPTBot' => false])
            ->call('save')->assertHasNoFormErrors();
        $this->getJson(self::API.'/site')->assertJsonPath('data.robots.aiCrawlers.GPTBot', false)->assertJsonPath('data.robots.aiCrawlers.ClaudeBot', true);
        $this->assertStringContainsString('> We are the best home care in Dubai.', $this->get(self::API.'/llms.txt')->getContent());

        $this->actingAs(User::factory()->create(['role' => Role::Editor]))->get('/admin/settings/seo')->assertForbidden();
    }

    public function test_lab_test_csv_import_adds_and_updates(): void
    {
        $iron = LabTest::where('name', 'Iron')->first();
        $csv = tempnam(sys_get_temp_dir(), 'csv');
        file_put_contents($csv, "\xEF\xBB\xBFName,Category,Price,Discount Price,Popular\n"
            ."Iron,Vitamins & Nutrition,AED 25,,yes\n"
            ."Brand New Panel,Wellness Panels,\"1,200\",999,no\n"
            ."Missing price,,,,\n");

        $r = LabTestCsv::import($csv);

        $this->assertSame(['created' => 1, 'updated' => 1], ['created' => $r['created'], 'updated' => $r['updated']]);
        $this->assertCount(1, $r['errors']);
        $this->assertEquals(25, $iron->fresh()->price);
        $this->assertTrue($iron->fresh()->popular);
        $new = LabTest::where('slug', 'brand-new-panel')->first();
        $this->assertEquals(1200, $new->price);
        $this->assertSame('wellness-panels', $new->category_slug);
    }
}
