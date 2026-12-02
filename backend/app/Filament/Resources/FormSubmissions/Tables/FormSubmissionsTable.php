<?php

namespace App\Filament\Resources\FormSubmissions\Tables;

use App\Models\FormSubmission;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use App\Filament\Support\CrmSync;
use Filament\Tables\Table;

class FormSubmissionsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('created_at')->label('Received')->since('Asia/Dubai')->sortable(),
                TextColumn::make('type')->badge()->formatStateUsing(fn ($state) => FormSubmission::TYPES[$state] ?? $state),
                TextColumn::make('name')->searchable()->description(fn ($record) => $record->email),
                TextColumn::make('data.position')->label('Position')->placeholder('—')
                    ->visible(fn ($livewire) => ($livewire->tableFilters['type']['value'] ?? null) === 'career'),
                TextColumn::make('data.experience')->label('Experience')->placeholder('—')
                    ->visible(fn ($livewire) => ($livewire->tableFilters['type']['value'] ?? null) === 'career'),
                TextColumn::make('message')->limit(60)->searchable(),
                TextColumn::make('status')->badge()->color(fn ($state) => $state === 'unread' ? 'danger' : 'gray'),
                CrmSync::column(),
            ])
            ->filters([
                SelectFilter::make('type')->options(FormSubmission::TYPES),
                SelectFilter::make('status')->options(['unread' => 'Unread', 'read' => 'Read', 'replied' => 'Replied', 'archived' => 'Archived']),
            ])
            ->toolbarActions([\Filament\Actions\BulkActionGroup::make([CrmSync::bulkAction()])])
            ->recordActions([CrmSync::action(), EditAction::make()->label('Open')]);
    }
}
