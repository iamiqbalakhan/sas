<?php

use App\Http\Controllers\Api\V1\Public\CmsController;
use App\Http\Controllers\Api\V1\Public\ContentController;
use App\Http\Controllers\Api\V1\Public\SeoController;
use App\Http\Controllers\Api\V1\Public\SubmissionController;
use App\Support\ApiResponse;
use Illuminate\Support\Facades\Route;

/*
| Public API used by the Next.js website (sila-al-shifa).
| Base URL for the website: NEXT_PUBLIC_API_URL=https://<backend-domain>/api/v1/public
*/

Route::get('/', fn () => ApiResponse::ok(['message' => 'SAS Homecare API v1']));

Route::prefix('v1/public')->middleware('throttle:public-read')->group(function () {
    Route::get('website/homepage', [ContentController::class, 'homepage']);

    Route::get('services', [ContentController::class, 'services']);
    Route::get('services/{slug}', [ContentController::class, 'service']);

    Route::get('packages', [ContentController::class, 'packages']);
    Route::get('packages/{slug}', [ContentController::class, 'package']);

    Route::get('tests', [ContentController::class, 'tests']);
    Route::get('tests/{id}', [ContentController::class, 'test']);
    Route::get('test-categories', [ContentController::class, 'testCategories']);

    Route::get('blogs', [ContentController::class, 'blogs']);
    Route::get('blog-categories', [ContentController::class, 'blogCategories']);
    Route::get('blogs/{slug}', [ContentController::class, 'blog']);

    Route::get('faqs', [ContentController::class, 'faqs']);

    Route::get('pages', [CmsController::class, 'pages']);
    Route::get('pages/{slug}', [CmsController::class, 'page']);

    Route::get('knowledge-base', [CmsController::class, 'knowledgeBase']);
    Route::get('knowledge-base/{category}', [CmsController::class, 'kbCategory']);
    Route::get('knowledge-base/{category}/{slug}', [CmsController::class, 'kbArticle']);

    // SEO / AI
    Route::get('site', [SeoController::class, 'site']);
    Route::get('redirects', [SeoController::class, 'redirects']);
    Route::get('sitemap', [SeoController::class, 'sitemap']);
    Route::get('llms.txt', [SeoController::class, 'llms']);
    Route::get('llms-full.txt', [SeoController::class, 'llmsFull']);
    Route::middleware('throttle:public-beacons')->group(function () {
        Route::post('not-found', [SeoController::class, 'notFound']);
        Route::post('redirect-hit', [SeoController::class, 'redirectHit']);
    });

    Route::middleware('throttle:public-forms')->group(function () {
        Route::post('contact', [SubmissionController::class, 'contact']);
        Route::post('appointments', [SubmissionController::class, 'appointment']);
        Route::post('test-bookings', [SubmissionController::class, 'testBooking']);
        Route::post('leads', [SubmissionController::class, 'lead']);
    });
});
