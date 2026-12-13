import { afterEach, describe, expect, it } from "vitest";
import { getSeoOverride, normaliseSeoPath, parseSeoPages, setSeoOverrides } from "./seoOverrides";
import { buildHead, robotsContent } from "./seo";
import { absoluteAssetUrl, isIndexableHost } from "./site";
import { robotsBody } from "@/routes/robots[.]txt";
import { cacheControlFor } from "@/start";

// SEO Management Phase 1 — Tours site.
afterEach(() => setSeoOverrides({}));

const meta = (head: ReturnType<typeof buildHead>, key: string) =>
  head.meta.find((m) => m.name === key || m.property === key)?.content;

describe("Admin → SEO overrides", () => {
  it("are keyed by the unprefixed path and applied by buildHead", () => {
    setSeoOverrides(
      parseSeoPages({
        "/Destinations/Barcelona/": {
          title: "Barcelona architecture tours with local architects",
          description: "Gaudí, Gothic quarter and contemporary Barcelona, guided by architects.",
          ogTitle: "Barcelona, seen by architects",
          twitterCard: "summary",
          robotsFollow: false,
        },
      }),
    );
    expect(getSeoOverride("/destinations/barcelona?x=1")?.ogTitle).toBe(
      "Barcelona, seen by architects",
    );
    const head = buildHead({
      title: "Barcelona",
      path: "/destinations/barcelona",
      keywords: "gaudi",
    });
    expect(head.meta[0]).toEqual({ title: "Barcelona architecture tours with local architects" });
    expect(meta(head, "og:title")).toBe("Barcelona, seen by architects");
    expect(meta(head, "twitter:card")).toBe("summary");
    expect(meta(head, "keywords")).toBeUndefined();
    expect(head.links.find((l) => l.rel === "canonical")?.href).toMatch(
      /\/destinations\/barcelona$/,
    );
  });

  it("noindex override drops the canonical; root defaults never take overrides", () => {
    setSeoOverrides(parseSeoPages({ "/": { title: "Home override", robotsIndex: false } }));
    const root = buildHead({
      title: "Default",
      rawTitle: true,
      path: "/",
      alternates: [],
      overridePath: false,
    });
    expect(root.meta[0]).toEqual({ title: "Default" });
    expect(root.scripts).toEqual([]);
    const home = buildHead({ title: "Home", path: "/" });
    expect(home.meta[0]).toEqual({ title: "Home override" });
    expect(home.links.find((l) => l.rel === "canonical")).toBeUndefined();
  });

  it("indexable pages get one WebPage node", () => {
    const head = buildHead({ title: "About", path: "/about" });
    const ld = JSON.parse(head.scripts[0].children);
    expect(ld["@graph"].filter((n: { "@type": string }) => n["@type"] === "WebPage")).toHaveLength(
      1,
    );
  });

  it("path normalisation matches the backend", () => {
    expect(normaliseSeoPath("https://x.example/Tour/Paris-X/?a=1")).toBe("/tour/paris-x");
    expect(normaliseSeoPath("")).toBe("/");
  });
});

describe("safeguards", () => {
  it("robots meta, robots.txt and hosts", () => {
    expect(robotsContent(true, false)).toBe("noindex, follow");
    expect(isIndexableHost("architectural-canvas-three.vercel.app")).toBe(false);
    expect(robotsBody(false)).toContain("Disallow: /\n");
    const prod = robotsBody(true, "Disallow: /tmp/", "https://www.artchitectours.com");
    expect(prod).toContain("# Admin → SEO → Robots\nDisallow: /tmp/");
    expect(prod.trim().endsWith("Sitemap: https://www.artchitectours.com/sitemap.xml")).toBe(true);
  });

  it("CDN cache only for public pages (locale prefixes included)", () => {
    expect(cacheControlFor("/destinations/barcelona", "")).toMatch(
      /^public, max-age=0, s-maxage=\d+/,
    );
    expect(cacheControlFor("/es/login", "")).toBe("private, no-store");
    expect(cacheControlFor("/pay/abc", "")).toBe("private, no-store");
  });

  it("social images over https", () => {
    expect(absoluteAssetUrl("http://3-111-170-250.sslip.io/uploads/x.jpeg")).toBe(
      "https://3-111-170-250.sslip.io/uploads/x.jpeg",
    );
  });
});
