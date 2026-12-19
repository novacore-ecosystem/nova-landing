import { createTranslator, DEFAULT_LOCALE, TRANSLATION_RESOURCES, type Locale, type Translator } from "@novacore-ecosystem/frontend-foundation";

import { LANDING_TRANSLATIONS } from "./resources";

/** Translator for error messages raised outside React */
export function createTranslatorFor(locale: Locale): Translator {
  return createTranslator(
    { layers: [LANDING_TRANSLATIONS, TRANSLATION_RESOURCES] },
    { locale, fallbackLocale: DEFAULT_LOCALE, onMissingKey: "key" },
  );
}
