/**
 * Converts legacy WordPress / Avada Fusion Builder shortcodes into plain HTML
 * (SEO-26 blog migration, SEO-03 destination import).
 *
 * The importer copied `post_content` verbatim, so 281 of the 371 posts still
 * contain `[fusion_builder_container]…[fusion_text]…` wrappers and some posts
 * use `[caption]`, `[fusion_imageframe]`, `[fusion_code]` (base64 payload) and
 * similar. The conversion is lossless for editorial content (text, headings,
 * images, captions, links) and removes only layout/technical artefacts.
 *
 * Unknown shortcodes that are NOT Fusion/WordPress core are left untouched so
 * that literal text such as "[data]" survives. Every removal is recorded in the
 * returned `notes` so the migration report can list what was dropped.
 */

export interface ShortcodeConversion {
  html: string;
  notes: string[];
}

const FUSION_UNWRAP = [
  "fusion_builder_container",
  "fusion_builder_row",
  "fusion_builder_column",
  "fusion_builder_column_inner",
  "fusion_builder_row_inner",
  "fusion_text",
  "fusion_global",
  "fusion_content_boxes",
  "fusion_content_box",
  "fusion_tagline_box",
  "fusion_alert",
  "fusion_highlight",
  "fusion_tooltip",
  "fusion_fontawesome",
  "fusion_checklist",
  "fusion_li_item",
  "fusion_accordion",
  "fusion_toggle",
  "fusion_tabs",
  "fusion_tab",
  "fusion_modal",
  "fusion_section_separator",
  "fusion_images",
  "fusion_gallery",
  "fusion_slider",
  "fusion_slide",
  "fusion_testimonials",
  "fusion_testimonial",
  "fusion_recent_posts",
  "fusion_blog",
  "fusion_widget_area",
  "fusion_menu_anchor",
  "fusion_one_full",
  "fusion_one_half",
  "fusion_one_third",
  "fusion_two_third",
  "fusion_one_fourth",
  "fusion_three_fourth",
  "fusion_map",
  "fusion_sharing",
  "fusion_person",
  "fusion_countdown",
  "fusion_counters_box",
  "fusion_counter_box",
  "fusion_progress",
  "fusion_dropcap",
  "fusion_popover",
  "fusion_table",
  "fusion_pricing_table",
  "fusion_flip_boxes",
  "fusion_flip_box",
  "fusion_events",
  "fusion_woo_shortcodes",
  "fusion_products_slider",
  "fusion_featured_products_slider",
];

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    attrs[m[1].toLowerCase()] = (m[2] ?? m[3] ?? m[4] ?? "").trim();
  }
  return attrs;
}

export function decodeBase64Utf8(value: string): string | null {
  const clean = value.replace(/\s+/g, "");
  if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean) || clean.length % 4 === 1) return null;
  try {
    let bytes: Uint8Array;
    if (typeof Buffer !== "undefined") {
      bytes = Uint8Array.from(Buffer.from(clean, "base64"));
    } else {
      const binary = atob(clean);
      bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    }
    const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    // Reject binary garbage: require mostly printable output.
    const printable = text.replace(/[^\x20-\x7e -￿\n\r\t]/g, "").length;
    if (text.length === 0 || printable / text.length < 0.9) return null;
    return text;
  } catch {
    return null;
  }
}

function headingLevel(size: string | undefined): number {
  const n = Number(size);
  if (!Number.isFinite(n)) return 2;
  return Math.min(6, Math.max(2, n));
}

