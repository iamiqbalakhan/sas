<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Lab test bookings can now carry a typed home address (area, building, flat/villa), like appointments. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('test_bookings', function (Blueprint $table) {
            $table->text('address')->nullable()->after('appointment_time');
        });
    }

    public function down(): void
    {
        Schema::table('test_bookings', function (Blueprint $table) {
            $table->dropColumn('address');
        });
    }
};
