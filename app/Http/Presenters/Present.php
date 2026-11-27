<?php

namespace App\Http\Presenters;

use App\Models\Blog;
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
            'status' => $t->status,
            'displayOrder' => $t->display_order,
        ];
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
            'category' => $b->category,
            'categories' => $b->categories ?? [],
            'tags' => $b->tags ?? [],
            'author' => $b->author,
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
}
