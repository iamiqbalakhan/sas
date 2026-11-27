<?php

namespace App\Filament\Resources\NotFoundLogs\Schemas;

use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Schema;

class NotFoundLogForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('path')->copyable(),
            TextEntry::make('hits'),
            TextEntry::make('last_referrer')->label('Came from')->placeholder('Direct / unknown'),
            TextEntry::make('last_user_agent')->label('Browser / bot'),
            TextEntry::make('first_seen_at')->dateTime(),
            TextEntry::make('last_seen_at')->dateTime(),
        ]);
    }
}
