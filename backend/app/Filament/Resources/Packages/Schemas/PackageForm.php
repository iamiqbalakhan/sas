<?php

namespace App\Filament\Resources\Packages\Schemas;

use App\Filament\Support\Fields;
use App\Filament\Support\Seo;
use App\Models\Package;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;

class PackageForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Tabs::make()->columnSpanFull()->persistTabInQueryString()->tabs([
                Tab::make('Basics')->schema([
                    Grid::make(2)->schema([
                        Fields::title(),
                        Fields::slug(),
                        TextInput::make('nav_label')->label('Menu label')->required()->maxLength(255),
                        Select::make('category')->options(Package::CATEGORIES)->default('other')->required()->native(false),
                        Fields::status(),
                        TextInput::make('display_order')->numeric()->default(0),
                        TextInput::make('icon_key')->label('Icon name')->maxLength(64),
                        Toggle::make('featured')->inline(false),
                    ]),
                    Textarea::make('tagline')->rows(2),
                    Fields::image('hero_image', 'Hero image'),
                    Textarea::make('description')->rows(5),
                    Textarea::make('meta_description')->label('SEO description')->rows(2)->maxLength(320),
                ]),
                Tab::make('Pricing')->schema([
                    Grid::make(2)->schema([
                        TextInput::make('pricing.amount')->label('Price')->numeric()->minValue(0)->default(0)
                            ->helperText('Used for booking totals. 0 = price on request.'),
                        TextInput::make('pricing.currency')->label('Currency')->default('AED')->maxLength(3),
                        TextInput::make('pricing.displayPrice')->label('Price shown on the site')->placeholder('AED 350'),
                        Select::make('pricing.billingUnit')->label('Billing')->options(['one-time' => 'One-time', 'monthly' => 'Monthly', 'per-session' => 'Per session'])->default('one-time'),
                        TextInput::make('pricing.monthlyStartingPrice')->label('Monthly from')->numeric()->nullable(),
                    ]),
                    Section::make('Instalments (Tabby / Tamara)')->schema([
                        Toggle::make('pricing.installment.enabled')->label('Offer instalments'),
                        Grid::make(3)->schema([
                            TextInput::make('pricing.installment.count')->label('Number of payments')->numeric()->nullable(),
                            TextInput::make('pricing.installment.amount')->label('Amount each')->numeric()->nullable(),
                            TextInput::make('pricing.installment.provider')->label('Provider')->placeholder('Tabby'),
                        ]),
                    ])->collapsible(),
                ]),
                Tab::make('Biomarkers')->schema([
                    TextInput::make('biomarkers.totalCount')->label('Total biomarkers')->numeric()->default(0),
                    Repeater::make('biomarkers.categories')->label('Groups')->schema([
                        TextInput::make('title')->required(),
                        TagsInput::make('items')->placeholder('Add a biomarker and press Enter'),
                    ])->itemLabel(fn (array $state) => $state['title'] ?? null)->collapsible()->defaultItems(0),
                ]),
                Tab::make('Preparation & reports')->schema([
                    Section::make('Preparation')->schema([
                        TextInput::make('preparation.title')->label('Title'),
                        Repeater::make('preparation.points')->label('Points')->simple(TextInput::make('point')->required())->defaultItems(0),
                    ]),
                    Section::make('Home collection')->schema([
                        TextInput::make('home_collection.title')->label('Title'),
                        Textarea::make('home_collection.description')->label('Description')->rows(2),
                        TagsInput::make('home_collection.locations')->label('Locations'),
                    ]),
                    Section::make('Reports')->schema([
                        TextInput::make('reports.title')->label('Title'),
                        Textarea::make('reports.description')->label('Description')->rows(2),
                        Grid::make(2)->schema([
                            TextInput::make('reports.standardTurnaround')->label('Standard turnaround'),
                            TextInput::make('reports.specializedTurnaround')->label('Specialised turnaround'),
                        ]),
                    ]),
                ]),
                Tab::make('SEO')->schema([Seo::section()->collapsed(false)->collapsible(false)]),
            ]),
        ]);
    }
}
