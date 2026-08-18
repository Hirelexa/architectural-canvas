import { useState, useEffect } from "react";
import { CTAButton } from "./ui";
import { useCreateInquiry, useCmsForm } from "@/hooks/use-api";
import { ApiError, createTripInquiry } from "@/lib/api/client";
import type { FormType, InquiryCreate } from "@/lib/api/types";
import { useLanguage } from "../../lib/i18n";

interface Field {
  name: string;
  label: string;
  type?: string;
  textarea?: boolean;
  select?: boolean;
  options?: { value: string; label: string }[];
  required?: boolean;
  full?: boolean;
  placeholder?: string;
  /** Backend InquiryCreate key this field maps to, if it differs from `name`. */
  apiField?: string;
  /** Use `label` verbatim instead of the `form.label.<name>` i18n key — set for
   * fields sourced from the admin-configurable CMS form builder, which have no
   * i18n translations. */
  literalLabel?: boolean;
}

interface ContactFormProps {
  title?: string;
  fields?: Field[];
  submitLabel?: string;
  formType: FormType;
  source?: string;
  defaultValues?: Record<string, string>;
}

const DEFAULT_FIELDS: Field[] = [
  { name: "name", label: "Name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "city", label: "City" },
  { name: "message", label: "Message", textarea: true, full: true, required: true },
];

type Status = "idle" | "submitting" | "success" | "error";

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
  const { mutate } = useCreateInquiry();
  const { t } = useLanguage();

  // Admin-configurable field list (Content > Forms in the admin portal). When
  // present, it fully replaces the hardcoded `fields` prop — add/edit/delete/
  // reorder in admin reflects here immediately, with no code change needed.
  const cmsFormQuery = useCmsForm(formType);
  const cmsFields: Field[] | null = cmsFormQuery.data?.fields.length
    ? cmsFormQuery.data.fields.map((f) => ({
        name: f.name,
        label: f.label,
        literalLabel: true,
        required: f.required,
        type: ["text", "email", "tel", "number"].includes(f.field_type) ? f.field_type : undefined,
        textarea: f.field_type === "textarea",
        select: f.field_type === "select" || f.field_type === "checkbox",
        options:
          f.field_type === "checkbox"
            ? [{ value: "true", label: "Yes" }, { value: "false", label: "No" }]
            : f.options?.map((o) => ({ value: o, label: o })),
      }))
    : null;

  // Inject preferred language selector dropdown dynamically if not present
  const resolvedFields = [...(cmsFields ?? fields)];
  if (!resolvedFields.some((f) => f.name === "language")) {
    const msgIdx = resolvedFields.findIndex((f) => f.textarea);
    const langField: Field = {
      name: "language",
      label: t("form.label.language"),
      select: true,
      required: true,
      options: [
        { value: "English", label: "English" },
        { value: "Spanish", label: "Spanish" },
        { value: "French", label: "French" },
        { value: "Portuguese", label: "Portuguese" },
        { value: "Catalan", label: "Catalan" },
      ],
    };
    if (msgIdx !== -1) {
      resolvedFields.splice(msgIdx, 0, langField);
    } else {
      resolvedFields.push(langField);
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const values: Record<string, string> = { formType, source: source ?? formType };
    for (const f of resolvedFields) {
      const value = (data.get(f.name) as string | null)?.trim();
      if (!value) continue;
      const key = f.apiField ?? f.name;
      values[key] = value;
    }

    setStatus("submitting");
    setErrorMessage(null);

    const isTripInquiry = !!(values.firstName || values.lastName || values.subscribeNewsletter);

    if (isTripInquiry) {
      let mappedInquiryType = "Other";
      if (formType === "contact") {
        mappedInquiryType = values.inquiryType || "Other";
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

      // Collect all extra fields to append to the message
      const extraFields: string[] = [];
      if (values.packageType) {
        extraFields.push(`Package: ${values.packageType}`);
      }
      if (values.date) {
        extraFields.push(`Preferred date/dates: ${values.date}`);
      }
      if (values.duration) {
        extraFields.push(`Duration: ${values.duration}`);
      }
      if (values.interests) {
        extraFields.push(`Interests: ${values.interests}`);
      }
      if (values.country) {
        extraFields.push(`Country: ${values.country}`);
      }
      if (values.favorite_destinations) {
        extraFields.push(`Favorite Destinations: ${values.favorite_destinations}`);
      }

      let finalMessage = values.message ?? "";
      if (extraFields.length > 0) {
        const header = `--- Inquiry Details ---\n${extraFields.join("\n")}\n----------------------`;
        finalMessage = finalMessage ? `${header}\n\nMessage:\n${finalMessage}` : header;
      }

      const tripPayload = {
        firstName: values.firstName ?? "",
        lastName: values.lastName ?? "",
        email: values.email ?? "",
        phone: values.phone ?? "",
        destination: values.destination ?? values.city ?? "",
        groupSize: values.groupSize ? Number(values.groupSize) : undefined,
        inquiryType: mappedInquiryType,
        message: finalMessage,
        language: values.language || "English",
        subscribeNewsletter: formType === "newsletter" || values.subscribeNewsletter === "true",
      };

      createTripInquiry(tripPayload)
        .then(() => {
          setStatus("success");
          setToast({
            type: "success",
            message: "Request sent",
          });
          form.reset();
        })
        .catch((err) => {
          setStatus("error");
          let msg = "Something went wrong. Please try again.";
          if (err instanceof ApiError) {
            if (err.status === 429) {
              msg = "Too many requests. Please try again in a minute.";
            } else if (err.status === 400 && err.fields) {
              msg = Object.values(err.fields).join(" ");
            } else {
              msg = err.message || "Something went wrong. Please try again.";
            }
          } else if (err instanceof Error) {
            msg = err.message;
          }
          setErrorMessage(msg);
          setToast({
            type: "error",
            message: msg,
          });
        });
    } else {
      const payload = values as unknown as InquiryCreate;
      mutate(payload, {
        onSuccess: () => {
          setStatus("success");
          setToast({
            type: "success",
            message: "Request sent",
          });
          form.reset();
        },
        onError: (err) => {
          setStatus("error");
          let msg = "Something went wrong. Please try again.";
          if (err instanceof ApiError) {
            if (err.status === 429) {
              msg = "Too many requests. Please try again in a minute.";
            } else if (err.status === 400 && err.fields) {
              msg = Object.values(err.fields).join(" ");
            } else {
              msg = err.message || "Something went wrong. Please try again.";
            }
          }
          setErrorMessage(msg);
          setToast({
            type: "error",
            message: msg,
          });
        },
      });
    }
  };

  const submitting = status === "submitting";

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="border-2 border-ink bg-paper transition-opacity"
        aria-busy={submitting}
      >
        <h2 className="bg-ink text-paper px-5 py-3 uppercase font-bold text-sm tracking-wider">
          · {title}
        </h2>
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-0 transition-opacity duration-300 ${submitting ? "opacity-50" : ""}`}
        >
          {resolvedFields.map((f) => (
            <label
              key={f.name}
              className={`group flex flex-col border-2 border-ink -m-[1px] p-4 transition-colors focus-within:bg-neutral-500/10 ${f.full ? "md:col-span-2" : ""}`}
            >
              <span className="text-[12px] md:text-[13px] uppercase tracking-[0.2em] text-graphite mb-2 transition-colors group-focus-within:text-coral">
                {f.literalLabel ? f.label : t("form.label." + f.name)}
                {f.required ? " *" : ""}
              </span>
              {f.textarea ? (
                <textarea
                  suppressHydrationWarning
                  name={f.name}
                  required={f.required}
                  disabled={submitting}
                  defaultValue={defaultValues?.[f.name]}
                  rows={5}
                  className="bg-transparent focus:outline-none font-mono text-sm md:text-base resize-none disabled:cursor-not-allowed invalid:text-coral"
                />
              ) : f.select ? (
                <div className="relative w-full flex items-center mt-1">
                  <select
                    suppressHydrationWarning
                    name={f.name}
                    required={f.required}
                    disabled={submitting}
                    defaultValue={
                      defaultValues?.[f.name] ??
                      (f.placeholder ? "" : (f.options?.[0]?.value ?? ""))
                    }
                    className="bg-transparent focus:outline-none font-mono text-sm md:text-base disabled:cursor-not-allowed border-none outline-none appearance-none cursor-pointer w-full pr-8"
                    style={{
                      color: "inherit",
                      backgroundColor: "transparent",
                      padding: 0,
                    }}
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
                        className="bg-paper text-ink font-mono text-sm md:text-base"
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-0 pointer-events-none text-graphite flex items-center pr-1">
                    <svg
                      className="h-3 w-3 fill-current"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              ) : (
                <input
                  suppressHydrationWarning
                  type={f.type ?? "text"}
                  name={f.name}
                  required={f.required}
                  disabled={submitting}
                  defaultValue={defaultValues?.[f.apiField ?? f.name] ?? defaultValues?.[f.name]}
                  className="bg-transparent focus:outline-none font-mono text-sm md:text-base disabled:cursor-not-allowed invalid:text-coral"
                />
              )}
            </label>
          ))}
        </div>
        <div className="border-t-2 border-ink p-4 flex items-center justify-between gap-4 flex-wrap min-h-[68px]">
          <p
            className={`text-sm uppercase tracking-wider transition-colors ${
              status === "success"
                ? "text-coral font-bold"
                : status === "error"
                  ? "text-coral"
                  : "text-graphite"
            }`}
            role="status"
            aria-live="polite"
          >
            {status === "success"
              ? "· " + t("form.status.success")
              : status === "submitting"
                ? "· " + t("form.status.submitting")
                : status === "error"
                  ? `· ${errorMessage ?? "Something went wrong. Please try again."}`
                  : "· " + t("form.status.reply_time")}
          </p>
          <CTAButton type="submit" disabled={submitting} className="min-w-[168px] justify-center">
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Sending…
              </span>
            ) : (
              submitLabel
            )}
          </CTAButton>
        </div>
      </form>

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
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
        animation: "toast-in 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      }}
      className={`fixed top-24 right-6 z-[9999] flex items-start gap-4 bg-white border border-neutral-100 p-4 rounded-xl min-w-[320px] max-w-[420px] border-l-[6px] ${
        isSuccess ? "border-l-green-500" : "border-l-[#ff5353]"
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

      {/* Icon */}
      <div className="flex-shrink-0 mt-0.5">
        {isSuccess ? (
          <div className="h-6 w-6 rounded-full bg-green-500 text-white flex items-center justify-center font-bold text-sm">
            ✓
          </div>
        ) : (
          <div className="h-6 w-6 rounded-full bg-[#ff5353] text-white flex items-center justify-center font-bold text-xs">
            !
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-grow pr-2">
        <h4 className="text-[13px] font-extrabold uppercase tracking-wider text-neutral-800">
          {isSuccess ? "SUCCESS" : "ERROR"}
        </h4>
        <p className="text-[12px] text-neutral-500 mt-1 leading-normal font-medium">{message}</p>
      </div>

      {/* Close button */}
      <button
        suppressHydrationWarning
        onClick={onClose}
        className="flex-shrink-0 text-neutral-400 hover:text-neutral-700 transition-colors font-light text-base leading-none -mt-0.5"
        aria-label="Close"
      >
        ✕
      </button>
    </div>
  );
}
