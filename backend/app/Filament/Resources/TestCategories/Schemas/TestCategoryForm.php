<?php

namespace App\Filament\Resources\TestCategories\Schemas;

use App\Filament\Support\Fields;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class TestCategoryForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Fields::title('name'),
            Fields::slug(),
            TextInput::make('icon')->helperText('Lucide icon name, e.g. Droplet'),
            TextInput::make('display_order')->numeric()->default(0),
            Fields::image('image', 'Image URL'),
            Toggle::make('is_active')->label('Active')->default(true)
                ->helperText('Inactive categories are hidden from the website category list.'),
            Textarea::make('description')->rows(2)->columnSpanFull(),
        ]);
    }
}
