import { createFileRoute } from "@tanstack/react-router";

import { useState, useMemo } from "react";

import { Layout } from "@/components/site/Layout";

import { PageTitle, CoralBadge, LoadingState, ErrorState } from "@/components/site/ui";

import { LightboxTrigger } from "@/components/site/Lightbox";

import { Reveal } from "@/components/site/Reveal";

import { useBlogPosts, blogPostsQueryOptions, useCmsPage, getCmsSection } from "@/hooks/use-api";

import type { BlogPostOut as BlogPost } from "@/lib/api/types";

import { useLanguage } from "@/lib/i18n";

import { resolveBlogImage } from "@/lib/blog-images";



const BLOG_URL = "https://architectural-canvas-three.vercel.app/blog";



export const Route = createFileRoute("/blog")({

  // Prefetches into the query cache so posts are present in the raw server-rendered

  // HTML — without this, search/AI crawlers only ever saw a bare "Loading…" shell,

  // since useBlogPosts() otherwise fetches purely client-side after hydration.

  loader: ({ context }) => context.queryClient.ensureQueryData(blogPostsQueryOptions()),

  head: () => ({

    meta: [

      { title: "Blog — Architecture Travel Journal · Artchitectours" },

      {

        name: "description",

        content:

          "Notes from the road: reflections, guide-architect essays and photo journals from our architecture tours around the world.",

      },

      { property: "og:url", content: BLOG_URL },

    ],

    links: [{ rel: "canonical", href: BLOG_URL }],

  }),

  component: Page,

});



function formatPublishedDate(iso: string): string {

  const d = new Date(iso);

  if (Number.isNaN(d.getTime())) return "";

  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

}



function BlogRow({ posts }: { posts: BlogPost[] }) {

  const { t } = useLanguage();

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);



  return (

    <div

      onMouseLeave={() => setHoveredIndex(null)}

      className="flex flex-col md:flex-row border-b-2 border-r-2 border-ink bg-paper w-full overflow-hidden h-[420px] md:h-[460px]"

    >

      {posts.map((p, i) => {

        let flexClass = "flex-1";

        if (hoveredIndex !== null) {

          flexClass = hoveredIndex === i ? "flex-[2]" : "flex-1";

        }



        return (

          <div

            key={p.id}

            onMouseEnter={() => setHoveredIndex(i)}

            className={`transition-[flex] duration-500 ease-in-out border-t-2 border-l-2 border-ink flex flex-col h-full min-w-0 ${flexClass}`}

          >

            <article className="h-full flex flex-col justify-between">

              {/* Image section taking 70% height */}

              <div className="relative h-[70%] border-b-2 border-ink overflow-hidden shrink-0">

                <LightboxTrigger

                  src={resolveBlogImage(p.image, i)}

                  alt={p.title}

                  caption={p.tag}

                  href={p.url}

                  linkLabel={`${t("blog.read_article")} ↗`}

                >

                  <img

                    src={resolveBlogImage(p.image, i)}

                    alt={p.title}

                    loading="lazy"

                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/lightbox:scale-105"

                    onError={(e) => {

                      e.currentTarget.src = resolveBlogImage(null, i);

                    }}

                  />

                </LightboxTrigger>

                <div className="pointer-events-none absolute top-3 left-3">

                  <CoralBadge>{p.tag}</CoralBadge>

                </div>

              </div>



              {/* Text section taking 30% height */}

              <a

                href={p.url}

                target="_blank"

                rel="noreferrer"

                className="h-[30%] flex flex-col justify-between p-4 transition-colors hover:bg-neutral-500/10"

              >

                <h2 className="uppercase font-bold text-xs md:text-sm leading-snug line-clamp-2">

                  {p.title}

                </h2>

                <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-widest text-graphite">

                  {p.publishedAt && (

                    <time dateTime={p.publishedAt}>{formatPublishedDate(p.publishedAt)}</time>

                  )}

                  <span>{t("blog.read_article")} →</span>

                </div>

              </a>

            </article>

          </div>

        );

      })}

    </div>

  );

}



function Page() {

  const { t } = useLanguage();

  const { data, isLoading, isError } = useBlogPosts();
  const cmsPageQuery = useCmsPage("blog");
  const heroSection = getCmsSection(cmsPageQuery.data, "hero");

  const posts = useMemo(() => data?.data ?? [], [data?.data]);



  const rows = useMemo(() => {

    const chunked: BlogPost[][] = [];

    for (let i = 0; i < posts.length; i += 3) {

      chunked.push(posts.slice(i, i + 3));

    }

    return chunked;

  }, [posts]);



  return (

    <Layout

      breadcrumbs={[{ label: t("nav.blog", "Blog") }]}

      backFallback="/"

    >

      <PageTitle title={heroSection?.title || t("blog.title")} intro={heroSection?.body || t("blog.intro")} />

      {isLoading ? (

        <LoadingState />

      ) : isError ? (

        <ErrorState />

      ) : (

        <div className="flex flex-col">

          {rows.map((rowPosts, rowIdx) => (

            <Reveal key={rowIdx} delay={rowIdx * 100}>

              <BlogRow posts={rowPosts} />

            </Reveal>

          ))}

        </div>

      )}

    </Layout>

  );

}

