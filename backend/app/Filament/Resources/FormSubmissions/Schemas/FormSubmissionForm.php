<?php

namespace App\Filament\Resources\FormSubmissions\Schemas;

use App\Models\FormSubmission;
use Filament\Forms\Components\Select;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class FormSubmissionForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columnSpanFull()->columns(2)->schema([
                TextEntry::make('type')->formatStateUsing(fn ($state) => FormSubmission::TYPES[$state] ?? $state),
                TextEntry::make('created_at')->label('Received')->dateTime('d M Y, g:i A', 'Asia/Dubai'),
                TextEntry::make('name'),
                TextEntry::make('service')->placeholder('—'),
                TextEntry::make('email')->copyable()->placeholder('—'),
                TextEntry::make('phone')->copyable()->placeholder('—'),
                TextEntry::make('data.position')->label('Position applied for')->placeholder('—')
                    ->visible(fn ($record) => $record?->type === 'career'),
                TextEntry::make('data.experience')->label('Experience')->placeholder('—')
                    ->visible(fn ($record) => $record?->type === 'career'),
                TextEntry::make('data.page')->label('Page')->placeholder('—')
                    ->visible(fn ($record) => in_array($record?->type, FormSubmission::QUICK_LEAD_TYPES, true)),
                TextEntry::make('utm')->label('Campaign (UTM)')->placeholder('—')
                    ->state(fn ($record) => collect($record?->data['utm'] ?? [])->map(fn ($v, $k) => "{$k}: {$v}")->implode(', ') ?: null)
                    ->visible(fn ($record) => in_array($record?->type, FormSubmission::QUICK_LEAD_TYPES, true)),
                TextEntry::make('message')->columnSpanFull()->prose()->placeholder('—'),
                Select::make('status')->options(['unread' => 'Unread', 'read' => 'Read', 'replied' => 'Replied', 'archived' => 'Archived'])->required()->native(false),
            ]),
        ]);
    }
}
