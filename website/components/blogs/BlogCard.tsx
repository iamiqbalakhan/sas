import { Blog } from "@/services/blog.service";
import Image from "next/image";
import Link from "next/link";

interface BlogCardProps {
  post: Blog;
  /** First cards on the page: load the image straight away. */
  priority?: boolean;
}

export default function BlogCard({ post, priority = false }: BlogCardProps) {
  const category = post.categoryName || (post.category && post.category !== "uncategorized" ? post.category : "");
  const minutes = post.readMinutes && post.readMinutes > 0 ? post.readMinutes : null;

  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-[var(--ba-line)] bg-white p-4 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[var(--ba-paper)]">
        {post.featuredImage && (
          <Image
            src={post.featuredImage}
            alt={post.title}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 384px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
        {category && (
          <span className="self-start rounded-md bg-[#E8C77E] px-2.5 py-1 text-xs font-semibold text-[var(--ba-navy-deep)]">
            {category}
          </span>
        )}

        <h2 className="mt-3 font-display text-xl leading-snug text-[var(--ba-navy-deep)] sm:text-[22px]">{post.title}</h2>

        {(post.excerpt || minutes) && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-muted)]">
            {post.excerpt}
            {minutes && (
              <span className="whitespace-nowrap">
                {post.excerpt ? " • " : ""}
                {minutes} min read
              </span>
            )}
          </p>
        )}

        <span className="mt-auto pt-5 text-sm font-semibold text-[var(--ba-navy-deep)] transition group-hover:text-[var(--accent)]">
          Read More →
        </span>
      </div>
    </Link>
  );
}
