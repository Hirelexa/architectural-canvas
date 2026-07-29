import { useState, useRef, useEffect } from "react";
import { useLanguage, type Language } from "../../lib/i18n";
import { Globe, ChevronDown } from "lucide-react";

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "ENG", label: "English" },
  { code: "ESP", label: "Spanish" },
  { code: "FRA", label: "French" },
  { code: "PORT", label: "Portuguese" },
  { code: "CAT", label: "Catalan" },
];

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentDisplay =
    language === "ENG"
      ? "ENG"
      : language === "ESP"
        ? "ESP"
        : language === "FRA"
          ? "FRA"
          : language === "PORT"
            ? "PORT"
            : "CAT";

  return (
    <div
      ref={dropdownRef}
      className="fixed top-[46px] right-2 md:right-4 z-40 font-mono text-xs text-ink"
    >
      <button
        suppressHydrationWarning
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 border border-ink bg-paper uppercase font-bold tracking-wider hover:bg-neutral-100 transition-colors duration-150 cursor-pointer shadow-[1px_1px_0_0_rgba(0,0,0,1)] h-[38px] mt-[3px] rounded-sm"
      >
        <span className="flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5" />
          {currentDisplay}
        </span>
        <ChevronDown
          className={`h-3 w-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-[130px] bg-paper border border-ink shadow-[2px_2px_0_0_rgba(0,0,0,1)] rounded-sm overflow-hidden animate-in fade-in duration-100">
          <div className="flex flex-col">
            {LANGUAGES.map((lang) => {
              const isActive = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-bold transition-colors duration-100 cursor-pointer ${
                    isActive ? "bg-coral text-white" : "bg-paper text-ink hover:bg-neutral-500/10"
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
