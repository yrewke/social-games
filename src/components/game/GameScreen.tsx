import { ShuffleIcon } from '@phosphor-icons/react';
import type { GameController } from '../../game/controller';
import { currentPlayer, nextOrderedCard, remaining, renderText } from '../../game/engine';
import { useLang } from '../../i18n/LangContext';
import { QuietButton } from '../ui/QuietButton';
import { StoneButton } from '../ui/StoneButton';
import { Avatar } from '../ui/Avatar';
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
    <section className="game-table">
      <aside className="turn-rail">
      <TurnHeader playerName={currentPlayer(s)?.name ?? ''} avatar={currentPlayer(s)?.avatar} cardsLeft={left.length} />
      {game.deadline && <TurnTimer deadline={game.deadline} />}
      <p className="turn-pack text-sm text-ink-muted">{game.pack.title[lang]}</p>
      <QuietButton className="text-ink-muted" onClick={() => confirm(t('confirmEnd')) && game.end()}>{t('endGame')}</QuietButton>
      </aside>

      <div className="play-area">
      {revealed ? (
        <>
          <PromptCard key={revealed.id} text={renderText(revealed, lang, s)} number={s.deck.indexOf(revealed) + 1} />
          {game.canAct && <StoneButton onClick={game.next}>{t('next')}</StoneButton>}
          {!game.canAct && <p className="text-ink-muted">{t('waitingForNext')}</p>}
        </>
      ) : (
        <>
          <p className="text-ink-muted">{game.canAct ? (s.ordered ? t('pickOrdered') : t('pickCard')) : t('waitingForTurn')}</p>
          {!game.canAct && <div className="waiting-player" aria-hidden="true"><Avatar avatar={currentPlayer(s)?.avatar} name={currentPlayer(s)?.name ?? ''} size={128} /></div>}
          {game.canAct &&
          <CardGrid
            deck={s.deck}
            playable={playable}
            used={s.used}
            disabled={!game.canAct}
            nextOnly={nextOrderedCard(s)}
            onPick={game.reveal}
          />}
          {game.canAct && (
            <div className="game-actions">
              {!s.ordered && (
                <StoneButton shape="compact" tone="attention" onClick={game.revealRandom} aria-label={t('random')}>
                  <ShuffleIcon size={24} />
                </StoneButton>
              )}
              <QuietButton onClick={game.next}>{t('pass')}</QuietButton>
            </div>
          )}
        </>
      )}

      {!game.canAct && game.canSkip && <StoneButton onClick={game.next}>{t('skipTurn')}</StoneButton>}

      {game.skipVote && !game.canAct && <div className="skip-vote">
        <p className="text-sm text-ink-muted" role="status">{t('skipVotes')}: <bdi dir="ltr">{game.skipVote.count} / {game.skipVote.required}</bdi></p>
        <QuietButton aria-pressed={game.skipVote.voted} onClick={game.skipVote.toggle}>{game.skipVote.voted ? t('undoSkipVote') : t('voteSkip')}</QuietButton>
        {game.skipVote.ready && <StoneButton onClick={game.skipVote.advance}>{t('skipTurn')}</StoneButton>}
        <p className="text-sm text-ink-muted">{t('skipVoteHelp')}</p>
      </div>}
      <QuietButton className="mobile-end text-ink-muted" onClick={() => confirm(t('confirmEnd')) && game.end()}>{t('endGame')}</QuietButton>
      </div>
    </section>
  );
}
