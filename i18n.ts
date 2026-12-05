"use client";
import { useEffect, useState } from "react";
export type Language = "en" | "hi";
export const messages = {
  en: { home:"Home", latest:"Latest stories", breaking:"BREAKING", epaper:"E-paper", videos:"Videos", search:"Search", subscribe:"Subscribe", readMore:"Read full story", topStory:"TOP STORY", mostRead:"Most read", chooseLanguage:"Choose your reading language" },
  hi: { home:"होम", latest:"ताज़ा खबरें", breaking:"ब्रेकिंग न्यूज़", epaper:"ई-पेपर", videos:"वीडियो", search:"खोजें", subscribe:"सब्सक्राइब करें", readMore:"पूरी खबर पढ़ें", topStory:"प्रमुख खबर", mostRead:"सबसे ज्यादा पढ़ी गई", chooseLanguage:"अपनी पढ़ने की भाषा चुनें" }
} as const;
export function useLanguage() {
  const [language, setLanguage] = useState<Language>("en");
  useEffect(() => {
    const apply = (value?: string) => { const next: Language = value === "hi" ? "hi" : "en"; setLanguage(next); document.documentElement.lang = next; };
    apply(localStorage.getItem("ls-language") || "en");
    const handler = (event: Event) => apply((event as CustomEvent<string>).detail);
    window.addEventListener("language-change", handler);
    return () => window.removeEventListener("language-change", handler);
  }, []);
  return { language, t: messages[language] };
}
export function setLanguage(language: Language) {
  localStorage.setItem("ls-language", language);
  document.documentElement.lang = language;
  window.dispatchEvent(new CustomEvent("language-change", { detail: language }));
}
