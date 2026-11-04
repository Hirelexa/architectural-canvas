// Builds audit/DESTINATION-INVENTORY-REVIEW.csv: every destination row in the
// catalogue with the data-quality flags the SEO audit asked the owners to review
// (SEO-04 / SEO-19 — "review the entire inventory before publication").
// Usage: node destination-inventory-review.cjs <destinations_all.json> <out.csv>
const fs = require("fs");
const [, , input, out] = process.argv;
const data = JSON.parse(fs.readFileSync(input, "utf8")).data;

const STANDARD_CONTINENTS = new Set(["Europe", "Asia", "Middle East", "Africa", "North & Central America", "South America", "Oceania"]);
const b64 = /[A-Za-z0-9+/]{80,}={0,2}/;
const byName = new Map();
for (const d of data) byName.set(d.name.toLowerCase(), (byName.get(d.name.toLowerCase()) || 0) + 1);

const rows = data.map((d) => {
  const desc = d.description || "";
  const flags = [];
  if (b64.test(desc)) flags.push("ENCODED_LEGACY_EMBED");
  if (/<[a-z][\s\S]*>/i.test(desc)) flags.push("RAW_HTML");
  if (!desc.trim()) flags.push("NO_DESCRIPTION");
  if (d.name && d.country && d.name.toLowerCase() === d.country.toLowerCase()) flags.push("NAME_EQUALS_COUNTRY");
  if (!STANDARD_CONTINENTS.has(d.continent)) flags.push("NON_STANDARD_CONTINENT");
  if (byName.get(d.name.toLowerCase()) > 1) flags.push("DUPLICATE_NAME");
  if (!d.image) flags.push("NO_IMAGE");
  else if (/localhost|127\.0\.0\.1/.test(d.image)) flags.push("IMAGE_LOCALHOST");
  else if (/artchitectours\.com\/wp-content/.test(d.image)) flags.push("IMAGE_ON_LEGACY_WORDPRESS_HOST");
  if (/\b(20[12][0-9])\b/.test(desc) && /(congress|biennale|capital of architecture|olympic)/i.test(desc)) flags.push("DATED_EVENT_MENTION");
  if (/architecture in barcelona/i.test(desc) && !/barcelona/i.test(d.name)) flags.push("MENTIONS_OTHER_CITY");
  if (!d.latitude || !d.longitude) flags.push("NO_COORDINATES");
  return {
    slug: d.slug,
    name: d.name,
    country: d.country,
    continent: d.continent,
    destination_type: d.destination_type,
    is_featured: d.is_featured ? "yes" : "no",
    description_chars: desc.length,
    image: d.image || "",
    flags: flags.join("|"),
    public_url: d.destination_type === "trips" ? "" : `/destinations/${d.slug}`,
    owner_decision: flags.length ? "REVIEW" : "",
  };
});

const cols = Object.keys(rows[0]);
const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
fs.writeFileSync(out, [cols.join(",")].concat(rows.map((r) => cols.map((c) => esc(r[c])).join(","))).join("\n"));
const counts = {};
for (const r of rows) for (const f of r.flags.split("|").filter(Boolean)) counts[f] = (counts[f] || 0) + 1;
console.log("rows:", rows.length, "flag counts:", JSON.stringify(counts));
