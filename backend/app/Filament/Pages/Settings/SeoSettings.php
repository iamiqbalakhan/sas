<?php

namespace App\Filament\Pages\Settings;

use App\Filament\Support\Fields;
use App\Support\SiteSettings;
use BackedEnum;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;

class SeoSettings extends SettingsPage
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMagnifyingGlass;

    protected static ?string $navigationLabel = 'SEO & business details';

    protected static ?string $title = 'SEO & business details';

    protected static ?string $slug = 'settings/seo';

    protected static ?int $navigationSort = 1;

    protected function settingsKey(): string
    {
        return 'seo';
    }

    protected function currentValues(): array
    {
        return SiteSettings::seo();
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data')->components([
            Tabs::make()->persistTabInQueryString()->tabs([
                Tab::make('Search defaults')->schema([
                    Grid::make(2)->schema([
                        TextInput::make('siteName')->required(),
                        TextInput::make('siteUrl')->label('Website address')->url()->required(),
                        TextInput::make('titleTemplate')->helperText('%s is replaced by the page title, e.g. "%s | SAS Homecares Dubai"'),
                        TextInput::make('defaultTitle')->label('Homepage title')->maxLength(70),
                    ]),
                    Textarea::make('defaultDescription')->label('Default meta description')->rows(2)->maxLength(320),
                    Fields::image('defaultOgImage', 'Default share image (1200×630)'),
                    Grid::make(3)->schema([
                        TextInput::make('googleVerification')->label('Google Search Console code')->helperText('Only the content="…" value'),
                        TextInput::make('bingVerification')->label('Bing Webmaster code'),
                        TextInput::make('twitterHandle')->label('X / Twitter handle')->prefix('@'),
                    ]),
                ]),
                Tab::make('Business (Google & AI)')->schema([
                    Grid::make(2)->schema([
                        Select::make('organization.type')->label('Business type')->options([
                            'MedicalBusiness' => 'Medical business', 'MedicalClinic' => 'Medical clinic', 'HomeHealthCareService' => 'Home health care service (local business)',
                        ]),
                        TextInput::make('organization.name')->label('Brand name'),
                        TextInput::make('organization.legalName')->label('Legal name'),
                        Fields::image('organization.logo', 'Logo URL'),
                        TextInput::make('organization.phone')->tel(),
                        TextInput::make('organization.email')->email(),
                        TextInput::make('organization.streetAddress')->label('Street address'),
                        TextInput::make('organization.locality')->label('Area, city'),
                        TextInput::make('organization.region')->label('Emirate'),
                        TextInput::make('organization.country')->label('Country code')->maxLength(2),
                        TextInput::make('organization.latitude')->numeric(),
                        TextInput::make('organization.longitude')->numeric(),
                        TextInput::make('organization.openingHours')->helperText('e.g. Mo-Su 00:00-23:59 for 24/7'),
                        TextInput::make('organization.googleMapsUrl')->label('Google Business Profile / Maps link')->url(),
                        TextInput::make('organization.rating.value')->label('Google rating (e.g. 4.9)')->numeric(),
                        TextInput::make('organization.rating.count')->label('Number of Google reviews')->numeric(),
                    ]),
                    TagsInput::make('organization.areaServed')->label('Areas served')->placeholder('Add an area and press Enter'),
                    TagsInput::make('organization.sameAs')->label('Social profiles (full URLs)')
                        ->helperText('Instagram, Facebook, LinkedIn, YouTube, Google Business… These link your brand across Google and AI answers.'),
                ]),
            ]),
        ]);
    }
}
