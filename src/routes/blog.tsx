import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, ErrorState } from "@/components/site/ui";
import { BlogCard } from "@/components/site/BlogCard";
import { Reveal } from "@/components/site/Reveal";
import { blogIndexQueryOptions, useBlogIndex, useCmsPage, getCmsSection } from "@/hooks/use-api";
import { useLanguage } from "@/lib/i18n";
import { breadcrumbJsonLd, buildHead, graphJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

/**
 * SEO-26: journal listing backed by the full migrated WordPress blog (371
 * posts). Server-rendered with pagination and category filters expressed as
 * real URLs (`?page=`, `?category=`), each card linking to its article.
 */
const PAGE_SIZE = 12;

type BlogSearch = { page?: number; category?: string; q?: string };

function blogPath(search: BlogSearch): string {
  const params = new URLSearchParams();
  if (search.category) params.set("category", search.category);
  if (search.page && search.page > 1) params.set("page", String(search.page));
  const qs = params.toString();
  return `/blog${qs ? `?${qs}` : ""}`;
}

export const Route = createFileRoute("/blog")({
  validateSearch: (search: Record<string, unknown>): BlogSearch => {
    const page = Number(search.page);
    return {
      page: Number.isFinite(page) && page > 1 ? Math.floor(page) : undefined,
      category:
        typeof search.category === "string" && search.category.trim()
          ? search.category.trim()
          : undefined,
      q: typeof search.q === "string" && search.q.trim() ? search.q.trim() : undefined,
    };
  },
  loaderDeps: ({ search }) => ({ page: search.page ?? 1, category: search.category, q: search.q }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      blogIndexQueryOptions({
        page: deps.page,
        limit: PAGE_SIZE,
        category: deps.category,
        q: deps.q,
      }),
    ),
  head: ({ match, loaderData }) => {
    const search = (match.search ?? {}) as BlogSearch;
    const page = search.page ?? 1;
    const titleParts = ["Architecture Travel Journal"];
    if (search.category) titleParts.push(search.category);
    if (page > 1) titleParts.push(`Page ${page}`);
    const head = buildHead({
      title: titleParts.join(" — "),
      description: search.category
        ? `Articles about ${search.category}: reflections, guide-architect essays and photo journals from our architecture tours.`
        : "Notes from the road: reflections, guide-architect essays and photo journals from our architecture tours around the world.",
      path: blogPath({ category: search.category, page }),
      // Free-text searches are not canonical content; neither is the empty
      // "articles unavailable" state rendered while the blog backend is down.
      noindex: Boolean(search.q) || Boolean(loaderData?.unavailable),
      jsonLd: graphJsonLd([breadcrumbJsonLd([{ name: "Blog", path: "/blog" }])]),
    });
    const pages = loaderData?.meta.pages ?? 1;
    if (page > 1)
      head.links.push({
        rel: "prev",
        href: absoluteUrl(blogPath({ category: search.category, page: page - 1 })),
      });
    if (page < pages)
      head.links.push({
        rel: "next",
        href: absoluteUrl(blogPath({ category: search.category, page: page + 1 })),
      });
    return head;
  },
  component: BlogPage,
});

function BlogPage() {
  const { t } = useLanguage();
  const search = Route.useSearch();
  const page = search.page ?? 1;
  const { data, isError, refetch } = useBlogIndex({
    page,
    limit: PAGE_SIZE,
    category: search.category,
    q: search.q,
  });
  const cmsPageQuery = useCmsPage("blog");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");

  const posts = data?.data ?? [];
  // Blog backend down: the page still renders, with an "articles unavailable" notice.
  const unavailable = isError || Boolean(data?.unavailable);
  const meta = data?.meta ?? { total: 0, page, limit: PAGE_SIZE, pages: 1 };
  const categories = (data?.categories ?? [])
    .filter((c) => c.name !== "Blog" && c.name !== "Sin categorizar")
    .slice(0, 24);

  return (
    <Layout
      breadcrumbs={[
        { label: t("nav.blog", "Blog"), to: search.category || page > 1 ? "/blog" : undefined },
        ...(search.category ? [{ label: search.category }] : []),
      ]}
      backFallback="/"
    >
      <PageTitle
        eyebrow={heroSection?.subtitle || t("nav.blog", "Blog")}
        title={heroSection?.title || t("blog.title", "Architecture Travel Journal")}
        intro={heroSection?.body || t("blog.intro")}
      />

      {categories.length > 0 && (
        <nav
          aria-label={t("blog.categories", "Categories")}
          className="border-b-2 border-ink px-6 md:px-12 py-4 flex flex-wrap gap-2 font-mono text-[11px] font-bold uppercase tracking-wider"
        >
          <Link
            to="/blog"
            className={`border-2 border-ink px-3 py-1.5 transition-colors ${!search.category ? "bg-ink text-paper" : "bg-paper hover:bg-ink/10"}`}
            aria-current={!search.category ? "page" : undefined}
          >
            {t("blog.all_categories", "All articles")}
          </Link>
          {categories.map((c) => (
            <Link
              key={c.name}
              to="/blog"
              search={{ category: c.name }}
              className={`border-2 border-ink px-3 py-1.5 transition-colors ${search.category === c.name ? "bg-ink text-paper" : "bg-paper hover:bg-ink/10"}`}
              aria-current={search.category === c.name ? "page" : undefined}
            >
              {c.name} <span className="opacity-60">({c.count})</span>
            </Link>
          ))}
        </nav>
      )}

      {!unavailable && (
        <p
          className="border-b-2 border-ink px-6 md:px-12 py-3 text-xs uppercase tracking-widest text-graphite"
          aria-live="polite"
        >
          {meta.total} {t("blog.results", "articles")}
          {search.category ? ` · ${search.category}` : ""}
          {meta.pages > 1 ? ` · ${t("blog.page", "Page")} ${meta.page}/${meta.pages}` : ""}
        </p>
      )}

      {unavailable && posts.length === 0 ? (
        <div>
          <ErrorState
            label={t(
              "blog.unavailable",
              "The articles are temporarily unavailable. Please try again in a few minutes.",
            )}
          />
          <div className="pb-12 text-center">
            <button
              type="button"
              onClick={() => refetch()}
              className="border-2 border-ink px-5 py-3 uppercase tracking-wider text-xs font-bold hover:bg-ink hover:text-paper transition-colors"
            >
              {t("common.retry", "Try again")}
            </button>
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="px-6 md:px-12 py-20 text-center font-mono">
          <p className="text-lg font-bold uppercase tracking-wider">
            {t("blog.no_results", "No articles match this selection.")}
          </p>
          <Link
            to="/blog"
            className="mt-4 inline-block underline font-bold uppercase text-xs tracking-wider"
          >
            {t("blog.all_categories", "All articles")} →
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b-2 border-r-2 border-ink bg-paper list-none m-0 p-0">
          {posts.map((post, i) => (
            <li key={post.slug}>
              <Reveal delay={(i % 3) * 80}>
                <BlogCard post={post} priority={i < 3 && page === 1} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}

      {meta.pages > 1 && (
        <nav
          aria-label={t("blog.pagination", "Pagination")}
          className="px-6 md:px-12 py-8 flex items-center justify-between gap-4 font-mono text-xs font-bold uppercase tracking-wider"
        >
          {page > 1 ? (
            <Link
              to="/blog"
              search={{ category: search.category, page: page - 1 > 1 ? page - 1 : undefined }}
              className="border-2 border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
            >
              ← {t("blog.previous", "Previous")}
            </Link>
          ) : (
            <span />
          )}
          <span className="text-graphite">
            {t("blog.page", "Page")} {meta.page} / {meta.pages}
          </span>
          {page < meta.pages ? (
            <Link
              to="/blog"
              search={{ category: search.category, page: page + 1 }}
              className="border-2 border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
            >
              {t("blog.next", "Next")} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </Layout>
  );
}
