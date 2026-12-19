import { createTranslator, DEFAULT_LOCALE, TRANSLATION_RESOURCES, type TranslationDictionary, type Translator } from "@novacore-ecosystem/frontend-foundation";

import { getBootstrap } from "@/shared/lib/bootstrap/get-bootstrap";
import { LANDING_TRANSLATIONS } from "./resources";
import type { LandingLocale } from "./locale";

/** Tenant overrides of a language, handed to the client-side `I18nProvider` as well */
export async function getTenantOverrides(locale: LandingLocale): Promise<TranslationDictionary | undefined> {
  const bootstrap = await getBootstrap(locale);
  const dictionary = bootstrap?.dictionary;
  if (!dictionary || Object.keys(dictionary).length === 0) return undefined;
  return dictionary as TranslationDictionary;
}

/**
 * Server-side translator: tenant overrides, then the landing dictionary, then the shared platform
 * terms. A missing key resolves to the key itself
 */
export async function getTranslator(locale: LandingLocale): Promise<Translator> {
  return createTranslator(
    { overrides: await getTenantOverrides(locale), layers: [LANDING_TRANSLATIONS, TRANSLATION_RESOURCES] },
    { locale, fallbackLocale: DEFAULT_LOCALE, onMissingKey: "key" },
  );
}
