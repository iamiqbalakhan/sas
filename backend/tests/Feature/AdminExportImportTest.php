<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\Media;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Models\User;
use App\Models\WebsiteSection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AdminExportImportTest extends TestCase
{
    use RefreshDatabase;

    public function test_old_admin_export_maps_to_new_tables_and_skips_users(): void
    {
        Http::fake();
        $file = base_path('tests/fixtures/sas-admin-export.json');

        $this->artisan('sas:import-admin-export', ['file' => $file])->assertSuccessful();
        $this->artisan('sas:import-admin-export', ['file' => $file])->assertSuccessful(); // idempotent

        $a = Appointment::find('9b0c1d2e-3f40-4a5b-8c6d-7e8f90a1b2c3');
        $this->assertSame('Mariam K', $a->customer_name);
        $this->assertSame('0551234567', $a->customer_phone);
        $this->assertSame('Full Body Check-Up', $a->package['title']);
        $this->assertEquals(350, $a->pricing['totalAmount']);
        $this->assertEquals(25.07, $a->location['latitude']);
        $this->assertSame('2026-11-02', $a->appointment_date->toDateString());
        $this->assertSame('imported', $a->crm_status);
        $this->assertSame(1, Appointment::count());

        $f = FormSubmission::first();
        $this->assertSame(['contact', 'Omar', 'Need a nurse for my father'], [$f->type, $f->name, $f->message]);
        $this->assertSame('Huda', Testimonial::first()->patient_name);
        $this->assertSame('cloudinary', Media::first()->disk);
        $this->assertSame('We care.', WebsiteSection::find('about')->data['content']);
        $this->assertSame('Sila Al Shifa', Setting::group('legacy_settings')['hospital']['name']);
        $this->assertSame(0, User::count(), 'demo/old staff accounts must never be imported');

        // Imported leads are not auto-sent to TeleCRM by the scheduler; only by an explicit backfill.
        Setting::put('telecrm', ['enabled' => true, 'enterpriseId' => 'e', 'token' => encrypt('t')]);
        Http::fake(['*' => Http::response(['ok' => true])]);
        $this->artisan('sas:telecrm-sync')->expectsOutputToContain('0 synced');
        $this->artisan('sas:telecrm-sync', ['--all' => true])->expectsOutputToContain('2 synced');
    }

    public function test_migration_report_flags_missing_records(): void
    {
        $this->artisan('sas:migration-report', ['--export' => base_path('tests/fixtures/sas-admin-export.json')])
            ->expectsOutputToContain('MISSING 1')
            ->assertFailed();

        $this->artisan('sas:import-admin-export', ['file' => base_path('tests/fixtures/sas-admin-export.json')]);
        $this->artisan('sas:migration-report', ['--export' => base_path('tests/fixtures/sas-admin-export.json')])
            ->expectsOutputToContain('All checks passed')->assertSuccessful();
    }
}
