/**
 * Backend origins. Kept in a dependency-free module so both the browser client
 * (src/lib/api/client.ts) and the server functions (src/server/*.fn.ts) can
 * import them without circular imports.
 */
export const BACKEND_URL: string = import.meta.env.VITE_BACKEND_URL ?? "";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ??
  import.meta.env.VITE_TOURS_API_BASE_URL ??
  (BACKEND_URL ? `${BACKEND_URL}/tours/api` : "");

// Tours are authored in we_travel_service (via the ops "Create Trip" flow) and served
// from its own public read API, separate from the rest of the content in tours_service.
export const WE_TRAVEL_API_BASE_URL: string =
  import.meta.env.VITE_WE_TRAVEL_API_URL ??
  (import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/public`
    : BACKEND_URL
      ? `${BACKEND_URL}/we-travel/api/v1/public`
      : "http://localhost:8000/we-travel/api/v1/public");

export const WE_TRAVEL_ADMIN_API_BASE_URL: string =
  import.meta.env.VITE_WE_TRAVEL_ADMIN_API_URL ??
  import.meta.env.VITE_API_BASE_URL ??
  (BACKEND_URL ? `${BACKEND_URL}/we-travel/api/v1` : "http://localhost:8000/we-travel/api/v1");

export const TRIP_API_BASE_URL: string =
  import.meta.env.VITE_TRIP_API_BASE_URL ??
  (BACKEND_URL ? `${BACKEND_URL}/api/v1/trip` : "http://localhost:8000/api/v1/trip");
