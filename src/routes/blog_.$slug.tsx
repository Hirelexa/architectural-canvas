import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { BlogCard, formatPostDate } from "@/components/site/BlogCard";
import { CoralBadge, ErrorState } from "@/components/site/ui";
import { blogPostQueryOptions, useBlogPost } from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";
import { useLanguage } from "@/lib/i18n";
import { articleJsonLd, breadcrumbJsonLd, buildHead, graphJsonLd, notFoundHead } from "@/lib/seo";

/**
 * SEO-26: full article pages for the migrated WordPress blog (371 posts).
 * The body is converted from Fusion Builder shortcodes and allow-list sanitised
 * on the server (src/lib/blog/content.ts); legacy internal links are rewritten
 * through the 301 map; images keep their original alt text and captions.
 */
export const Route = createFileRoute("/blog_/$slug")({
  loader: async ({ params, context }) => {
    try {
      const result = await context.queryClient.ensureQueryData(blogPostQueryOptions(params.slug));
      // Blog backend down: render the "unavailable" state (200, noindex) — a 404 is
      // only for a post that really does not exist.
      if ("unavailable" in result) return { post: null, unavailable: true };
      return { post: result.post, unavailable: false };
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) throw notFound();
      throw err;
    }
  },
  head: ({ loaderData, params }) => {
    if (loaderData?.unavailable)
      return buildHead({
        title: "Article temporarily unavailable",
        description: "This article is temporarily unavailable. Please try again in a few minutes.",
        path: `/blog/${params.slug}`,
        noindex: true,
      });
    if (!loaderData?.post) return notFoundHead("Article not found");
    const { post } = loaderData;
    const path = `/blog/${post.slug}`;
    return buildHead({
      title: post.title,
      description: post.excerpt,
      path,
      image: post.coverImage,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt ?? undefined,
      authorName: post.author ?? undefined,
      jsonLd: graphJsonLd([
        articleJsonLd({
          path,
          headline: post.title,
          description: post.excerpt,
          image: post.coverImage ?? undefined,
          datePublished: post.publishedAt ?? undefined,
          dateModified: post.updatedAt ?? undefined,
          authorName: post.author ?? undefined,
          keywords: post.tags,
          articleSection: post.categories,
        }),
        breadcrumbJsonLd([{ name: "Blog", path: "/blog" }, { name: post.title }]),
      ]),
    });
  },
  component: ArticlePage,
  notFoundComponent: function ArticleNotFound() {
    const { t } = useLanguage();
    return (
      <Layout breadcrumbs={[{ label: t("nav.blog", "Blog"), to: "/blog" }, { label: "404" }]}>
        <div className="p-10 font-mono">
          <h1 className="text-2xl font-bold uppercase">
            {t("blog.not_found", "Article not found")}
          </h1>
          <p className="mt-3 text-sm text-graphite">
            {t(
              "blog.not_found_hint",
              "The article may have been moved. Browse the journal to find it.",
            )}
          </p>
          <Link to="/blog" className="underline mt-4 inline-block font-bold">
            ← {t("blog.back_to_blog", "Back to the blog")}
          </Link>
        </div>
      </Layout>
    );
  },
});

