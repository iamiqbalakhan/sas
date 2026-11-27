<?php

namespace App\Filament\Resources\KbCategories\Tables;

use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;

class KbCategoriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('display_order')
            ->reorderable('display_order')
            ->columns([
                TextColumn::make('name')->searchable()->description(fn ($record) => '/knowledge-base/'.$record->slug),
                TextColumn::make('articles_count')->counts('articles')->label('Articles'),
                ToggleColumn::make('is_active')->label('Visible'),
            ])
            ->recordActions([EditAction::make()]);
    }
}
