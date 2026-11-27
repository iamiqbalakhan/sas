<?php

namespace App\Filament\Resources\Packages\Tables;

use App\Filament\Support\ContentTable;
use App\Models\Package;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class PackagesTable
{
    public static function configure(Table $table): Table
    {
        return ContentTable::configure(
            $table,
            [
                TextColumn::make('category')->formatStateUsing(fn ($state) => Package::CATEGORIES[$state] ?? $state),
                TextColumn::make('pricing.displayPrice')->label('Price'),
            ],
            [SelectFilter::make('category')->options(Package::CATEGORIES)],
        );
    }
}
