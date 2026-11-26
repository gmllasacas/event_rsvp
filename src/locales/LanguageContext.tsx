import React, { createContext, useContext, useState, useEffect } from 'react';
import { Locale, Translations } from './types';
import { es } from './es';
import { en } from './en';

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
}

const translationsMap: Record<Locale, Translations> = { es, en };

const LanguageContext = createContext<LanguageContextType>({
  locale: 'es',
  setLocale: () => {},
  t: es,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_locale') as Locale | null;
      if (saved === 'es' || saved === 'en') return saved;
      if (navigator.language?.toLowerCase().startsWith('en')) return 'en';
    }
    return 'es';
  });

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app_locale', newLocale);
      document.documentElement.lang = newLocale;
      document.title = translationsMap[newLocale].common.pageTitle;
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.lang = locale;
      document.title = translationsMap[locale].common.pageTitle;
    }
  }, [locale]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: translationsMap[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => useContext(LanguageContext);
