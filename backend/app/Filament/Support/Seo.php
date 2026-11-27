<?php

namespace App\Filament\Support;

use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;

/** The same "SEO" box on every content type: stored in the record's `seo` JSON column. */
class Seo
{
    public static function section(string $column = 'seo'): Section
    {
        return Section::make('SEO & AI search')
            ->description('Leave empty to use the title and summary automatically.')
            ->collapsible()->collapsed()
            ->schema([
                TextInput::make("{$column}.title")->label('SEO title')->maxLength(70)
                    ->helperText('Shown in Google results. Aim for 50–60 characters with the main keyword first.'),
                Textarea::make("{$column}.description")->label('Meta description')->rows(2)->maxLength(320)
                    ->helperText('120–160 characters. Say who it is for, where (Dubai), and why you.'),
                Fields::image("{$column}.ogImage", 'Share image (WhatsApp, Facebook, LinkedIn)'),
                TextInput::make("{$column}.canonical")->label('Canonical URL')->url()
                    ->helperText('Only if this content also lives at another address.'),
                Toggle::make("{$column}.noindex")->label('Hide from Google and AI (noindex)'),
            ]);
    }
}
