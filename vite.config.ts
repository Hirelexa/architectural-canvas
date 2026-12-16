// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { loadEnv } from "vite";
import { defineConfig, type LovableViteTanstackOptions } from "@lovable.dev/vite-tanstack-config";
import { IMAGE_WIDTHS, imageHosts } from "./src/lib/image-hosts";

// Vercel Image Optimization (SEO-12). With VITE_IMAGE_OPTIMIZER=vercel the site requests
// `/_vercel/image?url=…&w=…&q=…` for catalogue/legacy photos and Vercel resizes them at the
// edge — no backend deployment needed. The host allow-list is shared with src/lib/images.ts
// (a host missing here would make those requests fail with 400). Other Nitro presets ignore it.
// Client feedback 23/11 §2.2: on Vercel builds the optimizer is on ONLY while
// VITE_IMAGE_OPTIMIZER is UNSET in the Vercel project — photos are then served as
// right-sized, high-quality (q=85) responsive variants of the ORIGINAL files. Any
// value set there wins: "false" (the old .env.example value) switches it off on the
// live site. Local and non-Vercel builds are unaffected (unset = off, src/lib/images.ts).
if (process.env.VERCEL && process.env.VITE_IMAGE_OPTIMIZER === undefined) {
  process.env.VITE_IMAGE_OPTIMIZER = "vercel";
}
// `npm run build:static` (vite build --mode static): a plain static SPA for hosts without Node
// (e.g. Plesk UAT). No SSR/Nitro; server functions run in the browser. See scripts/postbuild-static.mjs.
const STATIC_BUILD = process.argv.includes("static") && process.argv.includes("--mode");
const buildEnv = loadEnv(STATIC_BUILD ? "static" : "production", process.cwd(), "VITE_");
const vercelImageFormats: Array<"image/avif" | "image/webp"> = ["image/avif", "image/webp"];
const vercelImages = {
  sizes: [...IMAGE_WIDTHS],
  domains: [] as string[],
  remotePatterns: imageHosts(buildEnv.VITE_BACKEND_URL).map((hostname) => ({ hostname })),
  formats: vercelImageFormats,
  minimumCacheTTL: 60 * 60 * 24 * 7, // upload filenames are immutable; 7 days
};
// The wrapper spreads this object into nitro() unchanged but only types its own keys
// (preset/output/cloudflare), hence the cast. Verified: `.vercel/output/config.json` carries `images`.
const nitroOptions = {
  vercel: { config: { images: vercelImages } },
} as unknown as LovableViteTanstackOptions["nitro"];

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(STATIC_BUILD ? { spa: { enabled: true } } : {}),
  },
  nitro: STATIC_BUILD ? false : nitroOptions,
  // Pinned to 5174 (tours site). artchitectours-grid-journey (trips) uses 5173 and
  // A-T-T (admin) uses 5175 — see ATAT_backend .env CORS_ORIGINS for the allow-list.
  // strictPort: true so a stray process on 5174 fails loudly instead of silently
  // drifting to another port that the backend's CORS then blocks.
  vite: {
    server: { port: 5174, strictPort: true },
    resolve: STATIC_BUILD
      ? { alias: [{ find: /^@\/lib\/serverFn$/, replacement: path.resolve("src/lib/clientServerFn.ts") }] }
      : undefined,
  },
});
