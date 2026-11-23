/**
 * Destination description pipeline (SEO-03 / SEO-19).
 *
 * The 140 destination rows in we_travel.destinations were pasted from the
 * WordPress city pages. 17 of them still carry base64 payloads of Avada
 * `[fusion_code]` blocks (FareHarbor "BOOK NOW" widgets), two are raw HTML and
 * most are a single giant paragraph prefixed with "TOURS IN <CITY>".
 *
 * This module converts a raw description into typed, safe content blocks:
 *   - encoded payloads are decoded and reduced to data (booking link / links /
 *     images) instead of being rendered or executed
 *   - residual HTML is allow-list sanitised
 *   - reviewed copy corrections are applied (corrections.ts)
 *   - paragraphs are split with the heuristics the previous route used
 * It is pure and isomorphic so SSR and client render identical output.
 */
import type { DestinationOut } from "../api/types";
import { originalImageUrl } from "../images";
import { applyTextCorrections } from "../content/corrections";
import { excerpt, htmlToText, sanitizeHtml } from "../content/html-sanitize";
import { decodeBase64Utf8 } from "../content/shortcodes";

export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "html"; html: string }
  | { type: "booking"; provider: "fareharbor" | "other"; url: string; label: string }
  | { type: "link"; url: string; label: string }
  | { type: "image"; src: string; alt: string };

export interface DestinationContent {
  tagline: string;
  blocks: ContentBlock[];
  plainText: string;
  excerpt: string;
  corrections: string[];
  artefacts: string[];
}

export type DestinationDetail = DestinationOut & { content: DestinationContent };

const BASE64_RUN = /[A-Za-z0-9+/]{80,}={0,2}/g;

const TRAILING_FOOTERS: RegExp[] = [
  /Comments\s+from\s+our\s+clients[\s\S]*$/i,
  /Leave\s+your\s+feedback[\s\S]*$/i,
  /Trustpilot[\s\S]*$/i,
  /Our\s+last\s+posts\s+on\s+our[\s\S]*$/i,
  /Clients\s+and\s+collaborators\s+in[\s\S]*$/i,
  /\bBOOK\s+NOW\s*$/i,
];

