import { Link, useRouter } from "@tanstack/react-router";
import { ChevronRight, ArrowLeft, Home } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  to?: string;
  search?: Record<string, any>;
  params?: Record<string, any>;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  showBack?: boolean;
  backFallback?: string;
  className?: string;
}

export function Breadcrumbs({ items, showBack = true, backFallback, className }: BreadcrumbsProps) {
  const { t } = useLanguage();
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.state?.idx > 0) {
      router.history.back();
    } else if (backFallback) {
      router.navigate({ to: backFallback as any });
    } else if (items.length > 1 && items[items.length - 2]?.to) {
      const prev = items[items.length - 2];
      router.navigate({
        to: prev.to as any,
        search: prev.search as never,
        params: prev.params as never,
      });
    } else {
      router.navigate({ to: "/" });
    }
  };

  return (
    // md:pr-32 keeps the trail clear of the fixed language button (top-right,
    // desktop) that sits over the right end of this bar.
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "w-full bg-paper/95 border-b-2 border-ink px-4 sm:px-6 md:pl-12 md:pr-32 py-2.5 flex items-center justify-between gap-3 text-xs font-mono tracking-wider overflow-x-auto select-none",
        className,
      )}
    >
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            aria-label={t("breadcrumbs.back", "Back")}
            title={t("breadcrumbs.back", "Back")}
            className="inline-flex items-center gap-1 py-1 px-2.5 rounded border border-ink/40 bg-paper hover:bg-ink hover:text-paper active:scale-95 transition-all uppercase font-bold text-[11px] tracking-widest shrink-0 cursor-pointer group shadow-[1px_1px_0px_0px_rgba(0,0,0,0.8)]"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5] transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span className="hidden xs:inline sm:inline">{t("breadcrumbs.back", "Back")}</span>
          </button>
        )}

        <ol className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0 overflow-hidden text-graphite text-[11px] sm:text-xs">
          {/* Root: Home */}
          <li className="inline-flex items-center gap-1 shrink-0">
            <Link
              to="/"
              className="text-graphite hover:text-ink hover:underline uppercase transition-colors inline-flex items-center gap-1 font-semibold"
            >
              <Home className="w-3.5 h-3.5 text-graphite/70" />
              <span>{t("breadcrumbs.home", "Home")}</span>
            </Link>
          </li>

          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={idx} className="inline-flex items-center gap-1.5 min-w-0">
                <ChevronRight className="w-3 h-3 text-ink/30 shrink-0" />
                {isLast || !item.to ? (
                  <span
                    className="text-ink font-bold uppercase truncate max-w-[180px] xs:max-w-[240px] sm:max-w-[340px] md:max-w-[500px]"
                    aria-current="page"
                    title={item.label}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to as any}
                    search={item.search as never}
                    params={item.params as never}
                    className="text-graphite hover:text-ink hover:underline uppercase transition-colors shrink-0 max-w-[160px] sm:max-w-none truncate font-medium"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
