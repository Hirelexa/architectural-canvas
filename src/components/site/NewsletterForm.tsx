import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  Globe,
  Phone,
  Mail,
  User,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
} from "lucide-react";
import { createTripInquiry } from "@/lib/api/client";
import { track } from "@/lib/analytics";
import { useLanguage } from "../../lib/i18n";
import { Recaptcha, RECAPTCHA_SITE_KEY, type RecaptchaHandle } from "./Recaptcha";
import { Honeypot, useBotTrap } from "./BotTrap";
import { COUNTRIES, getLocalizedCountryName, getDefaultCountry } from "@/lib/country-data";
import { CountryFlag } from "./CountryFlag";

export function NewsletterForm() {
  const { t, language } = useLanguage();
  const defaultCountry = getDefaultCountry(language);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    destination: defaultCountry.name,
    groupSize: "1",
    interests: "",
    language: "English",
    country: defaultCountry.name,
    favorite_destinations: "",
    message: "",
  });

  const [phoneCountryCode, setPhoneCountryCode] = useState<string>(defaultCountry.code);
  const [phoneDialCode, setPhoneDialCode] = useState<string>(defaultCountry.dial);
  const [phoneExplicitlyChanged, setPhoneExplicitlyChanged] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<RecaptchaHandle>(null);
  const botTrap = useBotTrap();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const def = getDefaultCountry(language);
    setForm((p) => ({
      ...p,
      destination: p.destination || def.name,
      country: p.country || def.name,
    }));
    if (!phoneExplicitlyChanged) {
      setPhoneDialCode(def.dial);
      setPhoneCountryCode(def.code);
    }
  }, [language, phoneExplicitlyChanged]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!consentChecked) {
      setError(
        t(
          "form.label.consent_required",
          "Please accept the legal notice and privacy policy to submit.",
        ),
      );
      return;
    }

    if (RECAPTCHA_SITE_KEY && !recaptchaToken) {
      setError(t("form.label.recaptcha_required", "Please complete the reCAPTCHA verification."));
      return;
    }

    setLoading(true);
    setError(null);

    const fullPhone = phoneNumber.trim() ? `${phoneDialCode} ${phoneNumber.trim()}` : "";

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: fullPhone,
      destination: form.destination.trim() || undefined,
      country: form.country.trim() || form.destination.trim() || undefined,
      groupSize: form.groupSize ? Number(form.groupSize) : undefined,
      interests: form.interests.trim() || undefined,
      language: form.language,
      favorite_destinations: form.favorite_destinations.trim() || undefined,
      inquiryType: "Newsletter Subscription",
      message: form.message.trim() || "Newsletter subscription request.",
      subscribeNewsletter: true,
      recaptchaToken: recaptchaToken || undefined,
      ...botTrap.payload(),
    };

    try {
      await createTripInquiry(payload);
      setSuccess(true);
      // Counted only after the server accepted the subscription (SEO-21).
      track("generate_lead", { form: "newsletter", inquiry_type: "Newsletter Subscription" });
      recaptchaRef.current?.reset();
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
      track("form_error", { form: "newsletter", reason: "submit_failed" });
      recaptchaRef.current?.reset();
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSuccess(false);
    setError(null);
    setConsentChecked(false);
    setRecaptchaToken(null);
    setPhoneNumber("");
    recaptchaRef.current?.reset();
    botTrap.restart();
  };

  const sortedCountries = [...COUNTRIES].sort((a, b) =>
    getLocalizedCountryName(a, language).localeCompare(getLocalizedCountryName(b, language)),
  );

  return (
    <div className="max-w-3xl mx-auto font-mono">
      {success ? (
        <div className="text-center p-8 md:p-12 border-2 border-ink bg-paper animate-in fade-in duration-300 space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500 shadow-md">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-bold uppercase text-ink">
            {t("form.status.success_title", "Subscription Success")}
          </h2>
          <p className="text-sm md:text-base text-graphite leading-relaxed max-w-lg mx-auto">
            {t("form.status.success_email_sent", "A confirmation email has been sent to")}{" "}
            <span className="font-bold text-ink underline">{form.email}</span>.{" "}
            {t(
              "form.status.news_success_details",
              "Thank you for subscribing to our newsletter! We will keep you updated with our latest architecture tours, trips, and articles.",
            )}
          </p>
          <div className="pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-6 py-2.5 border-2 border-ink bg-paper hover:bg-ink hover:text-paper font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              {t("form.status.send_another", "Send another subscription")}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="border-2 border-ink bg-paper shadow-sm">
          {/* Header black bar */}
          <div className="h-10 bg-ink w-full px-4 flex items-center justify-between text-paper text-xs uppercase font-bold tracking-wider">
            <span>· {t("form.label.inquiry_news", "Newsletter Subscription")}</span>
            <span className="text-[10px] text-paper/70 hidden sm:inline">
              {t("form.community", "Artchitectours Community")}
            </span>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            {error && (
              <div className="p-4 border-2 border-red-500 bg-red-50 text-red-700 text-xs md:text-sm font-bold uppercase tracking-wider">
                {error}
              </div>
            )}

            {/* Row 1: Name, Last name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.firstName", "Nombre")} *
                </span>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={form.firstName}
                  onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
                  placeholder="e.g. Maria"
                  className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                />
              </label>

              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.lastName", "Apellidos")} *
                </span>
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={form.lastName}
                  onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
                  placeholder="e.g. Rossi"
                  className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                />
              </label>
            </div>

            {/* Row 2: Email, Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.email", "Correo electrónico")} *
                </span>
                <input
                  type="email"
                  required
                  disabled={loading}
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="name@example.com"
                  className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                />
              </label>

              {/* International Phone with Country-Code Selector Covering All Countries */}
              <div className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.phone", "Teléfono")}
                </span>
                <div className="flex border-2 border-ink/70 bg-paper focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/20 transition-colors">
                  <div className="relative border-r-2 border-ink/40 w-[140px] shrink-0 bg-neutral-50 flex items-center pl-2">
                    <CountryFlag
                      code={phoneCountryCode}
                      name={phoneCountryCode}
                      className="w-5 h-3.5 object-cover rounded-[2px] shadow-xs border border-ink/20 shrink-0"
                    />
                    <select
                      value={phoneCountryCode}
                      onChange={(e) => {
                        setPhoneExplicitlyChanged(true);
                        const code = e.target.value;
                        setPhoneCountryCode(code);
                        const matched = COUNTRIES.find((c) => c.code === code);
                        if (matched) {
                          setPhoneDialCode(matched.dial);
                        }
                      }}
                      disabled={loading}
                      title={t("form.label.phone_country", "Prefijo de pa?s")}
                      className="w-full bg-transparent pl-1.5 pr-6 py-2.5 text-xs font-mono font-bold text-ink outline-none appearance-none cursor-pointer"
                    >
                      {sortedCountries.map((c) => (
                        <option key={c.code} value={c.code} className="font-mono text-xs">
                          {c.dial} ({c.code})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-graphite/70 absolute right-1.5 pointer-events-none" />
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    disabled={loading}
                    placeholder="612 345 678"
                    className="w-full bg-transparent px-3 py-2.5 text-sm outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Country Selector (replacing Destination), Group size */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.country", "País / Destino")} *
                </span>
                <div className="relative flex items-center border-2 border-ink/70 bg-paper focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/20 transition-colors">
                  <select
                    required
                    value={form.destination}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((p) => ({
                        ...p,
                        destination: val,
                        country: val,
                      }));
                      const matched = COUNTRIES.find((c) => c.name === val);
                      if (matched) {
                        setPhoneDialCode(matched.dial);
                        setPhoneCountryCode(matched.code);
                      }
                    }}
                    disabled={loading}
                    className="w-full bg-transparent pl-3 pr-8 py-2.5 text-sm font-mono outline-none appearance-none cursor-pointer"
                  >
                    {sortedCountries.map((c) => (
                      <option key={c.code} value={c.name}>
                        {getLocalizedCountryName(c, language)} ({c.code})
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-graphite/70 absolute right-2.5 pointer-events-none" />
                </div>
              </label>

              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.groupSize", "Tamaño del grupo")} *
                </span>
                <input
                  type="number"
                  min={1}
                  required
                  disabled={loading}
                  value={form.groupSize}
                  onChange={(e) => setForm((p) => ({ ...p, groupSize: e.target.value }))}
                  className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                />
              </label>
            </div>

            {/* Row 4: Interests & Language */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.interests", "Intereses")}
                </span>
                <input
                  type="text"
                  disabled={loading}
                  value={form.interests}
                  onChange={(e) => setForm((p) => ({ ...p, interests: e.target.value }))}
                  placeholder="e.g. Modernism, Urbanism, Contemporary"
                  className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                />
              </label>

              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.language", "Idioma preferido")} *
                </span>
                <div className="relative flex items-center border-2 border-ink/70 bg-paper focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/20 transition-colors">
                  <select
                    disabled={loading}
                    value={form.language}
                    onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
                    className="w-full bg-transparent pl-3 pr-8 py-2.5 text-sm font-mono outline-none appearance-none cursor-pointer"
                  >
                    <option value="English">{t("lang.english", "English")}</option>
                    <option value="Spanish">{t("lang.spanish", "Spanish")}</option>
                    <option value="French">{t("lang.french", "French")}</option>
                    <option value="Portuguese">{t("lang.portuguese", "Portuguese")}</option>
                    <option value="Catalan">{t("lang.catalan", "Catalan")}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-graphite/70 absolute right-2.5 pointer-events-none" />
                </div>
              </label>
            </div>

            {/* Row 5: Message */}
            <label className="flex flex-col gap-1.5 group">
              <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                {t("form.label.message", "Mensaje")}
              </span>
              <textarea
                disabled={loading}
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                rows={3}
                placeholder={t(
                  "form.placeholder.newsletter_notes",
                  "Optional notes or destinations you are most curious about...",
                )}
                className="w-full border-2 border-ink/70 bg-paper p-3 text-sm font-mono outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 resize-y"
              />
            </label>

            {/* GDPR Consent Checkbox & Legal Note */}
            <div className="space-y-3 pt-2 border-t-2 border-ink/20">
              <label className="flex items-start gap-3 p-3 bg-paper border-2 border-ink hover:border-coral transition-colors cursor-pointer select-none rounded">
                <input
                  required
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  disabled={loading}
                  className="mt-0.5 w-4 h-4 accent-ink rounded cursor-pointer"
                />
                <span className="text-xs text-ink leading-relaxed font-mono">
                  {t("form.label.consent_prefix", "He leído y acepto el")}{" "}
                  <Link
                    to="/legal-note"
                    target="_blank"
                    className="font-bold underline text-coral hover:text-ink transition-colors"
                  >
                    {t("form.label.consent_legal_link", "Aviso Legal y Política de Privacidad")}
                  </Link>{" "}
                  {t(
                    "form.label.consent_suffix",
                    "y consiento el tratamiento de mis datos personales para la gestión de mi consulta.",
                  )}{" "}
                  <span className="text-coral font-bold">*</span>
                </span>
              </label>

              <div className="text-[10px] md:text-[11px] text-graphite/80 leading-relaxed font-mono bg-neutral-100 p-3 border border-ink/20 rounded">
                <div className="flex items-center gap-1 font-bold text-ink uppercase tracking-wider mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-coral" />
                  <span>{t("form.privacy_notice", "Privacy Notice")}</span>
                </div>
                {t(
                  "form.legal.disclaimer",
                  "Controller: Artchitectours Travel S.L. · Purpose: To respond to your enquiry and provide requested quotes. · Rights: Access, rectification, erasure and objection via info@artchitectours.com.",
                )}
              </div>

              <Honeypot inputRef={botTrap.ref} />
              {/* reCAPTCHA (only when VITE_RECAPTCHA_SITE_KEY is set) */}
              <div className="py-2 flex flex-col items-start gap-1">
                <Recaptcha
                  lang={language}
                  onChange={(token) => setRecaptchaToken(token)}
                  ref={recaptchaRef}
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t-2 border-ink flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center bg-coral text-white font-mono font-bold text-xs uppercase tracking-wider py-3 px-8 rounded hover:brightness-110 transition-all shadow-md border-2 border-ink cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? t("form.status.submitting", "Submitting…")
                  : t("form.label.send_subscription", "Send Subscription")}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
