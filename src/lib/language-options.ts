/**
 * Language names are fixed values, never run through machine translation
 * (client feedback 23/11 §4.4: in Spanish "PORT" became "PUERTO" and "CAT"
 * became "GATO"). The stored value is the English language name; each label
 * is the proper name of the language in the visitor's language.
 */
export interface LanguageOption {
  value: "English" | "Spanish" | "French" | "Portuguese" | "Catalan";
  code: "EN" | "ES" | "FR" | "PT" | "CA";
  labels: Record<"ENG" | "ESP" | "FRA" | "PORT" | "CAT", string>;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    value: "English",
    code: "EN",
    labels: { ENG: "English", ESP: "Inglés", FRA: "Anglais", PORT: "Inglês", CAT: "Anglès" },
  },
  {
    value: "Spanish",
    code: "ES",
    labels: { ENG: "Spanish", ESP: "Español", FRA: "Espagnol", PORT: "Espanhol", CAT: "Castellà" },
  },
  {
    value: "French",
    code: "FR",
    labels: { ENG: "French", ESP: "Francés", FRA: "Français", PORT: "Francês", CAT: "Francès" },
  },
  {
    value: "Portuguese",
    code: "PT",
    labels: {
      ENG: "Portuguese",
      ESP: "Portugués",
      FRA: "Portugais",
      PORT: "Português",
      CAT: "Portuguès",
    },
  },
  {
    value: "Catalan",
    code: "CA",
    labels: { ENG: "Catalan", ESP: "Catalán", FRA: "Catalan", PORT: "Catalão", CAT: "Català" },
  },
];

export function languageOptionLabel(option: LanguageOption, siteLanguage: string): string {
  const key = (siteLanguage?.toUpperCase() ?? "ENG") as keyof LanguageOption["labels"];
  return option.labels[key] ?? option.labels.ENG;
}
