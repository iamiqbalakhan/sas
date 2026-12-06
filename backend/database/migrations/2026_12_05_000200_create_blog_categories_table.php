<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/** Blog categories (shown as filter pills on the website blog page). Seeded from the categories the blogs already use. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blog_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedInteger('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        $names = [];
        foreach (DB::table('blogs')->select('category', 'categories')->get() as $row) {
            if (filled($row->category)) {
                $names[Str::slug($row->category)] ??= Str::headline($row->category);
            }
            foreach (json_decode((string) $row->categories, true) ?: [] as $c) {
                if (is_array($c) && filled($c['slug'] ?? null)) {
                    $names[Str::slug($c['slug'])] ??= html_entity_decode((string) ($c['name'] ?? Str::headline($c['slug'])));
                }
            }
        }
        unset($names['uncategorized']);
        $order = 0;
        foreach ($names as $slug => $name) {
            DB::table('blog_categories')->insert([
                'name' => $name, 'slug' => $slug, 'display_order' => ++$order, 'is_active' => true,
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('blog_categories');
    }
};
