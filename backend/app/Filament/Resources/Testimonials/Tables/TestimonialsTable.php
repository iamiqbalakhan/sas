<?php

namespace App\Filament\Resources\Testimonials\Tables;

use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class TestimonialsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('patient_name')->searchable(),
                TextColumn::make('review')->limit(80)->wrap(),
                TextColumn::make('rating')->formatStateUsing(fn ($state) => str_repeat('★', (int) $state)),
                TextColumn::make('status')->badge()->color(fn ($state) => $state === 'active' ? 'success' : 'gray'),
            ])
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }
}
