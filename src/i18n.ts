import english from "./translations.en.json";
export type Language = "en" | "it";
let current: Language = "en";
export function preferredLanguage(): Language {
  try {
    return localStorage.getItem("health-atlas:language") === "it" ? "it" : "en";
  } catch {
    return "en";
  }
}
export function setLanguage(language: Language) {
  current = language;
  try {
    localStorage.setItem("health-atlas:language", language);
  } catch {
    /* The current view still works without storage. */
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
    document
      .querySelector("meta[name=description]")
      ?.setAttribute(
        "content",
        language === "en"
          ? "Explore and compare official public health data with Health Atlas."
          : "Esplora e confronta dati ufficiali di salute pubblica con Health Atlas.",
      );
    document.title =
      language === "en"
        ? "Health Atlas · A clearer perspective on public health"
        : "Health Atlas · Una prospettiva sulla salute pubblica";
  }
}
export const getLanguage = () => current;
export const locale = () => (current === "en" ? "en-GB" : "it-IT");
export function translate(
  key: string,
  language: Language,
  ...values: unknown[]
): string {
  const template =
    language === "en" ? ((english as Record<string, string>)[key] ?? key) : key;
  return template.replace(/\{(\d+)\}/g, (_, i) =>
    String(values[Number(i)] ?? ""),
  );
}

export const t = (key: string, ...values: unknown[]) =>
  translate(key, current, ...values);
