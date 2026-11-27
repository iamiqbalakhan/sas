<?php

namespace App\Filament\Resources\Faqs\Schemas;

use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Schema;

class FaqForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Textarea::make('question')->required()->rows(2)->columnSpanFull(),
            Textarea::make('answer')->required()->rows(5)->columnSpanFull(),
            Toggle::make('is_active')->label('Show on website')->default(true),
        ]);
    }
}
