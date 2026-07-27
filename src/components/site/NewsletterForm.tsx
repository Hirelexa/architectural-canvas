import { useState } from "react";
import { Reveal } from "./Reveal";
import { createTripInquiry } from "@/lib/api/client";

export function NewsletterForm() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    destination: "",
    groupSize: "",
    inquiryType: "",
    message: "",
    subscribeNewsletter: "true",
    language: "English",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      destination: form.destination.trim(),
      groupSize: form.groupSize ? Number(form.groupSize) : undefined,
      inquiryType: form.inquiryType || "Newsletter Subscription",
      message: form.message.trim() || "Newsletter subscription request.",
      language: form.language,
      subscribeNewsletter: form.subscribeNewsletter === "true",
    };

    try {
      await createTripInquiry(payload);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {success ? (
        <Reveal className="text-center p-8 md:p-12 border-2 border-ink bg-paper animate-in fade-in duration-300">
          <span className="text-5xl mb-4 block">✉️</span>
          <h2 className="text-2xl font-bold uppercase text-ink">Thank you for subscribing!</h2>
          <p className="mt-4 text-graphite leading-relaxed">
            We have received your subscription request. You are now signed up to receive our newsletter and updates.
          </p>
        </Reveal>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 border-2 border-red-500 bg-red-50 text-red-700 text-sm font-bold uppercase tracking-wider">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
                First name *
              </label>
              <input
                type="text"
                required
                disabled={loading}
                value={form.firstName}
                onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
                Last name *
              </label>
              <input
                type="text"
                required
                disabled={loading}
                value={form.lastName}
                onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              Email *
            </label>
            <input
              type="email"
              required
              disabled={loading}
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              Phone
            </label>
            <input
              type="tel"
              disabled={loading}
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              Destination *
            </label>
            <input
              type="text"
              required
              disabled={loading}
              value={form.destination}
              onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
              placeholder="e.g. Barcelona, Copenhagen, Tokyo"
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              Group size *
            </label>
            <input
              type="number"
              required
              min={1}
              disabled={loading}
              value={form.groupSize}
              onChange={(e) => setForm((p) => ({ ...p, groupSize: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              Inquiry type *
            </label>
            <select
              required
              disabled={loading}
              value={form.inquiryType}
              onChange={(e) => setForm((p) => ({ ...p, inquiryType: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none cursor-pointer"
            >
              <option value="">Choose one option</option>
              <option value="Newsletter Subscription">Newsletter Subscription</option>
              <option value="Tour Package">Tour Package</option>
              <option value="Tailor Made Tour">Tailor Made Tour</option>
              <option value="Architecture Workshop">Architecture Workshop</option>
              <option value="Architecture Talk">Architecture Talk</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              Message
            </label>
            <textarea
              disabled={loading}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none h-32 resize-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
                Newsletter *
              </label>
              <select
                required
                disabled={loading}
                value={form.subscribeNewsletter}
                onChange={(e) => setForm((p) => ({ ...p, subscribeNewsletter: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none cursor-pointer"
              >
                <option value="true">Yes, I want to subscribe</option>
                <option value="false">No</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
                Language *
              </label>
              <select
                required
                disabled={loading}
                value={form.language}
                onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-2xl bg-coral text-white font-bold uppercase tracking-wider text-xs md:text-sm px-6 py-3.5 shadow-[3px_3px_0_0_rgba(0,0,0,0.15)] border-2 border-ink hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? "Sending..." : "Send Subscription"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