function ArticlePage() {
  const { t } = useLanguage();
  const { slug } = Route.useParams();
  const { data } = useBlogPost(slug);

  if (!data) return null;
  if ("unavailable" in data) {
    return (
      <Layout
        breadcrumbs={[{ label: t("nav.blog", "Blog"), to: "/blog" }, { label: slug }]}
        backFallback="/blog"
      >
        <ErrorState
          label={t(
            "blog.unavailable",
            "The articles are temporarily unavailable. Please try again in a few minutes.",
          )}
        />
        <div className="pb-12 text-center">
          <Link to="/blog" className="underline font-bold uppercase text-xs tracking-wider">
            ← {t("blog.back_to_blog", "Back to the blog")}
          </Link>
        </div>
      </Layout>
    );
  }
  const { post, related, previous, next, relatedDestinations } = data;
  const primaryCategory = post.categories.find((c) => c !== "Blog") ?? post.categories[0];

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.blog", "Blog"), to: "/blog" },
        ...(primaryCategory
          ? [{ label: primaryCategory, to: "/blog", search: { category: primaryCategory } }]
          : []),
        { label: post.title },
      ]}
      backFallback="/blog"
    >
      <article className="bg-paper">
        <header className="border-b-2 border-ink px-6 md:px-12 py-10 md:py-14">
          <div className="max-w-4xl mx-auto w-full">
            {post.categories.length > 0 && (
              <ul
                className="flex flex-wrap gap-2 mb-5"
                aria-label={t("blog.categories", "Categories")}
              >
                {post.categories.map((c) => (
                  <li key={c}>
                    <Link to="/blog" search={{ category: c }} className="inline-block">
                      <CoralBadge className="!text-[11px] !py-1.5">{c}</CoralBadge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl leading-[1.05] text-ink">
              {post.title}
            </h1>
            <p className="mt-5 text-xs md:text-sm uppercase tracking-widest text-graphite flex flex-wrap gap-x-4 gap-y-1">
              {post.publishedAt && (
                <span>
                  {t("blog.published", "Published")}{" "}
                  <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
                </span>
              )}
              {post.updatedAt &&
                post.updatedAt.slice(0, 10) !== (post.publishedAt ?? "").slice(0, 10) && (
                  <span>
                    {t("blog.updated", "Updated")}{" "}
                    <time dateTime={post.updatedAt}>{formatPostDate(post.updatedAt)}</time>
                  </span>
                )}
              {post.author && (
                <span>
                  {t("blog.by", "By")} {post.author}
                </span>
              )}
            </p>
          </div>
        </header>

        {post.coverImage && (
          <figure className="border-b-2 border-ink bg-graphite/10">
            <img
              src={post.coverImage}
              alt=""
              width={1600}
              height={900}
              fetchPriority="high"
              decoding="async"
              className="w-full max-h-[70vh] object-cover"
            />
          </figure>
        )}

        <div className="border-b-2 border-ink px-6 md:px-12 py-10 md:py-14">
          <div
            className="article-body max-w-3xl mx-auto w-full text-sm md:text-base leading-relaxed text-graphite"
            // Safe: this HTML is produced by sanitizeHtml() on the server, never raw CMS markup.
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
        </div>

        {relatedDestinations.length > 0 && (
          <section
            className="border-b-2 border-ink px-6 md:px-12 py-8"
            aria-labelledby="related-destinations-heading"
          >
            <h2
              id="related-destinations-heading"
              className="uppercase font-bold text-sm tracking-wider mb-4"
            >
              · {t("blog.related_destinations", "Architecture tours in this destination")}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {relatedDestinations.map((d) => (
                <li key={d.slug}>
                  <Link
                    to="/destinations/$slug"
                    params={{ slug: d.slug }}
                    className="inline-flex items-center gap-2 border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors"
                  >
                    {d.name} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {post.tags.length > 0 && (
          <section className="border-b-2 border-ink px-6 md:px-12 py-6 text-xs text-graphite">
            <span className="uppercase tracking-widest font-bold text-ink mr-2">
              {t("blog.tags", "Tags")}:
            </span>
            {post.tags.join(" · ")}
          </section>
        )}

        <nav
          className="border-b-2 border-ink grid grid-cols-1 md:grid-cols-2"
          aria-label={t("blog.pagination", "Article navigation")}
        >
          <div className="p-6 md:p-8 md:border-r-2 border-ink">
            {previous && (
              <Link to="/blog/$slug" params={{ slug: previous.slug }} className="group block">
                <span className="text-[11px] uppercase tracking-widest text-graphite">
                  ← {t("blog.newer", "Newer article")}
                </span>
                <span className="block mt-1 font-bold uppercase text-sm group-hover:underline">
                  {previous.title}
                </span>
              </Link>
            )}
          </div>
          <div className="p-6 md:p-8 border-t-2 md:border-t-0 border-ink md:text-right">
            {next && (
              <Link to="/blog/$slug" params={{ slug: next.slug }} className="group block">
                <span className="text-[11px] uppercase tracking-widest text-graphite">
                  {t("blog.older", "Older article")} →
                </span>
                <span className="block mt-1 font-bold uppercase text-sm group-hover:underline">
                  {next.title}
                </span>
              </Link>
            )}
          </div>
        </nav>

        {related.length > 0 && (
          <section aria-labelledby="related-posts-heading">
            <div className="border-b-2 border-ink bg-ink text-paper px-6 md:px-12 py-3">
              <h2
                id="related-posts-heading"
                className="uppercase font-bold tracking-wider text-sm md:text-base"
              >
                · {t("blog.related_posts", "Related articles")}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b-2 border-ink">
              {related.map((p) => (
                <BlogCard key={p.slug} post={p} />
              ))}
            </div>
          </section>
        )}
      </article>
    </Layout>
  );
}
