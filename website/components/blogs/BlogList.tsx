"use client";

import { useEffect, useMemo, useState } from "react";
import BlogCard from "@/components/blogs/BlogCard";
import type { Blog } from "@/services/blog.service";

export type BlogCategoryPill = { name: string; slug: string };

/** Category pills + blog grid. All blogs come from the server; filtering happens in the browser (instant, no reload). */
export default function BlogList({ blogs, categories }: { blogs: Blog[]; categories: BlogCategoryPill[] }) {
  const [active, setActive] = useState("all");

  // Support links like /blogs?category=home-nursing
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    if (c && categories.some((x) => x.slug === c)) setActive(c);
  }, [categories]);

  const shown = useMemo(() => (active === "all" ? blogs : blogs.filter((b) => b.category === active)), [active, blogs]);

  function pick(slug: string) {
    setActive(slug);
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", slug);
    window.history.replaceState(null, "", url.toString());
  }

  const pill = (selected: boolean) =>
    `min-h-10 whitespace-nowrap rounded-full border px-5 text-sm font-medium transition ${
      selected
        ? "border-[var(--ba-navy-deep)] bg-[var(--ba-navy-deep)] text-white shadow-md"
        : "border-[var(--ba-line)] bg-white text-[var(--ba-navy-deep)] shadow-sm hover:border-[var(--ba-navy-deep)]/40"
    }`;

  return (
    <>
      {categories.length > 0 && (
        <div role="tablist" aria-label="Blog categories" className="-mx-6 flex gap-3 overflow-x-auto px-6 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          <button type="button" role="tab" aria-selected={active === "all"} onClick={() => pick("all")} className={pill(active === "all")}>
            All
          </button>
          {categories.map((c) => (
            <button key={c.slug} type="button" role="tab" aria-selected={active === c.slug} onClick={() => pick(c.slug)} className={pill(active === c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      {shown.length > 0 ? (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <p className="py-20 text-center text-[var(--text-muted)]">No blogs in this category yet.</p>
      )}
    </>
  );
}