function extractFromDecodedHtml(html: string, blocks: ContentBlock[], artefacts: string[]) {
  const anchorRe = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  let consumed = html;
  while ((m = anchorRe.exec(html))) {
    const url = m[1].trim();
    const label = htmlToText(m[2]) || "Book now";
    if (!/^https?:\/\//i.test(url)) continue;
    if (/fareharbor\.com/i.test(url)) {
      blocks.push({ type: "booking", provider: "fareharbor", url, label });
      artefacts.push("FareHarbor booking widget converted to a booking data block");
    } else if (/book|reserv/i.test(label + url)) {
      blocks.push({ type: "booking", provider: "other", url, label });
      artefacts.push("legacy booking link converted to a booking data block");
    } else {
      blocks.push({ type: "link", url, label });
    }
    consumed = consumed.replace(m[0], " ");
  }
  const imgRe = /<img\b[^>]*src\s*=\s*["']([^"']+)["'][^>]*>/gi;
  while ((m = imgRe.exec(html))) {
    const src = m[1].trim();
    if (!/^https?:\/\//i.test(src)) continue;
    const alt = (m[0].match(/alt\s*=\s*["']([^"']*)["']/i)?.[1] ?? "").trim();
    blocks.push({ type: "image", src: originalImageUrl(src), alt });
    consumed = consumed.replace(m[0], " ");
  }
  const rest = htmlToText(consumed);
  if (rest.length > 40) blocks.push({ type: "paragraph", text: rest });
}

/** Pull encoded Fusion payloads out of the text and turn them into data blocks. */
function extractEncodedPayloads(text: string): {
  text: string;
  blocks: ContentBlock[];
  artefacts: string[];
} {
  const blocks: ContentBlock[] = [];
  const artefacts: string[] = [];
  const cleaned = text.replace(BASE64_RUN, (run) => {
    const decoded = decodeBase64Utf8(run);
    if (decoded && /<[a-z][\s\S]*>/i.test(decoded)) {
      extractFromDecodedHtml(decoded, blocks, artefacts);
    } else if (decoded) {
      const plain = decoded.replace(/\s+/g, " ").trim();
      if (plain.length > 40) blocks.push({ type: "paragraph", text: plain });
      artefacts.push("encoded text payload decoded");
    } else {
      artefacts.push("undecodable encoded string removed");
    }
    return " ";
  });
  return { text: cleaned, blocks, artefacts };
}

export function parseDestinationDescription(
  name: string,
  description: string,
): { tagline: string; body: string } {
  if (!description) return { tagline: "", body: "" };

  let cleanedDesc = description.trim();
  const hasHtml = /<[a-z/][\s\S]*>/i.test(cleanedDesc);
  if (hasHtml) return { tagline: "", body: cleanedDesc };

  const escapedName = name.replace(/[/\-\\^$*+?.()|[\]{}]/g, "\\$&");
  const toursInPrefixPattern = new RegExp(`^TOURS\\s+IN\\s+${escapedName}\\s+`, "i");
  const uppercasePrefixPattern = new RegExp(`^${name.toUpperCase()}\\s+`);

  if (toursInPrefixPattern.test(cleanedDesc)) {
    cleanedDesc = cleanedDesc.replace(toursInPrefixPattern, "").trim();
  } else if (uppercasePrefixPattern.test(cleanedDesc)) {
    cleanedDesc = cleanedDesc.replace(uppercasePrefixPattern, "").trim();
  }

  const bodyStartRegex = new RegExp(
    `(?:(?:The\\s+city\\s+of\\s+)|(?:With\\s+[^\\.]+?\\s+))?${escapedName}`,
    "i",
  );
  const match = cleanedDesc.match(bodyStartRegex);

  if (match && match.index !== undefined) {
    let tagline = cleanedDesc.substring(0, match.index);
    tagline = tagline.replace(/\b(?:the\s+)?city\s+of\s*$/i, "");
    tagline = tagline.replace(/\b(?:the\s+)?tours\s+in\s*$/i, "");
    tagline = tagline.trim();

    let body = cleanedDesc.substring(match.index).trim();
    const toursInPattern = new RegExp(`TOURS\\s+IN\\s+${escapedName}$`, "i");
    body = body.replace(toursInPattern, "").trim();
    // A "tagline" longer than a sentence is really the opening paragraph.
    if (tagline.length > 140) {
      body = `${tagline} ${body}`.trim();
      tagline = "";
    }
    return { tagline, body };
  }

  return { tagline: "", body: cleanedDesc };
}

export function splitBodyIntoParagraphs(body: string): string[] {
  if (!body) return [];

  if (body.includes("\n")) {
    return body
      .split(/\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  let p2Index = -1;
  for (const match of body.matchAll(/\bAfter\b/g)) {
    const idx = match.index;
    if (idx !== undefined && idx > 0) {
      const preceding = body.substring(0, idx).trim();
      if (/[.!?]$/.test(preceding)) {
        p2Index = idx;
        break;
      }
    }
  }

  let p3Index = -1;
  for (const match of body.matchAll(/\bChoose\s+from\b/gi)) {
    const idx = match.index;
    if (idx !== undefined && idx > 0) {
      p3Index = idx;
      break;
    }
  }

  const paragraphs: string[] = [];
  if (p2Index !== -1 && p3Index !== -1 && p3Index > p2Index) {
    paragraphs.push(
      body.substring(0, p2Index).trim(),
      body.substring(p2Index, p3Index).trim(),
      body.substring(p3Index).trim(),
    );
  } else if (p3Index !== -1) {
    paragraphs.push(body.substring(0, p3Index).trim(), body.substring(p3Index).trim());
  } else if (p2Index !== -1) {
    paragraphs.push(body.substring(0, p2Index).trim(), body.substring(p2Index).trim());
  } else {
    const sentences = body.split(/(?<=[.!?])\s+/);
    if (sentences.length > 4) {
      const firstThird = Math.ceil(sentences.length / 3);
      const secondThird = Math.ceil((sentences.length * 2) / 3);
      paragraphs.push(
        sentences.slice(0, firstThird).join(" "),
        sentences.slice(firstThird, secondThird).join(" "),
        sentences.slice(secondThird).join(" "),
      );
    } else {
      paragraphs.push(body);
    }
  }
  return paragraphs.filter(Boolean);
}

export function prepareDestinationContent(
  dest: Pick<DestinationOut, "slug" | "name" | "description">,
): DestinationContent {
  const raw = (dest.description ?? "").replace(/\r\n?/g, "\n").trim();
  const { text: corrected, applied } = applyTextCorrections(dest.slug, raw);
  const encoded = extractEncodedPayloads(corrected);
  let text = encoded.text
    .replace(/[ \t]+/g, " ")
    .replace(/\s+\n/g, "\n")
    .trim();
  const artefacts = [...encoded.artefacts];

  for (const footer of TRAILING_FOOTERS) {
    if (footer.test(text)) {
      text = text.replace(footer, "").trim();
      artefacts.push("legacy page footer text removed");
    }
  }

  const blocks: ContentBlock[] = [];
  let tagline = "";
  let plainText = "";

  if (/<[a-z/][\s\S]*>/i.test(text)) {
    const html = sanitizeHtml(text);
    if (html) blocks.push({ type: "html", html });
    plainText = htmlToText(html);
    artefacts.push("legacy HTML description sanitised");
  } else {
    const parsed = parseDestinationDescription(dest.name, text);
    tagline = parsed.tagline;
    for (const paragraph of splitBodyIntoParagraphs(parsed.body)) {
      const trimmed = paragraph.trim();
      if (trimmed) blocks.push({ type: "paragraph", text: trimmed });
    }
    plainText = [tagline, parsed.body].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }

  // Data blocks recovered from encoded payloads go after the editorial copy.
  blocks.push(...encoded.blocks);

  return {
    tagline,
    blocks,
    plainText,
    excerpt: excerpt(plainText, 300),
    corrections: applied,
    artefacts,
  };
}

/** Lean list representation: full description replaced by a clean excerpt. */
export function toLeanDestination(dest: DestinationOut): DestinationOut {
  const content = prepareDestinationContent(dest);
  return { ...dest, description: content.excerpt };
}
