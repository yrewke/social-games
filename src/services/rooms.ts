// Room storage. Game rules live in `game/engine.ts`; this file only maps the
// engine's state to Firestore and runs each action as a transaction, so two
// players pressing at once commit exactly one change.
import type { Timestamp } from 'firebase/firestore';
import {
  arrayUnion, collection, doc, getDoc, increment, onSnapshot, runTransaction, serverTimestamp,
  setDoc, updateDoc, writeBatch, type Unsubscribe,
} from 'firebase/firestore';
import { buildDeck, reduce, type Action, type GameState, type Lang, type Pack, type Phase, type Question, type Revealed } from '../game/engine';
import { randomId, randomSeed } from '../lib/random';
import { db } from './firebase';

export const NAME_MAX = 24;
export const DEFAULT_TURN_SECONDS = 300;

/** `rooms/{roomId}`: small, changes every turn, every member listens to it. */
export interface RoomDoc {
  name: string;
  lang: Lang;
  packId: string;
  ordered: boolean;
  creator: string; // metadata only; grants no extra rights
  members: Record<string, string>; // uid -> display name
  avatars?: Record<string, string>; // uid -> zodiac id or Google photo URL
  order: string[];
  turn: number;
  phase: Phase;
  used: string[];
  revealed: Revealed | null;
  revision: number;
  skipVotes?: Record<string, boolean>;
  turnSeconds: number; // 0 = no timer
  /** Server time the current turn began; clients add turnSeconds. Never a client clock. */
  turnStartedAt: Timestamp | null;
  lastAdmitted: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** `rooms/{roomId}/joinRequests/{uid}` */
export interface JoinRequest {
  uid: string;
  name: string;
  avatar?: string;
  status: 'pending' | 'approved';
}

const roomRef = (roomId: string) => doc(db, 'rooms', roomId);
const deckRef = (roomId: string) => doc(db, 'rooms', roomId, 'content', 'deck');
const requestRef = (roomId: string, uid: string) => doc(db, 'rooms', roomId, 'joinRequests', uid);

export const cleanName = (name: string) => name.trim().slice(0, NAME_MAX);

export function toState(room: RoomDoc, deck: Question[]): GameState {
  return {
    phase: room.phase,
    players: room.order.map((id) => ({ id, name: room.members[id] ?? '?', avatar: room.avatars?.[id] })),
    order: room.order,
    turn: room.turn,
    deck,
    ordered: room.ordered,
    used: room.used,
    revealed: room.revealed,
    revision: room.revision,
    skipVotes: room.skipVotes ?? {},
  };
}

/** A new turn starts on game start and whenever the turn index moves. */
const turnBegins = (room: RoomDoc, next: GameState) =>
  next.phase === 'choosing' && (room.phase === 'lobby' || next.turn !== room.turn);

/** Epoch ms (server clock) when the current turn runs out, or null without a timer. */
export function serverDeadline(room: RoomDoc): number | null {
  return room.turnSeconds > 0 && room.turnStartedAt ? room.turnStartedAt.toMillis() + room.turnSeconds * 1000 : null;
}

/** Creates the room and its immutable deck in one batch. Returns the room id. */
export async function createRoom(opts: { uid: string; playerName: string; avatar: string; roomName: string; lang: Lang; pack: Pack; turnSeconds: number }): Promise<string> {
  const roomId = randomId();
  const room: Omit<RoomDoc, 'createdAt' | 'updatedAt'> & { createdAt: unknown; updatedAt: unknown } = {
    name: opts.roomName.trim().slice(0, 40),
    lang: opts.lang,
    packId: opts.pack.id,
    ordered: opts.pack.mode === 'ordered',
    creator: opts.uid,
    members: { [opts.uid]: cleanName(opts.playerName) },
    avatars: { [opts.uid]: opts.avatar },
    order: [opts.uid],
    turn: 0,
    phase: 'lobby',
    used: [],
    revealed: null,
    revision: 0,
    skipVotes: {},
    turnSeconds: opts.turnSeconds,
    turnStartedAt: null,
    lastAdmitted: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const batch = writeBatch(db);
  batch.set(roomRef(roomId), room);
  batch.set(deckRef(roomId), { questions: buildDeck(opts.pack, randomSeed()) });
  await batch.commit();
  return roomId;
}

/** Joins a room that has not started, without reading it first (non-members cannot read). */
export function joinLobby(roomId: string, uid: string, name: string, avatar: string) {
  return updateDoc(roomRef(roomId), {
    [`members.${uid}`]: cleanName(name),
    [`avatars.${uid}`]: avatar,
    order: arrayUnion(uid),
    revision: increment(1),
    updatedAt: serverTimestamp(),
  });
}

/** After the game starts, a newcomer asks; any member may approve. */
export function requestToJoin(roomId: string, uid: string, name: string, avatar: string) {
  return setDoc(requestRef(roomId, uid), { name: cleanName(name), avatar, status: 'pending', createdAt: serverTimestamp() });
}

export function watchMyRequest(roomId: string, uid: string, onChange: (status: JoinRequest['status'] | null) => void): Unsubscribe {
  return onSnapshot(requestRef(roomId, uid), (snap) => onChange(snap.exists() ? (snap.data().status as JoinRequest['status']) : null));
}

export function watchRequests(roomId: string, onChange: (requests: JoinRequest[]) => void): Unsubscribe {
  return onSnapshot(collection(db, 'rooms', roomId, 'joinRequests'), (snap) =>
    onChange(snap.docs.map((d) => ({ uid: d.id, name: d.data().name, avatar: d.data().avatar, status: d.data().status }))));
}

/** `fresh` marks a committed server version, as opposed to a cached or local one. */
export function watchRoom(roomId: string, onChange: (room: RoomDoc | null, fresh: boolean) => void, onError: (e: Error) => void): Unsubscribe {
  return onSnapshot(roomRef(roomId), { includeMetadataChanges: true }, (snap) =>
    onChange(snap.exists() ? (snap.data() as RoomDoc) : null, !snap.metadata.hasPendingWrites && !snap.metadata.fromCache), onError);
}

/** The deck never changes, so it is read once and cached for reconnects. */
export async function loadDeck(roomId: string): Promise<Question[]> {
  const key = `qgames.deck.${roomId}`;
  const cached = typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(key);
  if (cached) return JSON.parse(cached);
  const snap = await getDoc(deckRef(roomId));
  const questions = (snap.data()?.questions ?? []) as Question[];
  if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, JSON.stringify(questions));
  return questions;
}

/**
 * Applies one engine action inside a transaction. Returns false when the
 * action no longer applies (someone else moved first), which is not an error.
 */
export async function applyAction(roomId: string, deck: Question[], action: Action, expectedTurnStartedAt?: Timestamp | null): Promise<boolean> {
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef(roomId));
    if (!snap.exists()) return false;
    const room = snap.data() as RoomDoc;
    // A transaction retry must not apply a vote to a turn that began after the click.
    if (expectedTurnStartedAt !== undefined && (expectedTurnStartedAt === null
      ? room.turnStartedAt !== null
      : !room.turnStartedAt?.isEqual(expectedTurnStartedAt))) return false;
    const before = toState(room, deck);
    const next = reduce(before, action);
    if (next === before) return false;

