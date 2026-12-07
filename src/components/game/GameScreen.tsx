import { Shuffle } from '@phosphor-icons/react';
import type { GameController } from '../../game/controller';
import { currentPlayer, nextOrderedCard, remaining, renderText } from '../../game/engine';
import { useLang } from '../../i18n/LangContext';
import { QuietButton } from '../ui/QuietButton';
import { StoneButton } from '../ui/StoneButton';
import { CardGrid } from './CardGrid';
import { GameOver } from './GameOver';
import { PlayerSetup } from './PlayerSetup';
import { PromptCard } from './PromptCard';
import { TurnHeader } from './TurnHeader';
import { TurnTimer } from './TurnTimer';

/** Renders whichever phase the controller is in. Knows nothing about storage. */
export function GameScreen({ game }: { game: GameController }) {
  const { t, lang } = useLang();
  const s = game.state;

  if (!s) return <PlayerSetup onStart={game.start} />;
  if (s.phase === 'finished') return <GameOver cardsPlayed={s.used.length} onPlayAgain={game.reset} />;

  const left = remaining(s);
  const playable = new Set(left.map((q) => q.id));
  const revealed = s.revealed && s.deck.find((q) => q.id === s.revealed!.questionId);

  return (
    <section className="flex flex-1 flex-col gap-8">
      <TurnHeader playerName={currentPlayer(s)?.name ?? ''} avatar={currentPlayer(s)?.avatar} cardsLeft={left.length} />
      {game.deadline && <TurnTimer deadline={game.deadline} />}

      {revealed ? (
        <>
          <PromptCard text={renderText(revealed, lang, s)} />
          {game.canAct && <StoneButton onClick={game.next}>{t('next')}</StoneButton>}
        </>
      ) : (
        <>
          <p className="text-ink-muted">{game.canAct ? t('pickCard') : t('waitingForTurn')}</p>
          <CardGrid
            deck={s.deck}
            playable={playable}
            used={s.used}
            disabled={!game.canAct}
            nextOnly={nextOrderedCard(s)}
            onPick={game.reveal}
          />
          {game.canAct && (
            <div className="flex items-center gap-4">
              {!s.ordered && (
                <StoneButton shape="compact" tone="attention" onClick={game.revealRandom} aria-label={t('random')}>
                  <Shuffle size={24} />
                </StoneButton>
              )}
              <QuietButton onClick={game.next}>{t('pass')}</QuietButton>
            </div>
          )}
        </>
      )}

      {!game.canAct && game.canSkip && <StoneButton onClick={game.next}>{t('skipTurn')}</StoneButton>}

      <QuietButton className="mt-auto self-start text-ink-muted" onClick={() => confirm(t('confirmEnd')) && game.end()}>
        {t('endGame')}
      </QuietButton>
    </section>
  );
}
