<?php

namespace App\Filament\Support;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

/** Shared table for services and packages, which have the same list columns. */
class ContentTable
{
    public static function configure(Table $table, array $extraColumns = [], array $extraFilters = []): Table
    {
        return $table
            ->defaultSort('display_order')
            ->reorderable('display_order')
            ->columns([
                TextColumn::make('title')->searchable()->sortable()->description(fn ($record) => '/'.$record->slug),
                ...$extraColumns,
                TextColumn::make('status')->badge()->color(fn (string $state) => match ($state) {
                    'active', 'published' => 'success', 'draft' => 'gray', default => 'warning',
                }),
                IconColumn::make('featured')->boolean(),
                TextColumn::make('updated_at')->since()->sortable()->label('Updated'),
            ])
            ->filters([
                SelectFilter::make('status')->options(['draft' => 'Draft', 'active' => 'Active', 'inactive' => 'Inactive']),
                ...$extraFilters,
            ])
            ->recordActions([EditAction::make()])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }
}
