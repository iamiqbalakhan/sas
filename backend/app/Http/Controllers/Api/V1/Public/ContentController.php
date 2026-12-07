<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Presenters\Present;
use App\Models\Blog;
use App\Models\KbArticle;
use App\Models\LabTest;
use App\Models\Package;
use App\Models\Service;
use App\Models\TestCategory;
use App\Models\WebsiteSection;
use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ContentController extends Controller
{
    public function homepage(): JsonResponse
    {
        $section = WebsiteSection::find('homepage');
        if (! $section) {
            return ApiResponse::fail('Homepage content not found', 404);
        }

        return ApiResponse::ok(($section->data ?? []) + ['updatedAt' => Present::date($section->updated_at)]);
    }

    public function services(Request $request): JsonResponse
    {
        $limit = $this->limit($request, 20, 50);

        $services = Service::active()
            ->when($request->query('featured') === 'true', fn (Builder $q) => $q->where('featured', true))
            ->when($this->search($request), fn (Builder $q, string $s) => $this->like($q, ['title', 'nav_label', 'slug', 'tagline', 'meta_description'], $s))
            ->orderBy('display_order')->orderByDesc('created_at')
            ->limit($limit)->get();

        return ApiResponse::ok($services->map(fn ($s) => Present::serviceSummary($s))->values());
    }

    public function service(string $slug): JsonResponse
    {
        $service = Service::active()->where('slug', $slug)->first();

        return $service ? ApiResponse::ok(Present::service($service)) : ApiResponse::fail('Service not found', 404);
    }

    public function packages(Request $request): JsonResponse
    {
        $limit = $this->limit($request, 50, 50);

        $packages = Package::active()
            ->when($request->query('category'), fn (Builder $q, $c) => $q->where('category', $c))
            ->when($request->query('featured') === 'true', fn (Builder $q) => $q->where('featured', true))
            ->when($this->search($request), fn (Builder $q, string $s) => $this->like($q, ['title', 'nav_label', 'slug', 'tagline', 'meta_description'], $s))
            ->orderBy('display_order')->orderByDesc('created_at')
            ->limit($limit)->get();

        return ApiResponse::ok($packages->map(fn ($p) => Present::package($p))->values());
    }

    public function package(string $slug): JsonResponse
    {
        $package = Package::active()->where('slug', $slug)->first();

        return $package ? ApiResponse::ok(Present::package($package)) : ApiResponse::fail('Package not found', 404);
    }

    public function tests(Request $request): JsonResponse
    {
        $sortable = ['createdAt' => 'created_at', 'name' => 'name', 'price' => 'price', 'displayOrder' => 'display_order'];
        $sortBy = $sortable[$request->query('sortBy')] ?? 'created_at';
        $sortOrder = $request->query('sortOrder') === 'asc' ? 'asc' : 'desc';

        $page = LabTest::active()
            ->when($request->query('category'), fn (Builder $q, $c) => $q->where('category_slug', $c))
            ->when($this->search($request), fn (Builder $q, string $s) => $this->like($q, ['name', 'slug', 'description'], $s))
            ->orderBy($sortBy, $sortOrder)->orderBy('id')
            ->paginate($this->limit($request, 10, 100), ['*'], 'page', max(1, (int) $request->query('page', 1)));

        return ApiResponse::ok(collect($page->items())->map(fn ($t) => Present::test($t))->values(), ApiResponse::meta($page));
    }

    public function test(string $id): JsonResponse
    {
        $test = LabTest::active()->whereKey($id)->first();

        return $test ? ApiResponse::ok(Present::test($test)) : ApiResponse::fail('Test not found', 404);
    }

    /** Categories that have active tests. Categories switched off in the admin are left out. */
    public function testCategories(): JsonResponse
    {
        $all = TestCategory::all()->keyBy('slug');

        $categories = LabTest::active()
            ->whereNotNull('category_slug')->where('category_slug', '!=', '')
            ->selectRaw('category_slug, count(*) as total')
            ->groupBy('category_slug')->get()
            ->reject(fn ($row) => isset($all[$row->category_slug]) && ! $all[$row->category_slug]->is_active)
            ->map(fn ($row) => [
                'slug' => $row->category_slug,
                'name' => $all[$row->category_slug]->name ?? Str::headline($row->category_slug),
                'image' => $all[$row->category_slug]->image ?? null,
                'icon' => $all[$row->category_slug]->icon ?? null,
                'totalTests' => (int) $row->total,
            ])
            ->sortBy('name')->values();

        return ApiResponse::ok($categories);
    }

    public function blogs(Request $request): JsonResponse
    {
        $page = Blog::published()
            ->when($request->boolean('featured'), fn (Builder $q) => $q->where('featured', true))
            ->when($request->query('category'), fn (Builder $q, $c) => $q->where(fn ($w) => $this->inCategory($w, (string) $c)))
            ->when($this->search($request), fn (Builder $q, string $s) => $this->like($q, ['title', 'excerpt', 'plain_text_content'], $s))
            ->orderByDesc('published_at')->orderByDesc('created_at')
            ->paginate($this->limit($request, 10, 100), ['*'], 'page', max(1, (int) $request->query('page', 1)));

        return ApiResponse::ok(collect($page->items())->map(fn ($b) => Present::blogSummary($b))->values(), ApiResponse::meta($page));
    }

    /** Active blog categories that have at least one published blog, in admin order. */
    public function blogCategories(): JsonResponse
    {
        // Count by slug: older blogs store the category name ("Health & Wellness", "Vitamin ").
        $counts = [];
        foreach (Blog::published()->whereNotNull('category')->selectRaw('category, count(*) as total')->groupBy('category')->pluck('total', 'category') as $raw => $total) {
            $slug = Str::slug(trim((string) $raw));
            $counts[$slug] = ($counts[$slug] ?? 0) + (int) $total;
        }

        $rows = rescue(fn () => \App\Models\BlogCategory::where('is_active', true)->orderBy('display_order')->orderBy('name')->get(), collect(), report: false);
        $categories = $rows
            ->filter(fn ($c) => ($counts[$c->slug] ?? 0) > 0)
            ->map(fn ($c) => ['name' => $c->name, 'slug' => $c->slug, 'totalBlogs' => (int) $counts[$c->slug]])
            ->values();

        return ApiResponse::ok($categories);
    }

    public function blog(string $slug): JsonResponse
    {
        $blog = Blog::published()->where('slug', $slug)->first();

        return $blog ? ApiResponse::ok(Present::blog($blog)) : ApiResponse::fail('Blog not found', 404);
    }

    /** Homepage FAQ = knowledge-base articles flagged "show on homepage". */
    public function faqs(): JsonResponse
    {
        $faqs = KbArticle::published()->where('show_on_homepage', true)
            ->orderBy('display_order')->orderBy('created_at')->get()
            ->values()
            ->map(fn (KbArticle $a, int $i) => [
                'id' => 'faq-'.$a->id,
                'question' => $a->question,
                'answer' => $a->answer,
                'displayOrder' => $i + 1,
            ]);

        return ApiResponse::ok($faqs);
    }

    /** Matches the primary category or any entry in the WordPress categories list. */
    private function inCategory(Builder $q, string $slug): Builder
    {
        // Match the slug and any stored name that slugs to it (older blogs store names).
        $slug = Str::slug(trim($slug));
        $raw = Blog::query()->whereNotNull('category')->distinct()->pluck('category')
            ->filter(fn ($c) => Str::slug(trim((string) $c)) === $slug)->push($slug)->unique()->values()->all();
        $q->whereIn('category', $raw);

        return $q->getConnection()->getDriverName() === 'sqlite'
            ? $q->orWhere('categories', 'like', '%"slug":'.json_encode($slug).'%')
            : $q->orWhereJsonContains('categories', ['slug' => $slug]);
    }

    private function limit(Request $request, int $default, int $max): int
    {
        return min($max, max(1, (int) ($request->query('limit') ?: $default)));
    }

    private function search(Request $request): ?string
    {
        $s = trim((string) $request->query('search', ''));

        return $s === '' ? null : Str::limit($s, 100, '');
    }

    /** Case-insensitive "contains" search; the term is bound, never used as a pattern. */
    private function like(Builder $q, array $columns, string $term): Builder
    {
        $escaped = '%'.addcslashes($term, '%_\\').'%';

        return $q->where(function (Builder $w) use ($columns, $escaped) {
            foreach ($columns as $col) {
                $w->orWhere($col, 'like', $escaped);
            }
        });
    }
}
