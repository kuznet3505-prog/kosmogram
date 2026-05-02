"use client";

import { useEffect, useState } from "react";
import {
  getCurrentLanguage,
  subscribeToLanguage,
  setLanguage,
  initLanguage,
  LANGUAGES,
  t,
  type Language,
} from "@/lib/i18n";

export function useLanguage() {
  const [lang, setLang] = useState(getCurrentLanguage());

  useEffect(() => {
    initLanguage();
    setLang(getCurrentLanguage());
    return subscribeToLanguage(setLang);
  }, []);

  function changeLanguage(code: string) {
    setLanguage(code);
  }

  const currentLang: Language =
    LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  return { lang, currentLang, changeLanguage, languages: LANGUAGES, t };
}
