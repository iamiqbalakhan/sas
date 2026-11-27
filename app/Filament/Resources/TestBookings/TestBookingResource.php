<?php

namespace App\Filament\Resources\TestBookings;

use App\Filament\Resources\TestBookings\Pages\EditTestBooking;
use App\Filament\Resources\TestBookings\Pages\ListTestBookings;
use App\Filament\Resources\TestBookings\Schemas\TestBookingForm;
use App\Filament\Resources\TestBookings\Tables\TestBookingsTable;
use App\Models\TestBooking;
use BackedEnum;
use UnitEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

class TestBookingResource extends Resource
{
    protected static ?string $model = TestBooking::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBeaker;

    protected static string|UnitEnum|null $navigationGroup = 'Bookings';

    protected static ?int $navigationSort = 2;

    protected static ?string $modelLabel = 'Lab test booking';

    protected static ?string $recordTitleAttribute = 'customer_name';

    public static function getNavigationBadge(): ?string
    {
        $count = static::getModel()::where('status', 'unread')->count();

        return $count ? (string) $count : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'danger';
    }

    public static function form(Schema $schema): Schema
    {
        return TestBookingForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return TestBookingsTable::configure($table);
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
            'index' => ListTestBookings::route('/'),
            'edit' => EditTestBooking::route('/{record}/edit'),
        ];
    }
}
