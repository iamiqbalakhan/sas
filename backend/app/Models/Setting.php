<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Key/value site settings grouped by key: "seo", "ai", "telecrm".
 * Read with Setting::group('seo'), write with Setting::put('seo', [...]).
 */
class Setting extends Model
{
    public $incrementing = false;

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['value' => 'array'];
    }

    public static function group(string $key, array $defaults = []): array
    {
        $stored = Cache::rememberForever("setting:{$key}", fn () => static::find($key)?->value ?? []);

        return array_replace_recursive($defaults, $stored);
    }

    public static function put(string $key, array $value): void
    {
        static::updateOrCreate(['key' => $key], ['value' => $value]);
        Cache::forget("setting:{$key}");
    }
}
