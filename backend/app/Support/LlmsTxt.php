<?php

namespace App\Support;

use App\Models\Blog;
use App\Models\KbArticle;
use App\Models\KbCategory;
use App\Models\LabTest;
use App\Models\Package;
use App\Models\Page;
use App\Models\Service;
use Illuminate\Support\Str;

/**
 * Builds /llms.txt (short index, llmstxt.org format) and /llms-full.txt
 * (the full text of the site) from live CMS content, so AI assistants
 * (ChatGPT, Claude, Perplexity, Gemini...) can quote accurate, current facts.
 */
class LlmsTxt
{
    public static function summary(): string
    {
        $seo = SiteSettings::seo();
        $ai = SiteSettings::ai();
        $base = $seo['siteUrl'];
        $org = $seo['organization'];
        $inc = $ai['include'];

        $out = ["# {$seo['siteName']}", '', '> '.self::oneLine($ai['summary']), ''];
        $out = array_merge($out, self::facts($ai, $org), ['']);
        if (filled($ai['extraInstructions'])) {
            $out[] = trim($ai['extraInstructions']);
            $out[] = '';
        }

        if ($inc['services'] ?? true) {
            $out[] = '## Services';
            $out[] = '';
            foreach (Service::active()->orderBy('display_order')->get() as $s) {
                $out[] = "- [{$s->title}]({$base}/services/{$s->slug}): ".self::oneLine($s->meta_description ?: $s->tagline);
            }
            $out[] = '';
        }

        if ($inc['packages'] ?? true) {
            $out[] = '## Health packages';
            $out[] = '';
            foreach (Package::active()->orderBy('display_order')->get() as $p) {
                $price = self::price($p);
                $out[] = "- [{$p->title}]({$base}/packages/{$p->slug}): ".self::oneLine($p->tagline).($price ? " Price: {$price}." : '');
            }
            $out[] = "- [Create your own lab test package]({$base}/create-your-own-test): choose from ".number_format(LabTest::active()->count()).' individual lab tests with home sample collection.';
            $out[] = '';
        }

        if ($inc['knowledgeBase'] ?? true) {
            foreach (KbCategory::where('is_active', true)->orderBy('display_order')->get() as $cat) {
                $articles = $cat->publishedArticles()->get();
                if ($articles->isEmpty()) {
                    continue;
                }
                $out[] = "## Knowledge base: {$cat->name}";
                $out[] = '';
                foreach ($articles as $a) {
                    $out[] = "- [{$a->question}]({$base}/knowledge-base/{$cat->slug}/{$a->slug}): ".self::oneLine(Str::limit($a->answer, 220));
                }
                $out[] = '';
            }
        }

        if ($inc['pages'] ?? true) {
            $pages = Page::published()->orderBy('display_order')->get();
            $out[] = '## About';
            $out[] = '';
            $out[] = "- [About us]({$base}/about)";
            $out[] = "- [Contact and booking]({$base}/contact): phone {$org['phone']}, email {$org['email']}";
            foreach ($pages as $p) {
                $out[] = "- [{$p->title}]({$base}/{$p->slug})".($p->subtitle ? ': '.self::oneLine($p->subtitle) : '');
            }
            $out[] = '';
        }

        if ($inc['blogs'] ?? true) {
            $blogs = Blog::published()->orderByDesc('published_at')->limit(50)->get();
            if ($blogs->isNotEmpty()) {
                $out[] = '## Optional';
                $out[] = '';
                foreach ($blogs as $b) {
                    $out[] = "- [{$b->title}]({$base}/blogs/{$b->slug}): ".self::oneLine(Str::limit((string) $b->excerpt, 200));
                }
                $out[] = '';
            }
        }

        $out[] = "Full text of this site for AI systems: {$base}/llms-full.txt";

        return implode("\n", $out)."\n";
    }

