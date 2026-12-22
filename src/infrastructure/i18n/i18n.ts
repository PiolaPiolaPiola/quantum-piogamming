import i18next from 'i18next';
import en from '../../locales/en.json';
import es from '../../locales/es.json';

// The only file that imports i18next (ADR-007), so the library can be replaced here.
export const SUPPORTED_LOCALES = ['es', 'en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'es';

const translator = i18next.createInstance();

void translator.init({
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: [...SUPPORTED_LOCALES],
  resources: { es: { translation: es }, en: { translation: en } },
  initAsync: false,
});

export function setLocale(locale: Locale): void {
  void translator.changeLanguage(locale);
}

export function currentLocale(): Locale {
  return translator.language as Locale;
}

export function t(key: string, params?: Record<string, string | number>): string {
  return translator.t(key, params ?? {});
}
