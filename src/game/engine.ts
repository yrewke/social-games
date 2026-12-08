// Pure game rules. No React and no Firebase, so the same code runs on one
// phone now and inside a Firestore transaction for online rooms.

export type Lang = 'en' | 'ar';
export type Text = Record<Lang, string>;

export interface Question {
  id: string;
  category: string;
  intensity: 'light' | 'medium' | 'deep';
  text: Text;
  minPlayers?: number;
}

export interface Pack {
  schemaVersion: 1;
  id: string;
  title: Text;
  description?: Text;
  /** Where the questions come from; shown on the About page and the pack picker. */
  source?: { text: Text; url?: string };
  /** shuffle: players pick any card. ordered: a journey, revealed in sequence. */
  mode: 'shuffle' | 'ordered';
  questions: Question[];
}

export interface Player {
  id: string;
  name: string;
  /** Zodiac id or Google photo URL; see lib/avatars. */
  avatar?: string;
}

export type Phase = 'lobby' | 'choosing' | 'revealed' | 'finished';

export interface Revealed {
  questionId: string;
  playerA: string;
  playerB: string;
}

export interface GameState {
  phase: Phase;
  players: Player[];
  order: string[]; // player ids in turn order
  turn: number; // index into order
  /** Fixed once the game is created. Never reshuffled, so card numbers hold. */
  deck: Question[];
  ordered: boolean;
  used: string[];
  revealed: Revealed | null;
  revision: number;
  skipVotes?: Record<string, boolean>;
}

export type Action =
  | { type: 'start'; seed: number }
  | { type: 'join'; player: Player }
  | { type: 'reveal'; questionId: string; seed: number }
  | { type: 'voteSkip'; playerId: string }
  | { type: 'skipByVote'; playerId: string }
  | { type: 'next' }
  | { type: 'end' };

// Small seeded PRNG so every client given the same seed gets the same result.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  const rand = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The deck a game is created with: shuffled once, or kept in order for journeys. */
export function buildDeck(pack: Pack, seed: number): Question[] {
  return pack.mode === 'ordered' ? pack.questions : shuffle(pack.questions, seed);
}

export function newGame(players: Player[], deck: Question[], ordered: boolean): GameState {
  return { phase: 'lobby', players, order: players.map((p) => p.id), turn: 0, deck, ordered, used: [], revealed: null, revision: 0 };
}

export const currentPlayerId = (s: GameState) => s.order[s.turn];
export const currentPlayer = (s: GameState) => s.players.find((p) => p.id === currentPlayerId(s));

/** Cards this group can still play. Questions needing more players stay hidden. */
export const remaining = (s: GameState) =>
  s.deck.filter((q) => !s.used.includes(q.id) && (q.minPlayers ?? 1) <= s.order.length);

/** The only card an ordered pack allows next, or undefined when any card goes. */
export const nextOrderedCard = (s: GameState) => (s.ordered ? remaining(s)[0]?.id : undefined);

// The player being skipped (often offline) has no vote; more than three quarters of the others must agree.
export const skipVotesRequired = (s: GameState) => Math.floor((s.order.length - 1) * 3 / 4) + 1;
export const skipVoteCount = (s: GameState) => s.order.filter((id) => id !== currentPlayerId(s) && s.skipVotes?.[id] === true).length;
export const canSkipByVote = (s: GameState) => skipVoteCount(s) >= skipVotesRequired(s);

/** Returns the same object when an action is not allowed, so callers can detect a no-op. */
export function reduce(s: GameState, action: Action): GameState {
  const bump = (next: Partial<GameState>): GameState => ({ ...s, ...next, revision: s.revision + 1 });

  switch (action.type) {
    case 'start':
      if (s.phase !== 'lobby' || s.order.length < 2) return s;
      return bump({ phase: 'choosing', order: shuffle(s.order, action.seed), turn: 0 });

    case 'join':
      // Late arrivals go to the end of the turn order.
      if (s.phase === 'finished' || s.order.includes(action.player.id)) return s;
      return bump({ players: [...s.players, action.player], order: [...s.order, action.player.id] });

    case 'reveal': {
      if (s.phase !== 'choosing' || !remaining(s).some((q) => q.id === action.questionId)) return s;
      const only = nextOrderedCard(s);
      if (only && only !== action.questionId) return s;
      const me = currentPlayerId(s);
      const others = shuffle(s.order.filter((id) => id !== me), action.seed);
      return bump({ phase: 'revealed', used: [...s.used, action.questionId], revealed: { questionId: action.questionId, playerA: me, playerB: others[0] } });
    }

    case 'voteSkip': {
      if (!['choosing', 'revealed'].includes(s.phase) || !s.order.includes(action.playerId) || action.playerId === currentPlayerId(s)) return s;
      const votes = { ...s.skipVotes };
      if (votes[action.playerId]) delete votes[action.playerId];
      else votes[action.playerId] = true;
      return bump({ skipVotes: votes });
    }

    case 'skipByVote':
      if (!s.order.includes(action.playerId) || !canSkipByVote(s)) return s;
      return reduce(s, { type: 'next' });

    case 'next': {
      if (s.phase !== 'revealed' && s.phase !== 'choosing') return s;
      const done = s.phase === 'revealed' && remaining(s).length === 0;
      return bump({ phase: done ? 'finished' : 'choosing', revealed: null, turn: (s.turn + 1) % s.order.length, skipVotes: {} });
    }

    case 'end':
      return s.phase === 'finished' ? s : bump({ phase: 'finished', revealed: null });
  }
}

export function renderText(q: Question, lang: Lang, s: GameState): string {
  const name = (id?: string) => s.players.find((p) => p.id === id)?.name ?? '';
  return q.text[lang].replaceAll('{playerA}', name(s.revealed?.playerA)).replaceAll('{playerB}', name(s.revealed?.playerB));
}
