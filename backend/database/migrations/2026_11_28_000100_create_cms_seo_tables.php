<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        // Key/value site settings (SEO, AI/LLMs, integrations).
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key', 100)->primary();
            $table->json('value')->nullable();
            $table->timestamps();
        });

        Schema::create('redirects', function (Blueprint $table) {
            $table->id();
            $table->string('source_path', 500)->unique();   // always stored as "/path" without trailing slash
            $table->string('target', 1000)->nullable();      // "/new-path" or "https://..." (null for 410 Gone)
            $table->unsignedSmallInteger('status_code')->default(301);
            $table->boolean('match_prefix')->default(false); // "/product/*" style: also catches sub-paths
            $table->boolean('is_active')->default(true);
            $table->unsignedBigInteger('hits')->default(0);
            $table->timestamp('last_hit_at')->nullable();
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('not_found_logs', function (Blueprint $table) {
            $table->id();
            $table->string('path', 500)->unique();
            $table->unsignedBigInteger('hits')->default(1);
            $table->string('last_referrer', 1000)->nullable();
            $table->string('last_user_agent', 500)->nullable();
            $table->boolean('is_resolved')->default(false)->index();
            $table->boolean('is_ignored')->default(false);
            $table->timestamp('first_seen_at')->nullable();
            $table->timestamp('last_seen_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('pages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('subtitle', 500)->nullable();
            $table->string('hero_image', 1024)->nullable();
            $table->longText('content')->nullable();
            $table->string('status', 20)->default('draft')->index();
            $table->boolean('show_in_footer')->default(false);
            $table->integer('display_order')->default(0);
            $table->json('seo')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('kb_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('icon', 64)->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('display_order')->default(0);
            $table->json('seo')->nullable();
            $table->timestamps();
        });

        Schema::create('kb_articles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('kb_category_id')->constrained('kb_categories')->cascadeOnDelete();
            $table->string('question');            // the title, written the way people ask it
            $table->string('slug');
            $table->text('answer');                // short, direct answer (FAQ, rich results, AI answers)
            $table->longText('body')->nullable();  // optional in-depth article
            $table->string('status', 20)->default('published')->index();
            $table->boolean('show_on_homepage')->default(false);
            $table->integer('display_order')->default(0);
            $table->string('related_service')->nullable();
            $table->json('seo')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->unique(['kb_category_id', 'slug']);
        });

        // Per-record SEO for content that didn't have it yet.
        foreach (['services', 'packages', 'lab_tests'] as $t) {
            Schema::table($t, fn (Blueprint $table) => $table->json('seo')->nullable());
        }

        // TeleCRM sync status on every lead.
        foreach (['appointments', 'test_bookings', 'form_submissions'] as $t) {
            Schema::table($t, function (Blueprint $table) {
                $table->string('crm_status', 20)->default('pending')->index(); // pending | synced | failed | skipped
                $table->unsignedSmallInteger('crm_attempts')->default(0);
                $table->string('crm_error', 1000)->nullable();
                $table->timestamp('crm_synced_at')->nullable();
            });
        }

        // Old flat FAQs become knowledge-base articles shown on the homepage.
        if (Schema::hasTable('faqs')) {
            $faqs = DB::table('faqs')->orderBy('display_order')->get();
            if ($faqs->isNotEmpty()) {
                $catId = DB::table('kb_categories')->insertGetId([
                    'name' => 'General', 'slug' => 'general', 'description' => 'Common questions about our home healthcare services.',
                    'display_order' => 1, 'is_active' => true, 'created_at' => now(), 'updated_at' => now(),
                ]);
                foreach ($faqs as $i => $f) {
                    DB::table('kb_articles')->insert([
                        'id' => (string) Str::uuid(), 'kb_category_id' => $catId, 'question' => $f->question,
                        'slug' => Str::limit(Str::slug($f->question), 180, '') ?: 'question-'.$f->id, 'answer' => $f->answer,
                        'status' => $f->is_active ? 'published' : 'draft', 'show_on_homepage' => (bool) $f->is_active,
                        'display_order' => $i + 1, 'published_at' => now(), 'created_at' => now(), 'updated_at' => now(),
                    ]);
                }
            }
            Schema::drop('faqs');
        }
    }

    public function down(): void
    {
        foreach (['appointments', 'test_bookings', 'form_submissions'] as $t) {
            Schema::table($t, fn (Blueprint $table) => $table->dropColumn(['crm_status', 'crm_attempts', 'crm_error', 'crm_synced_at']));
        }
        foreach (['services', 'packages', 'lab_tests'] as $t) {
            Schema::table($t, fn (Blueprint $table) => $table->dropColumn('seo'));
        }
        foreach (['kb_articles', 'kb_categories', 'pages', 'not_found_logs', 'redirects', 'settings'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
