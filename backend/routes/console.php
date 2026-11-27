<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Retry website leads that haven't reached TeleCRM yet.
// Needs the Hostinger cron job: * * * * * php /path/to/backend/artisan schedule:run
\Illuminate\Support\Facades\Schedule::command('sas:telecrm-sync')->everyTenMinutes()->withoutOverlapping();
