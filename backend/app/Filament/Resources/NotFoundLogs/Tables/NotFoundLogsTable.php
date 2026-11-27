<?php

namespace App\Filament\Resources\NotFoundLogs\Tables;

use App\Models\NotFoundLog;
use App\Models\Redirect;
use Filament\Actions\Action;
use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class NotFoundLogsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('hits', 'desc')
            ->columns([
                TextColumn::make('path')->searchable()->copyable()->wrap(),
                TextColumn::make('hits')->sortable(),
                TextColumn::make('last_referrer')->label('Came from')->limit(40)->placeholder('—')->toggleable(),
                TextColumn::make('last_seen_at')->label('Last seen')->since()->sortable(),
                TextColumn::make('state')->state(fn ($record) => $record->is_resolved ? 'Fixed' : ($record->is_ignored ? 'Ignored' : 'Open'))
                    ->badge()->color(fn ($state) => ['Fixed' => 'success', 'Ignored' => 'gray', 'Open' => 'danger'][$state]),
            ])
            ->filters([
                TernaryFilter::make('open')->label('Show')
                    ->placeholder('All')->trueLabel('Open only')->falseLabel('Fixed / ignored')
                    ->queries(
                        true: fn (Builder $q) => $q->where('is_resolved', false)->where('is_ignored', false),
                        false: fn (Builder $q) => $q->where(fn ($w) => $w->where('is_resolved', true)->orWhere('is_ignored', true)),
                    )->default(true),
            ])
            ->recordActions([
                Action::make('redirect')->label('Fix with redirect')->icon('heroicon-o-arrow-uturn-right')->color('success')
                    ->visible(fn ($record) => ! $record->is_resolved)
                    ->schema([
                        TextInput::make('target')->label('Send visitors to')->required()->placeholder('/services/doctor-at-home'),
                        Select::make('status_code')->label('Type')->options(Redirect::CODES)->default(301)->required(),
                    ])
                    ->action(function (NotFoundLog $record, array $data) {
                        Redirect::updateOrCreate(['source_path' => $record->path], ['target' => $data['target'], 'status_code' => $data['status_code'], 'is_active' => true, 'note' => 'Created from 404 monitor']);
                        Notification::make()->title('Redirect created')->success()->send();
                    }),
                Action::make('ignore')->icon('heroicon-o-eye-slash')->color('gray')
                    ->visible(fn ($record) => ! $record->is_ignored && ! $record->is_resolved)
                    ->action(fn (NotFoundLog $record) => $record->update(['is_ignored' => true])),
            ])
            ->toolbarActions([BulkActionGroup::make([
                BulkAction::make('ignore')->icon('heroicon-o-eye-slash')->action(fn (Collection $r) => $r->each->update(['is_ignored' => true])),
                BulkAction::make('gone')->label('Mark as removed (410)')->icon('heroicon-o-trash')
                    ->action(fn (Collection $r) => $r->each(fn ($log) => Redirect::updateOrCreate(['source_path' => $log->path], ['target' => null, 'status_code' => 410, 'note' => 'Removed (from 404 monitor)']))),
                DeleteBulkAction::make(),
            ])]);
    }
}
