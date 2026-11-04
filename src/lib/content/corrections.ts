/**
 * Reviewed editorial corrections applied to migrated catalogue text (SEO-19).
 *
 * Each entry fixes an evident copy error found by the SEO audit and verified
 * against the live API data on 2026-11-03. The corrections are minimal, keep the
 * original meaning and are logged so the content owners can confirm or revert
 * them (see docs/SEO-AUDIT-IMPLEMENTATION.md). Nothing here invents new copy.
 */

export interface TextCorrection {
  slug: string;
  find: RegExp;
  replace: string;
  reason: string;
}

export const DESTINATION_TEXT_CORRECTIONS: TextCorrection[] = [
  {
    slug: "amsterdam",
    find: /urban planning and architecture in Barcelona/i,
    replace: "urban planning and architecture in Amsterdam",
    reason: "Copy inherited from the Barcelona listing referred to the wrong city (audit §3.2).",
  },
  {
    slug: "copenhagen-2",
    find: /^TOURS IN COPENHAGEN\s+World Capital of Architecture 2023-?\s*UIA-?\s*UNESCO\s*/i,
    replace:
      "TOURS IN COPENHAGEN Copenhagen was UNESCO–UIA World Capital of Architecture in 2023. ",
    reason:
      "The 2023 UIA World Capital of Architecture programme is a past milestone, not a current offer (audit §3.2).",
  },
  {
    slug: "copenhagen-2",
    find: /port['’]sactivity/i,
    replace: "port’s activity",
    reason: "Typo introduced by the import (missing space).",
  },
];

export function applyTextCorrections(
  slug: string,
  text: string,
  corrections: TextCorrection[] = DESTINATION_TEXT_CORRECTIONS,
): { text: string; applied: string[] } {
  const applied: string[] = [];
  let result = text;
  for (const correction of corrections) {
    if (correction.slug !== slug) continue;
    if (correction.find.test(result)) {
      result = result.replace(correction.find, correction.replace);
      applied.push(correction.reason);
    }
  }
  return { text: result, applied };
}
