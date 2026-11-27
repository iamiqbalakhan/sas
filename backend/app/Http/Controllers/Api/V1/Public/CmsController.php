<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Presenters\Present;
use App\Models\KbArticle;
use App\Models\KbCategory;
use App\Models\Page;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CmsController extends Controller
{
    public function pages(): JsonResponse
    {
        $pages = Page::published()->orderBy('display_order')->orderBy('title')->get();

        return ApiResponse::ok($pages->map(fn ($p) => Present::page($p, false))->values());
    }

    public function page(string $slug): JsonResponse
    {
        $page = Page::published()->where('slug', $slug)->first();

        return $page ? ApiResponse::ok(Present::page($page)) : ApiResponse::fail('Page not found', 404);
    }

    /** All categories with their published article counts, plus optional search across articles. */
    public function knowledgeBase(Request $request): JsonResponse
    {
        $categories = KbCategory::where('is_active', true)
            ->withCount(['articles' => fn ($q) => $q->where('status', 'published')])
            ->orderBy('display_order')->orderBy('name')->get()
            ->filter(fn ($c) => $c->articles_count > 0)
            ->map(fn ($c) => Present::kbCategory($c))->values();

        $data = ['categories' => $categories];

        $term = trim((string) $request->query('search', ''));
        if ($term !== '') {
            $like = '%'.addcslashes(Str::limit($term, 100, ''), '%_\\').'%';
            $data['results'] = KbArticle::published()->with('category')
                ->where(fn ($q) => $q->where('question', 'like', $like)->orWhere('answer', 'like', $like)->orWhere('body', 'like', $like))
                ->orderBy('display_order')->limit(30)->get()
                ->map(fn ($a) => Present::kbArticle($a, false))->values();
        }

        return ApiResponse::ok($data);
    }

    public function kbCategory(string $category): JsonResponse
    {
        $cat = KbCategory::where('is_active', true)->where('slug', $category)->first();
        if (! $cat) {
            return ApiResponse::fail('Category not found', 404);
        }

        $articles = $cat->publishedArticles()->with('category')->get();

        return ApiResponse::ok(Present::kbCategory($cat, $articles->count()) + [
            'articles' => $articles->map(fn ($a) => Present::kbArticle($a, false))->values(),
        ]);
    }

    public function kbArticle(string $category, string $slug): JsonResponse
    {
        $article = KbArticle::published()->with('category')
            ->whereHas('category', fn ($q) => $q->where('slug', $category))
            ->where('slug', $slug)->first();
        if (! $article) {
            return ApiResponse::fail('Article not found', 404);
        }

        $related = KbArticle::published()->with('category')
            ->where('kb_category_id', $article->kb_category_id)->whereKeyNot($article->id)
            ->orderBy('display_order')->limit(6)->get();

        return ApiResponse::ok(Present::kbArticle($article) + [
            'related' => $related->map(fn ($a) => Present::kbArticle($a, false))->values(),
        ]);
    }
}