    const patch: Partial<Omit<RoomDoc, 'updatedAt' | 'turnStartedAt'>> & { updatedAt: unknown; turnStartedAt?: unknown } = {
      phase: next.phase,
      order: next.order,
      turn: next.turn,
      used: next.used,
      revealed: next.revealed,
      revision: next.revision,
      updatedAt: serverTimestamp(),
    };
    if (action.type === 'voteSkip' || action.type === 'next' || action.type === 'skipByVote') patch.skipVotes = next.skipVotes ?? {};
    if (next.phase === 'finished') patch.turnStartedAt = null;
    else if (turnBegins(room, next)) patch.turnStartedAt = serverTimestamp();
    if (action.type === 'join') {
      patch.members = { ...room.members, [action.player.id]: action.player.name };
      if (action.player.avatar) patch.avatars = { ...room.avatars, [action.player.id]: action.player.avatar };
      patch.lastAdmitted = action.player.id;
      tx.update(requestRef(roomId, action.player.id), { status: 'approved' });
    }
    tx.update(roomRef(roomId), patch);
    return true;
  });
}

export const approveRequest = (roomId: string, deck: Question[], request: JoinRequest) =>
  applyAction(roomId, deck, { type: 'join', player: { id: request.uid, name: request.name, avatar: request.avatar } });

export function roomLink(roomId: string): string {
  return `${location.origin}/room/#${roomId}`;
}

