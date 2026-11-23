import { useId, useState, type CSSProperties, type ReactNode } from "react";

export interface FaqEntry {
  id?: string | number;
  question: string;
  answer: ReactNode;
}

interface FaqAccordionProps {
  items: FaqEntry[];
  /** Two balanced columns from md up (homepage). */
  twoColumns?: boolean;
  className?: string;
  questionClassName?: string;
}

/**
 * Collapsed FAQ accordion (client feedback 23/11 §1.3).
 *
 * Only the questions are visible on load; clicking a question opens its answer
 * and turns "+" into "−", clicking again closes it. Several answers may be
 * open at once. Answers are always present in the server-rendered HTML (with
 * the `hidden` attribute while closed) so search engines still read them
 * (SEO-25) — the previous Radix `forceMount` setup kept every answer visible.
 */
export function FaqAccordion({
  items,
  twoColumns = false,
  className = "",
  questionClassName = "text-base md:text-lg",
}: FaqAccordionProps) {
  const baseId = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const toggle = (index: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const layout = twoColumns
    ? "grid grid-cols-1 md:grid-cols-2 gap-x-12 md:grid-flow-col md:[grid-template-rows:repeat(var(--faq-rows),minmax(0,auto))]"
    : "";

  return (
    <div
      className={`${layout} ${className}`.trim()}
      style={
        twoColumns ? ({ "--faq-rows": Math.ceil(items.length / 2) } as CSSProperties) : undefined
      }
    >
      {items.map((item, index) => {
        const isOpen = open.has(index);
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;
        return (
          <div key={item.id ?? `${index}-${item.question}`} className="border-b border-ink/20">
            <h3 className="m-0">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className={`flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left font-bold uppercase tracking-wide hover:text-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${questionClassName}`}
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink text-lg leading-none"
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="pb-5 pr-10 text-sm md:text-base text-graphite leading-relaxed whitespace-pre-line"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
