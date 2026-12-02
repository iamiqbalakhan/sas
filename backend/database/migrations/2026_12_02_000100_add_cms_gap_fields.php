<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Fields the old admin had and the new CMS was missing (blog "featured", test category image + status). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('blogs', function (Blueprint $table) {
            $table->boolean('featured')->default(false)->index()->after('status');
        });

        Schema::table('test_categories', function (Blueprint $table) {
            $table->string('image', 1024)->nullable()->after('icon');
            $table->boolean('is_active')->default(true)->after('display_order');
        });
    }

    public function down(): void
    {
        Schema::table('blogs', function (Blueprint $table) {
            $table->dropIndex(['featured']);
            $table->dropColumn('featured');
        });

        Schema::table('test_categories', function (Blueprint $table) {
            $table->dropColumn(['image', 'is_active']);
        });
    }
};
