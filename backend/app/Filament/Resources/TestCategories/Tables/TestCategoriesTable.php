<?php

namespace App\Filament\Resources\TestCategories\Tables;

use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class TestCategoriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('name')
            ->columns([
                TextColumn::make('name')->searchable()->sortable(),
                TextColumn::make('slug'),
                TextColumn::make('tests_count')->counts('tests')->label('Tests')->sortable(),
            ])
            ->recordActions([EditAction::make()]);
    }
}
