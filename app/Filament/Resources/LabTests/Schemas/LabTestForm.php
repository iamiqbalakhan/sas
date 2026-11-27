<?php

namespace App\Filament\Resources\LabTests\Schemas;

use App\Filament\Support\Fields;
use App\Models\TestCategory;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class LabTestForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Test')->columnSpanFull()->columns(2)->schema([
                Fields::title('name'),
                Fields::slug('slug', unique: false),
                Select::make('category_slug')->label('Category')
                    ->options(fn () => TestCategory::orderBy('name')->pluck('name', 'slug'))
                    ->searchable()->native(false),
                Fields::status(['active' => 'Active', 'inactive' => 'Inactive'], 'active'),
                TextInput::make('price')->numeric()->minValue(0)->prefix('AED')->required(),
                TextInput::make('discount_price')->label('Discounted price')->numeric()->minValue(0)->prefix('AED')
                    ->helperText('Leave empty if there is no discount.')
                    ->lte('price'),
                TextInput::make('sample_type')->placeholder('Blood'),
                TextInput::make('report_time')->placeholder('24 hours'),
                TextInput::make('duration')->placeholder('15 mins'),
                TextInput::make('display_order')->numeric()->default(0),
            ]),
            Section::make('Description')->columnSpanFull()->schema([
                Textarea::make('short_description')->rows(2),
                Textarea::make('description')->rows(4),
                Textarea::make('preparation')->rows(2)->placeholder('e.g. 8–10 hours fasting'),
                Grid::make(4)->schema([
                    Toggle::make('home_collection')->default(true),
                    Toggle::make('popular'),
                    Toggle::make('featured'),
                ]),
            ]),
            Section::make('SEO & images')->columnSpanFull()->collapsed()->schema([
                TextInput::make('seo_title')->maxLength(255),
                Textarea::make('seo_description')->rows(2),
                Fields::image('thumbnail'),
                Fields::image('banner'),
            ]),
        ]);
    }
}
