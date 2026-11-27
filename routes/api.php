<?php

use App\Http\Controllers\Api\V1\Public\ContentController;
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
    Route::get('blogs/{slug}', [ContentController::class, 'blog']);

    Route::get('faqs', [ContentController::class, 'faqs']);

    Route::middleware('throttle:public-forms')->group(function () {
        Route::post('contact', [SubmissionController::class, 'contact']);
        Route::post('appointments', [SubmissionController::class, 'appointment']);
        Route::post('test-bookings', [SubmissionController::class, 'testBooking']);
    });
});
