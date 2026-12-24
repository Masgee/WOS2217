import { cookies } from "next/headers";
import { dictionaries, isLocale, type Locale, type Messages } from "./messages";

export { isLocale, localeLabels, locales, type Locale, type Messages } from "./messages";

export const LOCALE_COOKIE = "s2217_lang";

/** Reads the visitor's preferred language from the cookie on the server. */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const raw = store.get(LOCALE_COOKIE)?.value;
  return isLocale(raw) ? raw : "en";
}

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? dictionaries.en;
}

export type TranslatedEntry = { title?: string; body?: string; summary?: string; content?: string };
export type TranslationsMap = Partial<Record<Locale, TranslatedEntry>>;

/**
 * Picks translated DB text when available for the active locale,
 * otherwise falls back cleanly to the original English fields.
 */
export function pickTranslated<T extends { title: string; translations?: unknown }>(
  item: T,
  locale: Locale,
): T {
  if (locale === "en" || !item.translations || typeof item.translations !== "object") return item;
  const map = item.translations as TranslationsMap;
  const entry = map[locale];
  if (!entry) return item;
  return {
    ...item,
    title: entry.title || item.title,
    ...("body" in item && entry.body ? { body: entry.body } : {}),
    ...("summary" in item && entry.summary ? { summary: entry.summary } : {}),
    ...("content" in item && entry.content ? { content: entry.content } : {}),
  };
}
