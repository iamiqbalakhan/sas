<?php

namespace App\Filament\Pages\Settings;

use App\Support\SiteSettings;
use BackedEnum;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;

/**
 * WhatsApp micro-form (name + phone before the chat opens) and the timed lead pop-up.
 * Leads from both are saved under Form submissions (types "WhatsApp click" / "Website pop-up") and sent to TeleCRM.
 * The website picks up changes within about 5 minutes.
 */
class LeadCaptureSettings extends SettingsPage
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMegaphone;

    protected static ?string $navigationLabel = 'Leads & pop-up';

    protected static ?string $title = 'Leads & pop-up';

    protected static ?string $slug = 'settings/leads';

    protected static ?int $navigationSort = 1;

    protected function settingsKey(): string
    {
        return 'leads';
    }

    protected function currentValues(): array
    {
        return SiteSettings::leads();
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data')->components([
            Section::make('Lead pop-up')
                ->description('A small "call me back" box that appears after the visitor has been on the site for a while. Changes show on the website within about 5 minutes.')
                ->schema([
                    Grid::make(2)->schema([
                        Toggle::make('popup.enabled')->label('Show the pop-up'),
                        Toggle::make('popup.showOnMobile')->label('Also show on mobile phones'),
                        TextInput::make('popup.delays')->label('Show after (seconds)')->required()
                            ->rules(['regex:/^\s*\d{1,3}(\s*,\s*\d{1,3}){0,4}\s*$/'])
                            ->helperText('Time on the site, e.g. "10, 30, 50". If the visitor closes it, it comes back at the next time. Up to 5 times, 3 to 600 seconds each.'),
                        TextInput::make('popup.snoozeDays')->label('After the last close, hide for (days)')->numeric()->minValue(0)->maxValue(90)->required()
                            ->helperText('Once someone sends the form, the pop-up never shows to them again.'),
                        TextInput::make('popup.title')->label('Heading')->required()->maxLength(80),
                        TextInput::make('popup.buttonText')->label('Button text')->required()->maxLength(30),
                    ]),
                    Textarea::make('popup.text')->label('Text')->rows(2)->maxLength(200),
                    TextInput::make('popup.successText')->label('Thank-you message')->maxLength(160),
                    Grid::make(2)->schema([
                        Toggle::make('popup.askService')->label('Ask which service they need (optional field)'),
                        Textarea::make('popup.hidePaths')->label('Don\'t show on these pages')->rows(3)
                            ->helperText('One path per line, e.g. /book-appointment. A path also covers its sub-pages.'),
                    ]),
                ]),
            Section::make('WhatsApp button')
                ->description('When a visitor taps any WhatsApp button, ask for their name and phone first, save the lead, then open WhatsApp with a ready message.')
                ->schema([
                    Grid::make(2)->schema([
                        Toggle::make('whatsapp.formEnabled')->label('Ask for name and phone first'),
                        Toggle::make('whatsapp.allowSkip')->label('Show a "skip" link that opens WhatsApp without the form'),
                        TextInput::make('whatsapp.title')->label('Heading')->required()->maxLength(80),
                        TextInput::make('whatsapp.text')->label('Text')->maxLength(200),
                    ]),
                    TextInput::make('whatsapp.message')->label('Ready WhatsApp message')->maxLength(300)
                        ->helperText('{name} and {service} are replaced with what the visitor typed. The WhatsApp number is in Site settings.'),
                ]),
        ]);
    }
}
