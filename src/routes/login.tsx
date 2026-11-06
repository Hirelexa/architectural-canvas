import { useState } from "react";
import { buildHead } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CTAButton } from "@/components/site/ui";
import { login } from "@/lib/auth";

type LoginSearch = { redirect?: string };

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  // Account pages are never indexable (SEO-09 sitemap/robots exclude them too).
  head: () =>
    buildHead({ title: "Log in — Artchitectours", rawTitle: true, path: "/login", noindex: true }),
  component: LoginPage,
});

const fieldClass =
  "w-full border-2 border-ink bg-paper px-4 py-3 text-sm rounded-lg outline-none focus:ring-2 focus:ring-coral/40";
const labelClass = "block text-xs uppercase tracking-[0.15em] text-graphite mb-2";

function LoginPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    try {
      await login({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      navigate({ to: redirect || "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout breadcrumbs={[{ label: "Log in" }]} backFallback="/">
      <PageTitle eyebrow="Account" title="Log in" />
      <div className="max-w-md mx-auto px-6 py-12">
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div>
            <label className={labelClass}>Email *</label>
            <input
              required
              type="email"
              name="email"
              className={fieldClass}
              disabled={submitting}
            />
          </div>
          <div>
            <label className={labelClass}>Password *</label>
            <input
              required
              type="password"
              name="password"
              className={fieldClass}
              disabled={submitting}
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 border-2 border-red-600 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <CTAButton type="submit" disabled={submitting} className="w-full">
            {submitting ? "Logging in..." : "Log in"}
          </CTAButton>
        </form>

        <p className="mt-6 text-xs uppercase tracking-[0.1em] text-graphite">
          New here?{" "}
          <Link
            to="/register"
            search={{ redirect }}
            className="text-ink font-bold hover:text-coral transition-colors"
          >
            Create an account
          </Link>
        </p>
      </div>
    </Layout>
  );
}
