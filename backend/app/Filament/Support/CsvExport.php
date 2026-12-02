<?php

namespace App\Filament\Support;

use Filament\Actions\Action;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Arr;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * "Export CSV" button for list pages (old admin: Forms → Export).
 * Exports the rows that match the table's current filters and search.
 * Patient data, so only admins and super admins see it.
 */
class CsvExport
{
    /** @param array<string, string|callable> $columns heading => attribute (dot notation) or fn ($record) */
    public static function action(string $filename, array $columns): Action
    {
        return Action::make('exportCsv')->label('Export CSV')->color('gray')->icon('heroicon-o-arrow-down-tray')
            ->visible(fn () => (bool) auth()->user()?->canManageBookings())
            ->action(function (ListRecords $livewire) use ($filename, $columns): StreamedResponse {
                $query = $livewire->getFilteredSortedTableQuery();

                return response()->streamDownload(function () use ($query, $columns) {
                    $out = fopen('php://output', 'w');
                    fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel shows Arabic names correctly
                    fputcsv($out, array_keys($columns));
                    foreach ($query->lazy(500) as $record) {
                        fputcsv($out, array_map(fn ($col) => self::cell(is_callable($col) ? $col($record) : data_get($record, $col)), array_values($columns)));
                    }
                    fclose($out);
                }, $filename.'-'.now('Asia/Dubai')->format('Y-m-d-His').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
            });
    }

    /** Flattens a value to text and blocks spreadsheet formula injection (=, +, -, @ at the start). */
    public static function cell(mixed $value): string
    {
        if ($value instanceof \DateTimeInterface) {
            $value = \Illuminate\Support\Carbon::instance($value)->timezone('Asia/Dubai')->format('Y-m-d H:i');
        } elseif ($value instanceof \BackedEnum) {
            $value = $value->value;
        } elseif (is_array($value)) {
            $value = Arr::isList($value)
                ? implode('; ', array_map(fn ($v) => is_array($v) ? ($v['name'] ?? json_encode($v)) : (string) $v, $value))
                : json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        } elseif (is_bool($value)) {
            $value = $value ? 'Yes' : 'No';
        }
        $value = (string) $value;

        if (preg_match('/^[+-]?[\d\s().-]+$/', $value)) {
            return $value; // phone numbers and amounts: digits can't form a formula
        }

        return $value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true) ? "'".$value : $value;
    }
}