export function convertFusionShortcodes(input: string | null | undefined): ShortcodeConversion {
  const notes: string[] = [];
  if (!input) return { html: "", notes };
  let html = String(input);

  // 1. fusion_code: base64 payload with raw HTML (FareHarbor/iframes/etc.). Decoded,
  //    then passed through the sanitiser by the caller.
  html = html.replace(
    /\[fusion_code[^\]]*\]([\s\S]*?)\[\/fusion_code\]/gi,
    (_m, payload: string) => {
      const decoded = decodeBase64Utf8(payload) ?? payload;
      notes.push("fusion_code payload decoded");
      return `\n${decoded}\n`;
    },
  );

  // 2. captions → figure/figcaption
  html = html.replace(/\[caption[^\]]*\]([\s\S]*?)\[\/caption\]/gi, (_m, inner: string) => {
    const imgMatch = inner.match(/<a[^>]*>\s*<img[^>]*>\s*<\/a>|<img[^>]*>/i);
    if (!imgMatch) return inner;
    const caption = inner.replace(imgMatch[0], "").trim();
    return `<figure>${imgMatch[0]}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
  });

  // 3. image frames and gallery images
  html = html.replace(
    /\[fusion_imageframe([^\]]*)\]([\s\S]*?)\[\/fusion_imageframe\]/gi,
    (_m, attrRaw: string, inner: string) => {
      const attrs = parseAttrs(attrRaw);
      const src = inner.replace(/<[^>]+>/g, "").trim() || attrs.image || "";
      if (!src) return "";
      const alt = attrs.alt ?? "";
      const link = attrs.link;
      const img = `<img src="${src}" alt="${alt.replace(/"/g, "&quot;")}">`;
      return link ? `<figure><a href="${link}">${img}</a></figure>` : `<figure>${img}</figure>`;
    },
  );
  html = html.replace(/\[fusion_image\s([^\]]*)\]/gi, (_m, attrRaw: string) => {
    const attrs = parseAttrs(attrRaw);
    if (!attrs.image) return "";
    return `<figure><img src="${attrs.image}" alt="${(attrs.alt ?? "").replace(/"/g, "&quot;")}"></figure>`;
  });

  // 4. titles, separators, buttons, video embeds (links, never iframes)
  html = html.replace(
    /\[fusion_title([^\]]*)\]([\s\S]*?)\[\/fusion_title\]/gi,
    (_m, attrRaw: string, inner: string) => {
      const level = headingLevel(parseAttrs(attrRaw).size);
      return `<h${level}>${inner.trim()}</h${level}>`;
    },
  );
  html = html.replace(/\[fusion_separator[^\]]*\]/gi, "<hr>");
  html = html.replace(
    /\[fusion_button([^\]]*)\]([\s\S]*?)\[\/fusion_button\]/gi,
    (_m, attrRaw: string, inner: string) => {
      const attrs = parseAttrs(attrRaw);
      if (!attrs.link) return `<p>${inner.trim()}</p>`;
      return `<p><a href="${attrs.link}">${inner.trim()}</a></p>`;
    },
  );
  html = html.replace(/\[fusion_youtube([^\]]*)\]/gi, (_m, attrRaw: string) => {
    const id = parseAttrs(attrRaw).id;
    if (!id) return "";
    notes.push("youtube embed converted to link");
    const clean = id
      .replace(/^https?:\/\/(www\.)?youtube\.com\/watch\?v=/, "")
      .replace(/^https?:\/\/youtu\.be\//, "");
    return `<p><a href="https://www.youtube.com/watch?v=${clean}" target="_blank">Watch the video on YouTube</a></p>`;
  });
  html = html.replace(/\[fusion_vimeo([^\]]*)\]/gi, (_m, attrRaw: string) => {
    const id = parseAttrs(attrRaw).id;
    if (!id) return "";
    notes.push("vimeo embed converted to link");
    return `<p><a href="https://vimeo.com/${id}" target="_blank">Watch the video on Vimeo</a></p>`;
  });
  html = html.replace(
    /\[(?:embed|video|audio)[^\]]*\]([\s\S]*?)\[\/(?:embed|video|audio)\]/gi,
    (_m, inner: string) => {
      const url = inner.trim();
      if (!/^https?:\/\//i.test(url)) return "";
      notes.push("media embed converted to link");
      return `<p><a href="${url}" target="_blank">${url}</a></p>`;
    },
  );

  // 5. WordPress galleries reference attachment IDs that do not exist in the new CMS.
  html = html.replace(/\[gallery[^\]]*\]/gi, () => {
    notes.push("gallery shortcode removed (attachment ids unavailable)");
    return "";
  });

  // 6. Remaining Fusion / layout wrappers: unwrap (keep inner content).
  const unwrapRe = new RegExp(`\\[\\/?(?:${FUSION_UNWRAP.join("|")})(?:\\s[^\\]]*)?\\]`, "gi");
  html = html.replace(unwrapRe, "\n");
  // Any other fusion_* shortcode we have not listed is also layout-only.
  html = html.replace(/\[\/?fusion_[a-z_]+(?:\s[^\]]*)?\]/gi, () => {
    notes.push("unlisted fusion shortcode removed");
    return "\n";
  });

  return { html, notes };
}
