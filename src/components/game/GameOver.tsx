import { useLang } from '../../i18n/LangContext';
import { StoneButton } from '../ui/StoneButton';

interface Props {
  cardsPlayed: number;
  onPlayAgain: () => void;
}

export function GameOver({ cardsPlayed, onPlayAgain }: Props) {
  const { t } = useLang();
  return (
    <section className="status-screen">
      <h1 className="font-display text-[2.5rem] font-black">{t('gameOver')}</h1>
      <p className="text-ink-muted">{cardsPlayed} {t('cardsPlayed')}</p>
      <StoneButton tone="attention" onClick={onPlayAgain}>{t('playAgain')}</StoneButton>
    </section>
  );
}
