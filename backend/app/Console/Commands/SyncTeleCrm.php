<?php

namespace App\Console\Commands;

use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\TestBooking;
use App\Services\TeleCrm;
use Illuminate\Console\Command;

class SyncTeleCrm extends Command
{
    protected $signature = 'sas:telecrm-sync {--all : Also resend leads that were already synced (backfill)} {--limit=200}';

    protected $description = 'Send pending / failed website leads to TeleCRM (runs every 10 minutes from the scheduler)';

    public function handle(TeleCrm $crm): int
    {
        if (! $crm->isEnabled()) {
            $this->warn('TeleCRM is not enabled or not configured (Admin → Settings → TeleCRM).');

            return self::SUCCESS;
        }

        $ok = $failed = 0;
        foreach ([Appointment::class, TestBooking::class, FormSubmission::class] as $model) {
            $query = $model::query()->orderBy('created_at')->limit((int) $this->option('limit'));
            $this->option('all')
                ? $query->where('crm_status', '!=', 'skipped')
                : $query->whereIn('crm_status', ['pending', 'failed'])->where('crm_attempts', '<', TeleCrm::MAX_ATTEMPTS);

            foreach ($query->get() as $lead) {
                $crm->sync($lead) ? $ok++ : $failed++;
            }
        }

        $this->info("TeleCRM: {$ok} synced, {$failed} failed.");

        return self::SUCCESS;
    }
}
