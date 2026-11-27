<?php

namespace App\Support;

use App\Models\LabTest;
use App\Models\TestCategory;
use Illuminate\Support\Str;
use SplFileObject;

/**
 * Bulk add / update lab tests from a CSV (Excel → Save as CSV).
 * Rows are matched on "id" if given, otherwise on "slug" (made from the name), so
 * re-uploading an edited sheet updates prices instead of duplicating tests.
 */
class LabTestCsv
{
    public const COLUMNS = ['id', 'name', 'category', 'price', 'discount_price', 'sample_type', 'report_time', 'duration',
        'preparation', 'short_description', 'description', 'home_collection', 'popular', 'status'];

    /** @return array{created:int, updated:int, errors:array<int,string>} */
    public static function import(string $path): array
    {
        $file = new SplFileObject($path);
        $file->setFlags(SplFileObject::READ_CSV | SplFileObject::SKIP_EMPTY | SplFileObject::READ_AHEAD | SplFileObject::DROP_NEW_LINE);

        $header = null;
        $created = $updated = 0;
        $errors = [];
        $categories = TestCategory::pluck('slug', 'name')->mapWithKeys(fn ($slug, $name) => [Str::lower($name) => $slug])->all()
            + TestCategory::pluck('slug', 'slug')->all();

        foreach ($file as $i => $row) {
            if ($row === [null] || $row === false) {
                continue;
            }
            if ($header === null) {
                $header = array_map(fn ($h) => Str::snake(trim(preg_replace('/^\xEF\xBB\xBF/', '', (string) $h))), $row);
                if (! in_array('name', $header) || ! in_array('price', $header)) {
                    return ['created' => 0, 'updated' => 0, 'errors' => ['The first row must contain at least "name" and "price" columns.']];
                }

                continue;
            }

            $r = array_combine($header, array_pad(array_slice($row, 0, count($header)), count($header), null));
            $line = $i + 1;
            $name = trim((string) ($r['name'] ?? ''));
            $price = self::number($r['price'] ?? null);
            if ($name === '' || $price === null) {
                $errors[] = "Row {$line}: name and price are required.";

                continue;
            }

            $catInput = trim((string) ($r['category'] ?? ''));
            $catSlug = $catInput === '' ? null : ($categories[Str::lower($catInput)] ?? $categories[$catInput] ?? null);
            if ($catInput !== '' && ! $catSlug) {
                $catSlug = TestCategory::create(['name' => $catInput, 'slug' => Str::slug($catInput)])->slug;
                $categories[Str::lower($catInput)] = $catSlug;
            }

            $attributes = array_filter([
                'name' => $name,
                'slug' => Str::slug($name),
                'category_slug' => $catSlug,
                'price' => $price,
                'discount_price' => self::number($r['discount_price'] ?? null),
                'sample_type' => $r['sample_type'] ?? null,
                'report_time' => $r['report_time'] ?? null,
                'duration' => $r['duration'] ?? null,
                'preparation' => $r['preparation'] ?? null,
                'short_description' => $r['short_description'] ?? null,
                'description' => $r['description'] ?? null,
                'home_collection' => self::bool($r['home_collection'] ?? null),
                'popular' => self::bool($r['popular'] ?? null),
                'status' => in_array($r['status'] ?? null, ['active', 'inactive'], true) ? $r['status'] : null,
            ], fn ($v) => $v !== null && $v !== '');

            $test = filled($r['id'] ?? null) ? LabTest::find((int) $r['id']) : LabTest::where('slug', $attributes['slug'])->first();
            if ($test) {
                $test->update($attributes);
                $updated++;
            } else {
                LabTest::create($attributes + ['status' => 'active', 'home_collection' => true]);
                $created++;
            }
        }

        return compact('created', 'updated', 'errors');
    }

    public static function template(): string
    {
        return implode(',', self::COLUMNS)."\n"
            .",Vitamin D (25-OH),Vitamins & Nutrition,150,120,Blood,24 hours,15 mins,No fasting needed,Checks vitamin D levels,,yes,yes,active\n";
    }

    private static function number(mixed $v): ?float
    {
        $v = trim(str_ireplace(['AED', ','], '', (string) $v));

        return is_numeric($v) ? (float) $v : null;
    }

    private static function bool(mixed $v): ?bool
    {
        if ($v === null || trim((string) $v) === '') {
            return null;
        }

        return in_array(Str::lower(trim((string) $v)), ['1', 'yes', 'y', 'true', 'x'], true);
    }
}
