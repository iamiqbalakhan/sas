import { Blog } from "@/services/blog.service";
import Image from "next/image";
import Link from "next/link";

interface BlogCardProps {
  post: Blog;
}

export default function BlogCard({ post }: BlogCardProps) {
  const date = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group block overflow-hidden rounded-[24px] border border-[var(--ba-line)] bg-[var(--ba-paper)] transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {post.featuredImage ? (
          <Image
            src={post.featuredImage}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-[var(--ba-paper)]" />
        )}
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          {post.category && <span>{post.category}</span>}
          {post.category && date && <span>·</span>}
          {date && <span>{date}</span>}
        </div>

        <h2 className="mt-3 font-display text-2xl leading-tight text-[var(--text-primary)]">
          {post.title}
        </h2>

        {post.excerpt && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--text-muted)]">
            {post.excerpt}
          </p>
        )}

        <div className="mt-5 text-sm font-semibold text-[var(--accent)]">
          Read Article →
        </div>
      </div>
    </Link>
  );
}
