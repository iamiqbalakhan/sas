<?php

namespace App\Filament\Pages\Settings;

use App\Mail\TestMail;
use App\Support\SiteSettings;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\ColorPicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Illuminate\Support\Facades\Mail;

/**
 * Contact details, tagline, analytics IDs and theme (old admin: Settings → Hospital / Analytics / Theme),
 * plus a "Send test email" check. SMTP and SMS credentials stay in the server .env, never here.
 */
class SiteDetailsSettings extends SettingsPage
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBuildingOffice2;

    protected static ?string $navigationLabel = 'Site settings';

    protected static ?string $title = 'Site settings';

    protected static ?string $slug = 'settings/site';

    protected static ?int $navigationSort = 0;

    protected function settingsKey(): string
    {
        return 'site';
    }

    protected function currentValues(): array
    {
        return SiteSettings::site();
    }

    protected function extraActions(): array
    {
        return [self::testEmailAction()];
    }

    /** Sends a short email through the mailer configured in the server .env, to check it works. */
    public static function testEmailAction(): Action
    {
        return Action::make('testEmail')->label('Send test email')->color('gray')->icon('heroicon-o-envelope')
            ->modalDescription('Sends a short test message using the mail settings on the server (.env). Use it to check that booking emails can go out.')
            ->schema([TextInput::make('to')->label('Send to')->email()->required()->default(fn () => auth()->user()?->email)])
            ->action(function (array $data) {
                try {
                    Mail::to($data['to'])->send(new TestMail);
                } catch (\Throwable $e) {
                    Notification::make()->title('The test email could not be sent')
                        ->body(\Illuminate\Support\Str::limit($e->getMessage(), 300))->danger()->persistent()->send();

                    return;
                }
                $mailer = (string) config('mail.default');
                Notification::make()->title('Test email sent to '.$data['to'])
                    ->body($mailer === 'log' || $mailer === 'array'
                        ? "The server mailer is \"{$mailer}\", so the email was not really delivered. Set MAIL_MAILER and the SMTP settings in the server .env."
                        : 'Check the inbox (and spam folder).')
                    ->{in_array($mailer, ['log', 'array'], true) ? 'warning' : 'success'}()->persistent()->send();
            });
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data')->components([
            Tabs::make()->persistTabInQueryString()->tabs([
                Tab::make('Contact details')->schema([
                    Grid::make(2)->schema([
                        TextInput::make('contact.name')->label('Hospital / business name')->required()->maxLength(255),
                        TextInput::make('contact.tagline')->label('Tagline')->maxLength(255),
                        TextInput::make('contact.email')->label('Public email')->email(),
                        TextInput::make('contact.phone')->label('Phone')->tel()->helperText('With country code, e.g. +971547306263'),
                        TextInput::make('contact.whatsapp')->label('WhatsApp number')->helperText('Digits only, e.g. 971547306263')
                            ->rules(['nullable', 'regex:/^\d{6,15}$/']),
                    ]),
                    Textarea::make('contact.address')->label('Address')->rows(2),
                ]),
                Tab::make('Analytics')->schema([
                    Grid::make(2)->schema([
                        TextInput::make('analytics.googleAnalyticsId')->label('Google Analytics ID')->placeholder('G-XXXXXXXXXX')
                            ->rules(['nullable', 'regex:/^(G|GT|AW|UA)-[A-Z0-9-]+$/i'])->helperText('GA4 measurement ID. Leave empty to turn tracking off.'),
                        TextInput::make('analytics.metaPixelId')->label('Meta Pixel ID')->placeholder('123456789012345')
                            ->rules(['nullable', 'regex:/^\d{5,20}$/'])->helperText('Digits only. Leave empty to turn the pixel off.'),
                    ]),
                ]),
                Tab::make('Theme')->schema([
                    Grid::make(2)->schema([
                        ColorPicker::make('theme.primaryColor')->label('Primary colour')->helperText('Leave empty to keep the website\'s built-in colour.'),
                        Select::make('theme.defaultMode')->label('Default mode')->options(['light' => 'Light', 'dark' => 'Dark', 'system' => 'Follow the visitor\'s device'])->native(false)->required(),
                    ]),
                ]),
            ]),
        ]);
    }
}
