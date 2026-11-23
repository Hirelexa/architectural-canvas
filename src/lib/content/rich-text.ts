/**
 * Rich text for Admin-Portal fields (city page template, client feedback 23/11 §9).
 *
 * The client types plain text in the Admin Portal; the language import stores
 * the original WordPress HTML. Both end up here:
 *   - HTML / Avada shortcodes → convertFusionShortcodes + sanitizeHtml (same
 *     pipeline as the blog), links to the old site rewritten to the new one
 *   - plain text → paragraphs on blank lines, "## " / "### " headings,
 *     "- " / "* " / "· " list items, **bold**, [label](url)
 * The result is always sanitised, allow-listed HTML.
 */
import { convertFusionShortcodes } from "./shortcodes";
import { htmlToText, sanitizeHtml } from "./html-sanitize";
import { rewriteLegacyUrl } from "../blog/content";

const HTML_RE = /<\/?[a-z][\s\S]*?>|\[\/?fusion_/i;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Inline markup: [label](url), bare https:// URLs (auto-linked), ***bold
 * italic***, **bold**, *italic*. Links are parked as placeholders first so
 * emphasis markers never break a URL.
 */
function inline(text: string): string {
  const links: string[] = [];
  // Private-use characters as placeholders (never present in editorial text).
  const park = (html: string) => `${links.push(html) - 1}`;
  let s = escapeHtml(text).replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_m, label: string, url: string) => {
      const safe = /^(https?:\/\/|\/|#|mailto:)/i.test(url) ? url : "#";
      return park(`<a href="${safe}">${label}</a>`);
    },
  );
  s = s.replace(
    /(^|[\s(])(https?:\/\/[^\s<()]*[^\s<().,;:!?])/g,
    (_m, pre: string, url: string) => `${pre}${park(`<a href="${url}">${url}</a>`)}`,
  );
  s = s
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])/g, "$1<em>$2</em>");
  return s.replace(/(\d+)/g, (_m, i: string) => links[Number(i)]);
}

function plainToHtml(text: string): string {
  const blocks = text.replace(/\r\n?/g, "\n").split(/\n\s*\n/);
  const out: string[] = [];
  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) continue;
    let list: string[] = [];
    let para: string[] = [];
    const flushList = () => {
      if (list.length) out.push(`<ul>${list.map((li) => `<li>${inline(li)}</li>`).join("")}</ul>`);
      list = [];
    };
    const flushPara = () => {
      if (para.length) out.push(`<p>${para.map(inline).join("<br>")}</p>`);
      para = [];
    };
    for (const line of lines) {
      const heading = line.match(/^(#{2,4})\s+(.+)$/);
      const item = line.match(/^(?:[-*·•])\s+(.+)$/);
      if (heading) {
        flushList();
        flushPara();
        const level = Math.min(4, heading[1].length + 1); // "##" → h3 (the section owns the h2)
        out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      } else if (item) {
        flushPara();
        list.push(item[1]);
      } else {
        flushList();
        para.push(line);
      }
    }
    flushList();
    flushPara();
  }
  return out.join("\n");
}

/** Sanitised HTML for a CMS rich-text field ("" when empty). */
export function richTextToHtml(value: string | null | undefined): string {
  const text = String(value ?? "").trim();
  if (!text) return "";
  if (HTML_RE.test(text)) {
    const converted = convertFusionShortcodes(text);
    return sanitizeHtml(converted.html, { rewriteUrl: (url, attr) => rewriteLegacyUrl(url, attr) });
  }
  return sanitizeHtml(plainToHtml(text), {
    rewriteUrl: (url, attr) => rewriteLegacyUrl(url, attr),
  });
}

/** Plain text of a rich-text field (meta descriptions, JSON-LD). */
export function richTextToPlain(value: string | null | undefined): string {
  return htmlToText(richTextToHtml(value));
}
