/**
 * City-aware search helpers (client feedback 23/11 §8.2 and §11.2).
 *
 * Visitors search in their own language ("Londres", "Sevilla", "Lisboa",
 * "Nueva York", "Copenhague"), while catalogue records use the English city
 * name. `canonicalCityQuery` maps a query to the English city name when it is
 * a known local name, so every language finds the same city.
 */
export function normalizeText(value: string | null | undefined): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** English city name → local names used in ES / FR / PT / CA (accent-insensitive). */
const CITY_ALIASES: Record<string, string[]> = {
  Seville: ["sevilla", "seville", "sevilha"],
  London: ["londres", "londra"],
  Lisbon: ["lisboa", "lisbonne"],
  Copenhagen: ["copenhague", "copenhaga", "kobenhavn"],
  Munich: ["munich", "munchen", "munic", "munique"],
  Venice: ["venecia", "venise", "veneza", "venezia"],
  Rome: ["roma"],
  Milan: ["milano", "milao"],
  Prague: ["praga", "praha"],
  Vienna: ["viena", "vienne", "wien"],
  Athens: ["atenas", "athenes", "atenes"],
  Brussels: ["bruselas", "bruxelles", "brusselles", "bruxelas"],
  "New York": ["nueva york", "nova york", "nova iorque", "nyc"],
  "Mexico City": ["ciudad de mexico", "cdmx", "ciutat de mexic", "cidade do mexico", "mexico df"],
  Moscow: ["moscu", "moscou", "moskva"],
  "Saint Petersburg": [
    "san petersburgo",
    "saint petersbourg",
    "sant petersburg",
    "sao petersburgo",
  ],
  Tokyo: ["tokio", "toquio"],
  Beijing: ["pekin", "pequim"],
  Edinburgh: ["edimburgo", "edimbourg"],
  Cordoba: ["cordoue", "cordova"],
  Seoul: ["seul"],
  Stockholm: ["estocolmo"],
  Krakow: ["cracovia", "cracovie"],
  Basel: ["basilea", "bale", "basileia"],
  Turin: ["torino", "turim", "tori"],
  Florence: ["florencia", "firenze", "florenca"],
  Hamburg: ["hamburgo", "hambourg"],
  Marseille: ["marsella", "marselha"],
  Bordeaux: ["burdeos"],
  Istanbul: ["estambul", "istambul"],
  Tbilisi: ["tiflis"],
  "Cape Town": ["ciudad del cabo", "le cap", "cidade do cabo", "ciutat del cap"],
  Havana: ["la habana", "la havane", "l havana"],
  Singapore: ["singapur", "singapour", "singapura"],
  Tehran: ["teheran", "teera"],
  Ljubljana: ["liubliana"],
  Vilnius: ["vilna"],
  Warsaw: ["varsovia", "varsovie"],
  Geneva: ["ginebra", "geneve", "genebra"],
  Antwerp: ["amberes", "anvers", "antuerpia"],
  "The Hague": ["la haya", "la haye", "haia"],
  "New Delhi": ["nueva delhi", "nova delhi", "nouvelle delhi"],
  Porto: ["oporto"],
  Frankfurt: ["francfort", "francoforte"],
  Cologne: ["colonia", "koln"],
  Strasbourg: ["estrasburgo"],
  Kyoto: ["kioto", "quioto"],
  Shanghai: ["xangai"],
  Brasilia: ["brasilia"],
  "Sao Paulo": ["sao paulo"],
  "Rio de Janeiro": ["rio de janeiro"],
  Montevideo: ["montevideu"],
  Dubai: ["dubay"],
  "Abu Dhabi": ["abu dabi"],
  Malaga: ["malaga"],
};

const ALIAS_TO_CITY = new Map<string, string>();
for (const [city, aliases] of Object.entries(CITY_ALIASES)) {
  ALIAS_TO_CITY.set(normalizeText(city), city);
  for (const a of aliases)
    if (!ALIAS_TO_CITY.has(normalizeText(a))) ALIAS_TO_CITY.set(normalizeText(a), city);
}

/** Normalised English city name for a query when it is a known local name, else the normalised query. */
export function canonicalCityQuery(query: string): string {
  const q = normalizeText(query);
  return normalizeText(ALIAS_TO_CITY.get(q) ?? q);
}

/**
 * Exact city equality — accent/case-insensitive and across the known local
 * names ("Sevilla" = "Seville"), but never a partial match ("Porto" ≠ "Porto Alegre").
 */
export function isSameCity(a: string | null | undefined, b: string | null | undefined): boolean {
  const x = canonicalCityQuery(a ?? "");
  return Boolean(x) && x === canonicalCityQuery(b ?? "");
}

/** All normalised spellings of a city (English + local names). */
export function citySpellings(city: string): string[] {
  const canonical = ALIAS_TO_CITY.get(normalizeText(city)) ?? city;
  return [normalizeText(canonical), ...(CITY_ALIASES[canonical] ?? []).map(normalizeText)];
}

/**
 * True when a text (e.g. a blog post title) names the city in any supported
 * language, as whole words: "6 projects positioning Barcelona…" → Barcelona.
 */
export function textMentionsCity(text: string | null | undefined, city: string): boolean {
  const t = ` ${normalizeText(text ?? "").replace(/[^a-z0-9]+/g, " ")} `;
  return citySpellings(city).some((s) => {
    const word = s.replace(/[^a-z0-9]+/g, " ").trim();
    return word.length >= 3 && t.includes(` ${word} `);
  });
}

/** True when the query names this city in any supported language (whole words, prefix allowed). */
export function queryMatchesCity(query: string, city: string): boolean {
  const q = normalizeText(query);
  if (!q) return false;
  return citySpellings(city).some((s) => s === q || s.startsWith(q) || q === canonicalCityQuery(s));
}
