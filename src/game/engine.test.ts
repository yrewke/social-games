import { describe, expect, it } from 'vitest';
import pack from '../content/packs/friends-starter.json';
import { buildDeck, canSkipByVote, newGame, reduce, remaining, skipVoteCount, skipVotesRequired, type Pack } from './engine';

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
  it('requires more than three quarters of members and resets votes on the next turn', () => {
    const four = [...players, { id: 'd', name: 'D' }];
    let s = started(four);
    expect(skipVotesRequired(s)).toBe(4);
    expect(reduce(s, { type: 'voteSkip', playerId: 'outsider' })).toBe(s);
    for (const p of four.slice(0, 3)) s = reduce(s, { type: 'voteSkip', playerId: p.id });
    expect(skipVoteCount(s)).toBe(3);
    expect(canSkipByVote(s)).toBe(false);
    expect(reduce(s, { type: 'skipByVote', playerId: 'a' })).toBe(s);
    s = reduce(s, { type: 'voteSkip', playerId: 'a' });
    expect(skipVoteCount(s)).toBe(2);
    s = reduce(s, { type: 'voteSkip', playerId: 'a' });
    s = reduce(s, { type: 'voteSkip', playerId: 'd' });
    expect(canSkipByVote(s)).toBe(true);
    expect(reduce(s, { type: 'skipByVote', playerId: 'outsider' })).toBe(s);
    const next = reduce(s, { type: 'skipByVote', playerId: 'b' });
    expect(next.turn).toBe((s.turn + 1) % four.length);
    expect(skipVoteCount(next)).toBe(0);
  });

  it('clears votes when the current player normally advances and counts late members', () => {
    let s = started();
    for (const p of players) s = reduce(s, { type: 'voteSkip', playerId: p.id });
    expect(canSkipByVote(s)).toBe(true);
    s = reduce(s, { type: 'join', player: { id: 'd', name: 'D' } });
    expect(canSkipByVote(s)).toBe(false);
    expect(skipVoteCount(reduce(s, { type: 'next' }))).toBe(0);
  });

  it.each([[2, 2], [3, 3], [4, 4], [5, 4], [8, 7]])(
    'requires %i members to reach %i votes', (size, required) => {
      const members = Array.from({ length: size }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));
      let state = started(members);
      expect(skipVotesRequired(state)).toBe(required);
      for (const member of members.slice(0, required - 1)) state = reduce(state, { type: 'voteSkip', playerId: member.id });
      expect(canSkipByVote(state)).toBe(false);
      state = reduce(state, { type: 'voteSkip', playerId: members[required - 1].id });
      expect(canSkipByVote(state)).toBe(true);
      // Any member, including one who did not vote, can advance.
      expect(reduce(state, { type: 'skipByVote', playerId: members[size - 1].id }).turn).toBe((state.turn + 1) % size);
    },
  );

  it('rejects votes outside a live game and handles old states without a vote map', () => {
    const lobby = newGame(players, buildDeck(pack as Pack, 1), false);
    expect(reduce(lobby, { type: 'voteSkip', playerId: 'a' })).toBe(lobby);
    expect(reduce(lobby, { type: 'skipByVote', playerId: 'a' })).toBe(lobby);
    const old = started();
    expect(old.skipVotes).toBeUndefined();
    const voted = reduce(old, { type: 'voteSkip', playerId: 'a' });
    expect(voted.skipVotes).toEqual({ a: true });
    const finished = reduce(voted, { type: 'end' });
    expect(reduce(finished, { type: 'voteSkip', playerId: 'b' })).toBe(finished);
    expect(reduce(finished, { type: 'skipByVote', playerId: 'a' })).toBe(finished);
  });

  it('retains independent votes and allows either voter to withdraw theirs', () => {
    let state = started();
    state = reduce(state, { type: 'voteSkip', playerId: 'a' });
    state = reduce(state, { type: 'voteSkip', playerId: 'b' });
    state = reduce(state, { type: 'voteSkip', playerId: 'a' });
    expect(state.skipVotes).toEqual({ b: true });
    expect(reduce(state, { type: 'voteSkip', playerId: 'outsider' })).toBe(state);
  });

  it('keeps votes during a reveal and clears them when a voted skip finishes the game', () => {
    let state = started();
    state = { ...state, deck: [state.deck[0]] };
    state = reduce(state, { type: 'voteSkip', playerId: 'a' });
    state = reduce(state, { type: 'reveal', questionId: state.deck[0].id, seed: 2 });
    expect(state.skipVotes).toEqual({ a: true });
    state = reduce(state, { type: 'voteSkip', playerId: 'b' });
    state = reduce(state, { type: 'voteSkip', playerId: 'c' });
    const finished = reduce(state, { type: 'skipByVote', playerId: 'a' });
    expect(finished.phase).toBe('finished');
    expect(finished.skipVotes).toEqual({});
    expect(finished.used).toEqual(state.used);
  });

});
