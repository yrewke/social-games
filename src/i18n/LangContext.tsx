import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Lang } from '../game/engine';
import { strings, type StringKey } from './strings';

interface LangValue {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  setLang: (lang: Lang) => void;
  t: (key: StringKey) => string;
}

const LangContext = createContext<LangValue | null>(null);
const STORAGE_KEY = 'qgames.lang';

export function LangProvider({ children, initial = 'ar' }: { children: ReactNode; initial?: Lang }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(STORAGE_KEY) as Lang | null) ?? initial);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  // The document root carries language and direction, so browser features
  // (selection, form controls, screen readers) follow the switch too.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang, dir]);

  return <LangContext.Provider value={{ lang, dir, setLang, t: (key) => strings[lang][key] }}>{children}</LangContext.Provider>;
}

export function useLang(): LangValue {
  const value = useContext(LangContext);
  if (!value) throw new Error('useLang must be used inside <LangProvider>');
  return value;
}
