<?php

namespace App\Filament\Resources\Testimonials\Schemas;

use App\Filament\Support\Fields;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class TestimonialForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('patient_name')->required()->maxLength(255),
            Select::make('rating')->options([5 => '★★★★★', 4 => '★★★★', 3 => '★★★', 2 => '★★', 1 => '★'])->default(5)->required(),
            Textarea::make('review')->required()->rows(4)->columnSpanFull(),
            Fields::image('photo'),
            Fields::status(['active' => 'Active', 'inactive' => 'Hidden'], 'active'),
        ]);
    }
}
