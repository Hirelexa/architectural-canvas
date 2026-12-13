import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import { LanguageProvider, type Language } from "../lib/i18n";
import {
  buildHead,
  graphJsonLd,
  languageSwitchHref,
  organizationJsonLd,
  websiteJsonLd,
} from "../lib/seo";
import {
  DEFAULT_LOCALE,
  getCurrentLocale,
  IS_MULTILINGUAL,
  LANGUAGE_TO_LOCALE,
  languageForLocale,
  type Locale,
} from "../lib/locale";
import { loadAnalytics, onConsentChange, trackPageView } from "../lib/analytics";
import { ConsentBanner } from "../components/site/ConsentBanner";
import { cmsPageQueryOptions } from "../hooks/use-api";
import { fetchSeoFn } from "../lib/api/seo-functions";
import { setSeoOverrides, type SeoOverrideMap } from "../lib/seoOverrides";

import appCss from "../styles.css?url";

const DEFAULT_TITLE = "Artchitectours — Architecture Tours by Local Architects";
const DEFAULT_DESCRIPTION =
  "Worldwide architecture travel agency offering guided tours led by local architects across top design cities. Plan your next architecture-focused trip today.";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
          <Link
            to="/destinations"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Browse destinations
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            suppressHydrationWarning
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient; locale?: Locale }>()({
  // The site-wide marquee (Admin Portal → Content → Tours → Home Page → Top
  // Header Marquee) lives in the "home" CMS page; prefetch it on the server so
  // the strip is in the first HTML on every route (cached by React Query).
  loader: async ({ context }) => {
    const locale = context.locale ?? DEFAULT_LOCALE;
    const language = languageForLocale(locale);
    // SEO Management Phase 1: Admin → SEO metadata of this language (cached).
    const [, seo] = await Promise.all([
      context.queryClient.ensureQueryData(cmsPageQueryOptions("home", language)).catch(() => null),
      fetchSeoFn({ data: locale }).catch(() => null),
    ]);
    return { seo: seo?.pages ?? {} };
  },
  head: ({ loaderData }) => {
    // Installed before every child head() runs (root first), on the server
    // and on hydration — buildHead() applies the page's override.
    setSeoOverrides((loaderData as { seo?: SeoOverrideMap } | undefined)?.seo);
    // Site-wide defaults. Child routes override meta by name/property (TanStack
    // keeps the deepest match); <link> tags are concatenated, so the canonical
    // and hreflang are deliberately NOT emitted here — every indexable route
    // sets its own through buildHead().
    const seo = buildHead({
      title: DEFAULT_TITLE,
      rawTitle: true,
      description: DEFAULT_DESCRIPTION,
      path: "/",
      alternates: [],
      overridePath: false,
      jsonLd: graphJsonLd([organizationJsonLd(), websiteJsonLd()]),
    });
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "author", content: "Artchitectours" },
        { name: "theme-color", content: "#f2f2f2" },
        ...seo.meta.filter((m) => m.property !== "og:url"),
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&display=swap",
        },
      ],
      scripts: seo.scripts,
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // SEO-08: the document language follows the URL/host-resolved locale.
  const { locale } = getCurrentLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <head suppressHydrationWarning>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-coral focus:text-ink focus:px-4 focus:py-2 focus:font-bold focus:uppercase focus:tracking-wider"
        >
          Skip to main content
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/**
 * Admin-portal SEO overrides live in localStorage on the editor's own browser
 * only; kept for the editing workflow, it never affects what crawlers receive.
 */
function WebsiteSeoSync() {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  useEffect(() => {
    try {
      const stored = localStorage.getItem("artch_website_content_seo");
      if (!stored) return;
      const parsed = JSON.parse(stored);
      const pageSeo = parsed[pathname];
      if (pageSeo) {
        if (pageSeo.title) {
          document.title = pageSeo.title;
        }
        if (pageSeo.description) {
          let meta = document.querySelector('meta[name="description"]');
          if (!meta) {
            meta = document.createElement("meta");
            meta.setAttribute("name", "description");
            document.head.appendChild(meta);
          }
          meta.setAttribute("content", pageSeo.description);
        }
      }
    } catch {}
  }, [pathname]);

  return null;
}

/**
 * SEO-21: one page_view per navigation (initial load + client-side route
 * changes), only after consent; GA4 is configured with send_page_view:false so
 * nothing is double counted.
 */
function AnalyticsSync() {
  const router = useRouter();
  const location = useRouterState({ select: (s) => s.location });

  useEffect(() => {
    loadAnalytics();
    const unsubscribeConsent = onConsentChange((state) => {
      if (state === "granted") {
        loadAnalytics();
        trackPageView(router.state.location.pathname, router.state.location.searchStr);
      }
    });
    return unsubscribeConsent;
  }, [router]);

  useEffect(() => {
    trackPageView(location.pathname, location.searchStr);
  }, [location.pathname, location.searchStr]);

  return null;
}

/**
 * Localized URL for the current page in another language: a path with the prefix
 * strategy, the locale's own origin with the domain strategy (client 25/11 #2.17).
 */
function hrefForLanguage(lang: Language): string {
  if (typeof window === "undefined") return "/";
  const target = LANGUAGE_TO_LOCALE[lang];
  return languageSwitchHref(window.location.pathname, window.location.search, target);
}

function RootComponent() {
  const { queryClient, locale } = Route.useRouteContext();
  const currentLocale = locale ?? DEFAULT_LOCALE;

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider
        initialLanguage={languageForLocale(currentLocale)}
        urlDriven={IS_MULTILINGUAL}
        hrefForLanguage={hrefForLanguage}
      >
        <WebsiteSeoSync />
        <AnalyticsSync />
        <Outlet />
        <ConsentBanner />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
