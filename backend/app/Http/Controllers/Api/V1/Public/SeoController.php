<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\KbArticle;
use App\Models\KbCategory;
use App\Models\NotFoundLog;
use App\Models\Package;
use App\Models\Page;
use App\Models\Redirect;
use App\Models\Service;
use App\Support\ApiResponse;
use App\Support\LlmsTxt;
use App\Support\SiteSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SeoController extends Controller
{
    /** Site-wide SEO + AI-crawler settings the website uses for <head>, JSON-LD and robots.txt. */
    public function site(): JsonResponse
    {
        $ai = SiteSettings::ai();

        return ApiResponse::ok([
            'seo' => SiteSettings::seo(),
            // Contact details, tagline, analytics IDs and theme from Admin → Settings → Site settings.
            ...SiteSettings::site(),
            // WhatsApp micro-form and timed pop-up from Admin → Settings → Leads & pop-up.
            'leadCapture' => SiteSettings::leadCapture(),
            'robots' => [
                'aiCrawlers' => collect($ai['allowedCrawlers'])->map(fn ($allowed) => (bool) $allowed),
                'disallow' => array_values($ai['disallowPaths'] ?? []),
            ],
            'llmsEnabled' => (bool) $ai['llmsEnabled'],
            'footerPages' => Page::published()->where('show_in_footer', true)->orderBy('display_order')->get(['title', 'slug'])
                ->map(fn ($p) => ['title' => $p->title, 'href' => '/'.$p->slug]),
        ]);
    }

    /** Active redirects for the website middleware (cached; changes clear the cache). */
    public function redirects(): JsonResponse
    {
        $map = Cache::rememberForever('redirects:map', fn () => Redirect::where('is_active', true)
            ->get(['source_path', 'target', 'status_code', 'match_prefix'])
            ->map(fn ($r) => ['from' => $r->source_path, 'to' => $r->target, 'status' => $r->status_code, 'prefix' => $r->match_prefix])
            ->values()->all());

        return ApiResponse::ok($map);
    }

    /** Called by the website when a redirect fires, to count hits. */
    public function redirectHit(Request $request): JsonResponse
    {
        $path = Redirect::normalize((string) $request->input('from'));
        Redirect::where('source_path', $path)->update(['hits' => DB::raw('hits + 1'), 'last_hit_at' => now()]);

        return ApiResponse::ok(['ok' => true]);
    }

    /** Called by the website's 404 page. */
    public function notFound(Request $request): JsonResponse
    {
        // The website sends this with navigator.sendBeacon (JSON as text/plain, so no CORS preflight).
        if (! $request->isJson() && ($raw = json_decode($request->getContent(), true)) && is_array($raw)) {
            $request->merge($raw);
        }
        $data = $request->validate([
            'path' => 'required|string|max:500',
            'referrer' => 'nullable|string|max:1000',
            'userAgent' => 'nullable|string|max:500',
        ]);
        $path = Redirect::normalize($data['path']);

        // Ignore obvious asset/probe noise.
        if (preg_match('#\.(php|env|git|ini|sql|bak|map|ico|png|jpe?g|webp|svg|css|js)$|/wp-(admin|login|json)|xmlrpc#i', $path)) {
            return ApiResponse::ok(['logged' => false]);
        }

        $log = NotFoundLog::firstOrNew(['path' => $path]);
        $log->fill([
            'hits' => ($log->exists ? $log->hits + 1 : 1),
            'last_referrer' => $data['referrer'] ?? $log->last_referrer,
            'last_user_agent' => Str::limit((string) ($data['userAgent'] ?? ''), 490, ''),
            'first_seen_at' => $log->first_seen_at ?? now(),
            'last_seen_at' => now(),
            'is_resolved' => false,
        ])->save();

        return ApiResponse::ok(['logged' => true]);
    }

    /** Every public URL with its last-modified date, for sitemap.xml. */
    public function sitemap(): JsonResponse
    {
        $noindex = fn ($m) => ! ($m->seo['noindex'] ?? false);
        $url = fn (string $path, $updated, float $priority, string $freq) => [
            'path' => $path, 'lastModified' => $updated?->toIso8601String(), 'priority' => $priority, 'changeFrequency' => $freq,
        ];

        $urls = collect()
            ->merge(Service::active()->get()->filter($noindex)->map(fn ($s) => $url('/services/'.$s->slug, $s->updated_at, 0.9, 'weekly')))
            ->merge(Package::active()->get()->filter($noindex)->map(fn ($p) => $url('/packages/'.$p->slug, $p->updated_at, 0.8, 'weekly')))
            ->merge(Blog::published()->get()->filter($noindex)->map(fn ($b) => $url('/blogs/'.$b->slug, $b->modified_at ?? $b->updated_at, 0.7, 'monthly')))
            ->merge(Page::published()->get()->filter($noindex)->map(fn ($p) => $url('/'.$p->slug, $p->updated_at, 0.5, 'monthly')))
            ->merge(KbCategory::where('is_active', true)->whereHas('articles', fn ($q) => $q->where('status', 'published'))->get()
                ->map(fn ($c) => $url('/knowledge-base/'.$c->slug, $c->updated_at, 0.6, 'weekly')))
            ->merge(KbArticle::published()->with('category')->get()->filter($noindex)->map(fn ($a) => $url($a->url(), $a->updated_at, 0.6, 'monthly')));

        return ApiResponse::ok($urls->values());
    }

    public function llms(): Response
    {
        abort_unless(SiteSettings::ai()['llmsEnabled'], 404);

        return response(LlmsTxt::summary(), 200, ['Content-Type' => 'text/plain; charset=utf-8', 'Cache-Control' => 'public, max-age=3600']);
    }

    public function llmsFull(): Response
    {
        abort_unless(SiteSettings::ai()['llmsEnabled'], 404);

        return response(LlmsTxt::full(), 200, ['Content-Type' => 'text/plain; charset=utf-8', 'Cache-Control' => 'public, max-age=3600']);
    }
}
