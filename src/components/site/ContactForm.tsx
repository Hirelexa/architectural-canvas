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

export function ContactForm({
  title = "Tell us your architectural tour idea",
  fields = DEFAULT_FIELDS,
  submitLabel = "Send message",
}: ContactFormProps) {
  const [sent, setSent] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="border-2 border-ink bg-paper"
    >
      <div className="bg-ink text-paper px-5 py-3 uppercase font-bold text-sm tracking-wider">
        · {title}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
        {fields.map((f) => (
          <label
            key={f.name}
            className={`flex flex-col border-2 border-ink -m-[1px] p-4 ${f.full ? "md:col-span-2" : ""}`}
          >
            <span className="text-[10px] uppercase tracking-[0.2em] text-graphite mb-2">
              {f.label}
              {f.required ? " *" : ""}
            </span>
            {f.textarea ? (
              <textarea
                name={f.name}
                required={f.required}
                rows={5}
                className="bg-transparent focus:outline-none font-mono text-sm resize-none"
              />
            ) : (
              <input
                type={f.type ?? "text"}
                name={f.name}
                required={f.required}
                className="bg-transparent focus:outline-none font-mono text-sm"
              />
            )}
          </label>
        ))}
      </div>
      <div className="border-t-2 border-ink p-4 flex items-center justify-between gap-4 flex-wrap">
        <p className="text-xs text-graphite uppercase tracking-wider">
          {sent ? "· Message received. We will reply within 24h." : "· We reply within 24 hours."}
        </p>
        <CTAButton type="submit">{submitLabel}</CTAButton>
      </div>
    </form>
  );
}