<?php

namespace App\Providers;

use App\Models;
use App\Policies\ContentPolicy;
use App\Policies\PatientDataPolicy;
use App\Policies\UserPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        foreach ([Models\Service::class, Models\Package::class, Models\LabTest::class, Models\TestCategory::class,
            Models\Blog::class, Models\Page::class, Models\KbCategory::class, Models\KbArticle::class, Models\Redirect::class, Models\NotFoundLog::class, Models\Doctor::class, Models\Testimonial::class, Models\Media::class,
            Models\WebsiteSection::class] as $model) {
            Gate::policy($model, ContentPolicy::class);
        }
        foreach ([Models\Appointment::class, Models\TestBooking::class, Models\FormSubmission::class] as $model) {
            Gate::policy($model, PatientDataPolicy::class);
        }
        Gate::policy(Models\User::class, UserPolicy::class);

        // Website reads (Next.js also caches these, so this is generous).
        RateLimiter::for('public-read', fn (Request $r) => Limit::perMinute(300)->by($r->ip()));

        // 404 / redirect beacons from the website server.
        RateLimiter::for('public-beacons', fn (Request $r) => Limit::perMinute(120)->by($r->ip()));

        // Booking / contact forms: stop spam floods without bothering real visitors.
        RateLimiter::for('public-forms', fn (Request $r) => [
            Limit::perMinute(5)->by('forms:min:'.$r->ip()),
            Limit::perHour(30)->by('forms:hour:'.$r->ip()),
        ]);
    }
}
