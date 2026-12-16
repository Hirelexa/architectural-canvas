// Single import point for TanStack Start server functions. The static (Plesk) build
// (`npm run build:static`) aliases this module to ./clientServerFn so the same
// handlers run in the browser; every other build re-exports the real thing.
export { createServerFn } from "@tanstack/react-start";
