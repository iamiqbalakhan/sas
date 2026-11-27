<?php

namespace App\Filament\Resources\KbCategories\Schemas;

use App\Filament\Support\Fields;
use App\Filament\Support\Seo;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class KbCategoryForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Fields::title('name'),
            Fields::slug(),
            Textarea::make('description')->rows(2)->columnSpanFull()->helperText('Shown at the top of the category page and used as its meta description.'),
            TextInput::make('icon')->helperText('Lucide icon name, e.g. FlaskConical'),
            Toggle::make('is_active')->label('Show on website')->default(true)->inline(false),
            Seo::section()->columnSpanFull(),
        ]);
    }
}
