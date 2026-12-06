import { useLang } from '../../i18n/LangContext';

interface Props {
  playerName: string;
  cardsLeft: number;
}

export function TurnHeader({ playerName, cardsLeft }: Props) {
  const { t } = useLang();
  return (
    <header className="flex flex-col gap-1">
      <p className="text-sm text-ink-muted">{t('turnOf')}</p>
      <h2 className="font-heading text-[2rem] font-bold" aria-live="polite">{playerName}</h2>
      <p className="text-sm text-ink-muted">{cardsLeft} {t('cardsLeft')}</p>
    </header>
  );
}
