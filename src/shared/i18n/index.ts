// i18next + react-i18next setup. Foundation owns this file.
import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import type { Lang } from "../types";
import { en } from "./en";
import { zh } from "./zh";

export const resources = {
  en: { translation: en },
  zh: { translation: zh },
} as const;

// Default language is 'en' (matches the store default). The AppShell syncs the
// store's persisted lang into i18next on mount, and setLang keeps them aligned.
i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  returnNull: false,
});

/** Imperatively change the active i18next language. */
export function changeLanguage(lang: Lang): void {
  void i18n.changeLanguage(lang);
}

// Re-export the standard hook so feature teams have one import to remember.
export { useTranslation as useT };

export default i18n;
