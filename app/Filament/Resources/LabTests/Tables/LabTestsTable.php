<?php

namespace App\Filament\Resources\LabTests\Tables;

use App\Models\TestCategory;
use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Support\Collection;

class LabTestsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('name')
            ->columns([
                TextColumn::make('name')->searchable()->sortable()->wrap(),
                TextColumn::make('category.name')->label('Category')->sortable(query: fn ($q, $dir) => $q->orderBy('category_slug', $dir)),
                TextColumn::make('price')->money('AED')->sortable(),
                TextColumn::make('discount_price')->label('Discounted')->money('AED')->placeholder('—'),
                TextColumn::make('report_time')->label('Report')->toggleable(),
                ToggleColumn::make('popular'),
                TextColumn::make('status')->badge()->color(fn ($state) => $state === 'active' ? 'success' : 'gray'),
            ])
            ->filters([
                SelectFilter::make('category_slug')->label('Category')->options(fn () => TestCategory::orderBy('name')->pluck('name', 'slug'))->searchable(),
                SelectFilter::make('status')->options(['active' => 'Active', 'inactive' => 'Inactive']),
                TernaryFilter::make('popular'),
            ])
            ->recordActions([EditAction::make()])
            ->toolbarActions([BulkActionGroup::make([
                BulkAction::make('activate')->label('Mark active')->icon('heroicon-o-check')
                    ->action(fn (Collection $records) => $records->each->update(['status' => 'active'])),
                BulkAction::make('deactivate')->label('Mark inactive')->icon('heroicon-o-x-mark')
                    ->action(fn (Collection $records) => $records->each->update(['status' => 'inactive'])),
                DeleteBulkAction::make(),
            ])]);
    }
}
