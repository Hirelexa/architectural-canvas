import { QueryClient, dehydrate, hydrate, type DehydratedState } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import {
  getCurrentLocale,
  IS_MULTILINGUAL,
  localizePath,
  resolveLocale,
  stripLocalePrefix,
} from "./lib/locale";

/**
 * SEO-08: locale prefixes are handled with the router's URL rewrite pair —
 *   input : /es/destinations  →  /destinations   (what the route tree matches)
 *   output: /destinations     →  /es/destinations (what links and history emit)
 * TanStack Start forces `basepath` to a build-time constant, so a per-request
 * basepath cannot carry the locale; the rewrite functions read it dynamically
 * (server: per-request store, client: window.location) instead.
 */
const localeRewrite = {
  input: ({ url }: { url: URL }) => {
    if (!IS_MULTILINGUAL) return url;
    const { basepath } = resolveLocale(url.pathname, url.host);
    if (!basepath) return url;
    const next = new URL(url);
    next.pathname = stripLocalePrefix(url.pathname);
    return next;
  },
  output: ({ url }: { url: URL }) => {
    if (!IS_MULTILINGUAL) return url;
    const { locale } = getCurrentLocale();
    const target = localizePath(url.pathname, locale);
    if (target === url.pathname) return url;
    const next = new URL(url);
    next.pathname = target;
    return next;
  },
};

export const getRouter = () => {
  const isServer = typeof window === "undefined";
  const resolved = getCurrentLocale();

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Data prefetched in route loaders during SSR is reused on the client
        // instead of being refetched immediately after hydration.
        staleTime: 5 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
        refetchOnWindowFocus: false,
        // Never retry during SSR (keeps TTFB bounded); one retry in the browser.
        retry: isServer ? 0 : 1,
      },
    },
  });

  const router = createRouter({
    routeTree,
    rewrite: localeRewrite,
    context: { queryClient, locale: resolved.locale },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // SEO-01: transfer the server-side query cache to the browser. Without this
    // the client booted with an empty cache, rendered "Loading…" over the
    // server-rendered catalogue and React threw hydration error #418.
    dehydrate: (() => ({ queryClientState: dehydrate(queryClient) })) as never,
    hydrate: ((dehydrated: { queryClientState?: DehydratedState } | undefined) => {
      if (dehydrated?.queryClientState) hydrate(queryClient, dehydrated.queryClientState);
    }) as never,
  });

  return router;
};
