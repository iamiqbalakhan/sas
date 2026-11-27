<?php

namespace App\Filament\Resources\Media\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Schema;

class MediaForm
{
    public const FOLDERS = ['general' => 'General', 'homepage' => 'Homepage', 'services' => 'Services', 'packages' => 'Packages', 'blogs' => 'Blogs', 'doctors' => 'Doctors'];

    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            FileUpload::make('upload')
                ->label('File')
                ->disk('public')->directory('uploads')
                ->image()->imageEditor()
                ->maxSize(5120)
                ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'])
                ->required()
                ->visibleOn('create')
                ->columnSpanFull(),
            TextInput::make('name')->helperText('Leave empty to use the file name.')->maxLength(255),
            Select::make('folder')->options(self::FOLDERS)->default('general')->required(),
            ImageEntry::make('url')->label('Preview')->visibleOn('edit')->imageHeight(200)->columnSpanFull(),
            TextEntry::make('url')->label('Link (copy this into image fields)')->copyable()->visibleOn('edit')->columnSpanFull(),
        ]);
    }
}
