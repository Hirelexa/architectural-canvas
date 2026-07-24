// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Pinned to 5174 (tours site). artchitectours-grid-journey (trips) uses 5173 and
  // A-T-T (admin) uses 5175 — see ATAT_backend .env CORS_ORIGINS for the allow-list.
  // strictPort: true so a stray process on 5174 fails loudly instead of silently
  // drifting to another port that the backend's CORS then blocks.
  vite: {
    server: { port: 5174, strictPort: true },
  },
});