    public static function full(): string
    {
        $seo = SiteSettings::seo();
        $ai = SiteSettings::ai();
        $base = $seo['siteUrl'];
        $inc = $ai['include'];

        $out = ["# {$seo['siteName']} — full site content", '', '> '.self::oneLine($ai['summary']), ''];
        $out = array_merge($out, self::facts($ai, $seo['organization']), ['']);

        if ($inc['services'] ?? true) {
            foreach (Service::active()->orderBy('display_order')->get() as $s) {
                $out[] = "## {$s->title}";
                $out[] = "URL: {$base}/services/{$s->slug}";
                $out[] = '';
                $out[] = self::oneLine($s->tagline);
                foreach ([$s->intro, $s->process, $s->offerings] as $block) {
                    if (! empty($block['heading'])) {
                        $out[] = '';
                        $out[] = "### {$block['heading']}";
                    }
                    if (! empty($block['paragraph'])) {
                        $out[] = self::oneLine($block['paragraph']);
                    }
                    foreach (($block['steps'] ?? $block['items'] ?? []) as $item) {
                        $out[] = '- '.($item['title'] ?? '').(isset($item['detail']) ? ': '.self::oneLine($item['detail']) : '');
                    }
                }
                foreach ($s->why_choose['points'] ?? [] as $pt) {
                    $out[] = '- '.($pt['title'] ?? '').': '.self::oneLine($pt['detail'] ?? '');
                }
                $out[] = '';
            }
        }

        if ($inc['packages'] ?? true) {
            foreach (Package::active()->orderBy('display_order')->get() as $p) {
                $out[] = "## {$p->title}";
                $out[] = "URL: {$base}/packages/{$p->slug}";
                if ($price = self::price($p)) {
                    $out[] = "Price: {$price}";
                }
                $out[] = '';
                $out[] = self::oneLine($p->description ?: $p->tagline);
                foreach ($p->biomarkers['categories'] ?? [] as $group) {
                    $out[] = '- '.($group['title'] ?? '').': '.implode(', ', $group['items'] ?? []);
                }
                $out[] = '';
            }
        }

        if ($inc['knowledgeBase'] ?? true) {
            $out[] = '## Knowledge base';
            $out[] = '';
            foreach (KbArticle::published()->with('category')->orderBy('kb_category_id')->orderBy('display_order')->get() as $a) {
                $out[] = "### {$a->question}";
                $out[] = "URL: {$base}{$a->url()}";
                $out[] = '';
                $out[] = trim($a->answer);
                if ($a->body) {
                    $out[] = '';
                    $out[] = self::htmlToText($a->body);
                }
                $out[] = '';
            }
        }

        if ($inc['pages'] ?? true) {
            foreach (Page::published()->orderBy('display_order')->get() as $p) {
                $out[] = "## {$p->title}";
                $out[] = "URL: {$base}/{$p->slug}";
                $out[] = '';
                $out[] = self::htmlToText((string) $p->content);
                $out[] = '';
            }
        }

        if ($inc['blogs'] ?? true) {
            foreach (Blog::published()->orderByDesc('published_at')->limit(100)->get() as $b) {
                $out[] = "## {$b->title}";
                $out[] = "URL: {$base}/blogs/{$b->slug}";
                $out[] = '';
                $out[] = self::htmlToText((string) $b->content);
                $out[] = '';
            }
        }

        if ($inc['tests'] ?? false) {
            $out[] = '## Lab test price list';
            $out[] = '';
            foreach (LabTest::active()->orderBy('name')->get() as $t) {
                $out[] = "- {$t->name}: AED ".number_format($t->finalPrice(), 2).($t->report_time ? ", report in {$t->report_time}" : '');
            }
            $out[] = '';
        }

        return implode("\n", $out)."\n";
    }

    private static function facts(array $ai, array $org): array
    {
        $lines = array_map(fn ($f) => '- '.trim($f), array_filter($ai['keyFacts'] ?? []));
        $address = trim(implode(', ', array_filter([$org['streetAddress'] ?? null, $org['locality'] ?? null])));
        if ($address) {
            $lines[] = "- Address: {$address}";
        }
        if (! empty($org['phone'])) {
            $lines[] = "- Phone / WhatsApp: {$org['phone']}";
        }
        if (! empty($org['email'])) {
            $lines[] = "- Email: {$org['email']}";
        }

        return $lines;
    }

    private static function price(Package $p): ?string
    {
        $amount = (float) ($p->pricing['amount'] ?? 0);

        return $amount > 0 ? ($p->pricing['currency'] ?? 'AED').' '.number_format($amount, 0) : null;
    }

    private static function oneLine(?string $text): string
    {
        return trim(preg_replace('/\s+/', ' ', (string) $text));
    }

    /** Minimal HTML → Markdown-ish text: keeps headings, list items and paragraphs. */
    public static function htmlToText(string $html): string
    {
        $html = preg_replace('#<h([1-6])[^>]*>(.*?)</h\1>#is', "\n\n#### $2\n\n", $html);
        $html = preg_replace('#<li[^>]*>(.*?)</li>#is', "\n- $1", $html);
        $html = preg_replace('#<(br|/p|/div|/ul|/ol|/blockquote)\s*/?>#i', "\n", $html);
        $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = preg_replace("/[ \t]+/", ' ', $text);

        return trim(preg_replace("/\n\s*\n\s*\n+/", "\n\n", $text));
    }
}
