<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Blog;
use App\Models\BlogCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlogCategoryTest extends TestCase
{
    use RefreshDatabase;

    private function blog(string $slug, ?string $category, string $status = 'published'): Blog
    {
        return Blog::create(['title' => ucfirst($slug), 'slug' => $slug, 'content' => '<p>'.str_repeat('word ', 450).'</p>', 'status' => $status, 'category' => $category]);
    }

    public function test_api_lists_active_categories_with_published_blogs_in_order(): void
    {
        BlogCategory::create(['name' => 'Physiotherapy', 'display_order' => 2]);
        BlogCategory::create(['name' => 'Home Nursing', 'display_order' => 1]);
        BlogCategory::create(['name' => 'Empty One', 'display_order' => 3]);
        BlogCategory::create(['name' => 'Hidden', 'display_order' => 4, 'is_active' => false]);
        $this->blog('a', 'home-nursing');
        $this->blog('b', 'physiotherapy');
        $this->blog('c', 'hidden');
        $this->blog('d', 'empty-one', 'draft');

        $this->getJson('/api/v1/public/blog-categories')->assertOk()
            ->assertJsonPath('data', [
                ['name' => 'Home Nursing', 'slug' => 'home-nursing', 'totalBlogs' => 1],
                ['name' => 'Physiotherapy', 'slug' => 'physiotherapy', 'totalBlogs' => 1],
            ]);
    }

    public function test_blog_list_has_category_name_and_read_time(): void
    {
        BlogCategory::create(['name' => 'Home Nursing']);
        $this->blog('a', 'home-nursing');

        $this->getJson('/api/v1/public/blogs?category=home-nursing')->assertOk()
            ->assertJsonPath('data.0.categoryName', 'Home Nursing')
            ->assertJsonPath('data.0.readMinutes', 3);
    }

    /** Older blogs store the category name ("Health & Wellness", "Vitamin "), not the slug. */
    public function test_blogs_with_category_names_count_and_filter_by_slug(): void
    {
        BlogCategory::create(['name' => 'Health & Wellness']);
        BlogCategory::create(['name' => 'Vitamin']);
        $this->blog('a', 'Health & Wellness');
        $this->blog('b', 'Vitamin ');
        $this->blog('c', 'vitamin');

        $this->getJson('/api/v1/public/blog-categories')->assertOk()
            ->assertJsonPath('data', [
                ['name' => 'Health & Wellness', 'slug' => 'health-wellness', 'totalBlogs' => 1],
                ['name' => 'Vitamin', 'slug' => 'vitamin', 'totalBlogs' => 2],
            ]);
        $this->getJson('/api/v1/public/blogs?category=vitamin')->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.category', 'vitamin');
        $this->getJson('/api/v1/public/blogs?category=health-wellness')->assertOk()
            ->assertJsonPath('data.0.category', 'health-wellness')
            ->assertJsonPath('data.0.categoryName', 'Health & Wellness');
    }

    /** The CMS auto-deploys from GitHub without migrating: blogs must still load before the table exists. */
    public function test_blog_api_still_works_when_categories_table_is_missing(): void
    {
        $this->blog('a', 'home-nursing');
        \Illuminate\Support\Facades\Schema::drop('blog_categories');

        $this->getJson('/api/v1/public/blogs')->assertOk()
            ->assertJsonPath('data.0.slug', 'a')
            ->assertJsonPath('data.0.categoryName', 'Home Nursing');
        $this->getJson('/api/v1/public/blogs/a')->assertOk();
        $this->getJson('/api/v1/public/blog-categories')->assertOk()->assertJsonPath('data', []);
    }

    public function test_admin_pages_open(): void
    {
        BlogCategory::create(['name' => 'Home Nursing']);
        $this->actingAs(User::factory()->create(['role' => Role::Admin, 'status' => 'active']));
        $this->get('/admin/blog-categories')->assertOk()->assertSee('Home Nursing');
        $this->get('/admin/blogs/create')->assertOk();
    }
}
