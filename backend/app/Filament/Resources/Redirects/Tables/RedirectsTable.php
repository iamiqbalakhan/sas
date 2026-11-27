<?php

namespace App\Filament\Resources\Redirects\Tables;

use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class RedirectsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('updated_at', 'desc')
            ->columns([
                TextColumn::make('source_path')->label('From')->searchable()->copyable()
                    ->formatStateUsing(fn ($state, $record) => $state.($record->match_prefix ? '/*' : '')),
                TextColumn::make('target')->label('To')->searchable()->placeholder('Gone (410)')->limit(50),
                TextColumn::make('status_code')->label('Type')->badge()->color(fn ($state) => $state == 301 ? 'success' : ($state == 410 ? 'danger' : 'warning')),
                TextColumn::make('hits')->sortable(),
                TextColumn::make('last_hit_at')->label('Last used')->since()->sortable()->placeholder('never'),
                ToggleColumn::make('is_active')->label('On'),
            ])
            ->filters([SelectFilter::make('status_code')->label('Type')->options([301 => '301', 302 => '302', 410 => '410'])])
            ->recordActions([EditAction::make()])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }
}
