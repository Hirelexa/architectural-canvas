import { useState } from "react";
import { CTAButton } from "./ui";

interface Field {
  name: string;
  label: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  full?: boolean;
}

interface ContactFormProps {
  title?: string;
  fields?: Field[];
  submitLabel?: string;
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
}: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setStatus("submitting");
    window.setTimeout(() => {
      setStatus("success");
      form.reset();
    }, 900);
  };

  const submitting = status === "submitting";

  return (
    <form
      onSubmit={handleSubmit}
      className="border-2 border-ink bg-paper transition-opacity"
      aria-busy={submitting}
    >
      <div className="bg-ink text-paper px-5 py-3 uppercase font-bold text-sm tracking-wider">
        · {title}
      </div>
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-0 transition-opacity duration-300 ${submitting ? "opacity-50" : ""}`}>
        {fields.map((f) => (
          <label
            key={f.name}
            className={`group flex flex-col border-2 border-ink -m-[1px] p-4 transition-colors focus-within:bg-neutral-500/10 ${f.full ? "md:col-span-2" : ""}`}
          >
            <span className="text-[10px] uppercase tracking-[0.2em] text-graphite mb-2 transition-colors group-focus-within:text-coral">
              {f.label}
              {f.required ? " *" : ""}
            </span>
            {f.textarea ? (
              <textarea
                name={f.name}
                required={f.required}
                disabled={submitting}
                rows={5}
                className="bg-transparent focus:outline-none font-mono text-sm resize-none disabled:cursor-not-allowed invalid:text-coral"
              />
            ) : (
              <input
                type={f.type ?? "text"}
                name={f.name}
                required={f.required}
                disabled={submitting}
                className="bg-transparent focus:outline-none font-mono text-sm disabled:cursor-not-allowed invalid:text-coral"
              />
            )}
          </label>
        ))}
      </div>
      <div className="border-t-2 border-ink p-4 flex items-center justify-between gap-4 flex-wrap min-h-[68px]">
        <p
          className={`text-xs uppercase tracking-wider transition-colors ${
            status === "success" ? "text-coral font-bold" : "text-graphite"
          }`}
          role="status"
          aria-live="polite"
        >
          {status === "success"
            ? "· Message received. We will reply within 24h."
            : status === "submitting"
              ? "· Sending your message…"
              : "· We reply within 24 hours."}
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
  );
}