<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('appointment'); // requested service
            $table->string('customer_name');
            $table->string('customer_phone', 40);
            $table->string('customer_email')->nullable();
            $table->text('address')->nullable();
            $table->date('appointment_date')->nullable();
            $table->string('appointment_time', 10)->nullable();
            $table->string('timezone', 40)->default('Asia/Dubai');
            $table->json('package')->nullable();
            $table->json('add_on_tests')->nullable();
            $table->json('pricing')->nullable();
            $table->json('location')->nullable();
            $table->string('status', 20)->default('unread')->index();
            $table->string('source', 40)->default('public-website');
            $table->text('admin_notes')->nullable();
            $table->timestamps();
            $table->index('created_at');
        });

        Schema::create('test_bookings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('customer_name');
            $table->string('customer_phone', 40);
            $table->string('customer_email')->nullable();
            $table->date('appointment_date')->nullable();
            $table->string('appointment_time', 10)->nullable();
            $table->json('tests');
            $table->json('pricing')->nullable();
            $table->json('location')->nullable();
            $table->string('status', 20)->default('unread')->index();
            $table->string('source', 40)->default('public-website');
            $table->text('admin_notes')->nullable();
            $table->timestamps();
            $table->index('created_at');
        });

        Schema::create('form_submissions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type', 30)->index(); // contact | booking | career | newsletter
            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('service')->nullable();
            $table->text('message')->nullable();
            $table->json('data')->nullable();
            $table->string('status', 20)->default('unread')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('form_submissions');
        Schema::dropIfExists('test_bookings');
        Schema::dropIfExists('appointments');
    }
};
