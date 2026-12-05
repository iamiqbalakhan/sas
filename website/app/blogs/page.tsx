import BlogsHero from "@/components/blogs/BlogsHero";
import BlogList, { type BlogCategoryPill } from "@/components/blogs/BlogList";
import { cmsGet } from "@/lib/cms";
import type { Blog } from "@/services/blog.service";

// Rendered on the server (refreshed every 5 minutes), so blogs and their images are in the first HTML.
export const revalidate = 300;

export default async function BlogsPage() {
  const [blogs, categories] = await Promise.all([
    cmsGet<Blog[]>("/blogs?limit=100&page=1"),
    cmsGet<BlogCategoryPill[]>("/blog-categories"),
  ]);

  return (
    <>
      <BlogsHero />

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10 lg:py-20">
        {blogs && blogs.length > 0 ? (
          <BlogList blogs={blogs} categories={categories ?? []} />
        ) : (
          <p className="py-20 text-center text-[var(--text-muted)]">No blogs found.</p>
        )}
      </section>
    </>
  );
}
