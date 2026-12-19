import { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  Phone,
  Mail,
  User,
  Globe,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ChevronDown,
  RotateCcw,
  Check,
  X,
} from "lucide-react";
import { CTAButton } from "./ui";
import { CountrySelect } from "./CountrySelect";
import { LANGUAGE_OPTIONS, languageOptionLabel } from "@/lib/language-options";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Recaptcha, RECAPTCHA_SITE_KEY, type RecaptchaHandle } from "./Recaptcha";
import { Honeypot, useBotTrap } from "./BotTrap";
import { useCreateInquiry, useCmsForm, useDestinations } from "@/hooks/use-api";
import { ApiError, createTripInquiry } from "@/lib/api/client";
import type { FormType, InquiryCreate } from "@/lib/api/types";
import { useLanguage } from "../../lib/i18n";
import { track } from "@/lib/analytics";
import { COUNTRIES } from "@/lib/country-data";

export interface Field {
  name: string;
  label: string;
  type?: string;
  textarea?: boolean;
  select?: boolean;
  options?: { value: string; label: string }[];
  required?: boolean;
  full?: boolean;
  placeholder?: string;
  apiField?: string;
  literalLabel?: boolean;
}

export interface ContactFormProps {
  title?: string;
  fields?: Field[];
  submitLabel?: string;
  formType: FormType;
  source?: string;
  defaultValues?: Record<string, string>;
}

