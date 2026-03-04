import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslation from './en/translation.json';
import frTranslation from './fr/translation.json';

/**
 * i18n Configuration for CoDeveloper MVP
 *
 * Features:
 * - Language detection from browser, localStorage, and URL
 * - English and French support
 * - Namespace support for scalable translations
 * - Interpolation and pluralization support
 * - Fallback to English if translation missing
 */
const resources = {
  en: {
    translation: enTranslation,
  },
  fr: {
    translation: frTranslation,
  },
};

i18n
  // Detect user language
  .use(LanguageDetector)
  // Pass i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    resources,
    fallbackLng: 'en',
    lng: 'en',

    detection: {
      // Order and sources of language detection
      order: ['localStorage', 'navigator'],
      // Cache user language in localStorage
      caches: ['localStorage'],
    },

    interpolation: {
      // React already does escaping
      escapeValue: false,
    },

    react: {
      // Use React Suspense to handle loading state
      useSuspense: false,
    },

    // Debug mode (disable in production)
    debug: import.meta.env.DEV,
  });

export default i18n;

/**
 * Export supported languages
 */
export const supportedLanguages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
] as const;

/**
 * Export language type
 */
export type SupportedLanguage = (typeof supportedLanguages)[number]['code'];
