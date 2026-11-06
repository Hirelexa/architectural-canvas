import { Link } from "@tanstack/react-router";
import type { BlogPostCard } from "@/lib/blog/content";
import { CoralBadge } from "./ui";
import { useLanguage } from "@/lib/i18n";
import { optimizedSrc, srcSetFor, SIZES } from "@/lib/images";

const FALLBACK_IMAGE = "/og/artchitectours-default.jpg";

export function formatPostDate(iso: string | null | undefined, locale = "en-GB"): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

interface BlogCardProps {
  post: Pick<
    BlogPostCard,
    "slug" | "title" | "excerpt" | "coverImage" | "publishedAt" | "categories" | "author"
  >;
  priority?: boolean;
  className?: string;
}

/**
 * Article card used on /blog, the homepage and destination pages. The whole
 * card is one crawlable link to the article (SEO-16 "cards open the
 * corresponding content"); the image has a reserved 4:3 box to avoid CLS.
 */
export function BlogCard({ post, priority = false, className = "" }: BlogCardProps) {
  const { t } = useLanguage();
  const category = post.categories.find((c) => c !== "Blog") ?? post.categories[0] ?? null;
  return (
    <article
      className={`group relative flex flex-col border-2 border-ink -m-[1px] bg-paper ${className}`}
    >
      <Link
        to="/blog/$slug"
        params={{ slug: post.slug }}
        className="flex flex-col h-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/60"
      >
        <div className="relative aspect-[4/3] border-b-2 border-ink overflow-hidden bg-graphite/10">
          <img
            src={optimizedSrc(post.coverImage || FALLBACK_IMAGE, 800)}
            srcSet={srcSetFor(post.coverImage)}
            sizes={SIZES.cardThird}
            alt=""
            width={800}
            height={600}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {category && (
            <div className="pointer-events-none absolute top-3 left-3">
              <CoralBadge>{category}</CoralBadge>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 p-4 md:p-5 flex-1">
          <h3 className="uppercase font-bold text-xs md:text-sm leading-snug line-clamp-3">
            {post.title}
          </h3>
          {post.excerpt && (
            <p className="text-xs md:text-[13px] text-graphite leading-relaxed line-clamp-3">
              {post.excerpt}
            </p>
          )}
          <div className="mt-auto pt-2 flex items-center justify-between gap-2 text-[11px] uppercase tracking-widest text-graphite">
            {post.publishedAt ? (
              <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
            ) : (
              <span />
            )}
            <span className="font-bold text-ink">{t("blog.read_article", "Read article")} →</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