const DEFAULT_FIELDS: Field[] = [
  { name: "firstName", label: "First name", required: true },
  { name: "lastName", label: "Last name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "groupSize", label: "Group size", type: "number", required: true },
  { name: "date", label: "Preferred date", type: "date" },
  { name: "message", label: "Message", textarea: true, full: true, required: true },
];

// Keys this form sends in its own payload fields; any other (admin-added)
// field is sent in `fields` (client feedback 26/11, contact data).
const KNOWN_FORM_KEYS = new Set([
  "formType", "source", "firstName", "lastName", "name", "email", "phone", "country", "city",
  "destination", "date", "groupSize", "packageType", "duration", "interests", "message",
  "language", "subscribeNewsletter", "inquiryType",
]);

type Status = "idle" | "submitting" | "success" | "error";

interface SubmittedInquirySummary {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city?: string;
  date?: string;
  groupSize?: string;
  inquiryType?: string;
  message: string;
  language: string;
  subscribeNewsletter: boolean;
}

export function ContactForm({
  title = "Tell us your architectural tour idea",
  fields = DEFAULT_FIELDS,
  submitLabel = "Send message",
  formType,
  source,
  defaultValues,
}: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [submittedData, setSubmittedData] = useState<SubmittedInquirySummary | null>(null);

  const { mutate } = useCreateInquiry();
  const { t, language } = useLanguage();

  // Client feedback 23/11 §4.1: no country is preselected — the field starts
  // empty with a placeholder. A country passed in by the page (e.g. a prefilled
  // link) is only used when it is a real country of the list.
  const initialCountry = defaultValues?.country
    ? COUNTRIES.find((c) => c.name === defaultValues.country)
    : undefined;
  const [selectedCountry, setSelectedCountry] = useState<string>(initialCountry?.name ?? "");
  const [phoneCountryCode, setPhoneCountryCode] = useState<string>(initialCountry?.code ?? "");
  const [phoneDialCode, setPhoneDialCode] = useState<string>(initialCountry?.dial ?? "");
  // §4.2: the city the visitor wants to visit (prefilled from city/tour pages).
  const [city, setCity] = useState<string>(defaultValues?.city ?? "");
  const cityOptionsQuery = useDestinations({ destination_type: "tours", limit: 500 });
  const cityOptions = Array.from(
    new Set((cityOptionsQuery.data?.data ?? []).map((d) => d.name).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b));
  const [phoneExplicitlyChanged, setPhoneExplicitlyChanged] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string>(
    (defaultValues?.phone || "").replace(/^\+\d+\s*/, ""),
  );

  const initialDate = defaultValues?.date ? new Date(defaultValues.date) : undefined;
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    initialDate && !isNaN(initialDate.getTime()) ? initialDate : undefined,
  );
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const [consentChecked, setConsentChecked] = useState(false);
  const [newsletterChecked, setNewsletterChecked] = useState(
    defaultValues?.subscribeNewsletter === "true" || formType === "newsletter",
  );
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<RecaptchaHandle>(null);
  const botTrap = useBotTrap();
  const formStartedRef = useRef(false);

  // SEO-21: form_start once per form instance, on the first interaction.
  const handleFormInteraction = () => {
    if (formStartedRef.current) return;
    formStartedRef.current = true;
    track("form_start", { form: formType });
  };

  // No language-based default country any more (§4.1).

  // Admin-configurable field list
  const cmsFormQuery = useCmsForm(formType);
  const cmsFields: Field[] | null = cmsFormQuery.data?.fields.length
    ? cmsFormQuery.data.fields.map((f) => ({
        name: f.name,
        label: f.label,
        literalLabel: true,
        required: f.required,
        type: ["text", "email", "tel", "number", "date"].includes(f.field_type)
          ? f.field_type
          : undefined,
        textarea: f.field_type === "textarea",
        select: f.field_type === "select" || f.field_type === "checkbox",
        options:
          f.field_type === "checkbox"
            ? [
                { value: "true", label: "Yes" },
                { value: "false", label: "No" },
              ]
            : f.options?.map((o) => ({ value: o, label: o })),
      }))
    : null;

  // Resolve active fields
  const baseFields = cmsFields ?? fields;
  // §4.4: language names are FIXED values — never machine translated (the CMS
  // options used to come back as "PUERTO" / "GATO" in Spanish). The stored
  // value is the English language name; the label is the language's own
  // name in the visitor's language.
  const langField: Field = {
    name: "language",
    label: t("form.label.language", "Preferred Language"),
    select: true,
    required: true,
    options: LANGUAGE_OPTIONS.map((o) => ({
      value: o.value,
      label: languageOptionLabel(o, language),
    })),
  };
  const resolvedFields = baseFields
    // the City field (§4.2) replaces any "destination"/"city" text field
    .filter((f) => f.name !== "destination" && f.name !== "city")
    .map((f) => (f.name === "language" ? { ...langField, required: f.required } : f));
  if (!resolvedFields.some((f) => f.name === "language")) {
    const msgIdx = resolvedFields.findIndex((f) => f.textarea);
    if (msgIdx !== -1) resolvedFields.splice(msgIdx, 0, langField);
    else resolvedFields.push(langField);
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (!consentChecked) {
      setErrorMessage(
        t(
          "form.label.consent_required",
          "Please accept the legal notice and privacy policy to submit.",
        ),
      );
      track("form_error", { form: formType, reason: "consent_missing" });
      return;
    }

    if (RECAPTCHA_SITE_KEY && !recaptchaToken) {
      setErrorMessage(
        t("form.label.recaptcha_required", "Please complete the reCAPTCHA verification."),
      );
      track("form_error", { form: formType, reason: "recaptcha_missing" });
      return;
    }

    const data = new FormData(form);
    const values: Record<string, string> = { formType, source: source ?? formType };

    for (const f of resolvedFields) {
      const val = (data.get(f.name) as string | null)?.trim();
      if (val) {
        const key = f.apiField ?? f.name;
        values[key] = val;
      }
    }

    // Country (database country format: English name) and City (§4.1 / §4.2).
    values.country = selectedCountry;
    if (city.trim()) values.city = city.trim();

    // Combine phone with dial code if phone entered
    if (phoneNumber.trim()) {
      values.phone = `${phoneDialCode ? `${phoneDialCode} ` : ""}${phoneNumber.trim()}`;
    }

    // Serialize calendar picker date if picked
    if (selectedDate) {
      values.date = format(selectedDate, "yyyy-MM-dd");
    }

    setStatus("submitting");
    setErrorMessage(null);

    // Mapped inquiry type
    let mappedInquiryType = "Tour Package";
    if (formType === "contact") {
      mappedInquiryType = values.inquiryType || "Contact Inquiry";
    } else if (formType === "tour-package") {
      mappedInquiryType = "Tour Package";
    } else if (formType === "tailor-made") {
      mappedInquiryType = "Tailor Made Tour";
    } else if (formType === "workshop") {
      mappedInquiryType = "Architecture Workshop";
    } else if (formType === "talk") {
      mappedInquiryType = "Architecture Talk";
    } else if (formType === "newsletter") {
      mappedInquiryType = "Newsletter Subscription";
    }

    // Enforce 20-day advance booking notice if date is provided
    if (values.date) {
      const chosen = new Date(values.date);
      const minDate = new Date();
      minDate.setHours(0, 0, 0, 0);
      minDate.setDate(minDate.getDate() + 20);
      if (chosen < minDate) {
        setErrorMessage(
          t(
            "form.error.date_advance",
            "Bookings and tour requests must be made at least 20 days in advance.",
          ),
        );
        setStatus("error");
        return;
      }
    }

    // Collect extra fields to embed into message
    const extraNotes: string[] = [];
    if (values.country) extraNotes.push(`Country: ${values.country}`);
    if (values.city) extraNotes.push(`City: ${values.city}`);
    if (values.date) extraNotes.push(`Preferred Date: ${values.date}`);
    if (values.packageType) extraNotes.push(`Package / Option: ${values.packageType}`);
    if (values.duration) extraNotes.push(`Duration: ${values.duration}`);
    if (values.interests) extraNotes.push(`Interests: ${values.interests}`);
    if (values.groupSize) extraNotes.push(`Group Size: ${values.groupSize}`);
    if (values.language) extraNotes.push(`Preferred Language: ${values.language}`);

    // Admin-added CMS fields (client feedback 26/11): listed in the message for
    // humans and sent as a structured `fields` object, which the backend saves
    // on the inquiry and on the contact through the contact field dictionary.
    const customFields: Record<string, string> = {};
    for (const f of resolvedFields) {
      const key = f.apiField ?? f.name;
      if (KNOWN_FORM_KEYS.has(key) || !values[key]) continue;
      customFields[key] = values[key];
      extraNotes.push(`${f.label}: ${values[key]}`);
    }
    const fieldsPayload = Object.keys(customFields).length ? customFields : undefined;

    let finalMessage = values.message ?? "";
    if (extraNotes.length > 0) {
      const header = `--- Tour & Request Details ---\n${extraNotes.join("\n")}\n------------------------------`;
      finalMessage = finalMessage ? `${header}\n\nClient Note:\n${finalMessage}` : header;
    }

    const firstName = values.firstName || (values.name ? values.name.split(" ")[0] : "Traveler");
    const lastName =
      values.lastName || (values.name ? values.name.split(" ").slice(1).join(" ") : "");

    const summary: SubmittedInquirySummary = {
      firstName,
      lastName,
      email: values.email || "",
      phone: values.phone || "",
      country: selectedCountry,
      city: values.city,
      date: values.date,
      groupSize: values.groupSize,
      inquiryType: mappedInquiryType,
      message: values.message || "",
      language: values.language || "English",
      subscribeNewsletter: newsletterChecked || values.subscribeNewsletter === "true",
    };

    // §4: every value goes to its own column of trip.inquiries (see
    // backend trip-service InquiryCreateSchema) — nothing only inside the message.
    const groupSizeNumber = values.groupSize ? parseInt(values.groupSize, 10) : NaN;
    const tripPayload = {
      firstName,
      lastName,
      email: values.email || "",
      phone: values.phone || "",
      country: selectedCountry || undefined,
      city: values.city || undefined,
      destination: values.city || undefined,
      groupSize: Number.isFinite(groupSizeNumber) ? groupSizeNumber : undefined,
      inquiryType: mappedInquiryType,
      message: finalMessage,
      language: values.language || "English",
      subscribeNewsletter: summary.subscribeNewsletter,
      preferredDate: values.date || undefined,
      packageType: values.packageType || undefined,
      duration: values.duration || undefined,
      interests: values.interests || undefined,
      source: `Tours Website · ${formType}`,
      recaptchaToken: recaptchaToken || undefined,
      ...botTrap.payload(),
      fields: fieldsPayload,
      // Form fields 01/12: the required privacy checkbox is stored with its time.
      privacyConsent: consentChecked || undefined,
    };

    try {
      await createTripInquiry(tripPayload);
      setSubmittedData(summary);
      setStatus("success");
      // Lead counted only after the server accepted the enquiry (SEO-21).
      track("generate_lead", {
        form: formType,
        inquiry_type: mappedInquiryType,
        newsletter_opt_in: summary.subscribeNewsletter,
      });
      setToast({
        type: "success",
        message: t("form.status.success_title", "Enquiry Sent Successfully"),
      });
      form.reset();
      recaptchaRef.current?.reset();
    } catch (err: any) {
      // Fallback try legacy endpoint
      try {
        const legacyPayload: InquiryCreate = {
          // tours.inquiries only accepts these five form types (DB CHECK);
          // event / newsletter enquiries are stored as "contact" there.
          formType: (["contact", "tour-package", "tailor-made", "talk", "workshop"] as string[]).includes(formType)
            ? formType
            : ("contact" as FormType),
          name: `${firstName} ${lastName}`.trim(),
          email: values.email || "",
          city: values.city || "",
          country: selectedCountry,
          destination: values.city || "",
          phone: values.phone,
          date: values.date,
          packageType: values.packageType,
          groupSize: values.groupSize,
          duration: values.duration,
          interests: values.interests,
          message: finalMessage,
          language: values.language,
          subscribeNewsletter: summary.subscribeNewsletter,
          recaptchaToken: recaptchaToken || undefined,
          ...botTrap.payload(),
          fields: fieldsPayload,
          privacyConsent: consentChecked || undefined,
        };
        await new Promise((resolve, reject) => {
          mutate(legacyPayload, {
            onSuccess: resolve,
            onError: reject,
          });
        });
        setSubmittedData(summary);
        setStatus("success");
        track("generate_lead", {
          form: formType,
          inquiry_type: mappedInquiryType,
          newsletter_opt_in: summary.subscribeNewsletter,
          endpoint: "legacy",
        });
        setToast({
          type: "success",
          message: t("form.status.success_title", "Enquiry Sent Successfully"),
        });
        form.reset();
        recaptchaRef.current?.reset();
      } catch (legacyErr: any) {
        setStatus("error");
        track("form_error", {
          form: formType,
          reason: err instanceof ApiError ? `http_${err.status}` : "network",
        });
        let msg = "Something went wrong. Please try again.";
        if (err instanceof ApiError) {
          if (err.status === 429) {
            msg = "Too many requests. Please try again in a minute.";
          } else if (err.status === 400 && err.fields) {
            msg = Object.values(err.fields).join(" ");
          } else {
            msg = err.message || msg;
          }
        } else if (err instanceof Error) {
          msg = err.message;
        }
        setErrorMessage(msg);
        setToast({ type: "error", message: msg });
        recaptchaRef.current?.reset();
      }
    }
  };

  const handleResetForm = () => {
    setStatus("idle");
    setSubmittedData(null);
    setErrorMessage(null);
    setConsentChecked(false);
    setSelectedDate(undefined);
    setRecaptchaToken(null);
    recaptchaRef.current?.reset();
    botTrap.restart();
  };

  const submitting = status === "submitting";

  return (
    <>
      <div className="w-full bg-paper border-2 border-ink shadow-sm overflow-hidden font-mono">
        {/* Header Ribbon */}
        <div className="bg-ink text-paper px-6 py-4 flex items-center justify-between border-b-2 border-ink">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2.5 h-2.5 bg-coral rounded-full animate-pulse" />
            <h2 className="uppercase font-bold text-sm md:text-base tracking-widest">· {title}</h2>
          </div>
          <span className="text-[10px] md:text-xs uppercase tracking-widest text-paper/70 hidden sm:inline">
            {t("form.official_enquiry", "Artchitectours Official Enquiry")}
          </span>
        </div>

        {status === "success" && submittedData ? (
          /* SUCCESS VIEW & CONFIRMATION SUMMARY */
          <div className="p-8 md:p-12 space-y-8 animate-in fade-in duration-300">
            <div className="text-center max-w-xl mx-auto space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500 shadow-md">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-ink uppercase tracking-wider">
                {t("form.status.success_title", "Enquiry Sent Successfully")}
              </h3>
              <p className="text-sm md:text-base text-graphite leading-relaxed">
                {t(
                  "form.status.success_email_sent",
                  "A confirmation email with a copy of your enquiry has been sent to",
                )}{" "}
                <span className="font-bold text-ink underline">{submittedData.email}</span>.
              </p>
              <p className="text-xs md:text-sm text-graphite/80 bg-neutral-100 border border-ink/20 p-4 rounded leading-relaxed">
                <Clock className="w-4 h-4 inline-block mr-1.5 -mt-0.5 text-coral" />
                {t(
                  "form.status.reply_time_detailed",
                  "Our architect-guide team is currently reviewing your request and will follow up with a personalized proposal within 24 to 48 hours.",
                )}
              </p>
            </div>

            {/* Structured Enquiry Copy Summary Card */}
            <div className="max-w-2xl mx-auto border-2 border-ink bg-paper p-6 md:p-8 space-y-5 rounded shadow-sm">
              <div className="flex items-center justify-between border-b-2 border-ink pb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-graphite">
                  · {t("form.summary.title", "Summary of your enquiry")}
                </span>
                <span className="text-[11px] uppercase tracking-wider bg-ink text-paper px-2.5 py-0.5 font-bold">
                  {submittedData.inquiryType}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs md:text-sm">
                <div>
                  <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                    {t("form.summary.contact_name", "Contact Name")}
                  </span>
                  <span className="font-bold text-ink">
                    {submittedData.firstName} {submittedData.lastName}
                  </span>
                </div>
                <div>
                  <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                    {t("form.summary.email", "Email Address")}
                  </span>
                  <span className="font-bold text-ink">{submittedData.email}</span>
                </div>
                {submittedData.phone && (
                  <div>
                    <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                      {t("form.summary.phone", "Telephone")}
                    </span>
                    <span className="font-bold text-ink">{submittedData.phone}</span>
                  </div>
                )}
                <div>
                  <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                    {t("form.summary.country", "Selected Country")}
                  </span>
                  <span className="font-bold text-ink flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-coral" />
                    {submittedData.country}
                  </span>
                </div>
                {submittedData.date && (
                  <div>
                    <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                      {t("form.summary.date", "Preferred Date")}
                    </span>
                    <span className="font-bold text-ink">{submittedData.date}</span>
                  </div>
                )}
                {submittedData.groupSize && (
                  <div>
                    <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                      {t("form.summary.group_size", "Group Size")}
                    </span>
                    <span className="font-bold text-ink">
                      {submittedData.groupSize} {t("form.summary.travelers", "travelers")}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                    {t("form.summary.language", "Language Preference")}
                  </span>
                  <span className="font-bold text-ink">{submittedData.language}</span>
                </div>
                <div>
                  <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold">
                    {t("form.summary.newsletter", "Newsletter Subscription")}
                  </span>
                  <span className="font-bold text-ink">
                    {submittedData.subscribeNewsletter
                      ? t("form.summary.subscribed", "Subscribed")
                      : t("common.no", "No")}
                  </span>
                </div>
              </div>

              {submittedData.message && (
                <div className="border-t border-ink/20 pt-4">
                  <span className="text-graphite block uppercase text-[10px] tracking-wider font-semibold mb-1">
                    {t("form.summary.message", "Enquiry Details & Message")}
                  </span>
                  <p className="text-xs md:text-sm text-ink whitespace-pre-line bg-neutral-50 p-3 border border-ink/20 rounded">
                    {submittedData.message}
                  </p>
                </div>
              )}
            </div>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={handleResetForm}
                className="inline-flex items-center gap-2 px-6 py-3 border-2 border-ink bg-paper hover:bg-ink hover:text-paper font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
                {t("form.status.send_another", "Send another enquiry")}
              </button>
            </div>
          </div>
        ) : (
          /* FORM VIEW */
          <form
            onSubmit={handleSubmit}
            onFocusCapture={handleFormInteraction}
            className="p-6 md:p-10 space-y-8"
            aria-busy={submitting}
            noValidate={false}
          >
            {errorMessage && (
              <div
                className="p-4 border-2 border-red-500 bg-red-50 text-red-700 text-xs md:text-sm font-bold uppercase tracking-wider flex items-center gap-3 rounded animate-in fade-in"
                role="alert"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* SECTION 1: Personal & Contact Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-ink/30 pb-2">
                <User className="w-4 h-4 text-coral" />
                <span className="text-xs uppercase font-extrabold tracking-widest text-ink">
                  {t("form.section.contact_info", "1. Contact Information")}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* First name */}
                <label className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.firstName", "Nombre")} *
                  </span>
                  <div className="relative">
                    <input
                      required
                      type="text"
                      name="firstName"
                      disabled={submitting}
                      defaultValue={defaultValues?.firstName}
                      placeholder="e.g. Maria / David"
                      className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                    />
                  </div>
                </label>

                {/* Last name */}
                <label className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.lastName", "Apellidos")} *
                  </span>
                  <div className="relative">
                    <input
                      required
                      type="text"
                      name="lastName"
                      disabled={submitting}
                      defaultValue={defaultValues?.lastName}
                      placeholder="e.g. Garcia / Rossi"
                      className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                    />
                  </div>
                </label>

                {/* Email address */}
                <label className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.email", "Correo electrónico")} *
                  </span>
                  <div className="relative flex items-center">
                    <input
                      required
                      type="email"
                      name="email"
                      disabled={submitting}
                      defaultValue={defaultValues?.email}
                      placeholder="name@company.com"
                      className="w-full border-2 border-ink/70 bg-paper pl-3.5 pr-9 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                    />
                    <Mail className="w-4 h-4 text-graphite/60 absolute right-3 pointer-events-none" />
                  </div>
                </label>

                {/* International Phone with Country-Code Selector Covering All Countries */}
                <div className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.phone", "Teléfono")}
                  </span>
                  <div className="flex border-2 border-ink/70 bg-paper focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/20 transition-colors">
                    {/* Country calling code — flag images, no default (§4.1) */}
                    <div className="relative border-r-2 border-ink/40 w-[118px] shrink-0 bg-neutral-50 flex items-center">
                      <CountrySelect
                        variant="dial"
                        value={phoneCountryCode}
                        onChange={(c) => {
                          setPhoneExplicitlyChanged(true);
                          setPhoneCountryCode(c?.code ?? "");
                          setPhoneDialCode(c?.dial ?? "");
                        }}
                        disabled={submitting}
                        ariaLabel={t("form.label.phone_country", "Country calling code")}
                      />
                    </div>

                    {/* National phone number input */}
                    <div className="relative flex-1 flex items-center">
                      <input
                        type="tel"
                        name="phoneNumberInput"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        disabled={submitting}
                        placeholder="612 345 678"
                        className="w-full bg-transparent pl-3 pr-8 py-2.5 text-sm outline-none font-mono"
                      />
                      <Phone className="w-3.5 h-3.5 text-graphite/50 absolute right-2.5 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: Tour & Preferences */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-ink/30 pb-2">
                <Globe className="w-4 h-4 text-coral" />
                <span className="text-xs uppercase font-extrabold tracking-widest text-ink">
                  {t("form.section.tour_details", "2. Your Tour Details & Preferences")}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Country — no default, flags (§4.1) */}
                <div className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.country_select", "Country")} *
                  </span>
                  <div className="relative flex items-center border-2 border-ink/70 bg-paper focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/20 transition-colors">
                    <CountrySelect
                      name="country"
                      required
                      allowOther
                      value={selectedCountry}
                      onChange={(c, value) => {
                        setSelectedCountry(value);
                        if (c && !phoneExplicitlyChanged) {
                          setPhoneDialCode(c.dial);
                          setPhoneCountryCode(c.code);
                        }
                      }}
                      disabled={submitting}
                      ariaLabel={t("form.label.country_select", "Country")}
                    />
                  </div>
                </div>

                {/* City the visitor wants to visit (§4.2) */}
                <label className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.city", "City")}
                  </span>
                  <input
                    type="text"
                    name="city"
                    list="contact-city-options"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={submitting}
                    autoComplete="off"
                    placeholder={t("form.placeholder.city", "Which city would you like to visit?")}
                    className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                  />
                  <datalist id="contact-city-options">
                    {cityOptions.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                </label>

                {/* Group size */}
                <label className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.groupSize", "Tamaño del grupo")} *
                  </span>
                  <div className="relative">
                    <input
                      required
                      type="number"
                      min={1}
                      max={500}
                      name="groupSize"
                      disabled={submitting}
                      defaultValue={defaultValues?.groupSize || "1"}
                      placeholder="e.g. 1, 4, 15"
                      className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                    />
                  </div>
                </label>

                {/* Date with Interactive Calendar Picker */}
                <div className="flex flex-col gap-1.5 group">
                  <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                    {t("form.label.date", "Fecha preferida")}
                  </span>
                  <input
                    type="hidden"
                    name="date"
                    value={selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""}
                  />
                  <div className="flex items-center gap-1.5">
                    <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          disabled={submitting}
                          className="flex-1 flex items-center justify-between border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm text-left font-mono outline-none hover:border-ink focus:border-ink focus:ring-2 focus:ring-ink/20 transition-colors cursor-pointer"
                        >
                          <span className={selectedDate ? "text-ink font-bold" : "text-graphite"}>
                            {selectedDate
                              ? format(selectedDate, "PPP")
                              : t("form.label.select_date", "Seleccionar fecha...")}
                          </span>
                          <CalendarIcon className="w-4 h-4 text-coral ml-2 shrink-0" />
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto p-0 border-2 border-ink bg-paper shadow-xl z-[9999]"
                        align="start"
                      >
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(d) => {
                            setSelectedDate(d);
                            setIsCalendarOpen(false);
                          }}
                          disabled={(date) => {
                            const minDate = new Date();
                            minDate.setHours(0, 0, 0, 0);
                            minDate.setDate(minDate.getDate() + 20);
                            return date < minDate;
                          }}
                          initialFocus
                          className="p-3 font-mono"
                        />
                      </PopoverContent>
                    </Popover>

                    {selectedDate && (
                      <button
                        type="button"
                        onClick={() => setSelectedDate(undefined)}
                        title={t("form.label.clear_date", "Borrar fecha")}
                        className="border-2 border-ink/60 bg-paper hover:bg-ink hover:text-paper px-2.5 py-2.5 text-xs font-bold uppercase transition-colors shrink-0 cursor-pointer"
                      >
                        <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Remaining specific fields (packageType, duration, inquiryType, language) */}
                {resolvedFields
                  .filter(
                    (f) =>
                      ![
                        "firstName",
                        "lastName",
                        "name",
                        "email",
                        "phone",
                        "destination",
                        "city",
                        "country",
                        "groupSize",
                        "date",
                        "message",
                        "subscribeNewsletter",
                      ].includes(f.name),
                  )
                  .map((f) => (
                    <label
                      key={f.name}
                      className={`flex flex-col gap-1.5 group ${f.full ? "md:col-span-2" : ""}`}
                    >
                      <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                        {f.literalLabel ? f.label : t("form.label." + f.name, f.label)}
                        {f.required ? " *" : ""}
                      </span>
                      {f.select ? (
                        <div className="relative flex items-center border-2 border-ink/70 bg-paper focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/20 transition-colors">
                          <select
                            name={f.name}
                            required={f.required}
                            disabled={submitting}
                            defaultValue={
                              defaultValues?.[f.name] ??
                              (f.placeholder ? "" : (f.options?.[0]?.value ?? ""))
                            }
                            className="w-full bg-transparent pl-3 pr-8 py-2.5 text-sm font-mono outline-none appearance-none cursor-pointer"
                          >
                            {f.placeholder && (
                              <option value="" disabled hidden>
                                {f.placeholder}
                              </option>
                            )}
                            {f.options?.map((opt) => (
                              <option
                                key={opt.value}
                                value={opt.value}
                                className="font-mono text-sm"
                              >
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-graphite/70 absolute right-2.5 pointer-events-none" />
                        </div>
                      ) : (
                        <input
                          type={f.type ?? "text"}
                          name={f.name}
                          required={f.required}
                          disabled={submitting}
                          defaultValue={defaultValues?.[f.name]}
                          placeholder={f.placeholder}
                          className="w-full border-2 border-ink/70 bg-paper px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed"
                        />
                      )}
                    </label>
                  ))}
              </div>
            </div>

            {/* SECTION 3: Message & Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-ink/30 pb-2">
                <span className="text-xs uppercase font-extrabold tracking-widest text-ink">
                  {t("form.section.message", "3. Your Message & Requirements")}
                </span>
              </div>

              <label className="flex flex-col gap-1.5 group">
                <span className="text-[11px] md:text-xs uppercase tracking-wider font-bold text-graphite group-focus-within:text-ink">
                  {t("form.label.message", "Tu idea de tour de arquitectura y mensaje")}
                </span>
                <textarea
                  name="message"
                  rows={4}
                  disabled={submitting}
                  defaultValue={defaultValues?.message}
                  placeholder={t(
                    "form.placeholder.message_requirements",
                    "Tell us about your group, architectural interests, preferred timings or requirements...",
                  )}
                  className="w-full border-2 border-ink/70 bg-paper p-3.5 text-sm font-mono outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/20 resize-y min-h-[100px]"
                />
              </label>
            </div>

            {/* SECTION 4: Newsletter & Legal Consent */}
            <div className="space-y-4 pt-2 border-t-2 border-ink/30">
              {/* Newsletter Subscription Checkbox */}
              <label className="flex items-start gap-3 p-3 bg-neutral-50 border border-ink/30 hover:border-ink transition-colors cursor-pointer select-none rounded">
                <input
                  type="checkbox"
                  name="subscribeNewsletter"
                  value="true"
                  checked={newsletterChecked}
                  onChange={(e) => setNewsletterChecked(e.target.checked)}
                  disabled={submitting}
                  className="mt-0.5 w-4 h-4 accent-coral rounded cursor-pointer"
                />
                <span className="text-xs text-graphite leading-relaxed">
                  <strong className="text-ink font-bold uppercase tracking-wider block text-[11px]">
                    {t("form.label.newsletter", "Newsletter")}
                  </strong>
                  {t(
                    "form.label.subscribe_newsletter",
                    "Yes, I would like to receive the Artchitectours newsletter with news, articles, and upcoming architecture travel updates.",
                  )}
                </span>
              </label>

              {/* GDPR Legal Consent Checkbox */}
              <label className="flex items-start gap-3 p-3.5 bg-paper border-2 border-ink hover:border-coral transition-colors cursor-pointer select-none rounded">
                <input
                  required
                  type="checkbox"
                  name="consent"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  disabled={submitting}
                  className="mt-0.5 w-4 h-4 accent-ink rounded cursor-pointer"
                />
                <span className="text-xs text-ink leading-relaxed font-mono">
                  {t("form.label.consent_prefix", "He leído y acepto el")}{" "}
                  <Link
                    to="/legal-note"
                    target="_blank"
                    className="font-bold underline text-coral-ink hover:text-ink transition-colors inline-flex items-center gap-0.5"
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

              {/* GDPR Disclaimer text */}
              <div className="text-[10px] md:text-[11px] text-graphite leading-relaxed font-mono bg-neutral-100 p-3 border border-ink/20 rounded">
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
              {/* Google reCAPTCHA v2 Widget (only when VITE_RECAPTCHA_SITE_KEY is set) */}
              <div className="py-2 flex flex-col items-start gap-1">
                <Recaptcha
                  lang={language}
                  onChange={(token) => setRecaptchaToken(token)}
                  ref={recaptchaRef}
                />
              </div>
            </div>

            {/* FORM FOOTER & SUBMIT BUTTON */}
            <div className="pt-4 border-t-2 border-ink flex items-center justify-between gap-4 flex-wrap">
              <p
                className={`text-xs uppercase tracking-wider transition-colors ${
                  status === "error" ? "text-coral font-bold" : "text-graphite font-medium"
                }`}
                role="status"
              >
                {status === "submitting"
                  ? "· " + t("form.status.submitting", "Enviando tu mensaje...")
                  : status === "error"
                    ? `· ${errorMessage ?? "Error sending enquiry."}`
                    : "· " +
                      t("form.status.reply_time", "Respondemos en un plazo de 24 a 48 horas.")}
              </p>

              <CTAButton
                type="submit"
                disabled={submitting}
                className="min-w-[200px] justify-center py-3.5 font-bold uppercase tracking-widest text-sm shadow-md"
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    Sending…
                  </span>
                ) : (
                  submitLabel
                )}
              </CTAButton>
            </div>
          </form>
        )}
      </div>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </>
  );
}

interface ToastProps {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}

function Toast({ type, message, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";

  return (
    <div
      style={{
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.12)",
        animation: "toast-in 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      }}
      className={`fixed top-24 right-6 z-[9999] flex items-start gap-4 bg-white border border-neutral-200 p-4 rounded-xl min-w-[320px] max-w-[420px] border-l-[6px] ${
        isSuccess ? "border-l-emerald-500" : "border-l-red-500"
      }`}
      role="alert"
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes toast-in {
          from { transform: translateY(-12px) scale(0.97); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
      `,
        }}
      />

      <div className="flex-shrink-0 mt-0.5">
        {isSuccess ? (
          <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm">
            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          </div>
        ) : (
          <div className="h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center font-bold text-xs">
            !
          </div>
        )}
      </div>

      <div className="flex-grow pr-2">
        <h4 className="text-[13px] font-extrabold uppercase tracking-wider text-neutral-800">
          {isSuccess ? "SUCCESS" : "ERROR"}
        </h4>
        <p className="text-[12px] text-neutral-600 mt-1 leading-normal font-medium">{message}</p>
      </div>

      <button
        suppressHydrationWarning
        onClick={onClose}
        className="flex-shrink-0 text-neutral-400 hover:text-neutral-700 transition-colors font-light text-base leading-none -mt-0.5 cursor-pointer"
        aria-label="Close"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
