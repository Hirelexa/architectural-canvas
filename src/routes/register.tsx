import { useState } from "react";
import { buildHead } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { PageTitle, CTAButton } from "@/components/site/ui";
import { register } from "@/lib/auth";

type RegisterSearch = { redirect?: string };

export const Route = createFileRoute("/register")({
  validateSearch: (search: Record<string, unknown>): RegisterSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () =>
    buildHead({
      title: "Create an account — Artchitectours",
      rawTitle: true,
      path: "/register",
      noindex: true,
    }),
  component: RegisterPage,
});

const fieldClass =
  "w-full border-2 border-ink bg-paper px-4 py-3 text-sm rounded-lg outline-none focus:ring-2 focus:ring-coral/40";
const labelClass = "block text-xs uppercase tracking-[0.15em] text-graphite mb-2";

// Mirrors auth-service's UserRegisterSchema password rule exactly (min 8
// chars, at least one uppercase, one lowercase, one digit) so the form fails
// fast client-side with the same rule the backend will otherwise 422 on.
function passwordIssue(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters long";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must contain at least one digit";
  return null;
}

function RegisterPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    const issue = passwordIssue(password);
    if (issue) {
      setError(issue);
      return;
    }
    setSubmitting(true);
    try {
      await register({
        email: String(form.get("email") ?? ""),
        password,
        first_name: String(form.get("first_name") ?? ""),
        last_name: String(form.get("last_name") ?? ""),
      });
      navigate({ to: redirect || "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout breadcrumbs={[{ label: "Create an account" }]} backFallback="/">
      <PageTitle
        eyebrow="Trip Registration"
        title="Create an account"
        intro="You'll need an account to register for a trip — it only takes a minute."
      />
      <div className="max-w-md mx-auto px-6 py-12">
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>First name *</label>
              <input
                required
                type="text"
                name="first_name"
                className={fieldClass}
                disabled={submitting}
              />
            </div>
            <div>
              <label className={labelClass}>Last name *</label>
              <input
                required
                type="text"
                name="last_name"
                className={fieldClass}
                disabled={submitting}
              />
            </div>
          </div>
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
              minLength={8}
              className={fieldClass}
              disabled={submitting}
            />
            <p className="mt-1.5 text-[11px] text-graphite">
              At least 8 characters, with an uppercase letter, a lowercase letter, and a digit.
            </p>
          </div>

          {error && (
            <div className="text-sm text-red-600 border-2 border-red-600 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <CTAButton type="submit" disabled={submitting} className="w-full">
            {submitting ? "Creating account..." : "Create account"}
          </CTAButton>
        </form>

        <p className="mt-6 text-xs uppercase tracking-[0.1em] text-graphite">
          Already have an account?{" "}
          <Link
            to="/login"
            search={{ redirect }}
            className="text-ink font-bold hover:text-coral transition-colors"
          >
            Log in
          </Link>
        </p>
      </div>
    </Layout>
  );
}
