import type { ReactNode } from 'react';
import logo from '../../assets/brand/irewak-logo.svg';
import { useLang } from '../../i18n/LangContext';
import { QuietButton } from '../ui/QuietButton';

/** Page frame shared by every app screen: language switch, content, credit. */
export function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useLang();
  return (
    <div className="app-shell">
      <header className="app-header">
        <a href={lang === 'ar' ? '/' : '/en/'} className="app-title">{t('appName')}</a>
        <QuietButton onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('switchLang')}</QuietButton>
      </header>
      <main id="main" className="app-main">{children}</main>
      <footer className="site-footer" dir="ltr">
        <img src={logo.src} alt="IREWAK" width={32} height={32} />
        {t('credit')}
        <a href={lang === 'ar' ? '/about/' : '/en/about/'}>{t('about')}</a>
      </footer>
    </div>
  );
}
