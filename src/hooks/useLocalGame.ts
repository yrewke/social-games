import { useCallback, useState } from 'react';
import type { GameController } from '../game/controller';
import { buildDeck, newGame, reduce, remaining, type Action, type GameState, type Pack, type Player } from '../game/engine';
import { randomSeed } from '../lib/random';

/** Single-device game: all players share one phone. */
export function useLocalGame(pack: Pack): GameController {
  const [state, setState] = useState<GameState | null>(null);
  const dispatch = useCallback((action: Action) => setState((s) => s && reduce(s, action)), []);

  return {
    state,
    pack,
    canAct: true,
    start: (players: Player[]) =>
      setState(reduce(newGame(players, buildDeck(pack, randomSeed()), pack.mode === 'ordered'), { type: 'start', seed: randomSeed() })),
    reveal: (questionId) => dispatch({ type: 'reveal', questionId, seed: randomSeed() }),
    revealRandom: () => {
      const left = state ? remaining(state) : [];
      if (left.length) dispatch({ type: 'reveal', questionId: left[randomSeed() % left.length].id, seed: randomSeed() });
    },
    next: () => dispatch({ type: 'next' }),
    end: () => dispatch({ type: 'end' }),
    reset: () => setState(null),
  };
}
