<?php

namespace App\Filament\Support;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Illuminate\Support\Str;

/** Small reusable form fields shared by the admin resources. */
class Fields
{
    /** Title input that fills the slug while the record is new. */
    public static function title(string $name = 'title', string $slugField = 'slug'): TextInput
    {
        return TextInput::make($name)
            ->required()
            ->maxLength(255)
            ->live(onBlur: true)
            ->afterStateUpdated(function (Get $get, Set $set, ?string $state, string $operation) use ($slugField) {
                if ($operation === 'create' && blank($get($slugField))) {
                    $set($slugField, Str::slug((string) $state));
                }
            });
    }

    public static function slug(string $name = 'slug', bool $unique = true): TextInput
    {
        $field = TextInput::make($name)
            ->required()
            ->maxLength(255)
            ->rules(['alpha_dash'])
            ->helperText('Used in the page address, e.g. /services/doctor-at-home. Changing it breaks old links.');

        return $unique ? $field->unique(ignoreRecord: true) : $field;
    }

    public static function status(array $options = ['draft' => 'Draft', 'active' => 'Active', 'inactive' => 'Inactive'], string $default = 'draft'): Select
    {
        return Select::make('status')->options($options)->default($default)->required()->native(false);
    }

    /** Image fields hold a URL: normally an upload from the Media library (stored on this server). */
    public static function image(string $name, ?string $label = null): TextInput
    {
        return TextInput::make($name)
            ->label($label)
            ->maxLength(1024)
            ->placeholder('https://admin.sashomecares.com/storage/...')
            ->helperText('Paste an image URL. Upload new images in Website → Media library and copy the link.');
    }
}
