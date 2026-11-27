<?php

namespace App\Filament\Resources\TestCategories\Schemas;

use App\Filament\Support\Fields;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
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
            Textarea::make('description')->rows(2)->columnSpanFull(),
        ]);
    }
}
