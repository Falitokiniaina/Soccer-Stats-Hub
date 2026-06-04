import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import "../constants/i18n";

type Lang = "fr" | "en" | "mg";

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "fr",
  setLang: () => {},
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation();
  const [lang, setLangState] = useState<Lang>("fr");

  useEffect(() => {
    AsyncStorage.getItem("lang").then((stored) => {
      if (stored && ["fr", "en", "mg"].includes(stored)) {
        const l = stored as Lang;
        setLangState(l);
        i18n.changeLanguage(l);
      }
    });
  }, []);

  const setLang = useCallback(
    (l: Lang) => {
      setLangState(l);
      i18n.changeLanguage(l);
      AsyncStorage.setItem("lang", l);
    },
    [i18n]
  );

  return <I18nContext.Provider value={{ lang, setLang }}>{children}</I18nContext.Provider>;
}

export function useLang() {
  return useContext(I18nContext);
}
