<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/admin');

// Old admin (Next.js on Vercel) addresses → the same screens in the new admin, so bookmarks keep working.
$legacyAdmin = [
    'admin/dashboard' => '/admin',
    'admin/forms/contact' => '/admin/form-submissions?tableFilters[type][value]=contact',
    'admin/forms/bookings' => '/admin/form-submissions?tableFilters[type][value]=booking',
    'admin/forms/careers' => '/admin/form-submissions?tableFilters[type][value]=career',
    'admin/forms/newsletter' => '/admin/form-submissions?tableFilters[type][value]=newsletter',
    'admin/tests' => '/admin/lab-tests',
    'admin/categories' => '/admin/test-categories',
    'admin/website/homepage' => '/admin/homepage',
    'admin/website/faqs' => '/admin/kb-articles',
    'admin/website/seo' => '/admin/settings/seo',
    'admin/settings' => '/admin/settings/seo',
];
foreach ($legacyAdmin as $from => $to) {
    Route::redirect($from, $to, 301);
}
Route::redirect('login', '/admin/login', 301);
