import { Link } from "@tanstack/react-router";
import type { ReactNode, ComponentPropsWithoutRef } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useCountUp } from "@/hooks/useCountUp";
import { useLanguage } from "@/lib/i18n";

export function CoralBadge({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-2xl bg-coral text-coral-foreground font-bold uppercase tracking-wider text-xs md:text-sm px-5 py-2.5 shadow-[2px_2px_0_0_rgba(0,0,0,0.15)] border border-ink ${className}`}
    >
      {children}
    </span>
  );
}

interface CTAButtonProps extends ComponentPropsWithoutRef<"button"> {
  as?: "button";
  variant?: "coral" | "ink" | "outline";
}
export function CTAButton({
  variant = "coral",
  className = "",
  children,
  ...rest
}: CTAButtonProps) {
  const styles =
    variant === "coral"
      ? "bg-coral text-coral-foreground border-2 border-ink hover:brightness-95"
      : variant === "ink"
        ? "bg-ink text-paper hover:bg-graphite"
        : "bg-transparent text-ink border-2 border-ink hover:bg-ink hover:text-paper";
  return (
    <button
      suppressHydrationWarning
      {...rest}
      className={`inline-flex items-center justify-center rounded-2xl px-5 py-3 font-bold uppercase tracking-wider text-xs md:text-sm transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] disabled:opacity-60 disabled:pointer-events-none disabled:hover:scale-100 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function StatCounter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const target = Number(value.replace(/[^0-9]/g, ""));
  const { ref, visible } = useScrollReveal(0.4);
  const current = useCountUp(target, visible);
  return (
    <span ref={ref as never}>
      {current.toLocaleString()}
      {suffix}
    </span>
  );
}

export function GridCell({
  children,
  variant = "paper",
  className = "",
}: {
  children?: ReactNode;
  variant?: "paper" | "graphite" | "image";
  className?: string;
}) {
  const bg =
    variant === "graphite"
      ? "bg-graphite text-paper"
      : variant === "image"
        ? "bg-ink"
        : "bg-paper text-ink";
  return <div className={`relative border-2 border-ink ${bg} ${className}`}>{children}</div>;
}

export function PageTitle({
  eyebrow,
  title,
  intro,
  borderB = true,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  borderB?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`${borderB ? "border-b-2 border-ink" : ""} px-6 md:px-12 py-10 md:py-16 bg-paper ${className}`}
    >
      <div className="max-w-5xl mx-auto w-full">
        {eyebrow && (
          <p className="uppercase tracking-[0.2em] text-xs text-graphite mb-4">{eyebrow}</p>
        )}
        <h1 className="uppercase font-bold tracking-tight text-3xl md:text-5xl lg:text-6xl leading-[1.05] text-ink">
          {title}
        </h1>
        {intro && (
          <p className="mt-6 max-w-3xl text-sm md:text-base text-graphite leading-relaxed">
            {intro}
          </p>
        )}
      </div>
    </div>
  );
}

export function SectionHeader({ title, id }: { title: string; id?: string }) {
  return (
    <div className="border-y-2 border-ink bg-ink text-paper px-6 md:px-12 py-3">
      <h2 id={id} className="uppercase font-bold tracking-wider text-sm md:text-base">
        · {title}
      </h2>
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="px-6 md:px-12 py-20 text-center">
      <p className="text-sm uppercase tracking-widest text-graphite">{label}</p>
    </div>
  );
}

export function ErrorState({
  label = "Something went wrong. Please try again.",
}: {
  label?: string;
}) {
  const { t } = useLanguage();
  return (
    <div className="px-6 md:px-12 py-20 text-center">
      <p className="text-lg font-bold uppercase tracking-wider">
        {t("error.unable_to_load", "Unable to load content")}
      </p>
      <p className="mt-2 text-sm text-graphite">{label}</p>
    </div>
  );
}

export function LinkButton({
  to,
  children,
  variant = "coral",
  params,
  search,
}: {
  to: string;
  children: ReactNode;
  /** "outline-light" is the outline style for dark (ink/graphite) backgrounds. */
  variant?: "coral" | "ink" | "outline" | "outline-light";
  params?: Record<string, string>;
  search?: Record<string, unknown>;
}) {
  const styles =
    variant === "coral"
      ? "bg-coral text-coral-foreground border-2 border-ink"
      : variant === "ink"
        ? "bg-ink text-paper"
        : variant === "outline-light"
          ? "bg-transparent text-paper border-2 border-paper hover:bg-paper hover:text-ink"
          : "bg-transparent text-ink border-2 border-ink hover:bg-ink hover:text-paper";
  return (
    <Link
      to={to as string}
      params={params as never}
      search={search as never}
      className={`inline-flex items-center justify-center rounded-2xl px-5 py-3 font-bold uppercase tracking-wider text-xs md:text-sm transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] ${styles}`}
    >
      {children}
    </Link>
  );
}
