<?php

namespace App\Filament\Resources\TestBookings\Schemas;

use App\Filament\Support\BookingStatus;
use App\Filament\Support\Contact;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class TestBookingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Group::make()->columnSpan(2)->schema([
                Section::make('Tests')->schema([
                    RepeatableEntry::make('tests')->hiddenLabel()->columns(4)->schema([
                        TextEntry::make('name')->columnSpan(2),
                        TextEntry::make('price')->money('AED'),
                        TextEntry::make('finalPrice')->label('Pays')->money('AED'),
                    ]),
                ]),
                Section::make('Price')->columns(3)->schema([
                    TextEntry::make('pricing.subtotal')->label('Subtotal')->money('AED'),
                    TextEntry::make('pricing.savings')->label('Discount')->money('AED'),
                    TextEntry::make('pricing.total')->label('Total')->money('AED')->weight('bold'),
                ]),
                Section::make('Visit')->columns(3)->schema([
                    DatePicker::make('appointment_date')->label('Date')->native(false),
                    TextInput::make('appointment_time')->label('Time (24h)')->regex('/^([01]\d|2[0-3]):[0-5]\d$/'),
                    TextEntry::make('created_at')->label('Received')->dateTime('d M Y, g:i A', 'Asia/Dubai'),
                ]),
            ]),
            Group::make()->schema([
                Section::make('Status')->schema([
                    BookingStatus::select(),
                    Textarea::make('admin_notes')->label('Internal notes')->rows(4),
                ]),
                Section::make('Customer')->schema([
                    TextInput::make('customer_name')->label('Name')->required(),
                    TextInput::make('customer_phone')->label('Phone')->tel()->required()->suffixAction(Contact::whatsapp('customer_phone')),
                    TextInput::make('customer_email')->label('Email')->email(),
                    Textarea::make('address')->label('Address')->rows(2),
                    TextEntry::make('location')->label('Location')
                        ->state(fn ($record) => Contact::mapLink($record?->location))->html()->placeholder('Not shared'),
                ]),
            ]),
        ]);
    }
}
