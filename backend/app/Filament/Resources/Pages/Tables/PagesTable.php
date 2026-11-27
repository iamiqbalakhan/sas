<?php

namespace App\Filament\Resources\Pages\Tables;

use App\Support\SiteSettings;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class PagesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('display_order')
            ->columns([
                TextColumn::make('title')->searchable()->sortable()->description(fn ($record) => '/'.$record->slug),
                TextColumn::make('status')->badge()->color(fn ($state) => $state === 'published' ? 'success' : 'gray'),
                IconColumn::make('show_in_footer')->label('Footer')->boolean(),
                TextColumn::make('updated_at')->since()->label('Updated'),
            ])
            ->recordActions([
                Action::make('view')->icon('heroicon-o-arrow-top-right-on-square')->label('View')
                    ->url(fn ($record) => SiteSettings::seo()['siteUrl'].'/'.$record->slug, shouldOpenInNewTab: true)
                    ->visible(fn ($record) => $record->status === 'published'),
                EditAction::make(),
            ])
            ->toolbarActions([BulkActionGroup::make([DeleteBulkAction::make()])]);
    }
}
