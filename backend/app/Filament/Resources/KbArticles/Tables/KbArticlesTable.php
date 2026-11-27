<?php

namespace App\Filament\Resources\KbArticles\Tables;

use App\Models\KbCategory;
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

class KbArticlesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('display_order')
            ->columns([
                TextColumn::make('question')->searchable()->wrap()->description(fn ($record) => str($record->answer)->limit(90)),
                TextColumn::make('category.name')->badge()->sortable(),
                TextColumn::make('status')->badge()->color(fn ($state) => $state === 'published' ? 'success' : 'gray'),
                ToggleColumn::make('show_on_homepage')->label('Homepage FAQ'),
            ])
            ->filters([
                SelectFilter::make('kb_category_id')->label('Category')->options(fn () => KbCategory::pluck('name', 'id')),
                SelectFilter::make('status')->options(['draft' => 'Draft', 'published' => 'Published']),
                TernaryFilter::make('show_on_homepage')->label('Homepage FAQ'),
            ])
            ->recordActions([EditAction::make()])
            ->toolbarActions([BulkActionGroup::make([
                BulkAction::make('publish')->icon('heroicon-o-check')->action(fn (Collection $r) => $r->each->update(['status' => 'published'])),
                BulkAction::make('unpublish')->icon('heroicon-o-eye-slash')->action(fn (Collection $r) => $r->each->update(['status' => 'draft'])),
                DeleteBulkAction::make(),
            ])]);
    }
}
