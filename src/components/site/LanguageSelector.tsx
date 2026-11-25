import { useState, useRef, useEffect, useId } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useLanguage, type Language } from "../../lib/i18n";
import {
  ENABLED_LOCALES,
  IS_MULTILINGUAL,
  LANGUAGE_TO_LOCALE,
  LOCALE_TO_LANGUAGE,
} from "../../lib/locale";
import { languageSwitchHref } from "../../lib/seo";
import { Globe, ChevronDown } from "lucide-react";

const LANGUAGES: { code: Language; label: string; lang: string }[] = [
  { code: "ENG", label: "English", lang: "en" },
  { code: "ESP", label: "Español", lang: "es" },
  { code: "FRA", label: "Français", lang: "fr" },
  { code: "PORT", label: "Português", lang: "pt" },
  { code: "CAT", label: "Català", lang: "ca" },
];

interface LanguageSelectorProps {
  /** "fixed" floats top-right (desktop); "inline" sits in the mobile utility bar (SEO-15). */
  variant?: "fixed" | "inline";
}

/**
 * Language control (SEO-08 / SEO-14).
 *  - Multilingual deployments (VITE_LOCALES with 2+ locales): the options are
 *    real links to the localized URL of the current page (crawlable, work
 *    without JavaScript). Only published locales are offered.
 *  - Single-locale deployments: the in-page preference switch is kept.
 */
export function LanguageSelector({ variant = "fixed" }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.searchStr });
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const options = IS_MULTILINGUAL
    ? LANGUAGES.filter((l) => ENABLED_LOCALES.includes(LANGUAGE_TO_LOCALE[l.code]))
    : LANGUAGES;

  return (
    <div
      ref={dropdownRef}
      className={
        variant === "fixed"
          ? "fixed top-[46px] right-2 md:right-4 z-40 font-mono text-xs text-ink"
          : "relative font-mono text-xs text-ink"
      }
    >
      <button
        suppressHydrationWarning
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup={IS_MULTILINGUAL ? "menu" : "listbox"}
        aria-expanded={isOpen}
        aria-controls={listId}
        className="flex items-center gap-2 px-3 py-2 border border-ink bg-paper uppercase font-bold tracking-wider hover:bg-neutral-100 transition-colors duration-150 cursor-pointer shadow-[1px_1px_0_0_rgba(0,0,0,1)] h-[38px] rounded-sm"
      >
        <span className="flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">Language: </span>
          <span lang={current.lang}>{current.code}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3 w-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <ul
          id={listId}
          role={IS_MULTILINGUAL ? "menu" : "listbox"}
          aria-label="Choose language"
          className="absolute right-0 mt-1 w-[150px] bg-paper border border-ink shadow-[2px_2px_0_0_rgba(0,0,0,1)] rounded-sm overflow-hidden animate-in fade-in duration-100 z-50"
        >
          {options.map((lang) => {
            const isActive = language === lang.code;
            const itemClass = `block w-full text-left px-3 py-2 text-xs font-bold transition-colors duration-100 cursor-pointer ${
              isActive
                ? "bg-coral text-coral-foreground"
                : "bg-paper text-ink hover:bg-neutral-500/10"
            }`;
            if (IS_MULTILINGUAL) {
              const locale = LANGUAGE_TO_LOCALE[lang.code];
              // Absolute on the locale's own domain with VITE_LOCALE_DOMAINS (client 25/11 #2.17).
              const href = languageSwitchHref(pathname, search ?? "", locale);
              return (
                <li key={lang.code} role="none">
                  <a
                    role="menuitem"
                    href={href}
                    hrefLang={locale}
                    lang={locale}
                    aria-current={isActive ? "page" : undefined}
                    className={itemClass}
                  >
                    {lang.label}
                  </a>
                </li>
              );
            }
            return (
              <li key={lang.code} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  lang={lang.lang}
                  onClick={() => {
                    setLanguage(LOCALE_TO_LANGUAGE[LANGUAGE_TO_LOCALE[lang.code]]);
                    setIsOpen(false);
                  }}
                  className={itemClass}
                >
                  {lang.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
