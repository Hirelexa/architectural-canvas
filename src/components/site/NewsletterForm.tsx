import { useState } from "react";
import { Reveal } from "./Reveal";
import { createTripInquiry } from "@/lib/api/client";
import { useLanguage } from "../../lib/i18n";

export function NewsletterForm() {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    destination: "",
    groupSize: "",
    interests: "",
    language: "English",
    country: "",
    favorite_destinations: "",
    message: "",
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
      destination: form.destination.trim() || undefined,
      groupSize: form.groupSize ? Number(form.groupSize) : undefined,
      interests: form.interests.trim() || undefined,
      language: form.language,
      country: form.country.trim() || undefined,
      favorite_destinations: form.favorite_destinations.trim() || undefined,
      inquiryType: "Newsletter Subscription",
      message: form.message.trim() || "Newsletter subscription request.",
      subscribeNewsletter: true,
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
    <div className="max-w-2xl mx-auto font-mono">
      {success ? (
        <Reveal className="text-center p-8 md:p-12 border-2 border-ink bg-paper animate-in fade-in duration-300">
          <span className="text-5xl mb-4 block">✉️</span>
          <h2 className="text-2xl font-bold uppercase text-ink">
            {t("form.status.news_success", "Subscription Success")}
          </h2>
          <p className="mt-4 text-graphite leading-relaxed">
            {t(
              "form.status.news_success_details",
              "Thank you for subscribing to our newsletter! We will keep you updated.",
            )}
          </p>
        </Reveal>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 border-2 border-red-500 bg-red-50 text-red-700 text-sm font-bold uppercase tracking-wider">
              {error}
            </div>
          )}

          {/* Table-like Grid Block */}
          <div className="border-2 border-ink bg-paper flex flex-col -space-y-[2px]">
            {/* Header black bar */}
            <div className="h-10 bg-ink w-full" />

            {/* Row 1: Name, Last name */}
            <div className="flex -space-x-[2px] w-full">
              <div className="flex-1 border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={form.firstName}
                  onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
                />
              </div>
              <div className="flex-1 border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Last name *
                </label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={form.lastName}
                  onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
                />
              </div>
            </div>

            {/* Row 2: Email, Phone */}
            <div className="flex -space-x-[2px] w-full">
              <div className="flex-1 border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  disabled={loading}
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
                />
              </div>
              <div className="flex-1 border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  disabled={loading}
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
                />
              </div>
            </div>

            {/* Row 3: Destination, Group size */}
            <div className="flex -space-x-[2px] w-full">
              <div className="flex-1 border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Destination *
                </label>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={form.destination}
                  onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
                />
              </div>
              <div className="flex-1 border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Group size *
                </label>
                <input
                  type="number"
                  required
                  disabled={loading}
                  value={form.groupSize}
                  onChange={(e) => setForm((p) => ({ ...p, groupSize: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
                />
              </div>
            </div>

            {/* Row 4: Interests */}
            <div className="border-2 border-ink p-4 flex flex-col w-full">
              <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                Interests
              </label>
              <span className="text-[10px] md:text-[11px] text-graphite/50 italic mb-2 block -mt-1">
                Tours, trips, events, blog posts, etc.
              </span>
              <input
                type="text"
                disabled={loading}
                value={form.interests}
                onChange={(e) => setForm((p) => ({ ...p, interests: e.target.value }))}
                className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
              />
            </div>

            {/* Row 5: Language, Your country */}
            <div className="flex -space-x-[2px] w-full">
              <div className="flex-1 border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Language *
                </label>
                <select
                  disabled={loading}
                  value={form.language}
                  onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0 cursor-pointer"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="Catalan">Catalan</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="flex-grow border-2 border-ink p-4 flex flex-col min-w-0">
                <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                  Your country
                </label>
                <input
                  type="text"
                  disabled={loading}
                  value={form.country}
                  onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                  className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
                />
              </div>
            </div>

            {/* Row 6: Favorite destinations */}
            <div className="border-2 border-ink p-4 flex flex-col w-full">
              <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                Favorite destinations
              </label>
              <input
                type="text"
                disabled={loading}
                value={form.favorite_destinations}
                onChange={(e) => setForm((p) => ({ ...p, favorite_destinations: e.target.value }))}
                className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0"
              />
            </div>

            {/* Row 7: Message */}
            <div className="border-2 border-ink p-4 flex flex-col w-full">
              <label className="block text-[12px] md:text-[13px] font-bold uppercase tracking-wider text-graphite/60 mb-1">
                Message
              </label>
              <textarea
                disabled={loading}
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                rows={4}
                className="w-full bg-transparent text-ink font-mono text-sm md:text-base outline-none border-none p-0 focus:ring-0 resize-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center bg-coral text-white font-mono font-bold text-xs uppercase tracking-wider py-2 px-6 rounded-[8px] hover:scale-105 transition-all shadow-md border-2 border-ink cursor-pointer"
            >
              {loading
                ? t("form.status.submitting", "Submitting…")
                : t("form.label.send_subscription", "Send Subscription")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
