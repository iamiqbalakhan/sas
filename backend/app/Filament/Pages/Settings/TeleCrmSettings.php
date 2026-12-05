<?php

namespace App\Filament\Pages\Settings;

use App\Models\Appointment;
use App\Models\FormSubmission;
use App\Models\Setting;
use App\Models\TestBooking;
use App\Services\TeleCrm;
use App\Support\SiteSettings;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Illuminate\Support\Facades\Artisan;

class TeleCrmSettings extends SettingsPage
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedArrowsRightLeft;

    protected static ?string $navigationLabel = 'TeleCRM';

    protected static ?string $title = 'TeleCRM lead sync';

    protected static ?string $slug = 'settings/telecrm';

    protected static ?int $navigationSort = 3;

    public static function canAccess(): bool
    {
        return (bool) auth()->user()?->isSuperAdmin();
    }

    protected function settingsKey(): string
    {
        return 'telecrm';
    }

    protected function currentValues(): array
    {
        $s = SiteSettings::telecrm();
        $s['token'] = ''; // never sent back to the browser

        return $s;
    }

    protected function beforeSave(array $data): array
    {
        $stored = Setting::group('telecrm');
        // Keep the saved token unless a new one was typed.
        $data['token'] = filled($data['token'] ?? null) ? encrypt(trim($data['token'])) : ($stored['token'] ?? '');
        unset($data['tokenFromEnv']);

        return $data;
    }

    protected function extraActions(): array
    {
        return [
            Action::make('test')->label('Send a test lead')->color('gray')->icon('heroicon-o-paper-airplane')
                ->requiresConfirmation()->modalDescription('Creates one lead called "SAS website test" in TeleCRM. Save your settings first.')
                ->schema([TextInput::make('phone')->label('Test phone number')->required()->default('0500000000')])
                ->action(function (array $data) {
                    $crm = new TeleCrm;
                    if (! $crm->isConfigured()) {
                        Notification::make()->title('Add the enterprise ID and token, then save first')->warning()->send();

                        return;
                    }
                    $r = $crm->sendTestLead('SAS website test', $data['phone']);
                    Notification::make()->title($r['ok'] ? 'TeleCRM accepted the test lead' : 'TeleCRM rejected the request')
                        ->body('HTTP '.($r['status'] ?? '—').': '.$r['body'])->{$r['ok'] ? 'success' : 'danger'}()->persistent()->send();
                }),
            Action::make('sync')->label('Sync pending leads now')->color('gray')->icon('heroicon-o-arrow-path')
                ->action(function () {
                    Artisan::call('sas:telecrm-sync');
                    Notification::make()->title(trim(Artisan::output()))->info()->send();
                }),
            Action::make('backfill')->label('Send ALL past leads')->color('warning')->icon('heroicon-o-cloud-arrow-up')
                ->requiresConfirmation()->modalDescription('Sends every appointment, lab booking and contact message (up to 200 of each per run) to TeleCRM. TeleCRM updates existing leads with the same phone number.')
                ->action(function () {
                    Artisan::call('sas:telecrm-sync', ['--all' => true]);
                    Notification::make()->title(trim(Artisan::output()))->info()->send();
                }),
        ];
    }

    public function form(Schema $schema): Schema
    {
        $fromEnv = SiteSettings::telecrm()['tokenFromEnv'] ?? false;
        $count = fn (string $status) => Appointment::where('crm_status', $status)->count() + TestBooking::where('crm_status', $status)->count() + FormSubmission::where('crm_status', $status)->count();

        return $schema->statePath('data')->components([
            Section::make('Status')->columns(4)->schema([
                TextEntry::make('s1')->label('Synced')->state(fn () => $count('synced')),
                TextEntry::make('s2')->label('Waiting')->state(fn () => $count('pending')),
                TextEntry::make('s3')->label('Failed')->state(fn () => $count('failed'))->color('danger'),
                TextEntry::make('s4')->label('Skipped (no phone)')->state(fn () => $count('skipped')),
            ]),
            Section::make('Connection')->description('Every appointment, lab test booking and contact message is sent to TeleCRM right after it is submitted. Failures are retried every 10 minutes.')->schema([
                Toggle::make('enabled')->label('Send leads to TeleCRM'),
                Grid::make(2)->schema([
                    TextInput::make('enterpriseId')->label('Enterprise ID')->helperText('TeleCRM → Settings → API / Developer'),
                    TextInput::make('token')->label('Access token')->password()->revealable()
                        ->placeholder($fromEnv ? 'Set on the server (.env TELECRM_TOKEN)' : (filled(Setting::group('telecrm')['token'] ?? null) ? '•••••• saved — type to replace' : 'Paste the token'))
                        ->disabled($fromEnv),
                    TextInput::make('baseUrl')->label('API address')->url()->required(),
                    TextInput::make('countryCode')->label('Default country code')->numeric(),
                    Select::make('phoneFormat')->options(['plus' => '+971501234567', 'digits' => '971501234567'])->required(),
                ]),
            ]),
            Section::make('Field mapping')->description('Use the "Field API names" from your TeleCRM workspace. Leave optional ones empty to skip them; full booking details are always added as a note on the lead.')
                ->columns(3)->schema([
                    TextInput::make('fields.name')->label('Name field')->required(),
                    TextInput::make('fields.phone')->label('Phone field')->required(),
                    TextInput::make('fields.email')->label('Email field'),
                    TextInput::make('fields.source')->label('Lead source field (optional)'),
                    TextInput::make('fields.service')->label('Service field (optional)'),
                ]),
            Section::make('Lead source values')->columns(3)->collapsed()->schema([
                TextInput::make('sources.appointment')->label('Appointments'),
                TextInput::make('sources.test_booking')->label('Lab test bookings'),
                TextInput::make('sources.contact')->label('Contact form'),
                TextInput::make('sources.whatsapp')->label('WhatsApp button form'),
                TextInput::make('sources.popup')->label('Website pop-up'),
            ]),
        ]);
    }
}
