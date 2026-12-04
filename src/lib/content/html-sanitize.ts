/**
 * Allow-list HTML sanitiser for legacy WordPress / Avada content (SEO-03, SEO-26).
 *
 * The migrated content is first-party editorial copy, but it was never cleaned:
 * it contains Fusion Builder markup, inline styles, legacy embeds and — in the
 * destination catalogue — base64-encoded FareHarbor booking widgets. The audit
 * forbids executing any of that unsanitised. This module rebuilds the markup
 * from scratch keeping only a known-safe subset of tags and attributes.
 *
 * Design notes
 *  - No DOM / parser dependency: works identically in SSR (Nitro) and the browser.
 *  - Tokeniser recognises well-formed tags; any other "<" is escaped as text.
 *  - Unknown tags are unwrapped (their text survives); dangerous tags are
 *    dropped together with their content.
 *  - URLs are restricted to http(s), mailto, tel, relative and fragment links.
 *  - Output is a normalised, balanced HTML string suitable for
 *    dangerouslySetInnerHTML ONLY because it was produced here.
 */

const VOID_TAGS = new Set(["br", "img", "hr"]);

const ALLOWED_ATTRS: Record<string, ReadonlySet<string>> = {
  a: new Set(["href", "title", "target"]),
  img: new Set(["src", "alt", "width", "height", "title"]),
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan", "scope"]),
  ol: new Set(["start", "class"]),
  // Admin Portal rich text (client feedback 2/12): alignment and uppercase are
  // classes, filtered to RICH_TEXT_CLASSES below — never free-form styles.
  p: new Set(["class"]),
  h2: new Set(["class"]),
  h3: new Set(["class"]),
  h4: new Set(["class"]),
  h5: new Set(["class"]),
  h6: new Set(["class"]),
  li: new Set(["class"]),
  ul: new Set(["class"]),
  blockquote: new Set(["class"]),
  div: new Set(["class"]),
  span: new Set(["class"]),
};

/** The only classes kept: set by the Admin Portal rich text editor (styled in styles.css). */
const RICH_TEXT_CLASSES = new Set(["rt-left", "rt-center", "rt-right", "rt-justify", "rt-upper"]);

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "em",
  "u",
  "s",
  "a",
  "ul",
  "ol",
  "li",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "img",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "hr",
  "span",
  "div",
  "sup",
  "sub",
  "code",
  "pre",
  "small",
  "cite",
  "q",
  "dl",
  "dt",
  "dd",
]);

/** Tags whose content is kept but whose element is removed. */
const UNWRAP_TAGS = new Set([
  "section",
  "article",
  "header",
  "footer",
  "main",
  "aside",
  "nav",
  "font",
  "center",
  "html",
  "body",
  "label",
  "form",
  "fieldset",
  "legend",
  "picture",
  "mark",
  "abbr",
  "address",
  "big",
  "tt",
  "ins",
  "del",
  "time",
  "details",
  "summary",
]);

/** Tags removed together with everything inside them. */
const DROP_WITH_CONTENT = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "applet",
  "noscript",
  "svg",
  "math",
  "template",
  "video",
  "audio",
  "canvas",
  "textarea",
  "select",
  "button",
  "input",
  "link",
  "meta",
  "base",
  "head",
  "title",
  "frame",
  "frameset",
]);

const RENAME_TAGS: Record<string, string> = {
  h1: "h2", // page already provides the H1
  b: "strong",
  i: "em",
  strike: "s",
};

const BLOCK_CONTEXT = new Set([
  "p",
  "li",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "td",
  "th",
  "figcaption",
  "blockquote",
  "pre",
  "dt",
  "dd",
  "figure",
]);

const TAG_RE =
  /^<\s*(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)\s*>/;
