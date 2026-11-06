// Generates the old-URL → new-URL migration matrix (SEO-06) from the archived
// Yoast sitemaps of www.artchitectours.com and the live catalogue/blog data.
// Usage: node gen-migration-matrix.js <dataDir> <waybackDir> <csvOut> <tsOut>
const fs = require("fs");
const path = require("path");

const [, , dataDir, wpDir, csvOut, tsOut] = process.argv;
const read = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), "utf8"));
const locs = (f) => {
  try {
    return [...fs.readFileSync(path.join(wpDir, f), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  } catch {
    return [];
  }
};
const slugify = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const toPath = (url) => {
  const u = new URL(url);
  return u.pathname.replace(/\/+$/, "") || "/";
};

const dests = read("destinations_all.json").data;
const tourDests = dests.filter((d) => d.destination_type === "tours" || d.destination_type === "both");
const tripsRaw = read("trips_admin.json");
const NONPUB = new Set(["draft", "daft", "archived", "cancelled", "canceled", "deactivated"]);
const tours = tripsRaw
  .filter((t) => {
    const st = String(t.status || "").toLowerCase();
    if (NONPUB.has(st)) return false;
    let m = {};
    try {
      m = JSON.parse(t.trip_metadata || "{}");
    } catch {}
    if (String(m.visibility || "").toLowerCase() === "private") return false;
    const tt = String(m.tripType || "").toLowerCase();
    return !tt || tt === "tour" || tt === "both";
  })
  .filter((t) => t.slug && t.title && t.title.trim().toLowerCase() !== "untitled");
const posts = read("cms_posts_all.json");
const postSlugs = new Set(posts.map((p) => p.slug));
const categoryNames = new Map();
for (const p of posts) {
  for (const c of String(p.categories || "").split(",").map((s) => s.trim()).filter(Boolean)) {
    categoryNames.set(slugify(c), c);
  }
}

const destBySlugBase = new Map();
const destByName = new Map();
for (const d of tourDests) {
  destBySlugBase.set(d.slug.replace(/-\d+$/, ""), d);
  destByName.set(slugify(d.name), d);
}
const STOP = new Set([
  "architecture", "architectural", "architectures", "tour", "tours", "contemporary", "modern", "modernism", "city",
  "the", "and", "of", "in", "de", "la", "el", "a", "with", "guided", "visit", "walk", "walking", "route", "routes",
  "urban", "urbanism", "new", "its", "an", "from", "to", "by", "on", "through", "between",
]);
const tourIndex = tours.map((t) => {
  const base = t.slug.replace(/-\d+$/, "");
  return {
    t,
    base,
    tokens: new Set(base.split("-").filter((w) => w.length > 2 && !STOP.has(w))),
    city: slugify(t.destination || ""),
  };
});

function bestTour(tokens, dest) {
  const set = new Set(tokens.filter((w) => !STOP.has(w) && w.length > 2));
  if (!set.size) return null;
  let best = null;
  let bestScore = 0;
  for (const x of tourIndex) {
    if (dest) {
      const dn = slugify(dest.name);
      if (x.city !== dn && !x.base.startsWith(dn)) continue;
    }
    let inter = 0;
    for (const w of set) if (x.tokens.has(w)) inter++;
    const score = inter / set.size;
    if (score > bestScore) {
      bestScore = score;
      best = x.t;
    }
  }
  return bestScore >= 0.6 ? { tour: best, score: bestScore } : null;
}

function matchOldTour(oldSlug) {
  const tokens = oldSlug.split("-").filter(Boolean);
  for (let n = Math.min(tokens.length, 4); n >= 1; n--) {
    const prefix = tokens.slice(0, n).join("-");
    const d = destBySlugBase.get(prefix) || destByName.get(prefix);
    if (d) {
      const rest = tokens.slice(n).filter((w) => !STOP.has(w));
      if (rest.length >= 2) {
        const best = bestTour(tokens, d);
        if (best) {
          return {
            target: `/tour/${best.tour.slug}`,
            kind: "tour-itinerary",
            confidence: best.score >= 0.8 ? "high" : "medium",
            note: `itinerary matched to tour "${best.tour.title}" (score ${best.score.toFixed(2)})`,
          };
        }
        return {
          target: `/destinations/${d.slug}`,
          kind: "destination",
          confidence: "low",
          note: `city "${d.name}" matched; itinerary "${rest.join(" ")}" has no equivalent tour — review`,
        };
      }
      return { target: `/destinations/${d.slug}`, kind: "destination", confidence: "high", note: `city page → destination "${d.name}"` };
    }
  }
  const best = bestTour(tokens, null);
  if (best) {
    return {
      target: `/tour/${best.tour.slug}`,
      kind: "tour",
      confidence: best.score >= 0.8 ? "medium" : "low",
      note: `token match with tour "${best.tour.title}" (score ${best.score.toFixed(2)})`,
    };
  }
  return null;
}

const PAGE_MAP = {
  "/": ["/", "home"],
  "/tours": ["/tours", "section"],
  "/tours/tailor-made-tours": ["/tailor-made-tours", "page"],
  "/tours/architecture-talks": ["/architecture-talks", "page"],
  "/tours/tour-packages": ["/tour-packages", "page"],
  "/tours/architecture-workshops": ["/architecture-workshops", "page"],
  "/architecture-events": ["/events", "page"],
  "/architecture-events/architecture-congress": ["/events", "page (sub-section merged)"],
  "/architecture-events/architecture-seminars": ["/events", "page (sub-section merged)"],
  "/architecture-events/architecture-fairs": ["/events", "page (sub-section merged)"],
  "/architecture-events/conventions": ["/events", "page (sub-section merged)"],
  "/architecture-tourism": ["/destinations", "section"],
  "/architecture-tourism/urban-architecture": ["/destinations", "page (sub-section merged)"],
  "/architecture-tourism/great-architecture": ["/destinations", "page (sub-section merged)"],
  "/about-us": ["/about", "page"],
  "/contact-us": ["/contact", "page"],
  "/contact2": ["/contact", "page (duplicate contact form)"],
  "/blog-2": ["/blog", "section"],
  "/architecture-trips": ["/architecture-trips", "page"],
  "/corporate-social-responsability": ["/csr", "page"],
  "/co2-footprint": ["/csr", "page (merged into CSR)"],
  "/unicef-pymes-amigas": ["/csr", "page (merged into CSR)"],
  "/susbscribe-to-our-newsletter": ["/newsletter", "page"],
  "/legal-notice": ["/legal-note", "legal"],
  "/privacy-policy": ["/legal-note", "legal — DECISION: dedicated /privacy-policy page recommended (SEO-20)"],
  "/cookies-policy": ["/legal-note", "legal — DECISION: dedicated cookies policy recommended (SEO-20/21)"],
  "/general-booking-conditions": ["/legal-note", "legal — DECISION: booking conditions must be published before online booking goes live"],
};
const GONE_PROPOSED = new Set(["/thank-you", "/condemo", "/cart", "/checkout", "/my-account", "/shop", "/artchitectours-statement-about-covid-19"]);

const rows = [];
const seen = new Set();
function addRow(row) {
  if (seen.has(row.old_url)) return;
  seen.add(row.old_url);
  rows.push(row);
}

// Posts
for (const url of locs("post-sitemap.xml")) {
  const p = toPath(url);
  const slug = p.replace(/^\//, "");
  if (postSlugs.has(slug)) {
    addRow({ old_url: p, old_type: "post", new_url: `/blog/${slug}`, status: "301", confidence: "high", content_preserved: "yes (full body migrated in we_travel.blog_posts)", notes: "", decision_required: "no" });
  } else {
    addRow({ old_url: p, old_type: "post", new_url: "", status: "pending", confidence: "", content_preserved: "no", notes: "post missing from migrated blog table", decision_required: "yes" });
  }
}
// Pages
for (const url of locs("page-sitemap.xml")) {
  const p = toPath(url);
  if (p.startsWith("/blog-2/") && p !== "/blog-2") {
    const slug = p.replace("/blog-2/", "");
    if (postSlugs.has(slug)) addRow({ old_url: p, old_type: "page", new_url: `/blog/${slug}`, status: "301", confidence: "high", content_preserved: "yes", notes: "post published under the blog page", decision_required: "no" });
    else addRow({ old_url: p, old_type: "page", new_url: "/blog", status: "301", confidence: "low", content_preserved: "pending", notes: "page under /blog-2 without migrated post", decision_required: "yes" });
    continue;
  }
  if (PAGE_MAP[p]) {
    const [target, kind] = PAGE_MAP[p];
    addRow({ old_url: p, old_type: "page", new_url: target, status: p === target ? "200" : "301", confidence: "high", content_preserved: kind.includes("DECISION") ? "partial" : "yes", notes: kind, decision_required: kind.includes("DECISION") ? "yes" : "no" });
  } else if (GONE_PROPOSED.has(p)) {
    addRow({ old_url: p, old_type: "page", new_url: "", status: "410-proposed", confidence: "", content_preserved: "n/a", notes: "WooCommerce/utility page with no equivalent — propose 410 Gone", decision_required: "yes" });
  } else {
    addRow({ old_url: p, old_type: "page", new_url: "", status: "pending", confidence: "", content_preserved: "pending", notes: "no mapping rule", decision_required: "yes" });
  }
}
// Products
for (const url of locs("product-sitemap.xml")) {
  const p = toPath(url);
  addRow({ old_url: p, old_type: "product", new_url: "", status: "410-proposed", confidence: "", content_preserved: "n/a", notes: "WooCommerce product; online booking now handled per tour — confirm before cutover", decision_required: "yes" });
}
// Tours (Avada portfolio)
let tourStats = { high: 0, medium: 0, low: 0, unmatched: 0 };
for (const url of locs("avada_portfolio-sitemap.xml")) {
  const p = toPath(url);
  if (p === "/tour") {
    addRow({ old_url: p, old_type: "tour-archive", new_url: "/tours-display", status: "301", confidence: "high", content_preserved: "yes", notes: "portfolio archive → catalogue", decision_required: "no" });
    continue;
  }
  const slug = p.replace(/^\/tour\//, "");
  const m = matchOldTour(slug);
  if (m) {
    tourStats[m.confidence]++;
    addRow({ old_url: p, old_type: "tour", new_url: m.target, status: "301", confidence: m.confidence, content_preserved: m.kind === "destination" && m.confidence === "low" ? "partial" : "pending-review", notes: m.note, decision_required: m.confidence === "high" ? "no" : "review" });
  } else {
    tourStats.unmatched++;
    addRow({ old_url: p, old_type: "tour", new_url: "", status: "pending", confidence: "", content_preserved: "no", notes: "no destination or tour equivalent found in the new catalogue", decision_required: "yes" });
  }
}
// Categories
for (const url of locs("category-sitemap.xml")) {
  const p = toPath(url);
  const slug = p.replace(/^\//, "");
  const d = destBySlugBase.get(slug) || destByName.get(slug);
  if (categoryNames.has(slug)) {
    addRow({ old_url: p, old_type: "category", new_url: `/blog?category=${encodeURIComponent(categoryNames.get(slug))}`, status: "301", confidence: "high", content_preserved: "yes (filtered listing)", notes: d ? `also matches destination ${d.slug}` : "", decision_required: "no" });
  } else if (d) {
    addRow({ old_url: p, old_type: "category", new_url: `/destinations/${d.slug}`, status: "301", confidence: "medium", content_preserved: "partial", notes: "city category with no migrated posts → destination page", decision_required: "review" });
  } else {
    addRow({ old_url: p, old_type: "category", new_url: "/blog", status: "301", confidence: "low", content_preserved: "partial", notes: "category without migrated posts", decision_required: "review" });
  }
}
// Sitemap / feed utilities
for (const s of ["/sitemap_index.xml", "/post-sitemap.xml", "/page-sitemap.xml", "/avada_portfolio-sitemap.xml", "/category-sitemap.xml", "/product-sitemap.xml", "/product_cat-sitemap.xml", "/wp-sitemap.xml"]) {
  addRow({ old_url: s, old_type: "sitemap", new_url: "/sitemap.xml", status: "301", confidence: "high", content_preserved: "n/a", notes: "Yoast sitemap → new sitemap", decision_required: "no" });
}
addRow({ old_url: "/feed", old_type: "feed", new_url: "/blog", status: "301", confidence: "medium", content_preserved: "n/a", notes: "RSS feed not provided by the new site — DECISION: add /feed.xml if subscribers matter", decision_required: "review" });
addRow({ old_url: "/wp-content/uploads/*", old_type: "media", new_url: "(keep serving)", status: "200-keep", confidence: "high", content_preserved: "yes", notes: "102 destination images and ~300 blog images hotlink this path — mirror the uploads directory and serve it from the new host or a CDN before DNS cutover", decision_required: "yes" });
// Proposed-site cleanup
addRow({ old_url: "/destinations/barcelona-2", old_type: "proposed-site duplicate", new_url: "/destinations/barcelona-4", status: "301", confidence: "high", content_preserved: "yes", notes: "duplicate 'Barcelona in India' entity removed (SEO-04)", decision_required: "no" });

// Live routes of the new site: an old URL that is also a live route must never be redirected
// (the WordPress site had a *category* called "blog" at /blog/, which would loop).
const LIVE_ROUTES = new Set(["/", "/about", "/architecture-talks", "/architecture-trips", "/architecture-workshops", "/blog", "/contact", "/csr", "/destinations", "/events", "/legal-note", "/login", "/newsletter", "/register", "/reviews", "/tailor-made-tours", "/tour-packages", "/tours", "/tours-display", "/robots.txt", "/sitemap.xml"]);
for (const r of rows) {
  if (LIVE_ROUTES.has(r.old_url) && r.status === "301") {
    r.status = "200";
    r.notes = (r.notes ? r.notes + " — " : "") + "old URL is also a live route on the new site: served directly, no redirect";
    r.new_url = r.old_url;
  }
}
// CSV
const cols = ["old_url", "old_type", "new_url", "status", "confidence", "content_preserved", "decision_required", "notes", "validation"];
const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const csv = [cols.join(",")].concat(rows.map((r) => cols.map((c) => esc(c === "validation" ? "pending (run audit/scripts/validate-redirects.mjs against staging)" : r[c])).join(","))).join("\n");
fs.writeFileSync(csvOut, csv);

// TS map: only active 301s with a concrete target
const active = rows.filter((r) => r.status === "301" && r.new_url && r.new_url !== r.old_url && !r.new_url.startsWith("(") && !LIVE_ROUTES.has(r.old_url));
const map = {};
for (const r of active) map[r.old_url] = r.new_url;
const pending = rows.filter((r) => r.status === "pending" || r.status === "410-proposed").map((r) => r.old_url);
const ts = `// AUTO-GENERATED by audit/scripts/gen-migration-matrix.js — do not edit by hand.
// Source: archived Yoast sitemaps of www.artchitectours.com (snapshot 2026-05-04) +
// live catalogue/blog data (2026-11-03). Full matrix with confidence levels and
// pending decisions: audit/MIGRATION-MATRIX.csv (SEO-06).
export const LEGACY_REDIRECTS: Record<string, string> = ${JSON.stringify(map, null, 2)};

/** Old URLs that still need a documented decision before cutover (currently 404 on the new site). */
export const PENDING_LEGACY_URLS: string[] = ${JSON.stringify(pending, null, 2)};
`;
fs.writeFileSync(tsOut, ts);

const byStatus = {};
for (const r of rows) byStatus[r.status] = (byStatus[r.status] || 0) + 1;
console.log("rows:", rows.length, "by status:", JSON.stringify(byStatus), "| tour matches:", JSON.stringify(tourStats), "| active 301s:", active.length, "| pending:", pending.length);
