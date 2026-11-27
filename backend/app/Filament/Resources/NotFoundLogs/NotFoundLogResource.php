<?php

namespace App\Filament\Resources\NotFoundLogs;

use App\Filament\Resources\NotFoundLogs\Pages\EditNotFoundLog;
use App\Filament\Resources\NotFoundLogs\Pages\ListNotFoundLogs;
use App\Filament\Resources\NotFoundLogs\Schemas\NotFoundLogForm;
use App\Filament\Resources\NotFoundLogs\Tables\NotFoundLogsTable;
use App\Models\NotFoundLog;
use BackedEnum;
use UnitEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class NotFoundLogResource extends Resource
{
    protected static ?string $model = NotFoundLog::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedExclamationTriangle;

    protected static string|UnitEnum|null $navigationGroup = 'SEO';

    protected static ?int $navigationSort = 2;

    protected static ?string $modelLabel = '404 error';

    protected static ?string $recordTitleAttribute = 'path';

    protected static ?string $navigationLabel = '404 monitor';

    protected static ?string $pluralModelLabel = '404 monitor';

    public static function getNavigationBadge(): ?string
    {
        $n = static::getModel()::where('is_resolved', false)->where('is_ignored', false)->where('last_seen_at', '>=', now()->subDays(30))->count();

        return $n ? (string) $n : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'warning';
    }

    public static function form(Schema $schema): Schema
    {
        return NotFoundLogForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return NotFoundLogsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListNotFoundLogs::route('/'),
            'edit' => EditNotFoundLog::route('/{record}/edit'),
        ];
    }
}
