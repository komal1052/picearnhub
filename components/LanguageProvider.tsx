"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { bn } from "@/lib/translations/bn";
import { en } from "@/lib/translations/en";

export type AppLang = "bn" | "en";

interface LanguageContextValue {
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  dict: typeof bn;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "bn",
  setLang: () => {},
  dict: bn,
});

const STORAGE_KEY = "picearnhub_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLang>("bn");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "bn" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved === "bn" ? "bn-BD" : "en";
      } else {
        document.documentElement.lang = "bn-BD";
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  const setLang = (next: AppLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `${STORAGE_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next === "bn" ? "bn-BD" : "en";
    } catch {
      // ignore
    }
  };

  const dict = lang === "bn" ? bn : en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, dict }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
