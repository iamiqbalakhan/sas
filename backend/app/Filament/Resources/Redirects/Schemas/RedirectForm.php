<?php

namespace App\Filament\Resources\Redirects\Schemas;

use App\Models\Redirect;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Illuminate\Validation\Rules\Unique;

class RedirectForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('source_path')->label('Old address')->required()->maxLength(500)
                ->placeholder('/old-page or https://sashomecares.com/old-page/')
                ->dehydrateStateUsing(fn ($state) => Redirect::normalize($state))
                ->unique(ignoreRecord: true, modifyRuleUsing: fn (Unique $rule, $state) => $rule->where('source_path', Redirect::normalize($state)))
                ->helperText('Paste the full URL or just the path. Trailing slashes and ?query are ignored.'),
            Select::make('status_code')->label('Type')->options(Redirect::CODES)->default(301)->required()->live(),
            TextInput::make('target')->label('New address')->maxLength(1000)
                ->placeholder('/services/doctor-at-home or https://...')
                ->required(fn (Get $get) => (int) $get('status_code') !== 410)
                ->visible(fn (Get $get) => (int) $get('status_code') !== 410)
                ->different('source_path'),
            Toggle::make('match_prefix')->label('Also redirect everything under this address')
                ->helperText('e.g. "/product" also catches /product/anything.'),
            Toggle::make('is_active')->default(true),
            TextInput::make('note')->maxLength(255),
        ]);
    }
}
