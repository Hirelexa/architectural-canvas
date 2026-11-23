import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { COUNTRIES, localizedCountryName, type CountryItem } from "@/lib/country-data";
import { CountryFlag } from "./CountryFlag";
import { useLanguage } from "@/lib/i18n";

export const OTHER_COUNTRY_VALUE = "Other / Multiple countries";

interface CountrySelectProps {
  /** Stored value: the English country name (database format), "" when nothing is chosen. */
  value: string;
  onChange: (country: CountryItem | null, value: string) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  /** "dial" shows the calling code (phone prefix picker) instead of the full name. */
  variant?: "country" | "dial";
  allowOther?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  id?: string;
}

/**
 * Country picker (client feedback 23/11 §4.1 / §10.1).
 *  - starts EMPTY with a placeholder — no country is preselected
 *  - real flag images next to every name (emoji flags render as two letters on Windows)
 *  - names in the visitor's language, searchable in that language and in English
 *  - the submitted value stays the English country name the database already uses
 */
export function CountrySelect({
  value,
  onChange,
  name,
  required,
  disabled,
  variant = "country",
  allowOther = false,
  placeholder,
  ariaLabel,
  id,
}: CountrySelectProps) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const sorted = useMemo(
    () =>
      COUNTRIES.map((c) => ({ c, label: localizedCountryName(c, language) })).sort((a, b) =>
        a.label.localeCompare(b.label),
      ),
    [language],
  );
  const selected =
    variant === "dial"
      ? (COUNTRIES.find((c) => c.code === value) ?? null)
      : (COUNTRIES.find((c) => c.name === value) ?? null);
  const isOther = variant === "country" && value === OTHER_COUNTRY_VALUE;
  const ph = placeholder ?? t("form.label.select_country", "Select country");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* Hidden input carries the value for native form submission/validation. */}
      {name && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          name={name}
          value={value}
          required={required}
          onChange={() => {}}
        />
      )}
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel}
          disabled={disabled}
          className={`flex w-full items-center gap-2 bg-transparent text-left outline-none cursor-pointer disabled:cursor-not-allowed ${
            variant === "dial"
              ? "pl-2 pr-6 py-2.5 text-xs font-mono font-bold"
              : "pl-3 pr-8 py-2.5 text-sm"
          }`}
        >
          {selected ? (
            <>
              <CountryFlag
                code={selected.code}
                name=""
                className="w-5 h-3.5 object-cover rounded-[2px] border border-ink/20 shrink-0"
              />
              <span className="truncate">
                {variant === "dial" ? selected.dial : localizedCountryName(selected, language)}
              </span>
            </>
          ) : isOther ? (
            <span className="truncate">
              {t("form.other_multiple_countries", "Other / Multiple countries")}
            </span>
          ) : (
            <span className="truncate text-graphite">{variant === "dial" ? "+ ‒" : ph}</span>
          )}
          <ChevronDown className="w-4 h-4 text-graphite/70 absolute right-2.5 pointer-events-none" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(92vw,340px)] p-0 border-2 border-ink bg-paper shadow-xl z-[9999]"
      >
        <Command
          filter={(itemValue, search) =>
            itemValue
              .normalize("NFD")
              .replace(/[̀-ͯ]/g, "")
              .toLowerCase()
              .includes(search.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase())
              ? 1
              : 0
          }
        >
          <CommandInput placeholder={t("form.search_country", "Search country…")} />
          <CommandList className="max-h-72">
            <CommandEmpty>{t("form.no_country_found", "No country found.")}</CommandEmpty>
            <CommandGroup>
              {sorted.map(({ c, label }) => (
                <CommandItem
                  key={c.code}
                  value={`${label} ${c.name} ${c.dial} ${c.code}`}
                  onSelect={() => {
                    onChange(c, variant === "dial" ? c.code : c.name);
                    setOpen(false);
                  }}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <CountryFlag
                    code={c.code}
                    name=""
                    className="w-5 h-3.5 object-cover rounded-[2px] border border-ink/20 shrink-0"
                  />
                  <span className="flex-1 truncate">{label}</span>
                  {variant === "dial" && (
                    <span className="font-mono text-xs text-graphite">{c.dial}</span>
                  )}
                </CommandItem>
              ))}
              {allowOther && variant === "country" && (
                <CommandItem
                  value={`${t("form.other_multiple_countries", "Other / Multiple countries")} other`}
                  onSelect={() => {
                    onChange(null, OTHER_COUNTRY_VALUE);
                    setOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  {t("form.other_multiple_countries", "Other / Multiple countries")}
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
