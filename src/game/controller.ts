import type { GameState, Pack, Player } from './engine';

// What every game screen needs, whoever holds the state. `useLocalGame` keeps
// it in memory and `useRoomGame` in Firestore; the screens never know which.
export interface GameController {
  state: GameState | null;
  pack: Pack;
  /** True when this device may pick, reveal and pass now. */
  canAct: boolean;
  /** Set when the turn has run out and anyone may move it on. */
  canSkip?: boolean;
  skipVote?: { count: number; required: number; voted: boolean; ready: boolean; toggle: () => void; advance: () => void };
  /** Turn deadline in epoch ms, when the room uses a turn timer. */
  deadline?: number | null;
  start: (players: Player[]) => void;
  reveal: (questionId: string) => void;
  revealRandom: () => void;
  next: () => void;
  end: () => void;
  reset: () => void;
}
