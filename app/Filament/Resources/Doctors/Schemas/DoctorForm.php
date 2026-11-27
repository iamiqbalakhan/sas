<?php

namespace App\Filament\Resources\Doctors\Schemas;

use App\Filament\Support\Fields;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class DoctorForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('name')->required()->maxLength(255),
            TextInput::make('department'),
            TextInput::make('qualification'),
            TextInput::make('experience')->placeholder('12 years'),
            TextInput::make('availability')->placeholder('Mon–Sat, 10AM–6PM'),
            TextInput::make('display_order')->numeric()->default(0),
            Fields::image('image', 'Photo'),
            Fields::status(['active' => 'Active', 'inactive' => 'Hidden'], 'active'),
            Textarea::make('description')->rows(3)->columnSpanFull(),
        ]);
    }
}
