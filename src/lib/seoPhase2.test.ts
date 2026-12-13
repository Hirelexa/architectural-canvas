import { describe, expect, it } from "vitest";
import { buildRedirectTable, matchSeoRedirect } from "./seoRedirects";
import { landingJsonLd, parseLandingLookup, parseLandingPage } from "./landing";
import { applyLanding, type CityContent } from "@/components/site/CityPage";

// SEO Management Phase 2 — Tours site.
describe("Admin → SEO redirects", () => {
  const table = buildRedirectTable([
    {
      source: "/destinations/barcelona",
      target: "/destinations/spain/barcelona",
      code: 301,
      locale: "en",
    },
    {
      source: "/destinations/barcelona",
      target: "/destinations/espana/barcelona",
      code: 301,
      locale: "es",
    },
    { source: "/Old-Tour/", target: "/tours", code: 302, locale: null },
    { source: "/", target: "/tours", code: 301, locale: null },
    { source: "/x", target: "/X/", code: 301, locale: null },
  ]);

  it("applies the visitor's language first, then the all-language rules", () => {
    expect(matchSeoRedirect(table, "en", "/destinations/barcelona")?.target).toBe(
      "/destinations/spain/barcelona",
    );
    expect(matchSeoRedirect(table, "es", "/destinations/barcelona")?.target).toBe(
      "/destinations/espana/barcelona",
    );
    expect(matchSeoRedirect(table, "fr", "/destinations/barcelona")).toBeNull();
    expect(matchSeoRedirect(table, "fr", "/old-tour")).toEqual({ target: "/tours", status: 302 });
  });

  it("never redirects the home page or a page to itself", () => {
    expect(matchSeoRedirect(table, "en", "/")).toBeNull();
    expect(matchSeoRedirect(table, "en", "/x")).toBeNull();
    expect(matchSeoRedirect(null, "en", "/old-tour")).toBeNull();
  });
});

const RAW = {
  id: "lp1",
  page_type: "city",
  path: "/destinations/spain/barcelona",
  locale: "en",
  country: "Spain",
  country_slug: "spain",
  city_slug: "barcelona",
  city: { id: "d1", slug: "barcelona-4", name: "Barcelona" },
  h1: "Architecture tours in Barcelona",
  intro: "<p>Gaudí</p>",
  breadcrumb_label: "Barcelona",
  hero_image: "https://cdn.test/bcn.jpg",
  hero_alt: "Casa Batlló facade",
  schema_types: ["WebPage", "BreadcrumbList", "TouristDestination"],
  alternates: { en: "/destinations/spain/barcelona", ca: "/destinations/espanya/barcelona" },
  trip_slugs: ["gaudi-walk"],
};

describe("landing pages", () => {
  it("parses the API answer, a language redirect or nothing", () => {
    const page = parseLandingPage(RAW)!;
    expect(page.city?.slug).toBe("barcelona-4");
    expect(page.tourSlugs).toEqual(["gaudi-walk"]);
    expect(parseLandingLookup({ redirect: "/destinations/espanya/barcelona" })).toEqual({
      page: null,
      redirect: "/destinations/espanya/barcelona",
    });
    expect(parseLandingLookup(null)).toEqual({ page: null, redirect: null });
    expect(parseLandingPage({ ...RAW, h1: " " })).toBeNull();
  });

  it("TouristDestination is emitted only when selected", () => {
    const page = parseLandingPage(RAW)!;
    expect(landingJsonLd(page, "https://x.test/p")[0]["@type"]).toBe("TouristDestination");
    expect(landingJsonLd({ ...page, schemaTypes: [] }, "u")).toEqual([]);
  });

  it("the landing texts replace the city page's, empty ones keep them", () => {
    const base: CityContent = {
      countryLabel: "Spain",
      cityName: "Barcelona",
      h1: "City h1",
      tagline: null,
      heroImage: "/city.jpg",
      heroImages: ["/city.jpg", "/city2.jpg"],
      introHtml: "<p>City intro</p>",
      seoTitle: null,
      seoDescription: null,
      sections: {},
    };
    const c = applyLanding(base, {
      h1: "Architecture tours in Barcelona",
      introHtml: "<p>Landing intro</p>",
      heroImage: "https://cdn.test/bcn.jpg",
      heroAlt: "Casa Batlló facade",
    });
    expect(c.h1).toBe("Architecture tours in Barcelona");
    expect(c.introHtml).toContain("Landing intro");
    expect(c.heroImages).toEqual(["https://cdn.test/bcn.jpg"]);
    expect(c.heroAlt).toBe("Casa Batlló facade");
    const kept = applyLanding(base, { h1: "", introHtml: "", heroImage: null, heroAlt: null });
    expect(kept.h1).toBe("City h1");
    expect(kept.heroImages).toHaveLength(2);
    expect(applyLanding(base, null)).toBe(base);
  });
});
