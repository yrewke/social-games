import type { Pack } from '../../game/engine';
import closerTogether from './closer-together.json';
import friendsStarter from './friends-starter.json';

/** Built-in packs. A room stores the pack id; its deck snapshot holds the questions. */
export const PACKS = [friendsStarter, closerTogether] as Pack[];

export const getPack = (id: string): Pack => PACKS.find((p) => p.id === id) ?? PACKS[0];
