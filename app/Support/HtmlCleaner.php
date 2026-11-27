<?php

namespace App\Support;

use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

/**
 * Removes scripts, event handlers and other unsafe markup from blog HTML.
 * The website renders blog content with dangerouslySetInnerHTML, so this is
 * what stops a stolen admin account from planting scripts on the public site.
 */
class HtmlCleaner
{
    public static function clean(?string $html): ?string
    {
        if ($html === null || $html === '') {
            return $html;
        }

        static $sanitizer;
        $sanitizer ??= new HtmlSanitizer(
            (new HtmlSanitizerConfig)
                ->allowSafeElements()
                ->allowElement('iframe', ['src', 'width', 'height', 'title', 'allow', 'allowfullscreen', 'frameborder'])
                ->allowLinkSchemes(['https', 'http', 'mailto', 'tel'])
                ->allowMediaSchemes(['https', 'http'])
                ->allowRelativeLinks()
                ->allowRelativeMedias()
                ->withMaxInputLength(2_000_000)
        );

        $clean = $sanitizer->sanitize($html);

        // Only allow embedded videos from YouTube / Vimeo.
        return preg_replace_callback('#<iframe\b[^>]*>.*?</iframe>#is', function ($m) {
            return preg_match('#src="https://(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com)/#i', $m[0]) ? $m[0] : '';
        }, $clean);
    }
}
