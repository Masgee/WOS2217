import type { TranslationsMap } from "./i18n";

const TARGET_LANGS = {
  id: "Indonesian",
  ko: "Korean",
  tr: "Turkish",
  zh: "Simplified Chinese",
} as const;

/**
 * Translates Whiteout Survival community content into ID, KO, TR, ZH using Gemini API.
 * Returns an empty object if GEMINI_API_KEY is not configured (safe fallback).
 */
export async function autoTranslateContent(fields: Record<string, string>): Promise<TranslationsMap> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return {};

  const prompt = [
    "Translate the following JSON fields into Indonesian (id), Korean (ko), Turkish (tr), and Simplified Chinese (zh).",
    "Context: Whiteout Survival mobile strategy game community (keep game terms like SvS, NAP, Bear Hunt, Sunfire Castle, Furnace, R4/R5 natural and recognizable).",
    "Return ONLY valid JSON with top-level keys \"id\", \"ko\", \"tr\", \"zh\", each containing the same field keys as the input.",
    "",
    JSON.stringify(fields),
  ].join("\n");

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
      },
    );
    if (!res.ok) return {};
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as TranslationsMap;
    const cleaned: TranslationsMap = {};
    for (const code of Object.keys(TARGET_LANGS) as (keyof typeof TARGET_LANGS)[]) {
      if (parsed[code] && typeof parsed[code] === "object") cleaned[code] = parsed[code];
    }
    return cleaned;
  } catch {
    return {};
  }
}