const ATTR_RE = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function escapeAttr(value: string): string {
  return value
    .replace(/&(?!(?:#\d+|#x[0-9a-f]+|[a-z]+);)/gi, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function isSafeUrl(value: string, kind: "href" | "src"): boolean {
  const v = value.replace(/[\u0000-\u001f\s]+/g, "").toLowerCase();
  if (!v) return false;
  if (v.startsWith("#") || v.startsWith("/") || v.startsWith("./") || v.startsWith("../"))
    return true;
  if (/^https?:\/\//.test(v)) return true;
  if (kind === "href" && (v.startsWith("mailto:") || v.startsWith("tel:"))) return true;
  // relative path without scheme
  if (!/^[a-z][a-z0-9+.-]*:/.test(v)) return true;
  return false;
}

export interface SanitizeOptions {
  /** Rewrites href/src values (e.g. legacy domain → new routes). Return null to drop the attribute. */
  rewriteUrl?: (url: string, attr: "href" | "src", tag: string) => string | null;
  /** Add loading="lazy" + decoding="async" to images (default true). */
  lazyImages?: boolean;
}

interface OpenTag {
  tag: string;
}

/**
 * Sanitise an HTML fragment and return balanced, allow-listed HTML.
 */
export function sanitizeHtml(
  input: string | null | undefined,
  options: SanitizeOptions = {},
): string {
  if (!input) return "";
  const lazyImages = options.lazyImages !== false;
  let html = String(input).replace(/\r\n?/g, "\n");
  // Remove comments / doctype / processing instructions / CDATA entirely.
  html = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");

  const out: string[] = [];
  const stack: OpenTag[] = [];
  let skipUntil: string | null = null;
  let i = 0;
  let textBuffer = "";

  const inBlockContext = () => stack.some((s) => BLOCK_CONTEXT.has(s.tag));

  const flushText = () => {
    if (!textBuffer) return;
    const text = textBuffer;
    textBuffer = "";
    if (!inBlockContext() && /\n\s*\n/.test(text)) {
      // WordPress "autop" behaviour: blank lines separate paragraphs.
      const parts = text.split(/\n\s*\n/);
      for (const part of parts) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        out.push(`<p>${trimmed}</p>`);
      }
      return;
    }
    out.push(text);
  };

  const closeUntil = (tag: string) => {
    const index = stack.map((s) => s.tag).lastIndexOf(tag);
    if (index === -1) return false;
    while (stack.length > index) {
      const open = stack.pop()!;
      out.push(`</${open.tag}>`);
    }
    return true;
  };

  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      if (!skipUntil) textBuffer += html.slice(i);
      break;
    }
    if (lt > i && !skipUntil) textBuffer += html.slice(i, lt);

    const match = TAG_RE.exec(html.slice(lt, lt + 4096));
    if (!match) {
      if (!skipUntil) textBuffer += "&lt;";
      i = lt + 1;
      continue;
    }

    const [raw, closingSlash, rawName, rawAttrs, selfClosing] = match;
    i = lt + raw.length;
    const isClosing = closingSlash === "/";
    let name = rawName.toLowerCase();

    if (skipUntil) {
      if (isClosing && name === skipUntil) skipUntil = null;
      continue;
    }

    if (DROP_WITH_CONTENT.has(name)) {
      if (!isClosing && !selfClosing && !VOID_TAGS.has(name)) skipUntil = name;
      continue;
    }

    if (RENAME_TAGS[name]) name = RENAME_TAGS[name];

    if (!ALLOWED_TAGS.has(name)) {
      // Unknown or unwrap-only element: keep inner text, drop the element.
      if (!UNWRAP_TAGS.has(name)) {
        // Preserve readability for block-ish unknown elements by inserting whitespace.
        if (!isClosing) textBuffer += " ";
      }
      continue;
    }

    flushText();

    if (isClosing) {
      closeUntil(name);
      continue;
    }

    // Build attribute string from the allow-list.
    const allowed = ALLOWED_ATTRS[name];
    const attrs: string[] = [];
    if (allowed && rawAttrs) {
      ATTR_RE.lastIndex = 0;
      let attrMatch: RegExpExecArray | null;
      while ((attrMatch = ATTR_RE.exec(rawAttrs))) {
        const attrName = attrMatch[1].toLowerCase();
        if (!allowed.has(attrName)) continue;
        let value = (attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "").trim();
        if (attrName === "href" || attrName === "src") {
          if (!isSafeUrl(value, attrName)) continue;
          if (options.rewriteUrl) {
            const rewritten = options.rewriteUrl(value, attrName, name);
            if (rewritten === null) continue;
            value = rewritten;
          }
        }
        if (attrName === "class") {
          value = value
            .split(/\s+/)
            .filter((c) => RICH_TEXT_CLASSES.has(c))
            .join(" ");
          if (!value) continue;
        }
        if (attrName === "target") {
          if (value !== "_blank") continue;
          attrs.push('rel="noopener noreferrer"');
        }
        if (
          (attrName === "width" ||
            attrName === "height" ||
            attrName === "colspan" ||
            attrName === "rowspan" ||
            attrName === "start") &&
          !/^\d{1,5}$/.test(value)
        ) {
          continue;
        }
        attrs.push(`${attrName}="${escapeAttr(value)}"`);
      }
    }

    if (name === "img") {
      if (!attrs.some((a) => a.startsWith('src="'))) continue; // image without a usable source
      if (!attrs.some((a) => a.startsWith('alt="'))) attrs.push('alt=""');
      if (lazyImages) attrs.push('loading="lazy"', 'decoding="async"');
    }

    const attrString = attrs.length ? ` ${attrs.join(" ")}` : "";

    if (VOID_TAGS.has(name)) {
      out.push(`<${name}${attrString}>`);
      continue;
    }

    // Paragraphs cannot nest; a new <p> implicitly closes an open one.
    if (name === "p" && stack.some((s) => s.tag === "p")) closeUntil("p");
    if (name === "li") {
      const last = stack[stack.length - 1];
      if (last && last.tag === "li") closeUntil("li");
    }

    out.push(`<${name}${attrString}>`);
    if (!selfClosing) stack.push({ tag: name });
  }

  flushText();
  while (stack.length) {
    const open = stack.pop()!;
    out.push(`</${open.tag}>`);
  }

  return out
    .join("")
    .replace(/<p>\s*<\/p>/g, "")
    .replace(/<(div|span)>\s*<\/\1>/g, "")
    .trim();
}

const ENTITY_MAP: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  laquo: "«",
  raquo: "»",
  copy: "©",
  reg: "®",
  trade: "™",
  euro: "€",
  deg: "°",
  middot: "·",
  bull: "•",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, entity: string) => {
    if (entity[0] === "#") {
      const code =
        entity[1].toLowerCase() === "x"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff
        ? String.fromCodePoint(code)
        : whole;
    }
    const mapped = ENTITY_MAP[entity.toLowerCase()];
    return mapped ?? whole;
  });
}

/** Plain text for excerpts / meta descriptions from an HTML fragment. */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  const withBreaks = String(html)
    .replace(/<\s*(br|\/p|\/li|\/h[1-6]|\/div|\/tr|\/figcaption)\b[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "");
  return decodeEntities(withBreaks).replace(/\s+/g, " ").trim();
}

export function excerpt(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : cut.length).trim()}…`;
}
