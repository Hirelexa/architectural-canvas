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
          <h2 className="text-2xl font-bold uppercase text-ink">{t("form.status.news_success")}</h2>
          <p className="mt-4 text-graphite leading-relaxed">
            {t("form.status.news_success_details")}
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
                {t("form.label.firstName")} *
              </label>
              <input
                suppressHydrationWarning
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
                {t("form.label.lastName")} *
              </label>
              <input
                suppressHydrationWarning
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
              {t("form.label.email")} *
            </label>
            <input
              suppressHydrationWarning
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
              {t("form.label.phone")}
            </label>
            <input
              suppressHydrationWarning
              type="tel"
              disabled={loading}
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              {t("form.label.destination")} *
            </label>
            <input
              suppressHydrationWarning
              type="text"
              required
              disabled={loading}
              value={form.destination}
              onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
              placeholder={t("form.placeholder.destination_eg")}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              {t("form.label.groupSize")} *
            </label>
            <input
              suppressHydrationWarning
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
              {t("form.label.inquiryType")} *
            </label>
            <select
              suppressHydrationWarning
              required
              disabled={loading}
              value={form.inquiryType}
              onChange={(e) => setForm((p) => ({ ...p, inquiryType: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none cursor-pointer text-ink font-mono"
            >
              <option value="" className="bg-paper text-ink font-mono">
                {t("form.placeholder.inquiry_choose")}
              </option>
              <option value="Newsletter Subscription" className="bg-paper text-ink font-mono">
                {t("form.label.inquiry_news")}
              </option>
              <option value="Tour Package" className="bg-paper text-ink font-mono">
                {t("form.label.inquiry_package")}
              </option>
              <option value="Tailor Made Tour" className="bg-paper text-ink font-mono">
                {t("form.label.inquiry_tailor")}
              </option>
              <option value="Architecture Workshop" className="bg-paper text-ink font-mono">
                {t("form.label.inquiry_workshop")}
              </option>
              <option value="Architecture Talk" className="bg-paper text-ink font-mono">
                {t("form.label.inquiry_talk")}
              </option>
              <option value="Other" className="bg-paper text-ink font-mono">
                {t("form.label.inquiry_other")}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
              {t("form.label.message")}
            </label>
            <textarea
              suppressHydrationWarning
              disabled={loading}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none h-32 resize-none focus:bg-neutral-50 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
                {t("form.label.newsletter")} *
              </label>
              <select
                suppressHydrationWarning
                required
                disabled={loading}
                value={form.subscribeNewsletter}
                onChange={(e) => setForm((p) => ({ ...p, subscribeNewsletter: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none cursor-pointer text-ink font-mono"
              >
                <option value="true" className="bg-paper text-ink font-mono">
                  {t("form.label.subscribe_newsletter")}
                </option>
                <option value="false" className="bg-paper text-ink font-mono">
                  {t("form.label.no")}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink mb-2">
                {t("form.label.language")} *
              </label>
              <select
                suppressHydrationWarning
                required
                disabled={loading}
                value={form.language}
                onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-ink bg-paper text-ink font-mono text-sm outline-none cursor-pointer text-ink font-mono"
              >
                <option value="English" className="bg-paper text-ink font-mono">
                  English
                </option>
                <option value="Spanish" className="bg-paper text-ink font-mono">
                  Spanish
                </option>
                <option value="French" className="bg-paper text-ink font-mono">
                  French
                </option>
                <option value="Catalan" className="bg-paper text-ink font-mono">
                  Catalan
                </option>
                <option value="Other" className="bg-paper text-ink font-mono">
                  {t("form.label.inquiry_other")}
                </option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              suppressHydrationWarning
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-2xl bg-coral text-white font-bold uppercase tracking-wider text-xs md:text-sm px-6 py-3.5 shadow-[3px_3px_0_0_rgba(0,0,0,0.15)] border-2 border-ink hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? t("form.status.submitting") : t("form.label.send_subscription")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
