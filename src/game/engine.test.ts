import { describe, expect, it } from 'vitest';
import pack from '../content/packs/friends-starter.json';
import { buildDeck, newGame, reduce, remaining, type Pack } from './engine';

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
});
