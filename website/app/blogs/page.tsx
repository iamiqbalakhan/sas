"use client";

import { useEffect, useState } from "react";

import BlogCard from "@/components/blogs/BlogCard";
import BlogsHero from "@/components/blogs/BlogsHero";
import blogService, { Blog } from "@/services/blog.service";

function BlogsLoader() {
  return (
    <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-[24px] border border-[var(--ba-border)] bg-white"
        >
          {/* Image */}
          <div className="aspect-[16/10] animate-pulse bg-[var(--ba-paper)]" />

          {/* Content */}
          <div className="space-y-4 p-6">
            {/* Category + date */}
            <div className="flex items-center gap-3">
              <div className="h-3 w-20 animate-pulse rounded-full bg-[var(--ba-paper)]" />

              <div className="h-3 w-3 animate-pulse rounded-full bg-[var(--ba-paper)]" />

              <div className="h-3 w-24 animate-pulse rounded-full bg-[var(--ba-paper)]" />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <div className="h-6 w-full animate-pulse rounded-md bg-[var(--ba-paper)]" />

              <div className="h-6 w-4/5 animate-pulse rounded-md bg-[var(--ba-paper)]" />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded-md bg-gray-100" />

              <div className="h-4 w-11/12 animate-pulse rounded-md bg-gray-100" />

              <div className="h-4 w-3/4 animate-pulse rounded-md bg-gray-100" />
            </div>

            {/* Read article */}
            <div className="pt-2">
              <div className="h-4 w-28 animate-pulse rounded-md bg-[var(--ba-paper)]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBlogs = async () => {
      try {
        const response = await blogService.getBlogs({
          page: 1,
          limit: 20,
          sortBy: "publishedAt",
          sortOrder: -1,
        });

        setBlogs(response.data || []);
      } catch (error) {
        console.error("Failed to load blogs:", error);
      } finally {
        setLoading(false);
      }
    };

    loadBlogs();
  }, []);

  return (
    <>
      <BlogsHero />

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        {loading ? (
          <BlogsLoader />
        ) : blogs.length > 0 ? (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {blogs.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-[var(--text-muted)]">No blogs found.</p>
          </div>
        )}
      </section>
    </>
  );
}
