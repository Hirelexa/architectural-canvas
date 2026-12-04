import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLanguage } from "../../lib/i18n";

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const max = scrollHeight - clientHeight;
      setProgress(max > 0 ? (scrollTop / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-40 h-[3px] bg-transparent pointer-events-none">
      <div
        className="h-full bg-coral transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

const GAP = 16;
/** Corner width in which a floating call-to-action pushes the arrow up. */
const CORNER = 160;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/**
 * "Back to top" arrow on every page (client feedback 04/12). Appears once the
 * visitor has scrolled down, bottom-right. The footer bar is fixed to the
 * bottom of the screen, so the arrow sits just above it — and above any
 * floating call-to-action in the same corner (`data-floating-cta`, e.g. the
 * tour page's "Book this tour"). Hidden while the footer's "More info" panel
 * is open.
 */
export function BackToTop() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [bottom, setBottom] = useState(84);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      setScrolled(window.scrollY > Math.min(600, vh * 0.6));
      let edge = 0;
      const footer = document.querySelector<HTMLElement>("[data-site-footer]");
      if (footer) {
        const height = vh - footer.getBoundingClientRect().top;
        setCovered(height > vh * 0.4);
        edge = Math.max(edge, height);
      }
      document.querySelectorAll<HTMLElement>("[data-floating-cta]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.right > window.innerWidth - CORNER) {
          edge = Math.max(edge, vh - r.top);
        }
      });
      setBottom(Math.max(0, Math.round(edge)) + GAP);
    };
    // One measurement per frame, however many scroll/resize/DOM events arrive.
    const place = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    // The footer panel opens/closes and the CTA mounts without any scrolling.
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    const footer = document.querySelector("[data-site-footer]");
    if (observer && footer) observer.observe(footer);
    const mutations = new MutationObserver(place);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      observer?.disconnect();
      mutations.disconnect();
    };
  }, []);

  const visible = scrolled && !covered;
  const label = t("common.back_to_top", "Back to top");

  return (
    <button
      suppressHydrationWarning
      type="button"
      onClick={() =>
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })
      }
      aria-label={label}
      title={label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={visible ? undefined : true}
      style={{ bottom }}
      className={`fixed right-6 md:right-8 z-40 flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-ink text-paper shadow-[3px_3px_0_0_rgba(0,0,0,0.25)] transition-[opacity,transform,background-color,border-color] duration-300 hover:bg-coral hover:border-coral hover:scale-110 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <ArrowUp className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
    </button>
  );
}
