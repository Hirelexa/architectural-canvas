// Multilingual Translation Service for Tours application
// Translates content to Spanish (es), French (fr), Portuguese (pt), and Catalan (ca).

const cache = new Map<string, string>();

export const SUPPORTED_LANGUAGES = [
  { code: "es", label: "Spanish", flag: "🇪🇸", storeCode: "ESP" },
  { code: "fr", label: "French", flag: "🇫🇷", storeCode: "FRA" },
  { code: "pt", label: "Portuguese", flag: "🇵🇹", storeCode: "PORT" },
  { code: "ca", label: "Catalan", flag: "🇦🇩", storeCode: "CAT" },
] as const;

export function normalizeLangCode(lang?: string | null): string {
  if (!lang) return "en";
  const l = String(lang).trim().toLowerCase();
  if (l === "esp" || l === "spanish" || l === "es") return "es";
  if (l === "fra" || l === "french" || l === "fr") return "fr";
  if (l === "port" || l === "portuguese" || l === "pt") return "pt";
  if (l === "cat" || l === "catalan" || l === "ca") return "ca";
  return "en";
}

async function fetchFromGoogleSingle(text: string, targetLang: string, sourceLang = "en"): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Google Single failed with ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data) && Array.isArray(data[0])) {
    const translated = data[0].map((part: any) => (part && part[0] ? part[0] : "")).join("");
    if (translated) return translated;
  }
  throw new Error("Invalid response format from Google Single");
}

async function fetchFromClients5(text: string, targetLang: string, sourceLang = "en"): Promise<string> {
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${sourceLang}&tl=${targetLang}&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Clients5 failed with ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data) && data[0]) {
    const v = data[0];
    if (typeof v === "string") return v;
    if (Array.isArray(v) && typeof v[0] === "string") return v[0];
  }
  throw new Error("Invalid response format from Clients5");
}

async function fetchFromMyMemory(text: string, targetLang: string, sourceLang = "en"): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`MyMemory failed with ${res.status}`);
  const data = await res.json();
  if (data?.responseData?.translatedText) {
    const txt = String(data.responseData.translatedText);
    if (!txt.toUpperCase().includes("QUERY LENGTH LIMIT") && !txt.toUpperCase().includes("MYMEMORY WARNING")) {
      return txt;
    }
  }
  throw new Error("MyMemory translation error or quota exceeded");
}

export async function translateText(text: string, targetLang: string, sourceLang = "en"): Promise<string> {
  if (!text || typeof text !== "string") return text || "";
  const trimmed = text.trim();
  if (!trimmed) return "";

  const target = normalizeLangCode(targetLang);
  if (target === "en") return trimmed;

  const cacheKey = `${sourceLang}:${target}:${trimmed}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)!;
  }

  // If text is very long, split into paragraphs
  if (trimmed.length > 500 && trimmed.includes("\n")) {
    const paragraphs = trimmed.split(/\r?\n/);
    const translatedParas: string[] = [];
    for (const para of paragraphs) {
      if (!para.trim()) {
        translatedParas.push("");
      } else {
        const trans = await translateText(para, target, sourceLang);
        translatedParas.push(trans);
      }
    }
    const result = translatedParas.join("\n");
    cache.set(cacheKey, result);
    return result;
  }

  const providers = [fetchFromGoogleSingle, fetchFromClients5, fetchFromMyMemory];
  for (const provider of providers) {
    try {
      const translated = await provider(trimmed, target, sourceLang);
      if (translated && typeof translated === "string" && translated.trim()) {
        cache.set(cacheKey, translated.trim());
        return translated.trim();
      }
    } catch {
      // Continue to next provider
    }
  }

  return trimmed;
}

export async function translateTourData(
  tourData: {
    title: string;
    city?: string;
    description?: string | string[];
    highlights?: string[];
  },
  targetLang: string,
): Promise<{
  title: string;
  city: string;
  description: string[];
  highlights: string[];
}> {
  const target = normalizeLangCode(targetLang);
  const rawDesc = Array.isArray(tourData.description)
    ? tourData.description.join("\n\n")
    : String(tourData.description || "");

  if (target === "en") {
    return {
      title: tourData.title || "",
      city: tourData.city || "",
      description: Array.isArray(tourData.description)
        ? tourData.description
        : (rawDesc ? [rawDesc] : []),
      highlights: tourData.highlights || [],
    };
  }

  const [titleTrans, cityTrans, descTrans] = await Promise.all([
    translateText(tourData.title || "", target),
    tourData.city ? translateText(tourData.city, target) : Promise.resolve(""),
    rawDesc ? translateText(rawDesc, target) : Promise.resolve(""),
  ]);

  let highlightsTrans: string[] = [];
  if (Array.isArray(tourData.highlights) && tourData.highlights.length > 0) {
    highlightsTrans = await Promise.all(
      tourData.highlights.map((h) => translateText(h, target)),
    );
  }

  let descParas: string[] = [];
  if (descTrans.includes("\n\n")) {
    descParas = descTrans.split("\n\n").map((p) => p.trim()).filter(Boolean);
  } else if (descTrans) {
    descParas = [descTrans];
  }

  return {
    title: titleTrans || tourData.title,
    city: cityTrans || tourData.city || "",
    description: descParas,
    highlights: highlightsTrans,
  };
}
