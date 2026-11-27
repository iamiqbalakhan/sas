<?php

namespace App\Filament\Support;

use Filament\Actions\Action;
use Illuminate\Support\HtmlString;

class Contact
{
    public static function whatsapp(string $field): Action
    {
        return Action::make('whatsapp')
            ->icon('heroicon-o-chat-bubble-left-ellipsis')
            ->tooltip('Open WhatsApp')
            ->url(fn ($record) => $record && $record->{$field}
                ? 'https://wa.me/'.self::uaeNumber($record->{$field})
                : null, shouldOpenInNewTab: true);
    }

    /** 05x xxx xxxx -> 9715x xxx xxxx so wa.me links work. */
    public static function uaeNumber(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone);
        if (str_starts_with($digits, '00')) {
            $digits = substr($digits, 2);
        }

        return str_starts_with($digits, '05') ? '971'.substr($digits, 1) : $digits;
    }

    public static function mapLink(?array $location): ?HtmlString
    {
        if (empty($location['latitude']) || empty($location['longitude'])) {
            return null;
        }
        $q = $location['latitude'].','.$location['longitude'];

        return new HtmlString('<a class="text-primary-600 underline" target="_blank" rel="noopener" href="https://maps.google.com/?q='.e($q).'">Open in Google Maps</a>');
    }
}
