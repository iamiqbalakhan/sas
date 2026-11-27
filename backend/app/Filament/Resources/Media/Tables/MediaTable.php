<?php

namespace App\Filament\Resources\Media\Tables;

use App\Filament\Resources\Media\Schemas\MediaForm;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class MediaTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                ImageColumn::make('url')->label('')->imageHeight(48),
                TextColumn::make('name')->searchable(),
                TextColumn::make('folder')->badge(),
                TextColumn::make('url')->label('Link')->limit(40)->copyable()->copyMessage('Link copied'),
                TextColumn::make('created_at')->since(),
            ])
            ->filters([SelectFilter::make('folder')->options(MediaForm::FOLDERS)])
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }
}
