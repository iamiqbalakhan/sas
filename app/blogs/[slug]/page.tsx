import Image from "next/image";
import { notFound } from "next/navigation";

import BlogCard from "@/components/blogs/BlogCard";
import blogService from "@/services/blog.service";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await blogService.getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedResponse = await blogService.getBlogs({
    page: 1,
    limit: 4,
    sortBy: "publishedAt",
    sortOrder: -1,
  });

  const relatedBlogs = relatedResponse.data
    .filter((blog) => blog.slug !== post.slug)
    .slice(0, 3);

  const publishedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <main className="bg-white">
      <article className="mx-auto max-w-5xl px-6 py-14 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
            {post.category && (
              <span className="font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                {post.category}
              </span>
            )}

            {publishedDate && (
              <>
                <span className="text-gray-300">•</span>

                <span className="text-gray-500">{publishedDate}</span>
              </>
            )}

            {post.author?.name && (
              <>
                <span className="text-gray-300">•</span>

                <span className="text-gray-500">By {post.author.name}</span>
              </>
            )}
          </div>

          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-600">
              {post.excerpt}
            </p>
          )}

          {post.featuredImage && (
            <div className="relative mt-10 aspect-[16/8] overflow-hidden rounded-3xl bg-gray-100">
              <Image
                src={post.featuredImage}
                alt={post.featuredImageMeta?.alt || post.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 1024px"
              />
            </div>
          )}

          {post.content && (
            <div
              className="blog-content mt-12"
              dangerouslySetInnerHTML={{
                __html: post.content,
              }}
            />
          )}
        </div>
      </article>

      {relatedBlogs.length > 0 && (
        <section className="border-t border-gray-100 bg-gray-50">
          <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
            <div className="mb-10">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                Continue Reading
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
                More from our blog
              </h2>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBlogs.map((blog) => (
                <BlogCard key={blog.slug} post={blog} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
