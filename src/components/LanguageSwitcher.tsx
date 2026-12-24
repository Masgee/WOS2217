"use client";

import { useRouter } from "next/navigation";
import { localeLabels, locales, type Locale } from "@/lib/i18n/messages";

const COOKIE_NAME = "s2217_lang";

export function LanguageSwitcher({
  locale,
  label = "Language",
}: {
  locale: Locale;
  label?: string;
}) {
  const router = useRouter();

  function onChange(next: string) {
    document.cookie = `${COOKIE_NAME}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  return (
    <label className="lang-picker">
      <span className="visually-hidden">{label}</span>
      <select
        aria-label={label}
        value={locale}
        onChange={(e) => onChange(e.target.value)}
        className="lang-select"
      >
        {locales.map((code) => (
          <option key={code} value={code}>
            {localeLabels[code].code} · {localeLabels[code].native}
          </option>
        ))}
      </select>
    </label>
  );
}
