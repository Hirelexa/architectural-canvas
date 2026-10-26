import { useState } from "react";
import { getCountryFlagEmoji, getCountryFlagUrl } from "@/lib/country-data";

interface CountryFlagProps {
  code: string;
  name?: string;
  className?: string;
}

export function CountryFlag({
  code,
  name,
  className = "w-5 h-3.5 object-cover rounded-[2px]",
}: CountryFlagProps) {
  const [hasError, setHasError] = useState(false);
  const flagUrl = getCountryFlagUrl(code);
  const flagEmoji = getCountryFlagEmoji(code);

  if (hasError || !flagUrl) {
    return (
      <span
        className="text-sm leading-none inline-flex items-center justify-center select-none"
        aria-label={name || code}
      >
        {flagEmoji}
      </span>
    );
  }

  return (
    <img
      src={flagUrl}
      alt={name || code}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}
