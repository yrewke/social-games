import { FirebaseError } from 'firebase/app';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameController } from '../game/controller';
import { getPack } from '../content/packs';
import { canSkipByVote, currentPlayerId, remaining, skipVoteCount, skipVotesRequired, type Action, type Question } from '../game/engine';
import { serverClockOffset } from '../lib/clock';
import { randomSeed } from '../lib/random';
import {
  applyAction, approveRequest, joinLobby, loadDeck, requestToJoin, toState, watchMyRequest, watchRequests, watchRoom,
  serverDeadline, type JoinRequest, type RoomDoc,
} from '../services/rooms';

export type RoomStatus = 'loading' | 'outsider' | 'requested' | 'member' | 'notFound' | 'error';

/**
 * Everything one device needs for one online room: membership, live state,
 * pending join requests, and a GameController for the shared game screens.
 */
export function useRoomGame(roomId: string, uid: string) {
  const [status, setStatus] = useState<RoomStatus>('loading');
  const [room, setRoom] = useState<RoomDoc | null>(null);
  const [deck, setDeck] = useState<Question[] | null>(null);
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  // Bumped to re-subscribe after this device is admitted.
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now());
  // Server clock minus this device's clock. Phones drift by minutes; turns must not.
  // First guess from the host's Date header, then refined from Firestore's own
  // commit times, which are the clock the security rules actually use.
  const offset = useRef(0);
  const seenClockEvent = useRef<string | null>(null);
  useEffect(() => { serverClockOffset().then((o) => { offset.current = o; setNow(Date.now()); }); }, []);

  // Room state. A permission error means "not a member yet", not a failure.
  useEffect(() => {
    let stopRequest: (() => void) | undefined;
    const stopRoom = watchRoom(
      roomId,
      (snap, fresh) => {
        if (!snap) return setStatus('notFound');
        // Refine the clock on a turn or phase change, not on frequent votes.
        const clockEvent = `${snap.phase}:${snap.turn}:${snap.turnStartedAt?.toMillis() ?? ''}`;
        if (fresh && snap.updatedAt && seenClockEvent.current !== null && clockEvent !== seenClockEvent.current) {
          offset.current = snap.updatedAt.toMillis() - Date.now();
        }
        if (fresh) seenClockEvent.current = clockEvent;
        if (!(uid in snap.members)) return setStatus('outsider');
        setRoom(snap);
        setStatus('member');
      },
      (e) => {
        if (e instanceof FirebaseError && e.code === 'permission-denied') {
          setStatus('outsider');
          stopRequest = watchMyRequest(roomId, uid, (s) => {
            if (s === 'pending') setStatus('requested');
            if (s === 'approved') setAttempt((n) => n + 1);
          });
        } else {
          setError(e.message);
          setStatus('error');
        }
      },
    );
    return () => { stopRoom(); stopRequest?.(); };
  }, [roomId, uid, attempt]);

  // Deck: once, after membership is confirmed.
  useEffect(() => {
    if (status === 'member' && !deck) loadDeck(roomId).then(setDeck, (e) => setError(e.message));
  }, [status, deck, roomId]);

  // Join requests: only while a member and the game is live.
  const live = status === 'member' && room && (room.phase === 'choosing' || room.phase === 'revealed');
  useEffect(() => (live ? watchRequests(roomId, setRequests) : undefined), [live, roomId]);

  // Re-render when the deadline passes so "skip turn" appears. No writes.
  const serverEnd = room ? serverDeadline(room) : null;
  // Converted to this device's clock, plus a small grace so a skip is never early.
  const deadline = serverEnd === null ? null : serverEnd - offset.current + 2000;
  useEffect(() => {
    if (!deadline) return;
    const wait = deadline - Date.now();
    if (wait <= 0) return;
    const id = setTimeout(() => setNow(Date.now()), wait + 250);
    return () => clearTimeout(id);
  }, [deadline]);

  const state = useMemo(() => (room && deck ? toState(room, deck) : null), [room, deck]);

  const run = (action: Action) => {
    if (!deck) return;
    const expectedTurn = action.type === 'voteSkip' || action.type === 'skipByVote' ? room?.turnStartedAt ?? null : undefined;
    applyAction(roomId, deck, action, expectedTurn).catch((e) => setError(e.message));
  };

  /** Joins the lobby, or asks to join when the game has already started. */
  const join = async (name: string, avatar: string) => {
    setError(null);
    try {
      await joinLobby(roomId, uid, name, avatar);
      setAttempt((n) => n + 1);
    } catch (e) {
      if (!(e instanceof FirebaseError)) throw e;
      if (e.code === 'not-found') return setStatus('notFound');
      try {
        await requestToJoin(roomId, uid, name, avatar);
        setStatus('requested');
        setAttempt((n) => n + 1);
      } catch (e2) {
        setError((e2 as Error).message);
      }
    }
  };

  const myTurn = !!state && currentPlayerId(state) === uid;

  const game: GameController = {
    state,
    pack: getPack(room?.packId ?? ''),
    canAct: myTurn,
    canSkip: !myTurn && deadline !== null && now > deadline,
    deadline,
    skipVote: state ? {
      count: skipVoteCount(state), required: skipVotesRequired(state),
      voted: state.skipVotes?.[uid] === true, ready: canSkipByVote(state),
      toggle: () => run({ type: 'voteSkip', playerId: uid }),
      advance: () => run({ type: 'skipByVote', playerId: uid }),
    } : undefined,
    start: () => run({ type: 'start', seed: randomSeed() }),
    reveal: (questionId) => run({ type: 'reveal', questionId, seed: randomSeed() }),
    revealRandom: () => {
      const left = state ? remaining(state) : [];
      if (left.length) run({ type: 'reveal', questionId: left[randomSeed() % left.length].id, seed: randomSeed() });
    },
    next: () => run({ type: 'next' }),
    end: () => run({ type: 'end' }),
    reset: () => { if (typeof location !== 'undefined') location.href = '/room/'; },
  };

  const pending = requests.filter((r) => r.status === 'pending' && !(room && r.uid in room.members));
  const approve = (r: JoinRequest) => deck && approveRequest(roomId, deck, r).catch((e) => setError(e.message));

  return { status, room, game, join, requests: pending, approve, error };
}
