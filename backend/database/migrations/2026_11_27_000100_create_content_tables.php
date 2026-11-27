<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('slug')->unique();
            $table->string('nav_label');
            $table->string('title');
            $table->text('tagline')->nullable();
            $table->string('hero_image', 1024)->nullable();
            $table->string('icon_key', 64)->nullable();
            $table->json('intro')->nullable();
            $table->json('why_choose')->nullable();
            $table->json('process')->nullable();
            $table->json('offerings')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('status', 20)->default('draft')->index();
            $table->boolean('featured')->default(false);
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('packages', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('slug')->unique();
            $table->string('nav_label');
            $table->string('title');
            $table->text('tagline')->nullable();
            $table->string('hero_image', 1024)->nullable();
            $table->string('icon_key', 64)->nullable();
            $table->string('category', 40)->default('other')->index();
            $table->text('description')->nullable();
            $table->json('biomarkers')->nullable();
            $table->json('preparation')->nullable();
            $table->json('home_collection')->nullable();
            $table->json('reports')->nullable();
            $table->json('pricing')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('status', 20)->default('draft')->index();
            $table->boolean('featured')->default(false);
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('test_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('icon', 64)->nullable();
            $table->text('description')->nullable();
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('lab_tests', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->index();
            $table->string('category_slug')->nullable()->index();
            $table->decimal('price', 10, 2)->default(0);
            $table->decimal('discount_price', 10, 2)->nullable();
            $table->string('duration', 60)->nullable();
            $table->string('report_time', 60)->nullable();
            $table->string('sample_type', 60)->nullable();
            $table->boolean('popular')->default(false);
            $table->boolean('featured')->default(false);
            $table->boolean('home_collection')->default(true);
            $table->text('short_description')->nullable();
            $table->text('description')->nullable();
            $table->text('preparation')->nullable();
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('thumbnail', 1024)->nullable();
            $table->string('banner', 1024)->nullable();
            $table->json('gallery')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('blogs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->unsignedBigInteger('wordpress_id')->nullable();
            $table->string('title');
            $table->string('slug')->unique();
            $table->longText('content')->nullable();
            $table->text('excerpt')->nullable();
            $table->longText('plain_text_content')->nullable();
            $table->string('featured_image', 1024)->nullable();
            $table->unsignedBigInteger('featured_media_id')->nullable();
            $table->json('featured_image_meta')->nullable();
            $table->json('images')->nullable();
            $table->string('category')->nullable()->index();
            $table->json('categories')->nullable();
            $table->json('tags')->nullable();
            $table->json('author')->nullable();
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('published_at')->nullable()->index();
            $table->timestamp('modified_at')->nullable();
            $table->string('wordpress_url', 1024)->nullable();
            $table->json('seo')->nullable();
            $table->timestamps();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->text('question');
            $table->text('answer');
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Free-form page sections (homepage, about, contact...) edited from the admin.
        Schema::create('website_sections', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->json('data')->nullable();
            $table->timestamps();
        });

        Schema::create('doctors', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('qualification')->nullable();
            $table->string('experience')->nullable();
            $table->string('department')->nullable();
            $table->string('image', 1024)->nullable();
            $table->text('description')->nullable();
            $table->string('availability')->nullable();
            $table->string('status', 20)->default('active');
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('patient_name');
            $table->string('photo', 1024)->nullable();
            $table->text('review');
            $table->unsignedTinyInteger('rating')->default(5);
            $table->string('status', 20)->default('active');
            $table->timestamps();
        });

        Schema::create('media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('url', 1024);
            $table->string('folder')->default('general')->index();
            $table->string('disk', 20)->default('public');
            $table->string('path', 1024)->nullable();
            $table->string('public_id')->nullable(); // Cloudinary public id
            $table->unsignedBigInteger('size')->nullable();
            $table->string('mime_type', 100)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['media', 'testimonials', 'doctors', 'website_sections', 'faqs', 'blogs', 'lab_tests', 'test_categories', 'packages', 'services'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
