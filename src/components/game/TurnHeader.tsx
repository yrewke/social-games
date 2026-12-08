import { useLang } from '../../i18n/LangContext';
import { Avatar } from '../ui/Avatar';

interface Props {
  playerName: string;
  avatar?: string;
  cardsLeft: number;
}

export function TurnHeader({ playerName, avatar, cardsLeft }: Props) {
  const { t } = useLang();
  return (
    <header className="flex flex-col gap-1">
      <p className="text-sm text-ink-muted">{t('turnOf')}</p>
      <div className="flex items-center gap-3">
        <Avatar avatar={avatar} name={playerName} size={48} />
        <h1 className="turn-player" aria-live="polite">{playerName}</h1>
      </div>
      <p className="text-sm text-ink-muted">{cardsLeft} {t('cardsLeft')}</p>
    </header>
  );
}
