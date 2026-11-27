<?php

namespace App\Filament\Resources\Services\Schemas;

use App\Filament\Support\Fields;
use App\Filament\Support\Seo;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;

class ServiceForm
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
                        TextInput::make('icon_key')->label('Icon name')->helperText('Lucide icon name, e.g. Stethoscope')->maxLength(64),
                        Fields::status(),
                        TextInput::make('display_order')->numeric()->default(0),
                    ]),
                    Textarea::make('tagline')->rows(2),
                    Fields::image('hero_image', 'Hero image'),
                    Textarea::make('meta_description')->label('SEO description')->rows(2)->maxLength(320),
                    Toggle::make('featured'),
                ]),
                Tab::make('Intro')->schema([
                    TextInput::make('intro.eyebrow')->label('Eyebrow'),
                    TextInput::make('intro.heading')->label('Heading'),
                    Textarea::make('intro.paragraph')->label('Paragraph')->rows(5),
                    Fields::image('intro.image', 'Image'),
                    Grid::make(2)->schema([
                        TextInput::make('intro.ctaLabel')->label('Button text'),
                        TextInput::make('intro.ctaHref')->label('Button link'),
                    ]),
                ]),
                Tab::make('Why choose us')->schema([
                    TextInput::make('why_choose.eyebrow')->label('Eyebrow'),
                    TextInput::make('why_choose.heading')->label('Heading'),
                    Repeater::make('why_choose.points')->label('Points')->schema([
                        TextInput::make('title')->required(),
                        Textarea::make('detail')->rows(2),
                    ])->itemLabel(fn (array $state) => $state['title'] ?? null)->collapsible()->defaultItems(0),
                    Grid::make(2)->schema([
                        TextInput::make('why_choose.ctaLabel')->label('Button text'),
                        TextInput::make('why_choose.ctaHref')->label('Button link'),
                    ]),
                ]),
                Tab::make('Process')->schema([
                    TextInput::make('process.eyebrow')->label('Eyebrow'),
                    TextInput::make('process.heading')->label('Heading'),
                    Textarea::make('process.paragraph')->label('Paragraph')->rows(3),
                    Repeater::make('process.steps')->label('Steps')->schema([
                        TextInput::make('number')->required()->maxLength(4),
                        TextInput::make('title')->required(),
                        Textarea::make('detail')->rows(2),
                    ])->columns(1)->itemLabel(fn (array $state) => trim(($state['number'] ?? '').' '.($state['title'] ?? '')))->collapsible()->defaultItems(0),
                ]),
                Tab::make('Offerings')->schema([
                    TextInput::make('offerings.eyebrow')->label('Eyebrow'),
                    TextInput::make('offerings.heading')->label('Heading'),
                    Textarea::make('offerings.paragraph')->label('Paragraph')->rows(3),
                    Repeater::make('offerings.items')->label('Items')->schema([
                        TextInput::make('title')->required(),
                        Textarea::make('detail')->rows(2),
                        Fields::image('image', 'Image'),
                    ])->itemLabel(fn (array $state) => $state['title'] ?? null)->collapsible()->defaultItems(0),
                ]),
                Tab::make('SEO')->schema([Seo::section()->collapsed(false)->collapsible(false)]),
            ]),
        ]);
    }
}
