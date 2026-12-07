<?php

namespace App\Http\Presenters;

use App\Models\Blog;
use App\Models\KbArticle;
use App\Models\KbCategory;
use App\Models\Page;
use App\Models\LabTest;
use App\Models\Package;
use App\Models\Service;
use Illuminate\Support\Carbon;

/**
 * Turns models into the camelCase JSON shapes the Next.js website expects
 * (see sila-al-shifa/services/*.service.ts).
 */
class Present
{
    public static function date(?Carbon $d): ?string
    {
        return $d?->toIso8601ZuluString('millisecond');
    }

    public static function serviceSummary(Service $s): array
    {
        return [
            'id' => $s->id,
            'title' => $s->title,
            'navLabel' => $s->nav_label,
            'slug' => $s->slug,
            'tagline' => $s->tagline,
            'heroImage' => $s->hero_image,
            'iconKey' => $s->icon_key,
            'intro' => $s->intro,
            'featured' => $s->featured,
            'displayOrder' => $s->display_order,
        ];
    }

    public static function service(Service $s): array
    {
        return self::serviceSummary($s) + [
            'whyChoose' => $s->why_choose,
            'process' => $s->process,
            'offerings' => $s->offerings,
            'metaDescription' => $s->meta_description,
            'seo' => self::seo($s->seo),
            'status' => $s->status,
            'createdAt' => self::date($s->created_at),
            'updatedAt' => self::date($s->updated_at),
        ];
    }

    public static function package(Package $p): array
    {
        return [
            'id' => $p->id,
            'slug' => $p->slug,
            'navLabel' => $p->nav_label,
            'title' => $p->title,
            'tagline' => $p->tagline,
            'heroImage' => $p->hero_image,
            'iconKey' => $p->icon_key,
            'category' => $p->category,
            'description' => $p->description,
            'biomarkers' => $p->biomarkers,
            'preparation' => $p->preparation,
            'homeCollection' => $p->home_collection,
            'reports' => $p->reports,
            'pricing' => $p->pricing,
            'metaDescription' => $p->meta_description,
            'seo' => self::seo($p->seo),
            'status' => $p->status,
            'featured' => $p->featured,
            'displayOrder' => $p->display_order,
            'createdAt' => self::date($p->created_at),
            'updatedAt' => self::date($p->updated_at),
        ];
    }

    public static function test(LabTest $t): array
    {
        return [
            'id' => $t->id,
            'name' => $t->name,
            'slug' => $t->slug,
            'categorySlug' => $t->category_slug,
            'price' => $t->price,
            'discountPrice' => $t->discount_price ?? $t->price,
            'duration' => $t->duration,
            'reportTime' => $t->report_time,
            'sampleType' => $t->sample_type,
            'popular' => $t->popular,
            'featured' => $t->featured,
            'homeCollection' => $t->home_collection,
            'shortDescription' => $t->short_description,
            'description' => $t->description,
            'preparation' => $t->preparation,
            'seoTitle' => $t->seo_title,
            'seoDescription' => $t->seo_description,
            'thumbnail' => $t->thumbnail ?? '',
            'banner' => $t->banner ?? '',
            'gallery' => $t->gallery ?? [],
            'seo' => self::seo($t->seo),
            'status' => $t->status,
            'displayOrder' => $t->display_order,
        ];
    }

    private static function blogCategoryName(?string $slug): ?string
    {
        if (blank($slug)) {
            return null;
        }
        // rescue(): if the blog_categories migration hasn't run yet (the CMS auto-deploys from GitHub
        // without migrating), fall back to the slug as a title instead of breaking every blog API call.
        $names = once(fn () => rescue(fn () => \App\Models\BlogCategory::pluck('name', 'slug')->all(), [], report: false));

        return $names[\Illuminate\Support\Str::slug(trim($slug))] ?? \Illuminate\Support\Str::headline(trim($slug));
    }

    public static function blogSummary(Blog $b): array
    {
        return [
            'id' => $b->id,
            'wordpressId' => $b->wordpress_id,
            'title' => $b->title,
            'slug' => $b->slug,
            'excerpt' => $b->excerpt,
            'featuredImage' => $b->featured_image,
            // Older blogs store the category name ("Health & Wellness"); the site filters by slug.
            'category' => filled($b->category) ? \Illuminate\Support\Str::slug(trim($b->category)) : null,
            'categoryName' => self::blogCategoryName($b->category),
            'readMinutes' => max(1, (int) ceil(str_word_count((string) $b->plain_text_content) / 200)),
            'categories' => $b->categories ?? [],
            'tags' => $b->tags ?? [],
            'author' => $b->author,
            'featured' => (bool) $b->featured,
            'status' => $b->status,
            'publishedAt' => self::date($b->published_at),
            'modifiedAt' => self::date($b->modified_at),
            'wordpressUrl' => $b->wordpress_url,
        ];
    }

    public static function blog(Blog $b): array
    {
        return self::blogSummary($b) + [
            'content' => $b->content,
            'plainTextContent' => $b->plain_text_content,
            'featuredMediaId' => $b->featured_media_id,
            'featuredImageMeta' => $b->featured_image_meta,
            'images' => $b->images ?? [],
            'imageCount' => count($b->images ?? []),
            'seo' => (object) ($b->seo ?? []),
        ];
    }

    /** Normalised SEO block: { title, description, canonical, ogImage, noindex }. */
    public static function seo(?array $seo): array
    {
        return [
            'title' => $seo['title'] ?? null,
            'description' => $seo['description'] ?? null,
            'canonical' => $seo['canonical'] ?? null,
            'ogImage' => $seo['ogImage'] ?? null,
            'noindex' => (bool) ($seo['noindex'] ?? false),
        ];
    }

    public static function page(Page $p, bool $full = true): array
    {
        return [
            'id' => $p->id,
            'title' => $p->title,
            'slug' => $p->slug,
            'subtitle' => $p->subtitle,
            'heroImage' => $p->hero_image,
            'showInFooter' => $p->show_in_footer,
            'publishedAt' => self::date($p->published_at),
            'updatedAt' => self::date($p->updated_at),
        ] + ($full ? ['content' => $p->content, 'seo' => self::seo($p->seo)] : []);
    }

    public static function kbCategory(KbCategory $c, ?int $count = null): array
    {
        return [
            'id' => $c->id,
            'name' => $c->name,
            'slug' => $c->slug,
            'description' => $c->description,
            'icon' => $c->icon,
            'articleCount' => $count ?? $c->articles_count ?? null,
            'seo' => self::seo($c->seo),
        ];
    }

    public static function kbArticle(KbArticle $a, bool $full = true): array
    {
        return [
            'id' => $a->id,
            'question' => $a->question,
            'slug' => $a->slug,
            'answer' => $a->answer,
            'category' => $a->relationLoaded('category') && $a->category
                ? ['name' => $a->category->name, 'slug' => $a->category->slug] : null,
            'url' => $a->relationLoaded('category') && $a->category ? $a->url() : null,
            'updatedAt' => self::date($a->updated_at),
        ] + ($full ? ['body' => $a->body, 'relatedService' => $a->related_service, 'publishedAt' => self::date($a->published_at), 'seo' => self::seo($a->seo)] : []);
    }
}
