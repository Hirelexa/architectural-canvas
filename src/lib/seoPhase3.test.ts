import { describe, expect, it } from "vitest";
import { cityLayout, faqNodes, parseLandingPage, videoEmbedUrl } from "./landing";

// SEO Management Phase 3 — landing page blocks (Tours site).
const BASE = {
  id: "lp1",
  page_type: "city",
  path: "/destinations/spain/barcelona",
  locale: "en",
  country: "Spain",
  h1: "Architecture tours in Barcelona",
  intro: "<p>Gaudí</p>",
  schema_types: ["WebPage", "FAQPage"],
  trip_slugs: ["gaudi-walk"],
};
const block = (type: string, extra: Record<string, unknown> = {}) => ({
  id: `id-${type}-${extra.section ?? ""}`,
  type,
  ...extra,
});

describe("Tours landing blocks", () => {
  it("parses blocks; an older API has none", () => {
    expect(parseLandingPage(BASE)!.blocks).toBeNull();
    const page = parseLandingPage({
      ...BASE,
      blocks: [
        block("city_section", { section: "practical" }),
        block("video", { video_url: "https://youtu.be/abcdefg" }),
      ],
    })!;
    expect(page.blocks!.map((b) => [b.type, b.section, b.videoUrl])).toEqual([
      ["city_section", "practical", undefined],
      ["video", undefined, "https://youtu.be/abcdefg"],
    ]);
    expect(videoEmbedUrl(page.blocks![1].videoUrl)).toBe(
      "https://www.youtube-nocookie.com/embed/abcdefg",
    );
  });

  it("maps blocks onto the city template parts, own blocks in between", () => {
    const page = parseLandingPage({
      ...BASE,
      blocks: [
        block("breadcrumbs"),
        block("hero"),
        block("intro"),
        block("rich_text", { title: "Heritage", body: "<p>x</p>" }),
        block("featured_tours", { slugs: ["gaudi-walk"] }),
        block("city_section", { section: "practical" }),
        block("upcoming_trips", {
          departures: [{ trip_slug: "t", trip_title: "T", date: "2027-05-01" }],
        }),
        block("testimonials"),
        block("related_destinations", { pages: [] }),
        block("city_section", { section: "cta" }),
      ],
    })!;
    const layout = cityLayout(page.blocks!, (b) => b.type);
    expect(layout).toEqual([
      "hero",
      "intro",
      { key: "id-rich_text-", node: "rich_text" },
      "tours",
      "practical",
      { key: "id-upcoming_trips-", node: "upcoming_trips" },
      "reviews",
      "others", // no published nearby landing page yet: the template's other destinations
      "cta",
    ]);
    const withPages = cityLayout(
      parseLandingPage({
        ...BASE,
        blocks: [
          block("related_destinations", {
            pages: [{ path: "/destinations/spain/girona", name: "Girona" }],
          }),
        ],
      })!.blocks!,
      (b) => b.type,
    );
    expect(withPages).toEqual([{ key: "id-related_destinations-", node: "related_destinations" }]);
  });

  it("FAQPage only when chosen and answered", () => {
    const page = parseLandingPage({
      ...BASE,
      blocks: [
        block("faq", { items: [{ title: "Q?", body: "<p>A</p>" }, { title: "Unanswered" }] }),
      ],
    })!;
    expect(faqNodes(page)[0].mainEntity).toHaveLength(1);
    expect(faqNodes({ ...page, schemaTypes: [] })).toEqual([]);
  });
});

// SEO Phases 4–6 — cache refresh after a publish (Tours).
import { applySeoVersion, registerSeoCache, resetSeoVersion } from "./seoCache";

describe("SEO content version", () => {
  it("drops the registered caches when the version changes", () => {
    resetSeoVersion();
    let cleared = 0;
    registerSeoCache(() => {
      cleared += 1;
    });
    applySeoVersion(1);
    expect(applySeoVersion(1)).toBe(false);
    expect(applySeoVersion(2)).toBe(true);
    expect(cleared).toBe(1);
  });
});

describe("noindex pages", () => {
  it("a forced-noindex page (preview, 404) has no canonical", async () => {
    const { buildHead } = await import("./seo");
    const head = buildHead({
      title: "Preview",
      path: "/destinations/spain/madrid",
      noindex: true,
      alternates: [],
    });
    expect(head.links.find((l) => l.rel === "canonical")).toBeUndefined();
    expect(head.meta.find((m) => "name" in m && m.name === "robots")?.content).toMatch(/^noindex/);
  });
});
