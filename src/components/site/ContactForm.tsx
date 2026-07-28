import { useState, useEffect } from "react";
import { CTAButton } from "./ui";
import { useCreateInquiry } from "@/hooks/use-api";
import { ApiError } from "@/lib/api/client";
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
  /** Backend InquiryCreate key this field maps to, if it differs from `name`. */
  apiField?: keyof InquiryCreate;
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

  // Inject preferred language selector dropdown dynamically if not present
  const resolvedFields = [...fields];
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
    const payload = values as unknown as InquiryCreate;

    setStatus("submitting");
    setErrorMessage(null);
    mutate(payload, {
      onSuccess: () => {
        setStatus("success");
        setToast({
          type: "success",
          message: t("form.status.success"),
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
  };

  const submitting = status === "submitting";

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="border-2 border-ink bg-paper transition-opacity"
        aria-busy={submitting}
      >
        <div className="bg-ink text-paper px-5 py-3 uppercase font-bold text-sm tracking-wider">
          · {t("contact.title")}
        </div>
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-0 transition-opacity duration-300 ${submitting ? "opacity-50" : ""}`}
        >
          {resolvedFields.map((f) => (
            <label
              key={f.name}
              className={`group flex flex-col border-2 border-ink -m-[1px] p-4 transition-colors focus-within:bg-neutral-500/10 ${f.full ? "md:col-span-2" : ""}`}
            >
              <span className="text-[10px] uppercase tracking-[0.2em] text-graphite mb-2 transition-colors group-focus-within:text-coral">
                {t("form.label." + f.name)}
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
                  className="bg-transparent focus:outline-none font-mono text-sm resize-none disabled:cursor-not-allowed invalid:text-coral"
                />
              ) : f.select ? (
                <select
                  suppressHydrationWarning
                  name={f.name}
                  required={f.required}
                  disabled={submitting}
                  defaultValue={defaultValues?.[f.name] ?? "English"}
                  className="bg-transparent focus:outline-none font-mono text-sm disabled:cursor-not-allowed border-none outline-none appearance-none cursor-pointer text-ink font-mono"
                  style={{
                    color: "inherit",
                    backgroundColor: "transparent",
                    padding: 0,
                  }}
                >
                  {f.options?.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-paper text-ink font-mono text-sm">
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  suppressHydrationWarning
                  type={f.type ?? "text"}
                  name={f.name}
                  required={f.required}
                  disabled={submitting}
                  defaultValue={defaultValues?.[f.apiField ?? f.name] ?? defaultValues?.[f.name]}
                  className="bg-transparent focus:outline-none font-mono text-sm disabled:cursor-not-allowed invalid:text-coral"
                />
              )}
            </label>
          ))}
        </div>
        <div className="border-t-2 border-ink p-4 flex items-center justify-between gap-4 flex-wrap min-h-[68px]">
          <p
            className={`text-xs uppercase tracking-wider transition-colors ${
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
              t("send_message")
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
