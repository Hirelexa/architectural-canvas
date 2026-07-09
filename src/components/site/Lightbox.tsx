import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";

interface LightboxPayload {
  src: string;
  alt: string;
  caption?: string;
  linkTo?: string;
  linkParams?: Record<string, string>;
  href?: string;
  linkLabel?: string;
}

interface LightboxContextValue {
  open: (payload: LightboxPayload) => void;
}

const LightboxContext = createContext<LightboxContextValue | null>(null);

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [payload, setPayload] = useState<LightboxPayload | null>(null);

  const open = useCallback((p: LightboxPayload) => setPayload(p), []);
  const close = useCallback(() => setPayload(null), []);

  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [payload, close]);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <LightboxContext.Provider value={value}>
      {children}
      {payload && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={payload.alt}
          onClick={close}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 md:p-10 animate-[fadeIn_0.2s_ease-out]"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 md:top-6 md:right-6 flex h-10 w-10 items-center justify-center rounded-full border-2 border-paper text-paper bg-ink/60 hover:bg-coral hover:border-coral transition-colors text-xl leading-none"
          >
            ×
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-full max-w-5xl w-full flex flex-col items-center"
          >
            <img
              src={payload.src}
              alt={payload.alt}
              className="max-h-[75vh] w-auto max-w-full object-contain border-2 border-paper/20 rounded-md"
            />
            <div className="mt-4 flex items-center gap-4 flex-wrap justify-center">
              {payload.caption && (
                <p className="text-paper text-sm uppercase tracking-widest">{payload.caption}</p>
              )}
              {payload.linkTo && (
                <Link
                  to={payload.linkTo}
                  params={payload.linkParams as never}
                  onClick={close}
                  className="inline-flex items-center justify-center rounded-md bg-coral text-white px-4 py-2 font-bold uppercase tracking-wider text-xs transition-transform hover:scale-[1.03]"
                >
                  {payload.linkLabel ?? "View more →"}
                </Link>
              )}
              {payload.href && (
                <a
                  href={payload.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-md bg-coral text-white px-4 py-2 font-bold uppercase tracking-wider text-xs transition-transform hover:scale-[1.03]"
                >
                  {payload.linkLabel ?? "Open →"}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </LightboxContext.Provider>
  );
}

export function useLightbox() {
  const ctx = useContext(LightboxContext);
  if (!ctx) throw new Error("useLightbox must be used within LightboxProvider");
  return ctx;
}

export function LightboxTrigger({
  src,
  alt,
  caption,
  linkTo,
  linkParams,
  href,
  linkLabel,
  className = "",
  children,
}: LightboxPayload & { className?: string; children: ReactNode }) {
  const { open } = useLightbox();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        open({ src, alt, caption, linkTo, linkParams, href, linkLabel });
      }}
      aria-label={`Enlarge photo: ${alt}`}
      className={`group/lightbox relative block w-full h-full text-left ${className}`}
    >
      {children}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover/lightbox:opacity-100 transition-opacity bg-ink/20">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 text-ink text-base">
          ⤢
        </span>
      </span>
    </button>
  );
}
