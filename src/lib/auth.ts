// Customer registration/login against auth-service (mounted directly at the
// API gateway root — see backend/auth-service/app/main.py). Shared session
// module used by the login/register pages; kept for parity with the trips
// site (artchitectours-grid-journey), which also gates Trip Registration
// (booking) behind this same session.
const AUTH_BASE_URL = import.meta.env.VITE_AUTH_API_BASE_URL ?? "http://localhost:8000";

const STORAGE_KEY = "artchitectours.customer_auth";

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
};

export type CustomerUser = {
  email: string;
  first_name: string;
  last_name: string;
};

type StoredAuth = { tokens: AuthTokens; user: CustomerUser };

function readStorage(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredAuth) : null;
  } catch {
    return null;
  }
}

function writeStorage(value: StoredAuth | null) {
  if (typeof window === "undefined") return;
  if (value) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  else window.localStorage.removeItem(STORAGE_KEY);
}

async function authFetch<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${AUTH_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const detail = err.detail;
    const message = Array.isArray(detail)
      ? detail.map((d: { msg?: string }) => d.msg).join(", ")
      : detail;
    throw new Error(message || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function register(data: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}) {
  await authFetch("/api/v1/auth/register", data);
  // Registration doesn't return tokens — log in immediately after so the
  // customer lands back in a signed-in state without a second form.
  return login({ email: data.email, password: data.password });
}

export async function login(data: { email: string; password: string }): Promise<StoredAuth> {
  const tokens = await authFetch<AuthTokens>("/api/v1/auth/token", data);
  let user: CustomerUser = { email: data.email, first_name: "", last_name: "" };
  try {
    const res = await fetch(`${AUTH_BASE_URL}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (res.ok) {
      const me = await res.json();
      user = { email: me.email, first_name: me.first_name || "", last_name: me.last_name || "" };
    }
  } catch {
    // Non-fatal — the session still works with just the email we already have.
  }
  const stored = { tokens, user };
  writeStorage(stored);
  return stored;
}

export function logout() {
  writeStorage(null);
}

export function getToken(): string | null {
  return readStorage()?.tokens.access_token ?? null;
}

export function getUser(): CustomerUser | null {
  return readStorage()?.user ?? null;
}

export function isLoggedIn(): boolean {
  return !!getToken();
}
