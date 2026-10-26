import { useQuery } from "@tanstack/react-query";
import { Instagram } from "lucide-react";
import { CoralBadge } from "@/components/site/ui";
import groupArchitectsImg from "@/assets/blog/group-architects.jpg";
import southOfFranceImg from "@/assets/blog/south-of-france.jpg";

export interface InstagramPost {
  id: string;
  caption?: string;
  media_type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp?: string;
}

interface InstagramFeedResult {
  posts: InstagramPost[];
  hasCredentials: boolean;
  error?: string | null;
}

/**
 * Custom hook to fetch the live Instagram feed using either:
 * 1. VITE_INSTAGRAM_FEED_URL: A backend proxy or custom JSON feed endpoint
 * 2. VITE_INSTAGRAM_ACCESS_TOKEN: A direct Meta Instagram Graph API Long-Lived User Access Token
 *
 * If credentials are not supplied, it safely returns hasCredentials: false
 * so the UI can gracefully show the profile CTA without fabricating fake post data.
 */
export function useInstagramFeed() {
  const token = (import.meta.env.VITE_INSTAGRAM_ACCESS_TOKEN || "").trim();
  const feedUrl = (import.meta.env.VITE_INSTAGRAM_FEED_URL || "").trim();

  return useQuery<InstagramFeedResult>({
    queryKey: ["instagram-live-feed", token, feedUrl],
    queryFn: async (): Promise<InstagramFeedResult> => {
      // 1. If backend/proxy feed URL is provided
      if (feedUrl) {
        try {
          const res = await fetch(feedUrl);
          if (!res.ok) throw new Error(`Feed responded with HTTP ${res.status}`);
          const json = await res.json();
          const posts = Array.isArray(json) ? json : json.data || [];
          return { posts, hasCredentials: true, error: null };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to load feed";
          return { posts: [], hasCredentials: true, error: msg };
        }
      }

      // 2. Direct Meta Instagram Graph API
      if (token) {
        try {
          const endpoint = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=6&access_token=${encodeURIComponent(
            token
          )}`;
          const res = await fetch(endpoint);
          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson.error?.message || `Instagram API HTTP ${res.status}`);
          }
          const data = await res.json();
          return { posts: data.data || [], hasCredentials: true, error: null };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Failed to fetch Instagram API";
          return {
            posts: [],
            hasCredentials: true,
            error: msg,
          };
        }
      }

      // 3. No token/feed URL configured
      return { posts: [], hasCredentials: false, error: null };
    },
    staleTime: 1000 * 60 * 15, // Cache for 15 minutes
    retry: 1,
  });
}

interface InstagramFeedRowProps {
  instagramSection?: { image_url?: string | null };
  badgeLabel: string;
}

export function InstagramFeedRow({ instagramSection, badgeLabel }: InstagramFeedRowProps) {
  const { data, isLoading } = useInstagramFeed();

  const posts = data?.posts ?? [];
  const hasLivePosts = posts.length >= 2;
  const post1 = posts[0];
  const post2 = posts[1];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:aspect-[4/1] min-h-[240px] md:min-h-0">
      {/* Column 1: Latest post #1 or Graceful Profile Card */}
      {isLoading ? (
        <div className="border-2 border-ink -m-[1px] bg-neutral-200 animate-pulse w-full h-full aspect-[4/3] md:aspect-auto flex items-center justify-center text-graphite/40">
          <Instagram className="w-8 h-8 animate-bounce text-ink/30" />
        </div>
      ) : hasLivePosts && post1 ? (
        <a
          href={post1.permalink}
          target="_blank"
          rel="noreferrer"
          className="group relative border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto block"
          title={post1.caption || "View on Instagram"}
        >
          <img
            src={post1.thumbnail_url || post1.media_url}
            alt={post1.caption || "Instagram post"}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-ink/30 group-hover:bg-ink/50 transition-colors flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-white bg-ink/80 px-2 py-0.5 rounded border border-white/20">
                @artchitectours
              </span>
              <Instagram className="w-5 h-5 text-white drop-shadow" />
            </div>
            {post1.caption && (
              <p className="text-white text-xs line-clamp-2 drop-shadow font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                {post1.caption}
              </p>
            )}
          </div>
        </a>
      ) : (
        <a
          href="https://www.instagram.com/artchitectours"
          target="_blank"
          rel="noreferrer"
          className="group relative border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto block"
        >
          <img
            src={groupArchitectsImg}
            alt="Artchitectours Instagram feed"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-ink/40 group-hover:bg-ink/30 transition-colors flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-white bg-ink/80 px-2 py-0.5 rounded border border-white/20">
                @artchitectours
              </span>
              <Instagram className="w-5 h-5 text-white drop-shadow" />
            </div>
            <p className="text-white text-xs font-bold uppercase tracking-wider drop-shadow group-hover:underline">
              Follow our architecture feed →
            </p>
          </div>
        </a>
      )}

      {/* Column 2: Center Instagram badge CTA card */}
      <a
        href="https://www.instagram.com/artchitectours"
        target="_blank"
        rel="noreferrer"
        className="group relative border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto block"
      >
        {instagramSection?.image_url ? (
          <img
            src={instagramSection.image_url}
            alt="Instagram feed"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <img
            src={southOfFranceImg}
            alt="Instagram feed"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-ink/20 group-hover:bg-ink/10 transition-colors flex items-center justify-center">
          <CoralBadge>{badgeLabel}</CoralBadge>
        </div>
      </a>

      {/* Column 3: Latest post #2 or Graceful Community Card */}
      {isLoading ? (
        <div className="border-2 border-ink -m-[1px] bg-neutral-200 animate-pulse w-full h-full aspect-[4/3] md:aspect-auto flex items-center justify-center text-graphite/40">
          <Instagram className="w-8 h-8 animate-bounce text-ink/30" />
        </div>
      ) : hasLivePosts && post2 ? (
        <a
          href={post2.permalink}
          target="_blank"
          rel="noreferrer"
          className="group relative border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto block"
          title={post2.caption || "View on Instagram"}
        >
          <img
            src={post2.thumbnail_url || post2.media_url}
            alt={post2.caption || "Instagram post"}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-ink/30 group-hover:bg-ink/50 transition-colors flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-white bg-ink/80 px-2 py-0.5 rounded border border-white/20">
                Instagram
              </span>
              <Instagram className="w-5 h-5 text-white drop-shadow" />
            </div>
            {post2.caption && (
              <p className="text-white text-xs line-clamp-2 drop-shadow font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                {post2.caption}
              </p>
            )}
          </div>
        </a>
      ) : (
        <a
          href="https://www.instagram.com/artchitectours"
          target="_blank"
          rel="noreferrer"
          className="group relative border-2 border-ink -m-[1px] w-full h-full overflow-hidden bg-neutral-900 aspect-[4/3] md:aspect-auto block"
        >
          <img
            src={southOfFranceImg}
            alt="Artchitectours Instagram stories"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-ink/40 group-hover:bg-ink/30 transition-colors flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-white bg-ink/80 px-2 py-0.5 rounded border border-white/20">
                Stories & Reels
              </span>
              <Instagram className="w-5 h-5 text-white drop-shadow" />
            </div>
            <p className="text-white text-xs font-bold uppercase tracking-wider drop-shadow group-hover:underline">
              Explore city stories →
            </p>
          </div>
        </a>
      )}
    </div>
  );
}
