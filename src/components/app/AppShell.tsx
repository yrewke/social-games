import type { ReactNode } from 'react';
import logo from '../../assets/brand/irewak-logo.svg';
import { useLang } from '../../i18n/LangContext';
import { QuietButton } from '../ui/QuietButton';

/** Page frame shared by every app screen: language switch, content, credit. */
export function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useLang();
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-8 px-4 py-6">
      <header className="flex items-center justify-between">
        <span className="font-heading text-[1.75rem] font-bold">{t('appName')}</span>
        <QuietButton onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('switchLang')}</QuietButton>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <footer className="flex items-center gap-2 text-xs text-ink-muted" dir="ltr">
        <img src={logo.src} alt="IREWAK" width={20} height={20} />
        {t('credit')}
        <a href={lang === 'ar' ? '/about/' : '/en/about/'} className="ms-auto">{t('about')}</a>
      </footer>
    </div>
  );
}
