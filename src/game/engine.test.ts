import { describe, expect, it } from 'vitest';
import pack from '../content/packs/friends-starter.json';
import { buildDeck, canSkipByVote, currentPlayerId, newGame, reduce, remaining, skipVoteCount, skipVotesRequired, type GameState, type Pack } from './engine';

const players = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }];
const started = (list = players) => reduce(newGame(list, buildDeck(pack as Pack, 1), false), { type: 'start', seed: 1 });

describe('engine', () => {
  it('same seed gives same deck and order', () => {
    expect(started().deck.map((q) => q.id)).toEqual(started().deck.map((q) => q.id));
    expect(started().order).toEqual(started().order);
  });

  it('needs two players to start', () => {
    expect(started(players.slice(0, 1)).phase).toBe('lobby');
  });

  it('reveal assigns another player and cannot reuse a card', () => {
    const s = started();
    const q = remaining(s)[0].id;
    const r = reduce(s, { type: 'reveal', questionId: q, seed: 2 });
    expect(r.revealed?.playerA).toBe(s.order[0]);
    expect(r.revealed?.playerB).not.toBe(s.order[0]);
    const back = reduce(r, { type: 'next' });
    expect(reduce(back, { type: 'reveal', questionId: q, seed: 3 })).toBe(back);
  });

  it('hides cards that need more players than the room has', () => {
    const two = started(players.slice(0, 2));
    expect(remaining(two).every((q) => (q.minPlayers ?? 1) <= 2)).toBe(true);
    expect(remaining(two).length).toBeLessThan(two.deck.length);
  });

  it('late join goes to the end of the order', () => {
    const s = reduce(started(), { type: 'join', player: { id: 'd', name: 'D' } });
    expect(s.order.at(-1)).toBe('d');
    expect(reduce(s, { type: 'join', player: { id: 'd', name: 'D' } })).toBe(s);
  });

  it('passing does not use a card, and the game finishes when the deck is used', () => {
    let s = started();
    const before = remaining(s).length;
    s = reduce(s, { type: 'next' });
    expect(remaining(s).length).toBe(before);
    while (s.phase !== 'finished') {
      s = reduce(s, { type: 'reveal', questionId: remaining(s)[0].id, seed: 4 });
      s = reduce(s, { type: 'next' });
    }
    expect(remaining(s)).toHaveLength(0);
  });
  // Players other than the one whose turn it is: only they may vote.
  const voters = (s: GameState) => s.order.filter((id) => id !== currentPlayerId(s));

  it.each([[2, 1], [3, 2], [4, 3], [5, 4], [8, 6]])(
    'with %i members, %i votes from the others skip the turn', (size, required) => {
      const members = Array.from({ length: size }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));
      let s = started(members);
      expect(skipVotesRequired(s)).toBe(required);
      const others = voters(s);
      for (const id of others.slice(0, required - 1)) s = reduce(s, { type: 'voteSkip', playerId: id });
      expect(canSkipByVote(s)).toBe(false);
      expect(reduce(s, { type: 'skipByVote', playerId: others[0] })).toBe(s);
      s = reduce(s, { type: 'voteSkip', playerId: others[required - 1] });
      expect(canSkipByVote(s)).toBe(true);
      const next = reduce(s, { type: 'skipByVote', playerId: others.at(-1)! });
      expect(next.turn).toBe((s.turn + 1) % size);
      expect(skipVoteCount(next)).toBe(0);
    },
  );

  it('ignores votes from the current player and from outsiders, and lets voters withdraw', () => {
    let s = started();
    expect(reduce(s, { type: 'voteSkip', playerId: currentPlayerId(s) })).toBe(s);
    expect(reduce(s, { type: 'voteSkip', playerId: 'outsider' })).toBe(s);
    const [a, b] = voters(s);
    s = reduce(s, { type: 'voteSkip', playerId: a });
    s = reduce(s, { type: 'voteSkip', playerId: b });
    s = reduce(s, { type: 'voteSkip', playerId: a });
    expect(s.skipVotes).toEqual({ [b]: true });
  });

  it('clears votes on a normal turn change and raises the bar when someone joins', () => {
    let s = started();
    for (const id of voters(s)) s = reduce(s, { type: 'voteSkip', playerId: id });
    expect(canSkipByVote(s)).toBe(true);
    s = reduce(s, { type: 'join', player: { id: 'd', name: 'D' } });
    expect(canSkipByVote(s)).toBe(false);
    expect(skipVoteCount(reduce(s, { type: 'next' }))).toBe(0);
  });

  it('rejects votes outside a live game and handles old states without a vote map', () => {
    const lobby = newGame(players, buildDeck(pack as Pack, 1), false);
    expect(reduce(lobby, { type: 'voteSkip', playerId: 'a' })).toBe(lobby);
    expect(reduce(lobby, { type: 'skipByVote', playerId: 'a' })).toBe(lobby);
    const old = started();
    expect(old.skipVotes).toBeUndefined();
    const [a] = voters(old);
    const voted = reduce(old, { type: 'voteSkip', playerId: a });
    expect(voted.skipVotes).toEqual({ [a]: true });
    const finished = reduce(voted, { type: 'end' });
    expect(reduce(finished, { type: 'voteSkip', playerId: a })).toBe(finished);
    expect(reduce(finished, { type: 'skipByVote', playerId: a })).toBe(finished);
  });

  it('keeps votes during a reveal and clears them when a voted skip finishes the game', () => {
    let s = started();
    s = { ...s, deck: [s.deck[0]] };
    const [a, b] = voters(s);
    s = reduce(s, { type: 'voteSkip', playerId: a });
    s = reduce(s, { type: 'reveal', questionId: s.deck[0].id, seed: 2 });
    expect(s.skipVotes).toEqual({ [a]: true });
    s = reduce(s, { type: 'voteSkip', playerId: b });
    const finished = reduce(s, { type: 'skipByVote', playerId: a });
    expect(finished.phase).toBe('finished');
    expect(finished.skipVotes).toEqual({});
    expect(finished.used).toEqual(s.used);
  });
});
